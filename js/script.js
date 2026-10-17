// script.js — Jono Balon
// Interaksi umum: navbar, menu mobile, navigasi aktif, smooth scroll,
// progress bar, animasi masuk, back-to-top, dan galeri inspirasi
// (pencarian + filter kategori + favorit + lightbox).
// CATATAN: logika paket ada di js/paket.js, formulir pesanan di js/order.js,
// dan nomor WhatsApp di js/config.js. Jangan menaruh nomor di file ini.

document.addEventListener("DOMContentLoaded", () => {

  /* ===============================
     NAVBAR + MENU MOBILE
  =============================== */
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  function openMenu() {
    if (!navMenu) return;
    navMenu.classList.add("open");
    navToggle?.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
  }

  function closeMenu() {
    if (!navMenu) return;
    navMenu.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }

  navToggle?.addEventListener("click", () => {
    navMenu?.classList.contains("open") ? closeMenu() : openMenu();
  });

  navLinks.forEach(link => link.addEventListener("click", closeMenu));

  // Tutup menu saat klik di luar menu atau tekan Escape
  document.addEventListener("click", e => {
    if (!navMenu || !navMenu.classList.contains("open")) return;
    if (!navMenu.contains(e.target) && !navToggle?.contains(e.target)) closeMenu();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1080) closeMenu();
  });

  /* ===============================
     NAVBAR SHADOW
  =============================== */
  function handleNavbarScroll() {
    navbar?.classList.toggle("scrolled", window.scrollY > 60);
  }

  /* ===============================
     ACTIVE NAV LINK ON SCROLL
  =============================== */
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav a");

  function highlightNav() {
    const scrollPos = window.scrollY + window.innerHeight * 0.25;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (scrollPos >= top && scrollPos < top + height) {
        navItems.forEach(a => {
          a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
        });
      }
    });
  }

  /* ===============================
     SCROLL PROGRESS BAR
  =============================== */
  const progress = document.createElement("div");
  progress.id = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  /* ===============================
     BACK TO TOP
  =============================== */
  const backTop = document.createElement("button");
  backTop.type = "button";
  backTop.className = "back-to-top";
  backTop.setAttribute("aria-label", "Kembali ke atas");
  backTop.innerHTML = "&uarr;";
  document.body.appendChild(backTop);

  backTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  /* ===============================
     SATU LISTENER SCROLL UNTUK SEMUA
  =============================== */
  function handleScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    handleNavbarScroll();
    highlightNav();
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    backTop.classList.toggle("visible", y > 300);
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll(); // set keadaan awal saat halaman selesai dimuat

  /* ===============================
     SMOOTH SCROLL (memperhitungkan tinggi navbar)
  =============================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", e => {
      const href = anchor.getAttribute("href");
      // Hanya tangani tautan anchor di halaman ini. Tautan yang href-nya
      // diganti saat runtime (mis. WhatsApp) tidak boleh dianggap selector.
      if (!href || href.charAt(0) !== "#" || href.length < 2) return;
      let target = null;
      try { target = document.querySelector(href); } catch (_) { return; }
      if (!target) return;

      e.preventDefault();
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const offset = 76;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top: top > 0 ? top : 0, behavior: reduceMotion ? "auto" : "smooth" });
      if (window.history.replaceState) window.history.replaceState(null, "", href);
    });
  });

  /* ===============================
     INTERSECTION ANIMATION
  =============================== */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate-in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll("main section").forEach(el => observer.observe(el));

  /* ===============================
     GALERI INSPIRASI (pencarian, filter, favorit, lightbox)
  =============================== */
  initGallery();
});

/* =========================================================
   GALERI INSPIRASI: PENCARIAN + FILTER + FAVORIT + LIGHTBOX
   ---------------------------------------------------------
   Metadata tiap foto (kategori, judul, deskripsi, kata kunci,
   label tema) dibaca dari markup di index.html agar mudah diedit.
   ========================================================= */
