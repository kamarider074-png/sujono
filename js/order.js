/* =====================================================
   PEMESANAN DEKORASI VIA WHATSAPP — Jono Balon
   Nomor tujuan diambil dari js/config.js (JONO_CONFIG.waNumber)
   ===================================================== */

/* ---------- Fungsi murni (mudah diuji) ---------- */

/** Ubah 08xx / +62xx / 62xx / 8xx menjadi format 62xxxxxxxx. Kembalikan null jika tidak valid. */
function normalizePhone(raw) {
  let d = String(raw || "").replace(/[\s\-().]/g, "");
  if (!/^\+?\d+$/.test(d)) return null;
  d = d.replace(/^\+/, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  if (!/^62\d{8,12}$/.test(d)) return null; // 62 + 8–12 digit
  if (d[2] !== "8") return null;            // nomor seluler Indonesia diawali 8
  return d;
}

function formatDateID(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
  });
}

function formatBudget(raw) {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  return "Rp " + Number(digits).toLocaleString("id-ID");
}

function todayISO() {
  const t = new Date();
  const p = n => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
}

/** Validasi. Mengembalikan objek { field: "pesan kesalahan" } (kosong jika valid). */
function validateOrder(v, today = todayISO()) {
  const e = {};
  const name = (v.nama || "").trim();
  if (!name) e.nama = "Nama belum diisi. Mohon tulis nama Anda.";
  else if (name.length < 2) e.nama = "Nama terlalu pendek. Mohon tulis nama lengkap.";

  if (!(v.telepon || "").trim()) e.telepon = "Nomor WhatsApp belum diisi.";
  else if (!normalizePhone(v.telepon)) e.telepon = "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.";

  if (!v.acara) e.acara = "Pilih jenis acara terlebih dahulu.";
  if (!v.paket) e.paket = "Pilih paket dekorasi, atau pilih \"Belum menentukan\".";

  if (!v.tanggal) e.tanggal = "Tanggal acara belum diisi.";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(v.tanggal) || isNaN(Date.parse(v.tanggal))) e.tanggal = "Format tanggal tidak valid.";
  else if (v.tanggal < today) e.tanggal = "Tanggal acara sudah lewat. Pilih tanggal hari ini atau setelahnya.";

  const loc = (v.lokasi || "").trim();
  if (!loc) e.lokasi = "Lokasi acara belum diisi.";
  else if (loc.length < 5) e.lokasi = "Lokasi terlalu singkat. Tulis nama tempat atau alamat yang lebih jelas.";

  if (!(v.tema || "").trim()) e.tema = "Tema atau warna belum diisi. Jika belum tahu, tulis \"Belum tahu\".";

  const b = (v.anggaran || "").trim();
  if (b && !/\d/.test(b)) e.anggaran = "Anggaran harus berupa angka, mis. 500000. Kosongkan jika belum ada.";
  return e;
}

/** Susun pesan WhatsApp. Rapi, memakai penanda *tebal* bawaan WhatsApp. */
function buildOrderMessage(v) {
  const phone = normalizePhone(v.telepon);
  const lines = [
    "Halo Jono Balon, saya ingin memesan dekorasi balon.",
    "",
    "*DETAIL PERMINTAAN*",
    `Nama: ${v.nama.trim()}`,
    `No. WhatsApp: ${phone ? "+" + phone : v.telepon.trim()}`,
    `Jenis Acara: ${v.acara}`,
    `Paket: ${v.paket}`,
    `Tanggal Acara: ${formatDateID(v.tanggal)}`,
    `Lokasi: ${v.lokasi.trim()}`,
    `Tema/Warna: ${v.tema.trim()}`
  ];
  const budget = formatBudget(v.anggaran);
  if (budget) lines.push(`Perkiraan Anggaran: ${budget}`);
  const note = (v.catatan || "").trim();
  if (note) lines.push(`Catatan: ${note}`);
  lines.push("", "Mohon info ketersediaan jadwal dan perkiraan harganya. Terima kasih.");
  return lines.join("\n");
}

