(() => {
  const form = document.querySelector("#userRegistrationForm");
  const notice = document.querySelector("#userRegistrationNotice");
  const submit = document.querySelector("#userRegistrationSubmit");
  const emailInput = document.querySelector("#registrationEmail");
  const googleButton = document.querySelector("#registerGoogleButton");

  const showNotice = (message, isError = false) => {
    notice.textContent = message;
    notice.classList.remove("hidden", "error");
    notice.classList.toggle("error", isError);
  };

  const config = window.SUPABASE_CONFIG || {};
  const supabaseClient = window.supabase?.createClient && config.url && config.publishableKey
    ? window.supabase.createClient(config.url, config.publishableKey)
    : null;

  const requestedEmail = new URLSearchParams(window.location.search).get("email");
  if (requestedEmail) emailInput.value = requestedEmail;

  if (!supabaseClient) {
    showNotice("რეგისტრაცია ამჟამად მიუწვდომელია. სცადე მოგვიანებით.", true);
    submit.disabled = true;
    if (googleButton) googleButton.disabled = true;
    return;
  }

  let registrationEnabled = true;
  let maintenanceEnabled = false;
  const registrationReady = (async () => {
    try {
      const { data, error } = await supabaseClient
        .from("site_settings")
        .select("registration_enabled, maintenance_mode")
        .eq("id", true)
        .maybeSingle();
      if (!error && data) {
        registrationEnabled = data.registration_enabled !== false;
        maintenanceEnabled = data.maintenance_mode === true;
      }
    } catch (_) {
      // The database trigger remains the authoritative guard if this setting is unavailable.
    }
    if (!registrationEnabled || maintenanceEnabled) {
      form.classList.add("hidden");
      submit.disabled = true;
      if (googleButton) googleButton.classList.add("hidden");
      showNotice(
        maintenanceEnabled
          ? "საიტი დროებით ტექნიკურ სამუშაოებს გადის. რეგისტრაცია მოგვიანებით იქნება შესაძლებელი."
          : "ახალი მომხმარებლების რეგისტრაცია დროებით შეჩერებულია. გთხოვ, მოგვიანებით სცადო.",
        true
      );
    }
  })();

  googleButton?.addEventListener("click", async () => {
    await registrationReady;
    if (!registrationEnabled || maintenanceEnabled) {
      showNotice(
        maintenanceEnabled
          ? "საიტი დროებით ტექნიკურ სამუშაოებს გადის. რეგისტრაცია მოგვიანებით იქნება შესაძლებელი."
          : "ახალი მომხმარებლების რეგისტრაცია დროებით შეჩერებულია. გთხოვ, მოგვიანებით სცადო.",
        true
      );
      return;
    }

    googleButton.disabled = true;
    const originalContent = googleButton.innerHTML;
    googleButton.innerHTML = '<span class="google-auth-icon" aria-hidden="true">G</span><span>Google-ზე გადასვლა...</span>';
    notice.classList.add("hidden");
    try {
      const {error} = await supabaseClient.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + "/",
          queryParams: {prompt: "select_account"}
        }
      });
      if (error) throw error;
    } catch (error) {
      showNotice(error?.message || "Google-ით რეგისტრაცია ვერ მოხერხდა. სცადე ხელახლა.", true);
    } finally {
      if (googleButton.isConnected) {
        googleButton.disabled = false;
        googleButton.innerHTML = originalContent;
      }
    }
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    await registrationReady;
    if (!registrationEnabled || maintenanceEnabled) {
      showNotice(
        maintenanceEnabled
          ? "საიტი დროებით ტექნიკურ სამუშაოებს გადის. რეგისტრაცია მოგვიანებით იქნება შესაძლებელი."
          : "ახალი მომხმარებლების რეგისტრაცია დროებით შეჩერებულია. გთხოვ, მოგვიანებით სცადო.",
        true
      );
      return;
    }
    notice.classList.add("hidden");

    const firstName = form.elements.firstName.value.trim();
    const lastName = form.elements.lastName.value.trim();
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const passwordConfirm = form.elements.passwordConfirm.value;

    if (!firstName || !lastName || !email || !password || !passwordConfirm) {
      showNotice("გთხოვ, შეავსო ყველა ველი.", true);
      return;
    }
    if (password.length < 6) {
      showNotice("პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.", true);
      return;
    }
    if (password !== passwordConfirm) {
      showNotice("პაროლები ერთმანეთს არ ემთხვევა. გადაამოწმე და სცადე ხელახლა.", true);
      form.elements.passwordConfirm.focus();
      return;
    }

    submit.disabled = true;
    submit.textContent = "მიმდინარეობს რეგისტრაცია...";
    try {
      const {data, error} = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {first_name:firstName, last_name:lastName}
        }
      });
      if (error) throw error;

      form.reset();
      if (data.session && data.user) {
        showNotice("ანგარიში წარმატებით შეიქმნა. ახლა შეგიძლია ბიბლიოთეკაში დაბრუნება და კითხვის დაწყება.");
        form.classList.add("hidden");
        const backLink = document.createElement("a");
        backLink.className = "primary-btn registration-success-link";
        backLink.href = "/";
        backLink.textContent = "ბიბლიოთეკაში დაბრუნება ↗";
        form.insertAdjacentElement("afterend", backLink);
      } else {
        showNotice("რეგისტრაცია მიღებულია. ანგარიშის გასააქტიურებლად შეამოწმე ელფოსტა და მიჰყევი გამოგზავნილ ბმულს.");
        form.elements.email.value = email;
      }
    } catch (error) {
      const detail = String(error?.message || "");
      showNotice(
        detail.includes("REGISTRATION_DISABLED")
          ? (maintenanceEnabled
              ? "საიტი დროებით ტექნიკურ სამუშაოებს გადის. რეგისტრაცია მოგვიანებით იქნება შესაძლებელი."
              : "ახალი მომხმარებლების რეგისტრაცია დროებით შეჩერებულია. გთხოვ, მოგვიანებით სცადო.")
          : detail || "რეგისტრაცია ვერ მოხერხდა. სცადე ხელახლა.",
        true
      );
    } finally {
      submit.disabled = false;
      if (!form.classList.contains("hidden")) submit.innerHTML = 'ანგარიშის შექმნა <span>↗</span>';
    }
  });
})();
