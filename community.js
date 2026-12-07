
(() => {
  "use strict";
  const root = document.querySelector("#communityHub");
  if (!root) return;
  const communityRoute = document.documentElement.classList.contains("community-route");
  const feed = document.querySelector("#communityFeed");
  const feedStatus = document.querySelector("#communityFeedStatus");
  const composer = document.querySelector("#communityComposer");
  const topicFilters = document.querySelector("#communityTopicFilters");
  const postCount = document.querySelector("#communityPostCount");
  const memberCount = document.querySelector("#communityMemberCount");
  const commentCount = document.querySelector("#communityCommentCount");
  const searchForm = document.querySelector("#communitySearchForm");
  const searchInput = document.querySelector("#communitySearchInput");
  const searchClear = document.querySelector("#communitySearchClear");
  const sortSelect = document.querySelector("#communitySort");
  const loadMoreButton = document.querySelector("#communityLoadMore");
  const composerToggleId = "communityComposerToggle";
  const PAGE_SIZE = 20;
  const topicLabels = {discussion:"დისკუსია",recommendation:"რეკომენდაცია",review:"შთაბეჭდილება",question:"კითხვა"};
  let communityUser = typeof currentUser !== "undefined" ? currentUser : null;
  let communityPosts = [];
  let likedPostIds = new Set();
  let activeTopic = "all";
  let activeSearchTerm = "";
  let activeSort = "newest";
  let nextOffset = 0;
  let hasMorePosts = false;
  let isLoadingMore = false;
  let commentsByPost = new Map();
  let expandedPostIds = new Set();
  let feedRequestVersion = 0;

  function profileFor(user) {
    const metadata = user?.user_metadata || {};
    const name = [metadata.first_name,metadata.last_name].map(value => String(value || "").trim()).filter(Boolean).join(" ")
      || String(user?.email || "").split("@")[0] || "მკითხველი";
    const avatarPath = String(metadata.avatar_path || "").trim();
    const avatarUrl = avatarPath && db ? db.storage.from("user-avatars").getPublicUrl(avatarPath).data.publicUrl : "";
    return {name,avatarUrl};
  }
  function avatarMarkup(name,url,extraClass="") {
    const initial = String(name || "მ").trim().charAt(0).toLocaleUpperCase("ka") || "მ";
    return `<span class="community-avatar ${extraClass}">${url ? `<img src="${escapeHtml(url)}" alt="">` : escapeHtml(initial)}</span>`;
  }
  function formatCommunityDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("ka-GE",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(date);
  }
  function setFeedStatus(message,isError=false) {
    feedStatus.textContent = message;
    feedStatus.classList.toggle("community-feed-error",isError);
    feedStatus.classList.toggle("hidden",!message);
  }
  function renderComposer() {
    if (!communityUser) {
      composer.innerHTML = `<div class="community-login-prompt"><p>პოსტის დასაწერად ან კომენტარის დასამატებლად შედი შენს GegaEbooks ანგარიშში.</p><a class="primary-btn" href="/#catalog">შესვლა / რეგისტრაცია ↗</a></div>`;
      return;
    }
    const profile = profileFor(communityUser);
    composer.innerHTML = `
      <div class="community-composer-heading">
        <div class="community-composer-identity">${avatarMarkup(profile.name,profile.avatarUrl)}
          <div><strong>გაუზიარე შენი აზრი მკითხველებს</strong><span>დაიწყე ახალი საუბარი წიგნებზე.</span></div>
        </div>
        <button id="${composerToggleId}" class="primary-btn community-composer-toggle" type="button" aria-expanded="false">＋ ახალი პოსტი</button>
      </div>
      <form id="communityPostForm" class="community-post-form hidden">
        <input name="title" type="text" minlength="3" maxlength="140" required placeholder="პოსტის სათაური">
        <textarea name="body" minlength="10" maxlength="3000" required placeholder="გააზიარე შენი აზრი, წიგნის შთაბეჭდილება ან კითხვა..."></textarea>
        <div class="community-post-form-row">
          <select name="topic" aria-label="პოსტის თემა">
            <option value="discussion">დისკუსია</option><option value="recommendation">წიგნის რეკომენდაცია</option>
            <option value="review">შთაბეჭდილება</option><option value="question">კითხვა</option>
          </select>
          <button class="primary-btn" type="submit">პოსტის გამოქვეყნება ↗</button>
        </div>
      </form>`;
  }
  function renderStats() {
    postCount.textContent = String(communityPosts.length);
    memberCount.textContent = String(new Set(communityPosts.map(post => post.user_id)).size);
    commentCount.textContent = String(communityPosts.reduce((sum,post) => sum + (post.community_comments?.[0]?.count || 0),0));
  }
  function renderComments(postId) {
    const comments = commentsByPost.get(postId) || [];
    if (!comments.length) return '<p class="community-empty-state">ჯერ კომენტარი არ არის. დაიწყე საუბარი.</p>';
    return `<div class="community-comment-list">${comments.map(comment => `
      <article class="community-comment">${avatarMarkup(comment.author_name,comment.author_avatar_url)}
        <div class="community-comment-copy"><strong>${escapeHtml(comment.author_name || "მკითხველი")}</strong>
          <small>${escapeHtml(formatCommunityDate(comment.created_at))}</small><p>${escapeHtml(comment.body)}</p></div>
      </article>`).join("")}</div>`;
  }
  function commentFormMarkup(postId) {
    return `<form class="community-comment-form" data-community-comment-form="${escapeHtml(postId)}">
      <textarea name="body" minlength="2" maxlength="1200" required placeholder="დაწერე კომენტარი..."></textarea>
      <button class="secondary-btn" type="submit">გაგზავნა ↗</button></form>`;
  }
  function renderPost(post) {
    const name = post.author_name || "მკითხველი";
    const likes = post.community_likes?.[0]?.count || 0;
    const comments = post.community_comments?.[0]?.count || 0;
    const isLiked = likedPostIds.has(post.id);
    const isOwner = communityUser?.id === post.user_id;
    const isExpanded = expandedPostIds.has(post.id);
    return `<article class="community-post" data-community-post="${escapeHtml(post.id)}">
      <div class="community-post-header">${avatarMarkup(name,post.author_avatar_url)}
        <div class="community-post-author"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(formatCommunityDate(post.created_at))}</span></div>
        <span class="community-topic-label">${escapeHtml(topicLabels[post.topic] || "დისკუსია")}</span>
        ${isOwner ? `<button class="community-post-delete" type="button" data-community-delete-post="${escapeHtml(post.id)}" title="პოსტის წაშლა" aria-label="პოსტის წაშლა">×</button>` : ""}
      </div>
      <h3>${escapeHtml(post.title)}</h3><div class="community-post-body">${escapeHtml(post.body)}</div>
      <div class="community-post-actions">
        <button type="button" data-community-like="${escapeHtml(post.id)}" class="${isLiked ? "is-liked" : ""}" aria-pressed="${isLiked}" ${communityUser ? "" : "disabled"}>♡ ${likes} მოწონება</button>
        <button type="button" data-community-comments="${escapeHtml(post.id)}" aria-expanded="${isExpanded}">☰ კომენტარების ნახვა/დამატება</button>
      </div>
      <div class="community-comments-panel ${isExpanded ? "" : "hidden"}" data-community-comments-panel="${escapeHtml(post.id)}">
        ${isExpanded ? renderComments(post.id) : ""}
        ${isExpanded && communityUser ? commentFormMarkup(post.id) : ""}
        ${isExpanded && !communityUser ? '<p class="muted">კომენტარის დასამატებლად შედი ანგარიშში.</p>' : ""}
      </div></article>`;
  }
  function renderFeed() {
    renderStats();
    const posts = [...communityPosts];
    if (activeSort === "popular") {
      posts.sort((a,b) =>
        (b.community_likes?.[0]?.count || 0) - (a.community_likes?.[0]?.count || 0) ||
        new Date(b.created_at) - new Date(a.created_at)
      );
    }
    feed.innerHTML = posts.length
      ? posts.map(renderPost).join("")
      : `<div class="community-empty-state">${activeSearchTerm
          ? "ამ საძიებო სიტყვით პოსტი ვერ მოიძებნა. სცადე სხვა სიტყვა."
          : activeTopic !== "all"
            ? "ამ თემაში პოსტი ჯერ არ გამოქვეყნებულა."
            : "საზოგადოებაში ჯერ პოსტი არ არის. იყავი პირველი, ვინც საუბარს დაიწყებს!"}</div>`;
    topicFilters.querySelectorAll("[data-community-topic]").forEach(button => {
      const active = button.dataset.communityTopic === activeTopic;
      button.classList.toggle("active",active);
      button.setAttribute("aria-pressed",String(active));
    });
    if (loadMoreButton) {
      loadMoreButton.classList.toggle("hidden",!hasMorePosts);
      loadMoreButton.disabled = isLoadingMore;
      loadMoreButton.textContent = isLoadingMore ? "იტვირთება..." : "მეტის ნახვა";
    }
  }

  async function loadCommunityFeed({reset = true} = {}) {
    if (!communityRoute || !db || (!reset && isLoadingMore)) return;
    const version = ++feedRequestVersion;
    if (reset) {
      nextOffset = 0;
      hasMorePosts = false;
      communityPosts = [];
      likedPostIds = new Set();
      commentsByPost.clear();
      expandedPostIds.clear();
    }
    isLoadingMore = true;
    renderFeed();
    setFeedStatus(reset ? "მკითხველების პოსტები იტვირთება..." : "კიდევ პოსტები იტვირთება...");
    try {
      const safeTerm = activeSearchTerm
        .replace(/[(),%"'\\%_]/g," ")
        .replace(/\\s+/g," ")
        .trim();
      let query = db.from("community_posts")
        .select("id,user_id,author_name,author_avatar_url,topic,title,body,created_at,community_comments(count),community_likes(count)")
        .order("created_at",{ascending:activeSort === "oldest"});
      if (activeTopic !== "all") query = query.eq("topic",activeTopic);
      if (safeTerm) {
        const pattern = `%${safeTerm}%`;
        query = query.or(`title.ilike.${pattern},body.ilike.${pattern},author_name.ilike.${pattern}`);
      }
      const result = await query.range(nextOffset,nextOffset + PAGE_SIZE - 1);
      if (result.error) throw result.error;
      if (version !== feedRequestVersion) return;
      const received = result.data || [];
      const receivedIds = received.map(post => post.id);
      communityPosts = reset ? received : [...communityPosts,...received];
      nextOffset += received.length;
      hasMorePosts = received.length === PAGE_SIZE;

      if (communityUser && receivedIds.length) {
        const likes = await db.from("community_likes").select("post_id")
          .eq("user_id",communityUser.id).in("post_id",receivedIds);
        if (likes.error) throw likes.error;
        (likes.data || []).forEach(row => likedPostIds.add(row.post_id));
      }
      if (version !== feedRequestVersion) return;
      renderFeed();
      const shown = communityPosts.length;
      const status = activeSearchTerm
        ? `ძიება: „${activeSearchTerm}“ · ნაპოვნი პოსტები: ${shown}`
        : `ნაჩვენებია ${shown} პოსტი`;
      setFeedStatus(received.length
        ? status + (hasMorePosts ? " · კიდევ არის პოსტები" : "")
        : (shown ? status : "საზოგადოება მზად არის პირველი საუბრისთვის."));
    } catch (error) {
      console.error("Community feed could not be loaded:",error);
      if (reset) communityPosts = [];
      renderFeed();
      setFeedStatus("პოსტების ჩატვირთვა ვერ მოხერხდა. გადაამოწმე Supabase-ის community ცხრილები და კავშირი.",true);
    } finally {
      if (version === feedRequestVersion) {
        isLoadingMore = false;
        renderFeed();
      }
    }
  }
  async function loadComments(postId) {
    const panel = feed.querySelector(`[data-community-comments-panel="${CSS.escape(postId)}"]`);
    if (!panel) return;
    panel.innerHTML = '<p class="community-feed-status">კომენტარები იტვირთება...</p>';
    try {
      const result = await db.from("community_comments").select("id,user_id,author_name,author_avatar_url,body,created_at")
        .eq("post_id",postId).order("created_at",{ascending:true}).limit(100);
      if (result.error) throw result.error;
      commentsByPost.set(postId,result.data || []);
      const post = communityPosts.find(item => item.id === postId);
      panel.innerHTML = renderComments(postId) + (communityUser ? commentFormMarkup(postId) : '<p class="muted">კომენტარის დასამატებლად შედი ანგარიშში.</p>');
      if (post) { post.community_comments = [{count:(result.data || []).length}]; renderStats(); }
    } catch (error) {
      console.error("Community comments could not be loaded:",error);
      panel.innerHTML = '<p class="community-feed-status community-feed-error">კომენტარების ჩატვირთვა ვერ მოხერხდა.</p>';
    }
  }
  async function createPost(form) {
    if (!communityUser) return;
    const values = new FormData(form);
    const title = String(values.get("title") || "").trim();
    const body = String(values.get("body") || "").trim();
    const topic = String(values.get("topic") || "discussion");
    if (title.length < 3 || body.length < 10) return;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true; submit.textContent = "ქვეყნდება...";
    const profile = profileFor(communityUser);
    try {
      const result = await db.from("community_posts").insert({
        user_id:communityUser.id,author_name:profile.name,author_avatar_url:profile.avatarUrl || null,topic,title,body
      });
      if (result.error) throw result.error;
      form.reset();
      form.classList.add("hidden");
      const toggle = document.querySelector("#" + composerToggleId);
      if (toggle) { toggle.textContent = "＋ ახალი პოსტი"; toggle.setAttribute("aria-expanded","false"); }
      activeTopic = "all";
      activeSearchTerm = "";
      activeSort = "newest";
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "newest";
      if (searchClear) searchClear.classList.add("hidden");
      await loadCommunityFeed({reset:true});
    } catch (error) {
      console.error("Community post could not be created:",error);
      setFeedStatus("პოსტის გამოქვეყნება ვერ მოხერხდა. გადაამოწმე Supabase-ის community ცხრილები და წვდომის წესები.",true);
    } finally {
      if (submit.isConnected) { submit.disabled = false; submit.textContent = "პოსტის გამოქვეყნება ↗"; }
    }
  }
  async function toggleLike(postId,button) {
    if (!communityUser) return;
    button.disabled = true;
    try {
      const wasLiked = likedPostIds.has(postId);
      const result = wasLiked
        ? await db.from("community_likes").delete().eq("post_id",postId).eq("user_id",communityUser.id)
        : await db.from("community_likes").insert({post_id:postId,user_id:communityUser.id});
      if (result.error) throw result.error;
      if (wasLiked) likedPostIds.delete(postId); else likedPostIds.add(postId);
      const post = communityPosts.find(item => item.id === postId);
      if (post) {
        const count = post.community_likes?.[0]?.count || 0;
        post.community_likes = [{count:Math.max(0,count + (wasLiked ? -1 : 1))}];
      }
      renderFeed();
    } catch (error) {
      console.error("Community reaction could not be saved:",error);
      setFeedStatus("მოწონების შენახვა ვერ მოხერხდა.",true);
    } finally {
      if (button.isConnected) button.disabled = false;
    }
  }
  async function submitComment(form) {
    if (!communityUser) return;
    const postId = form.dataset.communityCommentForm;
    const body = String(new FormData(form).get("body") || "").trim();
    if (body.length < 2) return;
    const submit = form.querySelector('button[type="submit"]'); submit.disabled = true;
    const profile = profileFor(communityUser);
    try {
      const result = await db.from("community_comments").insert({
        post_id:postId,user_id:communityUser.id,author_name:profile.name,author_avatar_url:profile.avatarUrl || null,body
      });
      if (result.error) throw result.error;
      await loadComments(postId);
      const post = communityPosts.find(item => item.id === postId);
      if (post) {
        renderStats();
        const button = feed.querySelector(`[data-community-comments="${CSS.escape(postId)}"]`);
        if (button) button.textContent = "☰ კომენტარების ნახვა/დამატება";
      }
    } catch (error) {
      console.error("Community comment could not be saved:",error);
      setFeedStatus("კომენტარის დამატება ვერ მოხერხდა. სცადე თავიდან.",true);
      submit.disabled = false;
    }
  }
  async function deletePost(postId) {
    if (!communityUser || !window.confirm("ნამდვილად გსურს პოსტის წაშლა?")) return;
    try {
      const result = await db.from("community_posts").delete().eq("id",postId).eq("user_id",communityUser.id);
      if (result.error) throw result.error;
      await loadCommunityFeed();
    } catch (error) {
      console.error("Community post could not be deleted:",error);
      setFeedStatus("პოსტის წაშლა ვერ მოხერხდა.",true);
    }
  }

  composer.addEventListener("click",event => {
    const toggle = event.target.closest("#" + composerToggleId);
    if (!toggle) return;
    const form = composer.querySelector("#communityPostForm");
    const opening = form?.classList.contains("hidden");
    form?.classList.toggle("hidden",!opening);
    toggle.textContent = opening ? "× დახურვა" : "＋ ახალი პოსტი";
    toggle.setAttribute("aria-expanded",String(Boolean(opening)));
    if (opening) form?.querySelector('input[name="title"]')?.focus();
  });
  composer.addEventListener("submit",event => {
    if (event.target.id !== "communityPostForm") return;
    event.preventDefault(); void createPost(event.target);
  });
  feed.addEventListener("click",event => {
    const likeButton = event.target.closest("[data-community-like]");
    if (likeButton) { void toggleLike(likeButton.dataset.communityLike,likeButton); return; }
    const commentsButton = event.target.closest("[data-community-comments]");
    if (commentsButton) {
      const postId = commentsButton.dataset.communityComments;
      const panel = feed.querySelector(`[data-community-comments-panel="${CSS.escape(postId)}"]`);
      const open = panel?.classList.contains("hidden");
      if (!panel) return;
      panel.classList.toggle("hidden",!open); commentsButton.setAttribute("aria-expanded",String(Boolean(open)));
      if (open && !commentsByPost.has(postId)) void loadComments(postId);
      else if (open) panel.innerHTML = renderComments(postId) + (communityUser ? commentFormMarkup(postId) : '<p class="muted">კომენტარის დასამატებლად შედი ანგარიშში.</p>');
      return;
    }
    const deleteButton = event.target.closest("[data-community-delete-post]");
    if (deleteButton) void deletePost(deleteButton.dataset.communityDeletePost);
  });
  feed.addEventListener("submit",event => {
    const form = event.target.closest("[data-community-comment-form]");
    if (!form) return;
    event.preventDefault(); void submitComment(form);
  });
  topicFilters.addEventListener("click",event => {
    const button = event.target.closest("[data-community-topic]");
    if (!button) return;
    activeTopic = button.dataset.communityTopic || "all";
    void loadCommunityFeed({reset:true});
  });
  searchForm?.addEventListener("submit",event => {
    event.preventDefault();
    activeSearchTerm = String(searchInput?.value || "").trim().slice(0,80);
    if (searchClear) searchClear.classList.toggle("hidden",!activeSearchTerm);
    void loadCommunityFeed({reset:true});
  });
  searchInput?.addEventListener("input",() => {
    if (searchClear) searchClear.classList.toggle("hidden",!searchInput.value.trim());
  });
  searchClear?.addEventListener("click",() => {
    if (searchInput) searchInput.value = "";
    activeSearchTerm = "";
    searchClear.classList.add("hidden");
    void loadCommunityFeed({reset:true});
  });
  sortSelect?.addEventListener("change",() => {
    activeSort = sortSelect.value || "newest";
    void loadCommunityFeed({reset:true});
  });
  loadMoreButton?.addEventListener("click",() => void loadCommunityFeed({reset:false}));
  document.querySelector("#communityRefresh")?.addEventListener("click",() => void loadCommunityFeed({reset:true}));

  function updateCommunityUser(user) {
    communityUser = user || null;
    renderComposer();
    if (communityRoute) void loadCommunityFeed();
  }
  root.classList.toggle("hidden",!communityRoute);
  if (communityRoute) {
    renderComposer();
    if (typeof configured !== "undefined" && configured) void loadCommunityFeed();
    else setFeedStatus("საზოგადოების სივრცისთვის Supabase-ის კავშირი აუცილებელია.",true);
  }
  if (typeof db !== "undefined" && db?.auth) {
    db.auth.onAuthStateChange((event,session) => {
      Promise.resolve().then(() => updateCommunityUser(session?.user || null));
    });
  }
})();
