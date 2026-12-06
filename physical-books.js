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

      const editUrl = "/?admin=1&tab=physical&editPhysical=" + encodeURIComponent(String(book.id));
      return `<article class="physical-book-row" data-physical-book-row="${escapeHtml(book.id)}">
        ${coverMarkup}
        <div class="physical-book-main">
          <b>${escapeHtml(book.title)}</b>
          <small>${escapeHtml(book.author)}</small>
          <span class="physical-book-details">${details}</span>
          <div class="physical-book-badges">
            <span>${escapeHtml(STATUS_LABELS[book.status] || book.status || "სტატუსი არ არის")}</span>
            <span>${escapeHtml(CONDITION_LABELS[book.condition] || book.condition || "მდგომარეობა არ არის")}</span>
          </div>
          ${book.notes ? `<p>${escapeHtml(book.notes)}</p>` : ""}
        </div>
        <div class="physical-book-actions">
          <a href="${escapeHtml(editUrl)}">რედაქტირება</a>
          <button type="button" class="danger" data-physical-delete="${escapeHtml(book.id)}">წაშლა</button>
        </div>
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
