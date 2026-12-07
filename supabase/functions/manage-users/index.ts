import { createClient } from "npm:@supabase/supabase-js@^2";
import { corsHeaders } from "npm:@supabase/supabase-js@^2/cors";

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function isMissingBlockColumns(error: { code?: string; message?: string } | null | undefined) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    ((message.includes("is_blocked") || message.includes("blocked_until")) &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const publishableRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
    const publishableKey = publishableRaw
      ? JSON.parse(publishableRaw).default
      : Deno.env.get("SUPABASE_ANON_KEY");
    const secretsRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    const secretKey = secretsRaw
      ? JSON.parse(secretsRaw).default
      : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !publishableKey || !secretKey) {
      throw new Error("Server configuration is missing Supabase URL, publishable key, or secret key");
    }

    // Validate the signed-in user with the public client and their actual session JWT.
    // Keep the secret client separate and use it only for privileged admin operations.
    const authClient = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const admin = createClient(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const authHeader = req.headers.get("Authorization") || "";
    const accessToken = authHeader.replace(/^Bearer\s+/i, "");
    if (!accessToken || accessToken === authHeader) {
      return reply({ error: "Sign in as an administrator" }, 401);
    }

    const { data: authData, error: authError } = await authClient.auth.getUser(accessToken);
    if (authError || !authData?.user) {
      console.error("manage-users session validation failed:", authError);
      return reply({
        error: authError?.message || "Invalid or expired session",
        status: authError?.status || 401,
      }, 401);
    }

    const { data: adminRecord, error: adminError } = await admin
      .from("admin_users").select("user_id").eq("user_id", authData.user.id).maybeSingle();
    if (adminError) throw adminError;
    if (!adminRecord) return reply({ error: "Administrator permission required" }, 403);

    const payload = await req.json();
    if (payload?.action === "list") {
      const allUsers = [];
      for (let page = 1; page <= 20; page += 1) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) throw error;
        const pageUsers = data?.users || [];
        allUsers.push(...pageUsers);
        if (pageUsers.length < 1000) break;
      }

      const [{ data: accessRows, error: accessError }, { data: adminRows, error: adminRowsError }] =
        await Promise.all([
          admin.from("user_access").select("user_id, online_reading_enabled, download_enabled, updated_at"),
          admin.from("admin_users").select("user_id"),
        ]);
      if (accessError) throw accessError;
      if (adminRowsError) throw adminRowsError;

      // Keep the existing user list usable when the optional block migration has not run yet.
      let blockRows = [];
      const blockResult = await admin.from("user_access").select("user_id, is_blocked, blocked_until");
      if (!blockResult.error) {
        blockRows = blockResult.data || [];
      } else if (!isMissingBlockColumns(blockResult.error)) {
        throw blockResult.error;
      }
      const blockById = new Map((blockRows || []).map((row) => [row.user_id, row]));
      const accessById = new Map((accessRows || []).map((row) => [row.user_id, { ...row, ...(blockById.get(row.user_id) || {}) }]));
      const adminIds = new Set((adminRows || []).map((row) => row.user_id));
      const users = allUsers.map((user) => {
        const access = accessById.get(user.id);
        return {
          id: user.id,
          email: user.email || "",
          created_at: user.created_at,
          email_confirmed_at: user.email_confirmed_at,
          online_reading_enabled: access?.online_reading_enabled === true,
          download_enabled: access?.download_enabled === true,
          is_admin: adminIds.has(user.id),
          is_blocked: Boolean(
            (access?.is_blocked === true && (!access?.blocked_until || Date.parse(access.blocked_until) > Date.now())) ||
            (user.banned_until && Date.parse(user.banned_until) > Date.now())
          ),
          blocked_until: access?.blocked_until || user.banned_until || null,
        };
      }).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));

      return reply({ users });
    }

    if (payload?.action === "block" || payload?.action === "unblock") {
      const userId = String(payload.userId || "");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
        return reply({ error: "Invalid user ID" }, 400);
      }
      if (userId === authData.user.id) {
        return reply({ error: "You cannot block your own administrator account" }, 403);
      }

      const { data: targetAdmin, error: targetAdminError } = await admin
        .from("admin_users").select("user_id").eq("user_id", userId).maybeSingle();
      if (targetAdminError) throw targetAdminError;
      if (targetAdmin) {
        return reply({ error: "Administrator accounts cannot be blocked from this list" }, 403);
      }

      const { data: targetUser, error: targetError } = await admin.auth.admin.getUserById(userId);
      if (targetError || !targetUser?.user) return reply({ error: "User not found" }, 404);

      if (payload.action === "block") {
        const duration = String(payload.duration || "");
        const allowedDurations: Record<string, { milliseconds: number; authDuration: string }> = {
          "24h": { milliseconds: 24 * 60 * 60 * 1000, authDuration: "24h" },
          "7d": { milliseconds: 7 * 24 * 60 * 60 * 1000, authDuration: "168h" },
          "30d": { milliseconds: 30 * 24 * 60 * 60 * 1000, authDuration: "720h" },
        };
        const selectedDuration = allowedDurations[duration];
        if (!selectedDuration) {
          return reply({ error: "Choose a supported temporary block duration" }, 400);
        }

        const blockedUntil = new Date(Date.now() + selectedDuration.milliseconds).toISOString();
        const { error: banError } = await admin.auth.admin.updateUserById(userId, {
          ban_duration: selectedDuration.authDuration,
        });
        if (banError) throw banError;

        const { data: access, error: accessError } = await admin.from("user_access").upsert({
          user_id: userId,
          is_blocked: true,
          blocked_until: blockedUntil,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id" })
          .select("user_id, is_blocked, blocked_until").single();

        if (accessError) {
          await admin.auth.admin.updateUserById(userId, { ban_duration: "none" });
          throw accessError;
        }
        return reply({ blocked: true, access });
      }

      const { error: unbanError } = await admin.auth.admin.updateUserById(userId, {
        ban_duration: "none",
      });
      if (unbanError) throw unbanError;

      const { data: access, error: accessError } = await admin.from("user_access").upsert({
        user_id: userId,
        is_blocked: false,
        blocked_until: null,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" })
        .select("user_id, is_blocked, blocked_until").single();
      if (accessError) throw accessError;
      return reply({ blocked: false, access });
    }

    if (payload?.action === "delete") {
      const userId = String(payload.userId || "");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
        return reply({ error: "Invalid user ID" }, 400);
      }

      // Never allow administrators to delete themselves or another admin account here.
      if (userId === authData.user.id) {
        return reply({ error: "You cannot delete your own administrator account" }, 403);
      }

      const { data: targetAdmin, error: targetAdminError } = await admin
        .from("admin_users").select("user_id").eq("user_id", userId).maybeSingle();
      if (targetAdminError) throw targetAdminError;
      if (targetAdmin) {
        return reply({ error: "Administrator accounts cannot be deleted from this list" }, 403);
      }

      const { data: targetUser, error: targetError } = await admin.auth.admin.getUserById(userId);
      if (targetError || !targetUser?.user) return reply({ error: "User not found" }, 404);

      // Deleting the Auth user also cascades the linked user_access permission row.
      const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
      if (deleteError) throw deleteError;

      return reply({ deleted: true, userId });
    }

    if (payload?.action === "update") {
      const userId = String(payload.userId || "");
      const onlineReadingEnabled = payload.onlineReadingEnabled;
      const downloadEnabled = payload.downloadEnabled;
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId) ||
          typeof onlineReadingEnabled !== "boolean" || typeof downloadEnabled !== "boolean") {
        return reply({ error: "Invalid user permissions" }, 400);
      }

      const { data: targetUser, error: targetError } = await admin.auth.admin.getUserById(userId);
      if (targetError || !targetUser?.user) return reply({ error: "User not found" }, 404);

      const { data, error } = await admin.from("user_access").upsert({
        user_id: userId,
        online_reading_enabled: onlineReadingEnabled,
        download_enabled: downloadEnabled,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" }).select("user_id, online_reading_enabled, download_enabled, updated_at").single();
      if (error) throw error;
      return reply({ access: data });
    }

    return reply({ error: "Unknown action" }, 400);
  } catch (error) {
    console.error("manage-users error:", error);
    const detail = error instanceof Error ? error.message : String(error || "Unknown error");
    return reply({ error: detail || "Unknown error" }, 500);
  }
});
