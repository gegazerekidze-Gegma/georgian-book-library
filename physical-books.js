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
  const count = document.querySelector("#physicalBooksCount");
  const notice = document.querySelector("#physicalBooksPageNotice");
  const refresh = document.querySelector("#physicalBooksRefresh");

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

  function renderBooks() {
    if (!physicalBooks.length) {
      list.innerHTML = '<div class="physical-books-empty"><b>ფიზიკური წიგნები ჯერ არ დაგიმატებია.</b><span>წიგნის დასამატებლად გახსენი ადმინ პანელი და აირჩიე „ფიზიკური წიგნის დამატება“.</span></div>';
      return;
    }

    list.innerHTML = physicalBooks.map(book => {
      let coverMarkup = '<div class="physical-book-cover-placeholder">✦</div>';
      if (book.cover_url) {
        try {
          const parsed = new URL(book.cover_url);
          if (parsed.protocol === "https:" || parsed.protocol === "http:") {
            coverMarkup = `<img class="physical-book-cover" src="${escapeHtml(parsed.href)}" alt="" loading="lazy">`;
          }
        } catch {}
      }

      const details = [
        book.genre,
        book.year,
        book.page_count ? String(book.page_count) + " გვ." : "",
        book.publisher,
        book.language,
        book.series_name
          ? "სერია: " + book.series_name + (book.series_number ? " · №" + book.series_number : "")
          : "",
        book.shelf_location ? "ადგილი: " + book.shelf_location : ""
      ].filter(Boolean).map(escapeHtml).join(" · ");

      const bookId = escapeHtml(book.id);
      const editUrl = "/?admin=1&tab=physical&editPhysical=" + encodeURIComponent(String(book.id));
      const clickableCover = `<button class="physical-book-open-cover" type="button" data-physical-view="${bookId}" aria-label="გახსენი ${escapeHtml(book.title)}">${coverMarkup}</button>`;
      return `<article class="physical-book-row" data-physical-book-row="${bookId}">
        ${clickableCover}
        <div class="physical-book-main">
          <button class="physical-book-open-title" type="button" data-physical-view="${bookId}"><b>${escapeHtml(book.title)}</b></button>
          <small>${escapeHtml(book.author)}</small>
          <span class="physical-book-details">${details}</span>
          <div class="physical-book-badges">
            <span>${escapeHtml(STATUS_LABELS[book.status] || book.status || "სტატუსი არ არის")}</span>
            <span>${escapeHtml(CONDITION_LABELS[book.condition] || book.condition || "მდგომარეობა არ არის")}</span>
          </div>
          ${book.notes ? `<p>${escapeHtml(book.notes)}</p>` : ""}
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
      count.textContent = physicalBooks.length + " წიგნი";
      renderBooks();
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
    if (wasOpen) return;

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
      ["სტატუსი", STATUS_LABELS[book.status] || book.status],
      ["ფიზიკური მდგომარეობა", CONDITION_LABELS[book.condition] || book.condition],
      ["თაროს / შენახვის ადგილი", book.shelf_location]
    ].filter(([,value]) => value !== null && value !== undefined && String(value).trim() !== "");

    const metaMarkup = fields.length
      ? fields.map(([label,value]) => `<div class="physical-book-meta-item"><span>${escapeHtml(label)}</span><b>${escapeHtml(value)}</b></div>`).join("")
      : '<p class="muted">დამატებითი მონაცემები მითითებული არ არის.</p>';

    const descriptionText = String(book.description || "").trim();
    const notesText = String(book.notes || "").trim();
    const editUrl = "/?admin=1&tab=physical&editPhysical=" + encodeURIComponent(String(book.id));

    panel.innerHTML = `
      <div class="physical-book-inline-details-head">
        <span class="eyebrow">პირადი კოლექცია · წიგნის მონაცემები</span>
        <button class="secondary-btn" type="button" data-physical-details-close>დახურვა ×</button>
      </div>
      <div class="physical-book-details-layout">
        <div class="physical-book-details-cover">${coverMarkup}</div>
        <div class="physical-book-details-main">
          <h2>${escapeHtml(book.title || "უსათაურო წიგნი")}</h2>
          <p class="physical-book-details-author">${escapeHtml(book.author || "ავტორი მითითებული არ არის")}</p>
          <div class="physical-book-details-meta">${metaMarkup}</div>
        </div>
      </div>
      ${descriptionText ? `<section class="physical-book-details-section"><h3>აღწერა</h3><p>${escapeHtml(descriptionText)}</p></section>` : ""}
      ${notesText ? `<section class="physical-book-details-section"><h3>პირადი შენიშვნები</h3><p>${escapeHtml(notesText)}</p></section>` : ""}
      <div class="physical-book-details-actions">
        <a class="secondary-btn" href="${escapeHtml(editUrl)}">რედაქტირება ↗</a>
      </div>
    `;
    panel.classList.remove("hidden");
    panel.scrollIntoView({behavior:"smooth", block:"nearest"});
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
      document.querySelector("#physicalPageAddTopbar").classList.remove("hidden");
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
  list.addEventListener("click", event => {
    const closeDetails = event.target.closest("[data-physical-details-close]");
    if (closeDetails) {
      const panel = closeDetails.closest("[data-physical-details]");
      panel?.classList.add("hidden");
      if (panel) panel.innerHTML = "";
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
