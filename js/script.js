// script.js - Final stabilized version for Jono Balon

document.addEventListener("DOMContentLoaded", () => {

  /* ===============================
     NAVBAR + MOBILE MENU
  =============================== */
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  navToggle?.addEventListener("click", () => {
    navMenu.classList.toggle("open");
    navToggle.setAttribute(
      "aria-expanded",
      navMenu.classList.contains("open")
    );
  });

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

 function handleNavbarScroll() {
  navbar.classList.toggle("scrolled", window.scrollY > 60);
}

  window.addEventListener("scroll", handleNavbarScroll);
  handleNavbarScroll();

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
          a.classList.toggle(
            "active",
            a.getAttribute("href") === `#${id}`
          );
        });
      }
    });
  }

  window.addEventListener("scroll", highlightNav);

  /* ===============================
     SMOOTH SCROLL
  =============================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", e => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  /* ===============================
     DARK MODE
  =============================== */
  const themeToggle = document.getElementById("theme-toggle");
  const body = document.body;

  if (themeToggle) {
    const savedTheme = localStorage.getItem("theme") || "light";
    body.classList.toggle("dark-mode", savedTheme === "dark");
    themeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";

    themeToggle.addEventListener("click", () => {
      body.classList.toggle("dark-mode");
      const mode = body.classList.contains("dark-mode") ? "dark" : "light";
      localStorage.setItem("theme", mode);
      themeToggle.textContent = mode === "dark" ? "☀️" : "🌙";
    });
  }

  /* ===============================
     SCROLL PROGRESS BAR
  =============================== */
  const progress = document.createElement("div");
  progress.id = "scroll-progress";
  document.body.appendChild(progress);

  window.addEventListener("scroll", () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (window.scrollY / h) * 100 + "%";
  });

  /* ===============================
     INTERSECTION ANIMATION
  =============================== */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate-in");
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll("section, .card").forEach(el => observer.observe(el));

  /* ===============================
     BACK TO TOP
  =============================== */
  const backTop = document.createElement("button");
  backTop.className = "back-to-top";
  backTop.innerHTML = "↑";
  document.body.appendChild(backTop);

  backTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
  );

  window.addEventListener("scroll", () =>
    backTop.classList.toggle("visible", window.scrollY > 300)
  );

  /* ===============================
     HERO TYPING EFFECT
  =============================== */
  const heroTitle = document.querySelector(".hero h1");
  if (heroTitle) {
    const text = heroTitle.textContent;
    heroTitle.textContent = "";
    let i = 0;

    setTimeout(function type() {
      if (i < text.length) {
        heroTitle.textContent += text[i++];
        setTimeout(type, 80);
      }
    }, 600);
  }

  /* ===============================
     PARALLAX HERO
  =============================== */
  const hero = document.querySelector(".hero");
  window.addEventListener("scroll", () => {
    if (hero) {
      hero.style.backgroundPositionY = -(window.scrollY * 0.4) + "px";
    }
  });

  /* ===============================
     BALLOON FLOAT EFFECT
  =============================== */
  const bg = document.querySelector(".balloon-bg");

  if (bg) {
    setInterval(() => {
      const balloon = document.createElement("div");
      balloon.className = "balloon";
      balloon.style.left = Math.random() * 90 + "vw";

      const size = 40 + Math.random() * 60;
      balloon.style.width = size + "px";
      balloon.style.height = size * 1.25 + "px";
      balloon.style.animationDuration = 5 + Math.random() * 4 + "s";

      const colors = ["#ff9ec4", "#8edbff", "#ffe8a3", "#ff6b9d"];
      balloon.style.background = `radial-gradient(circle at 50% 30%, #fff, ${colors[Math.floor(Math.random() * colors.length)]})`;

      bg.appendChild(balloon);
      setTimeout(() => balloon.remove(), 9000);
    }, 2000);
  }

});

/* =========================
   WHATSAPP ORDER FORM
========================= */
document.getElementById("wa-order-form")?.addEventListener("submit", function(e) {
  e.preventDefault();

  const nama = document.getElementById("nama").value;
  const telp = document.getElementById("telepon").value;
  const acara = document.getElementById("acara").value;
  const tanggal = document.getElementById("tanggal").value;
  const alamat = document.getElementById("alamat").value;
  const catatan = document.getElementById("catatan").value;

  const nomorWA = "628123456789"; // GANTI DENGAN NOMOR ANDA

  const pesan =
`Halo Jono Balon 👋
Saya ingin melakukan pemesanan dekorasi balon.

📌 Nama: ${nama}
📞 WhatsApp: ${telp}
🎉 Acara: ${acara}
📅 Tanggal: ${tanggal}
📍 Alamat: ${alamat}
📝 Catatan: ${catatan}

Mohon info paket & ketersediaannya. Terima kasih 🙏`;

  const url = `https://wa.me/${nomorWA}?text=${encodeURIComponent(pesan)}`;
  window.open(url, "_blank");
});

/* =========================
   GALERI LIGHTBOX
========================= */
const galleryImages = document.querySelectorAll(".gallery-grid img");

if (galleryImages.length) {
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  const lightboxImg = document.createElement("img");
  lightbox.appendChild(lightboxImg);
  document.body.appendChild(lightbox);

  galleryImages.forEach(img => {
    img.addEventListener("click", () => {
      lightboxImg.src = img.src;
      lightbox.classList.add("show");
    });
  });

  lightbox.addEventListener("click", () => {
    lightbox.classList.remove("show");
  });
}

  /* ===============================
     FLOATING WHATSAPP VISIBILITY
  =============================== */
  const waFloat = document.querySelector(".wa-float");

  if (waFloat) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 200) {
        waFloat.style.opacity = "1";
        waFloat.style.pointerEvents = "auto";
      } else {
        waFloat.style.opacity = "0";
        waFloat.style.pointerEvents = "none";
      }
    });
  }
