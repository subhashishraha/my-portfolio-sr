/* ==========================================================================
   SR DIGITAL — INTERACTIVE PORTFOLIO ENGINE
   Subtle animations, gallery filtering/search, scrollable full-page lightbox,
   paired card toggle, live web-app preview embed, and clean contact handling.
   ========================================================================== */
(function () {
  "use strict";

  const CFG = window.SITE_CONFIG || {};
  const CATEGORIES = window.PORTFOLIO_CATEGORIES || [];
  const PROJECTS = window.PORTFOLIO_PROJECTS || [];
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------- Toast ---------------- */
  let toastTimer = null;
  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 3200);
  }

  /* ---------------- Intro Splash ---------------- */
  const splash = $("#introSplash");
  if (splash) {
    if (prefersReducedMotion) {
      splash.remove();
    } else {
      const dismissSplash = () => {
        splash.classList.add("is-hidden");
        setTimeout(() => splash.remove(), 500);
      };
      setTimeout(dismissSplash, 680);
      splash.addEventListener("click", dismissSplash, { once: true });
    }
  }

  /* ---------------- Populate Dynamic Config ---------------- */
  const yearEl = $("#footerYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const heroRoleTag = $("#heroRoleTag");
  if (heroRoleTag && CFG.roleTagline) heroRoleTag.textContent = CFG.roleTagline;

  const heroStatCount = $("#heroStatCount");
  if (heroStatCount) heroStatCount.textContent = `${PROJECTS.length}+`;

  // Live App content
  if (CFG.liveApp) {
    const portalCards = $("#portalCards");
    if (portalCards && Array.isArray(CFG.liveApp.serviceGroups)) {
      portalCards.innerHTML = CFG.liveApp.serviceGroups
        .map(
          (g) => `
          <div class="portal-mini-card">
            <strong>${escapeHtml(g.title)}</strong>
            <p>${escapeHtml(g.desc)}</p>
          </div>`
        )
        .join("");
    }

    const appHighlights = $("#appHighlights");
    if (appHighlights && Array.isArray(CFG.liveApp.highlights)) {
      appHighlights.innerHTML = CFG.liveApp.highlights
        .map(
          (h) => `
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
            <span>${escapeHtml(h)}</span>
          </li>`
        )
        .join("");
    }
  }

  // Contact direct links (only show configured real links — zero ugly placeholders!)
  const directLinksEl = $("#contactDirectLinks");
  if (directLinksEl && CFG.contact) {
    const c = CFG.contact;
    const items = [];
    if (c.email) {
      items.push(`<button type="button" id="copyEmailBtn">Email: ${escapeHtml(c.email)}</button>`);
    }
    if (c.phone) {
      items.push(`<a href="tel:${escapeAttr(c.phone.replace(/\s+/g, ""))}">${escapeHtml(c.phone)}</a>`);
    }
    if (c.whatsapp) {
      items.push(`<a href="https://wa.me/${escapeAttr(c.whatsapp.replace(/[^\d]/g, ""))}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>`);
    }
    if (c.github) {
      items.push(`<a href="${escapeAttr(c.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`);
    }
    if (c.linkedin) {
      items.push(`<a href="${escapeAttr(c.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>`);
    }
    if (c.behance) {
      items.push(`<a href="${escapeAttr(c.behance)}" target="_blank" rel="noopener noreferrer">Behance ↗</a>`);
    }
    if (CFG.location) {
      items.push(`<span style="color:rgba(244,242,235,0.58);">Based in ${escapeHtml(CFG.location)}</span>`);
    }
    directLinksEl.innerHTML = items.join("");

    const copyEmailBtn = $("#copyEmailBtn");
    if (copyEmailBtn) {
      copyEmailBtn.addEventListener("click", () => copyText(c.email, `Copied email: ${c.email}`));
    }
  }

  // CV Button Upgrade when real PDF is added
  if (CFG.cvUrl) {
    const cvBannerBtn = $("#cvBannerBtn");
    if (cvBannerBtn) {
      cvBannerBtn.href = CFG.cvUrl;
      cvBannerBtn.setAttribute("download", "");
      cvBannerBtn.removeAttribute("target");
      cvBannerBtn.innerHTML = `<span>${escapeHtml(CFG.cvDownloadLabel || "Download CV")}</span>
        <svg class="icon-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14m0 0 6-6m-6 6-6-6"/></svg>`;
    }
  }

  /* ---------------- Navbar, Scroll Progress & Active Spy ---------------- */
  const siteHeader = $("#siteHeader");
  const navToggle = $("#navToggle");
  const siteNav = $("#siteNav");
  const progressBar = $("#scrollProgressBar");
  const backTopBtn = $("#backTopBtn");
  const backTopCircle = $("#backTopCircle");
  const navLinks = $$(".site-nav .nav-link");
  const sections = navLinks
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      siteNav.classList.toggle("is-open", !open);
    });
    siteNav.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        navToggle.setAttribute("aria-expanded", "false");
        siteNav.classList.remove("is-open");
      }
    });
  }

  function onScroll() {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (y / maxScroll) * 100));

    if (siteHeader) siteHeader.classList.toggle("is-scrolled", y > 24);
    if (progressBar) progressBar.style.width = `${pct.toFixed(2)}%`;

    if (backTopBtn && backTopCircle) {
      backTopBtn.classList.toggle("is-visible", y > 420);
      const circumference = 132;
      backTopCircle.style.strokeDashoffset = String(circumference - (circumference * pct) / 100);
    }

    // Active section highlight
    let currentId = "home";
    for (const sec of sections) {
      if (y >= sec.offsetTop - 160) currentId = sec.id;
    }
    for (const link of navLinks) {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backTopBtn) {
    backTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---------------- Subtle Hero Parallax ---------------- */
  const heroParallax = $("#heroParallax");
  if (heroParallax && !prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const heroSection = $("#home");
    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroParallax.style.transform = `translate3d(${(nx * 10).toFixed(2)}px, ${(ny * 8).toFixed(2)}px, 0)`;
    });
    heroSection.addEventListener("mouseleave", () => {
      heroParallax.style.transform = "translate3d(0, 0, 0)";
    });
    heroParallax.style.transition = "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)";
  }

  /* ---------------- Scroll Reveal Observer ---------------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------------- Animated Stat Counters ---------------- */
  const counters = $$(".counter");
  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    if (prefersReducedMotion || target <= 1) {
      el.textContent = String(target);
      return;
    }
    const duration = 900;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window && counters.length) {
    const countObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => countObs.observe(c));
  } else {
    counters.forEach((c) => (c.textContent = c.dataset.target || "0"));
  }

  /* ---------------- Gallery Filters, Search & Pagination ---------------- */
  const filterList = $("#filterList");
  const workGrid = $("#workGrid");
  const searchInput = $("#workSearch");
  const searchClear = $("#searchClear");
  const resultsCount = $("#resultsCount");
  const activeFilterLabel = $("#activeFilterLabel");
  const loadMoreWrap = $("#loadMoreWrap");
  const loadMoreBtn = $("#loadMoreBtn");

  let activeCat = "all";
  let searchQuery = "";
  let showAll = false;
  const INITIAL_ALL_LIMIT = 16;
  let currentFiltered = [];

  function countFor(catId) {
    if (catId === "all") return PROJECTS.length;
    return PROJECTS.filter((p) => p.category === catId).length;
  }

  function renderFilters() {
    if (!filterList) return;
    filterList.innerHTML = CATEGORIES.map(
      (cat) => `
      <button type="button" class="filter-btn ${cat.id === activeCat ? "is-active" : ""}" data-cat="${escapeAttr(cat.id)}" aria-pressed="${cat.id === activeCat}">
        <span>${escapeHtml(cat.label)}</span>
        <span class="count">${countFor(cat.id)}</span>
      </button>`
    ).join("");
  }

  function getFiltered() {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      const catOk = activeCat === "all" || p.category === activeCat;
      if (!catOk) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.categoryLabel} ${p.desc} ${p.tags || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderGrid() {
    if (!workGrid) return;
    currentFiltered = getFiltered();
    const catObj = CATEGORIES.find((c) => c.id === activeCat);
    const catName = catObj ? catObj.label : "All Projects";

    if (activeFilterLabel) activeFilterLabel.textContent = `Showing: ${catName}`;
    if (resultsCount) {
      resultsCount.textContent = `${currentFiltered.length} ${currentFiltered.length === 1 ? "project" : "projects"} found`;
    }

    if (!currentFiltered.length) {
      workGrid.innerHTML = `
        <div class="work-empty">
          <h3>No matching projects</h3>
          <p>Try a different keyword or switch back to all categories.</p>
          <button type="button" class="btn btn-lime btn-sm" id="resetGalleryBtn">Show All Projects</button>
        </div>`;
      if (loadMoreWrap) loadMoreWrap.hidden = true;
      const resetBtn = $("#resetGalleryBtn");
      if (resetBtn) resetBtn.addEventListener("click", resetFilters);
      return;
    }

    const shouldCap = activeCat === "all" && !searchQuery.trim() && !showAll && currentFiltered.length > INITIAL_ALL_LIMIT;
    const visible = shouldCap ? currentFiltered.slice(0, INITIAL_ALL_LIMIT) : currentFiltered;

    workGrid.innerHTML = visible
      .map((p, idx) => {
        const delay = Math.min(idx * 28, 280);
        const badgeClass = p.tallPage ? "work-badge is-blue" : "work-badge";
        return `
        <button type="button" class="work-card" data-id="${escapeAttr(p.id)}" data-fit="${escapeAttr(p.fit || "cover")}" style="animation-delay:${delay}ms">
          <div class="work-thumb">
            ${p.badge ? `<span class="${badgeClass}">${escapeHtml(p.badge)}</span>` : ""}
            <img src="${escapeAttr(p.thumb)}" alt="${escapeAttr(p.title)}" loading="lazy" decoding="async">
            <div class="work-hover-overlay" aria-hidden="true">
              <span class="work-preview-pill">${p.tallPage ? "Inspect Full Page ↗" : "View Project ↗"}</span>
            </div>
          </div>
          <div class="work-meta">
            <div class="work-meta-text">
              <h3 class="work-card-title">${escapeHtml(p.title)}</h3>
              <span class="work-card-cat">${escapeHtml(p.categoryLabel)}</span>
            </div>
            <span class="work-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>
            </span>
          </div>
        </button>`;
      })
      .join("");

    if (loadMoreWrap && loadMoreBtn) {
      loadMoreWrap.hidden = !shouldCap;
      if (shouldCap) {
        const remaining = currentFiltered.length - INITIAL_ALL_LIMIT;
        loadMoreBtn.querySelector("span").textContent = `Show all ${currentFiltered.length} projects (+${remaining} more)`;
      }
    }
  }

  function resetFilters() {
    activeCat = "all";
    searchQuery = "";
    showAll = false;
    if (searchInput) searchInput.value = "";
    if (searchClear) searchClear.hidden = true;
    renderFilters();
    renderGrid();
  }

  if (filterList) {
    filterList.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      activeCat = btn.dataset.cat;
      showAll = activeCat !== "all";
      renderFilters();
      renderGrid();
    });
  }

  // Hero discipline quick-jump links
  $$("[data-jump-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.jumpFilter;
      showAll = true;
      searchQuery = "";
      if (searchInput) searchInput.value = "";
      if (searchClear) searchClear.hidden = true;
      renderFilters();
      renderGrid();
      const workSec = $("#work");
      if (workSec) workSec.scrollIntoView({ behavior: "smooth" });
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      if (searchClear) searchClear.hidden = !searchQuery;
      renderGrid();
    });
  }

  if (searchClear) {
    searchClear.addEventListener("click", () => {
      searchQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      searchClear.hidden = true;
      renderGrid();
    });
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
      showAll = true;
      renderGrid();
    });
  }

  renderFilters();
  renderGrid();

  /* ---------------- Lightbox Modal ---------------- */
  const lightbox = $("#lightbox");
  const lbStage = $("#lbStage");
  const lbImage = $("#lbImage");
  const lbTitle = $("#lbTitle");
  const lbSubtitle = $("#lbSubtitle");
  const lbDesc = $("#lbDesc");
  const lbCounter = $("#lbCounter");
  const lbCloseBtn = $("#lbCloseBtn");
  const lbPrevBtn = $("#lbPrevBtn");
  const lbNextBtn = $("#lbNextBtn");
  const lbOpenOrigBtn = $("#lbOpenOrigBtn");
  const lbScrollToggleBtn = $("#lbScrollToggleBtn");
  const lbPairToggleBtn = $("#lbPairToggleBtn");

  let lbList = [];
  let lbIndex = 0;
  let lbActiveProject = null;
  let lastFocused = null;
  let scrollMode = false;

  function renderLightboxItem(project, listIndex) {
    lbActiveProject = project;
    lbTitle.textContent = project.title;
    lbSubtitle.textContent = `${project.categoryLabel} · ${project.dims}`;
    lbDesc.textContent = project.desc;
    lbCounter.textContent = `${listIndex + 1} / ${lbList.length}`;
    lbOpenOrigBtn.href = project.full;

    // Reset image fade cleanly
    lbImage.style.opacity = "0.25";
    lbImage.onload = () => {
      lbImage.style.opacity = "1";
    };
    lbImage.src = project.full;
    lbImage.alt = project.title;

    // Tall full-page website scroll mode toggle
    if (project.tallPage) {
      lbScrollToggleBtn.hidden = false;
      scrollMode = true;
      applyScrollMode();
    } else {
      lbScrollToggleBtn.hidden = true;
      scrollMode = false;
      applyScrollMode();
    }

    // Paired front/back card toggle
    if (project.pairId) {
      lbPairToggleBtn.hidden = false;
      lbPairToggleBtn.textContent = project.pairLabel || "Flip Side";
    } else {
      lbPairToggleBtn.hidden = true;
    }

    lbStage.scrollTop = 0;
  }

  function applyScrollMode() {
    lbStage.classList.toggle("is-scroll-mode", scrollMode);
    lbScrollToggleBtn.classList.toggle("is-active", scrollMode);
    lbScrollToggleBtn.textContent = scrollMode ? "Fit Screen" : "Scroll Full Page";
  }

  function openLightboxById(id) {
    lbList = currentFiltered.length ? currentFiltered : PROJECTS;
    const idx = lbList.findIndex((p) => p.id === id);
    lbIndex = idx >= 0 ? idx : 0;
    lastFocused = document.activeElement;
    renderLightboxItem(lbList[lbIndex], lbIndex);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    lbCloseBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function stepLightbox(delta) {
    if (!lbList.length) return;
    lbIndex = (lbIndex + delta + lbList.length) % lbList.length;
    renderLightboxItem(lbList[lbIndex], lbIndex);
  }

  if (workGrid) {
    workGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".work-card");
      if (card) openLightboxById(card.dataset.id);
    });
  }

  lbCloseBtn.addEventListener("click", closeLightbox);
  lbPrevBtn.addEventListener("click", () => stepLightbox(-1));
  lbNextBtn.addEventListener("click", () => stepLightbox(1));
  lbScrollToggleBtn.addEventListener("click", () => {
    scrollMode = !scrollMode;
    applyScrollMode();
    lbStage.scrollTop = 0;
  });
  lbPairToggleBtn.addEventListener("click", () => {
    if (!lbActiveProject || !lbActiveProject.pairId) return;
    const paired = PROJECTS.find((p) => p.id === lbActiveProject.pairId);
    if (!paired) return;
    const idxInList = lbList.findIndex((p) => p.id === paired.id);
    if (idxInList >= 0) lbIndex = idxInList;
    renderLightboxItem(paired, lbIndex);
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---------------- Live Web App Inline Embed ---------------- */
  const portalPreview = $("#portalPreview");
  const liveIframeWrap = $("#liveIframeWrap");
  const liveAppIframe = $("#liveAppIframe");
  const toggleLiveEmbedBtn = $("#toggleLiveEmbedBtn");
  const previewAppInlineBtn = $("#previewAppInlineBtn");
  const closeLiveEmbedBtn = $("#closeLiveEmbedBtn");

  function openLiveEmbed() {
    if (!liveAppIframe || !liveIframeWrap || !portalPreview) return;
    const url = (CFG.liveApp && CFG.liveApp.url) || "https://subhashishraha.github.io/sr-digital-point/";
    if (!liveAppIframe.src) {
      liveAppIframe.src = url;
    }
    portalPreview.hidden = true;
    liveIframeWrap.hidden = false;
    liveIframeWrap.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast("Loading live preview of SR Digital Point...");
  }

  function closeLiveEmbed() {
    if (!liveIframeWrap || !portalPreview) return;
    liveIframeWrap.hidden = true;
    portalPreview.hidden = false;
  }

  if (toggleLiveEmbedBtn) toggleLiveEmbedBtn.addEventListener("click", openLiveEmbed);
  if (previewAppInlineBtn) previewAppInlineBtn.addEventListener("click", openLiveEmbed);
  if (closeLiveEmbedBtn) closeLiveEmbedBtn.addEventListener("click", closeLiveEmbed);

  /* ---------------- Dialog Modals (Summary & Contact) ---------------- */
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    lastFocused = document.activeElement;
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    const closeBtn = m.querySelector(".dialog-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  const openSummaryBtn = $("#openSummaryBtn");
  const openMessageBtn = $("#openMessageBtn");
  if (openSummaryBtn) openSummaryBtn.addEventListener("click", () => openModal("summaryModal"));
  if (openMessageBtn) openMessageBtn.addEventListener("click", () => openModal("messageModal"));

  $$("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });

  $$(".dialog-modal").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal.id);
    });
  });

  // Keyboard controls for all modals
  document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("is-open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
      return;
    }
    if (e.key === "Escape") {
      $$(".dialog-modal.is-open").forEach((m) => closeModal(m.id));
    }
  });

  // Copy intro pitch
  const copySummaryBtn = $("#copyPortfolioSummaryBtn");
  if (copySummaryBtn) {
    copySummaryBtn.addEventListener("click", () => {
      const pitch =
        "Hi! I'm Subhashish Raha (SR Digital) — a multidisciplinary Graphic, UI/UX & Web Designer. " +
        "My portfolio showcases 50+ real works across website layouts, mobile app UI, dashboards, brochures, business cards, flyers & menus, " +
        "plus my live web app SR Digital Point: https://subhashishraha.github.io/sr-digital-point/";
      copyText(pitch, "Copied intro pitch to clipboard!");
    });
  }

  // Contact form handling
  const contactForm = $("#contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }
      const data = new FormData(contactForm);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const msg = String(data.get("message") || "").trim();
      const formatted = `Name: ${name}\nEmail: ${email}\n\n${msg}`;
      const targetEmail = CFG.contact && CFG.contact.email;

      if (targetEmail) {
        window.location.href = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent("Portfolio Inquiry from " + name)}&body=${encodeURIComponent(formatted)}`;
        showToast("Opening your email app with a ready draft.");
      } else {
        copyText(formatted, "Message copied! Add your email in config.js to launch mailto directly.");
      }
      contactForm.reset();
      closeModal("messageModal");
    });
  }

  /* ---------------- Helpers ---------------- */
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(successMsg))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("Copy unavailable in this browser.");
    }
    ta.remove();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  }

  function escapeAttr(s) {
    return escapeHtml(s);
  }
})();
