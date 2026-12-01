import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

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

    const { data: book, error: bookError } = await admin
      .from("books")
      .select("file_path, is_published, download_enabled")
      .eq("id", bookId)
      .maybeSingle();
    if (bookError) throw bookError;
    if (!book || !book.is_published || !book.file_path) {
      return new Response(JSON.stringify({ error: "Book is not available" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const { data: settings, error: settingsError } = await admin
      .from("site_settings").select("downloads_enabled").eq("id", true).single();
    if (settingsError) throw settingsError;
    if (action === "download" && (!settings.downloads_enabled || !book.download_enabled)) {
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