function buildWaUrl(number, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Buka WhatsApp di tab baru. Mengembalikan true jika jendela berhasil dibuat,
 * false jika diblokir browser / gagal. Fungsi ini TIDAK pernah mengirim pesan:
 * pengiriman tetap dilakukan oleh pengguna di dalam WhatsApp.
 * Parameter `browser` bisa diisi tiruan saat pengujian.
 */
function openWhatsApp(url, browser = (typeof window !== "undefined" ? window : null)) {
  if (!browser || typeof browser.open !== "function") return false;
  let win = null;
  try {
    win = browser.open(url, "_blank");
  } catch (_) {
    return false;
  }
  if (!win) return false;
  // Putuskan referensi ke halaman ini (padanan rel="noopener").
  try { win.opener = null; } catch (_) {}
  return true;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { normalizePhone, validateOrder, buildOrderMessage, buildWaUrl, formatBudget, formatDateID, openWhatsApp };
}

/* ---------- Antarmuka formulir ---------- */
(function initOrderForm() {
  if (typeof document === "undefined") return;
  const form = document.getElementById("order-form");
  if (!form) return;

  const fields = ["nama", "telepon", "acara", "paket", "tanggal", "lokasi", "tema", "anggaran", "catatan"];
  const el = id => document.getElementById("order-" + id);
  const status = document.getElementById("order-status");
  const dateInput = el("tanggal");
  if (dateInput) dateInput.min = todayISO();

  function values() {
    const v = {};
    fields.forEach(f => { v[f] = el(f).value; });
    return v;
  }

  function showErrors(errors) {
    fields.forEach(f => {
      const input = el(f);
      const msg = document.getElementById("order-" + f + "-error");
      if (!msg) return;
      const text = errors[f] || "";
      msg.textContent = text;
      input.classList.toggle("has-error", !!text);
      input.setAttribute("aria-invalid", text ? "true" : "false");
    });
  }

  const attr = s => String(s).replace(/"/g, "&quot;");

  /** Pesan sudah disiapkan & WhatsApp terbuka. Jangan pernah menyatakan pesan terkirim. */
  function showPending(url) {
    if (!status) return;
    status.className = "order-status pending";
    status.innerHTML =
      "<strong>Jendela WhatsApp sudah dibuka.</strong> Tekan <em>Kirim</em> di WhatsApp untuk mengirim pesan Anda. " +
      "Pesanan <u>belum</u> menjadi booking terkonfirmasi sampai kami membalas dan menyepakati detailnya." +
      `<br>Jika WhatsApp tidak terbuka, <a href="${attr(url)}" target="_blank" rel="noopener">buka lewat tautan ini</a>.`;
  }

  /** WhatsApp gagal dibuka (mis. diblokir browser). Beri tautan yang bisa diklik. */
  function showOpenFailed(url) {
    if (!status) return;
    status.className = "order-status error";
    status.innerHTML =
      "<strong>Jendela WhatsApp tidak berhasil dibuka.</strong> " +
      "Kemungkinan diblokir oleh browser atau pengaturan perangkat Anda. " +
      "Isian Anda tidak hilang — tekan tombol berikut untuk membuka WhatsApp dan mengirim pesannya." +
      `<br><a class="status-cta" href="${attr(url)}" target="_blank" rel="noopener">Buka WhatsApp</a>`;
  }

  // Hapus pesan salah saat pengguna memperbaiki isian
  fields.forEach(f => {
    el(f).addEventListener("input", () => {
      const msg = document.getElementById("order-" + f + "-error");
      if (msg && msg.textContent) {
        const errs = validateOrder(values());
        msg.textContent = errs[f] || "";
        el(f).classList.toggle("has-error", !!errs[f]);
        el(f).setAttribute("aria-invalid", errs[f] ? "true" : "false");
      }
    });
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!status) return;
    const v = values();
    const errors = validateOrder(v);
    showErrors(errors);
    status.className = "order-status";
    status.innerHTML = "";

    const keys = Object.keys(errors);
    if (keys.length) {
      status.classList.add("error");
      status.textContent = `Mohon lengkapi ${keys.length} isian yang masih salah atau kosong (ditandai merah).`;
      el(keys[0]).focus();
      return;
    }

    const number = (window.JONO_CONFIG || {}).waNumber;
    if (typeof number !== "string" || !/^\d{10,15}$/.test(number)) {
      status.classList.add("error");
      status.textContent = "Nomor WhatsApp usaha belum diatur dengan benar. Hubungi admin website.";
      return;
    }

    const url = buildWaUrl(number, buildOrderMessage(v));
    if (openWhatsApp(url)) showPending(url);
    else showOpenFailed(url);
  });

  form.addEventListener("reset", () => {
    setTimeout(() => { showErrors({}); if (status) { status.className = "order-status"; status.innerHTML = ""; } }, 0);
  });

  /* Pilih paket dari katalog → isi otomatis, bersihkan error, beri umpan balik */
  window.selectOrderPackage = function (name) {
    const sel = el("paket");
    if (!sel || !name) return;
    if (!Array.from(sel.options).some(o => o.value === name)) {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      sel.appendChild(opt);
    }
    sel.value = name;
    sel.classList.remove("has-error");
    sel.setAttribute("aria-invalid", "false");
    const msg = document.getElementById("order-paket-error");
    if (msg) msg.textContent = "";
    sel.classList.add("flash");
    setTimeout(() => sel.classList.remove("flash"), 1600);
    // Beri umpan balik langsung atas tindakan pengguna (menggantikan ringkasan error yang sudah basi).
    if (status) {
      status.className = "order-status";
      status.textContent = name + " terpilih. Lengkapi data lain, lalu tekan Kirim via WhatsApp.";
    }
  };
})();
