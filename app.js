const starterBooks = [
 {id:"demo-1",title:"მარტოსული პლანეტა",author:"ნიკა ლომიძე",genre:"შემეცნებითი ფანტასტიკა",year:"2024",description:"მომავლის სამყაროში მოგზაურობა, სადაც ერთი აღმოჩენა კაცობრიობის ბედს ცვლის.",tone:"tone1",symbol:"✦",format:"EPUB"},
 {id:"demo-2",title:"ჩრდილის ქალაქი",author:"ანა ბერიძე",genre:"დეტექტივი",year:"2023",description:"ქალაქში მომხდარი უცნაური ამბები გამომძიებელს წარსულის საიდუმლოებამდე მიიყვანს.",tone:"tone2",symbol:"⌁",format:"PDF"},
 {id:"demo-3",title:"უკანასკნელი სიზმარი",author:"გიორგი ქავთარაძე",genre:"დრამა",year:"2022",description:"ემოციური ამბავი არჩევანზე, დანაკარგსა და მეორე შანსზე.",tone:"tone3",symbol:"☾",format:"EPUB"},
 {id:"demo-4",title:"მწვანე ჰორიზონტი",author:"მარიამ გელაშვილი",genre:"ფანტასტიკა",year:"2025",description:"ფანტასტიკური თავგადასავალი უცნობ მიწაზე, სადაც ბუნებას საკუთარი მეხსიერება აქვს.",tone:"tone4",symbol:"❋",format:"PDF"},
 {id:"demo-5",title:"მინის ოთახი",author:"დავით მაისურაძე",genre:"დეტექტივი",year:"2021",description:"დახურული ოთახის საიდუმლო, რომელშიც ყველა მოწმე რაღაცას მალავს.",tone:"tone5",symbol:"◇",format:"PDF"},
 {id:"demo-6",title:"დროის მიღმა",author:"ელენე ჯაფარიძე",genre:"შემეცნებითი ფანტასტიკა",year:"2024",description:"მეცნიერი ექსპერიმენტს ატარებს, რომელიც დროის აღქმას სამუდამოდ ცვლის.",tone:"tone6",symbol:"⌛",format:"EPUB"}
];

const config = window.SUPABASE_CONFIG || {};
const configured = Boolean(
  window.supabase?.createClient &&
  config.url && config.publishableKey &&
  !config.url.includes("PASTE_") &&
  !config.publishableKey.includes("PASTE_")
);
const db = configured ? window.supabase.createClient(config.url, config.publishableKey) : null;

let books = configured ? [] : starterBooks.map(book => ({...book}));
let activeGenre = "ყველა";
let activeAuthor = "";
let activeFormat = "";
let activeYear = "";
let activeSort = "latest";
let currentCatalogPage = 1;
const CATALOG_PAGE_SIZE = 12;
let adminBookCurrentPage = 1;
let ADMIN_BOOKS_PAGE_SIZE = 10;
let adminBookSelectedIds = new Set();
let adminUserCurrentPage = 1;
let ADMIN_USERS_PAGE_SIZE = 10;
let adminInboxFilter = "all";
let adminUnifiedInboxItems = [];
let adminBatchUploadQueue = [];
let adminDirtyFormKeys = new Set();
let bookRatingSummaries = new Map();
let authorsPanelEnabled = true;
let registrationEnabled = true;
let extendedSettingsAvailable = !configured;
let maintenanceModeEnabled = false;
let maintenanceMessage = "საიტი დროებით ტექნიკურ სამუშაოებს გადის. გთხოვ, მოგვიანებით დაბრუნდი.";
let showDiscoveryPanelEnabled = true;
let showCollectionsPanelEnabled = true;
let showCommunityLinkEnabled = true;
let homepagePanelVisibility = {discovery:true, authors:true, collections:true, "community-link":true};
let homepagePanelSettingsAvailable = false;
const bookDetailVisibility = {
  author:true, genre:true, description:true, series:true, format:true,
  publishedDate:true, publisher:true, pageCount:true, language:true, metadataSource:true
};
let authorDirectoryOpen = false;
let authorProfileReturnToDirectory = false;
let authorsPanelSettingAvailable = true;
let pageCountColumnAvailable = !configured;
let comingSoonColumnsAvailable = !configured;
let onlineReadingScheduleColumnsAvailable = !configured;
let onlineReadingScheduleRefreshTimer = null;
let bookMetadataColumnsAvailable = !configured;
let bookSeriesColumnsAvailable = !configured;
let downloadPdfColumnAvailable = !configured;
let bookMetadataMatches = [];
let physicalBookDescriptionMatches = [];
let physicalBookMetadataMatches = [];
let authorsPanelSettingsReady = !configured;
let downloadsEnabled = true;
let onlineReadingEnabled = true;
let onlineReadingSettingAvailable = true;
let perBookReadingSettingAvailable = true;
let previewEnabled = false;
let previewSettingAvailable = true;
let siteSettingsLoaded = false;
let activeReader = null;
const DEFAULT_READER_PREFERENCES = Object.freeze({
  theme: "dark",
  fontFamily: "georgia",
  fontSize: 110,
  lineSpacing: "1.5",
  contentWidth: "100%",
  readerWidthVersion: 2
});
let readerPreferences = {...DEFAULT_READER_PREFERENCES};
let readerReturnTarget = "details";
let readerResizeTimer = null;
let readerToastTimer = null;
let adminUser = null;
let isAdmin = false;
let currentUser = null;
let authStateRevision = 0;
let currentUserAccess = {onlineReadingEnabled:false, downloadEnabled:false};
let userAccessReady = false;
let adminUsers = [];
let adminReports = [];
let adminDownloadRequests = [];
let adminInboxChannel = null;
let userNotifications = [];
let userNotificationsChannel = null;
let moderationPosts = [];
let moderationComments = [];
let scheduledPublications = [];

let userDownloadRequestChannel = null;
let activeBookDetailsId = "";
let physicalBooks = [];
let pendingDeleteBookId = null;
let loadingBooks = false;
let collections = [];
let authorProfiles = new Map();
let authorBiographyMatches = [];
let authorPhotoMatches = [];
let authorSelectedPhotoSource = null;
let authorProfilesAvailable = !configured;
let activeAuthorName = "";
let collectionsAvailable = !configured;
let favoriteAuthors = new Map();
let userReadingLists = [];
let userReadingListItems = [];
let userReadingListsReady = false;
let readerAnnotations = [];
let catalogAuditFilter = "all";
let favoriteAuthorsAvailable = !configured;
let favoriteAuthorsReady = !configured;
let favoriteAuthorsPageOpen = false;
let activeFavoriteAuthorKey = "";
let activeDiscoveryMood = "";
let discoveryPanelOpen = document.documentElement.classList.contains("discovery-route");
let handledSharedBookId = "";
const grid = document.querySelector("#bookGrid");
const filters = document.querySelector("#filters");
const search = document.querySelector("#search");
const adminDialog = document.querySelector("#adminDialog");
const isAdminPage = new URLSearchParams(window.location.search).get("admin") === "1";
const isStandaloneReaderPage = document.documentElement.classList.contains("reader-page");
let standaloneReaderLaunchStarted = false;
let resolveInitialAuthStateReady;
const initialAuthStateReady = new Promise(resolve => {
  resolveInitialAuthStateReady = resolve;
});

let analyticsVisitorKey = null;
let lastUserActivitySyncAt = 0;

function createAnalyticsUuid() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, char => {
    const random = Math.random() * 16 | 0;
    return (char === "x" ? random : (random & 3 | 8)).toString(16);
  });
}

function getAnalyticsVisitorKey() {
  if (analyticsVisitorKey) return analyticsVisitorKey;
  const storageKey = "gegaebooks.analytics.visitor.v1";
  try {
    analyticsVisitorKey = localStorage.getItem(storageKey);
    if (!analyticsVisitorKey) {
      analyticsVisitorKey = createAnalyticsUuid();
      localStorage.setItem(storageKey, analyticsVisitorKey);
    }
  } catch (_) {
    analyticsVisitorKey = createAnalyticsUuid();
  }
  return analyticsVisitorKey;
}

async function recordBookView(bookId) {
  if (!db || !bookId || String(bookId).startsWith("demo-")) return;
  try {
    const {error} = await db.rpc("record_book_view", {
      p_book_id: String(bookId),
      p_visitor_key: getAnalyticsVisitorKey()
    });
    if (error) console.warn("Book view analytics could not be saved:", error);
  } catch (error) {
    console.warn("Book view analytics could not be saved:", error);
  }
}

async function syncUserActivity() {
  if (!db || !currentUser || Date.now() - lastUserActivitySyncAt < 5 * 60 * 1000) return;
  try {
    const {error} = await db.rpc("record_user_activity");
    if (error) {
      console.warn("User activity could not be saved:", error);
      return;
    }
    lastUserActivitySyncAt = Date.now();
  } catch (error) {
    console.warn("User activity could not be saved:", error);
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
}

function normalizePublicationLanguage(value) {
  const language = String(value || "").trim().toLocaleLowerCase();
  if (["ka", "ge", "geo", "kat", "georgian", "ქართული", "ქართული ენა"].includes(language)) return "ქართული";
  if (["en", "eng", "english", "ინგლისური", "ინგლისური ენა"].includes(language)) return "ინგლისური";
  return "";
}

function normalizeBookFormat(format, filePath) {
  const pathOnly = String(filePath || "").split(/[?#]/, 1)[0];
  const pathExtension = pathOnly.match(/\.([a-z0-9]+)$/i)?.[1]?.toUpperCase() || "";
  if (pathExtension === "PDF" || pathExtension === "EPUB") return pathExtension;

  const normalized = String(format || "").trim().toUpperCase();
  if (normalized.includes("EPUB")) return "EPUB";
  if (normalized.includes("PDF")) return "PDF";
  return normalized || (pathOnly ? "PDF" : "");
}

function getTbilisiDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone:"Asia/Tbilisi", year:"numeric", month:"2-digit", day:"2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type,part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isOnlineReadingScheduleActive(enabled, startsAt) {
  if (!enabled) return true;
  const date = String(startsAt || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  return date <= getTbilisiDateKey();
}

function mapBook(row) {
  const coverUrl = row.cover_path
    ? db.storage.from("book-covers").getPublicUrl(row.cover_path).data.publicUrl
    : (row.cover_url || null);
  return {
    id: row.id, title: row.title, author: row.author, description: row.description || "",
    genre: row.genre === "შემეცნებითი ფანტასტიკა" ? "შემეცნებითი ფანტასტიკა" : (row.genre || "სხვა"),
    year: row.year || "", publishedDate: row.published_date || "", publisher: row.publisher || "",
    isbn: row.isbn || "", language: row.language || "", metadataSource: row.metadata_source || "",
    metadataSourceUrl: row.metadata_source_url || "", metadataCoverUrl: row.cover_url || "",
    seriesName: row.series_name || "", seriesNumber: row.series_number ?? "",
    pageCount: row.page_count ?? "", format: normalizeBookFormat(row.file_format, row.file_path),
    filePath: row.file_path, downloadFilePath: row.download_file_path || null,
    coverPath: row.cover_path, coverUrl, tone: "tone1", symbol: "✦",
    createdAt: row.created_at, isPublished: row.is_published,
    comingSoon: row.coming_soon === true, comingSoonDate: row.coming_soon_date || "",
    onlineReadingScheduled: row.online_reading_schedule_enabled === true,
    onlineReadingStartsAt: row.online_reading_starts_at || "",
    onlineReadingScheduleActive: isOnlineReadingScheduleActive(row.online_reading_schedule_enabled === true, row.online_reading_starts_at),
    deletedAt: row.deleted_at || null, deletedWasPublished: row.deleted_was_published === true,
    onlineReadingEnabled: row.online_reading_schedule_enabled === true
      ? isOnlineReadingScheduleActive(true,row.online_reading_starts_at)
      : (row.online_reading_enabled ?? true),
    downloadEnabled: row.download_enabled ?? true,
    pdfRequestEnabled: row.pdf_request_enabled ?? true,
    demo: false
  };
}

function scheduleOnlineReadingAvailabilityRefresh() {
  if (onlineReadingScheduleRefreshTimer !== null) {
    window.clearTimeout(onlineReadingScheduleRefreshTimer);
    onlineReadingScheduleRefreshTimer = null;
  }
  const nextDate = books
    .filter(book => book.onlineReadingScheduled && !book.onlineReadingScheduleActive && /^\d{4}-\d{2}-\d{2}$/.test(String(book.onlineReadingStartsAt || "")))
    .map(book => book.onlineReadingStartsAt)
    .sort()[0];
  if (!nextDate) return;
  // Georgia uses UTC+4. Refresh at the start of the selected calendar day
  // so an already-open catalogue also reveals its reading action automatically.
  const startsAt = new Date(nextDate + "T00:00:00+04:00").getTime();
  const delay = startsAt - Date.now() + 1200;
  if (delay <= 0) return;
  onlineReadingScheduleRefreshTimer = window.setTimeout(() => window.location.reload(), Math.min(delay, 2147480000));
}

function setBookDownloadSwitchHelp(selector, enabled) {
  const help = document.querySelector(selector);
  if (!help) return;
  help.textContent = enabled
    ? "ჩართულია — ამ წიგნის ჩამოტვირთვის ღილაკი გამოჩნდება იმ მკითხველებთან, ვისაც ანგარიშზე ჩამოტვირთვის უფლებაც აქვს."
    : "გამორთულია — ამ წიგნის პირდაპირი ჩამოტვირთვა შეზღუდულია. მკითხველს შეუძლია PDF ვერსიის მოთხოვნა, თუ ეს ფუნქცია მის ანგარიშზე ხელმისაწვდომია.";
}

function formatComingSoonDate(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const date = new Date(raw + "T12:00:00");
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ka-GE", {day:"numeric", month:"long", year:"numeric"});
}

function renderBookCardBadges(book) {
  const badges = [];
  if (book.comingSoon) {
    badges.push('<span class="book-card-badge book-card-badge-coming-soon">მალე</span>');
  }

  const rating = bookRatingSummaries.get(String(book.id));
  const averageRating = Number(rating?.averageRating) || 0;
  const ratingCount = Number(rating?.ratingCount) || 0;
  if (book.onlineReadingScheduled && !book.onlineReadingScheduleActive) {
    badges.push('<span class="book-card-badge book-card-badge-coming-soon">კითხვის გახსნა დაგეგმილია</span>');
  }
  if (ratingCount >= 3 && averageRating >= 4.5) {
    badges.push('<span class="book-card-badge book-card-badge-rated">მაღალი შეფასება</span>');
  }

  return badges.length
    ? '<div class="book-card-badges" aria-label="წიგნის ნიშნები">' + badges.join("") + '</div>'
    : "";
}

function cover(book, options = {}) {
  const image = book.coverUrl
    ? `<img class="book-poster" src="${escapeHtml(book.coverUrl)}" alt="ყდა: ${escapeHtml(book.title)}">`
    : `<span class="cover-symbol">${escapeHtml(book.symbol || "✦")}</span><span class="cover-title">${escapeHtml(book.title)}</span><span class="cover-author">${escapeHtml(book.author)}</span>`;
  const badges = options.showBadges ? renderBookCardBadges(book) : "";
  return `<div class="cover ${escapeHtml(book.tone || "tone1")}">${image}${badges}</div>`;
}


function renderFilters() {
  const availableGenres = [...new Set(
    books
      .filter(book => book.demo || book.isPublished === true)
      .map(book => String(book.genre || "").trim())
      .filter(Boolean)
  )];

  if (activeGenre !== "ყველა" && !availableGenres.includes(activeGenre)) {
    activeGenre = "ყველა";
  }

  const options = [
    {genre:"ყველა", label:"ყველა წიგნი"},
    ...availableGenres.map(genre => ({genre, label:genre}))
  ];

  filters.innerHTML = options.map(option => `
    <button class="filter ${activeGenre === option.genre ? "active" : ""}"
      type="button" data-genre="${escapeHtml(option.genre)}">${escapeHtml(option.label)}</button>
  `).join("");
}

function getAuthorCatalogEntries(sourceBooks) {
  const authorsByKey = new Map();
  sourceBooks.forEach(book => {
    const name = String(book.author || "").trim();
    if (!name) return;
    const key = name.toLocaleLowerCase();
    const latestAddedAt = Date.parse(book.createdAt || "") || 0;
    const existing = authorsByKey.get(key);
    if (existing) {
      existing.count += 1;
      existing.latestAddedAt = Math.max(existing.latestAddedAt, latestAddedAt);
    } else {
      authorsByKey.set(key, {name, count:1, latestAddedAt});
    }
  });
  return [...authorsByKey.values()];
}

function renderAuthors(visibleBooks) {
  const sidebar = document.querySelector("#authorsSidebar");
  const shouldShowSidebar = authorsPanelSettingsReady && isHomepagePanelEnabled("authors");
  if (sidebar) sidebar.classList.toggle("hidden", !shouldShowSidebar);
  if (!shouldShowSidebar) {
    syncCatalogSidebarsVisibility();
    return;
  }

  const authorList = document.querySelector("#authorList");
  const authorCount = document.querySelector("#authorCount");
  // The sidebar always shows the three most recently active authors.
  const authors = getAuthorCatalogEntries(visibleBooks).sort((a, b) =>
    b.latestAddedAt - a.latestAddedAt || a.name.localeCompare(b.name, "ka")
  );

  authorCount.textContent = String(authors.length);
  authorList.innerHTML = authors.length
    ? authors.slice(0, 3).map(author => `
        <button class="author-list-item ${activeAuthor === author.name ? "active" : ""}"
          type="button" data-sidebar-author="${escapeHtml(author.name)}"
          aria-pressed="${activeAuthor === author.name}">
          <span class="author-list-name">${escapeHtml(author.name)}</span>
          <span class="author-list-count">${author.count}</span>
        </button>
      `).join("") +
      (authors.length > 3 ? `
        <button class="authors-show-more" type="button" data-open-authors-directory>
          მეტის ნახვა
        </button>
      ` : "")
    : '<p class="authors-empty">ავტორები ჯერ არ დამატებულა.</p>';
  syncCatalogSidebarsVisibility();
}

function openAllAuthorsPage() {
  favoriteAuthorsPageOpen = false;
  activeFavoriteAuthorKey = "";
  authorDirectoryOpen = true;
  authorProfileReturnToDirectory = false;

  const publishedBooks = books.filter(book => book.demo || book.isPublished === true);
  const authors = getAuthorCatalogEntries(publishedBooks)
    .sort((a, b) => a.name.localeCompare(b.name, "ka"));
  const details = document.querySelector("#bookDetails");

  details.innerHTML = `
    <div class="all-authors-page">
      <button class="secondary-btn all-authors-back" type="button" data-all-authors-back>← კატალოგში დაბრუნება</button>
      <div class="all-authors-heading">
        <div class="eyebrow">GegaEbooks-ის ბიბლიოთეკა</div>
        <h2>ყველა ავტორი</h2>
        <p>ავტორები ანბანური თანმიმდევრობით · სულ ${authors.length}</p>
      </div>
      ${authors.length
        ? `<div class="all-authors-grid">${authors.map(author => `
            <button class="all-author-card" type="button" data-open-author="${escapeHtml(author.name)}">
              <span class="all-author-monogram" aria-hidden="true">${escapeHtml(author.name.charAt(0).toLocaleUpperCase("ka"))}</span>
              <span class="all-author-copy">
                <b>${escapeHtml(author.name)}</b>
                <small>${author.count} წიგნი</small>
              </span>
              <span class="all-author-arrow" aria-hidden="true">›</span>
            </button>
          `).join("")}</div>`
        : '<p class="authors-empty">ავტორები ჯერ არ დამატებულა.</p>'}
    </div>`;

  document.querySelector("#catalogBrowse").classList.add("hidden");
  document.querySelector("#bookInlineView").classList.remove("hidden");
  document.querySelector("#catalog").scrollIntoView({behavior:"smooth",block:"start"});
}

function renderCatalogControls(visibleBooks) {
  const formatSelect = document.querySelector("#filterFormat");
  const yearSelect = document.querySelector("#filterYear");
  const sortSelect = document.querySelector("#sortBooks");
  if (sortSelect) sortSelect.value = activeSort;

  if (formatSelect) {
    const formats = [...new Set(visibleBooks.map(book => String(book.format || "").trim().toUpperCase()).filter(Boolean))]
      .sort((a,b) => a.localeCompare(b, "en"));
    if (activeFormat && !formats.includes(activeFormat)) activeFormat = "";
    formatSelect.innerHTML = '<option value="">ყველა ფორმატი</option>' +
      formats.map(format => `<option value="${escapeHtml(format)}">${escapeHtml(format)}</option>`).join("");
    formatSelect.value = activeFormat;
  }

  if (yearSelect) {
    const years = [...new Set(visibleBooks.map(book => String(book.year || "").trim()).filter(year => /^\d{4}$/.test(year)))]
      .sort((a,b) => Number(b) - Number(a));
    if (activeYear && !years.includes(activeYear)) activeYear = "";
    yearSelect.innerHTML = '<option value="">ყველა წელი</option>' +
      years.map(year => `<option value="${escapeHtml(year)}">${escapeHtml(year)}</option>`).join("");
    yearSelect.value = activeYear;
  }
}

function renderCatalogPagination(totalItems) {
  const pagination = document.querySelector("#catalogPagination");
  if (!pagination) return;
  const totalPages = Math.ceil(totalItems / CATALOG_PAGE_SIZE);
  currentCatalogPage = Math.max(1, Math.min(currentCatalogPage, Math.max(1,totalPages)));

  if (totalPages <= 1) {
    pagination.innerHTML = "";
    pagination.classList.add("hidden");
    return;
  }

  const pages = [...new Set([
    1,
    totalPages,
    currentCatalogPage - 1,
    currentCatalogPage,
    currentCatalogPage + 1
  ].filter(page => page >= 1 && page <= totalPages))].sort((a,b) => a-b);

  const pageItems = [];
  pages.forEach((page,index) => {
    if (index && page - pages[index - 1] > 1) {
      pageItems.push('<span class="catalog-pagination-ellipsis" aria-hidden="true">…</span>');
    }
    pageItems.push(`<button class="catalog-page-number ${page===currentCatalogPage?"active":""}"
      type="button" data-catalog-page="${page}" ${page===currentCatalogPage?'aria-current="page"':""}
      aria-label="გვერდი ${page}">${page}</button>`);
  });

  pagination.innerHTML = `
    <button class="catalog-page-arrow" type="button" data-catalog-page="${currentCatalogPage-1}"
      ${currentCatalogPage===1?"disabled":""} aria-label="წინა გვერდი">← წინა</button>
    <div class="catalog-page-numbers">${pageItems.join("")}</div>
    <button class="catalog-page-arrow" type="button" data-catalog-page="${currentCatalogPage+1}"
      ${currentCatalogPage===totalPages?"disabled":""} aria-label="შემდეგი გვერდი">შემდეგი →</button>`;
  pagination.classList.remove("hidden");
}


function renderSmartRecommendations() {
  const section=document.querySelector("#smartRecommendationsSection");
  const host=document.querySelector("#smartRecommendations");
  const note=document.querySelector("#smartRecommendationsNote");
  if (!section||!host) return;
  const candidates=books.filter(book=>!book.demo&&book.isPublished===true&&!book.comingSoon);
  if (!candidates.length) { section.classList.add("hidden"); return; }
  const genres=new Map(), authors=new Set(), exclude=new Set();
  if (currentUser&&personalLibraryReady) {
    userBookShelves.forEach((shelf,id)=>{
      exclude.add(String(id));
      const source=books.find(book=>String(book.id)===String(id));
      if (source?.genre) genres.set(source.genre,(genres.get(source.genre)||0)+(shelf.shelf_status==="read"?4:shelf.shelf_status==="reading"?3:1));
    });
    userBookRatings.forEach((rating,id)=>{
      exclude.add(String(id));
      const source=books.find(book=>String(book.id)===String(id));
      if (source?.genre) genres.set(source.genre,(genres.get(source.genre)||0)+Math.max(1,Number(rating)||1));
      if (Number(rating)>=4&&source?.author) authors.add(normalizeAuthorKey(source.author));
    });
    if (favoriteAuthors instanceof Map) favoriteAuthors.forEach((value,key)=>{
      const author=typeof value==="string"?value:value?.author_name||value?.name||key;
      if (author) authors.add(normalizeAuthorKey(author));
    });
  }
  const personal=Boolean(currentUser&&personalLibraryReady&&(genres.size||authors.size));
  const topGenres=new Set([...genres.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4).map(row=>row[0]));
  const ranked=candidates.filter(book=>!personal||!exclude.has(String(book.id))).map(book=>{
    const rating=bookRatingSummaries.get(String(book.id))||{averageRating:0,ratingCount:0};
    const authorMatch=authors.has(normalizeAuthorKey(book.author));
    const genreMatch=topGenres.has(String(book.genre||"").trim());
    const genreWeight=genres.get(String(book.genre||"").trim())||0;
    const age=Math.max(0,(Date.now()-(Date.parse(book.createdAt||"")||0))/86400000);
    const score=(authorMatch?12:0)+genreWeight*2+(genreMatch?5:0)+Math.min(6,Number(rating.ratingCount)||0)+
      (Number(rating.averageRating)||0)*1.2+Math.max(0,4-age/45);
    const reason=authorMatch?"საყვარელი ავტორი":genreMatch?"შენი საყვარელი ჟანრი":rating.ratingCount>=3?"მკითხველების შეფასებები":"ბიბლიოთეკის ახალი წიგნი";
    return {book,score,reason,rating};
  }).sort((a,b)=>b.score-a.score||(Date.parse(b.book.createdAt||"")||0)-(Date.parse(a.book.createdAt||"")||0)).slice(0,4);
  if (!ranked.length) { section.classList.add("hidden"); return; }
  section.classList.remove("hidden");
  if (note) note.textContent=personal
    ?"შერჩეულია შენი თაროს, შეფასებებისა და საყვარელი ავტორების მიხედვით."
    :currentUser
      ?"დაამატე წიგნები თაროზე ან შეაფასე წაკითხული წიგნები, რომ რეკომენდაციები უფრო ზუსტი გახდეს."
      :"პოპულარული და მაღალი შეფასების მქონე წიგნები. შესვლის შემდეგ რეკომენდაციები შენს ინტერესებს მოერგება.";
  host.innerHTML=ranked.map(item=>{
    const b=item.book,r=item.rating;
    return '<article class="smart-recommendation-card" role="button" tabindex="0" aria-label="გახსენი წიგნი: '+escapeHtml(b.title)+'" data-smart-book="'+escapeHtml(b.id)+'">'+cover(b)+
      '<span class="smart-recommendation-copy"><b>'+escapeHtml(b.title)+'</b><small>'+escapeHtml(b.author)+
      '</small><span class="smart-recommendation-reason">'+escapeHtml(item.reason)+'</span>'+
      (r.ratingCount?'<span class="smart-recommendation-rating">★ '+r.averageRating.toFixed(1)+' · '+r.ratingCount+' შეფასება</span>':'')+
      '</span></article>';
  }).join("");
}

function render() {
  applyHomepageSettings();
  applyMaintenanceMode();
  renderNewReleasesPanel();
  renderCollectionCards();
  renderFavoriteAuthorFeed();
  renderDiscoveryHub();
  renderSmartRecommendations();
  renderFilters();
  const query = search.value.trim().toLocaleLowerCase();
  const visibleBooks = books.filter(book => book.demo || book.isPublished === true);
  renderCatalogControls(visibleBooks);
  renderAuthors(visibleBooks);

  const filtered = visibleBooks.filter(book =>
    (activeGenre === "ყველა" || book.genre === activeGenre) &&
    (!activeAuthor || book.author === activeAuthor) &&
    (!activeFormat || String(book.format || "").trim().toUpperCase() === activeFormat) &&
    (!activeYear || String(book.year || "").trim() === activeYear) &&
    (`${book.title} ${book.author} ${book.genre} ${book.seriesName || ""}`).toLocaleLowerCase().includes(query)
  );

  const newestFirst = (a,b) => (Date.parse(b.createdAt || "") || 0) - (Date.parse(a.createdAt || "") || 0);
  filtered.sort((a,b) => {
    if (activeSort === "rating") {
      const ratingA = bookRatingSummaries.get(String(a.id)) || {averageRating:0,ratingCount:0};
      const ratingB = bookRatingSummaries.get(String(b.id)) || {averageRating:0,ratingCount:0};
      return ratingB.averageRating - ratingA.averageRating ||
        ratingB.ratingCount - ratingA.ratingCount || newestFirst(a,b);
    }
    if (activeSort === "title") return String(a.title || "").localeCompare(String(b.title || ""), "ka");
    if (activeSort === "year_desc") return (Number(b.year) || 0) - (Number(a.year) || 0) || newestFirst(a,b);
    if (activeSort === "year_asc") return (Number(a.year) || Number.POSITIVE_INFINITY) - (Number(b.year) || Number.POSITIVE_INFINITY) || newestFirst(a,b);
    return newestFirst(a,b);
  });

  const totalPages = Math.ceil(filtered.length / CATALOG_PAGE_SIZE);
  currentCatalogPage = Math.max(1, Math.min(currentCatalogPage, Math.max(1,totalPages)));
  const pageStart = (currentCatalogPage - 1) * CATALOG_PAGE_SIZE;
  const pageBooks = filtered.slice(pageStart,pageStart + CATALOG_PAGE_SIZE);
  grid.innerHTML = pageBooks.map(book => {
    const rating = bookRatingSummaries.get(String(book.id)) || {averageRating:0,ratingCount:0};
    const averageRating = Number(rating.averageRating) || 0;
    const ratingCount = Number(rating.ratingCount) || 0;
    const filledStars = Math.max(0, Math.min(5, Math.round(averageRating)));
    return `
    <article class="book-card" data-id="${escapeHtml(book.id)}">
      ${cover(book, {showBadges:true})}
      <div class="book-info">
        <h3>${escapeHtml(book.title)}</h3>
        <button class="book-author-filter" type="button" data-open-author="${escapeHtml(book.author)}"
          aria-label="გახსენი ${escapeHtml(book.author)}-ის გვერდი">${escapeHtml(book.author)}</button>
        ${book.comingSoon ? `<div class="book-card-coming-date">${formatComingSoonDate(book.comingSoonDate) ? "დაემატება: " + escapeHtml(formatComingSoonDate(book.comingSoonDate)) : "დამატების თარიღი დაზუსტდება"}</div>` : ""}
        ${book.onlineReadingScheduled && !book.onlineReadingScheduleActive ? `<div class="book-card-coming-date">ონლაინ კითხვა: ${escapeHtml(formatComingSoonDate(book.onlineReadingStartsAt))}-დან</div>` : ""}
        ${ratingCount > 0
          ? `<div class="book-card-rating" title="მკითხველების შეფასება: ${averageRating.toFixed(1)} / 5, სულ ${ratingCount}">
              <span class="book-card-rating-stars" aria-hidden="true">${"★".repeat(filledStars)}${"☆".repeat(5-filledStars)}</span>
              <b>${averageRating.toFixed(1)}</b>
              <span class="book-card-rating-count">(${ratingCount})</span>
            </div>`
          : ""}
        <div class="book-tags">
          <button class="book-genre-filter" type="button" data-genre-filter="${escapeHtml(book.genre)}"
            aria-label="აჩვენე ჟანრი: ${escapeHtml(book.genre)}">${escapeHtml(book.genre)}</button>
          ${book.seriesName ? `<button class="book-series-badge" type="button" data-open-series="${escapeHtml(book.seriesName)}" aria-label="სერიის გვერდის გახსნა: ${escapeHtml(book.seriesName)}">${escapeHtml(book.seriesName)}${book.seriesNumber ? " · №" + escapeHtml(book.seriesNumber) : ""}</button>` : ""}
        </div>
      </div>
    </article>`;
  }).join("");

  document.querySelector("#count").textContent = `${filtered.length} წიგნი`;
  document.querySelector("#empty").classList.toggle("hidden", filtered.length !== 0);
  renderCatalogPagination(filtered.length);

  const activeFilter = document.querySelector("#activeFilter");
  const activeLabels = [];
  if (activeAuthor) activeLabels.push(`ავტორი: <b>${escapeHtml(activeAuthor)}</b>`);
  if (activeGenre !== "ყველა") activeLabels.push(`ჟანრი: <b>${escapeHtml(activeGenre)}</b>`);
  if (activeFormat) activeLabels.push(`ფორმატი: <b>${escapeHtml(activeFormat)}</b>`);
  if (activeYear) activeLabels.push(`წელი: <b>${escapeHtml(activeYear)}</b>`);
  activeFilter.innerHTML = activeLabels.length
    ? `<span>${activeLabels.join(" · ")}</span><button type="button" data-clear-filter>ფილტრების გასუფთავება ×</button>`
    : "";
  activeFilter.classList.toggle("hidden", activeLabels.length === 0);
}
function normalizeAuthorKey(name) {
  return String(name || "").trim().toLocaleLowerCase("ka");
}

function renderDiscoveryBookCards(items, seriesMode = false) {
  return items.map((book, index) => `
    <article class="book-card" data-discovery-book="${escapeHtml(book.id)}">
      ${seriesMode ? `<div class="series-book-position">${book.seriesNumber ? "წიგნი №" + escapeHtml(book.seriesNumber) : "სერიის ნაწილი " + (index + 1)}</div>` : ""}
      ${cover(book)}
      <div class="book-info">
        <h3>${escapeHtml(book.title)}</h3>
        <span class="book-author-line"><span>${escapeHtml(book.author)}</span></span>
        <div class="book-tags"><span class="book-genre-filter">${escapeHtml(book.genre || "სხვა")}</span></div>
      </div>
    </article>`).join("");
}

const discoveryMoodOptions = [
  {key:"mystery",label:"იდუმალი",icon:"⌕",genres:["დეტექტივი","თრილერი","მისტიკა","საშინელება"],keywords:["საიდუმლო","გამომძი","მოწმე","დაკარგ","ჩრდილ","გამოცანა","დამალულ","უცნაურ"]},
  {key:"emotional",label:"ემოციური",icon:"♡",genres:["დრამა","რომანტიკა","რომანი"],keywords:["ემოც","დანაკარგ","სიყვარულ","ოჯახ","მეგობრობ","მეორე შანს","გრძნობ","განშორ"]},
  {key:"adventure",label:"თავგადასავალი",icon:"➶",genres:["სათავგადასავლო","ფენტეზი","ისტორიული","ფანტასტიკა"],keywords:["მოგზაურ","თავგადასავალ","აღმოჩენ","უცნობ მიწ","გზა","საგანძურ","გადარჩენ","ექსპედიცი"]},
  {key:"fantasy",label:"ფანტასტიკური",icon:"✦",genres:["შემეცნებითი ფანტასტიკა","სამეცნიერო ფანტასტიკა","ფანტასტიკა","ფენტეზი"],keywords:["მომავალ","კოსმოს","პლანეტ","დროის","მეცნიერ","მაგია","დრაკონ","სამყარო","ტექნოლოგ"]},
  {key:"dark",label:"ბნელი",icon:"☾",genres:["საშინელება","თრილერი","დეტექტივი","მისტიკა"],keywords:["ბნელი","საშინელ","სიკვდ","სიბნელ","მუქარ","შიში","მკვლელ","წყევლ","კოშმარ"]}
];

function getPublishedDiscoveryBooks() {
  return books.filter(book => (book.demo || book.isPublished === true) && !book.comingSoon);
}

function getDiscoveryRating(book) {
  return bookRatingSummaries.get(String(book.id)) || {averageRating:0,ratingCount:0};
}

function getDiscoveryBookDate(book) {
  return Date.parse(book.createdAt || "") || 0;
}

function scoreDiscoveryMood(book, mood) {
  const genre = String(book.genre || "").toLocaleLowerCase("ka");
  const text = [book.title,book.description,book.author,book.genre].join(" ").toLocaleLowerCase("ka");
  let score = 0;
  if (mood.genres.some(term => genre.includes(term.toLocaleLowerCase("ka")))) score += 4;
  mood.keywords.forEach(term => {
    if (text.includes(term.toLocaleLowerCase("ka"))) score += 1;
  });
  return score;
}

function renderDiscoveryHub() {
  const hub = document.querySelector("#discoveryHub");
  if (!hub) return;
  const published = getPublishedDiscoveryBooks();
  const discoveryToggle = document.querySelector("#discoveryToggle");
  if (discoveryToggle) {
    discoveryToggle.disabled = published.length === 0;
  }
  hub.classList.toggle("hidden", published.length === 0 || !discoveryPanelOpen || !isHomepagePanelEnabled("discovery"));
  if (!published.length) return;

  const moodButtons = hub.querySelector("#discoveryMoodButtons");
  const moodResults = hub.querySelector("#discoveryMoodResults");
  if (moodButtons) {
    moodButtons.innerHTML = discoveryMoodOptions.map(mood => `
      <button class="discovery-mood-button ${activeDiscoveryMood === mood.key ? "active" : ""}"
        type="button" data-discovery-mood="${mood.key}" aria-pressed="${activeDiscoveryMood === mood.key}">
        <span aria-hidden="true">${mood.icon}</span>${mood.label}
      </button>`).join("");
  }

  if (moodResults) {
    if (!activeDiscoveryMood) {
      moodResults.innerHTML = '<p class="discovery-mood-hint">აირჩიე განწყობა და ბიბლიოთეკიდან შენთვის შესაფერის წიგნებს შეგირჩევთ.</p>';
    } else {
      const mood = discoveryMoodOptions.find(item => item.key === activeDiscoveryMood);
      const matches = published.map(book => ({book,score:scoreDiscoveryMood(book,mood)}))
        .filter(item => item.score > 0)
        .sort((a,b) => b.score-a.score ||
          getDiscoveryRating(b.book).averageRating-getDiscoveryRating(a.book).averageRating ||
          getDiscoveryBookDate(b.book)-getDiscoveryBookDate(a.book))
        .slice(0,6)
        .map(item => item.book);
      moodResults.innerHTML = `
        <div class="discovery-result-heading">
          <div><span class="eyebrow">შერჩეული განწყობა</span><h3>${escapeHtml(mood.label)} ამბები</h3></div>
          <button class="discovery-clear-button" type="button" data-clear-discovery-mood>გასუფთავება ×</button>
        </div>
        ${matches.length
          ? `<div class="book-grid discovery-book-grid">${renderDiscoveryBookCards(matches)}</div>`
          : '<p class="discovery-mood-hint">ამ განწყობასთან შესაფერისი წიგნი ჯერ ვერ ვიპოვეთ. სცადე სხვა განწყობა.</p>'}`;
    }
  }

  const dayPickContainer = hub.querySelector("#discoveryDayPick");
  if (dayPickContainer) {
    const date = new Date();
    const dateKey = date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate();
    const dayIndex = dateKey % published.length;
    const dayBook = published[dayIndex];
    const rating = getDiscoveryRating(dayBook);
    dayPickContainer.innerHTML = `
      <article class="discovery-featured-card" data-discovery-book="${escapeHtml(dayBook.id)}">
        <div class="discovery-featured-cover">${cover(dayBook)}</div>
        <div class="discovery-featured-copy">
          <span class="discovery-kicker">დღის არჩევანი · ${date.toLocaleDateString("ka-GE",{day:"numeric",month:"long"})}</span>
          <h3>${escapeHtml(dayBook.title)}</h3>
          <p class="discovery-featured-author">${escapeHtml(dayBook.author)} · ${escapeHtml(dayBook.genre || "სხვა")}</p>
          <p class="discovery-featured-description">${escapeHtml(String(dayBook.description || "აღმოაჩინე ეს წიგნი GegaEbooks-ის ბიბლიოთეკაში.").slice(0,230))}</p>
          <div class="discovery-featured-meta">
            ${rating.ratingCount ? `<span>★ ${rating.averageRating.toFixed(1)} · ${rating.ratingCount} შეფასება</span>` : "<span>აღმოაჩინე ახალი წიგნი</span>"}
            <span>${escapeHtml(dayBook.format || "წიგნი")}</span>
          </div>
          <button class="primary-btn discovery-open-button" type="button" data-discovery-book="${escapeHtml(dayBook.id)}">წიგნის ნახვა <span>↗</span></button>
        </div>
      </article>`;
  }

  const hiddenGemsContainer = hub.querySelector("#discoveryHiddenGems");
  if (hiddenGemsContainer) {
    const lessReviewed = [...published].filter(book => String(book.id)!==String(published[dayIndexSafe(published)].id))
      .sort((a,b) => {
        const ratingA=getDiscoveryRating(a),ratingB=getDiscoveryRating(b);
        return ratingA.ratingCount-ratingB.ratingCount ||
          ratingB.averageRating-ratingA.averageRating ||
          getDiscoveryBookDate(a)-getDiscoveryBookDate(b);
      }).slice(0,4);
    hiddenGemsContainer.innerHTML = lessReviewed.length
      ? renderDiscoveryBookCards(lessReviewed)
      : '<p class="discovery-mood-hint">კატალოგში სხვა წიგნები ჯერ არ არის.</p>';
  }

  const personalContainer = hub.querySelector("#discoveryPersonalBooks");
  const personalHeading = hub.querySelector("#discoveryPersonalHeading");
  const personalCopy = hub.querySelector("#discoveryPersonalCopy");
  if (personalContainer) {
    const shelfEntries = [...userBookShelves.values()];
    const shelfIds = new Set(shelfEntries.map(entry => String(entry.book_id)));
    const genreScores = new Map();
    shelfEntries.forEach(entry => {
      const book=published.find(item=>String(item.id)===String(entry.book_id));
      if(!book?.genre)return;
      genreScores.set(book.genre,(genreScores.get(book.genre)||0)+(
        entry.shelf_status==="reading"?3:entry.shelf_status==="read"?2:1
      ));
    });
    const favoriteAuthorKeys = new Set([...favoriteAuthors.values()].map(item=>normalizeAuthorKey(item?.name||item?.author_name||"")));
    const hasPreferences = genreScores.size>0 || favoriteAuthorKeys.size>0;
    const candidates = published.filter(book=>!shelfIds.has(String(book.id)));
    const ranked = candidates.map(book=>{
      const genreScore=genreScores.get(book.genre)||0;
      const authorScore=favoriteAuthorKeys.has(normalizeAuthorKey(book.author))?5:0;
      const rating=getDiscoveryRating(book);
      return {book,score:genreScore*3+authorScore,averageRating:rating.averageRating,ratingCount:rating.ratingCount};
    }).sort((a,b)=>{
      if(hasPreferences)return b.score-a.score || b.averageRating-a.averageRating || b.ratingCount-a.ratingCount;
      return b.averageRating-a.averageRating || b.ratingCount-a.ratingCount || getDiscoveryBookDate(b.book)-getDiscoveryBookDate(a.book);
    }).slice(0,4).map(item=>item.book);

    if (personalHeading) personalHeading.textContent = currentUser
      ? (hasPreferences ? "შენთვის შერჩეული" : "შენთვის შერჩეული წიგნები")
      : "მკითხველების არჩევანი";
    if (personalCopy) personalCopy.textContent = currentUser
      ? (hasPreferences ? "შენი თაროსა და რჩეული ავტორების მიხედვით." : "დაამატე წიგნები პირად თაროზე და რეკომენდაციებს შენს გემოვნებას მოვარგებთ.")
      : "კატალოგის შეფასებებზე დაყრდნობით შერჩეული წიგნები.";
    personalContainer.innerHTML = ranked.length
      ? renderDiscoveryBookCards(ranked)
      : '<p class="discovery-mood-hint">ამ ეტაპზე ახალი რეკომენდაციები არ გვაქვს — დაამატე წიგნები კატალოგიდან.</p>';
  }
}

function dayIndexSafe(items) {
  if (!items.length) return 0;
  const date = new Date();
  const key = date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate();
  return key % items.length;
}

function syncCatalogSidebarsVisibility() {
  const sidebars = document.querySelector(".catalog-sidebars");
  const discoverySidebar = document.querySelector("#discoveryEntryPanel");
  const collectionsSidebar = document.querySelector("#collectionsSection");
  const authorsSidebar = document.querySelector("#authorsSidebar");
  const newReleasesSidebar = document.querySelector("#newReleasesSection");
  if (!sidebars) return;
  const isVisible = element => Boolean(element &&
    !element.classList.contains("hidden") &&
    !element.classList.contains("home-panel-disabled"));
  const hasDiscoveryEntry = isVisible(discoverySidebar);
  const hasCollections = isVisible(collectionsSidebar);
  const hasAuthors = isVisible(authorsSidebar);
  const hasNewReleases = isVisible(newReleasesSidebar);
  sidebars.classList.toggle("hidden", !hasDiscoveryEntry && !hasCollections && !hasAuthors && !hasNewReleases);
}

function renderNewReleasesPanel() {
  const grid = document.querySelector("#newReleasesGrid");
  if (!grid) return;
  const latestBooks = books
    .filter(book => book.demo || book.isPublished === true)
    .sort((a,b) => (Date.parse(b.createdAt || "") || 0) - (Date.parse(a.createdAt || "") || 0))
    .slice(0,3);

  if (!latestBooks.length) {
    grid.className = "latest-books-list";
    grid.innerHTML = '<p class="muted">ახალი წიგნები ჯერ არ დამატებულა.</p>';
    syncCatalogSidebarsVisibility();
    return;
  }

  grid.className = "latest-books-list";
  grid.innerHTML = latestBooks.map(book => {
    const thumbnail = book.coverUrl
      ? `<img src="${escapeHtml(book.coverUrl)}" alt="">`
      : `<span class="latest-book-placeholder">${escapeHtml(book.title)}</span>`;
    return `
      <button class="latest-book-item" type="button" data-open-new-release="${escapeHtml(book.id)}">
        <span class="latest-book-thumb">${thumbnail}</span>
        <span class="latest-book-copy">
          <strong>${escapeHtml(book.title)}</strong>
          <small>${escapeHtml(book.author || "ავტორი უცნობია")}</small>
          ${book.comingSoon ? `<small class="latest-book-coming-soon">მალე${formatComingSoonDate(book.comingSoonDate) ? " · " + escapeHtml(formatComingSoonDate(book.comingSoonDate)) : ""}</small>` : ""}
        </span>
      </button>`;
  }).join("");
  syncCatalogSidebarsVisibility();
}

function renderCollectionCards() {
  const section = document.querySelector("#collectionsSection");
  const grid = document.querySelector("#collectionsGrid");
  if (!section || !grid) return;
  const visible = collections.filter(item => item.is_published && item.books?.length);
  section.classList.toggle("hidden", !visible.length || !isHomepagePanelEnabled("collections"));
  grid.innerHTML = visible.map(item => {
    const images = item.books.slice(0, 3).filter(book => book.coverUrl);
    return `
      <button class="collection-card" type="button" data-open-collection="${escapeHtml(item.id)}">
        <span class="collection-card-copy">
          <b>${escapeHtml(item.title)}</b>
          <span>${escapeHtml(item.description || "აღმოაჩინე ამ თემის წიგნები.")}</span>
        </span>
        <span class="collection-card-art">
          ${images.length ? images.map(book => `<img src="${escapeHtml(book.coverUrl)}" alt="">`).join("") : '<span class="collection-card-art-empty">✦</span>'}
        </span>
      </button>`;
  }).join("");
  syncCatalogSidebarsVisibility();
}

function renderFavoriteAuthorFeed() {
  // Favorite authors are shown only on the dedicated page opened from the header.
  const section = document.querySelector("#favoriteAuthorFeedSection");
  const list = document.querySelector("#favoriteAuthorFeed");
  if (section) section.classList.add("hidden");
  if (list) list.innerHTML = "";
}

function renderFavoriteAuthorsDialog() {
  const list = document.querySelector("#favoriteAuthorsList");
  if (!list) return;
  if (!currentUser) {
    list.innerHTML = '<p class="muted">საყვარელი ავტორების შესანახად შედი ანგარიშში.</p>';
    return;
  }
  if (!favoriteAuthorsAvailable) {
    list.innerHTML = '<p class="personal-feature-notice">ამ ფუნქციის ჩასართავად Supabase-ში გაუშვი <b>20261206_add_collections_and_favorite_authors.sql</b> მიგრაცია.</p>';
    return;
  }
  const authors = new Map();
  books.filter(book => book.demo || book.isPublished === true).forEach(book => {
    const key = normalizeAuthorKey(book.author);
    if (!key) return;
    if (!authors.has(key)) authors.set(key, {name:book.author, count:0});
    authors.get(key).count++;
  });
  const sorted = [...authors.entries()].sort((a,b) => a[1].name.localeCompare(b[1].name,"ka"));
  list.innerHTML = sorted.length ? sorted.map(([key,author]) => {
    const active = favoriteAuthors.has(key);
    return `<div class="favorite-author-option">
      <div><b>${escapeHtml(author.name)}</b><br><small>${author.count} წიგნი</small>${active ? '<label class="favorite-author-alert-toggle"><input type="checkbox" data-author-alert="' + escapeHtml(key) + '"' + (favoriteAuthors.get(key)?.notify_new_books === false ? "" : " checked") + '> ახალი წიგნების შეტყობინება</label>' : ""}</div>
      <button type="button" class="favorite-author-toggle ${active ? "is-favorite" : ""}" data-toggle-favorite-author="${escapeHtml(author.name)}">${active ? "★ რჩეულებშია" : "♡ დამატება"}</button>
    </div>`;
  }).join("") : '<p class="muted">გამოქვეყნებულ წიგნებში ავტორები ჯერ არ არის.</p>';
}

async function loadFavoriteAuthors() {
  favoriteAuthors = new Map();
  favoriteAuthorsReady = false;
  if (!db || !currentUser) {
    favoriteAuthorsAvailable = true;
    favoriteAuthorsReady = true;
    renderFavoriteAuthorFeed();
    renderSmartRecommendations();
    return;
  }
  const {data,error} = await db.from("favorite_authors")
    .select("author_name,author_key,notify_new_books").eq("user_id",currentUser.id);
  if (error) {
    favoriteAuthorsAvailable = false;
    favoriteAuthorsReady = true;
    console.warn("Favorite authors migration is not ready:",error);
    renderFavoriteAuthorFeed();
    renderSmartRecommendations();
    return;
  }
  (data || []).forEach(row => favoriteAuthors.set(row.author_key,{name:row.author_name,key:row.author_key,notify_new_books:row.notify_new_books !== false}));
  favoriteAuthorsAvailable = true;
  favoriteAuthorsReady = true;
  renderFavoriteAuthorFeed();
  renderDiscoveryHub();
  renderSmartRecommendations();
  if (document.querySelector("#favoriteAuthorsDialog")?.open) renderFavoriteAuthorsDialog();
  if (favoriteAuthorsPageOpen) renderFavoriteAuthorsPage();
}

function renderFavoriteAuthorsPage() {
  const details = document.querySelector("#bookDetails");
  if (!details) return;

  const heading = `
    <div class="favorite-authors-page-heading">
      <div class="eyebrow">შენი არჩევანი</div>
      <h2>შენი საყვარელი ავტორები</h2>
      <p>აირჩიე ავტორი და ნახე მისი წიგნები.</p>
    </div>`;

  if (!favoriteAuthorsAvailable) {
    details.innerHTML = `
      <div class="favorite-authors-page">
        ${heading}
        <div class="favorite-authors-empty-page">
          <p>საყვარელი ავტორების სიის ჩატვირთვა ვერ მოხერხდა. სცადე მოგვიანებით.</p>
        </div>
      </div>`;
    return;
  }

  const authors = [...favoriteAuthors.entries()]
    .map(([key, entry]) => ({
      key: normalizeAuthorKey(entry?.name || key),
      name: String(entry?.name || entry?.author_name || key).trim()
    }))
    .filter(author => author.key && author.name)
    .map(author => ({
      ...author,
      books: books.filter(book =>
        (book.demo || book.isPublished === true) &&
        normalizeAuthorKey(book.author) === author.key
      )
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "ka"));

  if (!authors.length) {
    activeFavoriteAuthorKey = "";
    details.innerHTML = `
      <div class="favorite-authors-page">
        ${heading}
        <div class="favorite-authors-empty-page">
          <span aria-hidden="true">♡</span>
          <p>ავტორი არაა არჩეული</p>
        </div>
      </div>`;
    return;
  }

  const selectedAuthor = authors.find(author => author.key === activeFavoriteAuthorKey);
  if (!selectedAuthor) {
    activeFavoriteAuthorKey = "";
    const authorButtons = authors.map(author => `
      <button class="favorite-authors-author-button" type="button"
        data-open-favorite-author="${escapeHtml(author.key)}">
        <span class="favorite-authors-author-name">
          <span class="favorite-authors-author-icon" aria-hidden="true">✦</span>
          <b>${escapeHtml(author.name)}</b>
        </span>
        <span class="favorite-authors-author-count">
          ${author.books.length} წიგნი <span aria-hidden="true">›</span>
        </span>
      </button>`).join("");

    details.innerHTML = `
      <div class="favorite-authors-page">
        ${heading}
        <div class="favorite-authors-author-list">${authorButtons}</div>
      </div>`;
    return;
  }

  details.innerHTML = `
    <div class="favorite-authors-page">
      <button class="secondary-btn favorite-authors-back" type="button"
        data-favorite-authors-back>← ყველა ავტორი</button>
      <div class="author-page-heading favorite-author-profile-heading"
        data-favorite-author-profile data-author-key="${escapeHtml(selectedAuthor.key)}">
        <div data-favorite-author-avatar>
          <div class="author-page-monogram" aria-hidden="true">${escapeHtml(selectedAuthor.name.charAt(0).toLocaleUpperCase("ka"))}</div>
        </div>
        <div class="author-page-heading-copy">
          <div class="eyebrow">რჩეული ავტორი</div>
          <h2>${escapeHtml(selectedAuthor.name)}</h2>
          <p>${selectedAuthor.books.length} წიგნი GegaEbooks-ის ბიბლიოთეკაში</p>
        </div>
      </div>
      <section class="author-page-biography" data-favorite-author-biography>
        <h3>ბიოგრაფია</h3>
        <p>ბიოგრაფია იტვირთება...</p>
      </section>
      <div class="favorite-author-page-heading">
        <div><h3>წიგნები</h3><span>${selectedAuthor.books.length} წიგნი</span></div>
        <button class="favorite-author-toggle is-favorite" type="button"
          data-favorite-author="${escapeHtml(selectedAuthor.name)}"
          aria-label="${escapeHtml(selectedAuthor.name)}-ის რჩეულებიდან ამოღება">★ რჩეულებიდან ამოღება</button>
      </div>
      ${selectedAuthor.books.length
        ? `<div class="series-page-list">${renderDiscoveryBookCards(selectedAuthor.books)}</div>`
        : '<p class="favorite-author-no-books">ამ ავტორის გამოქვეყნებული წიგნები ჯერ არ არის.</p>'}
    </div>`;

  void (async () => {
    const profile = await loadAuthorProfile(selectedAuthor.name);
    const currentDetails = document.querySelector("#bookDetails");
    const profileContainer = currentDetails?.querySelector("[data-favorite-author-profile]");
    if (!profileContainer ||
        profileContainer.dataset.authorKey !== selectedAuthor.key ||
        activeFavoriteAuthorKey !== selectedAuthor.key ||
        !favoriteAuthorsPageOpen) return;

    const avatar = profileContainer.querySelector("[data-favorite-author-avatar]");
    const imageUrl = profile?.image_path && db
      ? db.storage.from("author-photos").getPublicUrl(profile.image_path).data.publicUrl
      : "";
    if (avatar) {
      avatar.innerHTML = imageUrl
        ? '<img class="author-page-photo" src="' + escapeHtml(imageUrl) + '" alt="' + escapeHtml(selectedAuthor.name) + '">'
        : '<div class="author-page-monogram" aria-hidden="true">' + escapeHtml(selectedAuthor.name.charAt(0).toLocaleUpperCase("ka")) + '</div>';
    }

    const biographySection = currentDetails.querySelector("[data-favorite-author-biography]");
    if (biographySection) {
      const biography = String(profile?.biography || "").trim();
      const biographyText = biography
        ? escapeHtml(biography)
        : (authorProfilesAvailable
          ? "ბიოგრაფია ჯერ დამატებული არ არის."
          : "ბიოგრაფიის ჩატვირთვა ვერ მოხერხდა. სცადე მოგვიანებით.");
      biographySection.innerHTML = '<h3>ბიოგრაფია</h3><p>' + biographyText + '</p>';
    }
  })();
}

async function openFavoriteAuthorsPage() {
  if (!currentUser) {
    openAccountDialog();
    return;
  }

  favoriteAuthorsPageOpen = true;
  activeFavoriteAuthorKey = "";
  const details = document.querySelector("#bookDetails");
  details.innerHTML = `
    <div class="favorite-authors-page">
      <div class="favorite-authors-page-heading">
        <div class="eyebrow">შენი არჩევანი</div>
        <h2>შენი საყვარელი ავტორები</h2>
      </div>
      <div class="favorite-authors-empty-page"><p>იტვირთება...</p></div>
    </div>`;
  document.querySelector("#catalogBrowse").classList.add("hidden");
  document.querySelector("#bookInlineView").classList.remove("hidden");
  document.querySelector("#catalog").scrollIntoView({behavior:"smooth",block:"start"});

  try {
    await loadFavoriteAuthors();
    renderFavoriteAuthorsPage();
  } catch (error) {
    favoriteAuthorsAvailable = false;
    favoriteAuthorsReady = true;
    console.error("Could not open the favorite authors page:", error);
    renderFavoriteAuthorsPage();
  }
}

async function toggleFavoriteAuthor(authorName) {
  if (!currentUser || !db) {
    openAccountDialog();
    return;
  }
  const name = String(authorName || "").trim();
  const key = normalizeAuthorKey(name);
  if (!name || !key) return;
  if (!favoriteAuthorsAvailable) {
    openFavoriteAuthorsDialog();
    setNotice(document.querySelector("#favoriteAuthorsNotice"),"საყვარელი ავტორების ფუნქციისთვის გაუშვი 20261206_add_collections_and_favorite_authors.sql მიგრაცია.",true);
    return;
  }
  const existing = favoriteAuthors.has(key);
  const result = existing
    ? await db.from("favorite_authors").delete().eq("user_id",currentUser.id).eq("author_key",key)
    : await db.from("favorite_authors").upsert({user_id:currentUser.id,author_name:name,author_key:key,notify_new_books:true},{onConflict:"user_id,author_key"});
  if (result.error) {
    openFavoriteAuthorsDialog();
    setNotice(document.querySelector("#favoriteAuthorsNotice"),"ავტორის შენახვა ვერ მოხერხდა: "+result.error.message,true);
    return;
  }
  if (existing) favoriteAuthors.delete(key);
  else favoriteAuthors.set(key,{name,key,notify_new_books:true});
  renderFavoriteAuthorFeed();
  if (favoriteAuthorsPageOpen) renderFavoriteAuthorsPage();
  renderFavoriteAuthorsDialog();
  document.querySelectorAll("[data-favorite-author]").forEach(button => {
    if (normalizeAuthorKey(button.dataset.favoriteAuthor) === key) {
      button.textContent = favoriteAuthors.has(key) ? "★ საყვარელი ავტორია" : "♡ საყვარელ ავტორებში დამატება";
    }
  });
}

function openFavoriteAuthorsDialog() {
  if (!currentUser) {
    openAccountDialog();
    return;
  }
  renderFavoriteAuthorsDialog();
  document.querySelector("#favoriteAuthorsNotice")?.classList.add("hidden");
  document.querySelector("#favoriteAuthorsDialog").showModal();
}

async function loadCollections() {
  if (!db) {
    collections = [];
    renderCollectionCards();
    return;
  }
  const {data,error} = await db.from("book_collections")
    .select("id,title,description,sort_order,is_published,created_at")
    .order("sort_order",{ascending:true}).order("created_at",{ascending:false});
  if (error) {
    collectionsAvailable = false;
    collections = [];
    renderCollectionCards();
    if (isAdmin && document.querySelector("#adminCollections") && !document.querySelector("#adminCollections").classList.contains("hidden")) {
      setNotice(document.querySelector("#collectionNotice"),"კოლექციების ფუნქციის ჩასართავად Supabase SQL Editor-ში გაუშვი 20261206_add_collections_and_favorite_authors.sql. "+error.message,true);
    }
    renderAdminCollections();
    return;
  }
  const rows = data || [];
  let items = [];
  if (rows.length) {
    const result = await db.from("book_collection_items")
      .select("collection_id,book_id,position")
      .in("collection_id",rows.map(row => row.id))
      .order("position",{ascending:true});
    if (result.error) {
      collectionsAvailable = false;
      collections = [];
      renderCollectionCards();
      console.warn("Collection items are unavailable:",result.error);
      renderAdminCollections();
      return;
    }
    items = result.data || [];
  }
  collections = rows.map(row => ({
    ...row,
    books: items.filter(item => item.collection_id === row.id)
      .map(item => books.find(book => String(book.id) === String(item.book_id)))
      .filter(Boolean)
  }));
  collectionsAvailable = true;
  renderCollectionCards();
  renderAdminCollections();
}

function renderCollectionBookChoices(selected = []) {
  const target = document.querySelector("#collectionBookChoices");
  if (!target) return;
  const published = books.filter(book => book.demo || book.isPublished === true);
  target.innerHTML = published.length ? published.map(book => `
    <label class="collection-book-choice">
      <input type="checkbox" value="${escapeHtml(book.id)}" ${selected.includes(String(book.id)) ? "checked" : ""}>
      <span>${escapeHtml(book.title)} <small>· ${escapeHtml(book.author)}</small></span>
    </label>`).join("") : '<p class="muted">გამოქვეყნებული წიგნები ჯერ არ არის.</p>';
}

function renderAdminCollections() {
  const list = document.querySelector("#collectionAdminList");
  if (!list) return;
  if (!isAdmin) {
    list.innerHTML = '<p class="muted">კოლექციების მართვა მხოლოდ ადმინისტრატორს შეუძლია.</p>';
    return;
  }
  if (!collectionsAvailable) {
    list.innerHTML = '<p class="personal-feature-notice">გაუშვი 20261206_add_collections_and_favorite_authors.sql მიგრაცია, შემდეგ განაახლე გვერდი.</p>';
    return;
  }
  list.innerHTML = collections.length ? collections.map(item => `
    <div class="collection-admin-row">
      <div><b>${escapeHtml(item.title)}</b><small>${item.books.length} წიგნი · ${item.is_published ? "გამოქვეყნებული" : "დამალული"}</small></div>
      <div class="collection-admin-actions">
        <button type="button" data-edit-collection="${escapeHtml(item.id)}">რედაქტირება</button>
        <button type="button" class="danger" data-delete-collection="${escapeHtml(item.id)}">წაშლა</button>
      </div>
    </div>`).join("") : '<p class="muted">კოლექციები ჯერ არ შეგიქმნია.</p>';
}

function resetCollectionForm() {
  const form = document.querySelector("#collectionForm");
  if (!form) return;
  form.reset();
  document.querySelector("#collectionId").value = "";
  document.querySelector("#collectionPublished").checked = true;
  document.querySelector("#collectionTitle").value = "";
  document.querySelector("#collectionDescription").value = "";
  document.querySelector("#collectionForm").querySelector("button[type=submit]").textContent = "კოლექციის შენახვა ↗";
  renderCollectionBookChoices([]);
}

function editCollection(id) {
  const item = collections.find(row => String(row.id) === String(id));
  if (!item) return;
  document.querySelector("#collectionId").value = item.id;
  document.querySelector("#collectionTitle").value = item.title || "";
  document.querySelector("#collectionDescription").value = item.description || "";
  document.querySelector("#collectionPublished").checked = Boolean(item.is_published);
  document.querySelector("#collectionForm").querySelector("button[type=submit]").textContent = "ცვლილებების შენახვა ↗";
  renderCollectionBookChoices(item.books.map(book => String(book.id)));
  document.querySelector("#collectionForm").scrollIntoView({behavior:"smooth",block:"start"});
}

async function saveCollection(event) {
  event.preventDefault();
  if (!isAdmin || !db) return;
  if (!collectionsAvailable) {
    setNotice(document.querySelector("#collectionNotice"),"ჯერ გაუშვი 20261206_add_collections_and_favorite_authors.sql მიგრაცია.",true);
    return;
  }
  const id = document.querySelector("#collectionId").value.trim();
  const title = document.querySelector("#collectionTitle").value.trim();
  const description = document.querySelector("#collectionDescription").value.trim();
  const isPublished = document.querySelector("#collectionPublished").checked;
  const selected = [...document.querySelectorAll("#collectionBookChoices input[type=checkbox]:checked")].map(input => input.value);
  const submit = document.querySelector("#collectionForm button[type=submit]");
  submit.disabled = true;
  try {
    const payload = {title,description,is_published:isPublished,updated_at:new Date().toISOString()};
    let saved;
    if (id) {
      const result = await db.from("book_collections").update(payload).eq("id",id).select("id").single();
      if (result.error) throw result.error;
      saved = result.data;
    } else {
      const result = await db.from("book_collections").insert(payload).select("id").single();
      if (result.error) throw result.error;
      saved = result.data;
    }
    const removed = await db.from("book_collection_items").delete().eq("collection_id",saved.id);
    if (removed.error) throw removed.error;
    if (selected.length) {
      const linked = await db.from("book_collection_items").insert(selected.map((bookId,index)=>({collection_id:saved.id,book_id:bookId,position:index})));
      if (linked.error) throw linked.error;
    }
    await loadCollections();
    resetCollectionForm();
    setNotice(document.querySelector("#collectionNotice"),"კოლექცია წარმატებით შეინახა.");
  } catch (error) {
    setNotice(document.querySelector("#collectionNotice"),"კოლექციის შენახვა ვერ მოხერხდა: "+(error.message||"უცნობი შეცდომა"),true);
  } finally {
    submit.disabled = false;
  }
}

async function deleteCollection(id) {
  if (!isAdmin || !db) return;
  const item = collections.find(row=>String(row.id)===String(id));
  if (!item || !confirm(`წავშალო კოლექცია „${item.title}“?`)) return;
  const {error}=await db.from("book_collections").delete().eq("id",id);
  if (error) {
    setNotice(document.querySelector("#collectionNotice"),"კოლექციის წაშლა ვერ მოხერხდა: "+error.message,true);
    return;
  }
  if (document.querySelector("#collectionId").value === String(id)) resetCollectionForm();
  await loadCollections();
}

function getAuthorPhotoData(imagePath) {
  const raw = String(imagePath || "").trim();
  if (!raw) return {storagePath:"",sourceUrl:"",title:"",artist:"",license:"",licenseUrl:"",attributionRequired:null};
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.storagePath) {
        return {
          storagePath:String(parsed.storagePath),
          sourceUrl:String(parsed.sourceUrl || ""),
          title:String(parsed.title || ""),
          artist:String(parsed.artist || ""),
          license:String(parsed.license || ""),
          licenseUrl:String(parsed.licenseUrl || ""),
          attributionRequired:typeof parsed.attributionRequired === "boolean" ? parsed.attributionRequired : null
        };
      }
    } catch (_) {}
  }
  return {storagePath:raw,sourceUrl:"",title:"",artist:"",license:"",licenseUrl:"",attributionRequired:null};
}

function isAuthorPhotoAttributionRequired(photoData) {
  if (typeof photoData?.attributionRequired === "boolean") return photoData.attributionRequired;
  const license = String(photoData?.license || "").toLocaleLowerCase();
  if (/public\s*domain|cc0|pdm|public domain mark/.test(license)) return false;
  if (/cc[\s-]?by|creative commons attribution|gfdl|free art license|art libre/.test(license)) return true;
  return Boolean(photoData?.sourceUrl && photoData?.license);
}

async function loadAuthorProfile(authorName) {
  const key = normalizeAuthorKey(authorName);
  if (!db || !key) return null;
  try {
    const {data, error} = await db.from("author_profiles")
      .select("author_key,author_name,biography,image_path")
      .eq("author_key", key)
      .maybeSingle();
    if (error) throw error;
    authorProfilesAvailable = true;
    if (data) authorProfiles.set(key, data);
    else authorProfiles.delete(key);
    return data || null;
  } catch (error) {
    authorProfilesAvailable = false;
    console.warn("Author profiles are not available. Apply the author profiles migration:", error);
    return null;
  }
}

async function openAuthorPage(authorName, keepEditorOpen = false) {
  favoriteAuthorsPageOpen = false;
  activeFavoriteAuthorKey = "";
  const returnToDirectory = keepEditorOpen
    ? authorProfileReturnToDirectory
    : authorDirectoryOpen;
  authorDirectoryOpen = false;
  authorProfileReturnToDirectory = returnToDirectory;
  const key = normalizeAuthorKey(authorName);
  if (!key) return;
  const authorBooks = books.filter(book =>
    (book.demo || book.isPublished === true) &&
    normalizeAuthorKey(book.author) === key
  ).sort((a,b) => (Date.parse(b.createdAt || "") || 0) - (Date.parse(a.createdAt || "") || 0));
  if (!authorBooks.length) return;

  const name = String(authorBooks[0].author || authorName).trim();
  activeAuthorName = name;
  authorBiographyMatches = [];
  authorPhotoMatches = [];
  authorSelectedPhotoSource = null;
  const profile = await loadAuthorProfile(name);
  const biography = String(profile?.biography || "").trim();
  const photoData = getAuthorPhotoData(profile?.image_path);
  const imageUrl = photoData.storagePath
    ? db.storage.from("author-photos").getPublicUrl(photoData.storagePath).data.publicUrl
    : "";
  const photoMarkup = imageUrl
    ? '<img class="author-page-photo" src="' + escapeHtml(imageUrl) + '" alt="' + escapeHtml(name) + '">'
    : '<div class="author-page-monogram" aria-hidden="true">' + escapeHtml(name.charAt(0).toLocaleUpperCase("ka")) + '</div>';
  const photoCreditMarkup = imageUrl && photoData.sourceUrl && isAuthorPhotoAttributionRequired(photoData)
    ? '<div class="author-page-photo-credit"><span>ფოტოს ავტორობა:</span> ' +
      escapeHtml(String(photoData.artist || "ავტორი მითითებული არ არის").replace(/\\s*\\[\\d+\\]\\s*/g, " ").replace(/\\s+/g, " ").trim()) +
      ' · <a href="' + escapeHtml(photoData.sourceUrl) + '" target="_blank" rel="noopener noreferrer">წყარო ↗</a>' +
      (photoData.license ? ' · <a href="' + escapeHtml(photoData.licenseUrl || photoData.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(photoData.license) + '</a>' : '') +
      '</div>'
    : "";
  const genres = [...new Set(authorBooks.map(book => String(book.genre || "").trim()).filter(Boolean))]
    .sort((a,b) => a.localeCompare(b,"ka"));
  const genreLine = genres.length
    ? '<div class="author-page-genres"><span>ჟანრები</span>' + genres.map(genre => '<span class="author-page-genre">' + escapeHtml(genre) + '</span>').join("") + '</div>'
    : "";
  const biographyMarkup = biography
    ? '<section class="author-page-biography"><h3>ბიოგრაფია</h3><p>' + escapeHtml(biography) + '</p></section>'
    : "";
  const editorMarkup = isAdmin
    ? '<div class="author-page-admin-actions">' +
        '<button class="secondary-btn" type="button" data-author-profile-edit>ავტორის მონაცემების რედაქტირება</button>' +
      '</div>' +
      '<section class="author-profile-editor hidden" data-author-profile-editor>' +
        '<div class="author-profile-editor-heading"><h3>ავტორის პროფილის მართვა</h3><span>მხოლოდ ადმინისტრატორისთვის</span></div>' +
        (!authorProfilesAvailable
          ? '<p class="author-profile-migration-hint">პროფილის შენახვისთვის ჯერ Supabase SQL Editor-ში გაუშვი 20261206_add_author_profiles.sql მიგრაცია.</p>'
          : '') +
        '<form class="author-profile-form" data-author-profile-form>' +
          '<div class="author-biography-search">' +
            '<label>ავტორის მოძებნა ინტერნეტში<input name="authorSearch" type="search" maxlength="160" autocomplete="off" value="' + escapeHtml(name) + '" placeholder="ავტორის სახელი"></label>' +
            '<button class="secondary-btn author-biography-search-button" type="button" data-author-profile-search>მოძებნა ინტერნეტში</button>' +
          '</div>' +
          '<div class="author-biography-search-results" data-author-biography-results></div>' +
          '<div class="author-biography-source" data-author-biography-source></div>' +
          '<div class="author-profile-biography-field">' +
            '<label>ავტობიოგრაფია<textarea name="biography" rows="7" maxlength="12000" placeholder="შეიყვანე ავტორის ბიოგრაფია...">' + escapeHtml(biography) + '</textarea></label>' +
            '<button class="secondary-btn author-profile-translate" type="button" data-author-profile-translate>ბიოგრაფიის ქართულად თარგმნა</button>' +
          '</div>' +
          '<section class="author-photo-search">' +
            '<div class="author-photo-search-heading"><strong>ავტორის ფოტოს მოძებნა ინტერნეტში</strong><span>Wikimedia Commons · ფოტოს ავტორი და ლიცენზია ნაჩვენებია შედეგებში</span></div>' +
            '<button class="secondary-btn author-photo-search-button" type="button" data-author-photo-search>ფოტოების მოძებნა</button>' +
            '<div class="author-photo-search-results" data-author-photo-results></div>' +
          '</section>' +
          '<div class="author-profile-photo-field">' +
            '<label>ავტორის ფოტო<input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif"></label>' +
            '<img class="author-profile-preview' + (imageUrl ? '' : ' hidden') + '" data-author-profile-preview' + (imageUrl ? ' src="' + escapeHtml(imageUrl) + '"' : '') + ' alt="ფოტოს გადახედვა">' +
          '</div>' +
          (imageUrl ? '<label class="author-profile-remove-photo"><input type="checkbox" name="removePhoto"> არსებული ფოტოს წაშლა</label>' : '') +
          '<div class="author-profile-form-actions">' +
            '<button class="primary-btn" type="submit">შენახვა ↗</button>' +
            '<button class="secondary-btn" type="button" data-author-profile-cancel>გაუქმება</button>' +
          '</div>' +
          '<div id="authorProfileNotice" class="notice hidden" role="status"></div>' +
        '</form>' +
      '</section>'
    : "";

  const details = document.querySelector("#bookDetails");
  details.innerHTML =
    '<div class="author-page">' +
      '<button class="secondary-btn author-page-back" type="button" data-author-page-back>← კატალოგში დაბრუნება</button>' +
      '<div class="author-page-heading">' +
        photoMarkup +
        '<div class="author-page-heading-copy">' +
          '<div class="eyebrow">ავტორის გვერდი</div>' +
          '<h2>' + escapeHtml(name) + '</h2>' +
          '<p>' + authorBooks.length + ' წიგნი GegaEbooks-ის ბიბლიოთეკაში</p>' +
          genreLine +
        '</div>' +
      '</div>' +
      photoCreditMarkup +
      biographyMarkup +
      editorMarkup +
      '<div class="author-page-books-heading"><h3>წიგნები</h3><span>' + authorBooks.length + '</span></div>' +
      '<div class="series-page-list">' + renderDiscoveryBookCards(authorBooks) + '</div>' +
    '</div>';
  const profileForm = details.querySelector("[data-author-profile-form]");
  if (profileForm) {
    profileForm.addEventListener("submit", saveAuthorProfile);
    const authorSearchButton = profileForm.querySelector("[data-author-profile-search]");
    authorSearchButton?.addEventListener("click", () => void searchAuthorBiography(authorSearchButton));
    const authorPhotoSearchButton = profileForm.querySelector("[data-author-photo-search]");
    authorPhotoSearchButton?.addEventListener("click", () => void searchAuthorPhotos(authorPhotoSearchButton));
    const authorSearchInput = profileForm.elements.authorSearch;
    authorSearchInput?.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        void searchAuthorBiography(authorSearchButton);
      }
    });
    const photoInput = profileForm.querySelector('input[name="photo"]');
    photoInput?.addEventListener("change", () => {
      const preview = profileForm.querySelector("[data-author-profile-preview]");
      const selectedFile = photoInput.files?.[0];
      if (photoInput.dataset.authorCommonsSelection !== "1") authorSelectedPhotoSource = null;
      photoInput.dataset.authorCommonsSelection = "";
      if (preview && selectedFile) {
        if (preview.dataset.objectUrl) URL.revokeObjectURL(preview.dataset.objectUrl);
        const objectUrl = URL.createObjectURL(selectedFile);
        preview.dataset.objectUrl = objectUrl;
        preview.src = objectUrl;
        preview.classList.remove("hidden");
      }
    });
  }

  document.querySelector("#catalogBrowse").classList.add("hidden");
  document.querySelector("#bookInlineView").classList.remove("hidden");
  if (keepEditorOpen) {
    const editor = details.querySelector("[data-author-profile-editor]");
    editor?.classList.remove("hidden");
  }
  document.querySelector("#catalog").scrollIntoView({behavior:"smooth",block:"start"});
}

function renderAuthorBiographyResults(container, results) {
  if (!container) return;
  if (!results.length) {
    container.innerHTML = '<p class="author-biography-search-empty">ავტორი ვერ მოიძებნა. სცადე სახელის ინგლისურად ან ქართულად ჩაწერა.</p>';
    return;
  }
  container.innerHTML = results.map((item, index) => {
    const excerpt = String(item.biography || "").slice(0, 520);
    return '<article class="author-biography-result">' +
      '<div class="author-biography-result-copy">' +
        '<strong>' + escapeHtml(item.title) + '</strong>' +
        '<small>' + escapeHtml(item.languageLabel) + ' · Wikipedia</small>' +
        '<p>' + escapeHtml(excerpt) + (item.biography.length > 520 ? '…' : '') + '</p>' +
        '<div class="author-biography-result-actions">' +
          '<a href="' + escapeHtml(item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">წყაროს ნახვა ↗</a>' +
          '<button class="secondary-btn" type="button" data-author-biography-use="' + index + '">ბიოგრაფიის გამოყენება</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }).join("");
}

function cleanCommonsMetadata(value) {
  if (!value) return "";
  const holder = document.createElement("div");
  holder.innerHTML = String(value);
  return String(holder.textContent || holder.innerText || "").replace(/\s+/g, " ").trim();
}

async function fetchWikimediaAuthorPhotos(query) {
  const endpoint = new URL("https://commons.wikimedia.org/w/api.php");
  endpoint.searchParams.set("action", "query");
  endpoint.searchParams.set("generator", "search");
  endpoint.searchParams.set("gsrsearch", query + " portrait");
  endpoint.searchParams.set("gsrnamespace", "6");
  endpoint.searchParams.set("gsrlimit", "12");
  endpoint.searchParams.set("prop", "imageinfo");
  endpoint.searchParams.set("iiprop", "url|mime|size|extmetadata");
  endpoint.searchParams.set("iiurlwidth", "480");
  endpoint.searchParams.set("iiextmetadatafilter", "Artist|Credit|LicenseShortName|LicenseUrl|AttributionRequired|ImageDescription");
  endpoint.searchParams.set("format", "json");
  endpoint.searchParams.set("formatversion", "2");
  endpoint.searchParams.set("origin", "*");

  const response = await fetch(endpoint.toString(), {signal:AbortSignal.timeout(18000)});
  if (!response.ok) throw new Error("Wikimedia Commons: HTTP " + response.status);
  const data = await response.json();
  const pages = Array.isArray(data?.query?.pages) ? data.query.pages : [];
  return pages.map(page => {
    const info = Array.isArray(page.imageinfo) ? page.imageinfo[0] : null;
    if (!info || !String(info.mime || "").startsWith("image/")) return null;
    const thumbUrl = String(info.thumburl || info.url || "");
    if (!thumbUrl) return null;
    const metadata = info.extmetadata || {};
    const artist = cleanCommonsMetadata(metadata.Artist?.value || metadata.Credit?.value || "");
    const license = cleanCommonsMetadata(metadata.LicenseShortName?.value || "");
    const licenseUrl = String(metadata.LicenseUrl?.value || "").trim();
    const attributionValue = cleanCommonsMetadata(metadata.AttributionRequired?.value || "").toLocaleLowerCase();
    const attributionRequired = ["true","yes","required","1"].includes(attributionValue) ||
      /cc[\\s-]?by|creative commons attribution|gfdl|free art license|art libre/i.test(license);
    const description = cleanCommonsMetadata(metadata.ImageDescription?.value || "");
    return {
      title:String(page.title || "").replace(/^File:/i, ""),
      thumbUrl,
      sourceUrl:String(info.descriptionurl || ("https://commons.wikimedia.org/wiki/" + encodeURIComponent(String(page.title || "").replace(/ /g, "_")))),
      artist,
      license:license || "ლიცენზია მითითებული არ არის",
      licenseUrl,
      attributionRequired,
      description,
      mime:String(info.thumbmime || info.mime || "image/jpeg")
    };
  }).filter(item => item && item.title);
}

function renderAuthorPhotoResults(container, results) {
  if (!container) return;
  if (!results.length) {
    container.innerHTML = '<p class="author-photo-search-empty">ფოტო ვერ მოიძებნა. სცადე ავტორის სახელის ინგლისურად ჩაწერა.</p>';
    return;
  }
  container.innerHTML = results.map((item,index) =>
    '<article class="author-photo-result">' +
      '<a class="author-photo-result-image" href="' + escapeHtml(item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' +
        '<img src="' + escapeHtml(item.thumbUrl) + '" alt="' + escapeHtml(item.title) + '" loading="lazy">' +
      '</a>' +
      '<div class="author-photo-result-copy">' +
        '<strong>' + escapeHtml(item.title) + '</strong>' +
        '<small>ფოტოს ავტორი: ' + escapeHtml(item.artist || "მითითებული არ არის") + '</small>' +
        '<small>ლიცენზია: ' + escapeHtml(item.license) + '</small>' +
        '<div class="author-photo-result-actions">' +
          '<a href="' + escapeHtml(item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">წყარო / ლიცენზია ↗</a>' +
          '<button class="secondary-btn" type="button" data-author-photo-use="' + index + '">ამ ფოტოს გამოყენება</button>' +
        '</div>' +
      '</div>' +
    '</article>'
  ).join("");
}

async function searchAuthorPhotos(button) {
  const form = button?.closest("[data-author-profile-form]");
  const query = String(form?.elements?.authorSearch?.value || "").trim();
  const notice = form?.querySelector("#authorProfileNotice");
  const resultsContainer = form?.querySelector("[data-author-photo-results]");
  if (!form || !notice || !resultsContainer) return;
  if (!isAdmin || !adminUser || !db) {
    setNotice(notice, "ავტორის ფოტოს მოძიება მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }
  if (query.length < 2) {
    setNotice(notice, "შეიყვანე ავტორის სახელი (მინიმუმ 2 სიმბოლო).", true);
    return;
  }

  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "ვეძებ...";
  authorPhotoMatches = [];
  resultsContainer.innerHTML = "";
  setNotice(notice, "ვეძებ ავტორის ფოტოებს Wikimedia Commons-ში...");
  try {
    const results = await fetchWikimediaAuthorPhotos(query);
    authorPhotoMatches = results;
    renderAuthorPhotoResults(resultsContainer, results);
    setNotice(notice, results.length
      ? "მოიძებნა " + results.length + " ფოტო. შეამოწმე ფოტოს ავტორი და ლიცენზია, შემდეგ აირჩიე სასურველი."
      : "ამ სახელით ფოტო ვერ მოიძებნა. სცადე სახელის სხვა ფორმით ჩაწერა.");
  } catch (error) {
    console.error("Author photo search failed:", error);
    setNotice(notice, error.message || "ავტორის ფოტოს მოძიება ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

async function useAuthorPhoto(button) {
  const form = button?.closest("[data-author-profile-form]");
  const notice = form?.querySelector("#authorProfileNotice");
  const photoInput = form?.querySelector('input[name="photo"]');
  const selected = authorPhotoMatches[Number(button?.dataset?.authorPhotoUse)];
  if (!form || !notice || !photoInput || !selected) return;

  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "იტვირთება...";
  try {
    const response = await fetch(selected.thumbUrl, {mode:"cors",signal:AbortSignal.timeout(20000)});
    if (!response.ok) throw new Error("ფოტოს ჩამოტვირთვა ვერ მოხერხდა (HTTP " + response.status + ").");
    const blob = await response.blob();
    const mime = ["image/jpeg","image/png","image/webp","image/avif"].includes(blob.type)
      ? blob.type
      : (selected.mime.startsWith("image/") ? selected.mime : "image/jpeg");
    if (blob.size > 5 * 1024 * 1024) throw new Error("ფოტო 5 MB-ზე დიდია. აირჩიე სხვა შედეგი.");
    if (!["image/jpeg","image/png","image/webp","image/avif"].includes(mime)) {
      throw new Error("არჩეული ფოტო მხარდაჭერილ ფორმატში არ არის.");
    }
    const extension = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"}[mime];
    const safeName = selected.title.replace(/[^a-z0-9ა-ჰ._-]+/gi, "-").replace(/-+/g, "-").slice(0,100) || "author-photo";
    const file = new File([blob], safeName.replace(/\.[^.]+$/, "") + "." + extension, {type:mime});
    const transfer = new DataTransfer();
    transfer.items.add(file);
    authorSelectedPhotoSource = {...selected};
    photoInput.dataset.authorCommonsSelection = "1";
    photoInput.files = transfer.files;
    photoInput.dispatchEvent(new Event("change", {bubbles:true}));
    setNotice(notice, "ფოტო ჩაიტვირთა. შეინახე ავტორის პროფილი მის გამოსაყენებლად. ფოტოს წყარო და ლიცენზია პროფილზეც გამოჩნდება.");
  } catch (error) {
    console.error("Selected author photo could not be prepared:", error);
    setNotice(notice, error.message || "ფოტოს გამოყენება ვერ მოხერხდა. შეგიძლია წყაროდან ჩამოტვირთო და ხელით ატვირთო.", true);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

async function fetchWikipediaAuthorResults(query, language) {
  const endpoint = new URL("https://" + language + ".wikipedia.org/w/api.php");
  endpoint.searchParams.set("action", "query");
  endpoint.searchParams.set("generator", "search");
  endpoint.searchParams.set("gsrsearch", query);
  endpoint.searchParams.set("gsrnamespace", "0");
  endpoint.searchParams.set("gsrlimit", "6");
  endpoint.searchParams.set("prop", "extracts");
  endpoint.searchParams.set("exintro", "1");
  endpoint.searchParams.set("explaintext", "1");
  endpoint.searchParams.set("exsentences", "10");
  endpoint.searchParams.set("redirects", "1");
  endpoint.searchParams.set("format", "json");
  endpoint.searchParams.set("formatversion", "2");
  endpoint.searchParams.set("origin", "*");

  const response = await fetch(endpoint.toString(), {
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(language + " Wikipedia: HTTP " + response.status);
  const data = await response.json();
  const pages = Array.isArray(data?.query?.pages) ? data.query.pages : [];
  return pages.map(page => {
    const title = String(page.title || "").trim();
    const biography = String(page.extract || "").trim();
    if (!title || biography.length < 80) return null;
    return {
      title,
      biography,
      language,
      languageLabel: language === "ka" ? "ქართული" : "ინგლისური",
      sourceUrl: "https://" + language + ".wikipedia.org/wiki/" + encodeURIComponent(title.replace(/ /g, "_"))
    };
  }).filter(Boolean);
}

async function searchAuthorBiography(button) {
  const form = button?.closest("[data-author-profile-form]");
  const query = String(form?.elements?.authorSearch?.value || "").trim();
  const notice = form?.querySelector("#authorProfileNotice");
  const resultsContainer = form?.querySelector("[data-author-biography-results]");
  if (!form || !notice || !resultsContainer) return;
  if (!isAdmin || !adminUser || !db) {
    setNotice(notice, "ავტორის მოძიება მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }
  if (query.length < 2) {
    setNotice(notice, "შეიყვანე ავტორის სახელი (მინიმუმ 2 სიმბოლო).", true);
    return;
  }

  const originalLabel = button?.textContent || "მოძებნა ინტერნეტში";
  if (button) {
    button.disabled = true;
    button.textContent = "ვეძებ...";
  }
  authorBiographyMatches = [];
  resultsContainer.innerHTML = "";
  setNotice(notice, "ვეძებ ავტორს ქართულ და ინგლისურ Wikipedia-ში...");

  try {
    const outcomes = await Promise.allSettled([
      fetchWikipediaAuthorResults(query, "ka"),
      fetchWikipediaAuthorResults(query, "en")
    ]);
    const results = [];
    const seen = new Set();
    outcomes.forEach(outcome => {
      if (outcome.status !== "fulfilled") {
        console.warn("Wikipedia author search failed:", outcome.reason);
        return;
      }
      outcome.value.forEach(item => {
        const key = item.language + ":" + item.title.toLocaleLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          results.push(item);
        }
      });
    });
    if (!results.length && outcomes.every(outcome => outcome.status === "rejected")) {
      throw new Error("Wikipedia-სთან დაკავშირება ვერ მოხერხდა. სცადე ხელახლა.");
    }
    authorBiographyMatches = results;
    renderAuthorBiographyResults(resultsContainer, results);
    setNotice(notice, results.length
      ? "მოიძებნა " + results.length + " შედეგი. აირჩიე სწორი ავტორის გვერდი და ბიოგრაფია ველში ჩაიტვირთება."
      : "ამ სახელით ბიოგრაფია ვერ მოიძებნა. სცადე სახელის სხვა ფორმით ჩაწერა.");
  } catch (error) {
    console.error("Author biography search failed:", error);
    setNotice(notice, error.message || "ავტორის მოძიება ვერ მოხერხდა.", true);
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }
}

async function translateAuthorBiography(button) {
  const form = button?.closest("[data-author-profile-form]");
  const field = form?.elements?.biography;
  const notice = form?.querySelector("#authorProfileNotice");
  if (!form || !field || !notice) return;

  if (!isAdmin || !adminUser || !db) {
    setNotice(notice, "ბიოგრაფიის თარგმნა მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }

  const sourceText = String(field.value || "").trim();
  if (!sourceText) {
    setNotice(notice, "თარგმნისთვის ჯერ შეავსე ავტობიოგრაფიის ველი.", true);
    return;
  }
  if (sourceText.length > 6000) {
    setNotice(notice, "ბიოგრაფია ძალიან გრძელია თარგმნისთვის. მაქსიმუმ 6000 სიმბოლოა შესაძლებელი.", true);
    return;
  }

  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "ითარგმნება...";
  setNotice(notice, "ავტობიოგრაფია ქართულად ითარგმნება...");

  try {
    const data = await getMetadataFunctionData({action:"translate", text:sourceText});
    if (!data.translatedText || !String(data.translatedText).trim()) {
      throw new Error("თარგმნილი ტექსტი ცარიელია.");
    }
    field.value = data.translatedText;
    setNotice(notice, "ავტობიოგრაფია ქართულად ითარგმნა. შენახვამდე გადაამოწმე ტექსტი.");
  } catch (error) {
    console.error("Author biography translation failed:", error);
    setNotice(notice, error.message || "ბიოგრაფიის ქართულად თარგმნა ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

async function saveAuthorProfile(event) {
  event.preventDefault();
  event.stopPropagation();
  const form = event.currentTarget;
  const submit = form?.querySelector('button[type="submit"]');
  const notice = form?.querySelector("#authorProfileNotice");
  if (!form || !submit || !notice) {
    console.error("Author profile form elements are missing.");
    return;
  }
  if (!db) {
    setNotice(notice, "Supabase-თან კავშირი ვერ მოიძებნა. განაახლე გვერდი და სცადე თავიდან.", true);
    return;
  }

  const fd = new FormData(form);
  const authorName = String(activeAuthorName || "").trim();
  const authorKey = normalizeAuthorKey(authorName);
  const biography = String(fd.get("biography") || "").trim();
  const photo = fd.get("photo");
  const removePhoto = fd.get("removePhoto") === "on";
  const existing = authorProfiles.get(authorKey) || null;
  const oldImagePath = existing?.image_path || null;
  const oldImageStoragePath = getAuthorPhotoData(oldImagePath).storagePath;

  if (!authorName || !authorKey) {
    setNotice(notice, "ავტორის სახელი ვერ მოიძებნა. ხელახლა გახსენი ავტორის გვერდი.", true);
    return;
  }
  if (biography.length > 12000) {
    setNotice(notice, "ბიოგრაფია 12 000 სიმბოლოზე გრძელი არ უნდა იყოს.", true);
    return;
  }

  const allowedTypes = {
    "image/jpeg":"jpg",
    "image/png":"png",
    "image/webp":"webp",
    "image/avif":"avif"
  };
  const hasPhoto = photo && typeof photo === "object" && "size" in photo && photo.size > 0;
  if (hasPhoto && !allowedTypes[photo.type]) {
    setNotice(notice, "აირჩიე JPG, PNG, WEBP ან AVIF ფორმატის ფოტო.", true);
    return;
  }
  if (hasPhoto && photo.size > 5 * 1024 * 1024) {
    setNotice(notice, "ავტორის ფოტო 5 MB-ზე დიდი არ უნდა იყოს.", true);
    return;
  }

  submit.disabled = true;
  const originalText = submit.textContent;
  submit.textContent = "ინახება...";
  setNotice(notice, "მონაცემები მოწმდება და ინახება...");
  let uploadedPath = null;
  let imagePath = removePhoto ? null : oldImagePath;
  try {
    const authResult = await db.auth.getUser();
    if (authResult.error) throw authResult.error;
    const activeUser = authResult.data?.user;
    if (!activeUser) throw new Error("ადმინისტრატორის სესია ვადაგასულია. ხელახლა შედი ანგარიშში.");

    const adminResult = await getAdminRecord(activeUser);
    if (!adminResult) throw new Error("ამ ანგარიშს ავტორის მონაცემების შეცვლის უფლება არ აქვს.");
    adminUser = activeUser;
    isAdmin = true;

    if (hasPhoto) {
      uploadedPath = "authors/" + crypto.randomUUID() + "." + allowedTypes[photo.type];
      const upload = await db.storage.from("author-photos").upload(uploadedPath, photo, {
        contentType: photo.type,
        cacheControl: "3600",
        upsert: false
      });
      if (upload.error) throw upload.error;
      imagePath = authorSelectedPhotoSource
        ? JSON.stringify({
            storagePath:uploadedPath,
            sourceUrl:authorSelectedPhotoSource.sourceUrl,
            title:authorSelectedPhotoSource.title,
            artist:authorSelectedPhotoSource.artist,
            license:authorSelectedPhotoSource.license,
            licenseUrl:authorSelectedPhotoSource.licenseUrl,
            attributionRequired:authorSelectedPhotoSource.attributionRequired === true
          })
        : uploadedPath;
    }

    const result = await db.from("author_profiles").upsert({
      author_key: authorKey,
      author_name: authorName,
      biography,
      image_path: imagePath,
      updated_by: activeUser.id,
      updated_at: new Date().toISOString()
    }, {onConflict:"author_key"})
      .select("author_key,author_name,biography,image_path")
      .single();
    if (result.error) throw result.error;
    if (!result.data) throw new Error("Supabase-მა შენახვის შედეგი არ დააბრუნა.");

    authorProfilesAvailable = true;
    authorProfiles.set(authorKey, result.data);
    const savedImageStoragePath = getAuthorPhotoData(imagePath).storagePath;
    if (oldImageStoragePath && oldImageStoragePath !== savedImageStoragePath) {
      const removed = await db.storage.from("author-photos").remove([oldImageStoragePath]);
      if (removed.error) console.warn("Old author photo could not be removed:", removed.error);
    }
    await openAuthorPage(authorName, true);
    const savedNotice = document.querySelector("#authorProfileNotice");
    if (savedNotice) setNotice(savedNotice, "ავტორის მონაცემები წარმატებით შეინახა.");
  } catch (error) {
    if (uploadedPath) {
      const rollback = await db.storage.from("author-photos").remove([uploadedPath]);
      if (rollback.error) console.warn("Uploaded author photo rollback failed:", rollback.error);
    }
    const message = [error?.message || "უცნობი შეცდომა", error?.code ? "კოდი: " + error.code : ""].filter(Boolean).join(" · ");
    console.error("Author profile save failed:", error);
    const lowerMessage = message.toLowerCase();
    const migrationMissing = error?.code === "42P01" || error?.code === "PGRST205" ||
      lowerMessage.includes("author_profiles") ||
      lowerMessage.includes("author-photos");
    setNotice(notice, migrationMissing
      ? "Supabase-ში author_profiles ცხრილი ან author-photos საცავი ვერ მოიძებნა. გადაამოწმე 20261206_add_author_profiles.sql მიგრაცია. დეტალი: " + message
      : "ავტორის მონაცემების შენახვა ვერ მოხერხდა: " + message, true);
  } finally {
    submit.disabled = false;
    submit.textContent = originalText;
  }
}

function openSeriesPage(seriesName) {
  favoriteAuthorsPageOpen = false;
  const name = String(seriesName || "").trim();
  if (!name) return;
  const items = books.filter(book => (book.demo || book.isPublished === true) && normalizeAuthorKey(book.seriesName) === normalizeAuthorKey(name))
    .sort((a,b) => {
      const rawA = String(a.seriesNumber ?? "").trim();
      const rawB = String(b.seriesNumber ?? "").trim();
      const an = rawA ? Number(rawA) : Number.POSITIVE_INFINITY;
      const bn = rawB ? Number(rawB) : Number.POSITIVE_INFINITY;
      if (an !== bn) return an - bn;
      return String(a.title).localeCompare(String(b.title),"ka");
    });
  const details = document.querySelector("#bookDetails");
  details.innerHTML = `
    <div class="series-page-heading">
      <div class="eyebrow">წიგნების სერია</div>
      <h2>${escapeHtml(name)}</h2>
      <p>სერიის ყველა გამოქვეყნებული ნაწილი ერთ გვერდზე, სწორი თანმიმდევრობით.</p>
    </div>
    <div class="series-page-list">${renderDiscoveryBookCards(items,true)}</div>`;
  document.querySelector("#catalogBrowse").classList.add("hidden");
  document.querySelector("#bookInlineView").classList.remove("hidden");
  document.querySelector("#catalog").scrollIntoView({behavior:"smooth",block:"start"});
}

function openCollectionPage(id) {
  favoriteAuthorsPageOpen = false;
  const item = collections.find(row=>String(row.id)===String(id));
  if (!item) return;
  const details = document.querySelector("#bookDetails");
  details.innerHTML = `
    <div class="collection-page-heading">
      <div class="eyebrow">თემატური კოლექცია</div>
      <h2>${escapeHtml(item.title)}</h2>
      <p>${escapeHtml(item.description || "აღმოაჩინე ამ თემის წიგნები.")}</p>
    </div>
    <div class="series-page-list">${renderDiscoveryBookCards(item.books || [])}</div>`;
  document.querySelector("#catalogBrowse").classList.add("hidden");
  document.querySelector("#bookInlineView").classList.remove("hidden");
  document.querySelector("#catalog").scrollIntoView({behavior:"smooth",block:"start"});
}

function renderSimilarBooks(book) {
  const currentSeries = normalizeAuthorKey(book.seriesName);
  const related = books.filter(item => (item.demo || item.isPublished === true) && !item.comingSoon && String(item.id) !== String(book.id) &&
    ((currentSeries && normalizeAuthorKey(item.seriesName) === currentSeries) ||
     (book.genre && item.genre === book.genre) ||
     normalizeAuthorKey(item.author) === normalizeAuthorKey(book.author)))
    .sort((a,b) => {
      const score = item => (currentSeries && normalizeAuthorKey(item.seriesName) === currentSeries ? 3 : 0) +
        (item.genre === book.genre ? 2 : 0) +
        (normalizeAuthorKey(item.author) === normalizeAuthorKey(book.author) ? 1 : 0);
      return score(b)-score(a);
    }).slice(0,4);
  if (!related.length) return "";
  return `<section class="detail-related-books"><h3>მსგავსი წიგნები</h3><div class="book-grid">${renderDiscoveryBookCards(related)}</div></section>`;
}

async function shareBook(bookId) {
  const book = books.find(item => String(item.id) === String(bookId));
  if (!book) return;

  // This server-rendered URL gives Facebook and other crawlers the real
  // book cover, title and description before the browser app is loaded.
  const shareUrl = `https://gegabooks.com.ge/api/share?id=${encodeURIComponent(book.id)}`;
  const message = [
    `📚 ${book.title}`,
    `ავტორი: ${book.author}`,
    book.description ? String(book.description).replace(/\s+/g, " ").trim().slice(0, 260) : "",
    "აღმოაჩინე GegaEbooks-ის ქართულ ელექტრონულ ბიბლიოთეკაში."
  ].filter(Boolean).join("\n");
  const shareData = {
    title: `${book.title} — ${book.author} | GegaEbooks`,
    text: message,
    url: shareUrl
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }

  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const popup = window.open(facebookUrl, "_blank", "popup=yes,width=760,height=720");
  if (popup) {
    popup.opener = null;
    return;
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    alert("Facebook-ის ფანჯარა ვერ გაიხსნა — წიგნის გაზიარების ბმული დაკოპირდა.");
  } catch (_) {
    window.prompt("დააკოპირე წიგნის გაზიარების ბმული:", shareUrl);
  }
}

function setNotice(element, message, isError = false) {
  if (!element) return;
  element.textContent = message;
  element.classList.remove("hidden");
  element.classList.toggle("error", isError);
}

function showReaderToast(message, isError = false) {
  const status = document.querySelector("#readerStatus");
  if (!status) return;
  window.clearTimeout(readerToastTimer);
  setNotice(status, message, isError);
  status.classList.add("reader-toast");
  readerToastTimer = window.setTimeout(() => {
    status.classList.add("hidden");
    status.classList.remove("reader-toast", "error");
    readerToastTimer = null;
  }, 2400);
}

const bookReportTypeLabels = {
  file:"PDF / EPUB არ იხსნება",
  cover:"არასწორი ან დაზიანებული ყდა",
  metadata:"სათაურში, ავტორში ან აღწერაში შეცდომაა",
  other:"სხვა პრობლემა"
};
const bookReportStatusLabels = {
  new:"ახალი",
  reviewing:"განხილვაშია",
  resolved:"მოგვარებულია"
};

function openBookReportDialog(bookId) {
  const book = books.find(item => String(item.id) === String(bookId));
  if (!book || book.demo) return;
  const form = document.querySelector("#reportBookForm");
  form.reset();
  form.querySelectorAll("input,select,textarea,button").forEach(control => control.disabled = false);
  document.querySelector("#reportBookId").value = String(book.id);
  document.querySelector("#reportBookTitle").textContent = `წიგნი: ${book.title} — ${book.author}`;
  document.querySelector("#reportEmail").value = currentUser?.email || "";
  document.querySelector("#reportBookNotice").classList.add("hidden");
  document.querySelector("#reportBookSubmit").textContent = "შეტყობინების გაგზავნა ↗";
  document.querySelector("#reportBookDialog").showModal();
}

async function submitBookReport(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = document.querySelector("#reportBookSubmit");
  const notice = document.querySelector("#reportBookNotice");
  const bookId = document.querySelector("#reportBookId").value;
  const book = books.find(item => String(item.id) === String(bookId));
  const reportType = document.querySelector("#reportType").value;
  const details = document.querySelector("#reportDetails").value.trim();
  const email = document.querySelector("#reportEmail").value.trim();

  if (!db) {
    setNotice(notice,"შეტყობინების გაგზავნა დროებით მიუწვდომელია.",true);
    return;
  }
  if (!book || book.demo || !reportType || details.length < 5) {
    setNotice(notice,"შეამოწმე არჩეული წიგნი და შეტყობინების დეტალები.",true);
    return;
  }

  submit.disabled = true;
  submit.textContent = "იგზავნება...";
  try {
    const {error} = await db.from("book_reports").insert({
      book_id:book.id,
      book_title:book.title,
      book_author:book.author,
      report_type:reportType,
      details,
      reporter_email:email || currentUser?.email || "",
      reporter_user_id:currentUser?.id || null
    });
    if (error) throw error;
    setNotice(notice,"შეტყობინება წარმატებით გაიგზავნა. მადლობა, რომ ბიბლიოთეკის გაუმჯობესებაში გვეხმარები.");
    form.querySelectorAll("input,select,textarea,button").forEach(control => control.disabled = true);
    const closeButton = document.querySelector('#reportBookDialog [data-close="reportBookDialog"]');
    if (closeButton) closeButton.disabled = false;
  } catch (error) {
    console.error("Book report could not be submitted:",error);
    const missingTable = error?.code === "42P01" || error?.code === "PGRST205" ||
      String(error?.message || "").toLowerCase().includes("book_reports");
    setNotice(notice,missingTable
      ? "შეტყობინებების ფუნქციის ჩასართავად Supabase-ში გაუშვი 20261206_add_book_reports.sql მიგრაცია."
      : "შეტყობინების გაგზავნა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"),true);
    submit.disabled = false;
    submit.textContent = "შეტყობინების გაგზავნა ↗";
  }
}


async function loadMyDownloadRequest(bookId) {
  if (!db || !currentUser || !bookId) return null;
  const {data, error} = await db.from("download_requests")
    .select("id,status,created_at,reviewed_at")
    .eq("user_id", currentUser.id)
    .eq("book_id", bookId)
    .order("created_at", {ascending:false})
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data || null;
}

async function submitDownloadRequest(button) {
  if (!button || !db) return;
  const bookId = String(button.dataset.requestDownloadBook || "");
  const book = books.find(item => String(item.id) === bookId);
  const wrapper = button.closest(".book-download-request");
  if (!book || book.demo || !wrapper) return;
  if (book.pdfRequestEnabled === false) {
    wrapper.innerHTML = '<p class="book-download-request-status" role="status">ამ წიგნზე PDF ვერსიის მოთხოვნა გამორთულია.</p>';
    return;
  }

  button.disabled = true;
  const originalLabel = button.textContent;
  button.textContent = "იგზავნება...";
  try {
    await ensureCurrentUserContext();
    if (!currentUser) throw new Error("მოთხოვნის გასაგზავნად ანგარიშში უნდა შეხვიდე.");
    if (isAdmin || currentUserAccess.downloadEnabled) {
      throw new Error("ამ ანგარიშზე ჩამოტვირთვის უფლება უკვე ჩართულია. განაახლე წიგნის გვერდი.");
    }
    if (!currentUserAccess.onlineReadingEnabled || !onlineReadingEnabled || book.onlineReadingEnabled === false) {
      throw new Error("ჩამოტვირთვის მოთხოვნისთვის ამ წიგნის ონლაინ კითხვა ხელმისაწვდომი უნდა იყოს.");
    }

    const {error} = await db.from("download_requests").insert({
      user_id:currentUser.id,
      book_id:book.id,
      book_title:book.title,
      book_author:book.author || "",
      requester_email:currentUser.email || ""
    });
    if (error) throw error;

    wrapper.innerHTML = '<p class="book-download-request-status" role="status">მოთხოვნა გაგზავნილია. ადმინისტრატორის გადაწყვეტილებას დაელოდე.</p>';
  } catch (error) {
    console.error("Download permission request failed:", error);
    const missingTable = error?.code === "42P01" || error?.code === "PGRST205" ||
      String(error?.message || "").toLowerCase().includes("download_requests");
    const duplicate = error?.code === "23505";
    const message = missingTable
      ? "მოთხოვნის ფუნქციის ჩასართავად Supabase SQL Editor-ში გაუშვი 20261208_add_download_requests.sql მიგრაცია."
      : duplicate
        ? "მოთხოვნა უკვე გაგზავნილია და ადმინისტრატორის განხილვას ელოდება."
        : error?.message || "მოთხოვნის გაგზავნა ვერ მოხერხდა.";
    wrapper.insertAdjacentHTML("beforeend", '<p class="book-download-request-status is-error" role="alert"></p>');
    const status = wrapper.querySelector(".book-download-request-status");
    if (status) status.textContent = message;
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

async function loadAdminDownloadRequests() {
  if (!isAdmin || !db) return;
  const list = document.querySelector("#adminDownloadRequestsList");
  const notice = document.querySelector("#adminDownloadRequestsNotice");
  const refresh = document.querySelector("#adminDownloadRequestsRefresh");
  if (!list) return;
  if (refresh) refresh.disabled = true;
  list.innerHTML = '<p class="muted">ჩამოტვირთვის მოთხოვნები იტვირთება...</p>';
  notice?.classList.add("hidden");
  try {
    const {data, error} = await db.from("download_requests")
      .select("id,user_id,book_id,book_title,book_author,requester_email,status,created_at,reviewed_at")
      .order("created_at", {ascending:false});
    if (error) throw error;
    adminDownloadRequests = data || [];
    renderAdminDownloadRequests();
    void refreshAdminInboxBadge();
  } catch (error) {
    console.error("Download permission requests could not be loaded:", error);
    adminDownloadRequests = [];
    renderAdminDownloadRequests();
    const missingTable = error?.code === "42P01" || error?.code === "PGRST205" ||
      String(error?.message || "").toLowerCase().includes("download_requests");
    setNotice(notice, missingTable
      ? "ამ ფუნქციის ჩასართავად Supabase SQL Editor-ში გაუშვი 20261208_add_download_requests.sql მიგრაცია."
      : "მოთხოვნების ჩატვირთვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
  } finally {
    if (refresh) refresh.disabled = false;
  }
}

function updateAdminInboxBadge(bookReportCount, downloadRequestCount, moderationCount = 0) {
  const badges=[document.querySelector("#adminInboxBadge"),document.querySelector("#adminOpenBadge")].filter(Boolean);
  const reports=Math.max(0,Number(bookReportCount)||0),requests=Math.max(0,Number(downloadRequestCount)||0),moderation=Math.max(0,Number(moderationCount)||0);
  const total=reports+requests,unifiedTotal=total+moderation,countLabel=total>99?"99+":String(total);
  const unifiedBadge=document.querySelector("#adminUnifiedInboxBadge");
  if(unifiedBadge){unifiedBadge.textContent=unifiedTotal>99?"99+":String(unifiedTotal);unifiedBadge.classList.toggle("hidden",unifiedTotal===0);}
  const description=`ახალი წიგნის შეტყობინებები: ${reports} · PDF მოთხოვნები: ${requests} · მოდერაცია: ${moderation}`;
  badges.forEach(badge=>{
    badge.textContent=countLabel;badge.classList.toggle("hidden",total===0);
    badge.dataset.bookReportsCount=String(reports);badge.dataset.downloadRequestsCount=String(requests);
    badge.setAttribute("aria-label",description);
    const tab=badge.closest(".admin-tab");if(tab){tab.title=description;tab.setAttribute("aria-label",`შეტყობინებები. ${description}`);}
  });
  const adminButton=document.querySelector("#adminOpen");
  if(adminButton){adminButton.title=unifiedTotal>0?`${description}. დააჭირე შეტყობინებების სანახავად.`:"ადმინ პანელი";adminButton.setAttribute("aria-label",`ადმინ პანელი. ${description}`);}
}

async function refreshAdminInboxBadge() {
  if(!isAdmin||!db)return;
  const badge=document.querySelector("#adminInboxBadge");
  let reports=Number(badge?.dataset.bookReportsCount||0),requests=Number(badge?.dataset.downloadRequestsCount||0),moderation=0;
  try{
    const [reportsResult,requestsResult,postsResult,commentsResult]=await Promise.all([
      db.from("book_reports").select("id",{count:"exact",head:true}).eq("status","new"),
      db.from("download_requests").select("id",{count:"exact",head:true}).eq("status","pending"),
      db.from("community_posts").select("id",{count:"exact",head:true}).eq("moderation_status","hidden"),
      db.from("community_comments").select("id",{count:"exact",head:true}).eq("moderation_status","hidden")
    ]);
    if(!reportsResult.error)reports=reportsResult.count||0;else console.warn("Could not count new reports:",reportsResult.error);
    if(!requestsResult.error)requests=requestsResult.count||0;else console.warn("Could not count pending requests:",requestsResult.error);
    if(!postsResult.error&&!commentsResult.error)moderation=(postsResult.count||0)+(commentsResult.count||0);
    if(badge){badge.dataset.bookReportsCount=String(reports);badge.dataset.downloadRequestsCount=String(requests);}
    updateAdminInboxBadge(reports,requests,moderation);
  }catch(error){console.warn("Could not refresh admin inbox badge:",error);}
}

function startAdminInboxRealtime() {
  if (!db || !isAdmin) return;
  if (adminInboxChannel) {
    void db.removeChannel(adminInboxChannel);
    adminInboxChannel = null;
  }

  const refreshInbox = () => {
    void refreshAdminInboxBadge();
    const reportsPane=document.querySelector("#adminReports");
    if(reportsPane&&!reportsPane.classList.contains("hidden")){
      void loadAdminReports();void loadAdminDownloadRequests();
    }
    const unifiedPane=document.querySelector("#adminInbox");
    if(unifiedPane&&!unifiedPane.classList.contains("hidden"))void loadAdminUnifiedInbox();
    const dashboardPane=document.querySelector("#adminDashboard");
    if(dashboardPane&&!dashboardPane.classList.contains("hidden"))void loadAdminDashboard();
  };

  adminInboxChannel = db.channel("gega-admin-inbox")
    .on("postgres_changes", {
      event:"*",
      schema:"public",
      table:"book_reports"
    }, refreshInbox)
    .on("postgres_changes", {event:"*",schema:"public",table:"download_requests"}, refreshInbox)
    .on("postgres_changes", {event:"*",schema:"public",table:"community_posts"}, refreshInbox)
    .on("postgres_changes", {event:"*",schema:"public",table:"community_comments"}, refreshInbox)
    .subscribe();
}

function startUserDownloadRequestRealtime(user) {
  if (userDownloadRequestChannel) {
    void db?.removeChannel(userDownloadRequestChannel);
    userDownloadRequestChannel = null;
  }
  if (!db || !user || isAdmin) return;

  const userId = String(user.id);
  userDownloadRequestChannel = db.channel("gega-user-download-requests-" + userId)
    .on("postgres_changes", {
      event:"UPDATE",
      schema:"public",
      table:"download_requests",
      filter:"user_id=eq." + userId
    }, payload => {
      const request = payload?.new;
      if (!request || !["approved", "declined"].includes(request.status)) return;
      if (String(request.book_id) !== String(activeBookDetailsId)) return;

      const bookView = document.querySelector("#bookInlineView");
      if (!bookView || bookView.classList.contains("hidden")) return;

      // Re-read the user's own request so the UI follows the persisted status.
      void openBook(String(request.book_id));
    })
    .subscribe();
}


async function deleteAdminDownloadRequest(requestId, button) {
  if (!isAdmin || !db) return;
  const request = adminDownloadRequests.find(item => String(item.id) === String(requestId));
  if (!request) return;

  const permissionWarning = request.status === "approved"
    ? " ამ წაშლით მომხმარებელს ამ კონკრეტული წიგნის ჩამოტვირთვის უფლებაც გაუუქმდება."
    : "";
  if (!confirm(`წაშალო „${request.book_title || "წიგნის"}“ ჩამოტვირთვის მოთხოვნა მომხმარებლისგან ${request.requester_email || "უცნობი მომხმარებელი"}?${permissionWarning} ეს მოქმედება შეუქცევადია.`)) return;

  const card = button?.closest(".admin-download-request-card");
  card?.querySelectorAll("button").forEach(item => item.disabled = true);
  try {
    const {error} = await db.rpc("admin_delete_download_request", {p_request_id:requestId});
    if (error) throw error;
    setNotice(
      document.querySelector("#adminDownloadRequestsNotice"),
      request.status === "approved"
        ? "მოთხოვნა წაიშალა და ამ წიგნის ჩამოტვირთვის უფლებაც გაუქმდა."
        : "ჩამოტვირთვის მოთხოვნა წაიშალა."
    );
    await loadAdminDownloadRequests();
  } catch (error) {
    console.error("Could not delete download request:", error);
    card?.querySelectorAll("button").forEach(item => item.disabled = false);
    setNotice(
      document.querySelector("#adminDownloadRequestsNotice"),
      "მოთხოვნის წაშლა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"),
      true
    );
  }
}

function renderAdminDownloadRequests() {
  const list = document.querySelector("#adminDownloadRequestsList");
  const count = document.querySelector("#adminDownloadRequestsCount");
  if (!list || !count) return;
  const pending = adminDownloadRequests.filter(item => item.status === "pending").length;
  count.textContent = `ახალი: ${pending} · სულ: ${adminDownloadRequests.length}`;

  list.innerHTML = adminDownloadRequests.length ? adminDownloadRequests.map(request => {
    const requestDate = request.created_at
      ? new Date(request.created_at).toLocaleString("ka-GE")
      : "";
    const statusLabels = {
      pending:"განხილვის მოლოდინში",
      approved:"დამტკიცებულია",
      declined:"უარყოფილია",
      revoked:"ჩამოტვირთვა გათიშულია"
    };
    const statusClass = request.status === "approved" ? "status-resolved" :
      request.status === "declined" || request.status === "revoked" ? "status-reviewing" : "";
    const actions = request.status === "pending"
      ? '<div class="admin-report-actions admin-download-request-actions">' +
          '<button class="primary-btn" type="button" data-review-download-request="approved" data-request-id="' + escapeHtml(request.id) + '">ჩამოტვირთვის ჩართვა ✓</button>' +
          '<button class="secondary-btn" type="button" data-review-download-request="declined" data-request-id="' + escapeHtml(request.id) + '">უარყოფა</button>' +
        '</div>'
      : request.status === "approved"
        ? '<div class="admin-report-actions admin-download-request-actions">' +
            '<button class="secondary-btn" type="button" data-review-download-request="revoked" data-request-id="' + escapeHtml(request.id) + '">ჩამოტვირთვის გათიშვა ×</button>' +
          '</div>'
        : "";
    return '<article class="admin-report-card admin-download-request-card">' +
      '<div class="admin-report-heading"><div>' +
        '<b>' + escapeHtml(request.book_title || "წიგნი") + '</b>' +
        '<small>' + escapeHtml(request.book_author || "") + ' · ' + escapeHtml(requestDate) + '</small>' +
      '</div><span class="admin-report-status ' + statusClass + '">' +
        escapeHtml(statusLabels[request.status] || "უცნობი სტატუსი") +
      '</span></div>' +
      '<div class="admin-report-type">მომხმარებელი: ' + escapeHtml(request.requester_email || "ელფოსტა უცნობია") + '</div>' +
      '<p>მომხმარებელი ითხოვს ამ წიგნის ჩამოტვირთვის უფლებას. დამტკიცების შემდეგ ამ წიგნის წვდომის გათიშვაც შეგიძლია.</p>' +
      actions +
      '<div class="admin-report-actions admin-download-request-actions">' +
        '<button class="secondary-btn admin-delete-entry" type="button" data-delete-download-request="' + escapeHtml(request.id) + '">მოთხოვნის წაშლა ×</button>' +
      '</div>' +
    '</article>';
  }).join("") : '<p class="muted">ჩამოტვირთვის მოთხოვნები ჯერ არ არის.</p>';
}

async function reviewAdminDownloadRequest(requestId, decision, button) {
  if (!isAdmin || !db || !["approved","declined","revoked"].includes(decision)) return;
  const request = adminDownloadRequests.find(item => String(item.id) === String(requestId));
  const expectedCurrentStatus = decision === "revoked" ? "approved" : "pending";
  if (!request || request.status !== expectedCurrentStatus) return;

  if (decision === "revoked" &&
      !confirm(`გათიშო „${request.book_title || "ამ წიგნის"}“ ჩამოტვირთვა მომხმარებლისთვის ${request.requester_email || ""}?`)) {
    return;
  }

  const card = button?.closest(".admin-download-request-card");
  if (button) {
    button.disabled = true;
    button.textContent = decision === "approved"
      ? "ირთვება..."
      : decision === "revoked" ? "ითიშება..." : "ინახება...";
  }
  card?.querySelectorAll("button").forEach(item => item.disabled = true);

  try {
    const {data, error} = await db.rpc("admin_review_download_request", {
      p_request_id:requestId,
      p_decision:decision
    });
    if (error) throw error;
    const reviewedRequest = Array.isArray(data) ? data[0] : data;
    if (!reviewedRequest || reviewedRequest.status !== decision) {
      throw new Error("მოთხოვნის ახალი სტატუსი ვერ დადასტურდა.");
    }

    const noticeMessage = decision === "approved"
      ? request.requester_email + "-ს ამ წიგნის ჩამოტვირთვის უფლება ჩაერთო."
      : decision === "revoked"
        ? request.requester_email + "-ს ამ წიგნის ჩამოტვირთვის უფლება გაუუქმდა."
        : request.requester_email + "-ის მოთხოვნა უარყოფილია.";
    setNotice(document.querySelector("#adminDownloadRequestsNotice"), noticeMessage);
    await loadAdminDownloadRequests();
  } catch (error) {
    console.error("Could not review download request:", error);
    card?.querySelectorAll("button").forEach(item => item.disabled = false);
    setNotice(
      document.querySelector("#adminDownloadRequestsNotice"),
      "მოთხოვნის დამუშავება ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"),
      true
    );
  }
}

async function deleteAdminBookReport(reportId, button) {
  if (!isAdmin || !db) return;
  const report = adminReports.find(item => String(item.id) === String(reportId));
  if (!report) return;
  if (!confirm(`წაშალო შეტყობინება წიგნზე „${report.book_title || "წიგნი"}“? ეს მოქმედება შეუქცევადია.`)) return;

  const card = button?.closest(".admin-report-card");
  card?.querySelectorAll("button,select").forEach(item => item.disabled = true);
  try {
    const {error} = await db.rpc("admin_delete_book_report", {p_report_id:reportId});
    if (error) throw error;
    setNotice(document.querySelector("#adminReportsNotice"), "შეტყობინება წაიშალა.");
    await loadAdminReports();
  } catch (error) {
    console.error("Could not delete book report:", error);
    card?.querySelectorAll("button,select").forEach(item => item.disabled = false);
    setNotice(
      document.querySelector("#adminReportsNotice"),
      "შეტყობინების წაშლა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"),
      true
    );
  }
}

async function loadAdminReports() {
  if (!isAdmin || !db) return;
  const list = document.querySelector("#adminReportsList");
  const notice = document.querySelector("#adminReportsNotice");
  const refresh = document.querySelector("#adminReportsRefresh");
  if (refresh) refresh.disabled = true;
  list.innerHTML = '<p class="muted">შეტყობინებები იტვირთება...</p>';
  notice.classList.add("hidden");
  try {
    const {data,error} = await db.from("book_reports")
      .select("id,book_id,book_title,book_author,report_type,details,reporter_email,status,created_at")
      .order("created_at",{ascending:false});
    if (error) throw error;
    adminReports = data || [];
    renderAdminReports();
    void refreshAdminInboxBadge();
  } catch (error) {
    console.error("Book reports could not be loaded:",error);
    adminReports = [];
    renderAdminReports();
    const missingTable = error?.code === "42P01" || error?.code === "PGRST205" ||
      String(error?.message || "").toLowerCase().includes("book_reports");
    setNotice(notice,missingTable
      ? "შეტყობინებების მისაღებად Supabase SQL Editor-ში გაუშვი 20261206_add_book_reports.sql მიგრაცია."
      : "შეტყობინებების ჩატვირთვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"),true);
  } finally {
    if (refresh) refresh.disabled = false;
  }
}

function renderAdminReports() {
  const list = document.querySelector("#adminReportsList");
  const count = document.querySelector("#adminReportsCount");
  if (!list || !count) return;
  count.textContent = `${adminReports.length} შეტყობინება`;
  list.innerHTML = adminReports.length ? adminReports.map(report => {
    const reportDate = report.created_at
      ? new Date(report.created_at).toLocaleString("ka-GE")
      : "";
    return `
      <article class="admin-report-card">
        <div class="admin-report-heading">
          <div>
            <b>${escapeHtml(report.book_title || "წიგნი")}</b>
            <small>${escapeHtml(report.book_author || "")} · ${escapeHtml(reportDate)}</small>
          </div>
          <span class="admin-report-status status-${escapeHtml(report.status || "new")}">${escapeHtml(bookReportStatusLabels[report.status] || "ახალი")}</span>
        </div>
        <div class="admin-report-type">${escapeHtml(bookReportTypeLabels[report.report_type] || "სხვა პრობლემა")}</div>
        <p>${escapeHtml(report.details || "")}</p>
        ${report.reporter_email ? `<small class="admin-report-email">საკონტაქტო: ${escapeHtml(report.reporter_email)}</small>` : ""}
        <div class="admin-report-actions">
          <label>სტატუსი
            <select data-report-status="${escapeHtml(report.id)}">
              <option value="new" ${report.status==="new"?"selected":""}>ახალი</option>
              <option value="reviewing" ${report.status==="reviewing"?"selected":""}>განხილვაშია</option>
              <option value="resolved" ${report.status==="resolved"?"selected":""}>მოგვარებულია</option>
            </select>
          </label>
          <button class="secondary-btn" type="button" data-save-report-status="${escapeHtml(report.id)}">სტატუსის შენახვა</button>
          <button class="secondary-btn admin-delete-entry" type="button" data-delete-book-report="${escapeHtml(report.id)}">შეტყობინების წაშლა ×</button>
        </div>
      </article>`;
  }).join("") : '<p class="muted">შეტყობინებები ჯერ არ არის.</p>';
}

async function saveAdminReportStatus(reportId) {
  if (!isAdmin || !db) return;
  const list = document.querySelector("#adminReportsList");
  const select = [...list.querySelectorAll("[data-report-status]")].find(item => item.dataset.reportStatus === String(reportId));
  if (!select || !bookReportStatusLabels[select.value]) return;
  const button = [...list.querySelectorAll("[data-save-report-status]")].find(item => item.dataset.saveReportStatus === String(reportId));
  if (button) button.disabled = true;
  const {error} = await db.from("book_reports")
    .update({status:select.value,updated_at:new Date().toISOString()})
    .eq("id",reportId);
  if (error) {
    if (button) button.disabled = false;
    setNotice(document.querySelector("#adminReportsNotice"),"სტატუსის შენახვა ვერ მოხერხდა: "+error.message,true);
    return;
  }
  setNotice(document.querySelector("#adminReportsNotice"),"შეტყობინების სტატუსი განახლდა.");
  await loadAdminReports();
}


function isMissingPdfRequestColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return message.includes("pdf_request_enabled") &&
    (error?.code === "42703" || error?.code === "PGRST204" ||
      message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function isMissingOnlineReadingScheduleColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return ["online_reading_schedule_enabled", "online_reading_starts_at"].some(column => message.includes(column)) &&
    (error?.code === "42703" || error?.code === "PGRST204" ||
      message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function isMissingComingSoonColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return ["coming_soon", "coming_soon_date"].some(column => message.includes(column)) &&
    (error?.code === "42703" || error?.code === "PGRST204" ||
      message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function isMissingOnlineReadingColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("online_reading_enabled") &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

function isMissingPageCountColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return message.includes("page_count") &&
    (error?.code === "42703" || error?.code === "PGRST204" ||
      message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function isMissingBookMetadataColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  const columns = ["publisher", "published_date", "isbn", "language", "metadata_source", "metadata_source_url", "cover_url"];
  return columns.some(column => message.includes(column)) &&
    (error?.code === "42703" || error?.code === "PGRST204" ||
      message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function isMissingBookSeriesColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  const columns = ["series_name", "series_number"];
  return columns.some(column => message.includes(column)) &&
    (error?.code === "42703" || error?.code === "PGRST204" ||
      message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function isMissingDownloadPdfColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return message.includes("download_file_path") &&
    (error?.code === "42703" || error?.code === "PGRST204" ||
      message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function isMissingPreviewColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("preview_enabled") &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

function isMissingAuthorsPanelColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("authors_panel_enabled") &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

let siteSettingsRowAvailable = false;

function isHomepagePanelEnabled(key) {
  return homepagePanelVisibility[key] !== false;
}

function renderHomepagePanelSettings() {
  const container = document.querySelector("#homePanelsSettingsList");
  if (!container) return;
  const panels = [...document.querySelectorAll("[data-home-panel]")].filter(panel => {
    const key = String(panel.dataset.homePanel || "").trim();
    return /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(key);
  });
  if (!panels.length) {
    container.innerHTML = '<p class="muted">მთავარ გვერდზე სამართავი პანელები ჯერ არ არის მონიშნული.</p>';
    return;
  }
  container.innerHTML = panels.map(panel => {
    const key = String(panel.dataset.homePanel).trim();
    const label = panel.dataset.homePanelLabel ||
      panel.querySelector("h1,h2,h3,h4")?.textContent?.trim() ||
      panel.getAttribute("aria-label") || panel.id || "მთავარი გვერდის პანელი";
    const description = panel.dataset.homePanelDescription || "მთავარ გვერდზე ამ ელემენტის ჩვენების მართვა.";
    const checked = isHomepagePanelEnabled(key);
    return `
      <div class="setting-row home-panel-setting-row">
        <div><b>${escapeHtml(label)}</b><p class="muted">${escapeHtml(description)}</p></div>
        <label class="switch" aria-label="${escapeHtml(label)}">
          <input type="checkbox" data-home-panel-toggle="${escapeHtml(key)}" ${checked ? "checked" : ""} ${homepagePanelSettingsAvailable && siteSettingsRowAvailable ? "" : "disabled"}>
          <span class="switch-slider"></span>
        </label>
      </div>`;
  }).join("");
  const help = document.querySelector("#homePanelsSettingsHelp");
  if (help) {
    help.textContent = homepagePanelSettingsAvailable
      ? "პანელების მდგომარეობა სერვერზე ინახება და ყველა ვიზიტორზე ვრცელდება."
      : "დინამიკური მართვის გასააქტიურებლად Supabase-ში გაუშვი 20261208_dynamic_homepage_panel_settings.sql მიგრაცია.";
  }
}

function applyHomepageSettings() {
  document.querySelectorAll("[data-home-panel]").forEach(panel => {
    const key = String(panel.dataset.homePanel || "").trim();
    if (!key) return;
    const disabled = !isHomepagePanelEnabled(key);
    panel.classList.toggle("home-panel-disabled", disabled);
    panel.setAttribute("aria-hidden", String(disabled));
  });
}

function applyMaintenanceMode() {
  const active = maintenanceModeEnabled && !isAdmin && !isAdminPage;
  document.documentElement.classList.toggle("site-maintenance-active", active);
  const screen = document.querySelector("#maintenanceScreen");
  screen?.classList.toggle("hidden", !active);
  const message = document.querySelector("#maintenanceMessage");
  if (message) message.textContent = maintenanceMessage || "საიტი დროებით ტექნიკურ სამუშაოებს გადის. გთხოვ, მოგვიანებით დაბრუნდი.";
}

function updateSettingsHelpState() {
  const onlineHelp = document.querySelector("#onlineReadingHelp");
  const previewHelp = document.querySelector("#previewHelp");
  const onlineToggle = document.querySelector("#onlineReadingToggle");
  const previewToggle = document.querySelector("#previewToggle");
  const downloadsToggle = document.querySelector("#downloadsToggle");
  const authorsPanelToggle = document.querySelector("#authorsPanelToggle");
  const authorsPanelHelp = document.querySelector("#authorsPanelHelp");
  const extendedValues = {
    registration_enabled:registrationEnabled,
    maintenance_mode:maintenanceModeEnabled,
    show_discovery_panel:showDiscoveryPanelEnabled,
    show_collections_panel:showCollectionsPanelEnabled,
    show_community_link:showCommunityLinkEnabled
  };
  document.querySelectorAll("[data-site-setting]").forEach(toggle => {
    const column = toggle.dataset.siteSetting;
    if (Object.prototype.hasOwnProperty.call(extendedValues, column)) {
      toggle.checked = extendedValues[column] === true;
      toggle.disabled = !siteSettingsRowAvailable || !extendedSettingsAvailable;
    }
  });
  document.querySelectorAll("[data-book-detail-field]").forEach(toggle => {
    const field = toggle.dataset.bookDetailField;
    toggle.checked = bookDetailVisibility[field] !== false;
    toggle.disabled = !siteSettingsRowAvailable || !extendedSettingsAvailable;
  });
  const messageInput = document.querySelector("#maintenanceMessageInput");
  if (messageInput) {
    messageInput.value = maintenanceMessage;
    messageInput.disabled = !siteSettingsRowAvailable || !extendedSettingsAvailable;
  }
  const messageSave = document.querySelector("#maintenanceMessageSave");
  if (messageSave) messageSave.disabled = !siteSettingsRowAvailable || !extendedSettingsAvailable;
  const extendedHelp = document.querySelector("#extendedSettingsHelp");
  if (extendedHelp) extendedHelp.classList.toggle("hidden", extendedSettingsAvailable);
  const registrationButton = document.querySelector("#userRegisterButton");
  if (registrationButton) {
    registrationButton.disabled = !registrationEnabled;
    registrationButton.textContent = registrationEnabled ? "რეგისტრაცია" : "რეგისტრაცია დროებით შეჩერებულია";
  }

  if (onlineToggle) {
    onlineToggle.checked = onlineReadingEnabled;
    onlineToggle.disabled = !siteSettingsRowAvailable || !onlineReadingSettingAvailable;
  }
  if (previewToggle) {
    previewToggle.checked = previewEnabled;
    previewToggle.disabled = !siteSettingsRowAvailable || !previewSettingAvailable;
  }
  if (downloadsToggle) {
    downloadsToggle.checked = downloadsEnabled;
    downloadsToggle.disabled = !siteSettingsRowAvailable;
  }
  if (authorsPanelToggle) {
    authorsPanelToggle.checked = authorsPanelEnabled;
    authorsPanelToggle.disabled = !siteSettingsRowAvailable || !authorsPanelSettingAvailable;
  }

  if (!siteSettingsRowAvailable) {
    if (onlineHelp) onlineHelp.textContent = "პარამეტრების ჩანაწერი Supabase-ში ვერ მოიძებნა. გაუშვი საიტის წვდომის SQL მიგრაცია.";
    if (previewHelp) previewHelp.textContent = "პარამეტრების ჩანაწერი Supabase-ში ვერ მოიძებნა. გაუშვი საიტის წვდომის SQL მიგრაცია.";
    if (authorsPanelHelp) authorsPanelHelp.textContent = "პარამეტრების ჩანაწერი Supabase-ში ვერ მოიძებნა. გაუშვი საიტის წვდომის SQL მიგრაცია.";
    return;
  }

  if (onlineHelp) {
    onlineHelp.textContent = !onlineReadingSettingAvailable
      ? "ონლაინ წაკითხვის სვეტი Supabase-ში არ არსებობს. გაუშვი განახლებული SQL მიგრაცია."
      : onlineReadingEnabled
        ? "ონლაინ წაკითხვა ჩართულია — ვიზიტორებს წიგნების საიტიდან წაკითხვა შეუძლიათ."
        : "ონლაინ წაკითხვა გამორთულია — ვიზიტორები წიგნებს საიტიდან ვერ გახსნიან.";
  }

  if (previewHelp) {
    previewHelp.textContent = !previewSettingAvailable
      ? "გადახედვის პარამეტრი Supabase-ში არ არსებობს. გაუშვი განახლებული SQL მიგრაცია."
      : previewEnabled
        ? "გადახედვის რეჟიმი ჩართულია — PDF-სა და EPUB-ზე პირველი 5 გვერდი ჩანს."
        : "გადახედვის რეჟიმი გამორთულია — წიგნი სრულად იხსნება.";
  }

  if (authorsPanelHelp) {
    authorsPanelHelp.textContent = !authorsPanelSettingAvailable
      ? "ავტორების პანელის პარამეტრი Supabase-ში არ არსებობს. გაუშვი authors_panel_enabled SQL მიგრაცია."
      : authorsPanelEnabled
        ? "ავტორების ჩამოსაშლელი პანელი საიტზე გამოჩნდება."
        : "ავტორების პანელი დამალულია ვიზიტორებისთვის.";
  }
  renderHomepagePanelSettings();

}

async function loadSettings() {
  if (!db) {
    authorsPanelSettingsReady = true;
    siteSettingsLoaded = true;
    return;
  }

  // Read the singleton row independently from optional setting columns so a
  // missing migration can never be mistaken for a successful saved setting.
  const base = await db.from("site_settings")
    .select("id, downloads_enabled").eq("id", true).maybeSingle();

  siteSettingsRowAvailable = Boolean(base.data) && !base.error;
  if (base.error || !base.data) {
    downloadsEnabled = true;
    onlineReadingEnabled = true;
    previewEnabled = false;
    onlineReadingSettingAvailable = false;
    previewSettingAvailable = false;
    authorsPanelSettingAvailable = false;
    authorsPanelSettingsReady = true;
    extendedSettingsAvailable = false;
    updateSettingsHelpState();
    siteSettingsLoaded = true;
    applyHomepageSettings();
    applyMaintenanceMode();
    render();
    console.error("site_settings row unavailable:", base.error || "No row for id=true");
    return;
  }

  downloadsEnabled = base.data.downloads_enabled ?? true;

  const online = await db.from("site_settings")
    .select("online_reading_enabled").eq("id", true).maybeSingle();
  onlineReadingSettingAvailable = !online.error;
  onlineReadingEnabled = online.error ? true : (online.data?.online_reading_enabled ?? true);

  const preview = await db.from("site_settings")
    .select("preview_enabled").eq("id", true).maybeSingle();
  previewSettingAvailable = !preview.error;
  previewEnabled = preview.error ? false : (preview.data?.preview_enabled ?? false);

  const authorsPanel = await db.from("site_settings")
    .select("authors_panel_enabled").eq("id", true).maybeSingle();
  authorsPanelSettingAvailable = !authorsPanel.error;
  authorsPanelEnabled = authorsPanel.error ? true : (authorsPanel.data?.authors_panel_enabled ?? true);

  const extended = await db.from("site_settings").select(
    "registration_enabled, maintenance_mode, maintenance_message, show_discovery_panel, show_collections_panel, show_community_link, " +
    "show_book_author, show_book_genre, show_book_description, show_book_series, show_book_format, show_book_published_date, " +
    "show_book_publisher, show_book_page_count, show_book_language, show_book_metadata_source"
  ).eq("id", true).maybeSingle();
  extendedSettingsAvailable = !extended.error && Boolean(extended.data);
  if (extendedSettingsAvailable) {
    const settings = extended.data;
    registrationEnabled = settings.registration_enabled !== false;
    maintenanceModeEnabled = settings.maintenance_mode === true;
    maintenanceMessage = settings.maintenance_message || maintenanceMessage;
    showDiscoveryPanelEnabled = settings.show_discovery_panel !== false;
    showCollectionsPanelEnabled = settings.show_collections_panel !== false;
    showCommunityLinkEnabled = settings.show_community_link !== false;
    bookDetailVisibility.author = settings.show_book_author !== false;
    bookDetailVisibility.genre = settings.show_book_genre !== false;
    bookDetailVisibility.description = settings.show_book_description !== false;
    bookDetailVisibility.series = settings.show_book_series !== false;
    bookDetailVisibility.format = settings.show_book_format !== false;
    bookDetailVisibility.publishedDate = settings.show_book_published_date !== false;
    bookDetailVisibility.publisher = settings.show_book_publisher !== false;
    bookDetailVisibility.pageCount = settings.show_book_page_count !== false;
    bookDetailVisibility.language = settings.show_book_language !== false;
    bookDetailVisibility.metadataSource = settings.show_book_metadata_source !== false;
  }

  const homePanels = await db.from("site_settings")
    .select("homepage_panels").eq("id", true).maybeSingle();
  homepagePanelSettingsAvailable = !homePanels.error && Boolean(homePanels.data);
  const legacyHomepagePanels = {
    discovery:showDiscoveryPanelEnabled,
    authors:authorsPanelEnabled,
    collections:showCollectionsPanelEnabled,
    "community-link":showCommunityLinkEnabled
  };
  const storedHomepagePanels = homePanels.data?.homepage_panels &&
    typeof homePanels.data.homepage_panels === "object" &&
    !Array.isArray(homePanels.data.homepage_panels)
      ? homePanels.data.homepage_panels : {};
  homepagePanelVisibility = {...legacyHomepagePanels, ...storedHomepagePanels};
  showDiscoveryPanelEnabled = isHomepagePanelEnabled("discovery");
  authorsPanelEnabled = isHomepagePanelEnabled("authors");
  showCollectionsPanelEnabled = isHomepagePanelEnabled("collections");
  showCommunityLinkEnabled = isHomepagePanelEnabled("community-link");
  if (homePanels.error) console.warn("Dynamic homepage panel settings are unavailable:", homePanels.error);

  if (online.error && !isMissingOnlineReadingColumn(online.error)) {
    console.error("Could not load online reading setting:", online.error);
  }
  if (preview.error && !isMissingPreviewColumn(preview.error)) {
    console.error("Could not load preview setting:", preview.error);
  }
  if (authorsPanel.error && !isMissingAuthorsPanelColumn(authorsPanel.error)) {
    console.error("Could not load authors panel setting:", authorsPanel.error);
  }

  authorsPanelSettingsReady = true;
  updateSettingsHelpState();
  siteSettingsLoaded = true;
  applyHomepageSettings();
  applyMaintenanceMode();
  render();
}

async function saveHomepagePanelSetting(toggle) {
  const key = String(toggle?.dataset?.homePanelToggle || "").trim();
  if (!isAdmin || !db || !key || !siteSettingsRowAvailable) return;
  if (!homepagePanelSettingsAvailable) {
    toggle.checked = isHomepagePanelEnabled(key);
    return alert("დინამიკური პანელების მართვის გასააქტიურებლად Supabase-ში გაუშვი 20261208_dynamic_homepage_panel_settings.sql მიგრაცია.");
  }
  const nextValue = toggle.checked;
  const previousValue = isHomepagePanelEnabled(key);
  const nextSettings = {...homepagePanelVisibility, [key]:nextValue};
  toggle.disabled = true;
  try {
    const {data,error} = await db.from("site_settings")
      .update({homepage_panels:nextSettings,updated_at:new Date().toISOString()})
      .eq("id",true).select("id").maybeSingle();
    if (error || !data) throw error || new Error("პარამეტრი არ განახლდა.");
    homepagePanelVisibility = nextSettings;
    if (key === "discovery") showDiscoveryPanelEnabled = nextValue;
    if (key === "authors") authorsPanelEnabled = nextValue;
    if (key === "collections") showCollectionsPanelEnabled = nextValue;
    if (key === "community-link") showCommunityLinkEnabled = nextValue;
    applyHomepageSettings();
    render();
    setNotice(document.querySelector("#uploadNotice"), `${toggle.closest(".setting-row")?.querySelector("b")?.textContent || "პანელი"} ${nextValue ? "ჩართულია" : "გამორთულია"}.`);
  } catch (error) {
    toggle.checked = previousValue;
    alert("პანელის პარამეტრის შენახვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"));
  } finally {
    updateSettingsHelpState();
  }
}

async function saveGlobalSiteSetting({
  column, nextValue, previousValue, toggle, onSaved, label
}) {
  if (!siteSettingsRowAvailable) {
    toggle.checked = previousValue;
    return alert("Supabase-ში საიტის პარამეტრების ჩანაწერი ვერ მოიძებნა. გაუშვი SQL მიგრაცია და ხელახლა შედი ადმინ პანელში.");
  }

  toggle.disabled = true;
  let data = null;
  let error = null;
  try {
    const result = await db.from("site_settings")
      .update({[column]:nextValue, updated_at:new Date().toISOString()})
      .eq("id", true)
      .select("id")
      .maybeSingle();
    data = result.data;
    error = result.error;
  } catch (caught) {
    error = caught;
  }

  if (error || !data) {
    toggle.checked = previousValue;
    toggle.disabled = false;
    const reason = error?.message || "Supabase-ში site_settings id=true ჩანაწერი არ განახლდა.";
    alert(`${label}-ის შენახვა ვერ მოხერხდა: ${reason}`);
    return false;
  }

  onSaved(nextValue);
  toggle.disabled = false;
  updateSettingsHelpState();
  setNotice(document.querySelector("#uploadNotice"), `${label} ${nextValue ? "ჩართულია" : "გამორთულია"}.`);
  return true;
}
async function saveMaintenanceMessage() {
  const input = document.querySelector("#maintenanceMessageInput");
  const button = document.querySelector("#maintenanceMessageSave");
  if (!isAdmin || !db || !input || !siteSettingsRowAvailable || !extendedSettingsAvailable) return;
  const nextMessage = String(input.value || "").trim().slice(0, 400);
  if (!nextMessage) {
    alert("ტექნიკური შეტყობინება ცარიელი არ უნდა იყოს.");
    input.value = maintenanceMessage;
    return;
  }
  if (button) { button.disabled = true; button.textContent = "ინახება..."; }
  try {
    const {data,error} = await db.from("site_settings")
      .update({maintenance_message:nextMessage,updated_at:new Date().toISOString()})
      .eq("id",true).select("id").maybeSingle();
    if (error || !data) throw error || new Error("პარამეტრი არ განახლდა.");
    maintenanceMessage = nextMessage;
    applyMaintenanceMode();
    setNotice(document.querySelector("#uploadNotice"), "ტექნიკური შეტყობინება შენახულია.");
  } catch (error) {
    alert("შეტყობინების შენახვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"));
    input.value = maintenanceMessage;
  } finally {
    if (button) { button.disabled = false; button.textContent = "შეტყობინების შენახვა"; }
  }
}

async function saveAdminBookInline(id,button) {
  if (!isAdmin || !db) return;
  const row = button.closest("[data-admin-book-row]");
  const title = String(row?.querySelector('[data-inline-field="title"]')?.value || "").trim();
  const author = String(row?.querySelector('[data-inline-field="author"]')?.value || "").trim();
  const genre = String(row?.querySelector('[data-inline-field="genre"]')?.value || "").trim();
  if (!title || !author || !genre) {
    document.querySelector("#adminBookFilterNotice").textContent = "სათაური, ავტორი და ჟანრი სავალდებულოა.";
    return;
  }
  const original = button.textContent;
  button.disabled = true; button.textContent = "ინახება...";
  try {
    const {data,error} = await db.from("books").update({title,author,genre,updated_at:new Date().toISOString()})
      .eq("id",id).is("deleted_at",null).select("id").maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("წიგნი ვერ მოიძებნა.");
    document.querySelector("#adminBookFilterNotice").textContent = "წიგნის მონაცემები სწრაფად განახლდა.";
    await loadBooks();
    void loadAdminDashboard();
  } catch(error) {
    document.querySelector("#adminBookFilterNotice").textContent = "შენახვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა");
    button.disabled = false; button.textContent = original;
  }
}

async function applyAdminBooksBulkAction() {
  if (!isAdmin || !db) return;
  const ids = [...adminBookSelectedIds];
  const action = document.querySelector("#adminBooksBulkAction")?.value || "";
  const notice = document.querySelector("#adminBookFilterNotice");
  if (!ids.length) { notice.textContent = "ჯერ მონიშნე ერთი ან რამდენიმე წიგნი."; return; }
  if (!action) { notice.textContent = "აირჩიე მასობრივი მოქმედება."; return; }
  if (action === "trash" && !window.confirm(ids.length + " წიგნი გადავიტანო წაშლილი წიგნების კალათაში?")) return;
  const button = document.querySelector("#adminBooksBulkApply");
  if (button) { button.disabled = true; button.textContent = "მუშავდება..."; }
  try {
    const now = new Date().toISOString();
    if (action === "trash") {
      const outcomes = await Promise.all(ids.map(async id => {
        const book = books.find(item => String(item.id) === id);
        if (!book) return {error:new Error("წიგნი ვერ მოიძებნა: " + id)};
        return db.from("books").update({
          deleted_at:now, deleted_was_published:Boolean(book.isPublished),
          is_published:false, updated_at:now
        }).eq("id",id).is("deleted_at",null);
      }));
      const failed = outcomes.filter(item => item?.error);
      if (failed.length) throw new Error(failed.length + " ჩანაწერი ვერ განახლდა.");
    } else {
      const changes = {
        publish:{is_published:true}, draft:{is_published:false},
        "download-on":{download_enabled:true}, "download-off":{download_enabled:false}
      }[action];
      if (!changes) throw new Error("მოქმედება არასწორია.");
      const {error} = await db.from("books").update({...changes,updated_at:now}).in("id",ids).is("deleted_at",null);
      if (error) throw error;
    }
    adminBookSelectedIds.clear();
    document.querySelector("#adminBooksBulkAction").value = "";
    notice.textContent = ids.length + " წიგნზე მოქმედება დასრულდა.";
    await loadBooks();
    void loadAdminDashboard();
  } catch(error) {
    notice.textContent = "მასობრივი მოქმედება ვერ შესრულდა: " + (error.message || "უცნობი შეცდომა");
  } finally {
    if (button) { button.disabled = false; button.textContent = "შესრულება"; }
  }
}

async function loadAdminTrash() {
  if (!isAdmin || !db) return;
  const host = document.querySelector("#adminTrashList");
  const notice = document.querySelector("#adminTrashNotice");
  if (!host) return;
  host.innerHTML = '<p class="muted">კალათა იტვირთება...</p>';
  notice?.classList.add("hidden");
  try {
    const {data,error} = await db.from("books")
      .select("id,title,author,deleted_at,deleted_was_published,file_path,download_file_path,cover_path")
      .not("deleted_at","is",null).order("deleted_at",{ascending:false});
    if (error) throw error;
    if (!data?.length) { host.innerHTML='<p class="notification-empty">კალათა ცარიელია.</p>'; return; }
    host.innerHTML=data.map(book=>'<article class="admin-trash-item"><div><b>'+escapeHtml(book.title||"უსათაურო წიგნი")+'</b><small>'+
      escapeHtml(book.author||"ავტორი მითითებული არ არის")+' · წაიშალა: '+escapeHtml(book.deleted_at?new Date(book.deleted_at).toLocaleString("ka-GE"):"—")+
      ' · ძველი სტატუსი: '+(book.deleted_was_published?"გამოქვეყნებული":"დრაფტი")+'</small></div><div class="admin-trash-actions">'+
      '<button type="button" data-admin-trash-restore="'+escapeHtml(book.id)+'">აღდგენა</button>'+
      '<button class="danger" type="button" data-admin-trash-delete="'+escapeHtml(book.id)+'">სამუდამოდ წაშლა</button></div></article>').join("");
  } catch(error) {
    host.innerHTML="";
    setNotice(notice,"კალათის ჩატვირთვა ვერ მოხერხდა: "+(error.message||"უცნობი შეცდომა"),true);
  }
}

async function restoreAdminTrashBook(id) {
  if (!isAdmin || !db) return;
  const notice=document.querySelector("#adminTrashNotice");
  const {data:book,error:readError}=await db.from("books")
    .select("id,deleted_was_published").eq("id",id).not("deleted_at","is",null).maybeSingle();
  if(readError||!book){setNotice(notice,"წიგნის აღდგენა ვერ მოხერხდა: "+(readError?.message||"ჩანაწერი ვერ მოიძებნა."),true);return;}
  const {data,error}=await db.from("books")
    .update({deleted_at:null,is_published:Boolean(book.deleted_was_published),deleted_was_published:false,updated_at:new Date().toISOString()})
    .eq("id",id).not("deleted_at","is",null).select("id").maybeSingle();
  if(error){setNotice(notice,"აღდგენა ვერ მოხერხდა: "+error.message,true);return;}
  if(!data){setNotice(notice,"წიგნი ვერ მოიძებნა ან უკვე აღდგენილია.",true);return;}
  setNotice(notice,"წიგნი წარმატებით აღდგა.");
  await Promise.all([loadAdminTrash(),loadBooks()]);
  void loadAdminDashboard();
}
async function permanentlyDeleteAdminTrashBook(id) {
  if (!isAdmin || !db) return;
  const {data,error:readError} = await db.from("books")
    .select("id,title,file_path,download_file_path,cover_path").eq("id",id).not("deleted_at","is",null).maybeSingle();
  if (readError || !data) { setNotice(document.querySelector("#adminTrashNotice"),"წიგნის წაკითხვა ვერ მოხერხდა: "+(readError?.message||"ვერ მოიძებნა"),true); return; }
  if (!window.confirm("სამუდამოდ წავშალო „"+data.title+"“? ამ მოქმედებას ვერ გააუქმებ.")) return;
  const {error} = await db.from("books").delete().eq("id",id).not("deleted_at","is",null);
  if (error) { setNotice(document.querySelector("#adminTrashNotice"),"სამუდამოდ წაშლა ვერ მოხერხდა: "+error.message,true); return; }
  const jobs=[];
  if(data.file_path) jobs.push(db.storage.from("book-files").remove([data.file_path]));
  if(data.download_file_path) jobs.push(db.storage.from("book-files").remove([data.download_file_path]));
  if(data.cover_path) jobs.push(db.storage.from("book-covers").remove([data.cover_path]));
  const cleanup=await Promise.allSettled(jobs);
  if(cleanup.some(item=>item.status==="rejected"||item.value?.error)) console.warn("Some trashed book files could not be removed",cleanup);
  setNotice(document.querySelector("#adminTrashNotice"),"წიგნი სამუდამოდ წაიშალა.");
  await loadAdminTrash();
  void loadAdminDashboard();
}

async function loadAdminAudit() {
  if (!isAdmin || !db) return;
  const host=document.querySelector("#adminAuditList"),notice=document.querySelector("#adminAuditNotice");
  if(!host)return;
  host.innerHTML='<p class="muted">ისტორია იტვირთება...</p>';notice?.classList.add("hidden");
  try {
    const {data,error}=await db.from("admin_audit_log")
      .select("id,actor_id,entity_table,entity_id,action,summary,details,created_at")
      .order("created_at",{ascending:false}).limit(100);
    if(error)throw error;
    host.innerHTML=(data||[]).length?(data||[]).map(row=>{
      const actor=adminUsers.find(item=>String(item.id)===String(row.actor_id));
      const action=({INSERT:"დამატება",UPDATE:"შეცვლა",DELETE:"წაშლა"})[row.action]||row.action;
      const table=({books:"წიგნი",book_reports:"წიგნის შეტყობინება",download_requests:"PDF მოთხოვნა",community_posts:"პოსტი",community_comments:"კომენტარი",scheduled_publications:"გამოქვეყნების გეგმა"})[row.entity_table]||row.entity_table;
      return '<article class="admin-audit-item"><div><b>'+escapeHtml(row.summary||table)+'</b><small>'+escapeHtml(table)+' · '+escapeHtml(actor?.email||"ადმინისტრატორი")+' · '+escapeHtml(row.created_at?new Date(row.created_at).toLocaleString("ka-GE"):"")+'</small></div><span class="admin-audit-action">'+escapeHtml(action)+'</span></article>';
    }).join(""):'<p class="notification-empty">ცვლილებების ისტორია ჯერ ცარიელია.</p>';
  }catch(error){host.innerHTML="";setNotice(notice,"ისტორიის ჩატვირთვა ვერ მოხერხდა: "+(error.message||"უცნობი შეცდომა"),true);}
}

async function loadAdminDashboard() {
  if (!isAdmin || !db) return;
  const notice=document.querySelector("#adminDashboardNotice");
  try {
    const {data,error}=await db.rpc("get_admin_dashboard_summary");
    if(error)throw error;
    const values=data||{};
    const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=formatAnalyticsNumber(value);};
    set("dashboardBooksTotal",values.books_total);set("dashboardBooksPublished",0);
    document.querySelector("#dashboardBooksPublished").textContent="გამოქვეყნებული: "+formatAnalyticsNumber(values.books_published);
    document.querySelector("#dashboardBooksDrafts").textContent=formatAnalyticsNumber(values.books_drafts);
    document.querySelector("#dashboardBooksTrash").textContent="კალათაში: "+formatAnalyticsNumber(values.books_trashed);
    set("dashboardUsersTotal",values.users_total);
    document.querySelector("#dashboardUsersNew").textContent="ახალი 7 დღეში: "+formatAnalyticsNumber(values.users_new_7d);
    set("dashboardUsersActive",values.users_active_7d);
    set("dashboardRequests",values.download_requests_pending);
    document.querySelector("#dashboardReports").textContent="შეტყობინებები: "+formatAnalyticsNumber(values.reports_new);
    set("dashboardModeration",Number(values.posts_hidden||0)+Number(values.comments_hidden||0));
    set("dashboardScheduled",values.scheduled_publications);
    const totalActivity=Number(values.book_views_total||0)+Number(values.book_reads_total||0)+Number(values.book_downloads_total||0);
    set("dashboardActivity",totalActivity);
    document.querySelector("#dashboardActivityDetails").textContent=
      "ნახვა: "+formatAnalyticsNumber(values.book_views_total)+" · კითხვა: "+formatAnalyticsNumber(values.book_reads_total)+" · ჩამოტვირთვა: "+formatAnalyticsNumber(values.book_downloads_total);
    const alerts=[
      ["PDF მოთხოვნები",values.download_requests_pending,"reports"],
      ["წიგნის შეტყობინებები",values.reports_new,"reports"],
      ["დამალული პოსტები/კომენტარები",Number(values.posts_hidden||0)+Number(values.comments_hidden||0),"moderation"],
      ["წიგნის დრაფტები",values.books_drafts,"manage"]
    ].filter(item=>Number(item[1])>0);
    document.querySelector("#adminDashboardAlerts").innerHTML=alerts.length?alerts.map(item=>
      '<button type="button" class="admin-dashboard-alert" data-admin-quick-tab="'+item[2]+'"><b>'+escapeHtml(item[0])+'</b><span>'+formatAnalyticsNumber(item[1])+' · ნახვა ↗</span></button>'
    ).join(""):'<p class="notification-empty">სასწრაფო მოქმედება ამჟამად არ არის.</p>';
    await loadAdminDashboardRecentActivity();
    notice?.classList.add("hidden");
  }catch(error){setNotice(notice,"მთავარი დაფის ჩატვირთვა ვერ მოხერხდა: "+(error.message||"უცნობი შეცდომა"),true);}
}

async function loadAdminDashboardRecentActivity() {
  const host=document.querySelector("#adminDashboardRecentActivity");
  if(!host)return;
  const {data,error}=await db.from("admin_audit_log")
    .select("id,entity_table,action,summary,created_at").order("created_at",{ascending:false}).limit(6);
  if(error){host.innerHTML='<p class="muted">ბოლო მოქმედებები დროებით მიუწვდომელია.</p>';return;}
  host.innerHTML=(data||[]).length?data.map(row=>
    '<article class="admin-audit-item"><div><b>'+escapeHtml(row.summary||row.entity_table)+'</b><small>'+
    escapeHtml(row.entity_table)+' · '+escapeHtml(row.created_at?new Date(row.created_at).toLocaleString("ka-GE"):"")+
    '</small></div><span class="admin-audit-action">'+escapeHtml(row.action)+'</span></article>'
  ).join(""):'<p class="notification-empty">ჯერ მოქმედებები არ არის.</p>';
}

async function loadAdminUnifiedInbox() {
  if(!isAdmin||!db)return;
  const host=document.querySelector("#adminUnifiedInboxList"),notice=document.querySelector("#adminUnifiedInboxNotice");
  if(!host)return;
  host.innerHTML='<p class="muted">შეტყობინებები იტვირთება...</p>';notice?.classList.add("hidden");
  await Promise.all([loadAdminReports(),loadAdminDownloadRequests(),loadAdminModeration()]);
  const reportItems=adminReports.map(row=>({kind:"reports",id:row.id,title:row.book_title||"წიგნზე შეტყობინება",body:row.details||"",sub:row.book_author||"",date:row.created_at,status:row.status,button:"წიგნის მოთხოვნების გახსნა",tab:"reports"}));
  const requestItems=adminDownloadRequests.map(row=>({kind:"downloads",id:row.id,title:"PDF მოთხოვნა · "+(row.book_title||"წიგნი"),body:"მომხმარებელი: "+(row.requester_email||"ელფოსტა უცნობია"),sub:row.book_author||"",date:row.created_at,status:row.status,button:"PDF მოთხოვნის განხილვა",tab:"reports"}));
  const postItems=moderationPosts.filter(row=>row.moderation_status==="hidden").map(row=>({kind:"moderation",id:row.id,title:"დამალული პოსტი · "+(row.title||"პოსტი"),body:row.body||"",sub:row.author_name||"",date:row.created_at,status:"hidden",button:"მოდერაციის გახსნა",tab:"moderation"}));
  const commentItems=moderationComments.filter(row=>row.moderation_status==="hidden").map(row=>({kind:"moderation",id:row.id,title:"დამალული კომენტარი · "+(row.author_name||"მკითხველი"),body:row.body||"",sub:"",date:row.created_at,status:"hidden",button:"მოდერაციის გახსნა",tab:"moderation"}));
  adminUnifiedInboxItems=[...reportItems,...requestItems,...postItems,...commentItems].sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0));
  const count=adminUnifiedInboxItems.filter(row=>row.status==="new"||row.status==="pending"||row.status==="hidden").length;
  const badge=document.querySelector("#adminUnifiedInboxBadge");
  if(badge){badge.textContent=count>99?"99+":String(count);badge.classList.toggle("hidden",count===0);}
  renderAdminUnifiedInbox();
}

function renderAdminUnifiedInbox() {
  const host=document.querySelector("#adminUnifiedInboxList");if(!host)return;
  const items=adminUnifiedInboxItems.filter(row=>adminInboxFilter==="all"||row.kind===adminInboxFilter);
  host.innerHTML=items.length?items.map(row=>{
    const status=({new:"ახალი",pending:"მოლოდინში",hidden:"დამალულია",resolved:"მოგვარებულია",approved:"დამტკიცებულია",declined:"უარყოფილია",reviewing:"მუშავდება"})[row.status]||row.status||"";
    return '<article class="admin-inbox-card"><div><b>'+escapeHtml(row.title)+'</b><small>'+
      escapeHtml(row.sub)+' · '+escapeHtml(row.date?new Date(row.date).toLocaleString("ka-GE"):"")+' · '+escapeHtml(status)+'</small><p>'+
      escapeHtml(row.body)+'</p></div><div class="admin-inbox-card-actions"><button type="button" data-open-admin-inbox="'+row.tab+'">'+escapeHtml(row.button)+'</button></div></article>';
  }).join(""):'<p class="notification-empty">ამ კატეგორიაში შეტყობინება არ არის.</p>';
}

const ADMIN_DRAFT_PREFIX="gegaebooks.admin.draft.v1.";
function getAdminDraftKey(form,recordId="") {
  return ADMIN_DRAFT_PREFIX+String(adminUser?.id||"guest")+"."+form.id+"."+String(recordId||"new");
}
function saveAdminFormDraft(form,recordId="") {
  if(!form||!isAdmin||!adminUser)return;
  try {
    const fields={};
    [...form.elements].forEach(input=>{
      if(!input.name||input.type==="file"||input.type==="submit"||input.type==="button")return;
      fields[input.name]=input.type==="checkbox"?input.checked:input.value;
    });
    localStorage.setItem(getAdminDraftKey(form,recordId),JSON.stringify({fields,savedAt:new Date().toISOString()}));
    const status=document.querySelector("#adminDraftStatus");
    if(status)status.textContent="მონახაზი ამ ბრაუზერში ავტომატურად შეინახა · "+new Date().toLocaleTimeString("ka-GE");
  }catch(error){console.warn("Admin draft could not be saved in this browser:",error);}
}
function restoreAdminFormDraft(form,recordId="") {
  if(!form||!isAdmin||!adminUser)return false;
  try {
    const raw=localStorage.getItem(getAdminDraftKey(form,recordId));if(!raw)return false;
    const draft=JSON.parse(raw),fields=draft?.fields||{};
    Object.entries(fields).forEach(([name,value])=>{
      const field=form.elements.namedItem(name);if(!field)return;
      if(field instanceof RadioNodeList){[...field].forEach(input=>{if(input.type==="checkbox"||input.type==="radio")input.checked=Boolean(value);else input.value=value;});return;}
      if(field.type==="checkbox")field.checked=Boolean(value);
      else if(field.type!=="file")field.value=value??"";
    });
    markAdminFormDirty(form,recordId);
    const status=document.querySelector("#adminDraftStatus");
    if(status)status.textContent="აღდგენილია შენახული მონახაზი · "+(draft.savedAt?new Date(draft.savedAt).toLocaleString("ka-GE"):"");
    return true;
  }catch(error){console.warn("Admin draft could not be restored:",error);return false;}
}
function getAdminDirtyFormKey(form,recordId="") { return String(form?.id||"form")+":"+String(recordId||"new"); }
function markAdminFormDirty(form,recordId="") {
  if(!form||!isAdmin)return;
  adminDirtyFormKeys.add(getAdminDirtyFormKey(form,recordId));
}
function clearAdminFormDraft(form,recordId="") {
  if(!form||!isAdmin||!adminUser)return;
  try{localStorage.removeItem(getAdminDraftKey(form,recordId));}catch(_){}
  adminDirtyFormKeys.delete(getAdminDirtyFormKey(form,recordId));
  const status=document.querySelector("#adminDraftStatus");if(status)status.textContent="მონახაზი გასუფთავებულია.";
}
function updateAdminUploadProgress(percent,label) {
  const progress=document.querySelector("#adminUploadProgress");
  const value=document.querySelector("#adminUploadProgressValue");
  const text=document.querySelector("#adminUploadProgressLabel");
  const safe=Math.max(0,Math.min(100,Number(percent)||0));
  if(progress)progress.value=safe;
  if(value)value.textContent=Math.round(safe)+"%";
  if(text)text.textContent=label||"ატვირთვის პროგრესი";
}
function normalizeAdminDuplicateText(value) {
  return String(value||"").toLocaleLowerCase("ka").normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g,"")
    .replace(/[\s\p{P}\p{S}]+/gu,"").trim();
}
function findAdminBookDuplicates({title,author,isbn},excludeId="") {
  const titleKey=normalizeAdminDuplicateText(title),authorKey=normalizeAdminDuplicateText(author);
  const isbnKey=String(isbn||"").replace(/[^0-9x]/gi,"").toUpperCase();
  if(!titleKey&&!isbnKey)return [];
  return books.filter(book=>{
    if(book.demo||String(book.id)===String(excludeId)||book.deletedAt)return false;
    const existingIsbn=String(book.isbn||"").replace(/[^0-9x]/gi,"").toUpperCase();
    const isbnMatch=Boolean(isbnKey&&existingIsbn&&isbnKey===existingIsbn);
    const titleMatch=Boolean(titleKey&&titleKey===normalizeAdminDuplicateText(book.title));
    const authorMatch=Boolean(authorKey&&authorKey===normalizeAdminDuplicateText(book.author));
    return isbnMatch||(titleMatch&&authorMatch);
  });
}
function checkAdminBookDuplicate(form,excludeId="") {
  if(!form)return [];
  const duplicates=findAdminBookDuplicates({
    title:form.elements.title?.value,
    author:form.elements.author?.value,
    isbn:form.elements.isbn?.value
  },excludeId);
  const selector=form.id==="editBookForm"?"#editBookDuplicateWarning":"#bookDuplicateWarning";
  const host=document.querySelector(selector);
  if(host){
    if(duplicates.length){
      host.textContent="მსგავსი ჩანაწერი უკვე არსებობს: "+duplicates.slice(0,3).map(item=>"„"+item.title+"“ — "+item.author).join("; ")+". გადაამოწმე, რომ ერთი და იგივე წიგნი მეორედ არ ატვირთო.";
      host.classList.remove("hidden");
    }else{host.textContent="";host.classList.add("hidden");}
  }
  return duplicates;
}

function renderAdminBatchQueue() {
  const host=document.querySelector("#adminBatchQueue"),button=document.querySelector("#adminBatchUpload");
  if(!host)return;
  host.innerHTML=adminBatchUploadQueue.map((item,index)=>{
    const duplicate=findAdminBookDuplicates({title:item.title,author:item.author}, "");
    const duplicateText=duplicate.length?"მსგავსი წიგნი უკვე არის: "+duplicate.slice(0,2).map(book=>book.title).join(", "):"";
    return '<div class="admin-batch-row" data-batch-id="'+item.id+'"><small>'+escapeHtml(item.file.name)+' · '+formatAdminUploadFileSize(item.file.size)+
      '<br><span>'+escapeHtml(item.status||"მზადაა")+'</span></small><input data-batch-field="title" value="'+escapeHtml(item.title)+'" placeholder="სათაური" maxlength="240">'+
      '<input data-batch-field="author" value="'+escapeHtml(item.author||"")+'" placeholder="ავტორი" maxlength="180">'+
      '<input data-batch-field="genre" value="'+escapeHtml(item.genre||"სხვა")+'" placeholder="ჟანრი" maxlength="100">'+
      '<button class="secondary-btn" type="button" data-batch-remove="'+item.id+'">ამოღება</button>'+
      (duplicateText?'<p class="admin-batch-duplicate-warning">'+escapeHtml(duplicateText)+'</p>':'')+'</div>';
  }).join("");
  if(button)button.disabled=!adminBatchUploadQueue.length||adminBatchUploadQueue.some(item=>item.status==="uploading");
}
function addAdminBatchFiles(files) {
  for(const file of [...(files||[])]) {
    const ext=String(file.name||"").toLowerCase().split(".").pop();
    if(!["pdf","epub"].includes(ext))continue;
    if(adminBatchUploadQueue.some(item=>item.file.name===file.name&&item.file.size===file.size))continue;
    adminBatchUploadQueue.push({id:crypto.randomUUID(),file,title:file.name.replace(/\.(pdf|epub)$/i,"").replace(/[_-]+/g," ").trim(),author:"",genre:"სხვა",status:"მზადაა"});
  }
  renderAdminBatchQueue();
  const progress=document.querySelector("#adminBatchProgress");
  if(progress)progress.textContent=adminBatchUploadQueue.length+" ფაილი მზადაა.";
  const bar=document.querySelector("#adminBatchProgressBar"),value=document.querySelector("#adminBatchProgressValue"),label=document.querySelector("#adminBatchProgressLabel");
  if(bar)bar.value=0;if(value)value.textContent="0%";if(label)label.textContent="დასრულებული ფაილები";
}
async function processAdminBatchUpload() {
  if(!isAdmin||!adminUser||!db)return;
  const rows=[...document.querySelectorAll(".admin-batch-row")];
  rows.forEach(row=>{
    const item=adminBatchUploadQueue.find(entry=>entry.id===row.dataset.batchId);if(!item)return;
    item.title=String(row.querySelector('[data-batch-field="title"]')?.value||"").trim();
    item.author=String(row.querySelector('[data-batch-field="author"]')?.value||"").trim();
    item.genre=String(row.querySelector('[data-batch-field="genre"]')?.value||"სხვა").trim()||"სხვა";
  });
  const invalid=adminBatchUploadQueue.find(item=>!item.title||!item.author||item.file.size>50*1024*1024);
  if(invalid){setNotice(document.querySelector("#adminBatchNotice"),!invalid.title||!invalid.author?"შეავსე თითოეული წიგნის სათაური და ავტორი.":"ფაილი 50 MB-ზე დიდი არ უნდა იყოს: "+invalid.file.name,true);return;}
  const duplicateItems=adminBatchUploadQueue.filter(item=>findAdminBookDuplicates({title:item.title,author:item.author}).length);
  if(duplicateItems.length&&!window.confirm("ამ სიაში "+duplicateItems.length+" წიგნის მსგავსი ჩანაწერი უკვე არსებობს. მაინც ატვირთო?"))return;
  const button=document.querySelector("#adminBatchUpload"),notice=document.querySelector("#adminBatchNotice"),progress=document.querySelector("#adminBatchProgress");
  button.disabled=true;notice.classList.add("hidden");
  const total=adminBatchUploadQueue.length,completed=[];
  let failed=0;
  for(let index=0;index<total;index++){
    const item=adminBatchUploadQueue[index];item.status="იტვირთება...";renderAdminBatchQueue();
    if(progress)progress.textContent=(index+1)+" / "+total+" · "+item.file.name;
    const id=crypto.randomUUID(),ext=item.file.name.toLowerCase().split(".").pop();
    const safeName=item.file.name.split(/[\\/]/).pop().replace(/[^a-zA-Z0-9._-]/g,"_");
    const filePath="books/"+id+"/"+Date.now()+"-"+safeName;
    let uploaded=false;
    try{
      const {error:uploadError}=await db.storage.from("book-files").upload(filePath,item.file,{
        contentType:ext==="pdf"?"application/pdf":"application/epub+zip",upsert:false
      });
      if(uploadError)throw uploadError;uploaded=true;
      const published=document.querySelector("#adminBatchPublish")?.checked===true;
      const {error:insertError}=await db.from("books").insert({
        title:item.title,author:item.author,genre:item.genre,description:"",year:null,
        page_count:null,cover_path:null,file_path:filePath,file_format:ext.toUpperCase(),
        download_enabled:false,is_published:published,online_reading_enabled:true,
        preview_enabled:true,created_at:new Date().toISOString(),updated_at:new Date().toISOString()
      });
      if(insertError)throw insertError;
      item.status="ატვირთულია";completed.push(item.id);
    }catch(error){
      if(uploaded){const rollback=await db.storage.from("book-files").remove([filePath]);if(rollback.error)console.warn("Batch upload rollback failed:",rollback.error);}
      item.status="შეცდომა: "+(error.message||"უცნობი შეცდომა");failed++;
    }
    renderAdminBatchQueue();
    const percent=Math.round((index+1)/Math.max(1,total)*100);
    const bar=document.querySelector("#adminBatchProgressBar"),value=document.querySelector("#adminBatchProgressValue"),label=document.querySelector("#adminBatchProgressLabel");
    if(bar)bar.value=percent;if(value)value.textContent=percent+"%";if(label)label.textContent="დამუშავებულია "+(index+1)+" / "+total+" ფაილი";
  }
  adminBatchUploadQueue=adminBatchUploadQueue.filter(item=>!completed.includes(item.id));
  renderAdminBatchQueue();
  if(progress)progress.textContent="დასრულდა: "+completed.length+" / "+total+" · შეცდომა: "+failed;
  const batchBar=document.querySelector("#adminBatchProgressBar"),batchValue=document.querySelector("#adminBatchProgressValue"),batchLabel=document.querySelector("#adminBatchProgressLabel");
  if(batchBar)batchBar.value=100;if(batchValue)batchValue.textContent="100%";if(batchLabel)batchLabel.textContent="ატვირთვის რიგი დასრულდა";
  setNotice(notice,"ატვირთულია "+completed.length+" წიგნი."+(failed?" ვერ აიტვირთა "+failed+" ფაილი; გადაამოწმე თითოეულის სტატუსი.":""),failed>0);
  if(completed.length){await loadBooks();void loadAdminDashboard();}
  button.disabled=!adminBatchUploadQueue.length;
}

function setupAdminFileDropzones() {
  document.querySelectorAll("[data-dropzone]").forEach(label=>{
    const input=label.querySelector('input[type="file"]');if(!input)return;
    ["dragenter","dragover"].forEach(name=>label.addEventListener(name,event=>{event.preventDefault();label.classList.add("is-dragover");}));
    ["dragleave","dragend"].forEach(name=>label.addEventListener(name,()=>label.classList.remove("is-dragover")));
    label.addEventListener("drop",event=>{
      event.preventDefault();label.classList.remove("is-dragover");
      const files=event.dataTransfer?.files;if(!files?.length)return;
      const transfer=new DataTransfer();[...files].slice(0,input.multiple?files.length:1).forEach(file=>transfer.items.add(file));
      input.files=transfer.files;input.dispatchEvent(new Event("change",{bubbles:true}));
    });
  });
}

async function loadBooks() {
  if (!db) return;
  if (loadingBooks) return;
  loadingBooks = true;
  let includePageCount = true;
  let includeOnlineReading = true;
  let includeBookMetadata = true;
  let includeBookSeries = true;
  let includeDownloadPdf = true;
  let includeComingSoon = true;
  let includeOnlineReadingSchedule = true;
  let includePdfRequestEnabled = true;
  const fetchBookRows = () => {
    const columns = [
      "id,title,author,description,genre,year",
      includePageCount ? "page_count" : null,
      includeBookMetadata ? "publisher,published_date,isbn,language,metadata_source,metadata_source_url,cover_url" : null,
      includeBookSeries ? "series_name,series_number" : null,
      "cover_path,file_path,file_format",
      includeDownloadPdf ? "download_file_path" : null,
      includeOnlineReading ? "online_reading_enabled" : null,
      includeComingSoon ? "coming_soon,coming_soon_date" : null,
      includeOnlineReadingSchedule ? "online_reading_schedule_enabled,online_reading_starts_at" : null,
      includePdfRequestEnabled ? "pdf_request_enabled" : null,
      "download_enabled,is_published,created_at,deleted_at,deleted_was_published"
    ].filter(Boolean).join(",");
    return db.from("books").select(columns).is("deleted_at",null).order("created_at", {ascending:false});
  };
  let {data, error} = await fetchBookRows();

  for (let attempt = 0; error && attempt < 8; attempt++) {
    if (includePdfRequestEnabled && isMissingPdfRequestColumn(error)) {
      includePdfRequestEnabled = false;
    } else if (includeOnlineReadingSchedule && isMissingOnlineReadingScheduleColumn(error)) {
      includeOnlineReadingSchedule = false;
    } else if (includeComingSoon && isMissingComingSoonColumn(error)) {
      includeComingSoon = false;
    } else if (includeBookSeries && isMissingBookSeriesColumn(error)) {
      includeBookSeries = false;
    } else if (includeBookMetadata && isMissingBookMetadataColumn(error)) {
      includeBookMetadata = false;
    } else if (includePageCount && isMissingPageCountColumn(error)) {
      includePageCount = false;
    } else if (includeDownloadPdf && isMissingDownloadPdfColumn(error)) {
      includeDownloadPdf = false;
    } else if (includeOnlineReading && isMissingOnlineReadingColumn(error)) {
      includeOnlineReading = false;
    } else {
      break;
    }
    ({data, error} = await fetchBookRows());
  }
  pageCountColumnAvailable = includePageCount;
  bookMetadataColumnsAvailable = includeBookMetadata;
  bookSeriesColumnsAvailable = includeBookSeries;
  downloadPdfColumnAvailable = includeDownloadPdf;
  perBookReadingSettingAvailable = includeOnlineReading;
  comingSoonColumnsAvailable = includeComingSoon;
  onlineReadingScheduleColumnsAvailable = includeOnlineReadingSchedule;
  document.querySelectorAll('input[name="pdfRequestEnabled"]').forEach(input => { input.disabled = !includePdfRequestEnabled; });
  document.querySelectorAll('input[name="onlineReadingScheduled"], input[name="onlineReadingStartsAt"]').forEach(input => {
    input.disabled = !onlineReadingScheduleColumnsAvailable;
  });
  ["#addOnlineReadingHelp", "#editOnlineReadingHelp"].forEach(selector => {
    const help = document.querySelector(selector);
    if (!help) return;
    if (!onlineReadingScheduleColumnsAvailable) {
      help.textContent = "დაგეგმილი ჩართვისთვის Supabase-ში განაახლე ონლაინ წაკითხვის დაგეგმვის SQL მიგრაცია.";
    }
  });
  document.querySelectorAll('input[name="comingSoon"], input[name="comingSoonDate"]').forEach(input => {
    input.disabled = !comingSoonColumnsAvailable;
  });
  ["#addComingSoonHelp", "#editComingSoonHelp"].forEach(selector => {
    const help = document.querySelector(selector);
    if (!help) return;
    help.classList.toggle("hidden", comingSoonColumnsAvailable);
    if (!comingSoonColumnsAvailable) help.textContent = "„მალე დაემატება“ ფუნქციისთვის Supabase-ში განაახლე coming_soon SQL მიგრაცია.";
  });
  document.querySelectorAll('input[name="pageCount"]').forEach(input => {
    input.disabled = !pageCountColumnAvailable;
  });
  document.querySelectorAll('input[name="seriesName"], input[name="seriesNumber"]').forEach(input => {
    input.disabled = !bookSeriesColumnsAvailable;
  });
  document.querySelectorAll('input[name="downloadPdfFile"], input[name="removeDownloadPdf"]').forEach(input => {
    input.disabled = !downloadPdfColumnAvailable;
  });
  ["#addDownloadPdfHelp", "#editDownloadPdfHelp"].forEach(selector => {
    const help = document.querySelector(selector);
    if (!help) return;
    help.classList.toggle("hidden", downloadPdfColumnAvailable);
    if (!downloadPdfColumnAvailable) {
      help.textContent = "PDF ჩამოტვირთვის ფაილის შესანახად Supabase-ში გაუშვი 20261208_add_download_pdf_file_path.sql მიგრაცია.";
    }
  });
  ["#addBookSeriesHelp", "#editBookSeriesHelp"].forEach(selector => {
    const help = document.querySelector(selector);
    if (!help) return;
    help.classList.toggle("hidden", bookSeriesColumnsAvailable);
    if (!bookSeriesColumnsAvailable) {
      help.textContent = "სერიის მონაცემების შესანახად Supabase-ში გაუშვი 20261205_add_book_series.sql მიგრაცია.";
    }
  });
  loadingBooks = false;

  const addReadToggle = document.querySelector("#addOnlineReadingToggle");
  const addReadHelp = document.querySelector("#addOnlineReadingHelp");
  const addReadDateField = document.querySelector("#addOnlineReadingDateField");
  const editReadToggle = document.querySelector("#editOnlineReadingToggle");
  const editReadDateField = document.querySelector("#editOnlineReadingDateField");
  const addDownloadToggle = document.querySelector("#addDownloadToggle");
  const editDownloadToggle = document.querySelector("#editDownloadToggle");
  const syncScheduleFields = () => {
    if (addReadDateField) addReadDateField.classList.toggle("hidden", !addReadToggle?.checked);
    if (editReadDateField) editReadDateField.classList.toggle("hidden", !editReadToggle?.checked);
  };
  syncScheduleFields();
  if (addReadToggle) addReadToggle.onchange = syncScheduleFields;
  if (editReadToggle) editReadToggle.onchange = syncScheduleFields;
  if (addDownloadToggle) {
    setBookDownloadSwitchHelp("#addDownloadHelp", addDownloadToggle.checked);
    addDownloadToggle.onchange = () => setBookDownloadSwitchHelp("#addDownloadHelp", addDownloadToggle.checked);
  }
  if (editDownloadToggle) {
    setBookDownloadSwitchHelp("#editDownloadHelp", editDownloadToggle.checked);
    editDownloadToggle.onchange = () => setBookDownloadSwitchHelp("#editDownloadHelp", editDownloadToggle.checked);
  }
  ["#addBookMetadataHelp", "#editBookMetadataHelp"].forEach(selector => {
    const help = document.querySelector(selector);
    if (!help) return;
    help.classList.toggle("hidden", pageCountColumnAvailable && bookMetadataColumnsAvailable);
    if (!pageCountColumnAvailable || !bookMetadataColumnsAvailable) {
      help.textContent = !bookMetadataColumnsAvailable
        ? "წიგნის ავტომატური მონაცემების შესანახად Supabase-ში გაუშვი 20261204_add_book_metadata.sql მიგრაცია."
        : "გვერდების რაოდენობის ველის ჩასართავად გაუშვი 20261203_add_book_page_count.sql მიგრაცია.";
    }
  });
  if (addReadToggle) addReadToggle.disabled = !onlineReadingScheduleColumnsAvailable;
  if (editReadToggle) editReadToggle.disabled = !onlineReadingScheduleColumnsAvailable;

  if (error) {
    console.error(error);
    grid.innerHTML = "";
    setNotice(document.querySelector("#adminAuthNotice"),
      "ბიბლიოთეკის ჩატვირთვა ვერ მოხერხდა. შეამოწმე Supabase SQL წესები.", true);
    return;
  }
  books = (data || []).map(mapBook);
  scheduleOnlineReadingAvailabilityRefresh();
  await loadBookRatingSummaries();
  await loadCollections();
  render();
  renderFavoriteAuthorsDialog();
  if (isAdmin) renderAdminBooks();
  const sharedBookId = new URLSearchParams(window.location.search).get("book");
  if (sharedBookId && handledSharedBookId !== sharedBookId && !isStandaloneReaderPage) {
    handledSharedBookId = sharedBookId;
    // Complete the requested book view before the initial page is revealed.
    // This avoids a brief homepage flash when returning from the standalone reader.
    await openBook(sharedBookId);
  }
}
async function getAdminRecord(user) {
  const {data, error} = await db.from("admin_users")
    .select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}



function updateUserNotificationBadge() {
  const badge=document.querySelector("#userNotificationBadge"),button=document.querySelector("#userNotificationsOpen");
  if (!badge||!button) return;
  const unread=userNotifications.filter(row=>!row.is_read).length;
  badge.textContent=unread>99?"99+":String(unread);
  badge.classList.toggle("hidden",unread===0);
  button.setAttribute("aria-label",unread?"შეტყობინებები, წაუკითხავი: "+unread:"შეტყობინებები");
}
function renderUserNotifications() {
  const list=document.querySelector("#userNotificationsList");
  if (!list) return;
  if (!currentUser) { list.innerHTML='<p class="muted">შეტყობინებების სანახავად შედი ანგარიშში.</p>';updateUserNotificationBadge();return; }
  if (!userNotifications.length) { list.innerHTML='<p class="notification-empty">შეტყობინებები ჯერ არ გაქვს.</p>';updateUserNotificationBadge();return; }
  list.innerHTML=userNotifications.map(row=>{
    const date=row.created_at?new Date(row.created_at).toLocaleString("ka-GE"):"";
    return '<article class="user-notification-card '+(row.is_read?"is-read":"is-unread")+'"><div class="user-notification-heading"><b>'+
      escapeHtml(row.title||"შეტყობინება")+'</b><time>'+escapeHtml(date)+'</time></div><p>'+escapeHtml(row.message||"")+'</p>'+
      (row.is_read?'<span class="notification-read-label">წაკითხულია</span>':'<button class="secondary-btn" type="button" data-notification-read="'+escapeHtml(row.id)+'">წაკითხულად მონიშვნა</button>')+'</article>';
  }).join("");
  updateUserNotificationBadge();
}
async function loadUserNotifications() {
  if (!db||!currentUser) { userNotifications=[];renderUserNotifications();return; }
  try {
    const result=await db.from("notifications").select("id,title,message,kind,is_read,created_at")
      .eq("recipient_id",currentUser.id).order("created_at",{ascending:false}).limit(50);
    if (result.error) throw result.error;
    userNotifications=result.data||[];
    renderUserNotifications();
  } catch(error) {
    console.warn("User notifications could not be loaded:",error);
    const list=document.querySelector("#userNotificationsList");
    if (list) list.innerHTML='<p class="notification-error">შეტყობინებების ჩატვირთვა ვერ მოხერხდა.</p>';
  }
}
async function markUserNotificationRead(id) {
  if (!currentUser||!db) return;
  const row=userNotifications.find(item=>String(item.id)===String(id));
  if (!row||row.is_read) return;
  const result=await db.from("notifications").update({is_read:true}).eq("id",id).eq("recipient_id",currentUser.id);
  if (result.error) { console.warn("Notification read state could not be saved:",result.error);return; }
  row.is_read=true;renderUserNotifications();
}
function startUserNotificationsRealtime(user) {
  if (userNotificationsChannel) { void db?.removeChannel(userNotificationsChannel);userNotificationsChannel=null; }
  userNotifications=[];
  if (!db||!user) { renderUserNotifications();return; }
  const uid=String(user.id);
  userNotificationsChannel=db.channel("gega-user-notifications-"+uid)
    .on("postgres_changes",{event:"*",schema:"public",table:"notifications",filter:"recipient_id=eq."+uid},()=>void loadUserNotifications())
    .subscribe();
  void loadUserNotifications();
}
async function openUserNotifications() {
  if (!currentUser) { openAccountDialog();return; }
  await loadUserNotifications();
  const dialog=document.querySelector("#userNotificationsDialog");
  if (dialog&&!dialog.open) dialog.showModal();
}

async function loadPersonalLibrary() {
  userBookShelves=new Map(); userBookRatings=new Map(); personalLibraryReady=false;
  if(!currentUser||!db){personalLibraryReady=true;personalLibraryAvailable=true;renderAccountPersonalSummary();renderSmartRecommendations();return;}
  try{
    const [shelves,ratings]=await Promise.all([
      db.from("user_book_shelves").select("book_id,shelf_status,progress_page,total_pages,progress_percent,reader_cfi,updated_at").eq("user_id",currentUser.id),
      db.from("book_ratings").select("book_id,rating").eq("user_id",currentUser.id)
    ]);
    if(shelves.error)throw shelves.error;if(ratings.error)throw ratings.error;
    (shelves.data||[]).forEach(row=>userBookShelves.set(String(row.book_id),row));
    (ratings.data||[]).forEach(row=>userBookRatings.set(String(row.book_id),Number(row.rating)));
    personalLibraryAvailable=true;
  }catch(error){personalLibraryAvailable=false;userBookShelves.clear();userBookRatings.clear();console.warn("Personal library migration is not ready:",error);}
  personalLibraryReady=true;
  if(document.querySelector("#myShelfDialog")?.open)renderMyShelf();
  renderAccountPersonalSummary();
  renderSmartRecommendations();
}
async function loadBookRatingSummaries(){
  if(!db)return;
  const {data,error}=await db.from("book_rating_summary").select("book_id,average_rating,rating_count");
  if(error){console.warn("Public book rating summaries are unavailable:",error);return;}
  bookRatingSummaries=new Map((data||[]).map(row=>[String(row.book_id),{averageRating:Number(row.average_rating||0),ratingCount:Number(row.rating_count||0)}]));
}
function renderRatingStars(rating,interactive=false,bookId=""){
  const score=Math.max(0,Math.min(5,Number(rating)||0));
  return Array.from({length:5},(_,index)=>{
    const value=index+1,active=value<=score;
    if(!interactive)return `<span class="rating-star${active?" is-active":""}">★</span>`;
    return `<button class="rating-star rating-star-button${active?" is-active":""}" type="button" data-book-rating="${value}" data-id="${escapeHtml(bookId)}" aria-label="${value} ვარსკვლავი" ${personalLibraryAvailable?"":"disabled"}>${active?"★":"☆"}</button>`;
  }).join("");
}
async function loadBookRatingSummary(bookId){
  const key=String(bookId);
  const {data,error}=await db.from("book_rating_summary").select("average_rating,rating_count").eq("book_id",key).maybeSingle();
  if(error){console.warn("Book rating summary is unavailable:",error);const empty={averageRating:0,ratingCount:0};bookRatingSummaries.set(key,empty);return empty;}
  const summary={averageRating:Number(data?.average_rating||0),ratingCount:Number(data?.rating_count||0)};
  bookRatingSummaries.set(key,summary);return summary;
}

function renderUserListPicker(book) {
  if (!currentUser) return '<button type="button" class="personal-login-link" data-open-account>პირადი სიებისთვის შედი ანგარიშში</button>';
  const options = userReadingLists.map(item => '<option value="' + escapeHtml(item.id) + '">' + escapeHtml(item.title) + '</option>').join('');
  return '<div class="book-reading-list-picker"><label>ჩემი პირადი სიები<select id="bookReadingListSelect" data-reading-list-book="' + escapeHtml(book.id) + '"><option value="">აირჩიე სია</option>' + options + '</select></label><button class="secondary-btn" type="button" data-add-book-reading-list="' + escapeHtml(book.id) + '"' + (userReadingLists.length ? '' : ' disabled') + '>სიაში დამატება +</button><button class="secondary-btn" type="button" data-open-user-reading-lists>სიების მართვა</button></div>';
}
function renderBookPersonalControls(book){
  const key=String(book.id),summary=bookRatingSummaries.get(key)||{averageRating:0,ratingCount:0};
  const myRating=userBookRatings.get(key)||0,shelf=userBookShelves.get(key);
  const summaryText=summary.ratingCount?`${summary.averageRating.toFixed(1)} / 5 · ${summary.ratingCount} შეფასება`:"შეფასება ჯერ არ არის";
  const ratingControls=currentUser
    ?`<div class="rating-actions">${renderRatingStars(myRating,true,key)}</div><p class="personal-hint">${myRating?`შენი შეფასება: ${myRating} / 5 · ხელახლა არჩევით შეცვლი`:"აირჩიე ვარსკვლავები წიგნის შესაფასებლად."}</p>`
    :`<button type="button" class="personal-login-link" data-open-account>შეფასებისთვის შედი ანგარიშში</button>`;
  const shelfControl=currentUser
    ?`<div class="shelf-select-control">
      <select class="shelf-status-select" aria-label="წიგნის თაროს სტატუსი" data-book-shelf-select="${escapeHtml(key)}" ${personalLibraryAvailable?"":"disabled"}>
        <option value="" ${!shelf?"selected":""}>თაროზე დამატება</option>
        <option value="want_to_read" ${shelf?.shelf_status==="want_to_read"?"selected":""}>წასაკითხი</option>
        <option value="reading" ${shelf?.shelf_status==="reading"?"selected":""}>ვკითხულობ</option>
        <option value="read" ${shelf?.shelf_status==="read"?"selected":""}>წაკითხული</option>
      </select>
    </div>`
    :`<button type="button" class="personal-login-link" data-open-account>შესვლის შემდეგ დაამატებ შენს თაროზე</button>`;
  const notice=personalLibraryAvailable?"":`<p class="personal-feature-notice">პირადი თაროებისა და შეფასებების ჩასართავად გაუშვი Supabase-ის მიგრაცია.</p>`;
  return `<section class="book-personal-tools">
    <div class="book-personal-heading"><div><div class="book-personal-title">მკითხველების შეფასება</div>
      <div class="rating-summary"><span class="rating-stars-static">${renderRatingStars(summary.averageRating)}</span><span>${escapeHtml(summaryText)}</span></div>
    </div><div class="rating-your-control">${ratingControls}</div></div>
    ${shelfControl}${notice}
  </section>`;
}
async function saveBookRating(bookId,rating){
  if(!currentUser){openAccountDialog();return;}
  const value=Number(rating);if(!personalLibraryAvailable||!Number.isInteger(value)||value<1||value>5)return;
  const {data,error}=await db.from("book_ratings").upsert({user_id:currentUser.id,book_id:String(bookId),rating:value,updated_at:new Date().toISOString()},{onConflict:"user_id,book_id"}).select("book_id,rating").single();
  if(error){alert("შეფასება ვერ შეინახა: "+error.message);return;}
  userBookRatings.set(String(bookId),Number(data.rating));renderAccountPersonalSummary();await loadBookRatingSummary(bookId);
  const section=document.querySelector(".book-personal-tools"),book=books.find(item=>String(item.id)===String(bookId));
  if(section&&book)section.outerHTML=renderBookPersonalControls(book);render();
}

async function loadUserReadingLists() {
  const requestedUserId = currentUser?.id || null;
  userReadingListsReady = false;
  userReadingLists = [];
  userReadingListItems = [];
  renderUserReadingLists();
  if (!db || !requestedUserId) {
    userReadingListsReady = true;
    renderUserReadingLists();
    return;
  }
  try {
    const result = await db.from("user_reading_lists")
      .select("id,title,description,created_at,updated_at")
      .eq("user_id", requestedUserId).order("created_at", {ascending:false});
    if (result.error) throw result.error;
    if (currentUser?.id !== requestedUserId) return;
    const nextLists = result.data || [];
    let nextItems = [];
    const ids = nextLists.map(row => row.id);
    if (ids.length) {
      const items = await db.from("user_reading_list_items")
        .select("id,list_id,book_id,position,created_at")
        .in("list_id", ids).order("position", {ascending:true});
      if (items.error) throw items.error;
      if (currentUser?.id !== requestedUserId) return;
      nextItems = items.data || [];
    }
    if (currentUser?.id !== requestedUserId) return;
    userReadingLists = nextLists;
    userReadingListItems = nextItems;
    userReadingListsReady = true;
    renderUserReadingLists();
  } catch (error) {
    if (currentUser?.id !== requestedUserId) return;
    console.warn("Personal reading lists could not be loaded:", error);
    const host = document.querySelector("#userReadingListsContent");
    if (host) host.innerHTML = '<p class="personal-feature-notice">პირადი სიების ჩატვირთვა ვერ მოხერხდა. განაახლე გვერდი და სცადე თავიდან.</p>';
  }
}
function renderUserReadingLists() {
  const host = document.querySelector("#userReadingListsContent");
  if (!host) return;
  if (!currentUser) { host.innerHTML = '<p class="muted">პირადი სიების სანახავად შედი ანგარიშში.</p>'; return; }
  if (!userReadingLists.length) { host.innerHTML = '<p class="shelf-empty">პირადი სია ჯერ არ შეგიქმნია.</p>'; return; }
  host.innerHTML = userReadingLists.map(item => {
    const entries = userReadingListItems.filter(row => String(row.list_id) === String(item.id));
    const content = entries.map(entry => {
      const book = books.find(row => String(row.id) === String(entry.book_id));
      if (!book) return "";
      return '<div class="user-reading-list-book"><button type="button" data-open-shelf-book="' + escapeHtml(book.id) + '">' + escapeHtml(book.title) + ' · ' + escapeHtml(book.author) + '</button><button class="shelf-remove" type="button" data-remove-reading-list-item="' + escapeHtml(entry.id) + '">წაშლა</button></div>';
    }).join("");
    return '<article class="user-reading-list-card"><div class="user-reading-list-card-heading"><div><b>' + escapeHtml(item.title) + '</b><small>' + escapeHtml(item.description || "პირადი წიგნების სია") + ' · ' + entries.length + ' წიგნი</small></div><button class="shelf-remove" type="button" data-delete-reading-list="' + escapeHtml(item.id) + '">სიის წაშლა</button></div>' + (content || '<p class="muted">სიაში წიგნები ჯერ არ არის.</p>') + '</article>';
  }).join("");
}
async function createUserReadingList(event) {
  event.preventDefault();
  if (!currentUser || !db) { openAccountDialog(); return; }
  const title = String(document.querySelector("#userReadingListTitle")?.value || "").trim();
  const description = String(document.querySelector("#userReadingListDescription")?.value || "").trim();
  const notice = document.querySelector("#userReadingListsNotice");
  if (!title || title.length > 80) { setNotice(notice, "მიუთითე სიის სახელი (მაქსიმუმ 80 სიმბოლო).", true); return; }
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const inserted = await db.from("user_reading_lists").insert({user_id:currentUser.id,title,description}).select("id").single();
    if (inserted.error) throw inserted.error;
    event.currentTarget.reset();
    await loadUserReadingLists();
    setNotice(notice, "პირადი სია შეიქმნა.");
  } catch (error) {
    setNotice(notice, "სიის შექმნა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
  } finally { button.disabled = false; }
}
async function addBookToUserReadingList(bookId) {
  if (!currentUser || !db) { openAccountDialog(); return; }
  const listId = String(document.querySelector("#bookReadingListSelect")?.value || "");
  if (!listId) { setNotice(document.querySelector("#accountNotice"), "ჯერ აირჩიე პირადი სია.", true); return; }
  if (!userReadingLists.some(row => String(row.id) === listId)) return;
  if (userReadingListItems.some(row => String(row.list_id) === listId && String(row.book_id) === String(bookId))) {
    setNotice(document.querySelector("#accountNotice"), "ეს წიგნი უკვე დამატებულია არჩეულ სიაში.");
    return;
  }
  const result = await db.from("user_reading_list_items").insert({
    list_id:listId,book_id:String(bookId),
    position:userReadingListItems.filter(row => String(row.list_id) === listId).length
  });
  if (result.error) { setNotice(document.querySelector("#accountNotice"), "წიგნის სიაში დამატება ვერ მოხერხდა: " + result.error.message, true); return; }
  await loadUserReadingLists();
  const book = books.find(row => String(row.id) === String(bookId));
  setNotice(document.querySelector("#accountNotice"), (book?.title || "წიგნი") + " დაემატა პირად სიას.");
}
async function deleteUserReadingList(listId) {
  if (!currentUser || !db || !confirm("წავშალოთ ეს პირადი სია და მასში არსებული წიგნების ბმულები?")) return;
  const result = await db.from("user_reading_lists").delete().eq("id",listId).eq("user_id",currentUser.id);
  if (result.error) { setNotice(document.querySelector("#userReadingListsNotice"), "სიის წაშლა ვერ მოხერხდა: " + result.error.message, true); return; }
  await loadUserReadingLists();
}
async function removeBookFromUserReadingList(itemId) {
  if (!currentUser || !db) return;
  const result = await db.from("user_reading_list_items").delete().eq("id",itemId);
  if (result.error) { setNotice(document.querySelector("#userReadingListsNotice"), "წიგნის წაშლა სიიდან ვერ მოხერხდა: " + result.error.message, true); return; }
  await loadUserReadingLists();
}
function getReaderAnnotationLocation() {
  const reader = activeReader;
  if (!reader) return null;

  let readerCfi = null;
  if (reader.type === "epub") {
    // Read the visible location from epub.js at the instant the annotation is
    // created. The last relocated event can lag behind a fast page turn.
    try {
      const liveLocation = reader.rendition?.currentLocation?.();
      if (liveLocation?.start?.cfi) {
        syncEpubReaderLocation(reader, liveLocation);
      }
    } catch (error) {
      console.warn("Could not read the current EPUB location:", error);
    }
    readerCfi = reader.readerCfi || reader.lastRelocatedCfi || null;
  }

  return {
    page_number:Math.max(1,Math.floor(Number(reader.page || 1))),
    reader_cfi:readerCfi
  };
}
function renderReaderAnnotationsList() {
  const host = document.querySelector("#readerAnnotationsList");
  if (!host) return;
  if (!currentUser) { host.innerHTML = '<p class="muted">სანიშნეებისა და ჩანაწერების სანახავად შედი ანგარიშში.</p>'; return; }
  if (!readerAnnotations.length) { host.innerHTML = '<p class="shelf-empty">ამ წიგნში ჯერ შენახული ჩანაწერი არ გაქვს.</p>'; return; }
  const labels = {bookmark:"სანიშნე",quote:"ციტატა",note:"ჩანაწერი"};
  host.innerHTML = readerAnnotations.map(row => {
    const body = [row.quote_text ? "„" + escapeHtml(row.quote_text) + "“" : "",
      row.note_text ? escapeHtml(row.note_text) : ""].filter(Boolean).join("<br>");
    const annotationId = escapeHtml(row.id);
    return '<article class="reader-annotation-card" data-reader-annotation-card="' + annotationId + '">' +
      '<div class="reader-annotation-card-heading"><b>' + (labels[row.annotation_type] || "ჩანაწერი") + '</b><small>გვერდი ' + escapeHtml(row.page_number || 1) + '</small></div>' +
      (body ? '<p class="reader-annotation-body">' + body + '</p>' : '<p class="reader-annotation-body muted">სანიშნე შენახულია.</p>') +
      '<div class="reader-annotation-actions">' +
        '<button class="secondary-btn" type="button" data-jump-reader-annotation="' + annotationId + '">ადგილზე გადასვლა ↗</button>' +
        '<button class="reader-annotation-delete" type="button" data-delete-reader-annotation="' + annotationId + '" aria-label="შენახული ჩანაწერის წაშლა" title="ჩანაწერის წაშლა">წაშლა</button>' +
      '</div></article>';
  }).join("");
}
async function loadReaderAnnotations(bookId) {
  const requestedUserId = currentUser?.id || null;
  const requestedBookId = String(bookId || "");
  readerAnnotations = [];
  renderReaderAnnotationsList();
  if (!requestedUserId || !db || !requestedBookId) { renderReaderAnnotationsList(); return; }
  const result = await db.from("user_book_annotations")
    .select("id,annotation_type,page_number,reader_cfi,quote_text,note_text,created_at,updated_at")
    .eq("user_id",requestedUserId).eq("book_id",requestedBookId)
    .order("created_at",{ascending:false});
  if (result.error) { console.warn("Reader annotations could not be loaded:",result.error); return; }
  if (currentUser?.id !== requestedUserId || String(activeReader?.bookId || "") !== requestedBookId) return;
  readerAnnotations = result.data || [];
  renderReaderAnnotationsList();
}
async function saveReaderAnnotationRecord(type, quoteText, noteText) {
  if (!currentUser || !db || !activeReader?.bookId) { openAccountDialog(); return false; }
  const reader = activeReader;

  // If a page turn is still settling, wait for its final CFI before saving.
  if (reader.type === "epub" && reader.pendingLocationPromise) {
    try {
      const settledLocation = await reader.pendingLocationPromise;
      if (activeReader !== reader) return false;
      if (settledLocation?.start?.cfi) syncEpubReaderLocation(reader, settledLocation);
    } catch (error) {
      console.warn("Could not wait for the EPUB page turn before saving:", error);
    }
  }

  const location = getReaderAnnotationLocation();
  if (!location) return false;
  if (reader.type === "epub" && !location.reader_cfi) {
    showReaderToast("მიმდინარე EPUB გვერდის მდებარეობა ვერ განისაზღვრა. სცადე ხელახლა.", true);
    return false;
  }
  if ((type === "quote" && !String(quoteText || "").trim()) || (type === "note" && !String(noteText || "").trim())) {
    setNotice(document.querySelector("#readerAnnotationNotice"), "შეავსე ჩანაწერის ტექსტი.", true);
    return false;
  }
  const payload = {user_id:currentUser.id,book_id:reader.bookId,annotation_type:type,
    page_number:location.page_number,reader_cfi:location.reader_cfi,
    quote_text:String(quoteText || "").trim() || null,note_text:String(noteText || "").trim() || null,
    updated_at:new Date().toISOString()};
  try {
    if (type === "bookmark") {
      let query = db.from("user_book_annotations").select("id")
        .eq("user_id",currentUser.id).eq("book_id",activeReader.bookId)
        .eq("annotation_type","bookmark").eq("page_number",location.page_number);
      query = location.reader_cfi ? query.eq("reader_cfi",location.reader_cfi) : query.is("reader_cfi",null);
      const existing = await query.maybeSingle();
      if (existing.error) throw existing.error;
      const result = existing.data?.id
        ? await db.from("user_book_annotations").update(payload).eq("id",existing.data.id).eq("user_id",currentUser.id)
        : await db.from("user_book_annotations").insert(payload);
      if (result.error) throw result.error;
    } else {
      const result = await db.from("user_book_annotations").insert(payload);
      if (result.error) throw result.error;
    }
    await loadReaderAnnotations(activeReader.bookId);
    return true;
  } catch (error) {
    const message = "ჩანაწერის შენახვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა");
    if (type === "bookmark") showReaderToast(message, true);
    else setNotice(document.querySelector("#readerAnnotationNotice"), message, true);
    return false;
  }
}
function openReaderAnnotationDialog(type) {
  if (!currentUser) { openAccountDialog(); return; }
  if (!activeReader) return;
  if (type === "bookmark") {
    const button = document.querySelector('#readerPersonalTools [data-reader-annotation-type="bookmark"]');
    if (button) button.disabled = true;
    void saveReaderAnnotationRecord("bookmark","","").then(saved => {
      if (saved) {
        showReaderToast("სანიშნე შენახულია.");
        button?.classList.add("is-saved");
        window.setTimeout(() => button?.classList.remove("is-saved"), 2400);
      }
    }).finally(() => {
      if (button) button.disabled = false;
    });
    return;
  }
  const form = document.querySelector("#readerAnnotationForm");
  form.reset();
  document.querySelector("#readerAnnotationType").value = type;
  document.querySelector("#readerAnnotationHeading").textContent = type === "quote" ? "ციტატის შენახვა." : "ჩანაწერის დამატება.";
  document.querySelector("#readerAnnotationQuoteLabel").classList.toggle("hidden",type !== "quote");
  document.querySelector("#readerAnnotationNoteLabel").classList.toggle("hidden",type !== "note");
  const book = books.find(row => String(row.id) === String(activeReader.bookId));
  const location = getReaderAnnotationLocation();
  document.querySelector("#readerAnnotationLocation").textContent = "„" + (book?.title || "წიგნი") + "“ · გვერდი " + location.page_number;
  document.querySelector("#readerAnnotationNotice").classList.add("hidden");
  document.querySelector("#readerAnnotationDialog").showModal();
}
async function submitReaderAnnotation(event) {
  event.preventDefault();
  const type = document.querySelector("#readerAnnotationType").value;
  const quote = document.querySelector("#readerAnnotationQuote").value;
  const note = document.querySelector("#readerAnnotationNote").value;
  const button = document.querySelector("#readerAnnotationSave");
  button.disabled = true;
  const saved = await saveReaderAnnotationRecord(type,quote,note);
  button.disabled = false;
  if (saved) {
    document.querySelector("#readerAnnotationDialog").close();
    showReaderToast(type === "quote" ? "ციტატა შენახულია." : "ჩანაწერი შენახულია.");
  }
}
async function jumpToReaderAnnotation(annotationId) {
  const row = readerAnnotations.find(item => String(item.id) === String(annotationId));
  const reader = activeReader;
  if (!row || !reader) return;
  document.querySelector("#readerAnnotationsDialog").close();

  try {
    if (reader.type === "pdf") {
      const targetPage = Math.max(1, Math.min(
        Number(reader.totalPages || 1),
        Math.floor(Number(row.page_number || 1))
      ));
      await renderPdfPage(targetPage);
      if (activeReader !== reader) return;
      reader.page = targetPage;
      updateReaderControls();
      await saveReadingProgress(reader);
      showReaderToast("შენახულ გვერდზე დაბრუნდი.");
      return;
    }

    if (row.reader_cfi && reader.rendition) {
      const rendition = reader.rendition;
      reader.isNavigating = true;
      const settledLocationPromise = waitForStableEpubLocation(reader, rendition, 3200, 300);
      await rendition.display(row.reader_cfi);
      const settledLocation = await settledLocationPromise;
      if (activeReader !== reader) return;

      // Prefer epub.js's live current location once display() has completed;
      // fall back to the final relocated event only when needed.
      let restoredLocation = null;
      try { restoredLocation = rendition.currentLocation?.() || null; }
      catch (_) { /* Use the settled relocated event below. */ }
      if (!restoredLocation?.start?.cfi) restoredLocation = settledLocation;
      if (!restoredLocation?.start?.cfi) {
        throw new Error("შენახული EPUB მდებარეობის აღდგენა ვერ მოხერხდა. სცადე თავიდან.");
      }

      syncEpubReaderLocation(reader, restoredLocation);
      reader.page = Math.max(1, Math.floor(Number(row.page_number || reader.page || 1)));
      reader.pageInitialized = true;
      reader.isNavigating = false;
      applyReaderFontScale(reader);
      applyReaderTextContrast(reader);
      updateReaderControls();
      await saveReadingProgress(reader);
      showReaderToast("შენახულ გვერდზე დაბრუნდი.");
      return;
    }

    throw new Error("ამ სანიშნს ზუსტი EPUB მდებარეობა არ აქვს შენახული. ახალი სანიშნი შექმენი.");
  } catch (error) {
    console.error("Could not restore saved reader location:", error);
    showReaderToast(error.message || "შენახულ გვერდზე დაბრუნება ვერ მოხერხდა.", true);
  } finally {
    if (activeReader === reader) {
      reader.isNavigating = false;
      updateReaderControls();
    }
  }
}
async function deleteReaderAnnotation(annotationId, button = null) {
  const reader = activeReader;
  const annotation = readerAnnotations.find(row => String(row.id) === String(annotationId));
  if (!currentUser || !db || !reader?.bookId || !annotation) return;
  if (!window.confirm("წავშალოთ ეს შენახული ჩანაწერი? წაშლილი ჩანაწერის აღდგენა ვეღარ მოხდება.")) return;

  const originalLabel = button?.textContent || "წაშლა";
  if (button) {
    button.disabled = true;
    button.textContent = "იშლება...";
  }

  try {
    const result = await db.from("user_book_annotations").delete()
      .eq("id",String(annotationId))
      .eq("user_id",currentUser.id)
      .eq("book_id",String(reader.bookId))
      .select("id");
    if (result.error) throw result.error;
    if (!result.data?.some(row => String(row.id) === String(annotationId))) {
      throw new Error("ჩანაწერი ვერ მოიძებნა ან წაშლის უფლება არ გაქვს.");
    }
    await loadReaderAnnotations(reader.bookId);
    showReaderToast("ჩანაწერი წაიშალა.");
  } catch (error) {
    showReaderToast("ჩანაწერის წაშლა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
    if (button) {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }
}
async function saveFavoriteAuthorAlert(authorKey, enabled) {
  if (!currentUser || !db || !favoriteAuthors.has(authorKey)) return;
  const result = await db.from("favorite_authors").update({notify_new_books:Boolean(enabled)})
    .eq("user_id",currentUser.id).eq("author_key",authorKey);
  if (result.error) {
    setNotice(document.querySelector("#favoriteAuthorsNotice"),"შეტყობინების პარამეტრის შენახვა ვერ მოხერხდა: " + result.error.message,true);
    renderFavoriteAuthorsDialog();
    return;
  }
  const author = favoriteAuthors.get(authorKey);
  favoriteAuthors.set(authorKey,{...author,notify_new_books:Boolean(enabled)});
  setNotice(document.querySelector("#favoriteAuthorsNotice"), enabled ? "ავტორის სიახლეების შეტყობინება ჩართულია." : "ავტორის სიახლეების შეტყობინება გამორთულია.");
}
async function saveShelfStatus(bookId,status){
  if(!currentUser||!db){openAccountDialog();return;}
  if(!personalLibraryAvailable){alert("პირადი თაროს ჩასართავად ჯერ Supabase-ის მიგრაცია უნდა გაუშვა.");return;}
  const key=String(bookId);
  if(!status){
    const {error}=await db.from("user_book_shelves").delete().eq("user_id",currentUser.id).eq("book_id",key);
    if(error){alert("წიგნის თაროდან წაშლა ვერ მოხერხდა: "+error.message);return;}userBookShelves.delete(key);
  }else{
    const {data,error}=await db.from("user_book_shelves").upsert({user_id:currentUser.id,book_id:key,shelf_status:status,updated_at:new Date().toISOString()},{onConflict:"user_id,book_id"}).select("book_id,shelf_status,progress_page,total_pages,progress_percent,reader_cfi,updated_at").single();
    if(error){alert("წიგნი თაროზე ვერ დაემატა: "+error.message);return;}userBookShelves.set(key,data);
  }
  renderMyShelf();
  renderAccountPersonalSummary();
  document.querySelectorAll("[data-book-shelf-select]").forEach(selector=>{if(selector.dataset.bookShelfSelect===key)selector.value=status||"";});
}
async function ensureBookOnReadingShelf(bookId){
  const key=String(bookId),existing=userBookShelves.get(key);
  if(!existing)await saveShelfStatus(key,"reading");else if(existing.shelf_status==="want_to_read")await saveShelfStatus(key,"reading");
}
function readerProgressStorageKey(bookId) {
  return "gegaebooks.reader.progress.v1:" + String(currentUser?.id || "guest") + ":" + String(bookId);
}
function loadLocalReaderProgress(bookId) {
  try {
    const saved = JSON.parse(localStorage.getItem(readerProgressStorageKey(bookId)) || "null");
    if (!saved || typeof saved !== "object") return null;
    const hasEpubPosition = typeof saved.readerCfi === "string" && saved.readerCfi.length > 0;
    const hasPdfPosition = Number.isFinite(Number(saved.progressPage)) && Number(saved.progressPage) >= 1;
    return hasEpubPosition || hasPdfPosition ? saved : null;
  } catch (_) {
    return null;
  }
}
function saveReadingProgress(reader){
  if(!reader?.bookId||reader.preview)return Promise.resolve();
  const key=String(reader.bookId),existing=userBookShelves.get(key);

  // EPUB position is refreshed only after the viewport settles. Reading the
  // manager during a page-turn/restore animation can return the previous page.
  const totalPages=reader.type==="pdf"?Number(reader.totalPages||0):null,page=Math.max(0,Number(reader.page||0));
  const percent=reader.type==="pdf"?(totalPages?Math.min(100,page/totalPages*100):0):Math.max(0,Math.min(100,Number(reader.progressPercent||0)));
  const updatedAt=new Date().toISOString();
  const liveCfi=reader.type==="epub"
    ? (reader.readerCfi||null)
    : null;

  // Do not replace a valid saved EPUB location with an empty/stale CFI.
  const hasPosition=reader.type==="pdf"?page>=1:Boolean(liveCfi);
  if(!hasPosition)return Promise.resolve();

  // Always save to this browser immediately, including guests and sessions
  // where the personal-library database feature is unavailable.
  try {
    localStorage.setItem(readerProgressStorageKey(key),JSON.stringify({
      readerType:reader.type,
      readerCfi:liveCfi,
      progressPage:page,
      progressPercent:Number(percent.toFixed(2)),
      updatedAt
    }));
  } catch(error) {
    console.warn("Local reading position could not be saved:",error);
  }

  // When signed in, mirror the same position to Supabase for cross-device resume.
  if(!currentUser||!db||!personalLibraryAvailable)return Promise.resolve();
  const databaseCfi=liveCfi||existing?.reader_cfi||null;
  const payload={user_id:currentUser.id,book_id:key,shelf_status:percent>=99.9?"read":(existing?.shelf_status||"reading"),progress_page:page,total_pages:totalPages,progress_percent:Number(percent.toFixed(2)),reader_cfi:databaseCfi,updated_at:updatedAt};
  reader.progressSaveQueue=(reader.progressSaveQueue||Promise.resolve()).catch(()=>{}).then(async()=>{
    const {data,error}=await db.from("user_book_shelves").upsert(payload,{onConflict:"user_id,book_id"}).select("book_id,shelf_status,progress_page,total_pages,progress_percent,reader_cfi,updated_at").single();
    if(error){console.warn("Could not save reading progress:",error);return;}
    userBookShelves.set(key,data);renderAccountPersonalSummary();if(document.querySelector("#myShelfDialog")?.open)renderMyShelf();
  });
  return reader.progressSaveQueue;
}
function renderMyShelf(){
  const list=document.querySelector("#myShelfContent"),tabs=document.querySelectorAll("[data-shelf-tab]");if(!list)return;
  renderUserReadingLists();
  tabs.forEach(tab=>tab.classList.toggle("active",tab.dataset.shelfTab===currentShelfFilter));
  if(!currentUser){list.innerHTML='<p class="muted">პირადი თაროს სანახავად შედი ანგარიშში.</p>';return;}
  if(!personalLibraryAvailable){list.innerHTML='<p class="personal-feature-notice">პირადი თარო, კითხვის გაგრძელება და შეფასებები გასააქტიურებლად Supabase-ში ერთხელ გაუშვი <b>20261203_add_personal_library_features.sql</b> მიგრაცია.</p>';return;}
  const all=Array.from(userBookShelves.values());
  const counts={want_to_read:all.filter(x=>x.shelf_status==="want_to_read").length,reading:all.filter(x=>x.shelf_status==="reading").length,read:all.filter(x=>x.shelf_status==="read").length};
  tabs.forEach(tab=>{const count=tab.querySelector("[data-shelf-count]");if(count)count.textContent=counts[tab.dataset.shelfTab]||0;});
  const entries=all.filter(x=>x.shelf_status===currentShelfFilter).sort((a,b)=>Date.parse(b.updated_at||"")-Date.parse(a.updated_at||""));
  if(!entries.length){list.innerHTML='<div class="shelf-empty">ამ განყოფილებაში წიგნები ჯერ არ გაქვს.<p>კატალოგიდან გახსენი წიგნი და დაამატე შენს თაროზე.</p></div>';return;}
  list.innerHTML=entries.map(entry=>{
    const book=books.find(item=>String(item.id)===String(entry.book_id));if(!book)return "";
    const progress=Math.max(0,Math.min(100,Number(entry.progress_percent||0)));
    const label=progress>0?(book.format==="PDF"&&entry.total_pages?`გვერდი ${entry.progress_page} / ${entry.total_pages}`:`წაკითხულია ${Math.round(progress)}%`):"კითხვის პროგრესი ჯერ არ არის";
    return `<article class="shelf-book-row">
      ${book.coverUrl?`<img class="shelf-book-cover" src="${escapeHtml(book.coverUrl)}" alt="">`:'<div class="shelf-book-cover shelf-book-cover-placeholder">✦</div>'}
      <div class="shelf-book-main"><b>${escapeHtml(book.title)}</b><small>${escapeHtml(book.author)}</small>
        <div class="shelf-progress-track"><span style="width:${progress}%"></span></div><small class="shelf-progress-label">${escapeHtml(label)}</small>
        <div class="shelf-book-actions"><button class="primary-btn" type="button" data-book-action="read" data-id="${escapeHtml(book.id)}">${progress>0?"კითხვის გაგრძელება":"წიგნის გახსნა"} ↗</button>
        <button class="secondary-btn" type="button" data-open-shelf-book="${escapeHtml(book.id)}">დეტალები</button></div>
      </div>
      <div class="shelf-book-side"><select aria-label="თაროს კატეგორია" data-shelf-status-change="${escapeHtml(book.id)}">
        <option value="want_to_read" ${entry.shelf_status==="want_to_read"?"selected":""}>წასაკითხი</option>
        <option value="reading" ${entry.shelf_status==="reading"?"selected":""}>ვკითხულობ</option>
        <option value="read" ${entry.shelf_status==="read"?"selected":""}>წაკითხული</option>
      </select><button class="shelf-remove" type="button" data-remove-shelf="${escapeHtml(book.id)}">თაროდან წაშლა</button></div>
    </article>`;
  }).join("");
}
async function openMyShelfDialog(status = "want_to_read"){
  if(!currentUser){openAccountDialog();return;}
  if(!["want_to_read","reading","read"].includes(status))status="want_to_read";
  if(!personalLibraryReady)await loadPersonalLibrary();
  if(!userReadingListsReady)await loadUserReadingLists();
  currentShelfFilter=status;renderMyShelf();document.querySelector("#myShelfDialog").showModal();
}

async function refreshCurrentUser(user) {
  // Every auth event gets a revision. If an older permission lookup finishes
  // after a newer sign-out/sign-in event, it must not restore stale UI state.
  const revision = ++authStateRevision;
  const nextUser = user || null;

  currentUser = nextUser;
  currentUserAccess = {onlineReadingEnabled:false, downloadEnabled:false};
  userAccessReady = !nextUser;
  if (adminInboxChannel) {
    void db?.removeChannel(adminInboxChannel);
    adminInboxChannel = null;
  }
  isAdmin = false;
  adminUser = null;

  if (nextUser) {
    let nextIsAdmin = false;
    let nextAccess = {onlineReadingEnabled:false, downloadEnabled:false};

    try {
      const allowed = await getAdminRecord(nextUser);
      if (revision !== authStateRevision) return;

      const {data, error} = await db.from("user_access")
        .select("online_reading_enabled, download_enabled")
        .eq("user_id", nextUser.id).maybeSingle();
      if (error) throw error;

      const blockState = await db.from("user_access")
        .select("is_blocked, blocked_until")
        .eq("user_id", nextUser.id).maybeSingle();
      const blockedNow = !blockState.error &&
        blockState.data?.is_blocked === true &&
        (!blockState.data?.blocked_until || Date.parse(blockState.data.blocked_until) > Date.now());
      if (blockedNow && !allowed) {
        await db.auth.signOut({scope:"local"}).catch(signOutError =>
          console.warn("Could not clear a blocked user's local session:", signOutError)
        );
        // The sign-out event may already have cleared the local account state.
        if (currentUser?.id === nextUser.id) await refreshCurrentUser(null);
        setNotice(document.querySelector("#accountNotice"), "ეს ანგარიში დროებით დაბლოკილია. წვდომის აღსადგენად დაუკავშირდი ადმინისტრატორს.", true);
        return;
      }

      nextIsAdmin = allowed;
      nextAccess = {
        onlineReadingEnabled: data?.online_reading_enabled === true,
        downloadEnabled: data?.download_enabled === true
      };
    } catch (error) {
      if (revision !== authStateRevision) return;
      console.error("Could not load account permissions:", error);
    }

    // Do not let an older auth lookup overwrite the current session's state.
    if (revision !== authStateRevision) return;

    isAdmin = nextIsAdmin;
    adminUser = nextIsAdmin ? nextUser : null;
    currentUserAccess = nextAccess;
    startUserDownloadRequestRealtime(nextUser);
    startUserNotificationsRealtime(nextUser);
    userAccessReady = true;

    try {
      localStorage.setItem("gegaebooks.account-ui.v1", JSON.stringify({
        userId: nextUser.id,
        email: nextUser.email || "",
        isAdmin,
        onlineReadingEnabled: currentUserAccess.onlineReadingEnabled,
        downloadEnabled: currentUserAccess.downloadEnabled
      }));
    } catch (_) {}

    renderAccountStateSafely();
    // On the public homepage, keep the admin inbox count and realtime listener
    // active as soon as the signed-in account is confirmed as an administrator.
    if (isAdmin && !isAdminPage) {
      void refreshAdminInboxBadge();
      startAdminInboxRealtime();
    }
    document.documentElement.classList.remove("account-cached-session", "account-cached-admin");
    applyMaintenanceMode();

    void syncUserActivity();
    void loadPersonalLibrary();
    void loadUserReadingLists();
    void loadFavoriteAuthors().catch(error => {
      console.warn("Could not load favorite authors:", error);
      if (revision !== authStateRevision) return;
      favoriteAuthorsAvailable = false;
      favoriteAuthorsReady = true;
      renderFavoriteAuthorFeed();
    });
    return;
  }

  startUserDownloadRequestRealtime(null);
  startUserNotificationsRealtime(null);
  try { localStorage.removeItem("gegaebooks.account-ui.v1"); } catch (_) {}
  userBookShelves = new Map();
  userBookRatings = new Map();
  userReadingLists = [];
  userReadingListItems = [];
  userReadingListsReady = true;
  readerAnnotations = [];
  renderUserReadingLists();
  renderReaderAnnotationsList();
  personalLibraryReady = true;
  personalLibraryAvailable = true;
  favoriteAuthors = new Map();
  favoriteAuthorsAvailable = true;
  favoriteAuthorsReady = true;
  renderFavoriteAuthorFeed();
  renderAccountStateSafely();
  document.documentElement.classList.remove("account-cached-session", "account-cached-admin");
  applyMaintenanceMode();
}

async function ensureCurrentUserContext() {
  if (!db) return;
  const {data, error} = await db.auth.getSession();
  if (error) throw error;

  const sessionUser = data?.session?.user || null;
  if (!sessionUser) {
    if (currentUser) await refreshCurrentUser(null);
    return;
  }

  // Opening a book must never rely on permissions that are still loading
  // or on a stale account left over from a previous auth state.
  if (currentUser?.id !== sessionUser.id || !userAccessReady) {
    await refreshCurrentUser(sessionUser);
  }
}

function renderAccountProfile() {
  const avatar = document.querySelector("#accountProfileAvatar");
  const profileStatus = document.querySelector("#accountProfileStatus");
  const displayName = document.querySelector("#accountProfileDisplayName");
  const form = document.querySelector("#accountProfileForm");
  if (!currentUser) {
    if (avatar) avatar.textContent = "მ";
    if (profileStatus) profileStatus.textContent = "მკითხველი";
    if (displayName) displayName.textContent = "";
    if (form) form.dataset.profileUserId = "";
    return;
  }

  const metadata = currentUser.user_metadata || {};
  const firstName = String(metadata.first_name || "").trim();
  const lastName = String(metadata.last_name || "").trim();
  const fullName = [firstName,lastName].filter(Boolean).join(" ");
  const avatarPath = String(metadata.avatar_path || "").trim();
  const avatarUrl = avatarPath && db
    ? db.storage.from("user-avatars").getPublicUrl(avatarPath).data.publicUrl
    : "";

  if (profileStatus) profileStatus.textContent = isAdmin ? "ადმინისტრატორი" : "მკითხველი";
  if (displayName) displayName.textContent = fullName;
  if (avatar) {
    avatar.innerHTML = avatarUrl
      ? '<img src="' + escapeHtml(avatarUrl) + '" alt="">'
      : '<span>' + escapeHtml((firstName || lastName || currentUser.email || "მ").charAt(0).toLocaleUpperCase("ka")) + '</span>';
  }

  if (form && form.dataset.profileUserId !== currentUser.id) {
    const firstNameInput = form.querySelector('[name="firstName"]');
    const lastNameInput = form.querySelector('[name="lastName"]');
    const passwordInput = form.querySelector('[name="newPassword"]');
    const avatarInput = form.querySelector('[name="avatar"]');
    const removeAvatarInput = form.querySelector('[name="removeAvatar"]');
    if (firstNameInput) firstNameInput.value = firstName;
    if (lastNameInput) lastNameInput.value = lastName;
    if (passwordInput) passwordInput.value = "";
    if (avatarInput) avatarInput.value = "";
    const preview = document.querySelector("#accountProfilePhotoPreview");
    if (preview) {
      preview.src = avatarUrl;
      preview.classList.toggle("hidden", !avatarUrl);
      delete preview.dataset.objectUrl;
    }
    form.querySelector(".account-profile-remove-avatar")?.classList.toggle("hidden", !avatarPath);
    if (removeAvatarInput) removeAvatarInput.checked = false;
    form.dataset.profileUserId = currentUser.id;
  }
}

function renderAccountReaderRank(readCount) {
  const panel = document.querySelector("#accountReaderRank");
  if (!panel) return;

  const ranks = [
    {name:"დამწყები მკითხველი",books:0,description:""},
    {name:"წიგნის მოყვარული",books:3,description:"წიგნები უკვე შენი ყოველდღიურობის ნაწილია."},
    {name:"აქტიური მკითხველი",books:10,description:"შენ უკვე ბევრ საინტერესო სამყაროში იმოგზაურე."},
    {name:"წიგნის მცოდნე",books:25,description:"შენი კითხვის გამოცდილება სულ უფრო იზრდება."},
    {name:"წიგნების ოსტატი",books:50,description:"შენ GegaEbooks-ის ერთ-ერთი ყველაზე აქტიური მკითხველი ხარ."}
  ];
  const rankIndex = ranks.reduce((matched, rank, index) => readCount >= rank.books ? index : matched, 0);
  const rank = ranks[rankIndex];
  const nextRank = ranks[rankIndex + 1];
  const progress = nextRank
    ? Math.max(0, Math.min(100, ((readCount - rank.books) / (nextRank.books - rank.books)) * 100))
    : 100;
  const remaining = nextRank ? Math.max(0, nextRank.books - readCount) : 0;

  panel.innerHTML = `
    <div class="account-reader-rank-card account-reader-rank-level-${rankIndex + 1}">
      <div class="account-reader-rank-header">
        <div class="account-reader-rank-emblem" aria-hidden="true">${String(rankIndex + 1).padStart(2,"0")}</div>
        <div class="account-reader-rank-copy">
          <span class="account-reader-rank-eyebrow">მკითხველის სტატუსი</span>
          <strong>${escapeHtml(rank.name)}</strong>
          ${rank.description ? `<p>${escapeHtml(rank.description)}</p>` : ""}
        </div>
      </div>
      <div class="account-reader-rank-progress" role="progressbar" aria-label="პროგრესი შემდეგ სტატუსამდე" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}">
        <span style="width:${progress.toFixed(1)}%"></span>
      </div>
      <div class="account-reader-rank-footer">
        <span>${readCount} წაკითხული წიგნი</span>
        <span>${nextRank ? `შემდეგ სტატუსამდე: ${remaining} წიგნი` : "უმაღლესი სტატუსი მიღწეულია"}</span>
      </div>
    </div>`;
  panel.classList.remove("hidden");
}

function renderAccountPersonalSummary() {
  renderDiscoveryHub();
  const stats = document.querySelector("#accountPersonalStats");
  const rankPanel = document.querySelector("#accountReaderRank");
  if (!stats) return;
  if (!currentUser) {
    stats.innerHTML = "";
    rankPanel?.classList.add("hidden");
    return;
  }
  if (!personalLibraryReady) {
    stats.innerHTML = '<p class="account-stats-loading">სტატისტიკა იტვირთება...</p>';
    if (rankPanel) {
      rankPanel.innerHTML = '<p class="account-stats-loading">მკითხველის სტატუსი იტვირთება...</p>';
      rankPanel.classList.remove("hidden");
    }
    return;
  }
  if (!personalLibraryAvailable) {
    stats.innerHTML = '<p class="account-stats-loading">კითხვის სტატისტიკა ამჟამად მიუწვდომელია.</p>';
    if (rankPanel) {
      rankPanel.innerHTML = '<p class="account-stats-loading">მკითხველის სტატუსის გამოსათვლელად კითხვის სტატისტიკაა საჭირო.</p>';
      rankPanel.classList.remove("hidden");
    }
    return;
  }

  const shelves = [...userBookShelves.values()];
  const wantToReadCount = shelves.filter(item => item.shelf_status === "want_to_read").length;
  const readingCount = shelves.filter(item => item.shelf_status === "reading").length;
  const readCount = shelves.filter(item => item.shelf_status === "read").length;
  stats.innerHTML = [
    ["reading",readingCount,"ვკითხულობ"],
    ["want_to_read",wantToReadCount,"წასაკითხი"],
    ["read",readCount,"წაკითხული"]
  ].map(([key,count,label]) => `
    <button class="account-stat account-stat-${key}" type="button" data-account-shelf="${key}" aria-label="${label} წიგნების ნახვა">
      <strong>${count}</strong><span>${label}</span>
    </button>`).join("");
  renderAccountReaderRank(readCount);
}

function saveAccountProfile(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const notice = document.querySelector("#accountNotice");
  if (!currentUser || !db) {
    setNotice(notice,"პროფილის შესაცვლელად ანგარიშში უნდა იყო შესული.",true);
    return;
  }

  const firstName = String(form.querySelector('[name="firstName"]')?.value || "").trim();
  const lastName = String(form.querySelector('[name="lastName"]')?.value || "").trim();
  const newPassword = String(form.querySelector('[name="newPassword"]')?.value || "");
  const photo = form.querySelector('[name="avatar"]')?.files?.[0] || null;
  const removeAvatar = form.querySelector('[name="removeAvatar"]')?.checked === true;
  const allowedTypes = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"};

  if (firstName.length > 80 || lastName.length > 80) {
    setNotice(notice,"სახელი და გვარი მაქსიმუმ 80 სიმბოლოს უნდა შეიცავდეს.",true);
    return;
  }
  if (newPassword && newPassword.length < 8) {
    setNotice(notice,"ახალი პაროლი მინიმუმ 8 სიმბოლოს უნდა შეიცავდეს.",true);
    return;
  }
  if (photo && !allowedTypes[photo.type]) {
    setNotice(notice,"აირჩიე JPG, PNG, WEBP ან AVIF ფორმატის ფოტო.",true);
    return;
  }
  if (photo && photo.size > 4 * 1024 * 1024) {
    setNotice(notice,"პროფილის ფოტო 4 MB-ზე დიდი არ უნდა იყოს.",true);
    return;
  }

  const metadata = {...(currentUser.user_metadata || {})};
  const oldAvatarPath = String(metadata.avatar_path || "").trim();
  let avatarPath = removeAvatar ? "" : oldAvatarPath;
  let uploadedPath = "";
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "ინახება...";
  setNotice(notice,"პროფილის მონაცემები ინახება...");

  void (async () => {
    try {
      if (photo) {
        const extension = allowedTypes[photo.type];
        const randomId = window.crypto?.randomUUID ? window.crypto.randomUUID() : Date.now() + "-" + Math.random().toString(16).slice(2);
        uploadedPath = currentUser.id + "/" + randomId + "." + extension;
        const upload = await db.storage.from("user-avatars").upload(uploadedPath,photo,{
          contentType:photo.type,cacheControl:"3600",upsert:false
        });
        if (upload.error) {
          const message = String(upload.error.message || "");
          if (/bucket|not found|object/i.test(message)) {
            throw new Error("პროფილის ფოტოს ასატვირთად Supabase SQL Editor-ში გაუშვი 20261207_add_user_profile_avatars.sql მიგრაცია.");
          }
          throw upload.error;
        }
        avatarPath = uploadedPath;
      }

      const nextMetadata = {
        ...metadata,
        first_name:firstName,
        last_name:lastName,
        full_name:[firstName,lastName].filter(Boolean).join(" "),
        avatar_path:avatarPath || null
      };
      const payload = {data:nextMetadata};
      if (newPassword) payload.password = newPassword;
      const {data,error} = await db.auth.updateUser(payload);
      if (error) throw error;
      if (!data?.user) throw new Error("პროფილის შენახვის შედეგი ვერ მივიღე.");

      await refreshCurrentUser(data.user);
      if (oldAvatarPath && oldAvatarPath !== avatarPath) {
        const removed = await db.storage.from("user-avatars").remove([oldAvatarPath]);
        if (removed.error) console.warn("Old user avatar could not be removed:",removed.error);
      }
      form.classList.add("hidden");
      const passwordInput = form.querySelector('[name="newPassword"]');
      const avatarInput = form.querySelector('[name="avatar"]');
      if (passwordInput) passwordInput.value = "";
      if (avatarInput) avatarInput.value = "";
      setNotice(notice,"პროფილის მონაცემები წარმატებით შეინახა.");
    } catch (error) {
      if (uploadedPath) {
        const rollback = await db.storage.from("user-avatars").remove([uploadedPath]);
        if (rollback.error) console.warn("Uploaded profile photo rollback failed:",rollback.error);
      }
      console.error("Account profile update failed:",error);
      setNotice(notice,error.message || "პროფილის შენახვა ვერ მოხერხდა.",true);
    } finally {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  })();
}

function renderAccountState() {
  const loggedOut = document.querySelector("#accountLoggedOut");
  const loggedIn = document.querySelector("#accountLoggedIn");
  if (!loggedOut || !loggedIn) return;

  // Replace the initial account placeholder only after the first auth state is known.
  document.querySelector("#accountInitialLoading")?.classList.add("hidden");

  const logoutButton = document.querySelector("#userLogoutSidebar");
  if (logoutButton) logoutButton.classList.toggle("hidden", !currentUser);
  const adminButton = document.querySelector("#adminOpen");
  if (adminButton) adminButton.classList.toggle("hidden", !isAdmin);
  const physicalBooksButton = document.querySelector("#physicalBooksQuickOpen");
  if (physicalBooksButton) physicalBooksButton.classList.toggle("hidden", !isAdmin);
  const shelfButton=document.querySelector("#myShelfOpen");
  if(shelfButton)shelfButton.classList.toggle("hidden",!currentUser);
  const favoriteButton=document.querySelector("#favoriteAuthorsOpen");
  if(favoriteButton)favoriteButton.classList.toggle("hidden",!currentUser);
  loggedOut.classList.toggle("hidden", Boolean(currentUser));
  loggedIn.classList.toggle("hidden", !currentUser);

  if (currentUser) {
    const summary = document.querySelector("#userAccessSummary");
    if (!userAccessReady) {
      summary.textContent = isAdmin ? "ადმინისტრატორის ანგარიში · უფლებები იტვირთება..." : "უფლებები იტვირთება...";
    } else {
      const onlineReadingStatus = currentUserAccess.onlineReadingEnabled;
      const downloadStatus = currentUserAccess.downloadEnabled;
      const statusMarkup = (enabled) => `
        <strong class="account-permission-status ${enabled ? "is-enabled" : "is-disabled"}">
          ${enabled ? "ჩართულია" : "გამორთულია"}
        </strong>`;

      summary.innerHTML = `
        ${isAdmin ? '<div class="account-permission-role">ადმინისტრატორი</div>' : '<div class="account-permission-role">მკითხველი</div>'}
        <div class="account-permission-row">
          <span>ონლაინ კითხვა:</span>
          ${statusMarkup(onlineReadingStatus)}
        </div>
        <div class="account-permission-row">
          <span>ჩამოტვირთვა:</span>
          ${statusMarkup(downloadStatus)}
        </div>`;
    }
  }
  renderAccountProfile();
  renderAccountPersonalSummary();
}

function renderAccountStateSafely() {
  try {
    renderAccountState();
  } catch (error) {
    console.error("Account panel rendering failed; keeping the library available:", error);
  }
}

function openAccountDialog() {
  renderAccountState();
  const notice = document.querySelector("#accountNotice");
  notice?.classList.add("hidden");
  const panel = document.querySelector("#accountSidebar");
  panel?.scrollIntoView({behavior:"smooth", block:"center"});
  if (!currentUser) document.querySelector("#userEmail")?.focus({preventScroll:true});
}

async function submitUserLogin(event) {
  event.preventDefault();
  if (!configured) return setNotice(document.querySelector("#accountNotice"), "Supabase ჯერ კონფიგურირებული არ არის.", true);
  const notice = document.querySelector("#accountNotice");
  notice?.classList.add("hidden");
  const email = document.querySelector("#userEmail").value.trim();
  const password = document.querySelector("#userPassword").value;
  const submit = event.currentTarget.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {data, error} = await db.auth.signInWithPassword({email, password});
    if (error) throw error;
    await refreshCurrentUser(data.user);
    document.querySelector("#userPassword").value = "";
  } catch (error) {
    setNotice(notice, error.message || "შესვლა ვერ მოხერხდა.", true);
  } finally {
    submit.disabled = false;
  }
}

async function submitUserGoogleLogin() {
  const button = document.querySelector("#userGoogleLoginButton");
  const notice = document.querySelector("#accountNotice");
  if (!configured || !db) {
    setNotice(notice, "Google-ით შესვლა ამჟამად მიუწვდომელია.", true);
    return;
  }
  if (!button || button.disabled) return;

  const originalContent = button.innerHTML;
  button.disabled = true;
  button.innerHTML = '<span class="google-auth-icon" aria-hidden="true">G</span><span>Google-ზე გადასვლა...</span>';
  notice?.classList.add("hidden");

  try {
    const {error} = await db.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + "/",
        queryParams: {prompt: "select_account"}
      }
    });
    if (error) throw error;
  } catch (error) {
    setNotice(notice, error?.message || "Google-ით შესვლა ვერ მოხერხდა. სცადე თავიდან.", true);
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.innerHTML = originalContent;
    }
  }
}

function openUserRegistrationDialog() {
  if (!registrationEnabled) {
    setNotice(document.querySelector("#accountNotice"), "ახალი მომხმარებლების რეგისტრაცია დროებით შეჩერებულია.", true);
    return;
  }
  const email = document.querySelector("#userEmail")?.value.trim() || "";
  const registrationUrl = new URL("/register.html", window.location.origin);
  if (email) registrationUrl.searchParams.set("email", email);
  window.location.assign(registrationUrl.toString());
}

async function logoutUser() {
  const button = document.querySelector("#userLogoutSidebar");
  const notice = document.querySelector("#accountNotice");
  if (!db) {
    return setNotice(notice, "ანგარიშიდან გასვლა ამჟამად მიუწვდომელია.", true);
  }

  const previousUser = currentUser;
  if (button) {
    button.disabled = true;
    button.textContent = "გამოსვლა...";
  }
  notice?.classList.add("hidden");

  try {
    // Switch the interface to guest mode immediately, without waiting for
    // the network request or a catalog reload.
    await refreshCurrentUser(null);

    const {error} = await db.auth.signOut({scope:"local"});
    if (error) throw error;

    // Re-apply the signed-out state in case an auth event raced with the click.
    await refreshCurrentUser(null);
    if (isAdminPage) {
      window.location.replace("/");
      return;
    }

  } catch (error) {
    console.error("Could not sign out:", error);
    try {
      const {data} = await db.auth.getSession();
      await refreshCurrentUser(data?.session?.user || previousUser || null);
    } catch (restoreError) {
      console.error("Could not restore account state after sign-out error:", restoreError);
      await refreshCurrentUser(previousUser || null);
    }
    setNotice(notice, error?.message || "ანგარიშიდან გასვლა ვერ მოხერხდა. სცადე თავიდან.", true);
  } finally {
    if (button?.isConnected) {
      button.disabled = false;
      button.textContent = "გასვლა";
    }
  }
}

async function loadAdminUsers() {
  const list = document.querySelector("#adminUserList");
  const notice = document.querySelector("#adminUsersNotice");
  if (!isAdmin || !db) return;
  list.innerHTML = '<div class="empty">მომხმარებლები იტვირთება...</div>';
  notice.classList.add("hidden");
  try {
    // Refresh the Supabase session before calling the protected Edge Function.
    const {data: refreshed, error: refreshError} = await db.auth.refreshSession();
    if (refreshError) {
      throw new Error("ადმინისტრატორის სესია ვერ განახლდა. გამოდი ანგარიშიდან და თავიდან შედი. დეტალი: " + refreshError.message);
    }
    const accessToken = refreshed?.session?.access_token;
    if (!accessToken) {
      throw new Error("აქტიური სესია ვერ მოიძებნა. გამოდი ადმინისტრატორის ანგარიშიდან და თავიდან შედი.");
    }

    const {data, error} = await db.functions.invoke("manage-users", {
      body:{action:"list"},
      headers:{Authorization:"Bearer " + accessToken}
    });
    if (error) {
      let detail = error.message || "Edge Function request failed";
      try {
        const response = error.context;
        const body = response?.clone ? await response.clone().json() : await response?.json?.();
        if (body?.error) detail = body.error;
      } catch (_) {
        // Keep the original function error if the response has no readable JSON body.
      }
      throw new Error(detail);
    }
    if (data?.error) throw new Error(data.error);
    if (!Array.isArray(data?.users)) {
      throw new Error("manage-users ფუნქციამ მომხმარებლების სია არ დააბრუნა.");
    }
    adminUsers = data.users;
    renderAdminUsers();
  } catch (error) {
    console.error("Could not load registered users:", error);
    list.innerHTML = "";
    const detail = String(error?.message || "უცნობი შეცდომა");
    setNotice(notice, "მომხმარებლების ჩატვირთვა ვერ მოხერხდა: " + detail, true);
  }
}

function renderAdminUsers() {
  const list = document.querySelector("#adminUserList");
  const query=String(document.querySelector("#adminUserSearch")?.value||"").trim().toLocaleLowerCase("ka");
  const sort=document.querySelector("#adminUserSort")?.value||"newest";
  const filtered=adminUsers.filter(user=>!query||String(user.email||"").toLocaleLowerCase("ka").includes(query));
  filtered.sort((a,b)=>{
    const delta=(Date.parse(a.created_at)||0)-(Date.parse(b.created_at)||0);
    return sort==="oldest"?delta:-delta;
  });
  const totalPages=Math.ceil(filtered.length/ADMIN_USERS_PAGE_SIZE);
  adminUserCurrentPage=Math.max(1,Math.min(adminUserCurrentPage,Math.max(1,totalPages)));
  const visible=filtered.slice((adminUserCurrentPage-1)*ADMIN_USERS_PAGE_SIZE,adminUserCurrentPage*ADMIN_USERS_PAGE_SIZE);
  if (!list) return;
  if (!visible.length) {
    list.innerHTML = '<div class="empty">'+(query?'ამ ძიებით მომხმარებელი ვერ მოიძებნა.':'რეგისტრირებული მომხმარებლები ჯერ არ არიან.')+'</div>';
  } else {
    list.innerHTML = visible.map(user => {
      const created = user.created_at ? new Date(user.created_at).toLocaleDateString("ka-GE") : "—";
      const confirmed = user.email_confirmed_at ? "ელფოსტა დადასტურებულია" : "ელფოსტა დასადასტურებელია";
      const readChecked = user.online_reading_enabled ? " checked" : "";
      const downloadChecked = user.download_enabled ? " checked" : "";
      const disabled = "";
      const isBlocked = !user.is_admin && user.is_blocked === true &&
        (!user.blocked_until || Date.parse(user.blocked_until) > Date.now());
      const blockedUntil = isBlocked && user.blocked_until ? new Date(user.blocked_until).toLocaleString("ka-GE") : "";
      const blockLabel = isBlocked ? '<span class="admin-user-block-status">დაბლოკილია' + (blockedUntil ? ' · ' + escapeHtml(blockedUntil) + '-მდე' : '') + '</span>' : "";
      const adminLabel = user.is_admin ? '<span class="admin-user-role">ადმინისტრატორი · დაცული ანგარიში</span>' : "";
      const deleteButton = user.is_admin ? "" : '<button type="button" class="admin-user-delete" data-delete-user="' + escapeHtml(user.id) + '">მომხმარებლის წაშლა</button>';
      const blockControls = user.is_admin ? "" : isBlocked
        ? '<button type="button" class="admin-user-block is-blocked" data-toggle-user-block="' + escapeHtml(user.id) + '">ბლოკის მოხსნა</button>'
        : '<select class="admin-user-block-duration" data-block-duration aria-label="დაბლოკვის ხანგრძლივობა"><option value="24h">24 საათი</option><option value="7d">7 დღე</option><option value="30d">30 დღე</option></select><button type="button" class="admin-user-block" data-toggle-user-block="' + escapeHtml(user.id) + '">დროებით დაბლოკვა</button>';
      return '<article class="admin-user-row" data-user-id="' + escapeHtml(user.id) + '">' +
        '<div class="admin-user-heading"><b>' + escapeHtml(user.email || "ელფოსტა უცნობია") + '</b><small>' + created + ' · ' + confirmed + '</small>' + adminLabel + blockLabel + '</div>' +
        '<div class="admin-user-permissions">' +
          '<label class="admin-user-permission">ონლაინ კითხვა<span class="switch"><input type="checkbox" data-user-permission="onlineReadingEnabled"' + readChecked + disabled + ' aria-label="ონლაინ კითხვის უფლება"><span class="switch-slider"></span></span></label>' +
          '<label class="admin-user-permission">' + (user.is_admin ? "ყველა წიგნის ჩამოტვირთვა" : "ჩამოტვირთვა") + '<span class="switch"><input type="checkbox" data-user-permission="downloadEnabled"' + downloadChecked + disabled + ' aria-label="ჩამოტვირთვის უფლება"><span class="switch-slider"></span></span></label>' +
        '</div><div class="admin-user-management">' + blockControls + deleteButton + '</div><div class="admin-user-row-status muted" aria-live="polite"></div></article>';
    }).join("");
  }
  const nav=document.querySelector("#adminUserPagination");
  if(nav){
    if(totalPages<=1){nav.innerHTML="";nav.classList.add("hidden");}
    else{
      nav.classList.remove("hidden");
      nav.innerHTML=Array.from({length:totalPages},(_,i)=>i+1).map(page=>
        '<button type="button" class="catalog-page-button '+(page===adminUserCurrentPage?'active':'')+'" data-admin-user-page="'+page+'">'+page+'</button>'
      ).join("");
    }
  }
  const size=document.querySelector("#adminUserPageSize");if(size)size.value=String(ADMIN_USERS_PAGE_SIZE);
  const refreshStatus=document.querySelector("#adminUsersNotice");
  if(refreshStatus&&!refreshStatus.classList.contains("hidden"))return;
  const toolbar=document.querySelector(".admin-users-toolbar .muted");
  if(toolbar)toolbar.textContent="მომხმარებელი: "+formatAnalyticsNumber(filtered.length)+" · ნაჩვენებია "+formatAnalyticsNumber(visible.length);
}
async function toggleRegisteredUserBlock(event) {
  const button = event.target.closest("[data-toggle-user-block]");
  if (!button || !isAdmin) return;
  const userId = button.dataset.toggleUserBlock;
  const user = adminUsers.find(item => item.id === userId);
  if (!user || user.is_admin) return;

  const currentlyBlocked = user.is_blocked === true &&
    (!user.blocked_until || Date.parse(user.blocked_until) > Date.now());
  const row = button.closest("[data-user-id]");
  const duration = row?.querySelector("[data-block-duration]")?.value || "24h";
  const durationLabel = ({ "24h":"24 საათით", "7d":"7 დღით", "30d":"30 დღით" })[duration] || "დროებით";
  if (!currentlyBlocked && !confirm(
    user.email + "-ის დროებით დაბლოკვა " + durationLabel + "?"
  )) return;

  button.disabled = true;
  button.textContent = currentlyBlocked ? "იხსნება..." : "იბლოკება...";
  const status = row?.querySelector(".admin-user-row-status");
  if (status) status.textContent = "მიმდინარეობს...";
  try {
    const {data,error} = await db.functions.invoke("manage-users", {
      body:{
        action:currentlyBlocked ? "unblock" : "block",
        userId,
        duration
      }
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    user.is_blocked = data?.blocked === true;
    user.blocked_until = data?.access?.blocked_until || null;
    renderAdminUsers();
    setNotice(
      document.querySelector("#adminUsersNotice"),
      user.is_blocked
        ? user.email + " დროებით დაიბლოკა " + durationLabel + "."
        : user.email + "-ს ბლოკი მოეხსნა."
    );
  } catch (error) {
    console.error("Could not update user block:",error);
    button.disabled = false;
    button.textContent = currentlyBlocked ? "ბლოკის მოხსნა" : "დროებით დაბლოკვა";
    if (status) status.textContent = "ცვლილება ვერ შესრულდა.";
    setNotice(document.querySelector("#adminUsersNotice"),error?.message || "მომხმარებლის დაბლოკვა ვერ მოხერხდა.",true);
  }
}

async function saveUserPermission(event) {
  const toggle = event.target.closest("[data-user-permission]");
  if (!toggle) return;
  const row = toggle.closest("[data-user-id]");
  const userId = row?.dataset.userId;
  const user = adminUsers.find(item => item.id === userId);
  if (!user) return;
  const oldValue = !toggle.checked;
  const previous = {
    onlineReadingEnabled: user.online_reading_enabled,
    downloadEnabled: user.download_enabled
  };
  const next = {
    onlineReadingEnabled: row.querySelector('[data-user-permission="onlineReadingEnabled"]').checked,
    downloadEnabled: row.querySelector('[data-user-permission="downloadEnabled"]').checked
  };
  row.querySelectorAll("[data-user-permission]").forEach(input => input.disabled = true);
  const status = row.querySelector(".admin-user-row-status");
  status.textContent = "ინახება...";
  try {
    const {data, error} = await db.functions.invoke("manage-users", {
      body:{action:"update", userId, onlineReadingEnabled:next.onlineReadingEnabled, downloadEnabled:next.downloadEnabled}
    });
    if (error) throw error;
    user.online_reading_enabled = data.access.online_reading_enabled;
    user.download_enabled = data.access.download_enabled;
    status.textContent = "უფლებები შენახულია.";
  } catch (error) {
    toggle.checked = oldValue;
    row.querySelector('[data-user-permission="onlineReadingEnabled"]').checked = previous.onlineReadingEnabled;
    row.querySelector('[data-user-permission="downloadEnabled"]').checked = previous.downloadEnabled;
    status.textContent = "შენახვა ვერ მოხერხდა.";
    setNotice(document.querySelector("#adminUsersNotice"), error.message || "უფლების შეცვლა ვერ მოხერხდა.", true);
  } finally {
    row.querySelectorAll("[data-user-permission]").forEach(input => input.disabled = false);
    if (currentUser?.id === userId) {
      currentUserAccess = {
        onlineReadingEnabled:user.online_reading_enabled,
        downloadEnabled:user.download_enabled
      };
      renderAccountState();
    }
  }
}


async function deleteRegisteredUser(event) {
  const button = event.target.closest("[data-delete-user]");
  if (!button || !isAdmin) return;

  const userId = button.dataset.deleteUser;
  const user = adminUsers.find(item => item.id === userId);
  if (!user || user.is_admin) return;

  const email = user.email || "ამ მომხმარებელს";
  const accepted = confirm(
    `ნამდვილად წავშალოთ ${email}?\\n\\nანგარიში და მისი წვდომის უფლებები სამუდამოდ წაიშლება. ამ მოქმედების გაუქმება შეუძლებელია.`
  );
  if (!accepted) return;

  button.disabled = true;
  button.textContent = "იშლება...";
  try {
    const {data, error} = await db.functions.invoke("manage-users", {
      body:{action:"delete", userId}
    });
    if (error) throw error;
    if (!data?.deleted) throw new Error("მომხმარებლის წაშლა ვერ დადასტურდა.");

    adminUsers = adminUsers.filter(item => item.id !== userId);
    renderAdminUsers();
    setNotice(document.querySelector("#adminUsersNotice"), `მომხმარებელი ${email} წარმატებით წაიშალა.`);
  } catch (error) {
    console.error("Could not delete registered user:", error);
    button.disabled = false;
    button.textContent = "მომხმარებლის წაშლა";
    setNotice(
      document.querySelector("#adminUsersNotice"),
      error.message || "მომხმარებლის წაშლა ვერ მოხერხდა.",
      true
    );
  }
}

function showAdminWorkspace(user) {
  document.querySelector("#adminChecking").classList.add("hidden");
  document.querySelector("#adminLogin").classList.add("hidden");
  document.querySelector("#adminWorkspace").classList.remove("hidden");
  document.querySelector("#adminSignedInAs").textContent = user.email || "ადმინისტრატორი";
  const requestedTab = new URLSearchParams(window.location.search).get("tab");
  const allowedTabs=["physical","manage","catalog","add","users","stats","reports","moderation","schedule","notifications","collections","settings","dashboard","inbox","trash","audit"];
  showAdminTab(allowedTabs.includes(requestedTab)?requestedTab:"dashboard");
  void refreshAdminInboxBadge();
  startAdminInboxRealtime();
}

function showAdminLogin(message = "", isError = false) {
  // Remove the pre-paint cached-session override when the login form is shown.
  document.documentElement.classList.remove("account-cached-session", "account-cached-admin");
  document.querySelector("#adminChecking").classList.add("hidden");
  document.querySelector("#adminWorkspace").classList.add("hidden");
  document.querySelector("#adminLogin").classList.remove("hidden");
  const notice = document.querySelector("#adminAuthNotice");
  if (message) setNotice(notice, message, isError);
  else notice.classList.add("hidden");
}

function formatAnalyticsNumber(value) {
  return new Intl.NumberFormat("ka-GE").format(Number(value) || 0);
}

async function loadAdminStats() {
  if (!isAdmin || !db) return;
  const range = document.querySelector("#adminStatsRange");
  const days = Number(range?.value || 30);
  const notice = document.querySelector("#adminStatsNotice");
  const refresh = document.querySelector("#adminStatsRefresh");
  const topBooks = document.querySelector("#adminTopBooks");

  if (refresh) refresh.disabled = true;
  if (topBooks) topBooks.innerHTML = '<div class="empty">სტატისტიკა იტვირთება...</div>';
  notice.classList.add("hidden");

  try {
    const {data, error} = await db.rpc("get_admin_analytics", {p_days:days});
    if (error) throw error;
    const stats = data || {};

    document.querySelector("#statsRegisteredUsers").textContent =
      formatAnalyticsNumber(stats.registrations_total);
    document.querySelector("#statsNewRegistrations").textContent =
      `არჩეულ პერიოდში ახალი: ${formatAnalyticsNumber(stats.registrations_period)}`;
    document.querySelector("#statsActiveUsers").textContent =
      formatAnalyticsNumber(stats.active_users_period);
    document.querySelector("#statsBookViews").textContent =
      formatAnalyticsNumber(stats.views_period);
    document.querySelector("#statsBookDownloads").textContent =
      formatAnalyticsNumber(stats.downloads_period);
    document.querySelector("#statsOnlineReads").textContent =
      formatAnalyticsNumber(stats.reads_period);
    document.querySelector("#statsPeriodLabel").textContent = `ბოლო ${days} დღე`;
    document.querySelector("#statsAllTimeSummary").textContent =
      `სულ ნახვები: ${formatAnalyticsNumber(stats.views_total)} · სულ ჩამოტვირთვები: ${formatAnalyticsNumber(stats.downloads_total)}`;


    const genreHost=document.querySelector("#adminTopGenres");
    const genres=Array.isArray(stats.top_genres)?stats.top_genres.slice(0,8):[];
    if (genreHost) {
      const maximum=Math.max(1,...genres.map(item=>Number(item.views||0)+Number(item.reads||0)+Number(item.downloads||0)));
      genreHost.innerHTML=genres.length?genres.map(item=>{
        const total=Number(item.views||0)+Number(item.reads||0)+Number(item.downloads||0);
        const width=Math.max(total?3:0,Math.round(total/maximum*100));
        return '<div class="admin-analytics-bar-row"><div><b>'+escapeHtml(item.genre||"სხვა")+'</b><small>'+formatAnalyticsNumber(total)+' მოქმედება</small></div><span class="admin-analytics-bar-track"><i style="width:'+width+'%"></i></span></div>';
      }).join(""):'<p class="muted">არჩეულ პერიოდში ჟანრების აქტივობა ჯერ არ არის.</p>';
    }
    const dailyHost=document.querySelector("#adminDailyActivity");
    const daily=Array.isArray(stats.daily_activity)?stats.daily_activity.slice(-14):[];
    if (dailyHost) {
      const maximum=Math.max(1,...daily.map(item=>Number(item.views||0)+Number(item.reads||0)+Number(item.downloads||0)));
      dailyHost.innerHTML=daily.length?daily.map(item=>{
        const total=Number(item.views||0)+Number(item.reads||0)+Number(item.downloads||0);
        const width=Math.max(total?3:0,Math.round(total/maximum*100));
        const label=item.day?new Date(item.day+"T12:00:00").toLocaleDateString("ka-GE",{day:"numeric",month:"short"}):"—";
        return '<div class="admin-analytics-bar-row"><div><b>'+escapeHtml(label)+'</b><small>'+formatAnalyticsNumber(total)+' მოქმედება · '+formatAnalyticsNumber(item.views||0)+' ნახვა</small></div><span class="admin-analytics-bar-track"><i style="width:'+width+'%"></i></span></div>';
      }).join(""):'<p class="muted">დღიური აქტივობა ჯერ არ არის.</p>';
    }
    const items = Array.isArray(stats.top_books) ? stats.top_books : [];
    if (!items.length) {
      topBooks.innerHTML = '<div class="admin-stats-empty">ამ პერიოდში წიგნების აქტივობა ჯერ არ დაფიქსირებულა.</div>';
    } else {
      const maxScore = Math.max(1, ...items.map(item =>
        (Number(item.views) || 0) + (Number(item.downloads) || 0) + (Number(item.reads) || 0)
      ));
      topBooks.innerHTML = items.map((item, index) => {
        const views = Number(item.views) || 0;
        const downloads = Number(item.downloads) || 0;
        const reads = Number(item.reads) || 0;
        const score = views + downloads + reads;
        const width = Math.max(score > 0 ? 2 : 0, Math.round(score / maxScore * 100));
        return `<article class="admin-stats-book">
          <div class="admin-stats-book-heading">
            <span class="admin-stats-rank">${String(index + 1).padStart(2, "0")}</span>
            <div class="admin-stats-book-title"><b>${escapeHtml(item.title || "უსათაურო წიგნი")}</b><small>${escapeHtml(item.author || "")}</small></div>
          </div>
          <div class="admin-stats-book-counts">
            <span><b>${formatAnalyticsNumber(views)}</b> ნახვა</span>
            <span><b>${formatAnalyticsNumber(downloads)}</b> ჩამოტვირთვა</span>
            <span><b>${formatAnalyticsNumber(reads)}</b> კითხვა</span>
          </div>
          <div class="admin-stats-bar"><i style="width:${width}%"></i></div>
        </article>`;
      }).join("");
    }
  } catch (error) {
    console.error("Could not load admin analytics:", error);
    topBooks.innerHTML = "";
    setNotice(notice, "სტატისტიკის ჩატვირთვა ვერ მოხერხდა. შეამოწმე Supabase-ში 20261203_add_admin_analytics.sql მიგრაცია. დეტალი: " + (error.message || "უცნობი შეცდომა"), true);
  } finally {
    if (refresh) refresh.disabled = false;
  }
}

function prepareAdminCheckingPage() {
  document.body.classList.add("admin-page-mode");
  adminDialog.classList.remove("hidden");
  document.querySelector("#adminBackToSite").classList.remove("hidden");
  document.querySelector("#adminChecking").classList.remove("hidden");
  document.querySelector("#adminLogin").classList.add("hidden");
  document.querySelector("#adminWorkspace").classList.add("hidden");
  document.querySelector("#adminAuthNotice")?.classList.add("hidden");
}

function prepareAdminLoginPage(message = "", isError = false) {
  document.body.classList.add("admin-page-mode");
  adminDialog.classList.remove("hidden");
  document.querySelector("#adminBackToSite").classList.remove("hidden");
  showAdminLogin(message, isError);
}

async function openAdminPanel() {
  if (!isAdminPage) {
    if (isAdmin) window.location.assign("/?admin=1");
    return;
  }

  if (!configured) {
    window.location.replace("/");
    return;
  }

  // Keep the admin route on its loading state until the existing session is validated.
  // Only reveal the login form after confirming that no administrator session is active.
  prepareAdminCheckingPage();

  try {
    const {data, error} = await db.auth.getSession();
    if (error) throw error;
    const sessionUser = data?.session?.user || null;
    if (!sessionUser) {
      showAdminLogin();
      return;
    }

    const allowed = await getAdminRecord(sessionUser);
    if (!allowed) {
      await refreshCurrentUser(null);
      showAdminLogin("ამ ანგარიშს ადმინისტრატორის უფლება არ აქვს.", true);
      return;
    }

    // Load the administrator's own permissions before showing the management UI.
    await refreshCurrentUser(sessionUser);
    adminUser = sessionUser;
    isAdmin = true;
    document.body.classList.add("admin-page-mode");
    adminDialog.classList.remove("hidden");
    document.querySelector("#adminBackToSite").classList.remove("hidden");
    showAdminWorkspace(sessionUser);
    await Promise.all([loadBooks(), loadSettings()]);
    await openRequestedAdminBookEditor();
  } catch (error) {
    console.error("Admin session validation failed:", error);
    await refreshCurrentUser(null);
    prepareAdminLoginPage("ავტორიზაციის შემოწმება ვერ მოხერხდა. ხელახლა შედი ადმინისტრატორის ანგარიშით.", true);
  }
}


async function loadAdminScheduledPublications() {
  if (!isAdmin||!db) return;
  const select=document.querySelector("#scheduleBookSelect"),list=document.querySelector("#scheduledPublicationsList"),notice=document.querySelector("#scheduleNotice");
  if (!select||!list) return;
  try {
    const results=await Promise.all([
      db.from("books").select("id,title,author").eq("is_published",false).order("created_at",{ascending:false}),
      db.from("scheduled_publications").select("id,book_id,scheduled_at,status").order("scheduled_at",{ascending:true})
    ]);
    if (results[0].error) throw results[0].error;
    if (results[1].error) throw results[1].error;
    const drafts=results[0].data||[];
    scheduledPublications=results[1].data||[];
    const queued=new Set(scheduledPublications.filter(row=>row.status==="scheduled").map(row=>String(row.book_id)));
    select.innerHTML='<option value="">აირჩიე დასაგეგმი წიგნი</option>'+drafts.filter(book=>!queued.has(String(book.id))).map(book=>
      '<option value="'+escapeHtml(book.id)+'">'+escapeHtml(book.title)+' — '+escapeHtml(book.author||"")+'</option>').join("");
    const map=new Map(drafts.map(book=>[String(book.id),book]));
    list.innerHTML=scheduledPublications.length?scheduledPublications.map(item=>{
      const book=map.get(String(item.book_id))||books.find(row=>String(row.id)===String(item.book_id));
      const date=item.scheduled_at?new Date(item.scheduled_at).toLocaleString("ka-GE"):"";
      const status=item.status==="scheduled"?"დაგეგმილია":item.status==="published"?"გამოქვეყნდა":"გაუქმებულია";
      return '<article class="scheduled-publication-card"><div><b>'+escapeHtml(book?.title||"წიგნი")+'</b><small>'+
        escapeHtml(book?.author||"")+'</small><time>'+escapeHtml(date)+'</time></div><span class="scheduled-status">'+status+'</span>'+
        (item.status==="scheduled"?'<button class="secondary-btn" type="button" data-cancel-schedule="'+escapeHtml(item.id)+'">გაუქმება</button>':'')+'</article>';
    }).join(""):'<p class="notification-empty">გამოქვეყნება ჯერ არ დაგიგეგმავს.</p>';
    notice?.classList.add("hidden");
  } catch(error) {
    console.error("Scheduled publications could not be loaded:",error);
    setNotice(notice,"დაგეგმილი გამოქვეყნებების ჩატვირთვა ვერ მოხერხდა: "+(error.message||"უცნობი შეცდომა"),true);
  }
}
async function createScheduledPublication(event) {
  event.preventDefault();if (!isAdmin||!db) return;
  const form=event.currentTarget,bookId=form.elements.bookId.value,rawDate=form.elements.scheduledAt.value,date=new Date(rawDate);
  const notice=document.querySelector("#scheduleNotice"),button=form.querySelector('button[type="submit"]');
  if (!bookId||!rawDate||Number.isNaN(date.getTime())||date.getTime()<=Date.now()) { setNotice(notice,"აირჩიე წიგნი და მიუთითე მომავალი თარიღი და დრო.",true);return; }
  button.disabled=true;
  try {
    const result=await db.from("scheduled_publications").insert({book_id:bookId,scheduled_at:date.toISOString(),status:"scheduled",created_by:adminUser?.id||currentUser?.id||null});
    if (result.error) throw result.error;
    form.reset();setNotice(notice,"გამოქვეყნება დაიგეგმა. წიგნი მითითებულ დროს ავტომატურად გამოჩნდება ბიბლიოთეკაში.");
    await loadAdminScheduledPublications();
  } catch(error) { console.error(error);setNotice(notice,"გამოქვეყნების დაგეგმვა ვერ მოხერხდა: "+(error.message||"უცნობი შეცდომა"),true); }
  finally { button.disabled=false; }
}
async function cancelScheduledPublication(id) {
  if (!isAdmin||!db) return;
  const row=scheduledPublications.find(item=>String(item.id)===String(id));
  if (!row||row.status!=="scheduled"||!confirm("გააუქმო ამ წიგნის დაგეგმილი გამოქვეყნება?")) return;
  const result=await db.from("scheduled_publications").update({status:"cancelled"}).eq("id",id);
  if (result.error) { setNotice(document.querySelector("#scheduleNotice"),"გაუქმება ვერ მოხერხდა: "+result.error.message,true);return; }
  await loadAdminScheduledPublications();
}
async function loadAdminModeration() {
  if (!isAdmin||!db) return;
  const postHost=document.querySelector("#adminModerationPosts"),commentHost=document.querySelector("#adminModerationComments"),notice=document.querySelector("#moderationNotice");
  try {
    const results=await Promise.all([
      db.from("community_posts").select("id,title,body,author_name,moderation_status,created_at").order("created_at",{ascending:false}).limit(100),
      db.from("community_comments").select("id,post_id,body,author_name,moderation_status,created_at").order("created_at",{ascending:false}).limit(100)
    ]);
    if (results[0].error) throw results[0].error;
    if (results[1].error) throw results[1].error;
    moderationPosts=results[0].data||[];moderationComments=results[1].data||[];
    if (postHost) postHost.innerHTML=moderationPosts.length?moderationPosts.map(item=>{
      const hidden=item.moderation_status==="hidden";
      return '<article class="moderation-item"><div><b>'+escapeHtml(item.title||"პოსტი")+'</b><small>'+escapeHtml(item.author_name||"მკითხველი")+
        ' · '+escapeHtml(item.created_at?new Date(item.created_at).toLocaleString("ka-GE"):"")+'</small><p>'+escapeHtml(item.body||"")+'</p></div>'+
        '<span class="moderation-status '+(hidden?"is-hidden":"")+'">'+(hidden?"დამალულია":"ჩანს")+'</span>'+
        '<button class="secondary-btn" type="button" data-moderation-kind="post" data-moderation-id="'+escapeHtml(item.id)+'" data-moderation-action="'+(hidden?"visible":"hidden")+'">'+(hidden?"აღდგენა":"დამალვა")+'</button></article>';
    }).join(""):'<p class="notification-empty">პოსტები ჯერ არ არის.</p>';
    if (commentHost) commentHost.innerHTML=moderationComments.length?moderationComments.map(item=>{
      const hidden=item.moderation_status==="hidden";
      return '<article class="moderation-item"><div><b>'+escapeHtml(item.author_name||"მკითხველი")+'</b><small>'+
        escapeHtml(item.created_at?new Date(item.created_at).toLocaleString("ka-GE"):"")+'</small><p>'+escapeHtml(item.body||"")+'</p></div>'+
        '<span class="moderation-status '+(hidden?"is-hidden":"")+'">'+(hidden?"დამალულია":"ჩანს")+'</span>'+
        '<button class="secondary-btn" type="button" data-moderation-kind="comment" data-moderation-id="'+escapeHtml(item.id)+'" data-moderation-action="'+(hidden?"visible":"hidden")+'">'+(hidden?"აღდგენა":"დამალვა")+'</button></article>';
    }).join(""):'<p class="notification-empty">კომენტარები ჯერ არ არის.</p>';
    notice?.classList.add("hidden");
  } catch(error) { console.error(error);setNotice(notice,"მოდერაციის მონაცემების ჩატვირთვა ვერ მოხერხდა: "+(error.message||"უცნობი შეცდომა"),true); }
}
async function setModerationStatus(kind,id,status) {
  if (!isAdmin||!db||!["visible","hidden"].includes(status)) return;
  const table=kind==="post"?"community_posts":kind==="comment"?"community_comments":"";
  if (!table) return;
  const result=await db.from(table).update({
    moderation_status:status,
    moderated_at:status==="hidden"?new Date().toISOString():null,
    moderated_by:status==="hidden"?(adminUser?.id||currentUser?.id||null):null,
    moderation_note:status==="hidden"?"დამალულია ადმინისტრატორის მიერ":null
  }).eq("id",id);
  if (result.error) { setNotice(document.querySelector("#moderationNotice"),"ცვლილება ვერ შეინახა: "+result.error.message,true);return; }
  await loadAdminModeration();
}
async function loadAdminNotifications() {
  if (!isAdmin||!db) return;
  const host=document.querySelector("#adminNotificationsHistory"),count=document.querySelector("#adminNotificationsCount"),notice=document.querySelector("#adminNotificationsNotice");
  if (!host) return;
  try {
    const result=await db.from("notifications").select("id,title,message,kind,created_at,recipient_id").order("created_at",{ascending:false}).limit(30);
    if (result.error) throw result.error;
    const rows=result.data||[];
    if (count) count.textContent=rows.length+" ბოლო შეტყობინება";
    host.innerHTML=rows.length?rows.map(item=>'<article class="admin-notification-history-item"><b>'+escapeHtml(item.title)+'</b><p>'+
      escapeHtml(item.message)+'</p><small>'+escapeHtml(item.created_at?new Date(item.created_at).toLocaleString("ka-GE"):"")+
      ' · '+(item.recipient_id?"ინდივიდუალური":"ყველასთვის")+'</small></article>').join(""):'<p class="notification-empty">გაგზავნილი შეტყობინებები ჯერ არ არის.</p>';
    notice?.classList.add("hidden");
  } catch(error) { console.error(error);setNotice(notice,"შეტყობინებების ისტორია ვერ ჩაიტვირთა: "+(error.message||"უცნობი შეცდომა"),true); }
}
async function sendAdminNotification(event) {
  event.preventDefault();if (!isAdmin||!db) return;
  const form=event.currentTarget,title=String(form.elements.title.value||"").trim(),message=String(form.elements.message.value||"").trim();
  const kind=String(form.elements.kind.value||"announcement"),button=form.querySelector('button[type="submit"]'),notice=document.querySelector("#adminNotificationsNotice");
  if (!title||!message) { setNotice(notice,"შეავსე სათაური და შეტყობინების ტექსტი.",true);return; }
  button.disabled=true;
  try {
    const result=await db.rpc("admin_send_notification",{p_title:title,p_message:message,p_recipient_id:null,p_kind:kind});
    if (result.error) throw result.error;
    form.reset();setNotice(notice,"შეტყობინება გაეგზავნა "+(Number(result.data)||0)+" მომხმარებელს.");
    await loadAdminNotifications();
  } catch(error) { console.error(error);setNotice(notice,"შეტყობინების გაგზავნა ვერ მოხერხდა: "+(error.message||"უცნობი შეცდომა"),true); }
  finally { button.disabled=false; }
}

function showAdminTab(tab) {
  if (tab !== "manage" && !document.querySelector("#adminBookEditPanel")?.classList.contains("hidden")) {
    closeAdminBookEditor({scroll:false});
  }
  document.querySelectorAll(".admin-tab").forEach(button =>
    button.classList.toggle("active", button.dataset.tab === tab)
  );
  document.querySelectorAll(".admin-pane").forEach(pane => pane.classList.add("hidden"));
  const paneId = {dashboard:"adminDashboard", inbox:"adminInbox", trash:"adminTrash", audit:"adminAudit", manage:"adminManage", catalog:"adminCatalog", add:"adminAdd", users:"adminUsers", stats:"adminStats", reports:"adminReports", moderation:"adminModeration", schedule:"adminSchedule", notifications:"adminNotifications", collections:"adminCollections", physical:"adminPhysical", settings:"adminSettings"}[tab];
  const pane=document.getElementById(paneId);
  if (!pane) return;
  pane.classList.remove("hidden");
  if (tab === "dashboard") void loadAdminDashboard();
  if (tab === "inbox") void loadAdminUnifiedInbox();
  if (tab === "trash") void loadAdminTrash();
  if (tab === "audit") void loadAdminAudit();
  if (tab === "manage") renderAdminBooks();
  if (tab === "add") { const form=document.querySelector("#uploadForm"); if(form) restoreAdminFormDraft(form); }
  if (tab === "catalog") loadCatalogAudit();
  if (tab === "users") loadAdminUsers();
  if (tab === "stats") loadAdminStats();
  if (tab === "moderation") void loadAdminModeration();
  if (tab === "schedule") void loadAdminScheduledPublications();
  if (tab === "notifications") void loadAdminNotifications();
  if (tab === "reports") {
    void loadAdminReports();
    void loadAdminDownloadRequests();
  }
  if (tab === "collections") {
    void loadCollections();
    renderCollectionBookChoices([]);
  }
  if (tab === "physical") {
    void loadPhysicalBookPublishers();
    const editId = new URLSearchParams(window.location.search).get("editPhysical");
    if (editId) void loadPhysicalBookForEdit(editId);
  }
}

function closeInlineBook(options = {}) {
  favoriteAuthorsPageOpen = false;
  authorDirectoryOpen = false;
  authorProfileReturnToDirectory = false;
  activeBookDetailsId = "";
  const browse = document.querySelector("#catalogBrowse");
  const view = document.querySelector("#bookInlineView");
  const details = document.querySelector("#bookDetails");
  if (!browse || !view) return;
  view.classList.add("hidden");
  browse.classList.remove("hidden");
  if (details) details.innerHTML = "";
  const url = new URL(window.location.href);
  if (url.searchParams.has("book")) {
    url.searchParams.delete("book");
    window.history.replaceState({}, "", url.toString());
    handledSharedBookId = "";
  }
  if (options.scroll !== false) {
    document.querySelector("#catalog")?.scrollIntoView({behavior:"smooth", block:"start"});
  }
}

async function openBook(id) {
  favoriteAuthorsPageOpen = false;
  // Resolve the active Supabase session and wait for its account permissions
  // before deciding whether to show reading or download actions.
  if (db) {
    try {
      await ensureCurrentUserContext();
    } catch (error) {
      console.error("Could not confirm the current account before opening a book:", error);
    }
  }
  if (db && !siteSettingsLoaded) {
    await loadSettings();
  }
  const book = books.find(item => String(item.id) === String(id));
  if (!book) return;
  activeBookDetailsId = String(book.id);
  const isComingSoon = book.comingSoon === true;
  const isFilelessComingSoon = isComingSoon && !book.filePath;
  const onlineReadingScheduleLocked = book.onlineReadingScheduled && !book.onlineReadingScheduleActive;
  if (!book.demo) void recordBookView(book.id);
  if(currentUser&&!personalLibraryReady)await loadPersonalLibrary();
  if(currentUser&&!userReadingListsReady)await loadUserReadingLists();
  if(!book.demo)await loadBookRatingSummary(book.id);
  let latestDownloadRequest = null;
  if (db && currentUser && !isAdmin && !isFilelessComingSoon) {
    try {
      latestDownloadRequest = await loadMyDownloadRequest(book.id);
    } catch (error) {
      console.warn("Could not load this user's download request:", error);
    }
  }
  const details = document.querySelector("#bookDetails");
  const approvedBookDownloadRequest = latestDownloadRequest?.status === "approved";
  // An approved per-book request is enough to show the download action.
  // The Edge Function can recover a missing DB path by searching this book's PDF folder.
  const approvedDownloadPdfAvailable = approvedBookDownloadRequest;
  const normalBookDownloadAllowed = currentUserAccess.downloadEnabled && (isAdmin || book.downloadEnabled);
  const canDownloadBook = normalBookDownloadAllowed || approvedDownloadPdfAvailable;
  const dedicatedPdfDownloadAvailable = approvedBookDownloadRequest ||
    (canDownloadBook && Boolean(book.downloadFilePath));
  const accessActions = [
    !isFilelessComingSoon && !onlineReadingScheduleLocked && Boolean(book.filePath) && currentUser && currentUserAccess.onlineReadingEnabled &&
    onlineReadingEnabled && book.onlineReadingEnabled !== false
      ? '<button class="primary-btn" type="button" data-book-action="read" data-id="' + escapeHtml(book.id) + '">' +
          (previewEnabled ? "გადახედვა (5 გვერდი) ↗" : "ონლაინ წაკითხვა ↗") + '</button>'
      : "",
    !isFilelessComingSoon && Boolean(book.filePath) && currentUser && canDownloadBook && (downloadsEnabled || approvedBookDownloadRequest)
      ? '<button class="secondary-btn" type="button" data-book-action="download" data-id="' + escapeHtml(book.id) + '"' +
          (approvedBookDownloadRequest && latestDownloadRequest?.id
            ? ' data-request-id="' + escapeHtml(latestDownloadRequest.id) + '"'
            : "") + '>' +
          (dedicatedPdfDownloadAvailable ? "PDF ვერსიის ჩამოტვირთვა ↓" : "ჩამოტვირთვა ↓") + '</button>'
      : ""
  ].filter(Boolean);
  const readAction = accessActions.find(action => action.includes('data-book-action="read"')) || "";
  const downloadAction = accessActions.find(action => action.includes('data-book-action="download"')) || "";
  const downloadRequestMarkup = book.pdfRequestEnabled !== false && !book.demo && currentUser && !isAdmin &&
      currentUserAccess.onlineReadingEnabled && readAction &&
      !approvedBookDownloadRequest &&
      !(currentUserAccess.downloadEnabled && book.downloadEnabled)
    ? '<div class="book-download-request">' +
        (latestDownloadRequest?.status === "pending"
          ? '<p class="book-download-request-status" role="status">მოთხოვნა გაგზავნილია. ადმინისტრატორის გადაწყვეტილებას ელოდები.</p>'
          : (latestDownloadRequest?.status === "declined"
              ? '<p class="book-download-request-status" role="status">წინა მოთხოვნა უარყოფილია. შეგიძლია ხელახლა მოითხოვო.</p>'
              : "")) +
        (latestDownloadRequest?.status === "pending" ? "" :
          '<button class="secondary-btn" type="button" data-request-download-book="' + escapeHtml(book.id) + '">PDF ვერსიის ჩამოტვირთვის მოთხოვნა</button>' +
          '<small>დამტკიცების შემდეგ ჩამოტვირთავ ადმინისტრატორის მიერ ამ წიგნისთვის ატვირთულ PDF ვერსიას.</small>') +
      '</div>'
    : "";
  const approvedDownloadPdfStatus = approvedBookDownloadRequest && !book.downloadFilePath
    ? '<p class="book-download-request-status" role="status">მოთხოვნა დამტკიცებულია. ჩამოტვირთვისას სისტემა ამ წიგნის PDF ვერსიას მოძებნის.</p>'
    : "";
  const downloadStatus = isFilelessComingSoon || !currentUser || downloadAction || downloadRequestMarkup
    ? ""
    : !downloadsEnabled && !approvedBookDownloadRequest
      ? '<p class="muted download-status">საიტის საერთო ჩამოტვირთვის ფუნქცია გამორთულია. ჩართე ადმინ პანელი → პარამეტრები → ჩამოტვირთვის ფუნქცია.</p>'
      : approvedBookDownloadRequest
        ? ""
        : !currentUserAccess.downloadEnabled || !book.downloadEnabled
          ? ""
          : "";

  const actions = isFilelessComingSoon
    ? '<div class="book-coming-soon-detail" role="status"><b>მალე დაემატება</b><span>' +
        (formatComingSoonDate(book.comingSoonDate)
          ? 'დამატების თარიღი: ' + escapeHtml(formatComingSoonDate(book.comingSoonDate))
          : 'დამატების თარიღი დაზუსტდება.') +
      '</span><small>წიგნის ონლაინ კითხვა და ჩამოტვირთვა ხელმისაწვდომი გახდება დამატების შემდეგ.</small></div>'
    : onlineReadingScheduleLocked
      ? '<div class="book-coming-soon-detail" role="status"><b>ონლაინ კითხვა დაგეგმილია</b><span>' +
          'გაიხსნება: ' + escapeHtml(formatComingSoonDate(book.onlineReadingStartsAt)) +
        '</span><small>მითითებულ დღეს ონლაინ კითხვა ავტომატურად გააქტიურდება.</small></div>'
    : book.demo
    ? '<p class="muted">დემო ჩანაწერია და ფაილი ატვირთული არ არის.</p>'
    : !currentUser
      ? '<p class="muted">წიგნის წასაკითხად ან ჩამოსატვირთად შედი ანგარიშში ან გაიარე რეგისტრაცია.</p>' +
        '<div class="detail-actions"><button class="primary-btn" type="button" data-open-account>შესვლა / რეგისტრაცია ↗</button></div>'
      : (readAction || downloadAction || downloadRequestMarkup || approvedBookDownloadRequest)
        ? ""
          : (!currentUserAccess.onlineReadingEnabled && !currentUserAccess.downloadEnabled)
            ? '<p class="muted">ამ ანგარიშზე საჭირო უფლება ჯერ ჩართული არ არის. დაუკავშირდი ბიბლიოთეკის ადმინისტრატორს.</p>'
            : '<p class="muted">ამ წიგნის ონლაინ კითხვა ან ჩამოტვირთვა ამჟამად გამორთულია.</p>';
  const detailMetadata = [
    bookDetailVisibility.series && book.seriesName
      ? `<div class="book-detail-meta-item book-detail-series"><span>წიგნების სერია</span><b><button class="series-open-link" type="button" data-open-series="${escapeHtml(book.seriesName)}">${escapeHtml(book.seriesName)}${book.seriesNumber ? " · წიგნი №" + escapeHtml(book.seriesNumber) : ""} ↗</button></b></div>`
      : "",
    bookDetailVisibility.format && book.format
      ? `<div class="book-detail-meta-item"><span>წიგნის ფორმატი</span><b>${escapeHtml(book.format)}</b></div>`
      : "",
    // The admin-entered publication year is authoritative. Metadata lookup can
    // also provide a full published_date that may refer to a different edition.
    bookDetailVisibility.publishedDate && book.year
      ? `<div class="book-detail-meta-item"><span>გამოცემის წელი</span><b>${escapeHtml(book.year)}</b></div>`
      : (bookDetailVisibility.publishedDate && book.publishedDate
        ? `<div class="book-detail-meta-item"><span>გამოცემის თარიღი</span><b>${escapeHtml(book.publishedDate)}</b></div>` : ""),
    bookDetailVisibility.publisher && book.publisher ? `<div class="book-detail-meta-item"><span>გამომცემლობა</span><b>${escapeHtml(book.publisher)}</b></div>` : "",
    bookDetailVisibility.pageCount
      ? `<div class="book-detail-meta-item"><span>${book.format === "EPUB" ? "გვერდების რაოდენობა (დაახლ.)" : "გვერდების რაოდენობა"}</span><b>${book.pageCount ? escapeHtml(book.pageCount) : "არ არის მითითებული"}</b></div>`
      : "",
    bookDetailVisibility.language && book.language ? `<div class="book-detail-meta-item"><span>გამოცემის ენა</span><b>${escapeHtml(book.language)}</b></div>` : "",
    bookDetailVisibility.metadataSource && book.metadataSourceUrl ? `<div class="book-detail-meta-item book-detail-meta-source"><span>მონაცემების წყარო</span><b><a href="${escapeHtml(book.metadataSourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(book.metadataSource || "წყაროს ნახვა")} ↗</a></b></div>` : ""
  ].filter(Boolean).join("");
  details.innerHTML = `
    <div class="detail-layout"><div class="book-detail-cover-column">${cover(book)}${readAction || downloadAction ? `<div class="detail-actions book-cover-actions">${readAction}${downloadAction}</div>` : ""}${downloadRequestMarkup}${approvedDownloadPdfStatus}</div><div>
      ${bookDetailVisibility.genre ? `<div class="eyebrow">${escapeHtml(book.genre)}</div>` : ""}
      <h2>${escapeHtml(book.title)}</h2>
      ${isComingSoon && formatComingSoonDate(book.comingSoonDate) ? `<p class="book-coming-soon-date-inline">დაემატება: ${escapeHtml(formatComingSoonDate(book.comingSoonDate))}</p>` : ""}
      ${bookDetailVisibility.author ? `<div class="book-author-line"><button class="book-author-page-link" type="button" data-open-author="${escapeHtml(book.author)}">${escapeHtml(book.author)}</button>${book.demo ? "" : `<button class="favorite-author-toggle" type="button" data-favorite-author="${escapeHtml(book.author)}">${favoriteAuthors.has(normalizeAuthorKey(book.author)) ? "★ საყვარელი ავტორია" : "♡ საყვარელ ავტორებში დამატება"}</button>`}</div>` : ""}
      ${detailMetadata ? `<div class="book-detail-meta">${detailMetadata}</div>` : ""}
      ${bookDetailVisibility.description ? `<p>${escapeHtml(book.description || "აღწერა ჯერ დამატებული არ არის.")}</p>` : ""}${actions}${downloadStatus}
      <div class="detail-actions discovery-detail-actions">
        ${isAdmin && !book.demo ? `<button class="secondary-btn admin-book-detail-edit" type="button" data-edit-open-book="${escapeHtml(book.id)}">✎ წიგნის რედაქტირება</button>` : ""}
        <button class="secondary-btn" type="button" data-share-book="${escapeHtml(book.id)}">წიგნის გაზიარება ↗</button>
        ${bookDetailVisibility.series && book.seriesName ? `<button class="secondary-btn" type="button" data-open-series="${escapeHtml(book.seriesName)}">სერიის ყველა წიგნი</button>` : ""}
        ${book.demo ? "" : `<button class="secondary-btn" type="button" data-report-book="${escapeHtml(book.id)}">შეცდომის შეტყობინება</button>`}
      </div>
      ${book.demo || isFilelessComingSoon ? "" : renderBookPersonalControls(book)}
      ${book.demo || isFilelessComingSoon ? "" : renderUserListPicker(book)}
      ${renderSimilarBooks(book)}
    </div></div>`;
  const shelfDialog = document.querySelector("#myShelfDialog");
  if (shelfDialog?.open) shelfDialog.close();

  // Keep the selected book in the URL. If the standalone reader is opened,
  // the browser can return to this exact book route after a full page load.
  const bookRouteUrl = new URL(window.location.href);
  if (bookRouteUrl.searchParams.get("book") !== String(book.id)) {
    bookRouteUrl.searchParams.set("book", String(book.id));
    window.history.replaceState(
      {...(window.history.state || {}), gegaBookId:String(book.id)},
      "",
      bookRouteUrl.toString()
    );
  }

  document.querySelector("#catalogBrowse").classList.add("hidden");
  document.querySelector("#bookInlineView").classList.remove("hidden");
  document.querySelector("#catalog").scrollIntoView({behavior:"smooth", block:"start"});
}

function withReaderTimeout(promise, timeoutMs, message) {
  let timer = null;
  return Promise.race([
    Promise.resolve(promise),
    new Promise((_, reject) => {
      timer = window.setTimeout(() => reject(new Error(message)), timeoutMs);
    })
  ]).finally(() => {
    if (timer !== null) window.clearTimeout(timer);
  });
}

async function getBookAccess(bookId, action, downloadRequestId = "") {
  const {data:sessionData, error:sessionError} = await db.auth.getSession();
  if (sessionError) throw new Error("ანგარიშის სესიის შემოწმება ვერ მოხერხდა: " + sessionError.message);
  const accessToken = sessionData?.session?.access_token;
  if (!accessToken) throw new Error("წიგნის გასახსნელად ანგარიშში ხელახლა შესვლა არის საჭირო.");

  const {data, error} = await withReaderTimeout(
    db.functions.invoke("book-access", {
      body:{bookId, action, requestId:downloadRequestId || null},
      headers:{Authorization:"Bearer " + accessToken}
    }),
    25000,
    "წიგნის ფაილის მომზადებას 25 წამზე მეტი დასჭირდა. შეამოწმე კავშირი და სცადე თავიდან."
  );
  if (error) {
    let detail = error.message || "წიგნის სერვისთან კავშირი ვერ დამყარდა.";
    try {
      const response = error.context;
      const body = response?.clone ? await response.clone().json() : await response?.json?.();
      if (body?.error) detail = body.error;
    } catch (_) {
      // Keep the function error when no JSON response body is available.
    }
    throw new Error(detail);
  }
  if (data?.error) throw new Error(data.error);
  if (!data?.url) throw new Error("წიგნის ფაილის ბმული ვერ მივიღეთ. Supabase-ის book-access ფუნქცია გადაამოწმე.");
  return data.url;
}

async function launchStandaloneReaderRoute() {
  if (!isStandaloneReaderPage || standaloneReaderLaunchStarted) return;
  standaloneReaderLaunchStarted = true;

  const params = new URLSearchParams(window.location.search);
  const bookId = params.get("book");
  const readerView = document.querySelector("#readerInlineView");
  const title = document.querySelector("#readerTitle");
  const status = document.querySelector("#readerStatus");

  readerView.classList.remove("hidden");
  document.body.classList.add("reader-window-active");
  status.classList.remove("hidden", "error");
  status.textContent = "წიგნი იტვირთება...";

  if (!bookId) {
    status.textContent = "წიგნის ბმულში წიგნის ნომერი არ არის მითითებული.";
    status.classList.add("error");
    return;
  }

  try {
    if (!db) throw new Error("ბიბლიოთეკასთან კავშირი ვერ დამყარდა.");
    await withReaderTimeout(
      ensureCurrentUserContext(),
      15000,
      "ანგარიშის შემოწმებას 15 წამზე მეტი დასჭირდა. განაახლე გვერდი და ხელახლა შედი ანგარიშში."
    );
    if (!siteSettingsLoaded) {
      await withReaderTimeout(
        loadSettings(),
        10000,
        "ბიბლიოთეკის პარამეტრები ვერ ჩაიტვირთა. სცადე გვერდის განახლება."
      );
    }

    const book = books.find(item => String(item.id) === String(bookId));
    if (!book) {
      throw new Error("ეს წიგნი ბიბლიოთეკაში ვერ მოიძებნა. დაბრუნდი საიტზე და სცადე თავიდან.");
    }
    title.textContent = book.title || "წიგნი";
    if (!book.demo) void recordBookView(book.id);

    if (!currentUser) {
      throw new Error("წიგნის წასაკითხად ანგარიშში შესვლა არის საჭირო. დაბრუნდი ბიბლიოთეკაში და შედი ანგარიშში.");
    }

    // Reading must not wait indefinitely for optional shelf/rating data.
    if (!personalLibraryReady) {
      void loadPersonalLibrary().catch(error => console.warn("Personal shelf data did not load before reading:", error));
    }
    const fileUrl = await getBookAccess(book.id, "read");
    await openReader(book, fileUrl);
  } catch (error) {
    console.error("Standalone reader failed to open:", error);
    status.textContent = error.message || "წიგნის გახსნა ვერ მოხერხდა.";
    status.classList.remove("hidden");
    status.classList.add("error");
    document.querySelector("#readerToolbar").classList.add("hidden");
    document.querySelector("#readerControls").classList.add("hidden");
  }
}

function getReaderPreferencesStorageKey() {
  return "gegaebooks.reader.preferences.v1:" + String(currentUser?.id || "guest");
}

function loadReaderPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(getReaderPreferencesStorageKey()) || "{}");
    const allowedThemes = ["dark", "light", "sepia"];
    const allowedFonts = ["georgia", "arial", "palatino", "system"];
    const allowedSpacings = ["1.3", "1.5", "1.7", "1.9", "2.1"];
    const allowedWidths = ["620px", "760px", "900px", "100%"];
    return {
      theme: allowedThemes.includes(stored.theme) ? stored.theme : DEFAULT_READER_PREFERENCES.theme,
      fontFamily: allowedFonts.includes(stored.fontFamily) ? stored.fontFamily : DEFAULT_READER_PREFERENCES.fontFamily,
      fontSize: Math.max(80, Math.min(110, Number(stored.fontSize) || DEFAULT_READER_PREFERENCES.fontSize)),
      lineSpacing: allowedSpacings.includes(String(stored.lineSpacing))
        ? String(stored.lineSpacing) : DEFAULT_READER_PREFERENCES.lineSpacing,
      // Previous reader versions saved a narrow 620/760/900px text width.
      // Migrate those settings once to full-width reading so the normal reader
      // opens with the same spread layout as fullscreen. Future manual choices
      // are kept after this migration.
      contentWidth: Number(stored.readerWidthVersion) >= 2 && allowedWidths.includes(stored.contentWidth)
        ? stored.contentWidth : "100%",
      readerWidthVersion: 2
    };
  } catch (_) {
    return {...DEFAULT_READER_PREFERENCES};
  }
}

function saveReaderPreferences() {
  try {
    localStorage.setItem(getReaderPreferencesStorageKey(), JSON.stringify(readerPreferences));
  } catch (error) {
    console.warn("Reader preferences could not be saved:", error);
  }
}

function syncReaderSettingsControls() {
  const values = {
    readerTheme: readerPreferences.theme,
    readerFontFamily: readerPreferences.fontFamily,
    readerFontSize: String(readerPreferences.fontSize),
    readerLineSpacing: readerPreferences.lineSpacing,
    readerContentWidth: readerPreferences.contentWidth
  };
  Object.entries(values).forEach(([id, value]) => {
    const control = document.getElementById(id);
    if (control) control.value = value;
  });
  const output = document.querySelector("#readerFontSizeValue");
  if (output) output.textContent = readerPreferences.fontSize + "%";
}

function updateReaderSettingsHint(format = activeReader?.type?.toUpperCase()) {
  const hint = document.querySelector("#readerSettingsHint");
  if (!hint) return;
  hint.textContent = format === "PDF"
    ? "PDF ფაილს ფიქსირებული გვერდის განლაგება აქვს. შრიფტის ტიპის, ზომის, სტრიქონებს შორის დაშორებისა და ტექსტის სიგანის შეცვლა EPUB-ზეა ხელმისაწვდომი; PDF-ზე გამოიყენე მასშტაბის ღილაკები."
    : "პარამეტრები ავტომატურად ინახება ამ ანგარიშისთვის ამ ბრაუზერში.";
}

function applyReaderTextContrast(reader = activeReader) {
  if (!reader || reader.type !== "epub" || !reader.rendition) return;
  const textColor = readerPreferences.theme === "dark"
    ? "#ffffff"
    : readerPreferences.theme === "sepia" ? "#44372a" : "#252525";
  try {
    const contents = reader.rendition.getContents() || [];
    contents.forEach(content => {
      const body = content?.document?.body;
      if (!body) return;
      // Apply color inline with !important to override EPUB files that hard-code
      // black text on individual paragraphs, headings, spans or list items.
      body.style.setProperty("color", textColor, "important");
      body.querySelectorAll("*:not(style):not(script)").forEach(element => {
        element.style.setProperty("color", textColor, "important");
      });
    });
  } catch (error) {
    console.warn("Could not enforce EPUB text contrast:", error);
  }
}

function updateReaderFontControls() {
  const decrease = document.querySelector("#readerFontDecrease");
  const increase = document.querySelector("#readerFontIncrease");
  const display = document.querySelector("#readerFontSizeDisplay");
  const size = Number(readerPreferences.fontSize) || DEFAULT_READER_PREFERENCES.fontSize;
  if (display) display.textContent = size + "%";
  if (decrease) decrease.disabled = size <= 80;
  if (increase) increase.disabled = size >= 110;
}

function applyReaderFontScale(reader = activeReader) {
  if (!reader || reader.type !== "epub" || !reader.rendition) return;
  const baseSize = Number(DEFAULT_READER_PREFERENCES.fontSize) || 110;
  const selectedSize = Number(readerPreferences.fontSize) || baseSize;
  const toolbarZoom = Number(reader.zoom) || 1;
  const scale = Math.max(0.6, Math.min(2.4, (selectedSize / baseSize) * toolbarZoom));
  const textBlockSelector = "p,h1,h2,h3,h4,h5,h6,li,blockquote,td,th,dt,dd,pre,figcaption";

  try {
    const contents = reader.rendition.getContents() || [];
    contents.forEach(content => {
      const body = content?.document?.body;
      if (!body) return;

      // Remove the old whole-page transform. Only text-bearing blocks are
      // visually magnified; their original layout boxes stay the same size.
      body.style.removeProperty("transform");
      body.style.removeProperty("transform-origin");
      const blocks = Array.from(body.querySelectorAll(textBlockSelector)).filter(element => {
        if (!element.textContent?.trim()) return false;
        // Avoid scaling both an item and its nested paragraph/heading twice.
        return !element.querySelector(textBlockSelector);
      });

      blocks.forEach(element => {
        if (Math.abs(scale - 1) < 0.001) {
          element.style.removeProperty("transform");
          element.style.removeProperty("transform-origin");
          element.style.removeProperty("position");
          element.style.removeProperty("z-index");
          return;
        }
        element.style.setProperty("transform-origin", "left top", "important");
        element.style.setProperty("transform", "scale(" + scale + ")", "important");
        element.style.removeProperty("position");
        element.style.removeProperty("z-index");
      });
    });
  } catch (error) {
    console.warn("Could not magnify EPUB text blocks:", error);
  }
}

function changeReaderFontSize(delta) {
  const current = Number(readerPreferences.fontSize) || DEFAULT_READER_PREFERENCES.fontSize;
  readerPreferences.fontSize = Math.max(80, Math.min(110, current + delta));
  saveReaderPreferences();
  updateReaderFontControls();
  const slider = document.querySelector("#readerFontSize");
  const output = document.querySelector("#readerFontSizeValue");
  if (slider) slider.value = String(readerPreferences.fontSize);
  if (output) output.textContent = readerPreferences.fontSize + "%";
  applyReaderFontScale();
}

function applyReaderPreferences(reader = activeReader) {
  const pdfReader = document.querySelector("#pdfReader");
  const epubReader = document.querySelector("#epubReader");
  const epubViewer = document.querySelector("#epubViewer");
  const palettes = {
    dark: {page:"#20232a", text:"#ffffff", link:"#ffffff", frame:"#292c34"},
    light: {page:"#ffffff", text:"#252525", link:"#365f91", frame:"#e9ebef"},
    sepia: {page:"#f3ead7", text:"#44372a", link:"#805c35", frame:"#e5d7bd"}
  };
  const palette = palettes[readerPreferences.theme] || palettes.dark;
  const fonts = {
    georgia: "Georgia, 'Times New Roman', serif",
    arial: "Arial, Helvetica, sans-serif",
    palatino: "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
    system: "system-ui, -apple-system, 'Segoe UI', sans-serif"
  };
  const fontFamily = fonts[readerPreferences.fontFamily] || fonts.georgia;
  // Keep EPUB layout font-size fixed; visual enlargement uses a transform.
  const baseFontSize = Number(DEFAULT_READER_PREFERENCES.fontSize) || 110;

  if (pdfReader) pdfReader.style.backgroundColor = palette.frame;
  if (epubReader) {
    epubReader.style.backgroundColor = palette.page;
    epubReader.style.color = palette.text;
  }
  if (epubViewer) epubViewer.style.backgroundColor = palette.page;

  if (!reader || reader.type !== "epub" || !reader.rendition) return;

  // EPUB.js exposes the currently visible iframe documents. Set only their
  // root/body styles, leaving chapter elements and the EPUB layout untouched.
  try {
    // Apply the palette through EPUB.js Themes as well as inline body styles.
    // Some EPUB books define dark/black colors on individual paragraphs and
    // headings; changing only body.color leaves those rules visible.
    const themeCss = `
      html, body {
        background-color: ${palette.page} !important;
        color: ${palette.text} !important;
      }
      body, body * {
        color: ${palette.text} !important;
        font-family: ${fontFamily} !important;
      }
      body a, body a * {
        color: ${palette.link} !important;
      }
      body {
        font-size: ${baseFontSize}% !important;
        line-height: ${readerPreferences.lineSpacing} !important;
        max-width: none !important;
        text-rendering: optimizeLegibility;
      }
      /* Normalize EPUB paragraph spacing so publisher-specific CSS cannot
         leave oversized blank gaps between ordinary text paragraphs. */
      body p {
        margin-top: 0 !important;
        margin-bottom: .68em !important;
        padding-top: 0 !important;
        padding-bottom: 0 !important;
        line-height: ${readerPreferences.lineSpacing} !important;
        text-align: justify !important;
        text-justify: inter-word;
      }
      body p:empty {
        display: none !important;
      }
      body p:has(> br:only-child) {
        display: none !important;
      }
      body h1, body h2, body h3, body h4, body h5, body h6 {
        margin-top: .9em !important;
        margin-bottom: .45em !important;
        line-height: 1.25 !important;
      }
      body li {
        margin-top: .12em !important;
        margin-bottom: .12em !important;
        line-height: ${readerPreferences.lineSpacing} !important;
      }
      body blockquote {
        margin-top: .7em !important;
        margin-bottom: .7em !important;
        line-height: ${readerPreferences.lineSpacing} !important;
      }
      body hr {
        margin-top: .9em !important;
        margin-bottom: .9em !important;
      }
      body img, body svg {
        max-width: 100% !important;
        height: auto !important;
      }
      body p, body h1, body h2, body h3, body h4, body h5, body h6,
      body blockquote, body ul, body ol, body pre, body table {
        max-width: ${readerPreferences.contentWidth} !important;
        margin-left: auto !important;
        margin-right: auto !important;
      }
    `;
    const themes = reader.rendition.themes;
    if (themes) {
      themes.registerCss("gega-reader-preferences", themeCss);
      themes.select("gega-reader-preferences");
    }

    const contents = reader.rendition.getContents() || [];
    contents.forEach(content => {
      const doc = content?.document;
      const root = doc?.documentElement;
      const body = doc?.body;
      if (!root || !body) return;

      root.style.setProperty("background-color", palette.page, "important");
      body.style.setProperty("background-color", palette.page, "important");
      body.style.setProperty("color", palette.text, "important");
      body.style.setProperty("font-family", fontFamily, "important");
      body.style.setProperty("font-size", baseFontSize + "%", "important");
      body.style.setProperty("line-height", readerPreferences.lineSpacing, "important");
      // Do not set body width or margins here: EPUB.js uses them to calculate
      // paginated columns. Constrain paragraph/headline blocks instead.
      body.style.setProperty("max-width", "none", "important");
      body.querySelectorAll("p,h1,h2,h3,h4,h5,h6,blockquote,ul,ol,pre,table").forEach(element => {
        element.style.setProperty("max-width", readerPreferences.contentWidth, "important");
        element.style.setProperty("margin-left", "auto", "important");
        element.style.setProperty("margin-right", "auto", "important");
      });
      // Re-apply compact paragraph rhythm directly to the visible chapter too;
      // EPUB.js Themes handles the same rules when subsequent chapters load.
      body.querySelectorAll("p").forEach(paragraph => {
        const onlyBreak = paragraph.children.length === 1 &&
          paragraph.firstElementChild?.tagName === "BR" &&
          !paragraph.textContent.trim();
        if (!paragraph.textContent.trim() && (paragraph.children.length === 0 || onlyBreak)) {
          paragraph.style.setProperty("display", "none", "important");
          return;
        }
        paragraph.style.setProperty("margin-top", "0", "important");
        paragraph.style.setProperty("margin-bottom", ".68em", "important");
        paragraph.style.setProperty("padding-top", "0", "important");
        paragraph.style.setProperty("padding-bottom", "0", "important");
        paragraph.style.setProperty("line-height", readerPreferences.lineSpacing, "important");
        paragraph.style.setProperty("text-align", "justify", "important");
      });
    });
    applyReaderTextContrast(reader);
    applyReaderFontScale(reader);
  } catch (error) {
    console.warn("Could not apply EPUB reader preferences:", error);
  }
}

function setReaderSettingsFormat(format) {
  const epubOnly = document.querySelectorAll("[data-reader-epub-only]");
  epubOnly.forEach(element => element.classList.toggle("hidden", format !== "EPUB"));
  updateReaderSettingsHint(format);
}

function toggleReaderSettings(forceOpen) {
  const panel = document.querySelector("#readerSettingsPanel");
  const button = document.querySelector("#readerSettingsToggle");
  const stage = document.querySelector("#readerFullscreenStage");
  if (!panel || !button || !stage) return;
  const open = typeof forceOpen === "boolean" ? forceOpen : panel.classList.contains("hidden");
  panel.classList.toggle("hidden", !open);
  stage.classList.toggle("reader-settings-open", open);
  button.setAttribute("aria-expanded", String(open));
  button.classList.toggle("active", open);
}

function handleReaderPreferenceChange(control) {
  const key = control?.dataset.readerPreference;
  if (!key) return;
  if (key === "fontSize") {
    readerPreferences.fontSize = Number(control.value);
    const output = document.querySelector("#readerFontSizeValue");
    if (output) output.textContent = readerPreferences.fontSize + "%";
    saveReaderPreferences();
    updateReaderFontControls();
    applyReaderFontScale();
  } else {
    readerPreferences[key] = control.value;
    saveReaderPreferences();
    applyReaderPreferences();
    if (key !== "theme" && activeReader?.type === "epub" && !activeReader.preview && activeReader.epubBytes) {
      void startEpubTotalScreenCount(activeReader);
    }
  }
  updateReaderSettingsHint();
}

function getVisibleEpubLocation(rendition, reader = activeReader) {
  // The relocated event is epub.js's completed page-position notification.
  // Its cached CFI is safer than querying the manager while it is repaginating.
  if (reader?.rendition === rendition && reader.lastRelocatedLocation?.start?.cfi) {
    return reader.lastRelocatedLocation;
  }
  if (rendition?.location?.start?.cfi) return rendition.location;
  return null;
}

function syncEpubReaderLocation(reader, location) {
  if (!reader || !location?.start?.cfi) return false;
  reader.lastRelocatedLocation = location;
  reader.readerCfi = location.start.cfi;
  reader.lastRelocatedCfi = location.start.cfi;
  reader.atStart = Boolean(location.atStart);
  reader.atEnd = Boolean(location.atEnd);
  const percentage = Number(location.start.percentage);
  if (Number.isFinite(percentage)) {
    reader.progressPercent = Math.max(0, Math.min(100, percentage * 100));
  }
  const displayedPage = Number(location.start.displayed?.page || 0);
  if (displayedPage > 0 && !reader.pageInitialized) {
    reader.page = displayedPage;
    reader.pageInitialized = true;
  }
  return true;
}

function waitForStableEpubLocation(reader, rendition, timeoutMs = 4500, quietMs = 320) {
  return new Promise(resolve => {
    let latestLocation = null;
    let quietTimer = null;
    let finished = false;

    const cleanup = () => {
      window.clearTimeout(quietTimer);
      window.clearTimeout(timeoutTimer);
      rendition.off("relocated", onRelocated);
    };

    const finish = location => {
      if (finished) return;
      finished = true;
      cleanup();
      const fallback = reader?.lastRelocatedLocation?.start?.cfi
        ? reader.lastRelocatedLocation
        : (rendition?.location?.start?.cfi ? rendition.location : null);
      resolve(location || latestLocation || fallback);
    };

    const onRelocated = location => {
      if (!location?.start?.cfi) return;
      latestLocation = location;
      window.clearTimeout(quietTimer);
      quietTimer = window.setTimeout(() => finish(latestLocation), quietMs);
    };

    const timeoutTimer = window.setTimeout(
      () => finish(latestLocation),
      timeoutMs
    );
    rendition.on("relocated", onRelocated);
  });
}

function waitForEpubLocationChange(rendition, fromCfi, action, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      window.clearTimeout(timer);
      rendition.off("relocated", onRelocated);
    };
    const finish = (error, location) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) reject(error);
      else resolve(location);
    };
    const onRelocated = location => {
      const cfi = location?.start?.cfi;
      if (cfi && cfi !== fromCfi) finish(null, location);
    };
    const timer = window.setTimeout(() => {
      finish(new Error("კითხვის მდებარეობის განახლება ვერ დადასტურდა.")); 
    }, timeoutMs);

    rendition.on("relocated", onRelocated);
    Promise.resolve().then(action).catch(error => finish(error));
  });
}

async function openReader(book, url) {
  const readerView = document.querySelector("#readerInlineView");
  const bookView = document.querySelector("#bookInlineView");
  const catalogBrowse = document.querySelector("#catalogBrowse");
  const shelfDialog = document.querySelector("#myShelfDialog");
  const toolbar = document.querySelector("#readerToolbar");
  const title = document.querySelector("#readerTitle");
  const mode = document.querySelector("#readerMode");
  const status = document.querySelector("#readerStatus");
  window.clearTimeout(readerToastTimer);
  readerToastTimer = null;
  status.classList.remove("reader-toast");
  const pdfReader = document.querySelector("#pdfReader");
  const epubReader = document.querySelector("#epubReader");
  const controls = document.querySelector("#readerControls");
  const canvas = document.querySelector("#readerCanvas");
  readerPreferences = loadReaderPreferences();
  syncReaderSettingsControls();
  toggleReaderSettings(false);

  if (shelfDialog?.open) {
    readerReturnTarget = "shelf";
    shelfDialog.close();
  } else if (!bookView.classList.contains("hidden")) {
    readerReturnTarget = "details";
  } else if (!catalogBrowse.classList.contains("hidden")) {
    readerReturnTarget = "catalog";
  } else {
    readerReturnTarget = "details";
  }
  readerView.classList.remove("reader-fullscreen-fallback", "reader-window-minimized");
  document.querySelector("#readerMinimizedDock")?.classList.add("hidden");
  document.body.classList.add("reader-window-active");
  bookView.classList.add("hidden");
  catalogBrowse.classList.add("hidden");
  readerView.classList.remove("hidden");
  if(currentUser&&!personalLibraryReady) {
    // Give saved progress a short head start, but never let an optional shelf
    // request hold the actual book file open indefinitely.
    await Promise.race([
      loadPersonalLibrary(),
      new Promise(resolve => window.setTimeout(resolve, 1800))
    ]);
  }
  const savedProgress=currentUser?userBookShelves.get(String(book.id)):null;
  const localProgress=loadLocalReaderProgress(book.id);
  // Personal-shelf updates must never block the actual reader from opening.
  if(currentUser&&!book.demo&&personalLibraryAvailable) {
    void ensureBookOnReadingShelf(book.id).catch(error => {
      console.warn("Could not update the personal reading shelf:", error);
    });
  }
  title.textContent = book.title || "წიგნი";
  const readerFormat = normalizeBookFormat(book.format, book.filePath);
  setReaderSettingsFormat(readerFormat);
  mode.textContent = (readerFormat === "EPUB" ? "EPUB" : "PDF") + (previewEnabled ? " · 5-გვერდიანი გადახედვა" : " · სრული ონლაინ წაკითხვა");
  status.textContent = "წიგნი იტვირთება...";
  status.classList.remove("hidden", "error");
  pdfReader.classList.add("hidden");
  epubReader.classList.add("hidden");
  toolbar.classList.add("hidden");
  controls.classList.add("hidden");
  document.querySelector("#epubViewer").innerHTML = "";
  canvas.width = 0;
  canvas.height = 0;
  document.querySelector("#readerBack").disabled = false;

  try {
    if (readerFormat === "PDF") {
      if (!window.pdfjsLib) throw new Error("PDF მკითხველის ჩატვირთვა ვერ მოხერხდა.");
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      const pdf = await withReaderTimeout(
        window.pdfjsLib.getDocument({url, disableRange:true, disableStream:true}).promise,
        45000,
        "PDF ფაილის ჩატვირთვას 45 წამზე მეტი დასჭირდა. შეამოწმე ინტერნეტკავშირი ან სცადე მოგვიანებით."
      );
      const totalPages = previewEnabled ? Math.min(5, pdf.numPages) : pdf.numPages;
      const dbPositionTime=Date.parse(savedProgress?.updated_at||"")||0;
      const localPositionTime=Date.parse(localProgress?.updatedAt||"")||0;
      // On the same browser, a local checkpoint is written synchronously
      // before the matching database request. Prefer it on equal timestamps;
      // otherwise a stale database row can move the reader backwards.
      const useLocalPosition=Boolean(localProgress)&&localPositionTime>=dbPositionTime;
      const savedPdfPage=useLocalPosition
        ? Number(localProgress?.progressPage||0)
        : Number(savedProgress?.progress_page||localProgress?.progressPage||0);
      const resumePage=!previewEnabled&&savedPdfPage
        ?Math.max(1,Math.min(totalPages,savedPdfPage)):1;
      activeReader={type:"pdf",pdf,page:resumePage,totalPages,preview:previewEnabled,zoom:1,bookId:String(book.id),progressSaveQueue:Promise.resolve()};
      if (!previewEnabled) void persistDetectedBookPageCount(book.id,pdf.numPages);
      pdfReader.classList.remove("hidden");
      toolbar.classList.remove("hidden");
      controls.classList.remove("hidden");
      document.querySelector("#readerPersonalTools").classList.remove("hidden");
      void loadReaderAnnotations(book.id);
      status.classList.add("hidden");
      updateReaderZoomControls();
      updateReaderFullscreenButton();
      await renderPdfPage(resumePage);
      updateReaderControls();
      return;
    }

    if (readerFormat === "EPUB") {
      if (typeof window.ePub !== "function") throw new Error("EPUB მკითხველის ჩატვირთვა ვერ მოხერხდა.");
      // Download the signed storage URL ourselves first. Passing raw bytes to epub.js
      // avoids its URL-extension detection and cross-origin XHR path for signed URLs.
      let epubBytes;
      let epubContentType = "";
      const epubFetchController = new AbortController();
      const epubFetchTimer = window.setTimeout(() => epubFetchController.abort(), 30000);
      try {
        const response = await fetch(url, {
          method:"GET",
          mode:"cors",
          cache:"no-store",
          signal:epubFetchController.signal
        });
        if (!response.ok) {
          throw new Error("EPUB ფაილის ჩამოტვირთვა ვერ მოხერხდა (HTTP " + response.status + ").");
        }
        epubContentType = response.headers.get("content-type") || "";
        epubBytes = await response.arrayBuffer();
      } catch (fetchError) {
        if (fetchError?.name === "AbortError") {
          throw new Error("EPUB ფაილის ჩამოტვირთვას 30 წამზე მეტი დასჭირდა. გადაამოწმე Supabase Storage-ის კავშირი.");
        }
        throw new Error("EPUB ფაილის ჩამოტვირთვა ვერ მოხერხდა. გადაამოწმე Storage-ის წვდომა და CORS. " +
          (fetchError?.message || ""));
      } finally {
        window.clearTimeout(epubFetchTimer);
      }
      const epubSignature = new Uint8Array(epubBytes || new ArrayBuffer(0));
      if (epubSignature.length < 4 || epubSignature[0] !== 0x50 || epubSignature[1] !== 0x4b) {
        throw new Error("Supabase-დან მიღებული ფაილი EPUB/ZIP არქივი არ არის. მიღებული ტიპი: " +
          (epubContentType || "უცნობი") + ". შესაძლოა ფაილის ბმული არასწორია ან ვადაგასულია.");
      }

      const epubBook = window.ePub();
      // Open the bytes directly so archive/OPF errors are caught here, not hidden
      // inside epub.js's background URL loader.
      const waitForEpubStage = (promise, errorMessage) => {
        let timer;
        return Promise.race([
          promise,
          new Promise((_, reject) => {
            timer = window.setTimeout(() => reject(new Error(errorMessage)), 30000);
          })
        ]).finally(() => window.clearTimeout(timer));
      };
      await waitForEpubStage(
        epubBook.open(epubBytes),
        "EPUB არქივის დამუშავებას ძალიან დიდი დრო დასჭირდა. ფაილის სტრუქტურა გადაამოწმე."
      );
      await waitForEpubStage(
        epubBook.opened,
        "EPUB-ის შიდა რესურსები ვერ მომზადდა. შეიძლება წიგნის CSS ან სურათების ბმული აკლდეს."
      );

      epubReader.classList.remove("hidden");
      controls.classList.remove("hidden");
      document.querySelector("#readerPersonalTools").classList.remove("hidden");
      status.classList.add("hidden");
      await new Promise(resolve => window.requestAnimationFrame(() =>
        window.requestAnimationFrame(resolve)
      ));
      const epubViewportRect = epubViewer.getBoundingClientRect();
      const epubViewportWidth = Math.max(320, Math.floor(epubViewportRect.width));
      const epubViewportHeight = Math.max(320, Math.floor(epubViewportRect.height));

      const rendition = epubBook.renderTo("epubViewer", {
        width:epubViewportWidth,
        height:epubViewportHeight,
        layout:"reflowable",
        spread:"none",
        minSpreadWidth:100000,
        // The library's Georgian/English catalogue is read left-to-right.
        // Do not let inconsistent EPUB spine metadata reverse page navigation.
        direction:"ltr",
        flow:"paginated",
        resizeOnOrientationChange:false,
        allowScriptedContent:false
      });
      // epub.js 0.3.x can replace the literal "none" with the package's
      // "auto" spread value while resolving layout options. Force single-page
      // layout explicitly so desktop monitors never show several columns.
      await waitForEpubStage(
        rendition.started,
        "EPUB მკითხველის განლაგება ვერ მომზადდა."
      );
      rendition.spread("none",100000);
      rendition.settings.spread="none";
      rendition.settings.layout="reflowable";
      const savedEpubScreenNumber = localProgress?.readerCfi
        ? Number(localProgress?.progressPage || 0)
        : (savedProgress?.reader_cfi ? Number(savedProgress?.progress_page || 0) : 0);
      const hasSavedEpubScreenNumber = !previewEnabled
        && Number.isFinite(savedEpubScreenNumber)
        && savedEpubScreenNumber >= 1;
      activeReader={type:"epub",book:epubBook,rendition,
        page:hasSavedEpubScreenNumber?Math.floor(savedEpubScreenNumber):1,
        pageInitialized:hasSavedEpubScreenNumber,preview:previewEnabled,
        allowedCfis:[],rejectingNavigation:false,zoom:1,bookId:String(book.id),
        atStart:true,atEnd:false,readerCfi:null,isRestoring:true,
        epubBytes,epubViewportWidth,epubViewportHeight,
        progressPercent:Number(savedProgress?.progress_percent||0),progressSaveQueue:Promise.resolve()};
      const epubReaderState = activeReader;
      void loadReaderAnnotations(book.id);

      // EPUB pages reflow with screen size. Track actual EPUB.js page locations,
      // including keyboard/swipe navigation, and stop after the first five views.
      rendition.on("relocated", location => {
        const reader=activeReader;
        if(!reader||reader.rendition!==rendition)return;
        const cfi=location?.start?.cfi;
        reader.lastRelocatedLocation=location;
        if(cfi){
          reader.readerCfi=cfi;
          reader.lastRelocatedCfi=cfi;
        }
        // Keep visual magnification on each page without changing its layout.
        applyReaderFontScale(reader);
        // EPUB.js Themes reapplies the selected typography and width rules to each new chapter.
        // Re-enforce the chosen text color without changing the pagination layout here.
        applyReaderTextContrast(reader);
        // EPUB.js reports displayed.total per spine section, not for the whole book.
        // Use its book-wide boundary flags so navigation does not stop after chapter one.
        reader.atStart=Boolean(location?.atStart);
        reader.atEnd=Boolean(location?.atEnd);
        if(!reader.preview){
          const displayed=location?.start?.displayed,page=Number(displayed?.page||0);
          if(page>0 && !reader.pageInitialized) {
            reader.page=page;
            reader.pageInitialized=true;
          }
          const percentage=Number(location?.start?.percentage);
          if(Number.isFinite(percentage))reader.progressPercent=Math.max(0,Math.min(100,percentage*100));
          updateReaderControls();
          if (!reader.isRestoring) {
            // Every completed relocated event is the actual visible EPUB position,
            // including events emitted during a button/page-turn navigation.
            // Saving must not be suppressed by reader.isNavigating.
            syncEpubReaderLocation(reader, location);
            void saveReadingProgress(reader);
          }
          return;
        }
        if(!cfi)return;
        if (reader.allowedCfis.includes(cfi)) {
          reader.page = reader.allowedCfis.indexOf(cfi) + 1;
          updateReaderControls();
          return;
        }

        if (reader.allowedCfis.length < 5) {
          reader.allowedCfis.push(cfi);
          reader.page = reader.allowedCfis.length;
          updateReaderControls();
          return;
        }

        // The embedded EPUB view itself cannot advance beyond the fifth location.
        if (!reader.rejectingNavigation) {
          reader.rejectingNavigation = true;
          rendition.display(reader.allowedCfis[reader.allowedCfis.length - 1]).finally(() => {
            reader.rejectingNavigation = false;
            if (activeReader === reader) {
              reader.page = 5;
              updateReaderControls();
            }
          });
        }
      });

      epubReader.classList.remove("hidden");
      toolbar.classList.remove("hidden");
      status.textContent = "EPUB იტვირთება...";
      status.classList.remove("hidden", "error");
      updateReaderZoomControls();
      updateReaderFontControls();
      updateReaderFullscreenButton();
      // Apply the reader's saved typography/theme before restoring the CFI.
      // Line spacing and content width can repaginate an EPUB; applying them
      // after display(savedCfi) shifts the visible location away from the
      // checkpoint that was just restored.
      applyReaderPreferences(activeReader);
      const databaseCfi=savedProgress?.reader_cfi||null;
      // On this browser the local checkpoint is the source of truth. The
      // database timestamp can be refreshed by unrelated shelf updates and
      // must not replace a newer reading position with an older CFI.
      const useLocalCfi=Boolean(localProgress?.readerCfi);
      const savedCfi=!previewEnabled
        ? (useLocalCfi ? localProgress.readerCfi : databaseCfi)
        : null;
      const savedProgressPercent=useLocalCfi
        ? Number(localProgress?.progressPercent||0)
        : Number(savedProgress?.progress_percent||0);
      const displayWithTimeout = async target => {
        let timeoutId;
        try {
          await Promise.race([
            rendition.display(target),
            new Promise((_, reject) => {
              timeoutId = window.setTimeout(() => {
                reject(new Error("EPUB-ის გახსნა დროში გაიწელა. გადაამოწმე ფაილი ან სცადე თავიდან ატვირთვა."));
              }, 25000);
            })
          ]);
        } finally {
          window.clearTimeout(timeoutId);
        }
      };
      let restoredLocation = null;
      try {
        const restoreLocationPromise = waitForStableEpubLocation(activeReader, rendition, 5000, 380);
        await displayWithTimeout(savedCfi || undefined);
        restoredLocation = await restoreLocationPromise;
        if (!activeReader.pageInitialized) {
          const restoredScreenNumber = Number(restoredLocation?.start?.displayed?.page || 0);
          if (restoredScreenNumber > 0) {
            activeReader.page = restoredScreenNumber;
            activeReader.pageInitialized = true;
          }
        }

        if (savedCfi) {
          // Restore exactly to the selected CFI. Do not issue an extra
          // next()/prev() based on percentages: EPUB percentage rounding and
          // chapter-local pagination can otherwise move several pages away.
          if (restoredLocation?.start?.cfi && activeReader?.rendition === rendition) {
            activeReader.lastRelocatedLocation = restoredLocation;
            activeReader.readerCfi = restoredLocation.start.cfi;
            activeReader.lastRelocatedCfi = restoredLocation.start.cfi;
            activeReader.atStart = Boolean(restoredLocation.atStart);
            activeReader.atEnd = Boolean(restoredLocation.atEnd);
            const restoredPercent = Number(restoredLocation?.start?.percentage);
            if (Number.isFinite(restoredPercent)) {
              activeReader.progressPercent = Math.max(0, Math.min(100, restoredPercent * 100));
            }
          }
        }
      } catch (resumeError) {
        if (!savedCfi) throw resumeError;
        console.warn("Saved EPUB position could not be restored; opening from the beginning:", resumeError);
        const firstLocationPromise = waitForStableEpubLocation(activeReader, rendition, 5000, 380);
        await displayWithTimeout();
        restoredLocation = await firstLocationPromise;
        syncEpubReaderLocation(activeReader, restoredLocation);
      }
      // If a saved CFI points to an empty/mismatched section, retry from the start.
      let visibleContents = rendition.getContents() || [];
      const hasVisibleContent = visibleContents.some(content => {
        const body = content?.document?.body;
        return Boolean(body && (body.textContent?.trim() || body.querySelector("img, svg, video, canvas")));
      });
      if (!hasVisibleContent && savedCfi) {
        const firstLocationPromise = waitForStableEpubLocation(activeReader, rendition, 5000, 380);
        await displayWithTimeout();
        restoredLocation = await firstLocationPromise;
        syncEpubReaderLocation(activeReader, restoredLocation);
        visibleContents = rendition.getContents() || [];
      }
      if (!visibleContents.length) {
        throw new Error("EPUB ფაილის შიდა თავები ვერ ჩაიტვირთა. გადაამოწმე, რომ ფაილი ვალიდური EPUB-ია.");
      }
      if (activeReader?.rendition === rendition) {
        const settledLocation = restoredLocation || activeReader.lastRelocatedLocation || rendition.location;
        syncEpubReaderLocation(activeReader, settledLocation);
        activeReader.isRestoring = false;
        await saveReadingProgress(activeReader);
      }
      if (!previewEnabled && activeReader?.rendition === rendition) {
        void startEpubTotalScreenCount(activeReader);
      }
      status.classList.add("hidden");
      controls.classList.remove("hidden");
      updateReaderControls();
      return;
    }

    throw new Error("წიგნის ფორმატი ვერ განისაზღვრა. ადმინ პანელში გადაამოწმე ფაილი — მხარდაჭერილია PDF და EPUB.");
  } catch (error) {
    console.error("Reader error:", error);
    status.textContent = error.message || "წიგნის გახსნა ვერ მოხერხდა.";
    status.classList.remove("hidden");
    status.classList.add("error");
    toolbar.classList.add("hidden");
    controls.classList.add("hidden");
    if (activeReader?.type === "epub") {
      try { activeReader.book?.destroy(); } catch (_) {}
      activeReader = null;
    }
  }
}

async function renderPdfPage(pageNumber) {
  if (!activeReader || activeReader.type !== "pdf") return;
  const reader = activeReader;
  const page = await reader.pdf.getPage(pageNumber);
  if (activeReader !== reader) return;
  const canvas = document.querySelector("#readerCanvas");
  const frame = document.querySelector("#pdfReader");
  const baseViewport = page.getViewport({scale:1});
  // Fit the entire PDF page inside the reader viewport in both dimensions.
  const availableWidth = Math.max(1, frame.clientWidth - 24);
  const availableHeight = Math.max(1, frame.clientHeight - 24);
  const fitScale = Math.min(
    availableWidth / baseViewport.width,
    availableHeight / baseViewport.height
  );
  const scale = fitScale * (reader.zoom || 1);
  const viewport = page.getViewport({scale});
  const outputScale = window.devicePixelRatio || 1;
  const context = canvas.getContext("2d");

  canvas.width = Math.ceil(viewport.width * outputScale);
  canvas.height = Math.ceil(viewport.height * outputScale);
  canvas.style.width = `${Math.ceil(viewport.width)}px`;
  canvas.style.height = `${Math.ceil(viewport.height)}px`;
  context.setTransform(outputScale, 0, 0, outputScale, 0, 0);
  await page.render({canvasContext:context, viewport}).promise;
  reader.page=pageNumber;
  saveReadingProgress(reader);
}

function updateReaderZoomControls() {
  if (!activeReader) return;
  const zoom = activeReader.zoom || 1;
  const value = document.querySelector("#readerZoomReset");
  const zoomOut = document.querySelector("#readerZoomOut");
  const zoomIn = document.querySelector("#readerZoomIn");
  value.textContent = Math.round(zoom * 100) + "%";
  zoomOut.disabled = zoom <= 0.6;
  zoomIn.disabled = zoom >= 2.4;
}

async function setReaderZoom(nextZoom) {
  const reader = activeReader;
  if (!reader) return;
  reader.zoom = Math.max(0.6, Math.min(2.4, Math.round(nextZoom * 10) / 10));
  updateReaderZoomControls();

  try {
    if (reader.type === "pdf") {
      await renderPdfPage(reader.page);
    } else if (reader.type === "epub") {
      applyReaderFontScale(reader);
    }
  } catch (error) {
    console.error("Reader zoom error:", error);
  }
}

function updateReaderFullscreenButton() {
  const readerView = document.querySelector("#readerInlineView");
  const button = document.querySelector("#readerFullscreen");
  const isFullscreen = document.fullscreenElement === readerView ||
    readerView.classList.contains("reader-fullscreen-fallback");
  button.textContent = isFullscreen ? "⤢" : "⛶";
  button.title = isFullscreen ? "ფანჯრის რეჟიმი" : "სრულ ეკრანზე";
  button.setAttribute("aria-label", button.title);
  button.setAttribute("aria-pressed", String(isFullscreen));
}

function resizeEpubReaderPreservingPosition(reader = activeReader) {
  return new Promise(resolve => {
    if (!reader || reader.type !== "epub" || !reader.rendition) {
      resolve();
      return;
    }

    // Keep the exact CFI visible before the viewport dimensions change.
    // epub.js accepts this CFI as the third resize argument and redisplays it
    // after rebuilding its paginated views.
    const cfi = reader.readerCfi || reader.rendition.location?.start?.cfi || null;
    if (cfi) reader.readerCfi = cfi;
    saveReadingProgress(reader);

    window.requestAnimationFrame(() => {
      if (activeReader === reader) {
        reader.rendition.resize(undefined, undefined, cfi || undefined);
      }
      resolve();
    });
  });
}

async function toggleReaderFullscreen() {
  const readerView = document.querySelector("#readerInlineView");
  let nativeFullscreenChange = false;

  if (document.fullscreenElement === readerView) {
    try {
      await document.exitFullscreen();
      nativeFullscreenChange = true;
    } catch (error) {
      console.error("Could not exit fullscreen:", error);
    }
  } else if (readerView.classList.contains("reader-fullscreen-fallback")) {
    readerView.classList.remove("reader-fullscreen-fallback");
  } else {
    try {
      if (typeof readerView.requestFullscreen !== "function") {
        throw new Error("სრულეკრანიანი რეჟიმი ამ ბრაუზერში მხარდაჭერილი არ არის.");
      }
      await readerView.requestFullscreen();
      nativeFullscreenChange = true;
    } catch (error) {
      console.warn("Fullscreen API unavailable; using expanded reader:", error);
      readerView.classList.add("reader-fullscreen-fallback");
    }
  }

  updateReaderFullscreenButton();
  // Resize the reader window itself, not just the page viewport, and keep its CFI.
  if (!nativeFullscreenChange && activeReader?.type === "pdf") {
    await renderPdfPage(activeReader.page);
  }
  // EPUB viewport dimensions are fixed at open time. Do not repaginate here:
  // fullscreen should enlarge only the outer window, not reveal more text.
}

async function minimizeReaderWindow() {
  const readerView = document.querySelector("#readerInlineView");
  const dock = document.querySelector("#readerMinimizedDock");
  if (!activeReader) return;

  if (document.fullscreenElement === readerView) {
    try { await document.exitFullscreen(); }
    catch (error) { console.warn("Could not leave fullscreen before minimizing:", error); }
  }
  if (activeReader.type === "epub" && activeReader.pendingLocationPromise) {
    syncEpubReaderLocation(activeReader, await activeReader.pendingLocationPromise);
  }
  // Otherwise use the latest completed relocated event already in reader.readerCfi.

  await saveReadingProgress(activeReader);
  readerView.classList.remove("reader-fullscreen-fallback");
  readerView.classList.add("reader-window-minimized");
  document.body.classList.remove("reader-window-active");
  dock.classList.remove("hidden");
}

async function restoreReaderWindow() {
  const readerView = document.querySelector("#readerInlineView");
  const dock = document.querySelector("#readerMinimizedDock");
  if (!activeReader) return;

  readerView.classList.remove("reader-window-minimized");
  dock.classList.add("hidden");
  document.body.classList.add("reader-window-active");

  await new Promise(resolve => window.requestAnimationFrame(resolve));
  if (activeReader?.type === "pdf") {
    await renderPdfPage(activeReader.page);
  }
  // The EPUB rendition keeps its original page dimensions while minimized.
}

function handleReaderFullscreenChange() {
  updateReaderFullscreenButton();
  // EPUB pagination is intentionally frozen at the dimensions captured when
  // the reader opened, so entering/exiting fullscreen keeps the same text.
  if (activeReader?.type === "pdf") {
    void renderPdfPage(activeReader.page);
  }
}

function startEpubTotalScreenCount(reader) {
  if (!reader || reader.type !== "epub" || reader.preview || !reader.epubBytes) {
    return Promise.resolve(0);
  }
  const runId = Number(reader.totalScreensRunId || 0) + 1;
  reader.totalScreensRunId = runId;
  reader.totalScreens = 0;
  reader.totalScreensRunning = true;
  reader.totalScreensError = false;
  reader.totalScreensProgress = "";
  updateReaderControls();

  const previousRun = reader.totalScreensPromise || Promise.resolve();
  reader.totalScreensPromise = previousRun.catch(() => {}).then(() =>
    calculateEpubTotalScreens(reader, runId)
  );
  return reader.totalScreensPromise;
}

async function calculateEpubTotalScreens(reader, runId) {
  let countBook = null;
  let countRendition = null;
  let countHost = null;
  const isCurrentRun = () =>
    activeReader === reader && Number(reader.totalScreensRunId) === runId;

  const withTimeout = (promise, timeoutMs, message) => {
    let timer;
    return Promise.race([
      Promise.resolve(promise),
      new Promise((_, reject) => {
        timer = window.setTimeout(() => reject(new Error(message)), timeoutMs);
      })
    ]).finally(() => window.clearTimeout(timer));
  };

  try {
    countBook = window.ePub();
    await withTimeout(
      countBook.open(reader.epubBytes.slice(0)),
      30000,
      "წიგნის გვერდების დათვლა დროში გაიწელა."
    );
    await withTimeout(
      countBook.opened,
      30000,
      "წიგნის სტრუქტურის მომზადება ვერ დასრულდა."
    );
    if (!isCurrentRun()) return 0;

    const width = Math.max(320, Math.floor(Number(reader.epubViewportWidth || 0)));
    const height = Math.max(320, Math.floor(Number(reader.epubViewportHeight || 0)));
    countHost = document.createElement("div");
    countHost.setAttribute("aria-hidden", "true");
    Object.assign(countHost.style, {
      position:"fixed",
      left:"-12000px",
      top:"0",
      width:width + "px",
      height:height + "px",
      overflow:"hidden",
      visibility:"hidden",
      pointerEvents:"none",
      zIndex:"-1"
    });
    document.body.appendChild(countHost);

    countRendition = countBook.renderTo(countHost, {
      width,
      height,
      layout:"reflowable",
      spread:"none",
      minSpreadWidth:100000,
      direction:"ltr",
      flow:"paginated",
      resizeOnOrientationChange:false,
      allowScriptedContent:false
    });
    reader.countingBook = countBook;
    reader.countingRendition = countRendition;
    reader.countingHost = countHost;

    await withTimeout(
      countRendition.started,
      30000,
      "გვერდების დასათვლელი მკითხველი ვერ მომზადდა."
    );
    countRendition.spread("none",100000);
    countRendition.settings.spread = "none";
    countRendition.settings.layout = "reflowable";

    // Use the same active reader preferences so the total matches this screen.
    applyReaderPreferences({
      type:"epub",
      rendition:countRendition,
      zoom:1
    });

    const sections = (countBook.spine?.spineItems || [])
      .filter(section => section?.linear === true && section?.href);
    if (!sections.length) {
      throw new Error("EPUB წიგნში დასათვლელი თავები ვერ მოიძებნა.");
    }

    let total = 0;
    for (let index = 0; index < sections.length; index++) {
      if (!isCurrentRun()) return 0;

      await withTimeout(
        countRendition.display(sections[index].href),
        20000,
        "ერთ-ერთი თავის გვერდების დათვლა ვერ დასრულდა."
      );
      await new Promise(resolve => window.requestAnimationFrame(() =>
        window.requestAnimationFrame(resolve)
      ));

      const location = countRendition.currentLocation() || countRendition.location;
      const sectionPages = Number(
        location?.start?.displayed?.total ||
        location?.end?.displayed?.total ||
        0
      );
      if (!Number.isFinite(sectionPages) || sectionPages < 1) {
        throw new Error("ერთ-ერთი თავის გვერდების რაოდენობა ვერ განისაზღვრა.");
      }

      total += Math.ceil(sectionPages);
      reader.totalScreensProgress = (index + 1) + " / " + sections.length;
      updateReaderControls();
    }

    if (!isCurrentRun()) return 0;
    reader.totalScreens = total;
    void persistDetectedBookPageCount(reader.bookId,total);
    reader.totalScreensRunning = false;
    reader.totalScreensError = false;
    reader.totalScreensProgress = "";
    updateReaderControls();
    return total;
  } catch (error) {
    if (isCurrentRun()) {
      reader.totalScreensRunning = false;
      reader.totalScreensError = true;
      reader.totalScreensProgress = "";
      updateReaderControls();
    }
    console.warn("EPUB total screen count could not be calculated:", error);
    return 0;
  } finally {
    try {
      if (countBook) countBook.destroy();
    } catch (error) {
      console.warn("EPUB count reader cleanup:", error);
    }
    if (reader.countingBook === countBook) reader.countingBook = null;
    if (reader.countingRendition === countRendition) reader.countingRendition = null;
    if (reader.countingHost === countHost) reader.countingHost = null;
    countHost?.remove();
  }
}

function updateReaderControls() {
  if (!activeReader) return;
  const previous = document.querySelector("#readerPrev");
  const next = document.querySelector("#readerNext");
  const label = document.querySelector("#readerPageLabel");
  const totalBadge = document.querySelector("#readerTotalPages");
  if (activeReader.type === "pdf") {
    previous.disabled=activeReader.page<=1;
    next.disabled=activeReader.page>=activeReader.totalPages;
    label.textContent=activeReader.preview ? "გვერდი " + activeReader.page + " / " + activeReader.totalPages + " · გადახედვა" : "გვერდი " + activeReader.page + " / " + activeReader.totalPages;
    if (totalBadge) {
      const total = Math.max(1,Number(activeReader.totalPages||1));
      totalBadge.textContent = activeReader.preview
        ? "5 გვერდის\nგადახედვა"
        : "სულ " + total + " გვერდი\n" + Math.max(0,total-1) + " გადაფურცვლა";
    }
  } else {
    // EPUB page/total values are scoped to chapters; the continuous reader
    // screen number is counted separately from each section's local page value.
    previous.disabled=activeReader.preview?activeReader.page<=1:Boolean(activeReader.atStart);
    next.disabled=activeReader.preview?activeReader.page>=5:Boolean(activeReader.atEnd);
    label.textContent=activeReader.preview
      ? "გვერდი " + activeReader.page + " / 5 · გადახედვა"
      : "გვერდი " + Math.max(1,Number(activeReader.page||1))
        + (activeReader.totalScreens>0 ? " / " + activeReader.totalScreens : "")
        + (activeReader.progressPercent>0 ? " · " + Math.round(activeReader.progressPercent) + "%" : "");
    if (totalBadge) {
      if (activeReader.preview) {
        totalBadge.textContent = "5 გვერდი\nგადახედვა";
      } else if (activeReader.totalScreens>0) {
        totalBadge.textContent = "სულ " + activeReader.totalScreens + " გვერდი\n" + Math.max(0,activeReader.totalScreens-1) + " გადაფურცვლა";
      } else if (activeReader.totalScreensError) {
        totalBadge.textContent = "სრული რაოდენობა\nვერ დაითვალა";
      } else if (activeReader.totalScreensRunning) {
        totalBadge.textContent = "სულ გვერდები ითვლება…\n" + (activeReader.totalScreensProgress || "მზადდება");
      } else {
        totalBadge.textContent = "სრული რაოდენობა\nითვლება…";
      }
    }
  }
  updateReaderZoomControls();
}

async function changeReaderPage(direction) {
  if (!activeReader) return;
  const reader = activeReader;
  if (reader.isNavigating) return;
  if (direction > 0 && reader.preview && reader.page >= 5) return;
  if (reader.type === "pdf" && direction > 0 && reader.page >= reader.totalPages) return;
  if (reader.type === "epub" && direction > 0 && reader.atEnd) return;
  if (direction < 0) {
    const isAtBookStart = reader.type === "epub" && !reader.preview
      ? Boolean(reader.atStart)
      : reader.page <= 1;
    if (isAtBookStart) return;
  }

  const previous = document.querySelector("#readerPrev");
  const next = document.querySelector("#readerNext");
  reader.isNavigating = true;
  previous.disabled = true;
  next.disabled = true;

  try {
    if (reader.type === "pdf") {
      const nextPage = reader.page + direction;
      await renderPdfPage(nextPage);
      if (activeReader !== reader) return;
      reader.page = nextPage;
      updateReaderControls();
      await saveReadingProgress(reader);
      return;
    }

    // Let epub.js perform the turn normally. Do not block navigation waiting
    // for a CFI event: some valid page turns do not emit a distinct start CFI.
    const previousCfi = reader.readerCfi || reader.lastRelocatedCfi || null;
    const stableLocationPromise = waitForStableEpubLocation(reader, reader.rendition, 3000, 320);
    reader.pendingLocationPromise = stableLocationPromise;
    if (direction > 0) await reader.rendition.next();
    else await reader.rendition.prev();

    if (activeReader !== reader) return;

    const location = await stableLocationPromise;
    if (activeReader !== reader) return;
    const currentCfi = location?.start?.cfi;
    if (syncEpubReaderLocation(reader, location)) {
      // Count each completed reader turn once, including when EPUB.js crosses
      // into another spine section and its chapter-local page number returns to 1.
      reader.page = Math.max(1, Number(reader.page || 1) + direction);
      reader.pageInitialized = true;
      // Persist the global screen number together with the exact settled CFI.
      await saveReadingProgress(reader);
    }
    updateReaderControls();
  } catch (error) {
    console.error("Reader navigation error:", error);
    const status = document.querySelector("#readerStatus");
    status.textContent = error.message || "გვერდის გახსნა ვერ მოხერხდა.";
    status.classList.remove("hidden");
  } finally {
    reader.isNavigating = false;
    reader.pendingLocationPromise = null;
    if (activeReader === reader) updateReaderControls();
  }
}

async function closeReader() {
  const reader = activeReader;
  const readerView = document.querySelector("#readerInlineView");
  const stage = document.querySelector("#readerFullscreenStage");
  const shelfDialog = document.querySelector("#myShelfDialog");

  if (document.fullscreenElement === readerView) {
    try { await document.exitFullscreen(); } catch (error) { console.warn("Fullscreen cleanup:", error); }
  }
  if (reader?.type === "epub" && reader.pendingLocationPromise) {
    syncEpubReaderLocation(reader, await reader.pendingLocationPromise);
  }
  // Otherwise reader.readerCfi already contains the latest completed relocated event.

  if (reader) await saveReadingProgress(reader);
  readerView.classList.remove("reader-fullscreen-fallback", "reader-window-minimized");
  document.querySelector("#readerMinimizedDock")?.classList.add("hidden");
  document.body.classList.remove("reader-window-active");
  activeReader = null;
  toggleReaderSettings(false);
  document.querySelector("#readerToolbar").classList.add("hidden");
  document.querySelector("#readerControls").classList.add("hidden");
  document.querySelector("#readerPersonalTools").classList.add("hidden");
  document.querySelector("#epubViewer").innerHTML = "";
  const canvas = document.querySelector("#readerCanvas");
  canvas.width = 0;
  canvas.height = 0;

  if (reader) {
    try {
      if (reader.type === "pdf") await reader.pdf.destroy();
      if (reader.type === "epub") reader.book.destroy();
    } catch (error) {
      console.warn("Reader cleanup:", error);
    }
  }

  if (isStandaloneReaderPage) {
    const bookId = reader?.bookId || new URLSearchParams(window.location.search).get("book");

    // The reader is opened from the live library page using same-tab navigation.
    // Returning through browser history restores the already-open book details
    // without reloading the homepage and briefly flashing the catalogue.
    try {
      const previousUrl = document.referrer ? new URL(document.referrer) : null;
      const cameFromLibraryPage = previousUrl &&
        previousUrl.origin === window.location.origin &&
        previousUrl.pathname !== window.location.pathname;
      if (cameFromLibraryPage && window.history.length > 1) {
        window.history.back();
        return;
      }
    } catch (error) {
      console.warn("Could not restore the previous library page:", error);
    }

    // Direct links or newly opened tabs have no usable in-site history.
    window.location.replace(bookId ? "/?book=" + encodeURIComponent(bookId) : "/");
    return;
  }

  readerView.classList.add("hidden");
  const bookView = document.querySelector("#bookInlineView");
  const catalogBrowse = document.querySelector("#catalogBrowse");

  if (readerReturnTarget === "shelf") {
    if (!personalLibraryReady) await loadPersonalLibrary();
    renderMyShelf();
    shelfDialog.showModal();
  } else if (readerReturnTarget === "catalog") {
    bookView.classList.add("hidden");
    catalogBrowse.classList.remove("hidden");
    document.querySelector("#catalog").scrollIntoView({behavior:"smooth", block:"start"});
  } else {
    catalogBrowse.classList.add("hidden");
    bookView.classList.remove("hidden");
    document.querySelector("#catalog").scrollIntoView({behavior:"smooth", block:"start"});
  }
}
async function handleBookAction(button) {
  const {id, bookAction, requestId} = button.dataset;
  const book = books.find(item => String(item.id) === String(id));
  if (!book || !db) return;
  button.disabled = true;
  const original = button.textContent;
  button.textContent = "იტვირთება...";
  try {
    if (bookAction === "read") {
      window.location.assign("/reader.html?book=" + encodeURIComponent(id));
      return;
    }
    const url = await getBookAccess(id, bookAction, requestId || "");
    window.location.href = url;
  } catch (error) {
    alert(error.message || "ფაილის გახსნა ვერ მოხერხდა.");
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}

function metadataGenre(categories) {
  const value = (Array.isArray(categories) ? categories : [categories || ""]).join(" ").toLowerCase();
  if (/science fiction|sci[- ]?fi|სამეცნიერო ფანტასტიკა|სამეცნიერო/.test(value)) return "შემეცნებითი ფანტასტიკა";
  if (/fantasy|ფენტეზი|fantastic/.test(value)) return "ფენტეზი";
  if (/detective|crime|thriller|mystery|დეტექტივ|კრიმინალ/.test(value)) return /mystery/.test(value) ? "მისტიკა" : "დეტექტივი";
  if (/drama|romance|fiction|novel|დრამა|რომანი/.test(value)) return "დრამა";
  if (/history|science|education|philosophy|nonfiction|ისტორია|მეცნიერ/.test(value)) return "შემეცნებითი";
  return "სხვა";
}
function setMetadataLookupStatus(message, isError = false) {
  const status = document.querySelector("#bookMetadataLookupStatus");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
  status.classList.toggle("hidden", !message);
}
async function getMetadataFunctionData(payload) {
  const sessionResult = await db.auth.getSession();
  if (sessionResult.error) throw sessionResult.error;
  const token = sessionResult.data?.session?.access_token;
  if (!token) throw new Error("მეტამონაცემების მოსაძებნად ადმინისტრატორის ანგარიშში ხელახლა შედი.");
  const result = await db.functions.invoke("book-metadata", {
    body:payload,
    headers:{Authorization:"Bearer " + token}
  });
  if (result.error) {
    let detail = result.error.message || "მეტამონაცემების სერვისთან კავშირი ვერ დამყარდა.";
    try {
      const response = result.error.context;
      const body = response?.clone ? await response.clone().json() : await response?.json?.();
      if (body?.error) detail = body.error;
    } catch (_) {}
    throw new Error(detail);
  }
  if (result.data?.error) throw new Error(result.data.error);
  return result.data || {};
}
function renderBookMetadataResults(results) {
  const container = document.querySelector("#bookMetadataResults");
  if (!container) return;
  if (!results.length) {
    container.innerHTML = '<p class="metadata-empty">ამ მონაცემებით წიგნი ვერ მოიძებნა. სცადე ISBN ან სათაური ინგლისურად.</p>';
    return;
  }
  container.innerHTML = results.map((item,index) =>
    '<article class="metadata-result">' +
      (item.coverUrl ? '<img class="metadata-result-cover" src="' + escapeHtml(item.coverUrl) + '" alt="">' : '<div class="metadata-result-cover metadata-result-cover-empty">✦</div>') +
      '<div class="metadata-result-info">' +
        '<b>' + escapeHtml(item.title || "უსათაურო წიგნი") + '</b>' +
        '<small>' + escapeHtml((item.authors || []).join(", ") || "ავტორი მითითებული არ არის") + '</small>' +
        '<small>' + escapeHtml(item.sourceLabel || "") + (item.publishedDate ? " · " + escapeHtml(item.publishedDate) : "") + (item.publisher ? " · " + escapeHtml(item.publisher) : "") + '</small>' +
        '<div class="metadata-result-actions">' +
          (item.sourceUrl ? '<a href="' + escapeHtml(item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">წყაროს ნახვა ↗</a>' : '') +
          '<button type="button" class="secondary-btn" data-book-metadata-use="' + index + '">ამ მონაცემების გამოყენება</button>' +
        '</div>' +
      '</div></article>'
  ).join("");
}
async function searchBookMetadata() {
  if (!isAdmin || !adminUser || !db) return setMetadataLookupStatus("მეტამონაცემების მოძიება მხოლოდ ადმინისტრატორს შეუძლია.", true);
  const input = document.querySelector("#bookMetadataSearch");
  const button = document.querySelector("#bookMetadataSearchButton");
  const query = String(input?.value || "").trim();
  if (query.length < 2) return setMetadataLookupStatus("შეიყვანე ISBN ან მინიმუმ 2 სიმბოლოიანი სათაური.", true);
  const cacheKey = "gegaebooks.book-metadata.search.v1";
  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey) || "null");
    if (cached && String(cached.query || "").toLowerCase() === query.toLowerCase() &&
        Date.now() - cached.savedAt < 12 * 60 * 60 * 1000 && Array.isArray(cached.results)) {
      bookMetadataMatches = cached.results;
      renderBookMetadataResults(bookMetadataMatches);
      setMetadataLookupStatus("შედეგები ქეშიდან ჩაიტვირთა. წყაროები: Open Library და Google Books.");
      return;
    }
  } catch (_) {}
  button.disabled = true;
  button.textContent = "ვეძებ...";
  setMetadataLookupStatus("ვეძებ Open Library-სა და Google Books-ში...");
  document.querySelector("#bookMetadataResults").innerHTML = "";
  try {
    const data = await getMetadataFunctionData({action:"search", query});
    bookMetadataMatches = Array.isArray(data.results) ? data.results : [];
    renderBookMetadataResults(bookMetadataMatches);
    try { localStorage.setItem(cacheKey, JSON.stringify({query,results:bookMetadataMatches,savedAt:Date.now()})); } catch (_) {}
    const providers = (data.providers || []).filter(item => item.count > 0).map(item => item.label);
    setMetadataLookupStatus(bookMetadataMatches.length
      ? "მოიძებნა " + bookMetadataMatches.length + " შედეგი" + (providers.length ? " · " + providers.join(" / ") : "") + ". აირჩიე სწორი გამოცემა."
      : "შედეგი ვერ მოიძებნა. სცადე ISBN-ით ან სხვა სათაურით.");
  } catch (error) {
    console.error("Book metadata search failed:", error);
    setMetadataLookupStatus(error.message || "წიგნის მოძიება ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = "ინტერნეტში მოძებნა";
  }
}
async function translateBookDescription(automatic = false) {
  const field = document.querySelector('#uploadForm [name="description"]');
  const sourceText = String(field?.value || "").trim();
  if (!sourceText) {
    if (!automatic) setMetadataLookupStatus("თარგმნისთვის ჯერ აღწერა უნდა იყოს შევსებული.", true);
    return;
  }
  const georgianLetters = (sourceText.match(/[\u10A0-\u10FF]/g) || []).length;
  if (georgianLetters >= 3) {
    if (!automatic) setMetadataLookupStatus("აღწერა უკვე შეიცავს ქართულ ტექსტს.");
    return;
  }

  const button = document.querySelector("#translateBookDescription");
  button.disabled = true;
  button.textContent = "ითარგმნება...";
  setMetadataLookupStatus("აღწერა ქართულად ითარგმნება...");
  try {
    const data = await getMetadataFunctionData({action:"translate", text:sourceText});
    if (!data.translatedText) throw new Error("თარგმნილი ტექსტი ცარიელია.");
    field.value = data.translatedText;
    setMetadataLookupStatus("აღწერა ქართულად ითარგმნა. გამოქვეყნებამდე გადაამოწმე ტექსტი.");
  } catch (error) {
    console.error("Book description translation failed:", error);
    setMetadataLookupStatus((automatic ? "მონაცემები შეივსო, მაგრამ " : "") + (error.message || "თარგმნა ვერ მოხერხდა."), true);
  } finally {
    button.disabled = false;
    button.textContent = "აღწერის ქართულად თარგმნა";
  }
}


function normalizeBookMatchText(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}
function normalizeBookIsbn(value) {
  return String(value || "").toUpperCase().replace(/[^0-9X]/g, "");
}
function scoreBookDescriptionMatch(item, expected) {
  const candidateTitle = normalizeBookMatchText(item.title);
  const titleVariants = [...new Set([
    expected.title,
    ...(Array.isArray(expected.titleVariants) ? expected.titleVariants : [])
  ].map(normalizeBookMatchText).filter(Boolean))];
  const candidateAuthors = (item.authors || []).map(normalizeBookMatchText);
  const expectedAuthor = normalizeBookMatchText(expected.author);
  const candidateIsbn = normalizeBookIsbn(item.isbn);
  const expectedIsbn = normalizeBookIsbn(expected.isbn);
  let score = 0;

  if (expectedIsbn && candidateIsbn && expectedIsbn === candidateIsbn) score += 250;
  const titleScore = titleVariants.reduce((best, expectedTitle) => {
    if (candidateTitle === expectedTitle) return Math.max(best,110);
    if (candidateTitle && (candidateTitle.includes(expectedTitle) || expectedTitle.includes(candidateTitle))) {
      return Math.max(best,65);
    }
    const candidateWords = new Set(candidateTitle.split(" ").filter(word => word.length > 2));
    const expectedWords = expectedTitle.split(" ").filter(word => word.length > 2);
    if (candidateWords.size && expectedWords.length) {
      const matched = expectedWords.filter(word => candidateWords.has(word)).length;
      const overlap = matched / expectedWords.length;
      if (overlap >= .8) return Math.max(best,85);
      if (overlap >= .6) return Math.max(best,60);
    }
    return best;
  },0);
  score += titleScore;
  if (expectedAuthor && candidateAuthors.some(author =>
    author === expectedAuthor || author.includes(expectedAuthor) || expectedAuthor.includes(author)
  )) score += 45;

  const expectedYear = String(expected.year || "").trim();
  if (expectedYear && String(item.year || item.publishedDate || "").includes(expectedYear)) score += 5;
  return score;
}

async function translateEditBookDescription() {
  const form = document.querySelector("#editBookForm");
  const button = document.querySelector("#editTranslateBookDescription");
  const field = form?.elements?.description;
  const status = document.querySelector("#editBookDescriptionNotice");
  const report = (message, isError = false) => {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("hidden", !message);
    status.classList.toggle("error", isError);
  };

  if (!isAdmin || !adminUser || !db) {
    report("აღწერის თარგმნა მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }
  const sourceText = String(field?.value || "").trim();
  if (!sourceText) {
    report("ჯერ მოძებნე ან ჩაწერე წიგნის აღწერა.", true);
    return;
  }

  if (sourceText.length > 6000) {
    report("აღწერა ძალიან გრძელია თარგმნისთვის (მაქსიმუმ 6000 სიმბოლო).", true);
    return;
  }

  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "ითარგმნება...";
  report("აღწერა ქართულად ითარგმნება...");
  try {
    const data = await getMetadataFunctionData({action:"translate", text:sourceText});
    if (!data.translatedText) throw new Error("თარგმნილი ტექსტი ცარიელია.");
    field.value = data.translatedText;
    report("აღწერა ქართულად ითარგმნა. ცვლილებების შენახვამდე გადაამოწმე ტექსტი.");
  } catch (error) {
    console.error("Edit book description translation failed:", error);
    report(error.message || "აღწერის ქართულად თარგმნა ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

async function findEditBookDescription() {
  const form = document.querySelector("#editBookForm");
  const button = document.querySelector("#editFindBookDescription");
  const status = document.querySelector("#editBookDescriptionNotice");
  const sourceElement = document.querySelector("#editBookDescriptionSource");
  const field = form?.elements?.description;
  const report = (message, isError = false) => {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("hidden", !message);
    status.classList.toggle("error", isError);
  };

  if (!isAdmin || !adminUser || !db) {
    report("აღწერის მოძიება მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }
  const expected = {
    title: String(form?.elements?.title?.value || "").trim(),
    author: String(form?.elements?.author?.value || "").trim(),
    isbn: String(form?.elements?.isbn?.value || "").trim(),
    year: String(form?.elements?.year?.value || "").trim()
  };
  if (!expected.isbn && expected.title.length < 2) {
    report("აღწერის მოსაძებნად წიგნის სათაური ან ISBN შეავსე.", true);
    return;
  }
  const existingDescription = String(field?.value || "").trim();
  if (existingDescription && !window.confirm("აღწერის ველში უკვე არის ტექსტი. მოძიებული აღწერით ჩავანაცვლო?")) return;

  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "ვეძებ...";
  if (sourceElement) sourceElement.textContent = "";
  report("ვეძებ ამ წიგნის შესაბამის აღწერას Open Library-სა და Google Books-ში...");

  try {
    const queries = [];
    if (expected.isbn) queries.push(expected.isbn);
    const titleAuthorQuery = [expected.title, expected.author].filter(Boolean).join(" ").trim();
    if (titleAuthorQuery && !queries.some(query => query.toLowerCase() === titleAuthorQuery.toLowerCase())) {
      queries.push(titleAuthorQuery);
    }

    const combined = new Map();
    let translatedTitle = "";
    let translationWarning = "";
    for (const query of queries) {
      const data = await getMetadataFunctionData({action:"search", query});
      if (query === expected.title && data.translatedQuery) translatedTitle = String(data.translatedQuery);
      if (data.translationWarning) translationWarning = String(data.translationWarning);
      for (const item of (Array.isArray(data.results) ? data.results : [])) {
        const key = String(item.id || item.sourceUrl || (item.title + "|" + (item.authors || []).join(",")));
        const previous = combined.get(key);
        if (!previous || (!previous.description && item.description)) combined.set(key, item);
      }
      const best = [...combined.values()]
        .filter(item => String(item.description || "").trim())
        .map(item => ({item, score:scoreBookDescriptionMatch(item, expected)}))
        .sort((a,b) => b.score - a.score)[0];
      if (best && ((expected.isbn && normalizeBookIsbn(best.item.isbn) === normalizeBookIsbn(expected.isbn)) ||
          best.score >= 100)) break;
    }

    const best = [...combined.values()]
      .filter(item => String(item.description || "").trim())
      .map(item => ({item, score:scoreBookDescriptionMatch(item, expected)}))
      .sort((a,b) => b.score - a.score)[0];

    if (!best || !((expected.isbn && normalizeBookIsbn(best.item.isbn) === normalizeBookIsbn(expected.isbn)) || best.score >= 100)) {
      throw new Error("ამ სათაურისა და ავტორის შესაბამისი აღწერა ვერ მოიძებნა. გადაამოწმე ISBN ან სცადე სათაურის ინგლისურად მითითება.");
    }

    field.value = String(best.item.description).trim();
    if (sourceElement) {
      sourceElement.innerHTML = best.item.sourceUrl
        ? 'აღწერის წყარო: <a href="' + escapeHtml(best.item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(best.item.sourceLabel || best.item.source || "წყაროს ნახვა") + ' ↗</a>'
        : "აღწერის წყარო: " + escapeHtml(best.item.sourceLabel || best.item.source || "მონაცემთა ბაზა");
    }
    report("წიგნის შესაბამისი აღწერა მოიძებნა და ველში დაემატა. შენახვამდე გადაამოწმე ტექსტი.");
  } catch (error) {
    console.error("Book description lookup failed:", error);
    report(error.message || "წიგნის აღწერის მოძიება ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}


function setPhysicalBookMetadataStatus(message, isError = false) {
  const status = document.querySelector("#physicalBookMetadataNotice");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
  status.classList.toggle("hidden", !message);
}

function clearPhysicalBookMetadataLookup() {
  physicalBookMetadataMatches = [];
  const results = document.querySelector("#physicalBookMetadataResults");
  if (results) results.innerHTML = "";
  setPhysicalBookMetadataStatus("");
  const button = document.querySelector("#physicalBookFindMetadata");
  if (button) {
    button.disabled = false;
    button.textContent = "მოძებნა";
  }
}

function renderPhysicalBookMetadataResults(results) {
  const container = document.querySelector("#physicalBookMetadataResults");
  if (!container) return;
  container.innerHTML = results.map((item, index) => {
    const authors = Array.isArray(item.authors) ? item.authors.join(", ") : String(item.authors || "");
    const details = [
      item.year || item.publishedDate || "",
      item.publisher || "",
      item.pageCount ? String(item.pageCount) + " გვ." : "",
      item.sourceLabel || item.source || ""
    ].filter(Boolean).join(" · ");
    const cover = item.coverUrl
      ? '<img class="metadata-result-cover" src="' + escapeHtml(item.coverUrl) + '" alt="" loading="lazy">'
      : '<div class="metadata-result-cover metadata-result-cover-empty">✦</div>';
    const source = item.sourceUrl
      ? '<a href="' + escapeHtml(item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">წყაროს ნახვა ↗</a>'
      : "";
    return '<article class="metadata-result physical-metadata-result">' +
      cover +
      '<div class="metadata-result-info">' +
        '<b>' + escapeHtml(item.title || "უსათაურო წიგნი") + '</b>' +
        '<small>' + escapeHtml(authors || "ავტორი მითითებული არ არის") + '</small>' +
        '<small>' + escapeHtml(details) + '</small>' +
        '<div class="metadata-result-actions">' + source +
          '<button type="button" class="secondary-btn" data-physical-metadata-use="' + index + '">' +
            (index === 0 ? "ამ მონაცემების თავიდან გამოყენება" : "ამ გამოცემის გამოყენება") +
          '</button>' +
        '</div>' +
      '</div></article>';
  }).join("");
}

function physicalBookLanguageFromCode(value) {
  const code = String(value || "").trim().toLowerCase().split(/[,\s]+/)[0];
  const languages = {
    ka:"ქართული", kat:"ქართული", geo:"ქართული",
    en:"ინგლისური", eng:"ინგლისური",
    ru:"რუსული", rus:"რუსული",
    de:"გერმანული", ger:"გერმანული", deu:"გერმანული",
    fr:"ფრანგული", fre:"ფრანგული", fra:"ფრანგული",
    es:"ესპანური", spa:"ესპანური",
    it:"იტალიური", ita:"იტალიური",
    pt:"პორტუგალიური", por:"პორტუგალიური",
    ja:"იაპონური", jpn:"იაპონური",
    zh:"ჩინური", chi:"ჩინური", zho:"ჩინური",
    uk:"უკრაინული", ukr:"უკრაინული",
    tr:"თურქული", tur:"თურქული",
    pl:"პოლონური", pol:"პოლონური",
    el:"ბერძნული", ell:"ბერძნული",
    nl:"ნიდერლანდური", nld:"ნიდერლანდური", dut:"ნიდერლანდური",
    sv:"შვედური", swe:"შვედური",
    ko:"კორეული", kor:"კორეული",
    ar:"არაბული", ara:"არაბული",
    he:"ებრაული", heb:"ებრაული",
    hi:"ჰინდი", hin:"ჰინდი"
  };
  return languages[code] || "";
}

function physicalBookGenreFromMetadata(categories) {
  const values = Array.isArray(categories) ? categories : [categories || ""];
  const text = values.join(" ").toLowerCase();
  if (/horror|ghost|supernatural|საშინელ/.test(text)) return "საშინელებათა";
  if (/adventure|travel|სათავგადასავლ/.test(text)) return "სათავგადასავლო";
  if (/romance|love story|რომანტიკ/.test(text)) return "რომანტიკა";
  if (/history|historical|ისტორიულ/.test(text)) return "ისტორიული";
  if (/biograph|memoir|ბიოგრაფ/.test(text)) return "ბიოგრაფია";
  if (/poetry|poem|პოეზ/.test(text)) return "პოეზია";
  if (/classic|classics|კლასიკ/.test(text)) return "კლასიკა";
  const mapped = metadataGenre(values);
  return mapped !== "სხვა" ? mapped : "";
}

function applyPhysicalBookMetadata(item, force = false) {
  const form = document.querySelector("#physicalBookForm");
  if (!form || !item) return [];
  const populated = [];
  const setValue = (field, value, label, allowExisting = force) => {
    const text = value === null || value === undefined ? "" : String(value).trim();
    if (!field || !text || (!allowExisting && String(field.value || "").trim())) return;
    if (field.id === "physicalBookPublisher") ensurePhysicalBookPublisherOption(text, "მონაცემებიდან");
    field.value = text;
    field.dispatchEvent(new Event("input", {bubbles:true}));
    field.dispatchEvent(new Event("change", {bubbles:true}));
    populated.push(label);
  };

  const authors = Array.isArray(item.authors) ? item.authors.join(", ") : String(item.authors || "");
  setValue(form.elements.author, authors, "ავტორი");
  const yearText = String(item.year || item.publishedDate || "").match(/\b(1[5-9]\d{2}|20\d{2}|21\d{2})\b/)?.[1] || "";
  setValue(form.elements.year, yearText, "გამოცემის წელი");
  const pages = Number(item.pageCount);
  if (Number.isSafeInteger(pages) && pages > 0) setValue(form.elements.pageCount, String(pages), "გვერდების რაოდენობა");
  setValue(form.elements.publisher, item.publisher, "გამომცემლობა");
  setValue(form.elements.coverUrl, item.coverUrl, "ყდის სურათი");
  setValue(form.elements.description, String(item.description || "").slice(0,3000), "აღწერა");

  const genre = physicalBookGenreFromMetadata(item.categories);
  if (genre) {
    const options = [...form.elements.genre.options].map(option => option.value);
    if (options.includes(genre)) {
      if (force || form.elements.genre.value === "ფანტასტიკა") {
        form.elements.genre.value = genre;
        form.elements.genreCustom.value = "";
        populated.push("ჟანრი");
      }
    }
  }

  const languageName = physicalBookLanguageFromCode(item.language);
  if (languageName) {
    const simpleLanguages = [...form.elements.language.options].map(option => option.value);
    if (simpleLanguages.includes(languageName)) {
      if (force || form.elements.language.value === "ქართული") {
        form.elements.language.value = languageName;
        form.elements.languageCustom.value = "";
        populated.push("გამოცემის ენა");
      }
    } else if (force || form.elements.language.value === "ქართული") {
      form.elements.language.value = "სხვა";
      form.elements.languageCustom.value = languageName;
      populated.push("გამოცემის ენა");
    }
    togglePhysicalBookCustomFields();
  }

  if (item.seriesName) setValue(form.elements.seriesName, item.seriesName, "წიგნების სერია");
  if (item.seriesNumber) setValue(form.elements.seriesNumber, item.seriesNumber, "სერიის ნომერი");
  return populated;
}

async function searchPhysicalBookMetadata() {
  const form = document.querySelector("#physicalBookForm");
  const button = document.querySelector("#physicalBookFindMetadata");
  const resultsElement = document.querySelector("#physicalBookMetadataResults");
  if (!isAdmin || !adminUser || !db) {
    setPhysicalBookMetadataStatus("წიგნის მოძიება მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }

  const expected = {
    title:String(form?.elements?.title?.value || "").trim(),
    author:String(form?.elements?.author?.value || "").trim(),
    year:String(form?.elements?.year?.value || "").trim()
  };
  if (expected.title.length < 2) {
    setPhysicalBookMetadataStatus("ჯერ შეიყვანე წიგნის სათაური (მინიმუმ 2 სიმბოლო).", true);
    form?.elements?.title?.focus();
    return;
  }

  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "ვეძებ...";
  if (resultsElement) resultsElement.innerHTML = "";
  const hasGeorgianTitle = /[\u10A0-\u10FF]/.test(expected.title);
  setPhysicalBookMetadataStatus(hasGeorgianTitle
    ? "ვეძებ ქართულ სათაურს და ავტომატურად ვამოწმებ მის ინგლისურ ვარიანტსაც Open Library-სა და Google Books-ში..."
    : "ვეძებ წიგნს Open Library-სა და Google Books-ში...");

  try {
    const queries = [expected.title];
    const titleAuthorQuery = [expected.title, expected.author].filter(Boolean).join(" ").trim();
    if (expected.author && titleAuthorQuery.toLocaleLowerCase() !== expected.title.toLocaleLowerCase()) {
      queries.push(titleAuthorQuery);
    }

    const combined = new Map();
    let translatedTitle = "";
    let translationWarning = "";
    for (const query of queries) {
      const data = await getMetadataFunctionData({action:"search", query});
      if (query === expected.title && data.translatedQuery) translatedTitle = String(data.translatedQuery);
      if (data.translationWarning) translationWarning = String(data.translationWarning);
      for (const item of (Array.isArray(data.results) ? data.results : [])) {
        const authors = Array.isArray(item.authors) ? item.authors.join(", ") : String(item.authors || "");
        const key = [
          normalizeBookMatchText(item.title),
          normalizeBookMatchText(authors),
          String(item.year || item.publishedDate || ""),
          normalizeBookIsbn(item.isbn)
        ].join("|");
        const previous = combined.get(key);
        const completeness = candidate => [
          candidate.authors?.length,
          candidate.year || candidate.publishedDate,
          candidate.publisher,
          candidate.pageCount,
          candidate.language,
          candidate.coverUrl,
          candidate.description
        ].filter(Boolean).length;
        if (!previous || completeness(item) > completeness(previous)) combined.set(key, item);
      }
      const matchExpected = {...expected,titleVariants:translatedTitle ? [translatedTitle] : []};
      const rankedSoFar = [...combined.values()]
        .map(item => ({item, score:scoreBookDescriptionMatch(item, matchExpected) +
          (expected.author && !(item.authors || []).some(author =>
            normalizeBookMatchText(author).includes(normalizeBookMatchText(expected.author)) ||
            normalizeBookMatchText(expected.author).includes(normalizeBookMatchText(author))
          ) ? -35 : 0)
        }))
        .sort((a,b) => b.score - a.score);
      if (rankedSoFar[0]?.score >= 100) break;
    }

    const matchExpected = {...expected,titleVariants:translatedTitle ? [translatedTitle] : []};
    const ranked = [...combined.values()]
      .map(item => ({item, score:scoreBookDescriptionMatch(item, matchExpected) +
        (expected.author && !(item.authors || []).some(author =>
          normalizeBookMatchText(author).includes(normalizeBookMatchText(expected.author)) ||
          normalizeBookMatchText(expected.author).includes(normalizeBookMatchText(author))
        ) ? -35 : 0)
      }))
      .sort((a,b) => b.score - a.score);
    physicalBookMetadataMatches = ranked.slice(0,8).map(entry => entry.item);

    if (!physicalBookMetadataMatches.length || ranked[0].score < 65) {
      renderPhysicalBookMetadataResults([]);
      setPhysicalBookMetadataStatus(
        "ამ სათაურით შესაბამისი წიგნი ვერ მოიძებნა. სცადე ავტორის დამატება ან გამოცემის წლის მითითება." +
        (translationWarning ? " " + translationWarning : ""),
        true
      );
      return;
    }

    renderPhysicalBookMetadataResults(physicalBookMetadataMatches);
    const filled = applyPhysicalBookMetadata(physicalBookMetadataMatches[0], false);
    const selected = physicalBookMetadataMatches[0];
    const source = selected.sourceLabel || selected.source || "მონაცემთა ბაზა";
    setPhysicalBookMetadataStatus(
      "მოიძებნა: " + (selected.title || expected.title) +
      (selected.authors?.length ? " — " + selected.authors.join(", ") : "") +
      (translatedTitle ? ". ქართული სათაური ავტომატურად გადამოწმდა ინგლისური ვარიანტით („" + translatedTitle + "“)" : "") +
      ". ავტომატურად შეივსო: " + (filled.length ? filled.join(", ") : "ახალი ველი არ შევსებულა — არსებული მონაცემები შენარჩუნდა") +
      ". წყარო: " + source + ". გადაამოწმე მონაცემები; ქვემოთ სხვა გამოცემის არჩევაც შეგიძლია." +
      (translationWarning ? " " + translationWarning : "")
    );
  } catch (error) {
    console.error("Physical book metadata search failed:", error);
    setPhysicalBookMetadataStatus(error.message || "წიგნის მოძიება ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel || "მოძებნა";
  }
}

function usePhysicalBookMetadata(index) {
  const item = physicalBookMetadataMatches[Number(index)];
  if (!item) return;
  const filled = applyPhysicalBookMetadata(item, true);
  const source = item.sourceLabel || item.source || "მონაცემთა ბაზა";
  setPhysicalBookMetadataStatus(
    "არჩეული გამოცემის მონაცემები განახლდა. შეიცვალა: " +
    (filled.length ? filled.join(", ") : "მონაცემები უცვლელი დარჩა") +
    ". წყარო: " + source + "."
  );
}

function setPhysicalBookDescriptionStatus(message, isError = false) {
  const status = document.querySelector("#physicalBookDescriptionNotice");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
  status.classList.toggle("hidden", !message);
}

function clearPhysicalBookDescriptionLookup() {
  physicalBookDescriptionMatches = [];
  clearPhysicalBookMetadataLookup();
  const results = document.querySelector("#physicalBookDescriptionResults");
  if (results) results.innerHTML = "";
  setPhysicalBookDescriptionStatus("");
  const findButton = document.querySelector("#physicalBookFindDescription");
  if (findButton) {
    findButton.disabled = false;
    findButton.textContent = "აღწერის მოძებნა";
  }
  const translateButton = document.querySelector("#physicalBookTranslateDescription");
  if (translateButton) {
    translateButton.disabled = false;
    translateButton.textContent = "აღწერის ქართულად თარგმნა";
  }
}

function renderPhysicalBookDescriptionResults(results) {
  const container = document.querySelector("#physicalBookDescriptionResults");
  if (!container) return;
  if (!results.length) {
    container.innerHTML = '<p class="metadata-empty">აღწერიანი შედეგი ვერ მოიძებნა. სცადე სათაურის ინგლისურად მითითება.</p>';
    return;
  }
  container.innerHTML = results.map((item, index) => {
    const authors = Array.isArray(item.authors) ? item.authors.join(", ") : String(item.authors || "");
    const excerpt = String(item.description || "").trim();
    const cover = item.coverUrl
      ? '<img class="metadata-result-cover" src="' + escapeHtml(item.coverUrl) + '" alt="">'
      : '<div class="metadata-result-cover metadata-result-cover-empty">✦</div>';
    const source = item.sourceUrl
      ? '<a href="' + escapeHtml(item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">წყაროს ნახვა ↗</a>'
      : "";
    return '<article class="metadata-result physical-description-result">' +
      cover +
      '<div class="metadata-result-info">' +
        '<b>' + escapeHtml(item.title || "უსათაურო წიგნი") + '</b>' +
        '<small>' + escapeHtml(authors || "ავტორი მითითებული არ არის") + '</small>' +
        '<small>' + escapeHtml(item.sourceLabel || item.source || "მონაცემთა ბაზა") +
          (item.publishedDate ? " · " + escapeHtml(item.publishedDate) : "") + '</small>' +
        '<p class="physical-description-excerpt">' + escapeHtml(excerpt.slice(0, 230)) +
          (excerpt.length > 230 ? "…" : "") + '</p>' +
        '<div class="metadata-result-actions">' + source +
          '<button type="button" class="secondary-btn" data-physical-description-use="' + index + '">ამ აღწერის გამოყენება</button>' +
        '</div>' +
      '</div></article>';
  }).join("");
}

async function searchPhysicalBookDescription() {
  const form = document.querySelector("#physicalBookForm");
  const button = document.querySelector("#physicalBookFindDescription");
  const resultsElement = document.querySelector("#physicalBookDescriptionResults");
  if (!isAdmin || !adminUser || !db) {
    setPhysicalBookDescriptionStatus("აღწერის მოძიება მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }
  const expected = {
    title:String(form?.elements?.title?.value || "").trim(),
    author:String(form?.elements?.author?.value || "").trim(),
    year:String(form?.elements?.year?.value || "").trim()
  };
  if (expected.title.length < 2) {
    setPhysicalBookDescriptionStatus("ჯერ შეავსე წიგნის სათაური (მინიმუმ 2 სიმბოლო).", true);
    form?.elements?.title?.focus();
    return;
  }
  button.disabled = true;
  button.textContent = "ვეძებ...";
  if (resultsElement) resultsElement.innerHTML = "";
  const hasGeorgianTitle = /[\u10A0-\u10FF]/.test(expected.title);
  setPhysicalBookDescriptionStatus(hasGeorgianTitle
    ? "ვეძებ აღწერას ქართული სათაურით და მის ინგლისურ ვარიანტსაც ვამოწმებ..."
    : "ვეძებ წიგნის აღწერას Open Library-სა და Google Books-ში...");

  try {
    const queries = [expected.title];
    const titleAuthorQuery = [expected.title, expected.author].filter(Boolean).join(" ").trim();
    if (titleAuthorQuery && titleAuthorQuery.toLowerCase() !== expected.title.toLowerCase()) {
      queries.push(titleAuthorQuery);
    }
    const combined = new Map();
    for (const query of queries) {
      const data = await getMetadataFunctionData({action:"search", query});
      for (const item of (Array.isArray(data.results) ? data.results : [])) {
        const key = String(item.id || item.sourceUrl || (item.title + "|" + ((item.authors || []).join ? item.authors.join(",") : item.authors || "")));
        const previous = combined.get(key);
        if (!previous || (!previous.description && item.description)) combined.set(key, item);
      }
      const matchExpected = {...expected,titleVariants:translatedTitle ? [translatedTitle] : []};
      const rankedSoFar = [...combined.values()]
        .filter(item => String(item.description || "").trim())
        .map(item => ({item, score:scoreBookDescriptionMatch(item, matchExpected)}))
        .sort((a,b) => b.score - a.score);
      if (rankedSoFar.some(entry => entry.score >= 100)) break;
    }

    const matchExpected = {...expected,titleVariants:translatedTitle ? [translatedTitle] : []};
    const ranked = [...combined.values()]
      .filter(item => String(item.description || "").trim())
      .map(item => ({item, score:scoreBookDescriptionMatch(item, matchExpected)}))
      .sort((a,b) => b.score - a.score);
    physicalBookDescriptionMatches = ranked.slice(0, 8).map(entry => entry.item);
    renderPhysicalBookDescriptionResults(physicalBookDescriptionMatches);
    if (!physicalBookDescriptionMatches.length) {
      setPhysicalBookDescriptionStatus(
        "ამ სათაურით აღწერა ვერ მოიძებნა. სცადე ავტორის დამატება." + (translationWarning ? " " + translationWarning : ""),
        true
      );
    } else {
      setPhysicalBookDescriptionStatus("მოიძებნა " + physicalBookDescriptionMatches.length + " აღწერა. აირჩიე შესაბამისი გამოცემა — აღწერა ქვემოთ მოცემულ ველში ჩაიწერება.");
    }
  } catch (error) {
    console.error("Physical book description lookup failed:", error);
    setPhysicalBookDescriptionStatus(error.message || "წიგნის აღწერის მოძიება ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = "აღწერის მოძებნა";
  }
}

function usePhysicalBookDescription(index) {
  const item = physicalBookDescriptionMatches[Number(index)];
  const form = document.querySelector("#physicalBookForm");
  const field = form?.elements?.description;
  if (!item?.description || !field) return;
  const currentText = String(field.value || "").trim();
  if (currentText && currentText !== String(item.description).trim() &&
      !window.confirm("აღწერის ველში არსებული ტექსტი ჩანაცვლდეს მოძიებული აღწერით?")) return;
  field.value = String(item.description).trim();
  field.dispatchEvent(new Event("input", {bubbles:true}));
  const source = item.sourceLabel || item.source || "მონაცემთა ბაზა";
  setPhysicalBookDescriptionStatus("აღწერა დაემატა ველში. წყარო: " + source + ". საჭიროების შემთხვევაში გადაამოწმე და შემდეგ ქართულად თარგმნე.");
}

async function translatePhysicalBookDescription() {
  const form = document.querySelector("#physicalBookForm");
  const button = document.querySelector("#physicalBookTranslateDescription");
  const field = form?.elements?.description;
  if (!isAdmin || !adminUser || !db) {
    setPhysicalBookDescriptionStatus("აღწერის თარგმნა მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }
  const sourceText = String(field?.value || "").trim();
  if (!sourceText) {
    setPhysicalBookDescriptionStatus("ჯერ მოძებნე ან ჩაწერე წიგნის აღწერა.", true);
    field?.focus();
    return;
  }
  if (sourceText.length > 6000) {
    setPhysicalBookDescriptionStatus("აღწერა ძალიან გრძელია თარგმნისთვის (მაქსიმუმ 6000 სიმბოლო).", true);
    return;
  }

  button.disabled = true;
  button.textContent = "ითარგმნება...";
  setPhysicalBookDescriptionStatus("აღწერა ქართულად ითარგმნება...");
  try {
    const data = await getMetadataFunctionData({action:"translate", text:sourceText});
    if (!data.translatedText) throw new Error("თარგმნილი ტექსტი ცარიელია.");
    field.value = data.translatedText;
    field.dispatchEvent(new Event("input", {bubbles:true}));
    setPhysicalBookDescriptionStatus("აღწერა ქართულად ითარგმნა. შენახვამდე გადაამოწმე ტექსტი.");
  } catch (error) {
    console.error("Physical book description translation failed:", error);
    setPhysicalBookDescriptionStatus(error.message || "აღწერის ქართულად თარგმნა ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = "აღწერის ქართულად თარგმნა";
  }
}

async function translateBookField(button) {
  const formId = button.dataset.translateForm;
  const fieldName = button.dataset.translateField;
  const fieldLabel = button.dataset.translateLabel || "ველი";
  const form = document.getElementById(formId);
  const field = form?.elements?.namedItem(fieldName);
  const isEditForm = formId === "editBookForm";
  const isPhysicalBookForm = formId === "physicalBookForm";
  const editStatus = document.querySelector("#editBookTranslationNotice");
  const physicalStatus = document.querySelector("#physicalBookTranslationNotice");
  const report = (message, isError = false) => {
    const status = isPhysicalBookForm ? physicalStatus : (isEditForm ? editStatus : null);
    if (status) {
      status.textContent = message;
      status.classList.toggle("hidden", !message);
      status.classList.toggle("error", isError);
    } else if (!isPhysicalBookForm && !isEditForm) {
      setMetadataLookupStatus(message, isError);
    }
  };

  if (!isAdmin || !adminUser || !db) {
    report("თარგმნა მხოლოდ ადმინისტრატორს შეუძლია.", true);
    return;
  }
  const sourceText = String(field?.value || "").trim();
  if (!sourceText) {
    report("ჯერ შეავსე " + fieldLabel + ".", true);
    return;
  }
  const georgianLetters = (sourceText.match(/[\u10A0-\u10FF]/g) || []).length;
  if (georgianLetters >= 2) {
    report(fieldLabel + " უკვე შეიცავს ქართულ ტექსტს. საჭიროების შემთხვევაში გადაამოწმე ხელით.");
    return;
  }

  const defaultLabel = button.dataset.defaultLabel || button.textContent;
  button.dataset.defaultLabel = defaultLabel;
  button.disabled = true;
  button.textContent = "ითარგმნება...";
  report(fieldLabel + " ქართულად ითარგმნება...");
  try {
    const data = await getMetadataFunctionData({action:"translate", text:sourceText});
    if (!data.translatedText) throw new Error("თარგმნილი ტექსტი ცარიელია.");
    field.value = data.translatedText;
    field.dispatchEvent(new Event("input", {bubbles:true}));
    field.dispatchEvent(new Event("change", {bubbles:true}));
    report(fieldLabel + " ქართულად ითარგმნა. შენახვამდე გადაამოწმე მართლწერა და სახელის ფორმა.");
  } catch (error) {
    console.error("Book field translation failed:", error);
    report(error.message || fieldLabel + "-ის თარგმნა ვერ მოხერხდა.", true);
  } finally {
    button.disabled = false;
    button.textContent = defaultLabel;
  }
}

async function useBookMetadata(index) {
  const item = bookMetadataMatches[Number(index)];
  if (!item) return;
  const form = document.querySelector("#uploadForm");
  form.elements.title.value = item.title || "";
  form.elements.author.value = (item.authors || []).join(", ");
  form.elements.genre.value = metadataGenre(item.categories);
  form.elements.year.value = item.year || "";
  form.elements.publishedDate.value = item.publishedDate || "";
  form.elements.pageCount.value = item.pageCount || "";
  form.elements.publisher.value = item.publisher || "";
  form.elements.isbn.value = item.isbn || "";
  form.elements.language.value = normalizePublicationLanguage(item.language);
  form.elements.metadataSource.value = item.source || "";
  form.elements.metadataSourceUrl.value = item.sourceUrl || "";
  form.elements.coverUrl.value = item.coverUrl || "";
  const source = document.querySelector("#bookMetadataSelectedSource");
  if (source) source.innerHTML = item.sourceUrl
    ? 'მონაცემების წყარო: <a href="' + escapeHtml(item.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.sourceLabel || "წყაროს ნახვა") + ' ↗</a>'
    : "";
  const preview = document.querySelector("#addMetadataCoverPreview");
  const previewWrap = document.querySelector("#addMetadataCoverPreviewWrap");
  if (preview && previewWrap) {
    if (item.coverUrl) { preview.src = item.coverUrl; previewWrap.classList.remove("hidden"); }
    else { preview.removeAttribute("src"); previewWrap.classList.add("hidden"); }
  }
  checkAdminBookDuplicate(form);
  if (item.description) {
    form.elements.description.value = item.description;
    await translateBookDescription(true);
  } else {
    setMetadataLookupStatus("მონაცემები შეივსო, მაგრამ ამ წყაროში აღწერა არ იყო. შეგიძლია ხელით ჩაწერო.");
  }
}

function renderAdminBookPagination(totalItems) {
  const pagination = document.querySelector("#adminBookPagination");
  if (!pagination) return;

  const totalPages = Math.ceil(totalItems / ADMIN_BOOKS_PAGE_SIZE);
  adminBookCurrentPage = Math.max(1, Math.min(adminBookCurrentPage, Math.max(1, totalPages)));

  if (totalPages <= 1) {
    pagination.innerHTML = "";
    pagination.classList.add("hidden");
    return;
  }

  const pages = [...new Set([
    1,
    totalPages,
    adminBookCurrentPage - 1,
    adminBookCurrentPage,
    adminBookCurrentPage + 1
  ].filter(page => page >= 1 && page <= totalPages))].sort((a, b) => a - b);

  const pageItems = [];
  pages.forEach((page, index) => {
    if (index && page - pages[index - 1] > 1) {
      pageItems.push('<span class="catalog-pagination-ellipsis" aria-hidden="true">…</span>');
    }
    pageItems.push(`<button class="catalog-page-number ${page === adminBookCurrentPage ? "active" : ""}"
      type="button" data-admin-book-page="${page}" ${page === adminBookCurrentPage ? 'aria-current="page"' : ""}
      aria-label="წიგნების სიის გვერდი ${page}">${page}</button>`);
  });

  pagination.innerHTML = `
    <button class="catalog-page-arrow" type="button" data-admin-book-page="${adminBookCurrentPage - 1}"
      ${adminBookCurrentPage === 1 ? "disabled" : ""} aria-label="წიგნების წინა გვერდი">← წინა</button>
    <div class="catalog-page-numbers">${pageItems.join("")}</div>
    <button class="catalog-page-arrow" type="button" data-admin-book-page="${adminBookCurrentPage + 1}"
      ${adminBookCurrentPage === totalPages ? "disabled" : ""} aria-label="წიგნების შემდეგი გვერდი">შემდეგი →</button>`;
  pagination.classList.remove("hidden");
}


const catalogAuditLabels = {
  cover:"ყდა არ არის მითითებული",file:"წიგნის PDF / EPUB ფაილი არ არის მიბმული",
  description:"აღწერა არ არის შევსებული",genre:"ჟანრი არ არის მითითებული",
  page_count:"გვერდების რაოდენობა არ არის მითითებული",draft:"წიგნი ჯერ არ არის გამოქვეყნებული"
};
function getCatalogAuditIssues(book) {
  const issues = [];
  if (!book.coverUrl) issues.push("cover");
  if (!book.filePath) issues.push("file");
  if (!String(book.description || "").trim()) issues.push("description");
  if (!String(book.genre || "").trim() || book.genre === "სხვა") issues.push("genre");
  if (!Number(book.pageCount)) issues.push("page_count");
  if (!book.isPublished) issues.push("draft");
  return issues;
}
function renderCatalogAudit() {
  const summary = document.querySelector("#catalogAuditSummary");
  const host = document.querySelector("#catalogAuditList");
  const status = document.querySelector("#catalogAuditStatus");
  if (!summary || !host) return;
  const reports = books.filter(book => !book.demo).map(book => ({book,issues:getCatalogAuditIssues(book)}));
  const published = reports.filter(row => row.book.isPublished).length;
  const drafts = reports.length - published;
  const incomplete = reports.filter(row => row.issues.length > 0).length;
  const critical = reports.filter(row => row.issues.includes("file")).length;
  summary.innerHTML =
    '<article><b>' + reports.length + '</b><small>სულ წიგნი</small></article>' +
    '<article><b>' + published + '</b><small>გამოქვეყნებული</small></article>' +
    '<article><b>' + drafts + '</b><small>დრაფტი</small></article>' +
    '<article><b>' + incomplete + '</b><small>შესამოწმებელი</small></article>' +
    '<article><b>' + critical + '</b><small>ფაილის გარეშე</small></article>';
  const filter = catalogAuditFilter || "all";
  const filtered = reports.filter(row => filter === "all" ? row.issues.length > 0 :
    filter === "draft" ? !row.book.isPublished : row.issues.includes(filter));
  if (status) status.textContent = "შემოწმებულია " + reports.length + " წიგნი · აღმოჩენილია " + incomplete + " ჩანაწერი, რომელიც ყურადღებას საჭიროებს.";
  host.innerHTML = filtered.length ? filtered.map(row => {
    const book = row.book;
    const chips = row.issues.map(key => '<span class="catalog-audit-chip">' + catalogAuditLabels[key] + '</span>').join("");
    return '<article class="catalog-audit-item"><div><b>' + escapeHtml(book.title) + '</b><small>' +
      escapeHtml(book.author) + ' · ' + (book.isPublished ? 'გამოქვეყნებული' : 'დრაფტი') +
      '</small><div class="catalog-audit-chips">' + chips + '</div></div><button class="secondary-btn" type="button" data-catalog-audit-edit="' +
      escapeHtml(book.id) + '">შესწორება ↗</button></article>';
  }).join("") : '<p class="shelf-empty">' + (filter === "all" ? "კატალოგში ხარვეზიანი ჩანაწერები არ არის." : "არჩეული ტიპის ჩანაწერი ვერ მოიძებნა.") + '</p>';
}
function loadCatalogAudit() {
  if (!isAdmin) return;
  catalogAuditFilter = document.querySelector("#catalogAuditFilter")?.value || "all";
  renderCatalogAudit();
}
function renderAdminBooks() {
  const list = document.querySelector("#adminBookList");
  const searchInput = document.querySelector("#adminBookSearch");
  if (!list) return;
  const query = String(searchInput?.value || "").trim().toLocaleLowerCase("ka");
  const statusFilter = document.querySelector("#adminBookStatusFilter")?.value || "all";
  const filteredBooks = books.filter(book => {
    const searchableText = [
      book.title, book.author, book.genre, book.seriesName,
      book.seriesNumber, book.year, book.publisher, book.isbn
    ].filter(value => value !== null && value !== undefined && String(value).trim() !== "")
      .join(" ").toLocaleLowerCase("ka");
    if (query && !searchableText.includes(query)) return false;
    if (statusFilter === "published" && !book.isPublished) return false;
    if (statusFilter === "draft" && book.isPublished) return false;
    if (statusFilter === "no-cover" && book.coverUrl) return false;
    if (statusFilter === "incomplete" && book.title && book.author && book.genre && book.year && book.pageCount && book.description && book.coverUrl) return false;
    return true;
  });
  const count = document.querySelector("#adminBookSearchCount");
  if (count) count.textContent = query || statusFilter !== "all"
    ? `ნაპოვნია ${filteredBooks.length} / ${books.length} წიგნი`
    : `სულ ${books.length} წიგნი`;

  const pageSizeControl = document.querySelector("#adminBookPageSize");
  if (pageSizeControl) pageSizeControl.value = String(ADMIN_BOOKS_PAGE_SIZE);
  const totalPages = Math.ceil(filteredBooks.length / ADMIN_BOOKS_PAGE_SIZE);
  adminBookCurrentPage = Math.max(1, Math.min(adminBookCurrentPage, Math.max(1, totalPages)));
  const pageStart = (adminBookCurrentPage - 1) * ADMIN_BOOKS_PAGE_SIZE;
  const visibleBooks = filteredBooks.slice(pageStart, pageStart + ADMIN_BOOKS_PAGE_SIZE);
  renderAdminBookPagination(filteredBooks.length);

  list.innerHTML = visibleBooks.map(book => {
    const id = escapeHtml(book.id);
    const selected = adminBookSelectedIds.has(String(book.id)) ? " checked" : "";
    return `
      <div class="admin-book-row" data-admin-book-row="${id}">
        <input type="checkbox" data-admin-book-select="${id}" aria-label="მონიშნე წიგნი: ${escapeHtml(book.title)}"${selected}>
        ${book.coverUrl
          ? `<img class="mini-cover" src="${escapeHtml(book.coverUrl)}" alt="">`
          : `<div class="mini-cover ${escapeHtml(book.tone || "")}" style="display:grid;place-items:center;color:#fff;font-size:20px">✦</div>`}
        <div class="admin-book-main">
          <b>${escapeHtml(book.title)}</b>
          <small>${escapeHtml(book.author)} · ${escapeHtml(book.format)}${book.comingSoon ? " · მალე დაემატება" + (formatComingSoonDate(book.comingSoonDate) ? " · " + escapeHtml(formatComingSoonDate(book.comingSoonDate)) : "") : ""}${book.year ? " · " + escapeHtml(book.year) : ""}${book.pageCount ? " · " + escapeHtml(book.pageCount) + " გვ." : ""}${book.seriesName ? " · სერია: " + escapeHtml(book.seriesName) + (book.seriesNumber ? " · №" + escapeHtml(book.seriesNumber) : "") : ""} · ჩამოტვირთვა: ${book.downloadEnabled ? "ჩართულია" : "გამორთულია"} · ${book.isPublished ? "გამოქვეყნებული" : "დრაფტი"}</small>
          <div class="admin-book-inline-fields">
            <input data-inline-field="title" aria-label="სათაური" value="${escapeHtml(book.title || "")}" maxlength="240">
            <input data-inline-field="author" aria-label="ავტორი" value="${escapeHtml(book.author || "")}" maxlength="180">
            <input data-inline-field="genre" aria-label="ჟანრი" value="${escapeHtml(book.genre || "")}" maxlength="100">
            <button type="button" data-admin-book-quick-save="${id}">სწრაფი შენახვა</button>
          </div>
        </div>
        <div class="admin-actions">
          <button type="button" data-publish="${id}">${book.isPublished ? "დრაფტად" : "გამოქვეყნება"}</button>
          <button type="button" data-edit="${id}">სრული რედაქტირება</button>
          ${pendingDeleteBookId === String(book.id)
            ? '<span class="admin-delete-prompt">კალათაში გადავიტანო?</span><button class="danger" type="button" data-delete-confirm="' + id + '">დიახ</button><button type="button" data-delete-cancel>გაუქმება</button>'
            : '<button class="danger" type="button" data-delete="' + id + '">კალათაში</button>'}
        </div>
      </div>`;
  }).join("") || (query || statusFilter !== "all"
    ? '<p class="muted">ამ ფილტრით წიგნი ვერ მოიძებნა.</p>'
    : '<p class="muted">ჯერ წიგნები არ არის დამატებული.</p>');

  const selectedCount = document.querySelector("#adminBooksSelectedCount");
  if (selectedCount) selectedCount.textContent = "მონიშნულია: " + adminBookSelectedIds.size;
  const selectAll = document.querySelector("#adminBooksSelectAll");
  if (selectAll) {
    selectAll.checked = visibleBooks.length > 0 && visibleBooks.every(book => adminBookSelectedIds.has(String(book.id)));
    selectAll.indeterminate = visibleBooks.some(book => adminBookSelectedIds.has(String(book.id))) && !selectAll.checked;
  }

  list.querySelectorAll("[data-edit]").forEach(button =>
    button.addEventListener("click", () => editBook(button.dataset.edit))
  );
  list.querySelectorAll("[data-delete]").forEach(button =>
    button.addEventListener("click", () => { pendingDeleteBookId = String(button.dataset.delete); renderAdminBooks(); })
  );
  list.querySelectorAll("[data-delete-cancel]").forEach(button =>
    button.addEventListener("click", () => { pendingDeleteBookId = null; renderAdminBooks(); })
  );
  list.querySelectorAll("[data-delete-confirm]").forEach(button =>
    button.addEventListener("click", () => void deleteBook(button.dataset.deleteConfirm))
  );
  list.querySelectorAll("[data-publish]").forEach(button =>
    button.addEventListener("click", () => void togglePublished(button.dataset.publish))
  );
  list.querySelectorAll("[data-admin-book-quick-save]").forEach(button =>
    button.addEventListener("click", () => void saveAdminBookInline(button.dataset.adminBookQuickSave,button))
  );
  list.querySelectorAll("[data-admin-book-select]").forEach(input =>
    input.addEventListener("change", () => {
      const id = String(input.dataset.adminBookSelect);
      if (input.checked) adminBookSelectedIds.add(id);
      else adminBookSelectedIds.delete(id);
      const count = document.querySelector("#adminBooksSelectedCount");
      if (count) count.textContent = "მონიშნულია: " + adminBookSelectedIds.size;
      const all = document.querySelector("#adminBooksSelectAll");
      const selectedVisible = visibleBooks.filter(book => adminBookSelectedIds.has(String(book.id))).length;
      if (all) { all.checked = visibleBooks.length > 0 && selectedVisible === visibleBooks.length; all.indeterminate = selectedVisible > 0 && selectedVisible < visibleBooks.length; }
    })
  );
}
document.querySelector("#catalogAuditFilter")?.addEventListener("change",event=>{catalogAuditFilter=event.target.value;renderCatalogAudit();});
document.querySelector("#catalogAuditRefresh")?.addEventListener("click",()=>{renderCatalogAudit();setNotice(document.querySelector("#uploadNotice"),"კატალოგის შემოწმება განახლდა.");});
document.querySelector("#catalogAuditList")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-catalog-audit-edit]");
  if(!button||!isAdmin)return;
  showAdminTab("manage");
  void editBook(button.dataset.catalogAuditEdit);
});
document.querySelector("#adminBookSearch")?.addEventListener("input", () => {
  pendingDeleteBookId = null;
  adminBookCurrentPage = 1;
  renderAdminBooks();
});

document.querySelector("#adminBookPagination")?.addEventListener("click", event => {
  const button = event.target.closest("[data-admin-book-page]");
  if (!button || button.disabled) return;
  const nextPage = Number(button.dataset.adminBookPage);
  if (!Number.isInteger(nextPage) || nextPage < 1) return;
  adminBookCurrentPage = nextPage;
  pendingDeleteBookId = null;
  renderAdminBooks();
});


const PHYSICAL_BOOK_MIGRATION = "20261206_add_physical_books.sql";


let physicalBookPublishers = [];

function ensurePhysicalBookPublisherOption(value, sourceLabel = "მიმდინარე ჩანაწერი") {
  const select = document.querySelector("#physicalBookPublisher");
  const name = String(value || "").trim();
  if (!select || !name) return;
  const existing = [...select.options].find(option => option.value.toLocaleLowerCase() === name.toLocaleLowerCase());
  if (existing) {
    existing.value = name;
    return;
  }
  const option = document.createElement("option");
  option.value = name;
  option.textContent = name + " · " + sourceLabel;
  option.dataset.legacy = "true";
  select.append(option);
}

function renderPhysicalBookPublisherSelect(selectedValue) {
  const select = document.querySelector("#physicalBookPublisher");
  if (!select) return;
  const selected = String(selectedValue ?? select.value ?? "").trim();
  select.innerHTML = '<option value="">აირჩიე გამომცემლობა</option>';
  physicalBookPublishers.forEach(publisher => {
    const option = document.createElement("option");
    option.value = publisher.name;
    option.textContent = publisher.name;
    select.append(option);
  });
  if (selected && !physicalBookPublishers.some(p => p.name.toLocaleLowerCase() === selected.toLocaleLowerCase())) {
    ensurePhysicalBookPublisherOption(selected);
  }
  select.value = selected;
}

function renderPhysicalBookPublisherList() {
  const host = document.querySelector("#physicalBookPublisherList");
  const count = document.querySelector("#physicalBookPublisherCount");
  if (!host) return;
  if (count) count.textContent = physicalBookPublishers.length + " გამომცემლობა";
  host.innerHTML = physicalBookPublishers.length
    ? physicalBookPublishers.map(publisher =>
        '<div class="physical-publisher-item"><span>' + escapeHtml(publisher.name) + '</span>' +
        '<button class="secondary-btn danger" type="button" data-physical-publisher-delete="' + escapeHtml(publisher.id) + '" aria-label="წაშალე ' + escapeHtml(publisher.name) + '">წაშლა</button></div>'
      ).join("")
    : '<p class="muted physical-publisher-empty">გამომცემლობა ჯერ არ დაგიმატებია.</p>';
}

async function loadPhysicalBookPublishers() {
  if (!isAdmin || !adminUser || !db) return;
  const status = document.querySelector("#physicalBookPublisherNotice");
  const selected = document.querySelector("#physicalBookPublisher")?.value || "";
  try {
    const {data,error} = await db.from("physical_book_publishers")
      .select("id,name")
      .order("name", {ascending:true});
    if (error) throw error;
    physicalBookPublishers = data || [];
    renderPhysicalBookPublisherList();
    renderPhysicalBookPublisherSelect(selected);
    status?.classList.add("hidden");
  } catch (error) {
    setNotice(status, "გამომცემლობების სიის ჩატვირთვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
    console.error("Could not load physical book publishers:", error);
  }
}

async function addPhysicalBookPublisher(event) {
  event.preventDefault();
  if (!isAdmin || !adminUser || !db) return;
  const form = event.currentTarget;
  const input = form.elements.name;
  const name = String(input.value || "").trim().replace(/\s+/g, " ");
  const notice = document.querySelector("#physicalBookPublisherNotice");
  const button = form.querySelector('button[type="submit"]');
  if (!name) {
    setNotice(notice, "შეიყვანე გამომცემლობის სახელი.", true);
    input.focus();
    return;
  }
  if (physicalBookPublishers.some(p => p.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    setNotice(notice, "ეს გამომცემლობა სიაში უკვე არსებობს.", true);
    input.focus();
    return;
  }

  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "ემატება...";
  try {
    const {data,error} = await db.from("physical_book_publishers")
      .insert({name,created_by:adminUser.id})
      .select("id,name")
      .single();
    if (error) throw error;
    await loadPhysicalBookPublishers();
    renderPhysicalBookPublisherSelect(name);
    const select = document.querySelector("#physicalBookPublisher");
    if (select) select.value = data.name;
    input.value = "";
    setNotice(notice, "გამომცემლობა დაემატა და უკვე ხელმისაწვდომია წიგნის ფორმაში.");
  } catch (error) {
    setNotice(notice, error?.code === "23505"
      ? "ეს გამომცემლობა სიაში უკვე არსებობს."
      : "გამომცემლობის დამატება ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
}

async function deletePhysicalBookPublisher(id) {
  if (!isAdmin || !adminUser || !db) return;
  const publisher = physicalBookPublishers.find(item => String(item.id) === String(id));
  if (!publisher) return;
  if (!window.confirm('წავშალო გამომცემლობა "' + publisher.name + '" არჩევანის სიიდან? უკვე შენახულ წიგნებში გამომცემლობის სახელი უცვლელი დარჩება.')) return;
  const notice = document.querySelector("#physicalBookPublisherNotice");
  try {
    const {data,error} = await db.from("physical_book_publishers")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("წაშლა ვერ დადასტურდა. განაახლე სია და სცადე თავიდან.");
    const select = document.querySelector("#physicalBookPublisher");
    if (select && select.value.toLocaleLowerCase() === publisher.name.toLocaleLowerCase()) select.value = "";
    await loadPhysicalBookPublishers();
    setNotice(notice, "გამომცემლობა არჩევანის სიიდან წაიშალა. უკვე შენახული წიგნების მონაცემები არ შეცვლილა.");
  } catch (error) {
    setNotice(notice, "გამომცემლობის წაშლა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
  }
}

function togglePhysicalBookCustomFields() {
  const genre = document.querySelector("#physicalBookGenre");
  const language = document.querySelector("#physicalBookLanguage");
  document.querySelector("#physicalGenreCustomWrap")?.classList.toggle("hidden", genre?.value !== "__other__");
  document.querySelector("#physicalLanguageCustomWrap")?.classList.toggle("hidden", language?.value !== "სხვა");
}

function resetPhysicalBookForm() {
  const form = document.querySelector("#physicalBookForm");
  if (!form) return;
  form.reset();
  clearPhysicalBookDescriptionLookup();
  const translationNotice = document.querySelector("#physicalBookTranslationNotice");
  if (translationNotice) {
    translationNotice.textContent = "";
    translationNotice.classList.add("hidden");
    translationNotice.classList.remove("error");
  }
  form.elements.id.value = "";
  form.elements.status.value = "owned";
  form.elements.condition.value = "good";
  form.elements.genre.value = "ფანტასტიკა";
  form.elements.language.value = "ქართული";
  renderPhysicalBookPublisherSelect("");
  document.querySelector("#physicalBookFormHeading").textContent = "ფიზიკური წიგნის დამატება";
  document.querySelector("#physicalBookSubmit").textContent = "ფიზიკური წიგნის შენახვა ↗";
  togglePhysicalBookCustomFields();
  updatePhysicalBookCoverSelection();
}

function editPhysicalBook(id) {
  if (!isAdmin) return;
  const book = physicalBooks.find(item => String(item.id) === String(id));
  if (!book) return;
  const form = document.querySelector("#physicalBookForm");
  clearPhysicalBookDescriptionLookup();
  form.elements.id.value = book.id;
  form.elements.title.value = book.title || "";
  form.elements.author.value = book.author || "";
  const genreOptions = [...form.elements.genre.options].map(option => option.value);
  if (genreOptions.includes(book.genre)) {
    form.elements.genre.value = book.genre;
    form.elements.genreCustom.value = "";
  } else {
    form.elements.genre.value = "__other__";
    form.elements.genreCustom.value = book.genre || "";
  }
  form.elements.status.value = book.status || "owned";
  form.elements.condition.value = book.condition || "good";
  form.elements.year.value = book.year ?? "";
  form.elements.pageCount.value = book.page_count ?? "";
  renderPhysicalBookPublisherSelect(book.publisher || "");
  form.elements.publisher.value = book.publisher || "";
  const languageOptions = [...form.elements.language.options].map(option => option.value);
  if (languageOptions.includes(book.language)) {
    form.elements.language.value = book.language;
    form.elements.languageCustom.value = "";
  } else {
    form.elements.language.value = "სხვა";
    form.elements.languageCustom.value = book.language || "";
  }
  form.elements.seriesName.value = book.series_name || "";
  form.elements.seriesNumber.value = book.series_number ?? "";

  form.elements.coverUrl.value = book.cover_url || "";
  updatePhysicalBookCoverSelection();
  form.elements.description.value = book.description || "";
  form.elements.notes.value = book.notes || "";
  document.querySelector("#physicalBookFormHeading").textContent = "ფიზიკური წიგნის რედაქტირება";
  document.querySelector("#physicalBookSubmit").textContent = "ცვლილებების შენახვა ↗";
  togglePhysicalBookCustomFields();
  form.scrollIntoView({behavior:"smooth",block:"start"});
  form.elements.title.focus({preventScroll:true});
}


async function loadPhysicalBookForEdit(id) {
  if (!isAdmin || !adminUser || !db) return;
  const notice = document.querySelector("#physicalBookFormNotice");
  try {
    const {data,error} = await db.from("physical_books")
      .select("id,title,author,genre,year,page_count,publisher,language,series_name,series_number,status,condition,cover_url,description,notes")
      .eq("id",id)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("ეს ფიზიკური წიგნი ვერ მოიძებნა.");
    physicalBooks = [data];
    editPhysicalBook(data.id);

    const url = new URL(window.location.href);
    url.searchParams.delete("editPhysical");
    window.history.replaceState({}, "", url.toString());
  } catch (error) {
    const missingTable = error?.code === "42P01" || error?.code === "PGRST205" ||
      String(error?.message || "").toLowerCase().includes("physical_books");
    setNotice(notice, missingTable
      ? `ფიზიკური წიგნების შესანახად ჯერ გაუშვი Supabase მიგრაცია: ${PHYSICAL_BOOK_MIGRATION}.`
      : "ფიზიკური წიგნის ჩატვირთვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
    console.error("Could not load physical book for editing:",error);
  }
}

const PHYSICAL_BOOK_COVER_MIME_TYPES = Object.freeze({
  "image/jpeg":"jpg",
  "image/png":"png",
  "image/webp":"webp",
  "image/avif":"avif"
});
const PHYSICAL_BOOK_COVER_MAX_SIZE = 8 * 1024 * 1024;
let physicalBookCoverPreviewObjectUrl = "";

function setPhysicalBookCoverPreview(url, isObjectUrl = false) {
  const wrap = document.querySelector("#physicalBookCoverPreviewWrap");
  const image = document.querySelector("#physicalBookCoverPreview");
  if (physicalBookCoverPreviewObjectUrl) {
    URL.revokeObjectURL(physicalBookCoverPreviewObjectUrl);
    physicalBookCoverPreviewObjectUrl = "";
  }
  if (!wrap || !image) return;
  if (!url) {
    image.removeAttribute("src");
    wrap.classList.add("hidden");
    return;
  }
  if (isObjectUrl) physicalBookCoverPreviewObjectUrl = String(url);
  image.src = String(url);
  image.alt = "პოსტერის წინასწარი ხედი: " + (document.querySelector('#physicalBookForm [name="title"]')?.value || "ფიზიკური წიგნი");
  wrap.classList.remove("hidden");
}

function setPhysicalBookCoverUploadStatus(state, message) {
  const status = document.querySelector("#physicalBookCoverUploadStatus");
  if (!status) return;
  status.dataset.state = state;
  status.textContent = message;
}

function updatePhysicalBookCoverSelection() {
  const form = document.querySelector("#physicalBookForm");
  if (!form) return;
  const selected = form.elements.coverFile?.files?.[0] || null;
  const coverUrl = String(form.elements.coverUrl?.value || "").trim();

  if (selected) {
    if (!Object.prototype.hasOwnProperty.call(PHYSICAL_BOOK_COVER_MIME_TYPES, selected.type)) {
      setPhysicalBookCoverUploadStatus("error","აირჩიე JPG, PNG, WEBP ან AVIF ფორმატის სურათი.");
      setPhysicalBookCoverPreview(coverUrl);
      return;
    }
    if (selected.size > PHYSICAL_BOOK_COVER_MAX_SIZE) {
      setPhysicalBookCoverUploadStatus("error","პოსტერის ზომა 8 MB-ს არ უნდა აღემატებოდეს.");
      setPhysicalBookCoverPreview(coverUrl);
      return;
    }
    setPhysicalBookCoverUploadStatus("selected","არჩეულია ახალი პოსტერი: " + selected.name + ". შენახვისას აიტვირთება.");
    setPhysicalBookCoverPreview(URL.createObjectURL(selected),true);
    return;
  }

  if (coverUrl) {
    try {
      const parsed = new URL(coverUrl);
      if (!["http:","https:"].includes(parsed.protocol)) throw new Error("invalid protocol");
      setPhysicalBookCoverUploadStatus("linked","პოსტერი მითითებულია ბმულით. ატვირთული ფაილი უპირატესობას მიიღებს.");
      setPhysicalBookCoverPreview(parsed.href);
    } catch {
      setPhysicalBookCoverUploadStatus("error","პოსტერის ბმული უნდა იწყებოდეს http:// ან https://-ით.");
      setPhysicalBookCoverPreview("");
    }
  } else {
    setPhysicalBookCoverUploadStatus("empty","პოსტერის ფაილი ჯერ არ არის არჩეული.");
    setPhysicalBookCoverPreview("");
  }
}

function getPhysicalBookCoverStoragePath(publicUrl) {
  try {
    const parsed = new URL(String(publicUrl || ""));
    const projectOrigin = new URL(window.SUPABASE_CONFIG?.url || "").origin;
    const prefix = "/storage/v1/object/public/book-covers/";
    if (parsed.origin !== projectOrigin || !parsed.pathname.startsWith(prefix)) return "";
    return decodeURIComponent(parsed.pathname.slice(prefix.length));
  } catch {
    return "";
  }
}

async function savePhysicalBook(event) {
  event.preventDefault();
  if (!isAdmin || !adminUser || !db) return;
  const form = event.currentTarget;
  const notice = document.querySelector("#physicalBookFormNotice");

  const fd = new FormData(form);
  const id = String(fd.get("id") || "").trim();
  const coverFile = fd.get("coverFile");
  const hasCoverFile = coverFile instanceof File && coverFile.size > 0;
  const title = String(fd.get("title") || "").trim();
  const author = String(fd.get("author") || "").trim();
  const selectedGenre = String(fd.get("genre") || "");
  const genre = selectedGenre === "__other__"
    ? String(fd.get("genreCustom") || "").trim()
    : selectedGenre;
  const selectedLanguage = String(fd.get("language") || "");
  const language = selectedLanguage === "სხვა"
    ? String(fd.get("languageCustom") || "").trim()
    : selectedLanguage;
  const yearInput = String(fd.get("year") || "").trim();
  const pageCountInput = String(fd.get("pageCount") || "").trim();
  const seriesNumberInput = String(fd.get("seriesNumber") || "").trim();
  const year = yearInput ? Number(yearInput) : null;
  const pageCount = pageCountInput ? Number(pageCountInput) : null;
  const seriesNumber = seriesNumberInput ? Number(seriesNumberInput) : null;

  if (!title || !author || !genre) {
    setNotice(notice,"შეავსე წიგნის სათაური, ავტორი და ჟანრი.",true);
    return;
  }
  if (yearInput && (!Number.isInteger(year) || year < 1 || year > 9999)) {
    setNotice(notice,"გამოცემის წელი მიუთითე 1-დან 9999-მდე.",true);
    return;
  }
  if (pageCountInput && (!Number.isSafeInteger(pageCount) || pageCount < 1)) {
    setNotice(notice,"გვერდების რაოდენობა დადებითი მთელი რიცხვი უნდა იყოს.",true);
    return;
  }
  if (seriesNumberInput && (!Number.isSafeInteger(seriesNumber) || seriesNumber < 1)) {
    setNotice(notice,"სერიის ნომერი დადებითი მთელი რიცხვი უნდა იყოს.",true);
    return;
  }
  if (seriesNumberInput && !String(fd.get("seriesName") || "").trim()) {
    setNotice(notice,"სერიის ნომრის მითითებისთვის სერიის სახელიც შეავსე.",true);
    return;
  }
  let coverUrl = String(fd.get("coverUrl") || "").trim();
  if (hasCoverFile) {
    if (!Object.prototype.hasOwnProperty.call(PHYSICAL_BOOK_COVER_MIME_TYPES,coverFile.type)) {
      setNotice(notice,"აირჩიე JPG, PNG, WEBP ან AVIF ფორმატის პოსტერი.",true);
      return;
    }
    if (coverFile.size > PHYSICAL_BOOK_COVER_MAX_SIZE) {
      setNotice(notice,"პოსტერის ზომა 8 MB-ს არ უნდა აღემატებოდეს.",true);
      return;
    }
  } else if (coverUrl) {
    try {
      const parsed = new URL(coverUrl);
      if (!["http:","https:"].includes(parsed.protocol)) throw new Error("invalid protocol");
    } catch {
      setNotice(notice,"პოსტერის ბმული უნდა იწყებოდეს http:// ან https://-ით.",true);
      return;
    }
  }

  const submit = document.querySelector("#physicalBookSubmit");
  const oldText = submit.textContent;
  submit.disabled = true;
  submit.textContent = hasCoverFile ? "პოსტერი იტვირთება..." : "ინახება...";
  notice.classList.add("hidden");
  const oldCoverUrl = id
    ? String(physicalBooks.find(book => String(book.id) === id)?.cover_url || "")
    : "";
  let uploadedCoverPath = "";
  if (hasCoverFile) {
    setPhysicalBookCoverUploadStatus("uploading","პოსტერი იტვირთება: " + coverFile.name);
  } else if (coverUrl) {
    setPhysicalBookCoverUploadStatus("linked","პოსტერის ბმული შეინახება.");
  }

  const payload = {
    title,
    author,
    genre,
    year,
    page_count:pageCount,
    publisher:String(fd.get("publisher") || "").trim() || null,
    language:language || null,
    series_name:String(fd.get("seriesName") || "").trim() || null,
    series_number:seriesNumber,
    status:String(fd.get("status") || "owned"),
    condition:String(fd.get("condition") || "good"),
    cover_url:coverUrl || null,
    description:String(fd.get("description") || "").trim() || null,
    notes:String(fd.get("notes") || "").trim() || null,
    updated_at:new Date().toISOString()
  };

  try {
    if (hasCoverFile) {
      submit.textContent = "პოსტერი იტვირთება...";
      const folderId = id || (window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : Date.now() + "-" + Math.random().toString(16).slice(2));
      const extension = PHYSICAL_BOOK_COVER_MIME_TYPES[coverFile.type];
      uploadedCoverPath = "physical-books/" + folderId + "/" + Date.now() + "-" +
        (window.crypto?.randomUUID ? window.crypto.randomUUID() : Math.random().toString(16).slice(2)) +
        "." + extension;
      const uploadedCover = await db.storage.from("book-covers").upload(uploadedCoverPath,coverFile,{
        contentType:coverFile.type,
        cacheControl:"3600",
        upsert:false
      });
      if (uploadedCover.error) throw uploadedCover.error;
      const publicCover = db.storage.from("book-covers").getPublicUrl(uploadedCoverPath);
      coverUrl = publicCover?.data?.publicUrl || "";
      if (!coverUrl) throw new Error("ატვირთული პოსტერის საჯარო ბმული ვერ შეიქმნა.");
      payload.cover_url = coverUrl;
    }

    submit.textContent = "მონაცემები ინახება...";
    const result = id
      ? await db.from("physical_books").update(payload).eq("id",id)
      : await db.from("physical_books").insert({...payload,created_by:adminUser.id});
    if (result.error) throw result.error;

    const oldCoverPath = getPhysicalBookCoverStoragePath(oldCoverUrl);
    if (oldCoverPath && oldCoverUrl !== coverUrl) {
      const removedCover = await db.storage.from("book-covers").remove([oldCoverPath]);
      if (removedCover.error) console.warn("Old physical book poster could not be removed:",removedCover.error);
    }
    setPhysicalBookCoverUploadStatus(
      hasCoverFile ? "saved" : (coverUrl ? "linked" : "empty"),
      hasCoverFile ? "პოსტერი წარმატებით აიტვირთა და წიგნს მიება." :
        (coverUrl ? "პოსტერის ბმული შენახულია." : "პოსტერი მითითებული არ არის.")
    );
    if (id) {
      window.location.assign("/physical-books.html?openPhysical=" + encodeURIComponent(id));
      return;
    }
    window.location.assign("/physical-books.html");
    return;
  } catch (error) {
    if (uploadedCoverPath) {
      const rollbackCover = await db.storage.from("book-covers").remove([uploadedCoverPath]);
      if (rollbackCover.error) console.warn("Uploaded physical book poster rollback failed:",rollbackCover.error);
    }
    if (hasCoverFile) setPhysicalBookCoverUploadStatus("error","პოსტერის ატვირთვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"));
    const missingTable = error?.code === "42P01" || error?.code === "PGRST205" ||
      String(error?.message || "").toLowerCase().includes("physical_books");
    setNotice(notice,missingTable
      ? `შესანახად ჯერ გაუშვი Supabase მიგრაცია: ${PHYSICAL_BOOK_MIGRATION}.`
      : "ფიზიკური წიგნის შენახვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"),true);
    console.error("Physical book could not be saved:",error);
  } finally {
    submit.disabled = false;
    submit.textContent = oldText;
  }
}

function closeAdminBookEditor(options = {}) {
  const panel = document.querySelector("#adminBookEditPanel");
  const listArea = document.querySelector("#adminBookListArea");
  const list = document.querySelector("#adminBookList");
  if (!panel || !listArea || !list) return;
  panel.classList.add("hidden");
  listArea.classList.remove("hidden");
  list.classList.remove("hidden");
  if (options.reset !== false) {
    document.querySelector("#editBookForm")?.reset();
    document.querySelector("#editBookNotice")?.classList.add("hidden");
  }
  if (options.scroll !== false) {
    list.scrollIntoView({behavior:"smooth", block:"start"});
  }
}

function getStoredUploadFileName(path) {
  const raw = String(path || "").split("/").pop() || "";
  try { return decodeURIComponent(raw); } catch (_) { return raw; }
}

function setEditBookUploadStatus(field, state, message) {
  const selectors = {
    cover: "#editCurrentCoverFile",
    file: "#editCurrentFile",
    downloadPdfFile: "#editCurrentDownloadPdf"
  };
  const output = document.querySelector(selectors[field]);
  if (!output) return;
  output.dataset.state = state;
  output.textContent = message;
}

function renderEditBookSavedFileStatuses(book) {
  const coverStatus = book.coverPath
    ? {state:"saved", text:"მიმდინარე ყდის სურათი მიბმულია: " + getStoredUploadFileName(book.coverPath)}
    : book.metadataCoverUrl
      ? {state:"linked", text:"ყდა მითითებულია პოსტერის ბმულით; ცალკე სურათის ფაილი არ არის მიბმული."}
      : {state:"empty", text:"ყდის სურათი ჯერ არ არის მიბმული."};
  setEditBookUploadStatus("cover", coverStatus.state, coverStatus.text);

  setEditBookUploadStatus(
    "file",
    book.filePath ? "saved" : "empty",
    book.filePath
      ? "მიმდინარე წიგნის ფაილი მიბმულია: " + getStoredUploadFileName(book.filePath) + " · " + (book.format || "ფორმატი უცნობია")
      : "მიმდინარე წიგნის ფაილი ჯერ არ არის მიბმული."
  );

  setEditBookUploadStatus(
    "downloadPdfFile",
    book.downloadFilePath ? "saved" : "empty",
    book.downloadFilePath
      ? "მიმდინარე ჩამოსატვირთი PDF მიბმულია: " + getStoredUploadFileName(book.downloadFilePath)
      : "ჩამოსატვირთი PDF ჯერ არ არის მიბმული."
  );
}

function updateEditBookUploadSelection(input) {
  if (!input || !["cover", "file", "downloadPdfFile"].includes(input.name)) return;
  const selected = input.files?.[0];
  if (!selected) {
    const id = String(document.querySelector('#editBookForm [name="id"]')?.value || "");
    const book = books.find(item => String(item.id) === id);
    if (book) renderEditBookSavedFileStatuses(book);
    return;
  }
  const labels = {
    cover: "ახალი ყდის სურათი",
    file: "ახალი წიგნის ფაილი",
    downloadPdfFile: "ახალი ჩამოსატვირთი PDF"
  };
  const current = input.name === "cover" ? "არსებული ყდა" :
    input.name === "file" ? "არსებული წიგნის ფაილი" : "არსებული ჩამოსატვირთი PDF";
  setEditBookUploadStatus(
    input.name,
    "selected",
    `${labels[input.name]} არჩეულია: ${selected.name} · ${formatAdminUploadFileSize(selected.size)}. შენახვის შემდეგ ${current} ჩანაცვლდება.`
  );
}

async function openRequestedAdminBookEditor() {
  if (!isAdmin) return;
  const url = new URL(window.location.href);
  const requestedBookId = url.searchParams.get("editBook");
  if (!requestedBookId) return;

  const book = books.find(item => String(item.id) === String(requestedBookId));
  url.searchParams.delete("editBook");
  window.history.replaceState(window.history.state || {}, "", url.toString());

  if (!book || book.demo) {
    setNotice(
      document.querySelector("#adminAuthNotice"),
      "რედაქტირებისთვის მითითებული წიგნი ვერ მოიძებნა.",
      true
    );
    return;
  }

  showAdminTab("manage");
  await editBook(book.id);
}

async function editBook(id) {
  const book = books.find(item => String(item.id) === String(id));
  if (!book || book.demo) return;

  const form = document.querySelector("#editBookForm");
  form.reset();
  form.elements.id.value = String(book.id);
  form.elements.title.value = book.title || "";
  form.elements.author.value = book.author || "";
  form.elements.genre.value = book.genre || "სხვა";
  form.elements.year.value = book.year || "";
  form.elements.pageCount.value = book.pageCount || "";
  form.elements.description.value = book.description || "";
  form.elements.publisher.value = book.publisher || "";
  form.elements.publishedDate.value = book.publishedDate || "";
  form.elements.isbn.value = book.isbn || "";
  form.elements.language.value = normalizePublicationLanguage(book.language);
  form.elements.seriesName.value = book.seriesName || "";
  form.elements.seriesNumber.value = book.seriesNumber || "";
  form.elements.metadataSource.value = book.metadataSource || "";
  form.elements.metadataSourceUrl.value = book.metadataSourceUrl || "";
  form.elements.coverUrl.value = book.metadataCoverUrl || "";
  form.elements.downloadEnabled.checked = Boolean(book.downloadEnabled);
  form.elements.pdfRequestEnabled.checked = book.pdfRequestEnabled !== false;
  setBookDownloadSwitchHelp("#editDownloadHelp", form.elements.downloadEnabled.checked);
  form.elements.onlineReadingScheduled.checked = Boolean(book.onlineReadingScheduled);
  form.elements.onlineReadingStartsAt.value = book.onlineReadingStartsAt || "";
  document.querySelector("#editOnlineReadingDateField")?.classList.toggle("hidden", !book.onlineReadingScheduled);
  form.elements.comingSoon.checked = Boolean(book.comingSoon);
  form.elements.comingSoonDate.value = book.comingSoonDate || "";
  restoreAdminFormDraft(form,id);
  checkAdminBookDuplicate(form,id);

  const coverPreview = document.querySelector("#editCoverPreview");
  const coverCurrent = document.querySelector("#editCoverCurrent");
  if (book.coverUrl) {
    coverPreview.src = book.coverUrl;
    coverCurrent.classList.remove("hidden");
  } else {
    coverPreview.removeAttribute("src");
    coverCurrent.classList.add("hidden");
  }

  renderEditBookSavedFileStatuses(book);
  document.querySelector("#editBookNotice").classList.add("hidden");
  document.querySelector("#editBookTranslationNotice").classList.add("hidden");
  document.querySelector("#editBookDescriptionNotice").classList.add("hidden");
  document.querySelector("#editBookDescriptionSource").textContent = "";
  document.querySelector("#adminBookListArea").classList.add("hidden");
  const editPanel = document.querySelector("#adminBookEditPanel");
  editPanel.classList.remove("hidden");
  editPanel.scrollIntoView({behavior:"smooth", block:"start"});
}

async function detectUploadedBookPageCount(file, extension) {
  const ext = String(extension || file?.name?.split(".").pop() || "").toLowerCase();
  if (!(file instanceof File) || !file.size) return null;

  if (ext === "pdf") {
    if (!window.pdfjsLib) throw new Error("PDF გვერდების დამთვლელი ვერ ჩაიტვირთა.");
    let pdf = null;
    try {
      const data = new Uint8Array(await file.arrayBuffer());
      pdf = await window.pdfjsLib.getDocument({data}).promise;
      const pageCount = Number(pdf.numPages || 0);
      return Number.isSafeInteger(pageCount) && pageCount > 0 ? pageCount : null;
    } finally {
      if (pdf) await pdf.destroy().catch(() => {});
    }
  }

  if (ext === "epub") {
    if (typeof window.ePub !== "function") throw new Error("EPUB გვერდების დამთვლელი ვერ ჩაიტვირთა.");
    let book = null;
    let host = null;
    try {
      const bytes = await file.arrayBuffer();
      book = window.ePub();
      let timer;
      try {
        await Promise.race([
          book.open(bytes),
          new Promise((_, reject) => {
            timer = window.setTimeout(() => reject(new Error("EPUB-ის მომზადებას ძალიან დიდი დრო დასჭირდა.")), 30000);
          })
        ]);
      } finally {
        window.clearTimeout(timer);
      }
      let openedTimer;
      try {
        await Promise.race([
          book.opened,
          new Promise((_, reject) => {
            openedTimer = window.setTimeout(() => reject(new Error("EPUB-ის სტრუქტურის წაკითხვა დროში გაიწელა.")), 30000);
          })
        ]);
      } finally {
        window.clearTimeout(openedTimer);
      }

      // EPUB page count is an estimate because reflowable text changes with
      // screen dimensions and reader preferences. Use a consistent reference viewport.
      const width = 900;
      const height = 1000;
      host = document.createElement("div");
      host.setAttribute("aria-hidden", "true");
      Object.assign(host.style, {
        position:"fixed", left:"-12000px", top:"0",
        width:width + "px", height:height + "px",
        overflow:"hidden", visibility:"visible", opacity:"0",
        pointerEvents:"none", zIndex:"-1"
      });
      document.body.appendChild(host);
      const rendition = book.renderTo(host, {
        width, height, layout:"reflowable", spread:"none",
        minSpreadWidth:100000, direction:"ltr", flow:"paginated",
        resizeOnOrientationChange:false, allowScriptedContent:false
      });
      let startedTimer;
      try {
        await Promise.race([
          rendition.started,
          new Promise((_, reject) => {
            startedTimer = window.setTimeout(() => reject(new Error("EPUB-ის გვერდების დასათვლელი ფანჯარა ვერ მომზადდა.")), 30000);
          })
        ]);
      } finally {
        window.clearTimeout(startedTimer);
      }
      rendition.spread("none",100000);
      rendition.settings.spread = "none";
      rendition.settings.layout = "reflowable";
      applyReaderPreferences({type:"epub",rendition,zoom:1});

      const sections = (book.spine?.spineItems || [])
        .filter(section => section?.linear === true && section?.href);
      if (!sections.length) return null;

      let total = 0;
      for (const section of sections) {
        let sectionTimer;
        try {
          await Promise.race([
            rendition.display(section.href),
            new Promise((_, reject) => {
              sectionTimer = window.setTimeout(() => reject(new Error("EPUB-ის ერთ-ერთი თავის გვერდები ვერ დაითვალა.")), 20000);
            })
          ]);
        } finally {
          window.clearTimeout(sectionTimer);
        }
        await new Promise(resolve => window.requestAnimationFrame(() =>
          window.requestAnimationFrame(resolve)
        ));
        const location = rendition.currentLocation() || rendition.location;
        const count = Number(location?.start?.displayed?.total || location?.end?.displayed?.total || 0);
        if (!Number.isFinite(count) || count < 1) {
          throw new Error("EPUB-ის ერთ-ერთი თავის გვერდების რაოდენობა ვერ განისაზღვრა.");
        }
        total += Math.ceil(count);
      }
      return Number.isSafeInteger(total) && total > 0 ? total : null;
    } finally {
      try { book?.destroy(); } catch (error) { console.warn("EPUB count cleanup:",error); }
      host?.remove();
    }
  }

  return null;
}

async function persistDetectedBookPageCount(bookId, count) {
  const key = String(bookId || "");
  const pageCount = Number(count);
  const book = books.find(item => String(item.id) === key);
  if (!isAdmin || !db || !pageCountColumnAvailable || !book || book.pageCount ||
      !Number.isSafeInteger(pageCount) || pageCount < 1) return false;
  try {
    const {data,error} = await db.from("books")
      .update({page_count:pageCount})
      .eq("id",key)
      .is("page_count",null)
      .select("id,page_count")
      .maybeSingle();
    if (error) throw error;
    if (data?.page_count) {
      book.pageCount = data.page_count;
      return true;
    }
  } catch (error) {
    console.warn("Detected book page count could not be saved:",error);
  }
  return false;
}

async function saveBookEdits(event) {
  event.preventDefault();
  if (!isAdmin || !adminUser || !db) {
    return alert("რედაქტირებისთვის ადმინისტრატორად უნდა იყო შესული.");
  }

  const form = event.currentTarget;
  const fd = new FormData(form);
  const id = String(fd.get("id") || "");
  const book = books.find(item => String(item.id) === id);
  if (!book) return alert("წიგნი ვერ მოიძებნა. განაახლე კატალოგი.");

  const title = String(fd.get("title") || "").trim();
  const author = String(fd.get("author") || "").trim();
  const description = String(fd.get("description") || "").trim();
  const genre = String(fd.get("genre") || "სხვა");
  const year = String(fd.get("year") || "").trim();
  const pageCountInput = String(fd.get("pageCount") || "").trim();
  let detectedPageCount = pageCountInput ? Number(pageCountInput) : null;
  const seriesName = String(fd.get("seriesName") || "").trim();
  const seriesNumberInput = String(fd.get("seriesNumber") || "").trim();
  const seriesNumber = seriesNumberInput ? Number(seriesNumberInput) : null;
  const allowDownload = fd.get("downloadEnabled") === "on";
  const allowPdfRequest = fd.get("pdfRequestEnabled") === "on";
  const comingSoon = fd.get("comingSoon") === "on";
  const comingSoonDate = String(fd.get("comingSoonDate") || "").trim();
  const scheduleOnlineReading = fd.get("onlineReadingScheduled") === "on";
  const onlineReadingStartsAt = String(fd.get("onlineReadingStartsAt") || "").trim();
  const newFile = fd.get("file");
  const newCover = fd.get("cover");
  const newDownloadPdf = fd.get("downloadPdfFile");
  const removeDownloadPdf = fd.get("removeDownloadPdf") === "on";
  const hasNewDownloadPdf = newDownloadPdf instanceof File && newDownloadPdf.size > 0;
  const coverUrl = String(fd.get("coverUrl") || "").trim();
  const hasNewCoverFile = newCover instanceof File && newCover.size > 0;
  const notice = document.querySelector("#editBookNotice");

  if (!title || !author) {
    return setNotice(notice, "სათაური და ავტორი სავალდებულოა.", true);
  }
  if (!comingSoonColumnsAvailable) return setNotice(notice,"„მალე დაემატება“ ფუნქციისთვის Supabase-ის მიგრაცია განაახლე.",true);
  if (!onlineReadingScheduleColumnsAvailable) return setNotice(notice,"დაგეგმილი ჩართვის ფუნქციისთვის Supabase-ის მიგრაცია განაახლე.",true);
  if (scheduleOnlineReading && !onlineReadingStartsAt) return setNotice(notice,"მიუთითე ონლაინ წაკითხვის ჩართვის თარიღი.",true);
  if (onlineReadingStartsAt && Number.isNaN(new Date(onlineReadingStartsAt + "T12:00:00").getTime())) return setNotice(notice,"ონლაინ წაკითხვის თარიღი სწორად მიუთითე.",true);
  if (comingSoon && comingSoonDate && Number.isNaN(new Date(comingSoonDate + "T12:00:00").getTime())) {
    return setNotice(notice,"მალე დამატების თარიღი სწორად მიუთითე.",true);
  }
  const duplicateBooks=findAdminBookDuplicates({title,author,isbn:fd.get("isbn")||""},id);
  if(duplicateBooks.length&&!window.confirm("მსგავსი წიგნი უკვე არსებობს: "+duplicateBooks.slice(0,3).map(item=>"„"+item.title+"“ — "+item.author).join("; ")+". მაინც შეინახო?"))return;
  if (year && (!/^[0-9]{1,4}$/.test(year) || Number(year) < 1 || Number(year) > 9999)) {
    return setNotice(notice, "გამოცემის წელი მიუთითე 1-დან 9999-მდე.", true);
  }
  if (pageCountInput && (!Number.isSafeInteger(detectedPageCount) || detectedPageCount < 1)) {
    return setNotice(notice, "გვერდების რაოდენობა დადებითი მთელი რიცხვი უნდა იყოს.", true);
  }
  if (seriesNumberInput && (!Number.isSafeInteger(seriesNumber) || seriesNumber < 1)) {
    return setNotice(notice, "სერიის ნომერი დადებითი მთელი რიცხვი უნდა იყოს.", true);
  }
  if (seriesNumberInput && !seriesName) {
    return setNotice(notice, "სერიის ნომრის მითითებისთვის სერიის სახელიც შეავსე.", true);
  }
  if (coverUrl && !hasNewCoverFile) {
    try {
      const parsedCoverUrl = new URL(coverUrl);
      if (!["http:", "https:"].includes(parsedCoverUrl.protocol)) throw new Error("invalid protocol");
    } catch {
      return setNotice(notice, "პოსტერის ლინკი უნდა იწყებოდეს http:// ან https://-ით და იყოს სწორი ბმული.", true);
    }
    if (!bookMetadataColumnsAvailable) {
      return setNotice(notice, "პოსტერის ლინკის შესანახად ჯერ წიგნის მეტამონაცემების SQL მიგრაცია უნდა გაუშვა.", true);
    }
  }

  let fileExt = null;
  if (!comingSoon && !book.filePath && !(newFile instanceof File && newFile.size)) {
    return setNotice(notice,"ჩართე „მალე დაემატება“ ან ატვირთე წიგნის PDF/EPUB ფაილი.",true);
  }
  if (newFile instanceof File && newFile.size) {
    fileExt = newFile.name.toLowerCase().split(".").pop();
    if (!["pdf", "epub"].includes(fileExt)) {
      return setNotice(notice, "წიგნის ფაილი უნდა იყოს PDF ან EPUB.", true);
    }
    if (newFile.size > 50 * 1024 * 1024) {
      return setNotice(notice, "ფაილი 50 MB-ზე დიდია. შეამცირე ზომა და სცადე თავიდან.", true);
    }
  }
  if (hasNewDownloadPdf && !downloadPdfColumnAvailable) {
    return setNotice(notice, "ჩამოსატვირთი PDF-ის ასატვირთად ჯერ Supabase SQL მიგრაცია უნდა გაუშვა.", true);
  }
  if (hasNewDownloadPdf && removeDownloadPdf) {
    return setNotice(notice, "აირჩიე ახალი PDF-ის ატვირთვა ან ძველი PDF-ის წაშლა — ორივე ერთად არა.", true);
  }
  if (hasNewDownloadPdf && !String(newDownloadPdf.name || "").toLowerCase().endsWith(".pdf")) {
    return setNotice(notice, "ჩამოსატვირთი ფაილი აუცილებლად PDF უნდა იყოს.", true);
  }
  if (hasNewDownloadPdf && newDownloadPdf.size > 50 * 1024 * 1024) {
    return setNotice(notice, "ჩამოსატვირთი PDF 50 MB-ზე დიდი არ უნდა იყოს.", true);
  }

  if (newCover instanceof File && newCover.size) {
    if (!newCover.type.startsWith("image/")) {
      return setNotice(notice, "ყდის ფაილი უნდა იყოს სურათი.", true);
    }
    if (newCover.size > 10 * 1024 * 1024) {
      return setNotice(notice, "ყდის სურათი 10 MB-ზე დიდი არ უნდა იყოს.", true);
    }
  }

  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  const originalText = submit.textContent;
  submit.textContent = "ინახება...";

  let newFilePath = null;
  let newDownloadPdfPath = null;
  let newCoverPath = null;
  let databaseSaved = false;

  if (newCover instanceof File && newCover.size) {
    setEditBookUploadStatus("cover", "uploading", `იტვირთება ახალი ყდის სურათი: ${newCover.name}`);
  }
  if (newFile instanceof File && newFile.size) {
    setEditBookUploadStatus("file", "uploading", `იტვირთება ახალი წიგნის ფაილი: ${newFile.name}`);
  }
  if (hasNewDownloadPdf) {
    setEditBookUploadStatus("downloadPdfFile", "uploading", `იტვირთება ახალი ჩამოსატვირთი PDF: ${newDownloadPdf.name}`);
  } else if (removeDownloadPdf) {
    setEditBookUploadStatus("downloadPdfFile", "selected", "არსებული ჩამოსატვირთი PDF წაიშლება ცვლილებების შენახვისას.");
  }

  try {
    if (newFile instanceof File && newFile.size && (!pageCountInput || fileExt === "pdf") && pageCountColumnAvailable) {
      submit.textContent = "გვერდები ითვლება...";
      try {
        detectedPageCount = await detectUploadedBookPageCount(newFile,fileExt);
      } catch (countError) {
        console.warn("Could not detect replacement book page count:",countError);
      }
    }
    if (newFile instanceof File && newFile.size) {
      const storedFileName = String(newFile.name || "book").split(/[\\/]/).pop().replace(/[^a-zA-Z0-9._-]/g, "_") || `book.${fileExt}`;
      newFilePath = `books/${id}/${Date.now()}-${crypto.randomUUID()}-${storedFileName}`;
      const {error} = await db.storage.from("book-files").upload(newFilePath, newFile, {
        contentType: fileExt === "pdf" ? "application/pdf" : "application/epub+zip",
        upsert: false
      });
      if (error) throw error;
    }

    if (hasNewDownloadPdf) {
      const storedPdfName = String(newDownloadPdf.name || "download.pdf").split(/[\\/]/).pop().replace(/[^a-zA-Z0-9._-]/g, "_") || "download.pdf";
      newDownloadPdfPath = `books/${id}/downloads/${Date.now()}-${crypto.randomUUID()}-${storedPdfName}`;
      const {error} = await db.storage.from("book-files").upload(newDownloadPdfPath, newDownloadPdf, {
        contentType: "application/pdf",
        upsert: false
      });
      if (error) throw error;
    }

    if (newCover instanceof File && newCover.size) {
      const coverExt = (newCover.name.toLowerCase().split(".").pop() || "img")
        .replace(/[^a-z0-9]/g, "") || "img";
      const storedCoverName = String(newCover.name || `cover.${coverExt}`).split(/[\\/]/).pop().replace(/[^a-zA-Z0-9._-]/g, "_") || `cover.${coverExt}`;
      newCoverPath = `covers/${id}/${Date.now()}-${crypto.randomUUID()}-${storedCoverName}`;
      const {error} = await db.storage.from("book-covers").upload(newCoverPath, newCover, {
        contentType: newCover.type,
        upsert: false
      });
      if (error) throw error;
    }

    const changes = {
      title,
      author,
      genre,
      description,
      year: year || null,
      download_enabled: comingSoon ? false : allowDownload,
      pdf_request_enabled: allowPdfRequest,
      coming_soon: comingSoon,
      coming_soon_date: comingSoon ? (comingSoonDate || null) : null,
      online_reading_enabled:!scheduleOnlineReading || isOnlineReadingScheduleActive(true,onlineReadingStartsAt),
      online_reading_schedule_enabled:scheduleOnlineReading,
      online_reading_starts_at:scheduleOnlineReading ? onlineReadingStartsAt : null,
      updated_at: new Date().toISOString()
    };
    if (pageCountColumnAvailable) changes.page_count = detectedPageCount;
    if (bookSeriesColumnsAvailable) {
      changes.series_name = seriesName || null;
      changes.series_number = seriesNumber;
    }
    if (bookMetadataColumnsAvailable) {
      changes.publisher = String(fd.get("publisher") || "").trim() || null;
      changes.published_date = String(fd.get("publishedDate") || "").trim() || null;
      changes.isbn = String(fd.get("isbn") || "").trim() || null;
      changes.language = String(fd.get("language") || "").trim() || null;
      changes.metadata_source = String(fd.get("metadataSource") || "").trim() || null;
      changes.metadata_source_url = String(fd.get("metadataSourceUrl") || "").trim() || null;
      changes.cover_url = coverUrl || null;
    }
    if (coverUrl && !hasNewCoverFile) {
      // A remote poster replaces any previously uploaded cover.
      changes.cover_path = null;
    }
    if (newFilePath) {
      changes.file_path = newFilePath;
      changes.file_format = fileExt.toUpperCase();
    }
    if (downloadPdfColumnAvailable && (newDownloadPdfPath || removeDownloadPdf)) {
      changes.download_file_path = newDownloadPdfPath;
    }
    if (newCoverPath) {
      changes.cover_path = newCoverPath;
      if (bookMetadataColumnsAvailable) changes.cover_url = null;
    }

    // Select the updated row so an RLS mismatch or zero-row update is not reported as success.
    const {data, error} = await db.from("books")
      .update(changes)
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      throw new Error("ცვლილება არ შენახულა. გადაამოწმე ადმინისტრატორის უფლებები და სცადე თავიდან.");
    }
    databaseSaved = true;

    // Remove replaced files only after the database points to the new files.
    const cleanup = [];
    if (newFilePath && book.filePath) {
      cleanup.push(db.storage.from("book-files").remove([book.filePath]));
    }
    if ((newDownloadPdfPath || removeDownloadPdf) && book.downloadFilePath) {
      cleanup.push(db.storage.from("book-files").remove([book.downloadFilePath]));
    }
    if ((newCoverPath || (coverUrl && !hasNewCoverFile)) && book.coverPath) {
      cleanup.push(db.storage.from("book-covers").remove([book.coverPath]));
    }
    const cleanupResults = await Promise.allSettled(cleanup);
    cleanupResults.forEach(result => {
      if (result.status === "rejected" || result.value?.error) {
        console.warn("Could not remove replaced storage object:", result);
      }
    });

    clearAdminFormDraft(form,id);
    await loadBooks();
    closeAdminBookEditor({scroll:false});
    setNotice(document.querySelector("#uploadNotice"),
      comingSoon
        ? `წიგნის მონაცემები შენახულია. სტატუსი: „მალე დაემატება“.${comingSoonDate ? " თარიღი: " + formatComingSoonDate(comingSoonDate) + "." : ""}`
        : newFilePath && detectedPageCount
          ? `წიგნის ცვლილებები შეინახა. ფაილის გვერდების რაოდენობა: ${detectedPageCount}${fileExt === "epub" ? " (დაახლოებით)" : ""}.`
          : "წიგნის ცვლილებები წარმატებით შეინახა.");
    showAdminTab("manage");
  } catch (error) {
    console.error("Book edit failed:", error);
    if (newCover instanceof File && newCover.size) {
      setEditBookUploadStatus("cover", "error", `ყდის სურათის შენახვა ვერ მოხერხდა: ${newCover.name}`);
    }
    if (newFile instanceof File && newFile.size) {
      setEditBookUploadStatus("file", "error", `წიგნის ფაილის შენახვა ვერ მოხერხდა: ${newFile.name}`);
    }
    if (hasNewDownloadPdf) {
      setEditBookUploadStatus("downloadPdfFile", "error", `ჩამოსატვირთი PDF-ის შენახვა ვერ მოხერხდა: ${newDownloadPdf.name}`);
    }
    if (!databaseSaved) {
      const rollback = [];
      if (newFilePath) rollback.push(db.storage.from("book-files").remove([newFilePath]));
      if (newDownloadPdfPath) rollback.push(db.storage.from("book-files").remove([newDownloadPdfPath]));
      if (newCoverPath) rollback.push(db.storage.from("book-covers").remove([newCoverPath]));
      await Promise.allSettled(rollback);
    }
    setNotice(notice, "შენახვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
  } finally {
    submit.disabled = false;
    submit.textContent = originalText;
  }
}

async function togglePublished(id) {
  const book = books.find(item => String(item.id) === String(id));
  if (!book) return;
  const {error} = await db.from("books")
    .update({is_published:!book.isPublished, updated_at:new Date().toISOString()})
    .eq("id", id);
  if (error) return alert("სტატუსი ვერ შეიცვალა: " + error.message);
  await loadBooks();
}

async function deleteBook(id) {
  const book = books.find(item => String(item.id) === String(id));
  if (!book || !isAdmin || !db) return;
  const now = new Date().toISOString();
  const {data,error} = await db.from("books")
    .update({deleted_at:now,deleted_was_published:Boolean(book.isPublished),is_published:false,updated_at:now})
    .eq("id",id).is("deleted_at",null).select("id").maybeSingle();
  if (error) return alert("წიგნის კალათაში გადატანა ვერ მოხერხდა: " + error.message);
  if (!data) return alert("წიგნი ვეღარ მოიძებნა ან უკვე კალათაშია.");
  pendingDeleteBookId = null;
  adminBookSelectedIds.delete(String(id));
  await loadBooks();
  void loadAdminDashboard();
}

const addBookUploadStatusDefaults = {
  file: "ფაილი ჯერ არჩეული არ არის.",
  downloadPdfFile: "ცალკე ჩამოსატვირთი PDF ჯერ არ არის არჩეული.",
  cover: "ყდის სურათი ჯერ არჩეული არ არის."
};

function formatAdminUploadFileSize(bytes) {
  const size = Number(bytes) || 0;
  if (size < 1024 * 1024) return Math.max(1, Math.round(size / 1024)) + " KB";
  return (size / (1024 * 1024)).toFixed(1) + " MB";
}

function setAddBookUploadStatus(field, state, message) {
  const output = document.querySelector(`[data-add-upload-status="${field}"]`);
  if (!output) return;
  output.dataset.state = state;
  output.textContent = message || addBookUploadStatusDefaults[field] || "";
}

function updateAddBookUploadSelection(input) {
  if (!input || !Object.prototype.hasOwnProperty.call(addBookUploadStatusDefaults, input.name)) return;
  const file = input.files?.[0];
  if (file) {
    const label = input.name === "file" ? "წიგნის ფაილი" :
      input.name === "downloadPdfFile" ? "ჩამოსატვირთი PDF" : "ყდის სურათი";
    setAddBookUploadStatus(
      input.name,
      "selected",
      `არჩეულია ${label}: ${file.name} · ${formatAdminUploadFileSize(file.size)}. შენახვის შემდეგ გამოჩნდება მიბმული ფაილის სტატუსი.`
    );
    return;
  }

  if (input.name === "cover") {
    const coverUrl = String(document.querySelector('#uploadForm [name="coverUrl"]')?.value || "").trim();
    if (coverUrl) {
      setAddBookUploadStatus("cover", "linked", "ყდა მითითებულია პოსტერის ბმულით; სურათის ფაილი ცალკე არ ატვირთულა.");
      return;
    }
  }
  setAddBookUploadStatus(input.name, "empty", addBookUploadStatusDefaults[input.name]);
}

function showLastAddedBookUploadStatuses({title, file, downloadPdfFile, coverFile, coverUrl, comingSoon}) {
  setAddBookUploadStatus("file", file
    ? "saved"
    : "empty",
    file
      ? `მიბმულია წიგნზე „${title}“: ${file.name}`
      : (comingSoon ? "წიგნის ფაილი მოგვიანებით დაემატება." : "ფაილი ჯერ არ არის მიბმული."));
  setAddBookUploadStatus(
    "downloadPdfFile",
    downloadPdfFile
      ? "saved"
      : "empty",
    downloadPdfFile
      ? `მიბმულია წიგნზე „${title}“: ${downloadPdfFile.name}`
      : "ამ წიგნისთვის ცალკე ჩამოსატვირთი PDF არ ატვირთულა."
  );
  setAddBookUploadStatus(
    "cover",
    coverFile
      ? "saved"
      : coverUrl ? "linked" : "empty",
    coverFile
      ? `ყდის სურათი მიბმულია წიგნზე „${title}“: ${coverFile.name}`
      : coverUrl
        ? "ყდა მიბმულია პოსტერის ბმულით; ცალკე სურათის ფაილი არ ატვირთულა."
        : "ამ წიგნისთვის ყდის სურათი არ ატვირთულა."
  );
}

async function uploadBook(event) {
  event.preventDefault();
  if (!isAdmin || !adminUser) return;
  const form = event.currentTarget;
  const fd = new FormData(form);
  const file = fd.get("file");
  const hasBookFile = file instanceof File && file.size > 0;
  const comingSoon = fd.get("comingSoon") === "on";
  const comingSoonDate = String(fd.get("comingSoonDate") || "").trim();
  const coverFile = fd.get("cover");
  const downloadPdfFile = fd.get("downloadPdfFile");
  const hasDownloadPdfFile = downloadPdfFile instanceof File && downloadPdfFile.size > 0;
  const coverUrl = String(fd.get("coverUrl") || "").trim();
  const hasCoverFile = coverFile instanceof File && coverFile.size > 0;
  const title = String(fd.get("title") || "").trim();
  const author = String(fd.get("author") || "").trim();
  const year = String(fd.get("year") || "").trim();
  const pageCountInput = String(fd.get("pageCount") || "").trim();
  let pageCount = pageCountInput ? Number(pageCountInput) : null;
  const seriesName = String(fd.get("seriesName") || "").trim();
  const seriesNumberInput = String(fd.get("seriesNumber") || "").trim();
  const seriesNumber = seriesNumberInput ? Number(seriesNumberInput) : null;
  if (!comingSoonColumnsAvailable) return alert("„მალე დაემატება“ ფუნქციისთვის Supabase-ის მიგრაცია განაახლე.");
  if (comingSoon && comingSoonDate && Number.isNaN(new Date(comingSoonDate + "T12:00:00").getTime())) {
    return alert("მალე დამატების თარიღი სწორად მიუთითე.");
  }
  if (!comingSoon && !hasBookFile) return alert("აირჩიე PDF/EPUB ფაილი ან ჩართე „მალე დაემატება“.");
  if (year && (!/^[0-9]{1,4}$/.test(year) || Number(year) < 1 || Number(year) > 9999)) {
    return alert("გამოცემის წელი მიუთითე 1-დან 9999-მდე.");
  }
  if (pageCountInput && (!Number.isSafeInteger(pageCount) || pageCount < 1)) {
    return alert("გვერდების რაოდენობა დადებითი მთელი რიცხვი უნდა იყოს.");
  }
  if (seriesNumberInput && (!Number.isSafeInteger(seriesNumber) || seriesNumber < 1)) {
    return alert("სერიის ნომერი დადებითი მთელი რიცხვი უნდა იყოს.");
  }
  if (seriesNumberInput && !seriesName) {
    return alert("სერიის ნომრის მითითებისთვის სერიის სახელიც შეავსე.");
  }
  if (!perBookReadingSettingAvailable) {
    return alert("ახალი წიგნის დაშვების პარამეტრებისთვის ჯერ Supabase SQL მიგრაცია უნდა გაუშვა.");
  }
  if (coverUrl && !hasCoverFile) {
    try {
      const parsedCoverUrl = new URL(coverUrl);
      if (!["http:", "https:"].includes(parsedCoverUrl.protocol)) throw new Error("invalid protocol");
    } catch {
      return alert("პოსტერის ლინკი უნდა იწყებოდეს http:// ან https://-ით და იყოს სწორი ბმული.");
    }
    if (!bookMetadataColumnsAvailable) {
      return alert("პოსტერის ლინკის შესანახად ჯერ წიგნის მეტამონაცემების SQL მიგრაცია უნდა გაუშვა.");
    }
  }
  const scheduleOnlineReading = fd.get("onlineReadingScheduled") === "on";
  const onlineReadingStartsAt = String(fd.get("onlineReadingStartsAt") || "").trim();
  if (!onlineReadingScheduleColumnsAvailable) return alert("დაგეგმილი ჩართვის ფუნქციისთვის Supabase-ის მიგრაცია განაახლე.");
  if (scheduleOnlineReading && !onlineReadingStartsAt) return alert("მიუთითე ონლაინ წაკითხვის ჩართვის თარიღი.");
  if (onlineReadingStartsAt && Number.isNaN(new Date(onlineReadingStartsAt + "T12:00:00").getTime())) return alert("ონლაინ წაკითხვის თარიღი სწორად მიუთითე.");
  const allowDownload = fd.get("downloadEnabled") === "on";
  const allowPdfRequest = fd.get("pdfRequestEnabled") === "on";
  const ext = hasBookFile ? file.name.toLowerCase().split(".").pop() : null;
  if (hasBookFile && !["pdf","epub"].includes(ext)) return alert("მხოლოდ PDF და EPUB ფორმატებია დაშვებული.");
  if (hasBookFile && file.size > 50 * 1024 * 1024) return alert("ფაილი 50 MB-ზე დიდია. Supabase Storage-ის ლიმიტი გადაამოწმე.");
  if (hasDownloadPdfFile && !downloadPdfColumnAvailable) return alert("ჩამოსატვირთი PDF-ის ასატვირთად ჯერ Supabase SQL მიგრაცია უნდა გაუშვა.");
  if (hasDownloadPdfFile && !String(downloadPdfFile.name || "").toLowerCase().endsWith(".pdf")) return alert("ჩამოსატვირთი დამატებითი ფაილი აუცილებლად PDF უნდა იყოს.");
  if (hasDownloadPdfFile && downloadPdfFile.size > 50 * 1024 * 1024) return alert("ჩამოსატვირთი PDF 50 MB-ზე დიდი არ უნდა იყოს.");
  if (!title || !author) return alert("შეავსე სათაური და ავტორი.");
  const duplicateBooks=findAdminBookDuplicates({title,author,isbn:fd.get("isbn")||""});
  if(duplicateBooks.length&&!window.confirm("მსგავსი წიგნი უკვე არსებობს: "+duplicateBooks.slice(0,3).map(book=>"„"+book.title+"“ — "+book.author).join("; ")+". ნამდვილად გსურს მეორედ ატვირთვა?"))return;

  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  const oldText = submit.textContent;
  submit.textContent = "იტვირთება...";
  updateAdminUploadProgress(5,"მომზადება");
  setAddBookUploadStatus("file", hasBookFile ? "uploading" : "empty",
    hasBookFile ? `იტვირთება: ${file.name}` : "ფაილი მოგვიანებით დაემატება.");
  if (hasDownloadPdfFile) {
    setAddBookUploadStatus("downloadPdfFile", "uploading", `იტვირთება ჩამოსატვირთი PDF: ${downloadPdfFile.name}`);
  } else {
    setAddBookUploadStatus("downloadPdfFile", "empty", "ამ წიგნისთვის ცალკე ჩამოსატვირთი PDF არ არის არჩეული.");
  }
  if (hasCoverFile) {
    setAddBookUploadStatus("cover", "uploading", `იტვირთება ყდის სურათი: ${coverFile.name}`);
  } else if (coverUrl) {
    setAddBookUploadStatus("cover", "linked", "ყდა მითითებულია პოსტერის ბმულით; სურათის ფაილი ცალკე არ იტვირთება.");
  } else {
    setAddBookUploadStatus("cover", "empty", "ყდის სურათი არ არის არჩეული.");
  }

  const id = crypto.randomUUID();
  const filePath = hasBookFile ? `books/${id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}` : null;
  let downloadPdfPath = null;
  let coverPath = null;

  try {
    if (hasBookFile && (!pageCountInput || ext === "pdf") && pageCountColumnAvailable) {
      submit.textContent = "გვერდები ითვლება...";
      try {
        pageCount = await detectUploadedBookPageCount(file,ext);
      } catch (countError) {
        console.warn("Could not detect uploaded book page count:",countError);
      }
    }
    submit.textContent = "იტვირთება...";
    if (hasBookFile) {
      updateAdminUploadProgress(18,"წიგნის ფაილი იტვირთება");
      const uploadFile = await db.storage.from("book-files").upload(filePath, file, {
        contentType: ext === "pdf" ? "application/pdf" : "application/epub+zip",
        upsert:false
      });
      if (uploadFile.error) throw uploadFile.error;
      updateAdminUploadProgress(42,"წიგნის ფაილი აიტვირთა");
    } else {
      updateAdminUploadProgress(42,"მზადდება წიგნის მომავალი დამატების ჩანაწერი");
    }

    if (hasDownloadPdfFile) {
      downloadPdfPath = `books/${id}/downloads/${Date.now()}-${crypto.randomUUID()}.pdf`;
      updateAdminUploadProgress(58,"ჩამოსატვირთი PDF იტვირთება");
      const uploadedDownloadPdf = await db.storage.from("book-files").upload(downloadPdfPath, downloadPdfFile, {
        contentType: "application/pdf",
        upsert: false
      });
      if (uploadedDownloadPdf.error) throw uploadedDownloadPdf.error;
      updateAdminUploadProgress(70,"ჩამოსატვირთი PDF აიტვირთა");
    }

    if (coverFile instanceof File && coverFile.size) {
      const coverExt = coverFile.name.toLowerCase().split(".").pop().replace(/[^a-z0-9]/g,"");
      coverPath = `covers/${id}/${Date.now()}.${coverExt || "img"}`;
      updateAdminUploadProgress(78,"პოსტერი იტვირთება");
      const uploadedCover = await db.storage.from("book-covers").upload(coverPath, coverFile, {
        contentType:coverFile.type || "application/octet-stream", upsert:false
      });
      if (uploadedCover.error) throw uploadedCover.error;
      updateAdminUploadProgress(86,"პოსტერი აიტვირთა");
    }

    updateAdminUploadProgress(92,"მონაცემები ინახება");
    const {error} = await db.from("books").insert({
      title, author, genre:String(fd.get("genre") || "სხვა"),
      description:String(fd.get("description") || ""),
      year:year || null,
      ...(bookMetadataColumnsAvailable ? {
        published_date:String(fd.get("publishedDate") || "").trim() || null,
        publisher:String(fd.get("publisher") || "").trim() || null,
        isbn:String(fd.get("isbn") || "").trim() || null,
        language:String(fd.get("language") || "").trim() || null,
        metadata_source:String(fd.get("metadataSource") || "").trim() || null,
        metadata_source_url:String(fd.get("metadataSourceUrl") || "").trim() || null,
        cover_url:coverPath ? null : (coverUrl || null)
      } : {}),
      ...(bookSeriesColumnsAvailable ? {
        series_name:seriesName || null,
        series_number:seriesNumber
      } : {}),
      ...(pageCountColumnAvailable ? {page_count:pageCount} : {}),
      cover_path:coverPath, file_path:filePath, file_format:hasBookFile ? ext.toUpperCase() : null,
      coming_soon:comingSoon, coming_soon_date:comingSoon ? (comingSoonDate || null) : null,
      ...(downloadPdfColumnAvailable ? {download_file_path:downloadPdfPath} : {}),
      online_reading_enabled:!scheduleOnlineReading || isOnlineReadingScheduleActive(true,onlineReadingStartsAt),
      online_reading_schedule_enabled:scheduleOnlineReading,
      online_reading_starts_at:scheduleOnlineReading ? onlineReadingStartsAt : null,
      download_enabled:comingSoon ? false : allowDownload,
      pdf_request_enabled:allowPdfRequest,
      is_published:fd.get("isPublished") === "on"
    });
    if (error) throw error;
    updateAdminUploadProgress(100,"წიგნი წარმატებით აიტვირთა");

    form.reset();
    showLastAddedBookUploadStatuses({
      title,
      file: hasBookFile ? file : null,
      downloadPdfFile: hasDownloadPdfFile ? downloadPdfFile : null,
      coverFile: hasCoverFile ? coverFile : null,
      coverUrl: hasCoverFile ? "" : coverUrl,
      comingSoon
    });
    form.querySelector('[name="isPublished"]').checked = true;
    document.querySelector("#addOnlineReadingDateField")?.classList.add("hidden");
    // Keep the default download permission off for the next new-book upload.
    form.elements.downloadEnabled.checked = false;
    setBookDownloadSwitchHelp("#addDownloadHelp", false);
    clearAdminFormDraft(form);
    const metadataPreview = document.querySelector("#addMetadataCoverPreviewWrap");
    if (metadataPreview) metadataPreview.classList.add("hidden");
    const metadataResults = document.querySelector("#bookMetadataResults");
    if (metadataResults) metadataResults.innerHTML = "";
    setMetadataLookupStatus("");
    await loadBooks();
    setNotice(document.querySelector("#uploadNotice"),
      comingSoon
        ? `წიგნი წარმატებით დაემატა როგორც „მალე დაემატება“ ჩანაწერი.${comingSoonDate ? " თარიღი: " + formatComingSoonDate(comingSoonDate) + "." : ""} ფაილის ატვირთვა მოგვიანებით შეგიძლია.`
        : `წიგნი წარმატებით დაემატა.${downloadPdfPath ? " ჩამოსატვირთი PDF ვერსიაც აიტვირთა." : ""} ` +
          (pageCount
            ? `გვერდების რაოდენობა: ${pageCount}${ext === "epub" ? " (დაახლოებით, სტანდარტული ეკრანისთვის)" : ""}.`
            : "გვერდების რაოდენობა ავტომატურად ვერ განისაზღვრა; შეგიძლია მიუთითო ადმინისტრირებიდან."));
    showAdminTab("manage");
  } catch (error) {
    updateAdminUploadProgress(0,"ატვირთვა ვერ დასრულდა");
    console.error(error);
    if (hasBookFile) setAddBookUploadStatus("file", "error", `ატვირთვა ვერ დასრულდა. არჩეული ფაილი: ${file.name}`);
    if (hasDownloadPdfFile) {
      setAddBookUploadStatus("downloadPdfFile", "error", `ჩამოსატვირთი PDF ვერ აიტვირთა: ${downloadPdfFile.name}`);
    }
    if (hasCoverFile) {
      setAddBookUploadStatus("cover", "error", `ყდის სურათი ვერ აიტვირთა: ${coverFile.name}`);
    }
    if (filePath) await db.storage.from("book-files").remove([filePath]);
    if (downloadPdfPath) await db.storage.from("book-files").remove([downloadPdfPath]);
    if (coverPath) await db.storage.from("book-covers").remove([coverPath]);
    alert("წიგნის ატვირთვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"));
  } finally {
    submit.disabled = false;
    submit.textContent = oldText;
  }
}

async function submitAdminLogin(event) {
  event.preventDefault();
  if (!configured) return showAdminLogin("Supabase ჯერ კონფიგურირებული არ არის.", true);
  const email = document.querySelector("#adminEmail").value.trim();
  const password = document.querySelector("#adminPassword").value;
  const submit = event.currentTarget.querySelector('button[type="submit"]');
  submit.disabled = true;
  try {
    const {data, error} = await db.auth.signInWithPassword({email, password});
    if (error) throw error;
    const allowed = await getAdminRecord(data.user);
    if (!allowed) {
      showAdminLogin("ამ ანგარიშს ადმინისტრატორის უფლება არ აქვს.", true);
      return;
    }
    // Wait for this administrator's per-account permissions to load as well.
    await refreshCurrentUser(data.user);
    adminUser = data.user;
    isAdmin = true;
    document.querySelector("#adminPassword").value = "";
    showAdminWorkspace(data.user);
    await Promise.all([loadBooks(), loadSettings()]);
    await openRequestedAdminBookEditor();
  } catch (error) {
    showAdminLogin(error.message || "შესვლა ვერ მოხერხდა.", true);
  } finally {
    submit.disabled = false;
  }
}

async function logoutAdmin() {
  const button = document.querySelector("#adminLogout");
  if (!db) return;

  if (button) {
    button.disabled = true;
    button.textContent = "გამოსვლა...";
  }

  try {
    // End only this browser's administrator session, then switch the current
    // admin page directly to its login form without a full page reload.
    const {error} = await db.auth.signOut({scope:"local"});
    if (error) throw error;

    await refreshCurrentUser(null);
    prepareAdminLoginPage();
    document.querySelector("#adminPassword").value = "";
    document.querySelector("#adminLoginForm")?.reset();
  } catch (error) {
    console.error("Admin sign-out failed:", error);
    prepareAdminLoginPage(
      error?.message || "ადმინისტრატორიდან გასვლა ვერ მოხერხდა. სცადე თავიდან.",
      true
    );
  } finally {
    if (button?.isConnected) {
      button.disabled = false;
      button.textContent = "გასვლა";
    }
  }
}

filters.addEventListener("click", event => {
  const button = event.target.closest(".filter");
  if (!button) return;
  activeGenre = button.dataset.genre;
  activeAuthor = "";
  currentCatalogPage = 1;
  render();
});

document.querySelector("#authorList").addEventListener("click", event => {
  const allAuthorsButton = event.target.closest("[data-open-authors-directory]");
  if (allAuthorsButton) {
    openAllAuthorsPage();
    return;
  }
  const button = event.target.closest("[data-sidebar-author]");
  if (!button) return;
  openAuthorPage(button.dataset.sidebarAuthor);
});

grid.addEventListener("click", event => {
  const seriesButton = event.target.closest("[data-open-series]");
  if (seriesButton) {
    event.preventDefault(); event.stopPropagation();
    openSeriesPage(seriesButton.dataset.openSeries); return;
  }
  const authorButton = event.target.closest("[data-open-author]");
  if (authorButton) {
    event.preventDefault();
    event.stopPropagation();
    openAuthorPage(authorButton.dataset.openAuthor);
    return;
  }

  const genreButton = event.target.closest("[data-genre-filter]");
  if (genreButton) {
    event.preventDefault();
    event.stopPropagation();
    activeGenre = genreButton.dataset.genreFilter;
    activeAuthor = "";
    search.value = "";
    currentCatalogPage = 1;
    render();
    return;
  }

  const card = event.target.closest(".book-card");
  if (card) openBook(card.dataset.id);
});

document.querySelector("#activeFilter").addEventListener("click", event => {
  if (!event.target.closest("[data-clear-filter]")) return;
  activeGenre = "ყველა";
  activeAuthor = "";
  activeFormat = "";
  activeYear = "";
  currentCatalogPage = 1;
  search.value = "";
  render();
});
document.querySelector("#sortBooks").addEventListener("change", event => {
  activeSort = event.currentTarget.value || "latest";
  currentCatalogPage = 1;
  render();
});
document.querySelector("#filterFormat").addEventListener("change", event => {
  activeFormat = event.currentTarget.value || "";
  currentCatalogPage = 1;
  render();
});
document.querySelector("#filterYear").addEventListener("change", event => {
  activeYear = event.currentTarget.value || "";
  currentCatalogPage = 1;
  render();
});
search.addEventListener("input", () => {
  currentCatalogPage = 1;
  render();
});
document.querySelector("#catalogPagination").addEventListener("click", event => {
  const button = event.target.closest("[data-catalog-page]");
  if (!button || button.disabled) return;
  const nextPage = Number(button.dataset.catalogPage);
  if (!Number.isInteger(nextPage) || nextPage < 1) return;
  currentCatalogPage = nextPage;
  render();
  document.querySelector("#catalog").scrollIntoView({behavior:"smooth",block:"start"});
});
document.querySelector("#adminOpen").addEventListener("click", openAdminPanel);
document.querySelector("#physicalBooksQuickOpen").addEventListener("click", () => {
  if (!isAdmin) return;
  window.location.assign("/physical-books.html");
});
document.querySelector("#adminBackToSite").addEventListener("click", () => {
  window.location.assign("/");
});
document.querySelector("#userLoginForm").addEventListener("submit", submitUserLogin);
document.querySelector("#userGoogleLoginButton")?.addEventListener("click", submitUserGoogleLogin);
document.querySelector("#userRegisterButton").addEventListener("click", openUserRegistrationDialog);
document.querySelector("#userLogoutSidebar").addEventListener("click", logoutUser);
document.querySelector("#accountProfileForm").addEventListener("submit", saveAccountProfile);
document.querySelector("#accountPersonalStats").addEventListener("click", event => {
  const button = event.target.closest("[data-account-shelf]");
  if (button) void openMyShelfDialog(button.dataset.accountShelf);
});
document.querySelector("#accountProfileForm").addEventListener("change",event=>{
  const photoInput=event.target.closest('input[name="avatar"]');
  if(!photoInput)return;
  const file=photoInput.files?.[0];
  const preview=document.querySelector("#accountProfilePhotoPreview");
  if(!preview)return;
  if(preview.dataset.objectUrl)URL.revokeObjectURL(preview.dataset.objectUrl);
  if(file){
    const url=URL.createObjectURL(file);
    preview.dataset.objectUrl=url;
    preview.src=url;
    preview.classList.remove("hidden");
  }else{
    const path=currentUser?.user_metadata?.avatar_path;
    const url=path&&db?db.storage.from("user-avatars").getPublicUrl(path).data.publicUrl:"";
    preview.src=url;
    preview.classList.toggle("hidden",!url);
  }
});
document.querySelector("#accountLoggedIn").addEventListener("click",event=>{
  const edit=event.target.closest("[data-account-profile-edit]");
  if(edit){
    const form=document.querySelector("#accountProfileForm");
    const opening=form.classList.contains("hidden");
    if(opening)renderAccountProfile();
    form.classList.toggle("hidden");
    return;
  }
  const cancel=event.target.closest("[data-account-profile-cancel]");
  if(cancel){
    const form=document.querySelector("#accountProfileForm");
    form.elements.newPassword.value="";
    form.elements.avatar.value="";
    renderAccountProfile();
    form.classList.add("hidden");
    return;
  }
  if(event.target.closest("[data-account-open-shelf]")){void openMyShelfDialog();return;}
  if(event.target.closest("[data-account-open-favorites]")){void openFavoriteAuthorsPage();return;}
});
document.querySelector("#adminUsersRefresh").addEventListener("click", loadAdminUsers);
document.querySelector("#adminStatsRefresh").addEventListener("click", loadAdminStats);
document.querySelector("#adminStatsRange").addEventListener("change", loadAdminStats);
document.querySelector("#adminReportsRefresh").addEventListener("click", loadAdminReports);
// The standalone reader page does not render the admin-only download inbox.
document.querySelector("#adminDownloadRequestsRefresh")?.addEventListener("click", loadAdminDownloadRequests);
document.querySelector("#adminDownloadRequestsList")?.addEventListener("click", event => {
  const deleteButton = event.target.closest("[data-delete-download-request]");
  if (deleteButton) {
    void deleteAdminDownloadRequest(deleteButton.dataset.deleteDownloadRequest, deleteButton);
    return;
  }
  const button = event.target.closest("[data-review-download-request]");
  if (button) {
    void reviewAdminDownloadRequest(button.dataset.requestId, button.dataset.reviewDownloadRequest, button);
  }
});
document.querySelector("#adminReportsList").addEventListener("click", event => {
  const deleteButton = event.target.closest("[data-delete-book-report]");
  if (deleteButton) {
    void deleteAdminBookReport(deleteButton.dataset.deleteBookReport, deleteButton);
    return;
  }
  const button = event.target.closest("[data-save-report-status]");
  if (button) void saveAdminReportStatus(button.dataset.saveReportStatus);
});
document.querySelector("#reportBookForm").addEventListener("submit", submitBookReport);
document.querySelector("#adminUserList").addEventListener("change", saveUserPermission);
document.querySelector("#adminUserList").addEventListener("click", event => {
  void toggleRegisteredUserBlock(event);
  deleteRegisteredUser(event);
});
document.querySelectorAll(".admin-tab").forEach(button =>
  button.addEventListener("click", () => showAdminTab(button.dataset.tab))
);

window.addEventListener("beforeunload",event=>{
  if(adminDirtyFormKeys.size>0){event.preventDefault();event.returnValue="";}
});
document.querySelector("#adminGlobalSearch")?.addEventListener("input",event=>{
  const query=String(event.target.value||"").trim().toLocaleLowerCase("ka");
  const hint=document.querySelector("#adminGlobalSearchHint");
  const active=document.querySelector(".admin-tab.active")?.dataset.tab;
  if(!query){
    document.querySelector("#adminBookSearch").value="";
    document.querySelector("#adminUserSearch").value="";
    if(hint)hint.textContent="სწრაფი ძებნა მთელ მართვის პანელში";
    if(active==="manage")renderAdminBooks();
    if(active==="users")renderAdminUsers();
    return;
  }
  const userSearch=query.includes("@") || adminUsers.some(user=>String(user.email||"").toLocaleLowerCase("ka").includes(query));
  const target=userSearch?"users":"manage";
  if(active!==target)showAdminTab(target);
  if(userSearch){
    const field=document.querySelector("#adminUserSearch");if(field)field.value=query;
    adminUserCurrentPage=1;
    if(hint)hint.textContent="მომხმარებლების ძებნა ელფოსტით";
    if(adminUsers.length)renderAdminUsers();else void loadAdminUsers();
  }else{
    const field=document.querySelector("#adminBookSearch");if(field)field.value=query;
    adminBookCurrentPage=1;
    if(hint)hint.textContent="წიგნების ძებნა სათაურით, ავტორით, ჟანრით, სერიით ან ISBN-ით";
    renderAdminBooks();
  }
});

document.querySelector("#adminWorkspace")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-admin-quick-tab]");
  if(button)showAdminTab(button.dataset.adminQuickTab);
});
document.querySelector("#adminDashboardRefresh")?.addEventListener("click",()=>void loadAdminDashboard());
document.querySelector("#adminInboxRefresh")?.addEventListener("click",()=>void loadAdminUnifiedInbox());
document.querySelector("#adminTrashRefresh")?.addEventListener("click",()=>void loadAdminTrash());
document.querySelector("#adminAuditRefresh")?.addEventListener("click",()=>void loadAdminAudit());
document.querySelector("#adminUnifiedInboxList")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-open-admin-inbox]");
  if(button)showAdminTab(button.dataset.openAdminInbox);
});
document.querySelector(".admin-inbox-filters")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-admin-inbox-filter]");if(!button)return;
  adminInboxFilter=button.dataset.adminInboxFilter;
  document.querySelectorAll("[data-admin-inbox-filter]").forEach(item=>item.classList.toggle("active",item===button));
  renderAdminUnifiedInbox();
});
document.querySelector("#adminTrashList")?.addEventListener("click",event=>{
  const restore=event.target.closest("[data-admin-trash-restore]");
  const remove=event.target.closest("[data-admin-trash-delete]");
  if(restore)void restoreAdminTrashBook(restore.dataset.adminTrashRestore);
  if(remove)void permanentlyDeleteAdminTrashBook(remove.dataset.adminTrashDelete);
});
document.querySelector("#adminBookStatusFilter")?.addEventListener("change",()=>{adminBookCurrentPage=1;renderAdminBooks();});
document.querySelector("#adminBookPageSize")?.addEventListener("change",event=>{
  ADMIN_BOOKS_PAGE_SIZE=Math.max(10,Math.min(100,Number(event.target.value)||10));
  adminBookCurrentPage=1;renderAdminBooks();
});
document.querySelector("#adminBookSaveFilter")?.addEventListener("click",()=>{
  try{
    localStorage.setItem("gega-admin-book-filter",JSON.stringify({
      status:document.querySelector("#adminBookStatusFilter").value,
      pageSize:ADMIN_BOOKS_PAGE_SIZE
    }));
    document.querySelector("#adminBookFilterNotice").textContent="ფილტრი ამ ბრაუზერში შეინახა.";
  }catch(error){document.querySelector("#adminBookFilterNotice").textContent="ფილტრის შენახვა ვერ მოხერხდა.";}
});
document.querySelector("#adminBookRestoreFilter")?.addEventListener("click",()=>{
  try{
    const saved=JSON.parse(localStorage.getItem("gega-admin-book-filter")||"null");
    if(!saved)throw new Error("შენახული ფილტრი არ მოიძებნა.");
    document.querySelector("#adminBookStatusFilter").value=saved.status||"all";
    ADMIN_BOOKS_PAGE_SIZE=Math.max(10,Math.min(100,Number(saved.pageSize)||10));
    adminBookCurrentPage=1;renderAdminBooks();
    document.querySelector("#adminBookFilterNotice").textContent="შენახული ფილტრი აღდგენილია.";
  }catch(error){document.querySelector("#adminBookFilterNotice").textContent=error.message;}
});
document.querySelector("#adminBooksSelectAll")?.addEventListener("change",event=>{
  document.querySelectorAll("#adminBookList [data-admin-book-select]").forEach(input=>{
    input.checked=event.target.checked;
    const id=String(input.dataset.adminBookSelect);
    if(input.checked)adminBookSelectedIds.add(id);else adminBookSelectedIds.delete(id);
  });
  const count=document.querySelector("#adminBooksSelectedCount");
  if(count)count.textContent="მონიშნულია: "+adminBookSelectedIds.size;
});
document.querySelector("#adminBooksBulkApply")?.addEventListener("click",()=>void applyAdminBooksBulkAction());
document.querySelector("#adminBookSearch")?.addEventListener("input",()=>{
  pendingDeleteBookId=null;adminBookCurrentPage=1;adminBookSelectedIds.clear();renderAdminBooks();
});
document.querySelector("#adminBookPagination")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-admin-book-page]");
  if(!button||button.disabled)return;
  const nextPage=Number(button.dataset.adminBookPage);
  if(!Number.isInteger(nextPage)||nextPage<1)return;
  adminBookCurrentPage=nextPage;pendingDeleteBookId=null;renderAdminBooks();
});
document.querySelector("#adminUserSearch")?.addEventListener("input",()=>{
  adminUserCurrentPage=1;renderAdminUsers();
});
document.querySelector("#adminUserSort")?.addEventListener("change",()=>{
  adminUserCurrentPage=1;renderAdminUsers();
});
document.querySelector("#adminUserPageSize")?.addEventListener("change",event=>{
  ADMIN_USERS_PAGE_SIZE=Math.max(10,Math.min(50,Number(event.target.value)||10));
  adminUserCurrentPage=1;renderAdminUsers();
});
document.querySelector("#adminUserPagination")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-admin-user-page]");
  const page=Number(button?.dataset.adminUserPage);
  if(!Number.isInteger(page)||page<1)return;
  adminUserCurrentPage=page;renderAdminUsers();
});

const adminUploadForm=document.querySelector("#uploadForm");
const updateUploadDraft=()=>{
  markAdminFormDirty(adminUploadForm);
  saveAdminFormDraft(adminUploadForm);
  checkAdminBookDuplicate(adminUploadForm);
};
adminUploadForm?.addEventListener("input",updateUploadDraft);
adminUploadForm?.addEventListener("change",updateUploadDraft);
const adminEditForm=document.querySelector("#editBookForm");
const updateEditDraft=()=>{
  const recordId=adminEditForm.elements.id?.value||"";
  markAdminFormDirty(adminEditForm,recordId);
  saveAdminFormDraft(adminEditForm,recordId);
  checkAdminBookDuplicate(adminEditForm,recordId);
};
adminEditForm?.addEventListener("input",updateEditDraft);
adminEditForm?.addEventListener("change",updateEditDraft);

document.querySelector("#adminBatchFiles")?.addEventListener("change",event=>{
  addAdminBatchFiles(event.target.files);
  event.target.value="";
});
document.querySelector("#adminBatchUpload")?.addEventListener("click",()=>void processAdminBatchUpload());
document.querySelector("#adminBatchQueue")?.addEventListener("input",event=>{
  const row=event.target.closest(".admin-batch-row");if(!row)return;
  const item=adminBatchUploadQueue.find(entry=>entry.id===row.dataset.batchId);if(!item)return;
  const field=event.target.dataset.batchField;if(!field)return;
  item[field]=String(event.target.value||"");
  const duplicates=findAdminBookDuplicates({title:item.title,author:item.author});
  const warning=row.querySelector(".admin-batch-duplicate-warning");
  const message=duplicates.length?"მსგავსი წიგნი უკვე არის: "+duplicates.slice(0,2).map(book=>book.title).join(", "):"";
  if(warning){warning.textContent=message;warning.classList.toggle("hidden",!message);}
  else if(message){
    const p=document.createElement("p");p.className="admin-batch-duplicate-warning";p.textContent=message;row.append(p);
  }
});
document.querySelector("#adminBatchQueue")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-batch-remove]");if(!button)return;
  adminBatchUploadQueue=adminBatchUploadQueue.filter(item=>item.id!==button.dataset.batchRemove);
  renderAdminBatchQueue();
});
document.querySelector("#adminBatchDropzone")?.addEventListener("dragover",event=>{
  event.preventDefault();event.currentTarget.classList.add("is-dragover");
});
document.querySelector("#adminBatchDropzone")?.addEventListener("dragleave",event=>{
  event.currentTarget.classList.remove("is-dragover");
});
document.querySelector("#adminBatchDropzone")?.addEventListener("drop",event=>{
  event.preventDefault();event.currentTarget.classList.remove("is-dragover");
  addAdminBatchFiles(event.dataTransfer?.files||[]);
});
setupAdminFileDropzones();

document.querySelector("#adminModerationPosts")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-moderation-kind]");
  if (button) void setModerationStatus(button.dataset.moderationKind,button.dataset.moderationId,button.dataset.moderationAction);
});
document.querySelector("#adminModerationComments")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-moderation-kind]");
  if (button) void setModerationStatus(button.dataset.moderationKind,button.dataset.moderationId,button.dataset.moderationAction);
});
document.querySelector("#schedulePublicationForm")?.addEventListener("submit",createScheduledPublication);
document.querySelector("#scheduledPublicationsList")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-cancel-schedule]");
  if (button) void cancelScheduledPublication(button.dataset.cancelSchedule);
});
document.querySelector("#adminNotificationsForm")?.addEventListener("submit",sendAdminNotification);
document.querySelector("#userNotificationsOpen")?.addEventListener("click",openUserNotifications);
document.querySelector("#userNotificationsList")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-notification-read]");
  if (button) void markUserNotificationRead(button.dataset.notificationRead);
});
document.querySelector("#userNotificationsRefresh")?.addEventListener("click",()=>void loadUserNotifications());
document.querySelector("#smartRecommendations")?.addEventListener("click",event=>{
  const card=event.target.closest("[data-smart-book]");
  if (card) void openBook(card.dataset.smartBook);
});
document.querySelector("#smartRecommendations")?.addEventListener("keydown",event=>{
  const card=event.target.closest("[data-smart-book]");
  if (card&&(event.key==="Enter"||event.key===" ")) {
    event.preventDefault();
    void openBook(card.dataset.smartBook);
  }
});
document.querySelector("#adminLoginForm").addEventListener("submit", submitAdminLogin);
document.querySelector("#adminLogout").addEventListener("click", logoutAdmin);
document.querySelector("#uploadForm").addEventListener("change", event => {
  const input = event.target.closest('input[type="file"][name]');
  if (input) updateAddBookUploadSelection(input);
});
document.querySelector('#uploadForm [name="coverUrl"]').addEventListener("input", event => {
  const coverInput = document.querySelector('#uploadForm [name="cover"]');
  if (coverInput?.files?.length) return;
  const value = String(event.currentTarget.value || "").trim();
  setAddBookUploadStatus(
    "cover",
    value ? "linked" : "empty",
    value ? "ყდა მითითებულია პოსტერის ბმულით; ცალკე სურათის ფაილი არ ატვირთულა." : addBookUploadStatusDefaults.cover
  );
});
document.querySelector("#uploadForm").addEventListener("submit", uploadBook);
document.querySelector("#bookInlineBack").addEventListener("click", () => closeInlineBook());
document.querySelector("#bookMetadataSearchButton").addEventListener("click", searchBookMetadata);
document.querySelector("#bookMetadataSearch").addEventListener("keydown", event => {
  if (event.key === "Enter") { event.preventDefault(); searchBookMetadata(); }
});
document.querySelector("#bookMetadataResults").addEventListener("click", event => {
  const button = event.target.closest("[data-book-metadata-use]");
  if (button) void useBookMetadata(button.dataset.bookMetadataUse);
});
document.querySelector("#translateBookDescription").addEventListener("click", () => translateBookDescription(false));
document.querySelectorAll("[data-translate-book-field]").forEach(button => {
  button.addEventListener("click", () => void translateBookField(button));
});
document.querySelector("#editFindBookDescription").addEventListener("click", () => void findEditBookDescription());
document.querySelector("#editTranslateBookDescription").addEventListener("click", () => void translateEditBookDescription());
document.querySelector("#adminBookEditCancel").addEventListener("click", () => closeAdminBookEditor());
document.querySelector("#adminBookEditCancelBottom").addEventListener("click", () => closeAdminBookEditor());
document.querySelector("#editBookForm").addEventListener("change", event => {
  const input = event.target.closest('input[type="file"][name]');
  if (input) updateEditBookUploadSelection(input);
  if (event.target.matches('[name="removeDownloadPdf"]')) {
    const remove = event.target.checked;
    const id = String(document.querySelector('#editBookForm [name="id"]')?.value || "");
    const book = books.find(item => String(item.id) === id);
    if (remove) {
      setEditBookUploadStatus("downloadPdfFile", "selected", "არსებული ჩამოსატვირთი PDF წაიშლება ცვლილებების შენახვისას.");
    } else if (book) {
      renderEditBookSavedFileStatuses(book);
    }
  }
});
document.querySelector('#editBookForm [name="coverUrl"]').addEventListener("input", event => {
  const input = document.querySelector('#editBookForm [name="cover"]');
  if (input?.files?.length) return;
  const id = String(document.querySelector('#editBookForm [name="id"]')?.value || "");
  const book = books.find(item => String(item.id) === id);
  const value = String(event.currentTarget.value || "").trim();
  if (value) {
    setEditBookUploadStatus(
      "cover",
      "linked",
      book?.coverPath
        ? "პოსტერის ახალი ბმული მითითებულია; შენახვისას ატვირთული ყდა ამ ბმულით ჩანაცვლდება."
        : "ყდა მითითებულია პოსტერის ბმულით; ცალკე სურათის ფაილი არ აიტვირთება."
    );
  } else if (book) {
    renderEditBookSavedFileStatuses(book);
  }
});
document.querySelector("#editBookForm").addEventListener("submit", saveBookEdits);
document.querySelector("#myShelfOpen")?.addEventListener("click",openMyShelfDialog);
document.querySelector("#favoriteAuthorsOpen")?.addEventListener("click",openFavoriteAuthorsPage);
document.querySelector("#favoriteAuthorsList").addEventListener("click",event=>{
  const button=event.target.closest("[data-toggle-favorite-author]");
  if(button)void toggleFavoriteAuthor(button.dataset.toggleFavoriteAuthor);
});
document.querySelector("#favoriteAuthorsList").addEventListener("change",event=>{
  const toggle=event.target.closest("[data-author-alert]");
  if(toggle)void saveFavoriteAuthorAlert(toggle.dataset.authorAlert,toggle.checked);
});
document.querySelector("#collectionsGrid").addEventListener("click",event=>{
  const card=event.target.closest("[data-open-collection]");
  if(card)openCollectionPage(card.dataset.openCollection);
});
document.querySelector("#newReleasesGrid").addEventListener("click",event=>{
  const card=event.target.closest("[data-open-new-release]");
  if(card)void openBook(card.dataset.openNewRelease);
});
document.querySelector("#favoriteAuthorFeed").addEventListener("click",event=>{
  const card=event.target.closest("[data-discovery-book]");
  if(card)void openBook(card.dataset.discoveryBook);
});
document.querySelector("#discoveryToggle").addEventListener("click", () => {
  if (discoveryPanelOpen) {
    window.location.assign("/");
    return;
  }
  window.location.assign("/?discover=1");
});
document.querySelector("#discoveryClose").addEventListener("click", () => {
  window.location.assign("/");
});
document.addEventListener("error", event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.classList.contains("book-poster")) return;
  const hub = image.closest("#discoveryHub");
  if (!hub) return;
  const coverElement = image.closest(".cover");
  if (!coverElement || coverElement.classList.contains("cover-image-failed")) return;
  const title = String(image.alt || "").replace(/^ყდა:\\s*/, "").trim();
  image.remove();
  coverElement.classList.add("cover-image-failed");
  const symbol = document.createElement("span");
  symbol.className = "cover-symbol";
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = "✦";
  const titleElement = document.createElement("span");
  titleElement.className = "cover-title";
  titleElement.textContent = title || "GegaEbooks";
  coverElement.append(symbol, titleElement);
}, true);

document.querySelector("#discoveryHub").addEventListener("click",event=>{
  const mood=event.target.closest("[data-discovery-mood]");
  if(mood){activeDiscoveryMood=mood.dataset.discoveryMood;renderDiscoveryHub();return;}
  if(event.target.closest("[data-clear-discovery-mood]")){activeDiscoveryMood="";renderDiscoveryHub();return;}
  const card=event.target.closest("[data-discovery-book]");
  if(card)void openBook(card.dataset.discoveryBook);
});
document.querySelector("#collectionForm").addEventListener("submit",saveCollection);
document.querySelector("#collectionFormReset").addEventListener("click",resetCollectionForm);
document.querySelector("#collectionAdminList").addEventListener("click",event=>{
  const edit=event.target.closest("[data-edit-collection]");
  if(edit){editCollection(edit.dataset.editCollection);return;}
  const remove=event.target.closest("[data-delete-collection]");
  if(remove)void deleteCollection(remove.dataset.deleteCollection);
});

document.querySelector("#physicalBookForm").addEventListener("submit",savePhysicalBook);
document.querySelector("#physicalBookFormReset").addEventListener("click",resetPhysicalBookForm);
document.querySelector("#physicalBookCoverFile").addEventListener("change",updatePhysicalBookCoverSelection);
document.querySelector('#physicalBookForm [name="coverUrl"]').addEventListener("input",() => {
  if (!document.querySelector("#physicalBookCoverFile").files?.length) updatePhysicalBookCoverSelection();
});
document.querySelector("#physicalBookPublisherForm").addEventListener("submit", addPhysicalBookPublisher);
document.querySelector("#physicalBookPublisherList").addEventListener("click", event => {
  const button = event.target.closest("[data-physical-publisher-delete]");
  if (button) void deletePhysicalBookPublisher(button.dataset.physicalPublisherDelete);
});
document.querySelector("#physicalBookFindDescription").addEventListener("click", () => void searchPhysicalBookDescription());
document.querySelector("#physicalBookFindMetadata").addEventListener("click", () => void searchPhysicalBookMetadata());
document.querySelector("#physicalBookMetadataResults").addEventListener("click", event => {
  const button = event.target.closest("[data-physical-metadata-use]");
  if (button) usePhysicalBookMetadata(button.dataset.physicalMetadataUse);
});
document.querySelector('#physicalBookForm [name="title"]').addEventListener("input", () => {
  if (physicalBookMetadataMatches.length) clearPhysicalBookMetadataLookup();
});
document.querySelector('#physicalBookForm [name="author"]').addEventListener("input", () => {
  const notice = document.querySelector("#physicalBookTranslationNotice");
  if (!notice) return;
  notice.textContent = "";
  notice.classList.add("hidden");
  notice.classList.remove("error");
});
document.querySelector("#physicalBookDescriptionResults").addEventListener("click", event => {
  const button = event.target.closest("[data-physical-description-use]");
  if (button) usePhysicalBookDescription(button.dataset.physicalDescriptionUse);
});
document.querySelector("#physicalBookTranslateDescription").addEventListener("click", () => void translatePhysicalBookDescription());
document.querySelector("#physicalBookGenre").addEventListener("change",togglePhysicalBookCustomFields);
document.querySelector("#physicalBookLanguage").addEventListener("change",togglePhysicalBookCustomFields);

document.querySelector("#myShelfDialog").addEventListener("click",event=>{
  const tab=event.target.closest("[data-shelf-tab]");if(tab){currentShelfFilter=tab.dataset.shelfTab;renderMyShelf();return;}
  const remove=event.target.closest("[data-remove-shelf]");if(remove){saveShelfStatus(remove.dataset.removeShelf,"");return;}
  const details=event.target.closest("[data-open-shelf-book]");if(details){openBook(details.dataset.openShelfBook);return;}
  const action=event.target.closest("[data-book-action]");if(action)handleBookAction(action);
});
document.querySelector("#userReadingListForm").addEventListener("submit",createUserReadingList);
document.querySelector("#userReadingListsContent").addEventListener("click",event=>{
  const removeItem=event.target.closest("[data-remove-reading-list-item]");
  if(removeItem){void removeBookFromUserReadingList(removeItem.dataset.removeReadingListItem);return;}
  const removeList=event.target.closest("[data-delete-reading-list]");
  if(removeList){void deleteUserReadingList(removeList.dataset.deleteReadingList);return;}
  const book=event.target.closest("[data-open-shelf-book]");
  if(book)void openBook(book.dataset.openShelfBook);
});
document.querySelector("#myShelfDialog").addEventListener("change",event=>{
  const selector=event.target.closest("[data-shelf-status-change]");if(selector)saveShelfStatus(selector.dataset.shelfStatusChange,selector.value);
});
document.querySelector("#bookDetails").addEventListener("change", event => {
  const selector = event.target.closest("[data-book-shelf-select]");
  if (selector) saveShelfStatus(selector.dataset.bookShelfSelect, selector.value);
});
document.querySelector("#readerPersonalTools").addEventListener("click",event=>{
  const action=event.target.closest("[data-reader-annotation-type]");
  if(action){openReaderAnnotationDialog(action.dataset.readerAnnotationType);return;}
  if(event.target.closest("#readerAnnotationsOpen")){
    if(!currentUser){openAccountDialog();return;}
    void loadReaderAnnotations(activeReader?.bookId).then(()=>document.querySelector("#readerAnnotationsDialog").showModal());
  }
});
document.querySelector("#readerAnnotationForm").addEventListener("submit",submitReaderAnnotation);
document.querySelector("#readerAnnotationsList").addEventListener("click",event=>{
  const jump=event.target.closest("[data-jump-reader-annotation]");
  if(jump){void jumpToReaderAnnotation(jump.dataset.jumpReaderAnnotation);return;}
  const remove=event.target.closest("[data-delete-reader-annotation]");
  if(remove){void deleteReaderAnnotation(remove.dataset.deleteReaderAnnotation,remove);return;}
});
document.querySelector("#bookDetails").addEventListener("click", event => {  const addToList=event.target.closest("[data-add-book-reading-list]");
  if(addToList){void addBookToUserReadingList(addToList.dataset.addBookReadingList);return;}
  if(event.target.closest("[data-open-user-reading-lists]")){void openMyShelfDialog("want_to_read");return;}

  const useAuthorPhotoButton = event.target.closest("[data-author-photo-use]");
  if (useAuthorPhotoButton) {
    void useAuthorPhoto(useAuthorPhotoButton);
    return;
  }
  const useBiography = event.target.closest("[data-author-biography-use]");
  if (useBiography) {
    const selected = authorBiographyMatches[Number(useBiography.dataset.authorBiographyUse)];
    const form = useBiography.closest("[data-author-profile-form]");
    const field = form?.elements?.biography;
    const source = form?.querySelector("[data-author-biography-source]");
    const notice = form?.querySelector("#authorProfileNotice");
    if (selected && field) {
      field.value = selected.biography;
      if (source) {
        source.innerHTML = 'ბიოგრაფიის წყარო: <a href="' + escapeHtml(selected.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(selected.title + " · " + selected.languageLabel + " Wikipedia") + ' ↗</a>';
      }
      setNotice(notice, selected.language === "en"
        ? "ბიოგრაფია ჩაიტვირთა ინგლისურად. საჭიროების შემთხვევაში გამოიყენე ქართულად თარგმნის ღილაკი."
        : "ბიოგრაფია ჩაიტვირთა ქართულ Wikipedia-დან. შენახვამდე გადაამოწმე ტექსტი.");
      field.focus();
    }
    return;
  }
  const translateBiography = event.target.closest("[data-author-profile-translate]");
  if (translateBiography) {
    void translateAuthorBiography(translateBiography);
    return;
  }
  const editAuthorProfile = event.target.closest("[data-author-profile-edit]");
  if (editAuthorProfile) {
    document.querySelector("#bookDetails [data-author-profile-editor]")?.classList.toggle("hidden");
    return;
  }
  const cancelAuthorProfile = event.target.closest("[data-author-profile-cancel]");
  if (cancelAuthorProfile) {
    document.querySelector("#bookDetails [data-author-profile-editor]")?.classList.add("hidden");
    return;
  }
  const authorPageButton = event.target.closest("[data-open-author]");
  if (authorPageButton) {
    openAuthorPage(authorPageButton.dataset.openAuthor);
    return;
  }
  const allAuthorsBack = event.target.closest("[data-all-authors-back]");
  if (allAuthorsBack) {
    closeInlineBook();
    return;
  }
  const authorPageBack = event.target.closest("[data-author-page-back]");
  if (authorPageBack) {
    if (authorProfileReturnToDirectory) {
      openAllAuthorsPage();
    } else {
      closeInlineBook();
    }
    return;
  }
  const editOpenedBookButton = event.target.closest("[data-edit-open-book]");
  if (editOpenedBookButton) {
    if (!isAdmin) return;
    const bookId = String(editOpenedBookButton.dataset.editOpenBook || "");
    if (bookId) {
      window.location.assign("/?admin=1&editBook=" + encodeURIComponent(bookId));
    }
    return;
  }
  const requestDownloadButton = event.target.closest("[data-request-download-book]");
  if (requestDownloadButton) {
    void submitDownloadRequest(requestDownloadButton);
    return;
  }
  const reportButton = event.target.closest("[data-report-book]");
  if (reportButton) {
    openBookReportDialog(reportButton.dataset.reportBook);
    return;
  }
  const favoriteAuthorButton = event.target.closest("[data-open-favorite-author]");
  if (favoriteAuthorButton) {
    activeFavoriteAuthorKey = normalizeAuthorKey(favoriteAuthorButton.dataset.openFavoriteAuthor);
    renderFavoriteAuthorsPage();
    return;
  }
  const favoriteAuthorsBack = event.target.closest("[data-favorite-authors-back]");
  if (favoriteAuthorsBack) {
    activeFavoriteAuthorKey = "";
    renderFavoriteAuthorsPage();
    return;
  }
  const ratingButton=event.target.closest("[data-book-rating]");
  if(ratingButton){saveBookRating(ratingButton.dataset.id,ratingButton.dataset.bookRating);return;}
  const seriesButton = event.target.closest("[data-open-series]");
  if (seriesButton) { openSeriesPage(seriesButton.dataset.openSeries); return; }
  const shareButton = event.target.closest("[data-share-book]");
  if (shareButton) { void shareBook(shareButton.dataset.shareBook); return; }
  const favoriteButton = event.target.closest("[data-favorite-author]");
  if (favoriteButton) { void toggleFavoriteAuthor(favoriteButton.dataset.favoriteAuthor); return; }
  const discoveryBook = event.target.closest("[data-discovery-book]");
  if (discoveryBook) { void openBook(discoveryBook.dataset.discoveryBook); return; }
  const accountButton = event.target.closest("[data-open-account]");
  if (accountButton) {
    closeInlineBook({scroll:false});
    openAccountDialog();
    return;
  }
  const button = event.target.closest("[data-book-action]");
  if (button) handleBookAction(button);
});
document.querySelector("#onlineReadingToggle").addEventListener("change", async event => {
  const toggle = event.currentTarget;
  const nextValue = toggle.checked;
  await saveGlobalSiteSetting({
    column:"online_reading_enabled",
    nextValue,
    previousValue:onlineReadingEnabled,
    toggle,
    label:"ონლაინ წაკითხვა",
    onSaved:value => { onlineReadingEnabled = value; }
  });
});

document.querySelector("#previewToggle").addEventListener("change", async event => {
  const toggle = event.currentTarget;
  const nextValue = toggle.checked;
  await saveGlobalSiteSetting({
    column:"preview_enabled",
    nextValue,
    previousValue:previewEnabled,
    toggle,
    label:"5-გვერდიანი გადახედვა",
    onSaved:value => { previewEnabled = value; }
  });
});

document.querySelector("#downloadsToggle").addEventListener("change", async event => {
  const toggle = event.currentTarget;
  const nextValue = toggle.checked;
  await saveGlobalSiteSetting({
    column:"downloads_enabled",
    nextValue,
    previousValue:downloadsEnabled,
    toggle,
    label:"ჩამოტვირთვა",
    onSaved:value => { downloadsEnabled = value; }
  });
});

const extraSiteSettingHandlers = [
  {
    selector:"#registrationToggle", column:"registration_enabled",
    get previous(){ return registrationEnabled; }, label:"რეგისტრაცია",
    save:value => { registrationEnabled=value; }
  },
  {
    selector:"#maintenanceToggle", column:"maintenance_mode",
    get previous(){ return maintenanceModeEnabled; }, label:"Maintenance Mode",
    save:value => { maintenanceModeEnabled=value; applyMaintenanceMode(); }
  }
];
extraSiteSettingHandlers.forEach(item => {
  const toggle=document.querySelector(item.selector);
  toggle?.addEventListener("change", async () => {
    const nextValue=toggle.checked;
    await saveGlobalSiteSetting({
      column:item.column,nextValue,previousValue:item.previous,toggle,label:item.label,
      onSaved:item.save
    });
  });
});

document.querySelector("#adminSettings").addEventListener("change", async event => {
  const homePanelToggle = event.target.closest("[data-home-panel-toggle]");
  if (homePanelToggle) {
    await saveHomepagePanelSetting(homePanelToggle);
    return;
  }
  const toggle = event.target.closest("[data-book-detail-field]");
  if (!toggle) return;
  const field = toggle.dataset.bookDetailField;
  const columnByField = {
    author:"show_book_author",genre:"show_book_genre",description:"show_book_description",
    series:"show_book_series",format:"show_book_format",publishedDate:"show_book_published_date",
    publisher:"show_book_publisher",pageCount:"show_book_page_count",language:"show_book_language",
    metadataSource:"show_book_metadata_source"
  };
  const column = columnByField[field];
  if (!column || !Object.prototype.hasOwnProperty.call(bookDetailVisibility,field)) return;
  await saveGlobalSiteSetting({
    column,nextValue:toggle.checked,previousValue:bookDetailVisibility[field],toggle,
    label:"წიგნის ინფორმაციის ხილვადობა",
    onSaved:value => { bookDetailVisibility[field]=value; }
  });
});

document.querySelectorAll("[data-settings-category]").forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.settingsCategory;
    document.querySelectorAll("[data-settings-category]").forEach(tab => {
      const active = tab === button;
      tab.classList.toggle("active",active);
      tab.setAttribute("aria-selected",String(active));
    });
    document.querySelectorAll("[data-settings-panel]").forEach(panel => {
      const active = panel.dataset.settingsPanel === category;
      panel.classList.toggle("hidden",!active);
      panel.classList.toggle("active",active);
    });
  });
});
document.querySelector("#openUsersFromSettings").addEventListener("click", () => showAdminTab("users"));
document.querySelector("#maintenanceMessageSave").addEventListener("click", () => void saveMaintenanceMessage());

document.querySelector("#readerPrev").addEventListener("click", () => changeReaderPage(-1));
document.querySelector("#readerNext").addEventListener("click", () => changeReaderPage(1));
document.querySelector("#readerZoomOut").addEventListener("click", () =>
  setReaderZoom((activeReader?.zoom || 1) - 0.1)
);
document.querySelector("#readerZoomIn").addEventListener("click", () =>
  setReaderZoom((activeReader?.zoom || 1) + 0.1)
);
document.querySelector("#readerZoomReset").addEventListener("click", () => setReaderZoom(1));
document.querySelector("#readerSettingsToggle").addEventListener("click", () => toggleReaderSettings());
document.querySelectorAll("[data-reader-preference]").forEach(control => {
  const eventName = control.type === "range" ? "input" : "change";
  control.addEventListener(eventName, () => handleReaderPreferenceChange(control));
});
document.querySelector("#readerFullscreen").addEventListener("click", toggleReaderFullscreen);
document.querySelector("#readerFontDecrease").addEventListener("click", () => changeReaderFontSize(-10));
document.querySelector("#readerFontIncrease").addEventListener("click", () => changeReaderFontSize(10));
document.addEventListener("fullscreenchange", handleReaderFullscreenChange);
document.querySelector("#readerBack").addEventListener("click", () => void closeReader());
document.querySelector("#readerMinimize").addEventListener("click", () => void minimizeReaderWindow());
document.querySelector("#readerMinimizedDock").addEventListener("click", () => void restoreReaderWindow());
window.addEventListener("resize", () => {
  if (activeReader?.type !== "pdf") return;
  window.clearTimeout(readerResizeTimer);
  readerResizeTimer = window.setTimeout(() => {
    if (activeReader?.type === "pdf") {
      renderPdfPage(activeReader.page).catch(error => console.error("PDF resize error:", error));
    }
  }, 120);
}, {passive:true});
document.querySelectorAll("[data-close]").forEach(button =>
  button.addEventListener("click", () => document.getElementById(button.dataset.close).close())
);
document.querySelectorAll("dialog").forEach(dialog =>
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); })
);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") void syncUserActivity();
});


/* Catalog sidebars use CSS sticky positioning; no scroll handlers or JS pinning. */


if (configured) {
  // Supabase emits INITIAL_SESSION once on subscription. Use it as the single
  // source of truth on refresh instead of racing it against a parallel getSession().
  db.auth.onAuthStateChange((event, session) => {
    Promise.resolve().then(async () => {
      await refreshCurrentUser(session?.user || null);
      if (event === "INITIAL_SESSION" && isAdminPage) await openAdminPanel();
    }).catch(error => {
      console.error(error);
      renderAccountStateSafely();
      if (event === "INITIAL_SESSION" && isAdminPage) {
        showAdminLogin("ავტორიზაციის შემოწმება ვერ მოხერხდა. სცადე თავიდან.", true);
      }
    }).finally(() => {
      if (event === "INITIAL_SESSION") resolveInitialAuthStateReady();
    });
  });
}

function revealInitialSite() {
  renderAccountStateSafely();
  applyHomepageSettings();
  applyMaintenanceMode();
  document.documentElement.classList.remove("site-initializing");
  document.querySelector("#siteBootScreen")?.remove();
  if (isStandaloneReaderPage) void launchStandaloneReaderRoute();
}

if (!configured) {
  books = starterBooks.map(book => ({...book, demo:true}));
  renderAccountStateSafely();
  render();
  revealInitialSite();
} else {
  render();

  // Keep the initial page covered until the catalog, site settings, and auth
  // state have all reached their first stable render. They load in parallel.
  const initialBooksReady = loadBooks().catch(error => {
    console.error(error);
    grid.innerHTML = "";
    document.querySelector("#count").textContent = "შეცდომა";
    document.querySelector("#empty").classList.remove("hidden");
    document.querySelector("#empty").textContent = "ბიბლიოთეკის ჩატვირთვა ვერ მოხერხდა. სცადე მოგვიანებით.";
  });
  const initialSettingsReady = loadSettings().catch(error => {
    console.error("Could not load initial site settings:", error);
  });

  const initialSiteReady = Promise.allSettled([
    initialBooksReady,
    initialSettingsReady,
    initialAuthStateReady
  ]);
  const initialBookRoute = new URLSearchParams(window.location.search).has("book");
  if (initialBookRoute) {
    // Deep-linked readers must not wait forever for the initial auth event.
    // The reader performs its own session check before requesting a signed file URL.
    const initialReaderFallback = new Promise(resolve => {
      window.setTimeout(() => {
        console.warn("Reader startup waited too long for initial auth/settings; opening the reader anyway.");
        resolve();
      }, 10000);
    });
    Promise.race([initialSiteReady, initialReaderFallback]).then(revealInitialSite);
  } else {
    const initialSiteFallback = new Promise(resolve => {
      window.setTimeout(() => {
        console.warn("Initial site data took too long; showing the library while pending requests continue.");
        resolve();
      }, 10000);
    });
    Promise.race([initialSiteReady, initialSiteFallback]).then(revealInitialSite);
  }
}
