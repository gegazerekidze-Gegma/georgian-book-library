import { createClient } from "npm:@supabase/supabase-js@^2";
import { corsHeaders } from "npm:@supabase/supabase-js@^2/cors";

function isMissingOnlineReadingColumn(error: { code?: string; message?: string; details?: string }) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("online_reading_enabled") &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { bookId, action } = await req.json();
    if (typeof bookId !== "string" || !/^[0-9a-f-]{36}$/i.test(bookId)) {
      return new Response(JSON.stringify({ error: "Invalid book ID" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (action !== "read" && action !== "download") {
      return new Response(JSON.stringify({ error: "Action must be read or download" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = Deno.env.get("SUPABASE_URL");
    const secretsRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    const secretKey = secretsRaw
      ? JSON.parse(secretsRaw).default
      : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !secretKey) throw new Error("Server configuration is missing");

    // Privileged key is used only inside this server-side Edge Function.
    const admin = createClient(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    let { data: book, error: bookError } = await admin
      .from("books")
      .select("file_path, is_published, online_reading_enabled, download_enabled")
      .eq("id", bookId)
      .maybeSingle();

    if (bookError && isMissingOnlineReadingColumn(bookError)) {
      // Keep older database deployments working until the per-book migration is applied.
      const legacyBook = await admin.from("books")
        .select("file_path, is_published, download_enabled")
        .eq("id", bookId)
        .maybeSingle();
      if (legacyBook.error) throw legacyBook.error;
      book = legacyBook.data;
      bookError = null;
    }
    if (bookError) throw bookError;
    if (!book || !book.is_published || !book.file_path) {
      return new Response(JSON.stringify({ error: "Book is not available" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    let { data: settings, error: settingsError } = await admin
      .from("site_settings")
      .select("downloads_enabled, online_reading_enabled")
      .eq("id", true)
      .single();

    if (settingsError && isMissingOnlineReadingColumn(settingsError)) {
      // Backward-compatible until the online_reading_enabled SQL migration is applied.
      const legacy = await admin.from("site_settings")
        .select("downloads_enabled").eq("id", true).single();
      if (legacy.error) throw legacy.error;
      settings = legacy.data;
      settingsError = null;
    }
    if (settingsError) throw settingsError;

    if (action === "read" &&
        (settings?.online_reading_enabled === false || book.online_reading_enabled === false)) {
      return new Response(JSON.stringify({ error: "Online reading is disabled" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    if (action === "download" && (!settings?.downloads_enabled || !book.download_enabled)) {
      return new Response(JSON.stringify({ error: "Downloads are disabled" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const { data: signed, error: signError } = await admin.storage
      .from("book-files")
      .createSignedUrl(book.file_path, 60, { download: action === "download" });
    if (signError || !signed?.signedUrl) throw signError ?? new Error("Could not create signed URL");

    return new Response(JSON.stringify({ url: signed.signedUrl }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("book-access error:", error);
    return new Response(JSON.stringify({ error: "Unable to open this book right now" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
});
