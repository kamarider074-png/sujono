/* =====================================================
   KONFIGURASI JONO BALON  — EDIT DI SINI SAJA
   -----------------------------------------------------
   waNumber : nomor WhatsApp usaha, format internasional
              TANPA tanda "+" dan TANPA spasi/strip.
              Contoh: 08xx-xxxx-xxxx  →  "628xxxxxxxxxx"
   Nomor di bawah adalah nomor yang sudah ada di website
   sebelumnya (0823-3227-0466). Ganti jika berbeda.
   ===================================================== */
window.JONO_CONFIG = {
  waNumber: "6282332270466",
  businessName: "Jono Balon"
};

/* Semua tautan wa.me di halaman otomatis memakai nomor di atas. */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => {
    a.href = a.href.replace(/^https:\/\/wa\.me\/\d+/, "https://wa.me/" + window.JONO_CONFIG.waNumber);
  });
});
