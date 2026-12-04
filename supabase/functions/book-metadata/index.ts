import { createClient } from "npm:@supabase/supabase-js@^2";
import { corsHeaders } from "npm:@supabase/supabase-js@^2/cors";

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
function firstString(value: unknown): string {
  if (Array.isArray(value)) return String(value.find((item) => item !== null && item !== undefined && String(item).trim()) || "");
  return value === null || value === undefined ? "" : String(value);
}
function cleanText(value: unknown): string {
  return String(value || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p\s*>/gi, "\n\n")
    .replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/\s+\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]{2,}/g, " ").trim().slice(0, 12000);
}
function yearFromDate(value: string): string {
  return String(value || "").match(/\b(1[5-9]\d{2}|20\d{2}|21\d{2})\b/)?.[1] || "";
}
function safeHttpsUrl(value: unknown): string {
  try {
    const url = new URL(String(value || ""));
    if (url.protocol === "http:" && url.hostname.endsWith("books.google.com")) url.protocol = "https:";
    return url.protocol === "https:" ? url.toString() : "";
  } catch { return ""; }
}
function normalizeOpenLibrary(item: Record<string, unknown>) {
  const publishedDate = firstString(item.publish_date);
  const isbnList = Array.isArray(item.isbn) ? item.isbn.map(String) : [];
  const isbn = isbnList.find((v) => v.replace(/[^0-9X]/gi, "").length === 13) ||
    isbnList.find((v) => v.replace(/[^0-9X]/gi, "").length === 10) || "";
  const coverId = item.cover_i ? String(item.cover_i) : "";
  const key = String(item.key || "");
  const coverUrl = coverId ? "https://covers.openlibrary.org/b/id/" + encodeURIComponent(coverId) + "-L.jpg?default=false" :
    (isbn ? "https://covers.openlibrary.org/b/isbn/" + encodeURIComponent(isbn) + "-L.jpg?default=false" : "");
  return {
    id:"ol:" + key, source:"openlibrary", sourceLabel:"Open Library",
    title:firstString(item.title), authors:Array.isArray(item.author_name) ? item.author_name.map(String) : [],
    publisher:firstString(item.publisher), publishedDate,
    year:firstString(item.first_publish_year) || yearFromDate(publishedDate),
    pageCount:Number(item.number_of_pages_median) || null, isbn,
    language:firstString(item.language),
    categories:Array.isArray(item.subject) ? item.subject.slice(0,5).map(String) : [],
    description:cleanText(item.description), coverUrl,
    sourceUrl:key.startsWith("/") ? "https://openlibrary.org" + key : "",
  };
}
function normalizeGoogleBooks(item: Record<string, unknown>) {
  const info = item.volumeInfo && typeof item.volumeInfo === "object" ? item.volumeInfo as Record<string, unknown> : {};
  const ids = Array.isArray(info.industryIdentifiers) ? info.industryIdentifiers as Record<string, unknown>[] : [];
  const isbn13 = ids.find((entry) => entry.type === "ISBN_13");
  const isbn10 = ids.find((entry) => entry.type === "ISBN_10");
  const publishedDate = firstString(info.publishedDate);
  const images = info.imageLinks && typeof info.imageLinks === "object" ? info.imageLinks as Record<string, unknown> : {};
  return {
    id:"gb:" + String(item.id || ""), source:"googlebooks", sourceLabel:"Google Books",
    title:firstString(info.title), authors:Array.isArray(info.authors) ? info.authors.map(String) : [],
    publisher:firstString(info.publisher), publishedDate, year:yearFromDate(publishedDate),
    pageCount:Number(info.pageCount) || null,
    isbn:firstString(isbn13?.identifier || isbn10?.identifier),
    language:firstString(info.language),
    categories:Array.isArray(info.categories) ? info.categories.map(String) : [],
    description:cleanText(info.description),
    coverUrl:safeHttpsUrl(images.thumbnail || images.smallThumbnail),
    sourceUrl:safeHttpsUrl(info.infoLink),
  };
}
async function fetchJson(url: URL, headers: Record<string,string> = {}) {
  const response = await fetch(url, { headers, signal:AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Provider HTTP " + response.status);
  return await response.json();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers:corsHeaders });
  if (req.method !== "POST") return reply({error:"Method not allowed"},405);
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const publicRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
    const publicKey = publicRaw ? JSON.parse(publicRaw).default : Deno.env.get("SUPABASE_ANON_KEY");
    const secretRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    const secretKey = secretRaw ? JSON.parse(secretRaw).default : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !publicKey || !secretKey) return reply({error:"Supabase-ის სერვერული კონფიგურაცია არასრულია."},500);

    const authClient = createClient(supabaseUrl,publicKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const adminClient = createClient(supabaseUrl,secretKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i,"");
    if (!token || token === authHeader) return reply({error:"ამ ფუნქციის გამოსაყენებლად ადმინისტრატორის ანგარიშში შედი."},401);
    const auth = await authClient.auth.getUser(token);
    if (auth.error || !auth.data?.user) return reply({error:"ადმინისტრატორის სესია არასწორია ან ვადა გაუვიდა."},401);
    const adminRow = await adminClient.from("admin_users").select("user_id").eq("user_id",auth.data.user.id).maybeSingle();
    if (adminRow.error) throw adminRow.error;
    if (!adminRow.data) return reply({error:"მეტამონაცემების მოძიება მხოლოდ ადმინისტრატორს შეუძლია."},403);

    const payload = await req.json();
    const action = String(payload?.action || "");
    if (action === "search") {
      const query = String(payload?.query || "").trim().slice(0,200);
      if (query.length < 2) return reply({error:"შეიყვანე ISBN ან წიგნის სათაური."},400);
      const compact = query.replace(/[^0-9X]/gi,"");
      const isIsbn = /^\d{10}(\d{3})?$/i.test(compact);
      const olUrl = new URL("https://openlibrary.org/search.json");
      if (isIsbn) olUrl.searchParams.set("isbn",compact); else olUrl.searchParams.set("q",query);
      olUrl.searchParams.set("limit","10");
      olUrl.searchParams.set("fields","key,title,author_name,first_publish_year,cover_i,publish_date,publisher,isbn,number_of_pages_median,language,subject,description");
      const googleUrl = new URL("https://www.googleapis.com/books/v1/volumes");
      googleUrl.searchParams.set("q",isIsbn ? "isbn:" + compact : query);
      googleUrl.searchParams.set("maxResults","10"); googleUrl.searchParams.set("printType","books"); googleUrl.searchParams.set("projection","full");
      const outcomes = await Promise.allSettled([
        fetchJson(olUrl,{"User-Agent":"GegaEbooks/1.0 (admin book metadata lookup)"}),
        fetchJson(googleUrl),
      ]);
      const results:Record<string,unknown>[] = [];
      const providers = [{label:"Open Library",count:0,available:false},{label:"Google Books",count:0,available:false}];
      if (outcomes[0].status === "fulfilled") {
        const docs = Array.isArray(outcomes[0].value?.docs) ? outcomes[0].value.docs : [];
        const normalized = docs.map(normalizeOpenLibrary).filter((entry) => entry.title);
        results.push(...normalized); providers[0].count=normalized.length; providers[0].available=true;
      } else console.warn("Open Library lookup failed:",outcomes[0].reason);
      if (outcomes[1].status === "fulfilled") {
        const items = Array.isArray(outcomes[1].value?.items) ? outcomes[1].value.items : [];
        const normalized = items.map(normalizeGoogleBooks).filter((entry) => entry.title);
        results.push(...normalized); providers[1].count=normalized.length; providers[1].available=true;
      } else console.warn("Google Books lookup failed:",outcomes[1].reason);
      if (!providers.some((entry) => entry.available)) return reply({error:"Open Library-სა და Google Books-თან დაკავშირება ვერ მოხერხდა."},502);
      return reply({results,providers});
    }

    if (action === "translate") {
      const sourceText = String(payload?.text || "").trim();
      if (!sourceText) return reply({error:"თარგმნისთვის ტექსტი ცარიელია."},400);
      if (sourceText.length > 6000) return reply({error:"აღწერა ძალიან გრძელია (მაქსიმუმ 6000 სიმბოლო)."},413);
      const apiKey = Deno.env.get("GOOGLE_TRANSLATE_API_KEY");
      if (!apiKey) return reply({
        error:"ქართულად თარგმნისთვის Supabase-ში GOOGLE_TRANSLATE_API_KEY secret უნდა დაამატო.",
        code:"TRANSLATION_NOT_CONFIGURED"
      },503);
      const params = new URLSearchParams();
      params.set("q",sourceText); params.set("target","ka"); params.set("format","text");
      const response = await fetch("https://translation.googleapis.com/language/translate/v2?key=" + encodeURIComponent(apiKey),{
        method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
        body:params.toString(),signal:AbortSignal.timeout(20000)
      });
      const result = await response.json();
      if (!response.ok) {
        console.error("Google Translation API error:",result?.error?.message || response.status);
        return reply({error:"Google Cloud Translation API-მ თარგმნა ვერ შეასრულა. შეამოწმე API-ის ჩართვა, გასაღები და Billing."},502);
      }
      const translatedText = result?.data?.translations?.[0]?.translatedText;
      if (typeof translatedText !== "string" || !translatedText.trim()) return reply({error:"თარგმნილი ტექსტი ვერ მივიღეთ."},502);
      return reply({translatedText,detectedSourceLanguage:result?.data?.translations?.[0]?.detectedSourceLanguage || ""});
    }
    return reply({error:"უცნობი მოქმედება."},400);
  } catch (error) {
    console.error("book-metadata error:",error instanceof Error ? error.message : error);
    return reply({error:"წიგნის მონაცემების დამუშავება ვერ მოხერხდა. Supabase-ის ფუნქციის ჟურნალში გადაამოწმე შეცდომა."},500);
  }
});
