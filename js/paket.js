/* =====================================================
   PAKET DEKORASI — Jono Balon
   -----------------------------------------------------
   CARA MENGEDIT: ubah data di array PACKAGES di bawah.
   - price      : isi teks harga, mis. "Mulai Rp 500.000".
                  Biarkan null jika belum ada → tampil "Konsultasikan harga".
                  JANGAN mengisi harga karangan.
   - featured   : true untuk menandai paket unggulan (badge + sorotan).
                  Labelnya "Pilihan Unggulan" — penunjukan/kurasi dari
                  Jono Balon, BUKAN klaim "paling banyak dipesan".
                  Saat ini: Paket Premium (hanya satu paket boleh true).
   - features   : daftar fasilitas. Isi sesuai paket sebenarnya.
   - image      : foto dari folder assets/.
   Nomor WhatsApp tetap diambil dari js/config.js (JONO_CONFIG.waNumber).
   ===================================================== */
const PACKAGES = [
  {
    id: "mini",
    name: "Paket Mini",
    tagline: "Dekorasi balon sederhana",
    image: "assets/balloon4.jpg",
    imageAlt: "Contoh dekorasi balon ulang tahun",
    price: null,
    featured: false,
    description: "Pilihan dekorasi balon untuk kebutuhan acara skala kecil. Isi, ukuran, dan jumlah balon disesuaikan dengan kebutuhan Anda melalui konsultasi.",
    longDescription: "Paket Mini cocok untuk Anda yang membutuhkan dekorasi balon sederhana. Foto di samping adalah contoh hasil kerja Jono Balon. Detail isi paket, ukuran, dan harga dibahas langsung via WhatsApp agar sesuai kebutuhan dan anggaran acara Anda.",
    features: [
      "Konsultasi tema & warna via WhatsApp",
      "Dekorasi balon sesuai konsep acara",
      "Pengerjaan tepat waktu"
    ]
  },
  {
    id: "standard",
    name: "Paket Standard",
    tagline: "Dekorasi balon lengkap",
    image: "assets/balloon3.jpg",
    imageAlt: "Contoh dekorasi balon panggung acara sekolah",
    price: null,
    featured: false,
    description: "Pilihan dekorasi balon dengan cakupan lebih luas untuk berbagai acara. Rincian isi paket dikonsultasikan terlebih dahulu.",
    longDescription: "Paket Standard cocok untuk acara yang membutuhkan dekorasi lebih lengkap. Foto di samping adalah contoh hasil kerja Jono Balon. Detail isi paket dan harga dibahas langsung via WhatsApp sesuai tema, warna, dan konsep yang Anda inginkan.",
    features: [
      "Konsultasi tema & warna via WhatsApp",
      "Dekorasi balon custom & tematik",
      "Pengerjaan tepat waktu"
    ]
  },
  {
    id: "premium",
    name: "Paket Premium",
    tagline: "Dekorasi balon istimewa",
    image: "assets/balloon2.jpg",
    imageAlt: "Contoh dekorasi balon arch untuk acara instansi",
    price: null,
    featured: true,
    description: "Pilihan dekorasi balon dengan konsep lebih istimewa untuk acara besar atau formal. Rincian isi paket dikonsultasikan terlebih dahulu.",
    longDescription: "Paket Premium cocok untuk acara besar atau formal yang membutuhkan dekorasi lebih istimewa. Foto di samping adalah contoh hasil kerja Jono Balon. Detail isi paket dan harga dibahas langsung via WhatsApp sesuai kebutuhan acara Anda.",
    features: [
      "Konsultasi tema & warna via WhatsApp",
      "Dekorasi balon custom & tematik",
      "Fokus pada kepuasan pelanggan",
      "Pengerjaan tepat waktu"
    ]
  },
  {
    id: "custom",
    name: "Paket Custom",
    tagline: "Sesuai keinginan Anda",
    image: "assets/balloon1.jpg",
    imageAlt: "Contoh balon gate untuk grand opening",
    price: null,
    featured: false,
    description: "Warna dan konsep balon sesuai keinginan Anda, mulai dari ulang tahun, grand opening, hingga acara lainnya.",
    longDescription: "Paket Custom dirancang bersama Anda: tema, warna, dan konsep dekorasi balon disesuaikan dengan keinginan. Foto di samping adalah contoh hasil kerja Jono Balon. Ceritakan acara Anda via WhatsApp, lalu kami bantu wujudkan dan sampaikan harganya.",
    features: [
      "Konsep, warna, dan tema sesuai permintaan",
      "Konsultasi mudah via WhatsApp",
      "Dekorasi balon custom & tematik",
      "Pengerjaan tepat waktu"
    ]
  }
];

