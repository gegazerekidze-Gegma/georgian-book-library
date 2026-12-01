import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { bookId, action } = await req.json();
    if (typeof bookId !== "string" || !/^[0-9a-f-]{36}$/i.test(bookId)) {
      return new Response(JSON.stringify({ error: "Invalid book ID" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (action !== "read" && action !== "download") {
      return new Response(JSON.stringify({ error: "Action must be read or download" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) throw new Error("Server configuration is missing");

    // Service-role credentials stay inside this Edge Function and are never sent to the browser.
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: book, error } = await supabase
      .from("books")
      .select("file_path, is_published, download_enabled")
      .eq("id", bookId)
      .maybeSingle();

    if (error) throw error;
    if (!book || !book.is_published || !book.file_path) {
      return new Response(JSON.stringify({ error: "Book is not available" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    if (action === "download" && !book.download_enabled) {
      return new Response(JSON.stringify({ error: "Downloads are disabled for this book" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const { data: signed, error: signError } = await supabase.storage
      .from("book-files")
      .createSignedUrl(book.file_path, 60, { download: action === "download" });

    if (signError || !signed?.signedUrl) throw signError ?? new Error("Could not create signed URL");

    return new Response(JSON.stringify({ url: signed.signedUrl }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("book-access error:", error);
    return new Response(JSON.stringify({ error: "Unable to open this book right now" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
});
