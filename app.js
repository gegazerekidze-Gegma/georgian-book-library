const starterBooks = [
 {id:"demo-1",title:"მარტოსული პლანეტა",author:"ნიკა ლომიძე",genre:"სამეცნიერო ფანტასტიკა",year:"2024",description:"მომავლის სამყაროში მოგზაურობა, სადაც ერთი აღმოჩენა კაცობრიობის ბედს ცვლის.",tone:"tone1",symbol:"✦",format:"EPUB"},
 {id:"demo-2",title:"ჩრდილის ქალაქი",author:"ანა ბერიძე",genre:"დეტექტივი",year:"2023",description:"ქალაქში მომხდარი უცნაური ამბები გამომძიებელს წარსულის საიდუმლოებამდე მიიყვანს.",tone:"tone2",symbol:"⌁",format:"PDF"},
 {id:"demo-3",title:"უკანასკნელი სიზმარი",author:"გიორგი ქავთარაძე",genre:"დრამა",year:"2022",description:"ემოციური ამბავი არჩევანზე, დანაკარგსა და მეორე შანსზე.",tone:"tone3",symbol:"☾",format:"EPUB"},
 {id:"demo-4",title:"მწვანე ჰორიზონტი",author:"მარიამ გელაშვილი",genre:"ფანტასტიკა",year:"2025",description:"ფანტასტიკური თავგადასავალი უცნობ მიწაზე, სადაც ბუნებას საკუთარი მეხსიერება აქვს.",tone:"tone4",symbol:"❋",format:"PDF"},
 {id:"demo-5",title:"მინის ოთახი",author:"დავით მაისურაძე",genre:"დეტექტივი",year:"2021",description:"დახურული ოთახის საიდუმლო, რომელშიც ყველა მოწმე რაღაცას მალავს.",tone:"tone5",symbol:"◇",format:"PDF"},
 {id:"demo-6",title:"დროის მიღმა",author:"ელენე ჯაფარიძე",genre:"სამეცნიერო ფანტასტიკა",year:"2024",description:"მეცნიერი ექსპერიმენტს ატარებს, რომელიც დროის აღქმას სამუდამოდ ცვლის.",tone:"tone6",symbol:"⌛",format:"EPUB"}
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
let downloadsEnabled = true;
let onlineReadingEnabled = true;
let onlineReadingSettingAvailable = true;
let perBookReadingSettingAvailable = true;
let adminUser = null;
let isAdmin = false;
let loadingBooks = false;
const grid = document.querySelector("#bookGrid");
const filters = document.querySelector("#filters");
const search = document.querySelector("#search");
const bookDialog = document.querySelector("#bookDialog");
const adminDialog = document.querySelector("#adminDialog");

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
}

function mapBook(row) {
  const coverUrl = row.cover_path
    ? db.storage.from("book-covers").getPublicUrl(row.cover_path).data.publicUrl
    : null;
  return {
    id: row.id, title: row.title, author: row.author, description: row.description || "",
    genre: row.genre || "სხვა", year: row.year || "", format: row.file_format || "PDF",
    filePath: row.file_path, coverPath: row.cover_path, coverUrl, tone: "tone1", symbol: "✦",
    createdAt: row.created_at, isPublished: row.is_published,
    onlineReadingEnabled: row.online_reading_enabled ?? true,
    downloadEnabled: row.download_enabled ?? true,
    demo: false
  };
}

function cover(book) {
  const image = book.coverUrl
    ? `<img class="book-poster" src="${escapeHtml(book.coverUrl)}" alt="ყდა: ${escapeHtml(book.title)}">`
    : `<span class="cover-symbol">${escapeHtml(book.symbol || "✦")}</span><span class="cover-title">${escapeHtml(book.title)}</span><span class="cover-author">${escapeHtml(book.author)}</span>`;
  const formatBadge = book.format
    ? `<span class="poster-format">${escapeHtml(book.format)}</span>`
    : "";
  return `<div class="cover ${escapeHtml(book.tone || "tone1")}">${image}${formatBadge}</div>`;
}