(function initPackages() {
  const grid = document.getElementById("package-grid");
  if (!grid) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const priceLabel = p => p.price ? esc(p.price) : "Konsultasikan harga";
  const priceClass = p => p.price ? "" : " is-consult";
  const list = p => p.features.map(f => `<li>${esc(f)}</li>`).join("");

  /* Label paket unggulan — penunjukan/kurasi Jono Balon,
     bukan klaim "paling populer / paling banyak dipesan". */
  const FEATURED_LABEL = "Pilihan Unggulan";
  const badgeHtml = () =>
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 3.4l2.5 5 5.5.8-4 3.9 1 5.5-5-2.6-5 2.6 1-5.5-4-3.9 5.5-.8 2.5-5Z"/></svg>' +
    FEATURED_LABEL;

  /* ---------- Kartu ---------- */
  grid.innerHTML = PACKAGES.map((p, i) => `
    <article class="package-card${p.featured ? " featured" : ""}">
      ${p.featured ? `<span class="package-badge">${badgeHtml()}</span>` : ""}
      <button type="button" class="package-photo" data-detail="${i}"
              aria-label="Lihat detail ${esc(p.name)}">
        <img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" loading="lazy" decoding="async">
        <span class="package-zoom" aria-hidden="true">
          <svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/><path d="M11 8.5v5M8.5 11h5"/></svg>
        </span>
      </button>
      <div class="package-body">
        <h3>${esc(p.name)}</h3>
        <span class="package-tagline">${esc(p.tagline)}</span>
        <p class="package-desc">${esc(p.description)}</p>
        <div class="package-price${priceClass(p)}">${priceLabel(p)}</div>
        <ul class="package-features">${list(p)}</ul>
        <div class="package-actions">
          <button type="button" class="btn btn-outline" data-detail="${i}">Lihat Detail</button>
          <a class="btn btn-primary" href="#pemesanan" data-order="${i}">Pesan Paket</a>
        </div>
      </div>
    </article>`).join("");

  /* ---------- Modal detail ---------- */
  const modal = document.createElement("div");
  modal.className = "pkg-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "pkg-modal-title");
  modal.innerHTML = `
    <div class="pkg-dialog" tabindex="-1">
      <button type="button" class="pkg-close" aria-label="Tutup detail paket">&times;</button>
      <div class="pkg-modal-photo"><img alt="" decoding="async"></div>
      <div class="pkg-modal-body">
        <span class="package-badge pkg-modal-badge" hidden></span>
        <span class="package-tagline"></span>
        <h3 id="pkg-modal-title"></h3>
        <p class="pkg-modal-desc"></p>
        <div class="package-price"></div>
        <h4>Fasilitas yang termasuk</h4>
        <ul class="package-features"></ul>
        <p class="pkg-note">Rincian isi paket dan harga final disepakati via WhatsApp sebelum pemesanan.</p>
        <div class="package-actions pkg-modal-actions">
          <a class="btn btn-consult pkg-consult" href="https://wa.me/" target="_blank" rel="noopener">
            <img src="assets/whatsapp.png" alt="" width="18" height="18"> Konsultasi via WhatsApp
          </a>
          <a class="btn btn-primary pkg-order" href="#pemesanan">Pesan Paket</a>
        </div>
        <div class="pkg-close-row">
          <button type="button" class="pkg-close-btn">Tutup</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const q = s => modal.querySelector(s);
  const dialog = q(".pkg-dialog");
  let lastFocus = null;

  /** Tautan konsultasi WhatsApp memakai nomor dari js/config.js */
  function consultLink(name) {
    const number = (window.JONO_CONFIG || {}).waNumber || "";
    const text = `Halo Jono Balon, saya ingin konsultasi dekorasi balon untuk ${name}.`;
    return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  }

  function openModal(i) {
    const p = PACKAGES[i];
    if (!p) return;
    lastFocus = document.activeElement;

    const img = q(".pkg-modal-photo img");
    img.src = p.image;
    img.alt = p.imageAlt;

    /* Paket unggulan: tampilkan labelnya juga di modal detail */
    const badge = q(".pkg-modal-badge");
    badge.hidden = !p.featured;
    if (p.featured) {
      badge.innerHTML = badgeHtml();
      badge.setAttribute("aria-label", FEATURED_LABEL);
    }

    q(".package-tagline").textContent = p.tagline;
    q("#pkg-modal-title").textContent = p.name;
    q(".pkg-modal-desc").textContent = p.longDescription || p.description;

    const price = q(".package-price");
    price.textContent = p.price || "Konsultasikan harga";
    price.classList.toggle("is-consult", !p.price);

    q(".package-features").innerHTML = list(p);
    q(".pkg-order").dataset.order = i;
    q(".pkg-consult").href = consultLink(p.name);
    q(".pkg-consult").setAttribute("aria-label",
      `Konsultasi ${p.name} via WhatsApp`);

    q(".pkg-modal-body").scrollTop = 0;
    dialog.scrollTop = 0;

    modal.classList.add("show");
    document.body.classList.add("no-scroll");
    dialog.focus(); // fokus masuk ke dialog, nama paket dibacakan dari aria-labelledby
  }

  function closeModal() {
    modal.classList.remove("show");
    document.body.classList.remove("no-scroll");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  /* Fokus terjebak di dalam modal selama terbuka */
  function modalFocusables() {
    return Array.from(modal.querySelectorAll("button, a[href]"))
      .filter(el => !el.hasAttribute("disabled") && el.getClientRects().length > 0);
  }

  modal.addEventListener("keydown", e => {
    if (e.key !== "Tab") return;
    const els = modalFocusables();
    if (!els.length) return;
    const first = els[0];
    const last = els[els.length - 1];
    const active = document.activeElement;
    const atStart = active === first || active === dialog;
    if (e.shiftKey && (atStart || !modal.contains(active))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (active === last || !modal.contains(active))) { e.preventDefault(); first.focus(); }
  });

  grid.addEventListener("click", e => {
    const btn = e.target.closest("[data-detail]");
    if (btn) openModal(Number(btn.dataset.detail));
    const ord = e.target.closest("[data-order]");
    if (ord) pickPackage(Number(ord.dataset.order));
  });
  q(".pkg-order").addEventListener("click", e => {
    closeModal();
    pickPackage(Number(e.currentTarget.dataset.order));
  });

  // Isi otomatis pilihan paket pada formulir pemesanan
  function pickPackage(i) {
    if (typeof window.selectOrderPackage === "function") window.selectOrderPackage(PACKAGES[i].name);
  }
  q(".pkg-close").addEventListener("click", closeModal);
  q(".pkg-close-btn").addEventListener("click", closeModal);
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal.classList.contains("show")) closeModal();
  });
})();