function initGallery() {
  const grid = document.getElementById("gallery-grid");
  if (!grid) return;

  const items = Array.from(grid.querySelectorAll(".gallery-item"));
  const categoryBtns = Array.from(document.querySelectorAll(".gallery-filters .filter-btn"));
  const searchInput = document.getElementById("gallery-search");
  const searchClear = document.getElementById("gallery-search-clear");
  const favToggle = document.getElementById("fav-toggle");
  const favCount = document.getElementById("fav-count");
  const emptyMsg = document.getElementById("gallery-empty");
  const emptyTitle = document.getElementById("gallery-empty-title");
  const emptyText = document.getElementById("gallery-empty-text");
  const emptyReset = document.getElementById("gallery-empty-reset");
  const resultInfo = document.getElementById("gallery-result");

  let activeCategory = "all";
  let favOnly = false;
  let query = "";
  let rawQuery = "";
  let visibleItems = items.slice();

  /* ---------- Indeks pencarian ---------- */
  const norm = s => String(s == null ? "" : s)
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  function indexOfItem(item) {
    if (item.dataset.searchIndex) return item.dataset.searchIndex;
    const img = item.querySelector("img");
    const parts = [
      item.dataset.title || "",
      item.dataset.desc || "",
      item.dataset.category || "",
      item.dataset.keywords || "",
      (item.querySelector(".cat-tag") || {}).textContent || "",
      Array.from(item.querySelectorAll(".theme-tag")).map(t => t.textContent).join(" "),
      img ? img.alt : ""
    ];
    const idx = norm(parts.join(" | "));
    item.dataset.searchIndex = idx;
    return idx;
  }

  function matchesQuery(item) {
    if (!query) return true;
    const hay = indexOfItem(item);
    return query.split(" ").every(term => hay.indexOf(term) !== -1);
  }

  /* ---------- Favorit: localStorage dengan fallback aman ---------- */
  const FAV_KEY = "jono-balon:favorit:v1";
  const memoryFavs = new Set();
  let storageAvailable = true;
  try {
    const probe = "__jono_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
  } catch (err) {
    storageAvailable = false; // mode privat / penyimpanan diblokir browser
  }

  function readFavorites() {
    if (!storageAvailable) return new Set(memoryFavs);
    try {
      const parsed = JSON.parse(window.localStorage.getItem(FAV_KEY) || "[]");
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      storageAvailable = false; // data rusak → pakai penyimpanan sementara
      return new Set(memoryFavs);
    }
  }

  function saveFavorites(set) {
    memoryFavs.clear();
    set.forEach(id => memoryFavs.add(id));
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(set)));
    } catch (err) {
      storageAvailable = false; // penyimpanan penuh / tidak tersedia
    }
  }

  const favorites = readFavorites();

  const itemId = item => {
    const img = item.querySelector("img");
    return img ? img.getAttribute("src") : (item.dataset.title || "");
  };
  const isFavorite = item => favorites.has(itemId(item));

  function updateFavCount() {
    if (!favCount) return;
    favCount.textContent = String(favorites.size);
    favCount.hidden = favorites.size === 0;
  }

  function syncFavButton(item) {
    const btn = item.querySelector(".fav-btn");
    if (!btn) return;
    const on = isFavorite(item);
    btn.classList.toggle("is-fav", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Hapus dari favorit" : "Simpan ke favorit");
    item.dataset.fav = on ? "1" : "0";
  }

  function buildFavButton(item) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "fav-btn";
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML =
      '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M12 20s-7-4.6-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.8c0 5-7 9.6-7 9.6Z"/></svg>';
    btn.addEventListener("click", e => {
      e.stopPropagation(); // jangan sampai memicu lightbox
      const id = itemId(item);
      if (favorites.has(id)) favorites.delete(id);
      else favorites.add(id);
      saveFavorites(favorites);
      syncFavButton(item);
      updateFavCount();
      if (favOnly) update();
    });
    // Tombol adalah elemen interaktif sendiri; jangan biarkan Enter/Spasi
    // naik ke kartu dan ikut membuka lightbox.
    btn.addEventListener("keydown", e => e.stopPropagation());
    return btn;
  }

  items.forEach(item => {
    const host = item.querySelector(".gallery-thumb") || item;
    host.appendChild(buildFavButton(item));
  });

  /* ---------- Terapkan kategori + pencarian + favorit ---------- */
  function update(animate = true) {
    visibleItems = [];
    items.forEach(item => {
      const okCategory = activeCategory === "all" || item.dataset.category === activeCategory;
      const okQuery = matchesQuery(item);
      const okFav = !favOnly || isFavorite(item);
      const show = okCategory && okQuery && okFav;

      item.classList.remove("show-anim");
      item.hidden = !show;

      if (show) {
        visibleItems.push(item);
        if (animate) {
          void item.offsetWidth; // restart animasi muncul
          item.style.animationDelay = Math.min(visibleItems.length - 1, 7) * 45 + "ms";
          item.classList.add("show-anim");
        } else {
          item.style.animationDelay = "";
        }
      } else {
        item.style.animationDelay = "";
      }
    });

    renderResult();
    renderEmpty();
  }

  function renderResult() {
    if (!resultInfo) return;
    const filtering = Boolean(query) || favOnly || activeCategory !== "all";
    if (!filtering) {
      resultInfo.textContent = "";
      return;
    }
    const n = visibleItems.length;
    const total = items.length;
    resultInfo.textContent = n > 0
      ? "Menampilkan " + n + " dari " + total + " dekorasi"
      : "Tidak ada dekorasi yang cocok dari " + total + " dekorasi";
  }

  function activeCategoryLabel() {
    const btn = categoryBtns.find(b => b.dataset.filter === activeCategory);
    return btn ? btn.textContent.trim() : "";
  }

  function renderEmpty() {
    if (!emptyMsg) return;
    const none = visibleItems.length === 0;
    emptyMsg.hidden = !none;
    if (!none) return;

    let title = "Belum ada dekorasi yang cocok";
    let text = "Coba ubah kata kunci atau pilih kategori lain.";

    if (favOnly && favorites.size === 0 && !query && activeCategory === "all") {
      title = "Belum ada dekorasi favorit";
      text = "Tekan ikon hati pada foto untuk menyimpannya sebagai inspirasi Anda.";
    } else if (favOnly) {
      title = "Belum ada favorit yang cocok";
      text = query
        ? "Tidak ada favorit yang cocok dengan \u201c" + rawQuery + "\u201d."
        : "Belum ada favorit pada kategori " + activeCategoryLabel() + ".";
    } else if (query) {
      title = "Dekorasi tidak ditemukan";
      text = "Tidak ada hasil untuk \u201c" + rawQuery + "\u201d. Coba kata kunci lain, misalnya nama tema dekorasi.";
    } else {
      title = "Foto belum tersedia";
      text = "Foto untuk kategori " + activeCategoryLabel() + " belum tersedia.";
    }

    if (emptyTitle) emptyTitle.textContent = title;
    if (emptyText) emptyText.textContent = text;
  }

  function resetFilters() {
    activeCategory = "all";
    favOnly = false;
    query = "";
    rawQuery = "";
    if (searchInput) searchInput.value = "";
    if (searchClear) searchClear.hidden = true;
    categoryBtns.forEach(b => {
      const on = b.dataset.filter === "all";
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    favToggle?.classList.remove("active");
    favToggle?.setAttribute("aria-pressed", "false");
    update();
  }

  categoryBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.filter || "all";
      categoryBtns.forEach(b => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      update();
    });
  });

  if (searchInput) {
    const onSearch = () => {
      rawQuery = searchInput.value.trim();
      query = norm(rawQuery);
      if (searchClear) searchClear.hidden = !rawQuery;
      update();
    };
    searchInput.addEventListener("input", onSearch);
    searchInput.addEventListener("search", onSearch); // tombol "x" bawaan input search
  }

  searchClear?.addEventListener("click", () => {
    if (!searchInput) return;
    searchInput.value = "";
    rawQuery = "";
    query = "";
    searchClear.hidden = true;
    update();
    searchInput.focus();
  });

  favToggle?.addEventListener("click", () => {
    favOnly = !favOnly;
    favToggle.classList.toggle("active", favOnly);
    favToggle.setAttribute("aria-pressed", favOnly ? "true" : "false");
    update();
  });

  emptyReset?.addEventListener("click", resetFilters);

  /* ---------- Lightbox ---------- */
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Pratinjau foto galeri");
  lb.innerHTML = `
    <button class="lb-btn lb-close" aria-label="Tutup">&times;</button>
    <button class="lb-btn lb-prev" aria-label="Foto sebelumnya">&#10094;</button>
    <button class="lb-btn lb-next" aria-label="Foto berikutnya">&#10095;</button>
    <figure class="lb-figure">
      <img class="lb-img" alt="">
      <figcaption class="lb-caption"><strong></strong><span></span><em></em></figcaption>
    </figure>`;
  document.body.appendChild(lb);

  const lbImg = lb.querySelector(".lb-img");
  const lbTitle = lb.querySelector(".lb-caption strong");
  const lbDesc = lb.querySelector(".lb-caption span");
  const lbCount = lb.querySelector(".lb-caption em");
  const lbPrev = lb.querySelector(".lb-prev");
  const lbNext = lb.querySelector(".lb-next");
  let current = 0;
  let lastFocus = null;

  function show(index) {
    if (!visibleItems.length) return;
    current = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[current];
    const img = item.querySelector("img");
    lbImg.classList.remove("lb-in");
    void lbImg.offsetWidth;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbImg.classList.add("lb-in");
    lbTitle.textContent = item.dataset.title || img.alt;
    lbDesc.textContent = item.dataset.desc || "";
    lbCount.textContent = `${current + 1} / ${visibleItems.length}`;
    const single = visibleItems.length < 2;
    lbPrev.hidden = single;
    lbNext.hidden = single;
    // preload tetangga agar navigasi terasa instan
    [current - 1, current + 1].forEach(i => {
      const n = visibleItems[(i + visibleItems.length) % visibleItems.length];
      if (n) new Image().src = n.querySelector("img").src;
    });
  }

  function open(index, triggerEl) {
    lastFocus = triggerEl || document.activeElement;
    show(index);
    lb.classList.add("show");
    document.body.classList.add("no-scroll");
    lb.querySelector(".lb-close").focus();
  }

  function close() {
    lb.classList.remove("show");
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }

  items.forEach(item => {
    const trigger = () => open(visibleItems.indexOf(item), item);
    item.addEventListener("click", e => {
      if (e.target.closest(".fav-btn")) return; // klik hati tidak membuka lightbox
      trigger();
    });
    item.addEventListener("keydown", e => {
      if (e.target !== item) return; // abaikan event dari tombol favorit
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); trigger(); }
    });
  });

  lb.querySelector(".lb-close").addEventListener("click", close);
  lbPrev.addEventListener("click", e => { e.stopPropagation(); show(current - 1); });
  lbNext.addEventListener("click", e => { e.stopPropagation(); show(current + 1); });
  lb.addEventListener("click", e => {
    if (e.target === lb || e.target.classList.contains("lb-figure")) close();
  });

  /* Fokus terjebak di dalam lightbox saat terbuka */
  lb.addEventListener("keydown", e => {
    if (e.key !== "Tab") return;
    const focusables = lb.querySelectorAll("button:not([hidden])");
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("show")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
  });

  // Geser jari di HP
  let touchX = null;
  lb.addEventListener("touchstart", e => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Keadaan awal (tanpa animasi) ---------- */
  items.forEach(syncFavButton);
  updateFavCount();
  update(false);
}
