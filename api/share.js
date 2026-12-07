const SITE_URL = "https://gegabooks.com.ge";
const SUPABASE_URL = "https://yaeblogvsyrmpywyffkb.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pN8MdFISEk9eAj5b36Jl4g_lWdloSvB";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function cleanText(value, maxLength) {
  const text = String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;
  const shortened = text.slice(0, maxLength - 1);
  const lastSpace = shortened.lastIndexOf(" ");
  return (lastSpace > maxLength * 0.65 ? shortened.slice(0, lastSpace) : shortened) + "…";
}

function getCoverUrl(book) {
  if (book.cover_path) {
    const encodedPath = String(book.cover_path).split("/").map(encodeURIComponent).join("/");
    return SUPABASE_URL + "/storage/v1/object/public/book-covers/" + encodedPath;
  }
  if (book.cover_url) {
    try {
      const url = new URL(book.cover_url);
      if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
    } catch (_) {}
  }
  return "";
}

function renderPage(book, shareUrl, bookUrl) {
  const title = cleanText(book.title, 160);
  const author = cleanText(book.author, 120);
  const bookDescription = cleanText(book.description, 220);
  const description = bookDescription
    ? bookDescription + " — აღმოაჩინე GegaEbooks-ის ქართულ ელექტრონულ ბიბლიოთეკაში."
    : "აღმოაჩინე „" + title + "“ GegaEbooks-ის ქართულ ელექტრონულ ბიბლიოთეკაში.";
  const pageTitle = title + " — " + author + " | GegaEbooks";
  const image = getCoverUrl(book);
  const imageMeta = image
    ? '<meta property="og:image" content="' + escapeHtml(image) + '">' +
      '<meta property="og:image:secure_url" content="' + escapeHtml(image) + '">' +
      '<meta property="og:image:alt" content="' + escapeHtml(title + " — წიგნის ყდა") + '">' +
      '<meta name="twitter:image" content="' + escapeHtml(image) + '">'
    : "";
  const poster = image
    ? '<img class="cover" src="' + escapeHtml(image) + '" alt="' + escapeHtml(title + " — წიგნის ყდა") + '">'
    : '<div class="cover-placeholder">GegaEbooks</div>';
  const safeBookUrl = escapeHtml(bookUrl);
  const redirectScriptUrl = JSON.stringify(bookUrl).replace(/</g, "\\u003c");

  return '<!doctype html><html lang="ka"><head>' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escapeHtml(pageTitle) + '</title>' +
    '<meta name="description" content="' + escapeHtml(description) + '">' +
    '<meta property="og:type" content="article">' +
    '<meta property="og:locale" content="ka_GE">' +
    '<meta property="og:site_name" content="GegaEbooks">' +
    '<meta property="og:title" content="' + escapeHtml(pageTitle) + '">' +
    '<meta property="og:description" content="' + escapeHtml(description) + '">' +
    '<meta property="og:url" content="' + escapeHtml(shareUrl) + '">' + imageMeta +
    '<meta name="twitter:card" content="' + (image ? "summary_large_image" : "summary") + '">' +
    '<meta name="twitter:title" content="' + escapeHtml(pageTitle) + '">' +
    '<meta name="twitter:description" content="' + escapeHtml(description) + '">' +
    '<meta name="theme-color" content="#101114">' +
    '<style>' +
      '*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% 10%,#282238 0,#101114 65%);color:#f1eee9;font-family:Arial,sans-serif;display:grid;place-items:center;padding:28px}' +
      '.card{width:min(760px,100%);display:grid;grid-template-columns:minmax(150px,250px) minmax(0,1fr);gap:32px;align-items:center;padding:30px;border:1px solid #594b50;border-radius:16px;background:linear-gradient(145deg,#211b29f2,#15151bf5);box-shadow:0 24px 70px #0008}' +
      '.cover{display:block;width:100%;max-height:370px;aspect-ratio:2/3;object-fit:contain;background:#0c0d11;border-radius:7px;box-shadow:0 16px 34px #0008}.cover-placeholder{aspect-ratio:2/3;display:grid;place-items:center;background:linear-gradient(145deg,#5d4c5c,#1d2430);font-family:Georgia,serif;font-size:24px;color:#e8dcc5;border-radius:7px}' +
      '.eyebrow{font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#c6ad7b;font-weight:bold}.brand{font-size:13px;color:#c6ad7b;letter-spacing:1px;margin-bottom:30px}.brand b{color:#fff}.details h1{font-family:Georgia,serif;font-size:clamp(27px,5vw,40px);line-height:1.2;margin:12px 0}.author{color:#c6b7ad;font-size:16px;margin:0 0 22px}.description{color:#c4c0c8;font-size:14px;line-height:1.8}.cta{display:inline-flex;align-items:center;justify-content:center;margin-top:18px;padding:13px 20px;border-radius:7px;background:#c6f36a;color:#171a12;font-weight:bold;text-decoration:none;font-size:13px}.note{margin-top:18px;color:#827c89;font-size:11px}' +
      '@media(max-width:560px){body{padding:15px}.card{grid-template-columns:minmax(95px,34%) minmax(0,1fr);gap:18px;padding:18px}.brand{margin-bottom:20px}.author{font-size:13px}.description{font-size:12px;line-height:1.65}.cover{max-height:270px}.details h1{font-size:25px}.cta{padding:11px 14px;font-size:12px}}' +
    '</style></head><body><main class="card">' + poster +
    '<section class="details"><div class="brand"><b>GegaEbooks</b> · ქართული ელექტრონული ბიბლიოთეკა</div>' +
    '<div class="eyebrow">წიგნის რეკომენდაცია</div><h1>' + escapeHtml(title) + '</h1>' +
    '<p class="author">' + escapeHtml(author) + '</p><p class="description">' + escapeHtml(description) + '</p>' +
    '<a class="cta" href="' + safeBookUrl + '">წიგნის ნახვა ↗</a>' +
    '<p class="note">GegaEbooks · შენი ციფრული ბიბლიოთეკა</p></section></main>' +
    '<script>setTimeout(function(){window.location.replace(' + redirectScriptUrl + ');},900);</script>' +
    '</body></html>';
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).send("Method not allowed");
  }

  const requestUrl = new URL(req.url || "/api/share", SITE_URL);
  const id = String(requestUrl.searchParams.get("id") || req.query?.id || "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return res.status(400).send("Invalid book link");
  }

  const fields = [
    "id,title,author,description,genre,year,cover_path,cover_url,is_published",
    "id,title,author,description,genre,year,cover_path,is_published"
  ];
  let book = null;

  for (const select of fields) {
    const query = new URL(SUPABASE_URL + "/rest/v1/books");
    query.searchParams.set("select", select);
    query.searchParams.set("id", "eq." + id);
    query.searchParams.set("is_published", "eq.true");
    query.searchParams.set("limit", "1");

    try {
      const response = await fetch(query.toString(), {
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY,
          Accept: "application/json"
        },
        signal: AbortSignal.timeout(7000)
      });
      if (!response.ok) {
        if (select.includes("cover_url")) continue;
        console.error("Book share lookup failed:", response.status);
        return res.status(502).send("Book details are temporarily unavailable");
      }
      const rows = await response.json();
      book = Array.isArray(rows) ? rows[0] : null;
      break;
    } catch (error) {
      console.error("Book share lookup error:", error);
      return res.status(502).send("Book details are temporarily unavailable");
    }
  }

  if (!book) return res.status(404).send("Book not found");

  const shareUrl = SITE_URL + "/api/share?id=" + encodeURIComponent(id);
  const bookUrl = SITE_URL + "/?book=" + encodeURIComponent(id);

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=86400");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.status(200).send(renderPage(book, shareUrl, bookUrl));
};