function renderHeroPosters() {
  const latestPublished = books
    .filter(book => book.demo || book.isPublished === true)
    .sort((a, b) => {
      const dateA = Date.parse(a.createdAt || "") || 0;
      const dateB = Date.parse(b.createdAt || "") || 0;
      return dateB - dateA;
    })
    .slice(0, 3);

  const slots = [
    document.querySelector("#heroPosterLeft"),
    document.querySelector("#heroPosterCenter"),
    document.querySelector("#heroPosterRight")
  ];

  slots.forEach((slot, index) => {
    if (!slot) return;
    const book = latestPublished[index];

    if (!book) {
      slot.hidden = true;
      slot.innerHTML = "";
      return;
    }

    slot.hidden = false;
    slot.setAttribute("aria-label", `${book.title} — ${book.author}`);
    slot.innerHTML = book.coverUrl
      ? `<img class="hero-poster-image" src="${escapeHtml(book.coverUrl)}" alt="">`
      : `<div class="hero-poster-placeholder">
          <span>${escapeHtml(book.title)}</span>
          <small>${escapeHtml(book.author)}</small>
        </div>`;
  });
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

function render() {
  renderHeroPosters();
  renderFilters();
  const query = search.value.trim().toLocaleLowerCase();
  const visibleBooks = books.filter(book => book.demo || book.isPublished === true);
  const filtered = visibleBooks.filter(book =>
    (activeGenre === "ყველა" || book.genre === activeGenre) &&
    (`${book.title} ${book.author} ${book.genre}`).toLocaleLowerCase().includes(query)
  );
  grid.innerHTML = filtered.map(book => `
    <article class="book-card" data-id="${escapeHtml(book.id)}">
      ${cover(book)}
      <div class="book-info">
        <h3>${escapeHtml(book.title)}</h3><p>${escapeHtml(book.author)}</p>
        <div class="book-tags"><span>${escapeHtml(book.genre)}</span></div>
      </div>
    </article>`).join("");
  document.querySelector("#count").textContent = `${filtered.length} წიგნი`;
  document.querySelector("#empty").classList.toggle("hidden", filtered.length !== 0);
  grid.querySelectorAll(".book-card").forEach(card =>
    card.addEventListener("click", () => openBook(card.dataset.id))
  );
}

function setNotice(element, message, isError = false) {
  element.textContent = message;
  element.classList.remove("hidden");
  element.classList.toggle("error", isError);
}

function isMissingOnlineReadingColumn(error) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("online_reading_enabled") &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

async function loadSettings() {
  if (!db) return;
  let {data, error} = await db.from("site_settings")
    .select("downloads_enabled, online_reading_enabled").eq("id", true).maybeSingle();

  onlineReadingSettingAvailable = true;
  if (error && isMissingOnlineReadingColumn(error)) {
    // Keep the current site working until the one-time SQL migration is applied.
    const fallback = await db.from("site_settings")
      .select("downloads_enabled").eq("id", true).maybeSingle();
    if (fallback.error) throw fallback.error;
    data = fallback.data;
    onlineReadingEnabled = true;
    onlineReadingSettingAvailable = false;
  } else if (error) {
    throw error;
  } else {
    onlineReadingEnabled = data?.online_reading_enabled ?? true;
  }

  downloadsEnabled = data?.downloads_enabled ?? true;
  const downloadToggle = document.querySelector("#downloadsToggle");
  if (downloadToggle) downloadToggle.checked = downloadsEnabled;

  const readToggle = document.querySelector("#onlineReadingToggle");
  const readHelp = document.querySelector("#onlineReadingHelp");
  if (readToggle) {
    readToggle.checked = onlineReadingEnabled;
    readToggle.disabled = !onlineReadingSettingAvailable;
  }
  if (readHelp && !onlineReadingSettingAvailable) {
    readHelp.textContent = "ჩამრთველის გასააქტიურებლად ჯერ Supabase-ში საჭიროა ონლაინ წაკითხვის პარამეტრის დამატება.";
  } else if (readHelp) {
    readHelp.textContent = onlineReadingEnabled
      ? "ონლაინ წაკითხვა ჩართულია — ვიზიტორებს წიგნების საიტიდან წაკითხვა შეუძლიათ."
      : "გამორთვისას ვიზიტორები წიგნებს საიტიდან ონლაინ ვეღარ წაიკითხავენ.";
  }
}

async function loadBooks() {
  if (!db) return;
  if (loadingBooks) return;
  loadingBooks = true;
  let {data, error} = await db.from("books")
    .select("id,title,author,description,genre,year,cover_path,file_path,file_format,online_reading_enabled,download_enabled,is_published,created_at")
    .order("created_at", {ascending:false});

  perBookReadingSettingAvailable = true;
  if (error && isMissingOnlineReadingColumn(error)) {
    // Preserve catalog availability until the per-book permission migration is applied.
    const legacy = await db.from("books")
      .select("id,title,author,description,genre,year,cover_path,file_path,file_format,download_enabled,is_published,created_at")
      .order("created_at", {ascending:false});
    data = legacy.data;
    error = legacy.error;
    perBookReadingSettingAvailable = false;
  }
  loadingBooks = false;
  const addReadToggle = document.querySelector("#addOnlineReadingToggle");
  const addReadHelp = document.querySelector("#addOnlineReadingHelp");
  if (addReadToggle) addReadToggle.disabled = !perBookReadingSettingAvailable;
  if (addReadHelp && !perBookReadingSettingAvailable) {
    addReadHelp.textContent = "ჩამრთველის გამოსაყენებლად Supabase-ში ჯერ წიგნის პარამეტრის SQL მიგრაცია გაუშვი.";
  } else if (addReadHelp) {
    addReadHelp.textContent = "ამ წიგნის ონლაინ წაკითხვა შესაძლებელი იქნება.";
  }
  if (error) {
    console.error(error);
    grid.innerHTML = "";
    setNotice(document.querySelector("#adminAuthNotice"),
      "ბიბლიოთეკის ჩატვირთვა ვერ მოხერხდა. შეამოწმე Supabase SQL წესები.", true);
    return;
  }
  books = (data || []).map(mapBook);
  render();
  if (isAdmin) renderAdminBooks();
}

async function getAdminRecord(user) {
  const {data, error} = await db.from("admin_users")
    .select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

function showAdminWorkspace(user) {
  document.querySelector("#adminLogin").classList.add("hidden");
  document.querySelector("#adminWorkspace").classList.remove("hidden");
  document.querySelector("#adminSignedInAs").textContent = user.email || "ადმინისტრატორი";
  showAdminTab("manage");
}

function showAdminLogin(message = "", isError = false) {
  document.querySelector("#adminWorkspace").classList.add("hidden");
  document.querySelector("#adminLogin").classList.remove("hidden");
  const notice = document.querySelector("#adminAuthNotice");
  if (message) setNotice(notice, message, isError);
  else notice.classList.add("hidden");
}

async function openAdminPanel() {
  adminDialog.showModal();
  if (!configured) {
    showAdminLogin("ჯერ შეავსე Supabase მისამართი და Publishable Key ფაილში supabase-config.js.", true);
    return;
  }
  const {data:{session}} = await db.auth.getSession();
  if (!session?.user) {
    showAdminLogin();
    return;
  }
  try {
    const allowed = await getAdminRecord(session.user);
    if (!allowed) {
      await db.auth.signOut();
      showAdminLogin("ამ ანგარიშს ადმინისტრატორის უფლება არ აქვს.", true);
      return;
    }
    adminUser = session.user;
    isAdmin = true;
    showAdminWorkspace(session.user);
    await Promise.all([loadBooks(), loadSettings()]);
  } catch (error) {
    console.error(error);
    showAdminLogin("ავტორიზაციის შემოწმება ვერ მოხერხდა. სცადე თავიდან.", true);
  }
}

function showAdminTab(tab) {
  document.querySelectorAll(".admin-tab").forEach(button =>
    button.classList.toggle("active", button.dataset.tab === tab)
  );
  document.querySelectorAll(".admin-pane").forEach(pane => pane.classList.add("hidden"));
  const paneId = {manage:"adminManage", add:"adminAdd", settings:"adminSettings"}[tab];
  document.getElementById(paneId).classList.remove("hidden");
  if (tab === "manage") renderAdminBooks();
}

async function openBook(id) {
  const book = books.find(item => String(item.id) === String(id));
  if (!book) return;
  const details = document.querySelector("#bookDetails");
  const accessActions = [
    onlineReadingEnabled && book.onlineReadingEnabled !== false
      ? `<button class="primary-btn" type="button" data-book-action="read" data-id="${escapeHtml(book.id)}">ონლაინ წაკითხვა ↗</button>`
      : "",
    downloadsEnabled && book.downloadEnabled
      ? `<button class="secondary-btn" type="button" data-book-action="download" data-id="${escapeHtml(book.id)}">ჩამოტვირთვა ↓</button>`
      : ""
  ].filter(Boolean);
  const actions = book.demo
    ? '<p class="muted">დემო ჩანაწერია და ფაილი ატვირთული არ არის.</p>'
    : accessActions.length
      ? `<div class="detail-actions">${accessActions.join("")}</div>`
      : '<p class="muted">ონლაინ წაკითხვა და ჩამოტვირთვა ამჟამად გამორთულია.</p>';
  details.innerHTML = `
    <div class="detail-layout">${cover(book)}<div>
      <div class="eyebrow">${escapeHtml(book.genre)} ${book.year ? "· " + escapeHtml(book.year) : ""}</div>
      <h2>${escapeHtml(book.title)}</h2><div style="font-size:12px;color:#b6b7be">${escapeHtml(book.author)}</div>
      <p>${escapeHtml(book.description || "აღწერა ჯერ დამატებული არ არის.")}</p>${actions}
    </div></div>`;
  bookDialog.showModal();
}

async function getBookAccess(bookId, action) {
  const {data, error} = await db.functions.invoke("book-access", {body:{bookId, action}});
  if (error) throw error;
  if (!data?.url) throw new Error("ფაილის ბმული ვერ მივიღეთ.");
  return data.url;
}

async function handleBookAction(button) {
  const {id, bookAction} = button.dataset;
  const book = books.find(item => String(item.id) === String(id));
  if (!book || !db) return;
  const popup = bookAction === "read" ? window.open("about:blank", "_blank") : null;
  button.disabled = true;
  const original = button.textContent;
  button.textContent = "იტვირთება...";
  try {
    const url = await getBookAccess(id, bookAction);
    if (bookAction === "read") {
      if (popup) popup.location = url;
      else window.location.href = url;
    } else {
      window.location.href = url;
    }
  } catch (error) {
    if (popup) popup.close();
    alert(error.message || "ფაილის გახსნა ვერ მოხერხდა.");
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}

function renderAdminBooks() {
  const list = document.querySelector("#adminBookList");
  list.innerHTML = books.map(book => `
    <div class="admin-book-row">
      ${book.coverUrl
        ? `<img class="mini-cover" src="${escapeHtml(book.coverUrl)}" alt="">`
        : `<div class="mini-cover ${escapeHtml(book.tone || "")}" style="display:grid;place-items:center;color:#fff;font-size:20px">✦</div>`}
      <div><b>${escapeHtml(book.title)}</b><small>${escapeHtml(book.author)} · ${escapeHtml(book.format)} · ${book.isPublished ? "გამოქვეყნებული" : "დრაფტი"}</small></div>
      <div class="admin-actions">
        <button data-publish="${escapeHtml(book.id)}">${book.isPublished ? "დრაფტად" : "გამოქვეყნება"}</button>
        <button data-edit="${escapeHtml(book.id)}">რედაქტირება</button>
        <button class="danger" data-delete="${escapeHtml(book.id)}">წაშლა</button>
      </div>
    </div>`).join("") || '<p class="muted">ჯერ წიგნები არ არის დამატებული.</p>';

  list.querySelectorAll("[data-edit]").forEach(button =>
    button.addEventListener("click", () => editBook(button.dataset.edit))
  );
  list.querySelectorAll("[data-delete]").forEach(button =>
    button.addEventListener("click", () => deleteBook(button.dataset.delete))
  );
  list.querySelectorAll("[data-publish]").forEach(button =>
    button.addEventListener("click", () => togglePublished(button.dataset.publish))
  );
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
  form.elements.description.value = book.description || "";
  form.elements.downloadEnabled.checked = Boolean(book.downloadEnabled);

  const coverPreview = document.querySelector("#editCoverPreview");
  const coverCurrent = document.querySelector("#editCoverCurrent");
  if (book.coverUrl) {
    coverPreview.src = book.coverUrl;
    coverCurrent.classList.remove("hidden");
  } else {
    coverPreview.removeAttribute("src");
    coverCurrent.classList.add("hidden");
  }

  document.querySelector("#editCurrentFile").textContent =
    book.format ? `მიმდინარე ფაილი: ${book.format}` : "მიმდინარე ფაილი მითითებული არ არის";
  document.querySelector("#editBookNotice").classList.add("hidden");
  document.querySelector("#editBookDialog").showModal();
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
  const allowDownload = fd.get("downloadEnabled") === "on";
  const newFile = fd.get("file");
  const newCover = fd.get("cover");
  const notice = document.querySelector("#editBookNotice");

  if (!title || !author) {
    return setNotice(notice, "სათაური და ავტორი სავალდებულოა.", true);
  }

  let fileExt = null;
  if (newFile instanceof File && newFile.size) {
    fileExt = newFile.name.toLowerCase().split(".").pop();
    if (!["pdf", "epub"].includes(fileExt)) {
      return setNotice(notice, "წიგნის ფაილი უნდა იყოს PDF ან EPUB.", true);
    }
    if (newFile.size > 50 * 1024 * 1024) {
      return setNotice(notice, "ფაილი 50 MB-ზე დიდია. შეამცირე ზომა და სცადე თავიდან.", true);
    }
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
  let newCoverPath = null;
  let databaseSaved = false;

  try {
    if (newFile instanceof File && newFile.size) {
      newFilePath = `books/${id}/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;
      const {error} = await db.storage.from("book-files").upload(newFilePath, newFile, {
        contentType: fileExt === "pdf" ? "application/pdf" : "application/epub+zip",
        upsert: false
      });
      if (error) throw error;
    }

    if (newCover instanceof File && newCover.size) {
      const coverExt = (newCover.name.toLowerCase().split(".").pop() || "img")
        .replace(/[^a-z0-9]/g, "") || "img";
      newCoverPath = `covers/${id}/${Date.now()}-${crypto.randomUUID()}.${coverExt}`;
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
      download_enabled: allowDownload,
      updated_at: new Date().toISOString()
    };
    if (newFilePath) {
      changes.file_path = newFilePath;
      changes.file_format = fileExt.toUpperCase();
    }
    if (newCoverPath) changes.cover_path = newCoverPath;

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
    if (newCoverPath && book.coverPath) {
      cleanup.push(db.storage.from("book-covers").remove([book.coverPath]));
    }
    const cleanupResults = await Promise.allSettled(cleanup);
    cleanupResults.forEach(result => {
      if (result.status === "rejected" || result.value?.error) {
        console.warn("Could not remove replaced storage object:", result);
      }
    });

    await loadBooks();
    document.querySelector("#editBookDialog").close();
    setNotice(document.querySelector("#uploadNotice"), "წიგნის ცვლილებები წარმატებით შეინახა.");
    showAdminTab("manage");
  } catch (error) {
    console.error("Book edit failed:", error);
    if (!databaseSaved) {
      const rollback = [];
      if (newFilePath) rollback.push(db.storage.from("book-files").remove([newFilePath]));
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
  if (!book || !confirm(`წავშალოთ „${book.title}“?`)) return;
  const {error} = await db.from("books").delete().eq("id", id);
  if (error) return alert("წაშლა ვერ მოხერხდა: " + error.message);
  const paths = [];
  if (book.filePath) paths.push(db.storage.from("book-files").remove([book.filePath]));
  if (book.coverPath) paths.push(db.storage.from("book-covers").remove([book.coverPath]));
  await Promise.all(paths);
  await loadBooks();
}

async function uploadBook(event) {
  event.preventDefault();
  if (!isAdmin || !adminUser) return;
  const form = event.currentTarget;
  const fd = new FormData(form);
  const file = fd.get("file");
  const coverFile = fd.get("cover");
  const title = String(fd.get("title") || "").trim();
  const author = String(fd.get("author") || "").trim();
  if (!perBookReadingSettingAvailable) {
    return alert("ახალი წიგნის დაშვების პარამეტრებისთვის ჯერ Supabase SQL მიგრაცია უნდა გაუშვა.");
  }
  const allowOnlineReading = fd.get("onlineReadingEnabled") === "on";
  const allowDownload = fd.get("downloadEnabled") === "on";
  if (!(file instanceof File) || !file.size) return alert("აირჩიე PDF ან EPUB ფაილი.");
  const ext = file.name.toLowerCase().split(".").pop();
  if (!["pdf","epub"].includes(ext)) return alert("მხოლოდ PDF და EPUB ფორმატებია დაშვებული.");
  if (file.size > 50 * 1024 * 1024) return alert("ფაილი 50 MB-ზე დიდია. Supabase Storage-ის ლიმიტი გადაამოწმე.");
  if (!title || !author) return alert("შეავსე სათაური და ავტორი.");

  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  const oldText = submit.textContent;
  submit.textContent = "იტვირთება...";
  const id = crypto.randomUUID();
  const filePath = `books/${id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
  let coverPath = null;

  try {
    const uploadFile = await db.storage.from("book-files").upload(filePath, file, {
      contentType: ext === "pdf" ? "application/pdf" : "application/epub+zip",
      upsert:false
    });
    if (uploadFile.error) throw uploadFile.error;

    if (coverFile instanceof File && coverFile.size) {
      const coverExt = coverFile.name.toLowerCase().split(".").pop().replace(/[^a-z0-9]/g,"");
      coverPath = `covers/${id}/${Date.now()}.${coverExt || "img"}`;
      const uploadedCover = await db.storage.from("book-covers").upload(coverPath, coverFile, {
        contentType:coverFile.type || "application/octet-stream", upsert:false
      });
      if (uploadedCover.error) throw uploadedCover.error;
    }

    const {error} = await db.from("books").insert({
      title, author, genre:String(fd.get("genre") || "სხვა"),
      description:String(fd.get("description") || ""),
      cover_path:coverPath, file_path:filePath, file_format:ext.toUpperCase(),
      online_reading_enabled:allowOnlineReading,
      download_enabled:allowDownload,
      is_published:fd.get("isPublished") === "on"
    });
    if (error) throw error;

    form.reset();
    form.querySelector('[name="isPublished"]').checked = true;
    await loadBooks();
    setNotice(document.querySelector("#uploadNotice"), "წიგნი წარმატებით შეინახა ბიბლიოთეკაში.");
    showAdminTab("manage");
  } catch (error) {
    console.error(error);
    await db.storage.from("book-files").remove([filePath]);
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
      await db.auth.signOut();
      throw new Error("ამ ანგარიშს ადმინისტრატორის უფლება არ აქვს.");
    }
    adminUser = data.user;
    isAdmin = true;
    document.querySelector("#adminPassword").value = "";
    showAdminWorkspace(data.user);
    await Promise.all([loadBooks(), loadSettings()]);
  } catch (error) {
    showAdminLogin(error.message || "შესვლა ვერ მოხერხდა.", true);
  } finally {
    submit.disabled = false;
  }
}

async function logoutAdmin() {
  await db.auth.signOut();
  adminUser = null;
  isAdmin = false;
  await loadBooks();
  showAdminLogin("სესიიდან გამოხვედი.");
}

filters.addEventListener("click", event => {
  const button = event.target.closest(".filter");
  if (!button) return;
  activeGenre = button.dataset.genre;
  render();
});
search.addEventListener("input", render);
document.querySelector("#adminOpen").addEventListener("click", openAdminPanel);
document.querySelectorAll(".admin-tab").forEach(button =>
  button.addEventListener("click", () => showAdminTab(button.dataset.tab))
);
document.querySelector("#adminLoginForm").addEventListener("submit", submitAdminLogin);
document.querySelector("#adminLogout").addEventListener("click", logoutAdmin);
document.querySelector("#uploadForm").addEventListener("submit", uploadBook);
document.querySelector("#editBookForm").addEventListener("submit", saveBookEdits);
document.querySelector("#bookDetails").addEventListener("click", event => {
  const button = event.target.closest("[data-book-action]");
  if (button) handleBookAction(button);
});
document.querySelector("#onlineReadingToggle").addEventListener("change", async event => {
  const toggle = event.currentTarget;
  if (!onlineReadingSettingAvailable) {
    toggle.checked = onlineReadingEnabled;
    return alert("ონლაინ წაკითხვის ჩამრთველის გასააქტიურებლად ჯერ Supabase-ის SQL მიგრაცია უნდა შესრულდეს.");
  }
  const nextValue = toggle.checked;
  toggle.disabled = true;
  const {error} = await db.from("site_settings")
    .update({online_reading_enabled:nextValue, updated_at:new Date().toISOString()})
    .eq("id", true);
  if (error) {
    toggle.checked = onlineReadingEnabled;
    toggle.disabled = false;
    return alert("პარამეტრის შენახვა ვერ მოხერხდა: " + error.message);
  }
  onlineReadingEnabled = nextValue;
  toggle.disabled = false;
  document.querySelector("#onlineReadingHelp").textContent = onlineReadingEnabled
    ? "ონლაინ წაკითხვა ჩართულია — ვიზიტორებს წიგნების საიტიდან წაკითხვა შეუძლიათ."
    : "გამორთვისას ვიზიტორები წიგნებს საიტიდან ონლაინ ვეღარ წაიკითხავენ.";
  setNotice(document.querySelector("#uploadNotice"),
    onlineReadingEnabled ? "ონლაინ წაკითხვა ჩართულია." : "ონლაინ წაკითხვა გამორთულია.");
});

document.querySelector("#downloadsToggle").addEventListener("change", async event => {
  const toggle = event.currentTarget;
  const {error} = await db.from("site_settings")
    .update({downloads_enabled:toggle.checked, updated_at:new Date().toISOString()})
    .eq("id", true);
  if (error) {
    toggle.checked = !toggle.checked;
    return alert("პარამეტრის შენახვა ვერ მოხერხდა: " + error.message);
  }
  downloadsEnabled = toggle.checked;
  setNotice(document.querySelector("#uploadNotice"),
    downloadsEnabled ? "ჩამოტვირთვა ჩართულია." : "ჩამოტვირთვა გამორთულია.");
});
document.querySelectorAll("[data-close]").forEach(button =>
  button.addEventListener("click", () => document.getElementById(button.dataset.close).close())
);
document.querySelectorAll("dialog").forEach(dialog =>
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); })
);

if (!configured) {
  books = starterBooks.map(book => ({...book, demo:true}));
  render();
} else {
  render();
  loadBooks().catch(error => {
    console.error(error);
    grid.innerHTML = "";
    document.querySelector("#count").textContent = "შეცდომა";
    document.querySelector("#empty").classList.remove("hidden");
    document.querySelector("#empty").textContent = "ბიბლიოთეკის ჩატვირთვა ვერ მოხერხდა. სცადე მოგვიანებით.";
  });
  loadSettings().catch(console.error);
}
