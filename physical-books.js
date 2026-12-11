(() => {
  "use strict";

  const config = window.SUPABASE_CONFIG || {};
  const configured = Boolean(
    window.supabase?.createClient &&
    config.url &&
    config.publishableKey &&
    !config.url.includes("PASTE_") &&
    !config.publishableKey.includes("PASTE_")
  );

  const checking = document.querySelector("#physicalPageChecking");
  const content = document.querySelector("#physicalPageContent");
  const list = document.querySelector("#physicalBooksList");
  const pagination = document.querySelector("#physicalBooksPagination");
  const count = document.querySelector("#physicalBooksCount");
  const BOOKS_PER_PAGE = 18;
  const notice = document.querySelector("#physicalBooksPageNotice");
  const refresh = document.querySelector("#physicalBooksRefresh");
  const searchInput = document.querySelector("#physicalBooksSearch");
  const statusFilter = document.querySelector("#physicalBooksFilterStatus");
  const genreFilter = document.querySelector("#physicalBooksFilterGenre");
  const yearFilter = document.querySelector("#physicalBooksFilterYear");
  const conditionFilter = document.querySelector("#physicalBooksFilterCondition");
  const sortSelect = document.querySelector("#physicalBooksSort");
  const filterSummary = document.querySelector("#physicalBooksFilterSummary");
  const exportCsvButton = document.querySelector("#physicalBooksExportCsv");
  const exportJsonButton = document.querySelector("#physicalBooksExportJson");

  const STATUS_LABELS = {
    owned:"ჩემს თაროზეა",
    to_read:"წასაკითხია",
    reading:"ვკითხულობ",
    read:"წაკითხულია",
    lent:"სხვას ვათხოვე",
    borrowed:"ნათხოვარი მაქვს"
  };
  const CONDITION_LABELS = {
    new:"ახალი",
    like_new:"თითქმის ახალი",
    good:"კარგი",
    worn:"ნახმარი",
    damaged:"დაზიანებული"
  };

  let db = null;
  let adminUser = null;
  let physicalBooks = [];
  let activePhysicalAuthor = "";
  let activePhysicalSeries = "";
  let currentPhysicalPage = 1;

  function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
      "&":"&amp;",
      "<":"&lt;",
      ">":"&gt;",
      '"':"&quot;",
      "'":"&#39;"
    }[character]));
  }

  function setPageNotice(message, isError = false) {
    notice.textContent = message;
    notice.classList.remove("hidden", "error", "success");
    notice.classList.add(isError ? "error" : "success");
  }

  function clearPageNotice() {
    notice.textContent = "";
    notice.classList.add("hidden");
    notice.classList.remove("error", "success");
  }

  function showUnauthorized() {
    window.location.replace("/");
  }

  function normalizeSearchText(value) {
    return String(value ?? "").toLocaleLowerCase().normalize("NFKC").replace(/\s+/g, " ").trim();
  }

  function renderStatistics() {
    const countStatus = status => physicalBooks.filter(book => String(book.status || "owned") === status).length;
    const values = {
      physicalStatTotal:physicalBooks.length,
      physicalStatRead:countStatus("read"),
      physicalStatToRead:countStatus("to_read"),
      physicalStatReading:countStatus("reading"),
      physicalStatBorrowed:countStatus("lent") + countStatus("borrowed")
    };
    Object.entries(values).forEach(([id,value]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value.toLocaleString("ka-GE");
    });
  }

  function populateFilterOptions() {
    if (genreFilter) {
      const selected = genreFilter.value;
      const genres = [...new Set(physicalBooks.map(book => String(book.genre || "").trim()).filter(Boolean))]
        .sort((a,b) => a.localeCompare(b, "ka"));
      genreFilter.innerHTML = '<option value="">ყველა ჟანრი</option>' +
        genres.map(genre => '<option value="' + escapeHtml(genre) + '">' + escapeHtml(genre) + '</option>').join("");
      if (genres.includes(selected)) genreFilter.value = selected;
    }
    if (yearFilter) {
      const selected = yearFilter.value;
      const years = [...new Set(physicalBooks.map(book => String(book.year || "").trim()).filter(Boolean))]
        .sort((a,b) => Number(b) - Number(a) || b.localeCompare(a));
      yearFilter.innerHTML = '<option value="">ყველა წელი</option>' +
        years.map(year => '<option value="' + escapeHtml(year) + '">' + escapeHtml(year) + '</option>').join("");
      if (years.includes(selected)) yearFilter.value = selected;
    }
  }

  function getFilteredBooks() {
    const query = normalizeSearchText(searchInput?.value);
    const status = statusFilter?.value || "";
    const genre = genreFilter?.value || "";
    const year = yearFilter?.value || "";
    const condition = conditionFilter?.value || "";
    const sort = sortSelect?.value || "newest";

    const filtered = physicalBooks.filter(book => {
      if (activePhysicalAuthor && normalizeSearchText(book.author) !== normalizeSearchText(activePhysicalAuthor)) return false;
      if (activePhysicalSeries && normalizeSearchText(book.series_name) !== normalizeSearchText(activePhysicalSeries)) return false;
      if (status && String(book.status || "owned") !== status) return false;
      if (genre && String(book.genre || "") !== genre) return false;
      if (year && String(book.year || "") !== year) return false;
      if (condition && String(book.condition || "") !== condition) return false;
      if (query) {
        const searchable = [
          book.title, book.author, book.genre, book.publisher,
          book.language, book.series_name, book.series_number,
          book.year, book.isbn, book.description, book.notes
        ].map(normalizeSearchText).join(" ");
        if (!searchable.includes(query)) return false;
      }
      return true;
    });

    const compareText = (a,b) => String(a || "").localeCompare(String(b || ""), "ka", {sensitivity:"base"});
    if (sort === "title") filtered.sort((a,b) => compareText(a.title,b.title));
    else if (sort === "author") filtered.sort((a,b) => compareText(a.author,b.author) || compareText(a.title,b.title));
    else if (sort === "year_desc") filtered.sort((a,b) => (Number(b.year) || 0) - (Number(a.year) || 0) || compareText(a.title,b.title));
    else if (sort === "year_asc") filtered.sort((a,b) => (Number(a.year) || 999999) - (Number(b.year) || 999999) || compareText(a.title,b.title));
    else filtered.sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    return filtered;
  }

  function updateFilterSummary(filtered) {
    if (!filterSummary) return;
    const hasFilters = Boolean(
      activePhysicalAuthor || activePhysicalSeries || searchInput?.value.trim() || statusFilter?.value || genreFilter?.value ||
      yearFilter?.value || conditionFilter?.value
    );
    if (activePhysicalSeries) {
      filterSummary.innerHTML =
        '<span>სერია: <b>' + escapeHtml(activePhysicalSeries) + '</b> · ნაჩვენებია ' +
        filtered.length + ' წიგნი</span>' +
        '<button class="physical-author-filter-clear" type="button" data-clear-physical-series>← ფიზიკური წიგნების სიაში დაბრუნება</button>';
    } else if (activePhysicalAuthor) {
      filterSummary.innerHTML =
        '<span>ავტორი: <b>' + escapeHtml(activePhysicalAuthor) + '</b> · ნაჩვენებია ' +
        filtered.length + ' წიგნი</span>' +
        '<button class="physical-author-filter-clear" type="button" data-clear-physical-author>ყველა წიგნი ×</button>';
    } else {
      filterSummary.textContent = hasFilters
        ? "ნაჩვენებია " + filtered.length + " წიგნი " + physicalBooks.length + "-დან."
        : physicalBooks.length
          ? "შეგიძლია მოძებნო წიგნი სათაურით, ავტორით ან გამოიყენო ფილტრები."
          : "";
    }
    if (exportCsvButton) exportCsvButton.disabled = filtered.length === 0;
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], {type:mimeType});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getExportDate() {
    return new Date().toISOString().slice(0,10);
  }

  function csvCell(value) {
    let text = value === null || value === undefined ? "" : String(value);
    if (/^[=+@-]/.test(text) || text.startsWith("\t") || text.startsWith("\r")) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function exportFilteredCsv() {
    const rows = getFilteredBooks();
    if (!rows.length) {
      setPageNotice("ექსპორტისთვის წიგნები არ მოიძებნა.", true);
      return;
    }
    const columns = [
      ["სათაური","title"],["ავტორი","author"],["ჟანრი","genre"],
      ["გამოცემის წელი","year"],["გვერდების რაოდენობა","page_count"],
      ["გამომცემლობა","publisher"],["გამოცემის ენა","language"],
      ["სერია","series_name"],["სერიაში რიგითი ნომერი","series_number"],
      ["სტატუსი","status"],["სტატუსის დასახელება",book => STATUS_LABELS[book.status] || book.status],
      ["ფიზიკური მდგომარეობა","condition"],
      ["მდგომარეობის დასახელება",book => CONDITION_LABELS[book.condition] || book.condition],
      ["თაროს / შენახვის ადგილი","shelf_location"],
      ["ყდის ბმული","cover_url"],["აღწერა","description"],
      ["პირადი შენიშვნები","notes"],["დამატების თარიღი","created_at"],
      ["განახლების თარიღი","updated_at"],["ID","id"]
    ];
    const lines = [
      columns.map(([label]) => csvCell(label)).join(","),
      ...rows.map(book => columns.map(([,key]) => csvCell(typeof key === "function" ? key(book) : book[key])).join(","))
    ];
    downloadFile("GegaEbooks-physical-library-" + getExportDate() + ".csv", String.fromCharCode(0xFEFF) + lines.join("\r\n"), "text/csv;charset=utf-8");
    setPageNotice(rows.length + " წიგნის მონაცემები Excel-ისთვის ჩამოიტვირთა.");
  }

  function exportAllJson() {
    if (!physicalBooks.length) {
      setPageNotice("სარეზერვო ასლის შესაქმნელად ბიბლიოთეკა ცარიელია.", true);
      return;
    }
    const backup = {
      exported_at:new Date().toISOString(),
      source:"GegaEbooks",
      type:"physical_books_backup",
      total:physicalBooks.length,
      books:physicalBooks
    };
    downloadFile(
      "GegaEbooks-physical-library-backup-" + getExportDate() + ".json",
      JSON.stringify(backup,null,2),
      "application/json;charset=utf-8"
    );
    setPageNotice("სრული სარეზერვო ასლი ჩამოიტვირთა (" + physicalBooks.length + " წიგნი).");
  }

  function renderPhysicalBooksPagination(totalItems) {
    if (!pagination) return;
    const totalPages = Math.ceil(totalItems / BOOKS_PER_PAGE);
    if (totalPages <= 1) {
      pagination.classList.add("hidden");
      pagination.innerHTML = "";
      return;
    }

    currentPhysicalPage = Math.min(Math.max(1, currentPhysicalPage), totalPages);
    const pageSet = new Set([1, totalPages]);
    for (let page = Math.max(1, currentPhysicalPage - 2); page <= Math.min(totalPages, currentPhysicalPage + 2); page++) {
      pageSet.add(page);
    }
    const pages = [...pageSet].sort((a,b) => a - b);
    let previous = 0;
    let pageMarkup = "";
    pages.forEach(page => {
      if (previous && page - previous > 1) {
        pageMarkup += '<span class="physical-pagination-ellipsis" aria-hidden="true">…</span>';
      }
      const isCurrent = page === currentPhysicalPage;
      pageMarkup += '<button class="physical-pagination-page' + (isCurrent ? ' active' : '') +
        '" type="button" data-physical-page="' + page + '" aria-label="გვერდი ' + page + '"' +
        (isCurrent ? ' aria-current="page"' : '') + '>' + page + '</button>';
      previous = page;
    });

    pagination.innerHTML =
      '<button class="physical-pagination-control" type="button" data-physical-page="' + (currentPhysicalPage - 1) +
        '" aria-label="წინა გვერდი" ' + (currentPhysicalPage === 1 ? "disabled" : "") + '>← წინა</button>' +
      '<div class="physical-pagination-pages">' + pageMarkup + '</div>' +
      '<span class="physical-pagination-status">გვერდი ' + currentPhysicalPage + ' / ' + totalPages + '</span>' +
      '<button class="physical-pagination-control" type="button" data-physical-page="' + (currentPhysicalPage + 1) +
        '" aria-label="შემდეგი გვერდი" ' + (currentPhysicalPage === totalPages ? "disabled" : "") + '>შემდეგი →</button>';
    pagination.classList.remove("hidden");
  }

  function renderBooks() {
    renderStatistics();
    const filteredBooks = getFilteredBooks();
    const totalPages = Math.max(1, Math.ceil(filteredBooks.length / BOOKS_PER_PAGE));
    currentPhysicalPage = Math.min(Math.max(1, currentPhysicalPage), totalPages);
    const pageStart = (currentPhysicalPage - 1) * BOOKS_PER_PAGE;
    const pageBooks = filteredBooks.slice(pageStart, pageStart + BOOKS_PER_PAGE);
    count.textContent = filteredBooks.length === physicalBooks.length
      ? physicalBooks.length + " წიგნი"
      : filteredBooks.length + " / " + physicalBooks.length + " წიგნი";
    if (filteredBooks.length > BOOKS_PER_PAGE) {
      count.textContent += " · გვერდი " + currentPhysicalPage + " / " + totalPages;
    }
    updateFilterSummary(filteredBooks);
    renderPhysicalBooksPagination(filteredBooks.length);

    if (!physicalBooks.length) {
      list.innerHTML = '<div class="physical-books-empty"><b>ფიზიკური წიგნები ჯერ არ დაგიმატებია.</b><span>წიგნის დასამატებლად გახსენი ადმინ პანელი და აირჩიე „ფიზიკური წიგნის დამატება“.</span></div>';
      return;
    }
    if (!filteredBooks.length) {
      list.innerHTML = '<div class="physical-books-empty"><b>შესაბამისი წიგნი ვერ მოიძებნა.</b><span>შეცვალე ძებნის ტექსტი ან გაასუფთავე ფილტრები.</span></div>';
      return;
    }

    list.innerHTML = pageBooks.map(book => {
      let coverMarkup = '<div class="physical-book-cover-placeholder">✦</div>';
      if (book.cover_url) {
        try {
          const parsed = new URL(book.cover_url);
          if (parsed.protocol === "https:" || parsed.protocol === "http:") {
            coverMarkup = `<img class="physical-book-cover" src="${escapeHtml(parsed.href)}" alt="" loading="lazy">`;
          }
        } catch {}
      }

      const bookId = escapeHtml(book.id);
      const editUrl = "/?admin=1&tab=physical&editPhysical=" + encodeURIComponent(String(book.id));
      const clickableCover = `<button class="physical-book-open-cover" type="button" data-physical-view="${bookId}" aria-label="გახსენი ${escapeHtml(book.title)}">${coverMarkup}</button>`;
      const seriesName = String(book.series_name || "").trim();
      const seriesLabel = seriesName
        ? "სერია: " + seriesName + (book.series_number ? " · №" + String(book.series_number) : "")
        : "";
      const seriesMarkup = seriesName
        ? `<button class="physical-book-series-filter" type="button" data-physical-series-filter="${escapeHtml(seriesName)}" aria-label="აჩვენე სერიის ${escapeHtml(seriesName)} წიგნები">${escapeHtml(seriesLabel)}</button>`
        : "";
      return `<article class="physical-book-row" data-physical-book-row="${bookId}">
        ${clickableCover}
        <div class="physical-book-main">
          <button class="physical-book-open-title" type="button" data-physical-view="${bookId}"><b>${escapeHtml(book.title)}</b></button>
          <button class="physical-book-author-filter" type="button" data-physical-author-filter="${escapeHtml(book.author)}" aria-label="აჩვენე ${escapeHtml(book.author)}-ის წიგნები">${escapeHtml(book.author)}</button>
          ${seriesMarkup}
        </div>
        <div class="physical-book-actions">
          <button type="button" data-physical-view="${bookId}">ნახვა</button>
          <a href="${escapeHtml(editUrl)}">რედაქტირება</a>
          <button type="button" class="danger" data-physical-delete="${bookId}">წაშლა</button>
        </div>
        <div class="physical-book-inline-details hidden" data-physical-details></div>
      </article>`;
    }).join("");
  }

  async function loadBooks() {
    if (!adminUser || !db) return;
    refresh.disabled = true;
    list.innerHTML = '<p class="muted">ფიზიკური წიგნები იტვირთება...</p>';
    clearPageNotice();

    try {
      const {data,error} = await db.from("physical_books")
        .select("id,title,author,genre,year,page_count,publisher,language,series_name,series_number,status,condition,shelf_location,cover_url,description,notes,created_at,updated_at")
        .order("created_at", {ascending:false});
      if (error) throw error;

      physicalBooks = data || [];
      populateFilterOptions();

      const requestedBookId = new URLSearchParams(window.location.search).get("openPhysical");
      if (requestedBookId) {
        const requestedIndex = getFilteredBooks().findIndex(book => String(book.id) === String(requestedBookId));
        if (requestedIndex >= 0) currentPhysicalPage = Math.floor(requestedIndex / BOOKS_PER_PAGE) + 1;
      }
      renderBooks();

      if (requestedBookId && physicalBooks.some(book => String(book.id) === String(requestedBookId))) {
        openBookDetails(requestedBookId);
        const returnUrl = new URL(window.location.href);
        returnUrl.searchParams.delete("openPhysical");
        window.history.replaceState({}, "", returnUrl.toString());
        setPageNotice("ფიზიკური წიგნის მონაცემები განახლდა.");
      }
    } catch (error) {
      physicalBooks = [];
      count.textContent = "ვერ ჩაიტვირთა";
      list.innerHTML = "";
      const missingTable = error?.code === "42P01" || error?.code === "PGRST205" ||
        String(error?.message || "").toLowerCase().includes("physical_books");
      setPageNotice(missingTable
        ? "ფიზიკური წიგნების ფუნქციის ჩასართავად Supabase → SQL Editor-ში გაუშვი 20261206_add_physical_books.sql მიგრაცია."
        : "ფიზიკური წიგნების ჩატვირთვა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
      console.error("Could not load physical books:", error);
    } finally {
      refresh.disabled = false;
    }
  }

  function openBookDetails(id) {
    const book = physicalBooks.find(item => String(item.id) === String(id));
    if (!book) return;

    const row = Array.from(list.querySelectorAll("[data-physical-book-row]"))
      .find(item => item.dataset.physicalBookRow === String(book.id));
    const panel = row?.querySelector("[data-physical-details]");
    if (!panel) return;

    const wasOpen = !panel.classList.contains("hidden");
    list.querySelectorAll("[data-physical-details]").forEach(item => {
      item.classList.add("hidden");
      item.innerHTML = "";
    });
    list.querySelectorAll("[data-physical-book-row]").forEach(item => item.classList.remove("is-expanded"));
    if (wasOpen) {
      list.querySelectorAll("[data-physical-book-row]").forEach(item => item.classList.remove("hidden"));
      renderPhysicalBooksPagination(getFilteredBooks().length);
      return;
    }

    list.querySelectorAll("[data-physical-book-row]").forEach(item => {
      item.classList.toggle("hidden", item !== row);
    });
    row.classList.add("is-expanded");

    let coverMarkup = '<div class="physical-book-cover-placeholder">✦</div>';
    if (book.cover_url) {
      try {
        const parsed = new URL(book.cover_url);
        if (parsed.protocol === "https:" || parsed.protocol === "http:") {
          coverMarkup = `<img class="physical-book-details-image" src="${escapeHtml(parsed.href)}" alt="ყდა: ${escapeHtml(book.title)}">`;
        }
      } catch {}
    }

    const fields = [
      ["ჟანრი", book.genre],
      ["გამოცემის წელი", book.year],
      ["გვერდების რაოდენობა", book.page_count ? String(book.page_count) + " გვ." : ""],
      ["გამომცემლობა", book.publisher],
      ["გამოცემის ენა", book.language],
      ["სერია", book.series_name ? book.series_name + (book.series_number ? " · წიგნი №" + book.series_number : "") : ""],
      ["ფიზიკური მდგომარეობა", CONDITION_LABELS[book.condition] || book.condition],
      ["თაროს / შენახვის ადგილი", book.shelf_location]
    ].filter(([label,value]) => !/isbn/i.test(String(label)) && value !== null && value !== undefined && String(value).trim() !== "");

    const metaMarkup = fields.length
      ? fields.map(([label,value]) => label === "სერია"
        ? `<div class="physical-book-meta-item"><span>${escapeHtml(label)}</span><button class="physical-book-series-filter" type="button" data-physical-series-filter="${escapeHtml(book.series_name)}" aria-label="აჩვენე სერიის ${escapeHtml(book.series_name)} წიგნები">${escapeHtml(value)}</button></div>`
        : `<div class="physical-book-meta-item"><span>${escapeHtml(label)}</span><b>${escapeHtml(value)}</b></div>`
      ).join("")
      : '<p class="muted">დამატებითი მონაცემები მითითებული არ არის.</p>';

    const descriptionText = String(book.description || "").trim();
    const notesText = String(book.notes || "").trim();
    const editUrl = "/?admin=1&tab=physical&editPhysical=" + encodeURIComponent(String(book.id));
    const currentStatus = String(book.status || "owned");
    const statusOptions = Object.entries(STATUS_LABELS).map(([value,label]) =>
      '<option value="' + escapeHtml(value) + '"' + (currentStatus === value ? " selected" : "") + '>' + escapeHtml(label) + '</option>'
    ).join("");

    panel.innerHTML = `
      <div class="physical-book-inline-details-head">
        <span class="eyebrow">პირადი კოლექცია · წიგნის მონაცემები</span>
        <button class="secondary-btn" type="button" data-physical-details-close aria-label="ფიზიკური წიგნების სიაში დაბრუნება">← ფიზიკური წიგნების სიაში დაბრუნება</button>
      </div>
      <div class="physical-book-details-layout">
        <div class="physical-book-details-cover">${coverMarkup}</div>
        <div class="physical-book-details-main">
          <h2>${escapeHtml(book.title || "უსათაურო წიგნი")}</h2>
          <p class="physical-book-details-author">${escapeHtml(book.author || "ავტორი მითითებული არ არის")}</p>
          <div class="physical-book-details-meta">${metaMarkup}</div>
        </div>
      </div>
      <section class="physical-book-details-section physical-book-status-editor">
        <h3>კითხვის სტატუსის შეცვლა</h3>
        <div class="physical-book-status-editor-row">
          <select aria-label="კითხვის სტატუსი" data-physical-status-select>${statusOptions}</select>
          <button class="secondary-btn" type="button" data-physical-status-save="${escapeHtml(book.id)}">სტატუსის შენახვა</button>
        </div>
      </section>
      ${descriptionText ? `<section class="physical-book-details-section"><h3>აღწერა</h3><p>${escapeHtml(descriptionText)}</p></section>` : ""}
      ${notesText ? `<section class="physical-book-details-section"><h3>პირადი შენიშვნები</h3><p>${escapeHtml(notesText)}</p></section>` : ""}
      <div class="physical-book-details-actions">
        <a class="secondary-btn" href="${escapeHtml(editUrl)}">რედაქტირება ↗</a>
      </div>
    `;
    panel.classList.remove("hidden");
    pagination?.classList.add("hidden");
    panel.scrollIntoView({behavior:"smooth", block:"nearest"});
  }

  async function saveBookReadingStatus(id, status, button) {
    if (!adminUser || !db) return;
    if (!Object.prototype.hasOwnProperty.call(STATUS_LABELS,status)) {
      setPageNotice("კითხვის სტატუსის არჩევანი არასწორია.", true);
      return;
    }
    const book = physicalBooks.find(item => String(item.id) === String(id));
    if (!book) return;
    if (String(book.status || "owned") === status) {
      setPageNotice("წიგნის სტატუსი უკვე მითითებულია: " + STATUS_LABELS[status] + ".");
      return;
    }

    const originalLabel = button.textContent;
    button.disabled = true;
    button.textContent = "ინახება...";
    try {
      const {data,error} = await db.from("physical_books")
        .update({status,updated_at:new Date().toISOString()})
        .eq("id",id)
        .select("id,status")
        .maybeSingle();
      if (error) throw error;
      if (!data || String(data.status) !== status) {
        throw new Error("ცვლილება ვერ დადასტურდა. განაახლე სია და სცადე თავიდან.");
      }

      physicalBooks = physicalBooks.map(item =>
        String(item.id) === String(id)
          ? {...item,status:data.status,updated_at:new Date().toISOString()}
          : item
      );
      renderBooks();
      if (physicalBooks.some(item => String(item.id) === String(id))) openBookDetails(id);
      setPageNotice("კითხვის სტატუსი განახლდა: " + STATUS_LABELS[status] + ".");
    } catch (error) {
      button.disabled = false;
      button.textContent = originalLabel;
      setPageNotice("კითხვის სტატუსის შეცვლა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
    }
  }

  async function deleteBook(id) {
    if (!adminUser || !db) return;
    const book = physicalBooks.find(item => String(item.id) === String(id));
    if (!book) return;
    if (!window.confirm("წავშალო „" + book.title + "“ შენი ფიზიკური წიგნების სიიდან?")) return;

    try {
      const {error} = await db.from("physical_books").delete().eq("id", id);
      if (error) throw error;
      await loadBooks();
      setPageNotice("ფიზიკური წიგნი წაიშალა.");
    } catch (error) {
      setPageNotice("ფიზიკური წიგნის წაშლა ვერ მოხერხდა: " + (error.message || "უცნობი შეცდომა"), true);
    }
  }

  async function authorizeAndLoad() {
    if (!configured) {
      checking.textContent = "Supabase კონფიგურირებული არ არის.";
      return;
    }

    try {
      const {data,error} = await db.auth.getSession();
      if (error) throw error;
      const user = data?.session?.user || null;
      if (!user) {
        showUnauthorized();
        return;
      }

      const {data:admin,error:adminError} = await db.from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (adminError) throw adminError;
      if (!admin) {
        showUnauthorized();
        return;
      }

      adminUser = user;
      document.body.classList.add("physical-page-authorized");
      checking.classList.add("hidden");
      content.classList.remove("hidden");
      await loadBooks();
    } catch (error) {
      console.error("Physical books page authorization failed:", error);
      checking.textContent = "ადმინისტრატორის წვდომის შემოწმება ვერ მოხერხდა. დაბრუნდი მთავარ გვერდზე და ხელახლა შედი ანგარიშში.";
    }
  }

  refresh.addEventListener("click", () => void loadBooks());
  searchInput.addEventListener("input", () => {
    currentPhysicalPage = 1;
    renderBooks();
  });
  [statusFilter,genreFilter,yearFilter,conditionFilter,sortSelect].forEach(control => {
    control.addEventListener("change", () => {
      currentPhysicalPage = 1;
      renderBooks();
    });
  });
  pagination?.addEventListener("click", event => {
    const button = event.target.closest("[data-physical-page]");
    if (!button || button.disabled) return;
    const nextPage = Number(button.dataset.physicalPage);
    const totalPages = Math.ceil(getFilteredBooks().length / BOOKS_PER_PAGE);
    if (!Number.isInteger(nextPage) || nextPage < 1 || nextPage > totalPages || nextPage === currentPhysicalPage) return;
    currentPhysicalPage = nextPage;
    renderBooks();
    document.querySelector(".physical-page-list-heading")?.scrollIntoView({behavior:"smooth",block:"start"});
  });
  document.querySelector("#physicalBooksClearFilters").addEventListener("click", () => {
    currentPhysicalPage = 1;
    activePhysicalAuthor = "";
    activePhysicalSeries = "";
    searchInput.value = "";
    statusFilter.value = "";
    genreFilter.value = "";
    yearFilter.value = "";
    conditionFilter.value = "";
    sortSelect.value = "newest";
    renderBooks();
  });
  exportCsvButton.addEventListener("click", exportFilteredCsv);
  exportJsonButton.addEventListener("click", exportAllJson);

  filterSummary.addEventListener("click", event => {
    const clearAuthor = event.target.closest("[data-clear-physical-author]");
    const clearSeries = event.target.closest("[data-clear-physical-series]");
    if (!clearAuthor && !clearSeries) return;
    currentPhysicalPage = 1;
    activePhysicalAuthor = "";
    activePhysicalSeries = "";
    renderBooks();
  });

  list.addEventListener("click", event => {
    const seriesFilter = event.target.closest("[data-physical-series-filter]");
    if (seriesFilter) {
      currentPhysicalPage = 1;
      activePhysicalSeries = seriesFilter.dataset.physicalSeriesFilter || "";
      activePhysicalAuthor = "";
      searchInput.value = "";
      statusFilter.value = "";
      genreFilter.value = "";
      yearFilter.value = "";
      conditionFilter.value = "";
      renderBooks();
      document.querySelector(".physical-page-list-heading")?.scrollIntoView({behavior:"smooth",block:"start"});
      return;
    }

    const authorFilter = event.target.closest("[data-physical-author-filter]");
    if (authorFilter) {
      currentPhysicalPage = 1;
      activePhysicalAuthor = authorFilter.dataset.physicalAuthorFilter || "";
      activePhysicalSeries = "";
      searchInput.value = "";
      statusFilter.value = "";
      genreFilter.value = "";
      yearFilter.value = "";
      conditionFilter.value = "";
      renderBooks();
      document.querySelector(".physical-page-list-heading")?.scrollIntoView({behavior:"smooth",block:"start"});
      return;
    }

    const closeDetails = event.target.closest("[data-physical-details-close]");
    if (closeDetails) {
      const panel = closeDetails.closest("[data-physical-details]");
      const row = closeDetails.closest("[data-physical-book-row]");
      panel?.classList.add("hidden");
      if (panel) panel.innerHTML = "";
      row?.classList.remove("is-expanded");
      list.querySelectorAll("[data-physical-book-row]").forEach(item => item.classList.remove("hidden"));
      renderPhysicalBooksPagination(getFilteredBooks().length);
      return;
    }
    const saveStatus = event.target.closest("[data-physical-status-save]");
    if (saveStatus) {
      const panel = saveStatus.closest("[data-physical-details]");
      const selector = panel?.querySelector("[data-physical-status-select]");
      if (selector) void saveBookReadingStatus(saveStatus.dataset.physicalStatusSave, selector.value, saveStatus);
      return;
    }

    const view = event.target.closest("[data-physical-view]");
    if (view) {
      openBookDetails(view.dataset.physicalView);
      return;
    }
    const remove = event.target.closest("[data-physical-delete]");
    if (remove) void deleteBook(remove.dataset.physicalDelete);
  });


  if (configured) {
    db = window.supabase.createClient(config.url, config.publishableKey);
    db.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) showUnauthorized();
    });
  }

  void authorizeAndLoad();
})();
