/**
 * Rencang RentCAR — Shared UI Utilities, Navbar, Role Guard & Modals
 */
(function (window) {
  "use strict";

  function getBasePrefix() {
    const p = window.location.pathname.replace(/\\/g, "/");
    if (p.includes("/dashboard/") || p.includes("/admin/login/")) {
      return p.includes("/admin/login/") ? "../../" : "../";
    }
    if (p.includes("/admin/") || p.includes("/login/") || p.includes("/register/")) {
      return "../";
    }
    return "./";
  }

  function formatRupiah(amount) {
    const n = Math.round(Number(amount) || 0);
    return "Rp" + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function categoryBadgeClass(cat) {
    const map = {
      MPV: "badge-mpv",
      City: "badge-city",
      SUV: "badge-suv",
      Mewah: "badge-mewah",
      EV: "badge-ev"
    };
    return map[cat] || "badge-info";
  }

  function statusBadgeClass(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("tersedia") || s.includes("lunas") || s.includes("terkonfirmasi") || s.includes("selesai")) {
      return "badge-tersedia";
    }
    if (s.includes("disewa")) return "badge-disewa";
    if (s.includes("tolak") || s.includes("batal")) return "badge-ditolak";
    return "badge-menunggu";
  }

  function showToast(message, type = "info") {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const item = document.createElement("div");
    item.className = `toast-item ${type}`;
    item.textContent = message;
    container.appendChild(item);
    setTimeout(() => {
      item.remove();
    }, 3600);
  }

  function renderNavbar(activePage = "") {
    const navEl = document.getElementById("site-navbar");
    if (!navEl) return;
    const base = getBasePrefix();
    const user = window.RencangStore.getCurrentUser();

    let authHtml = "";
    if (!user) {
      authHtml = `
        <a href="${base}login.html" class="btn btn-outline">Login</a>
        <a href="${base}register.html" class="btn btn-primary">Registrasi</a>
      `;
    } else if (user.role === "Pelanggan") {
      authHtml = `
        <a href="${base}dashboard/customer.html" class="btn btn-soft">Dashboard Saya</a>
        <span class="user-pill">👤 ${escapeHtml(user.nama)}</span>
        <button type="button" class="btn btn-danger-soft btn-sm" id="nav-logout-btn">Logout</button>
      `;
    } else {
      const dashHref = user.role === "Admin" ? `${base}dashboard/admin.html` : `${base}dashboard/staff.html`;
      authHtml = `
        <a href="${dashHref}" class="btn btn-soft">Dashboard ${escapeHtml(user.role)}</a>
        <button type="button" class="btn btn-danger-soft btn-sm" id="nav-logout-btn">Logout</button>
      `;
    }

    navEl.innerHTML = `
      <div class="navbar-inner">
        <a href="${base}index.html" class="brand-lockup">
          <img src="${base}assets/logo.svg" alt="Logo Rencang RentCAR" width="36" height="36" />
          <span>Rencang RentCAR</span>
        </a>
        <button type="button" class="nav-toggle" id="nav-mobile-toggle" aria-label="Buka Menu">☰</button>
        <ul class="nav-links">
          <li><a href="${base}index.html" class="${activePage === "home" ? "active" : ""}">Beranda</a></li>
          <li><a href="${base}catalog.html" class="${activePage === "catalog" ? "active" : ""}">Pilih Armada</a></li>
          <li><a href="${base}index.html#tentang-kami" class="${activePage === "about" ? "active" : ""}">Tentang Kami</a></li>
        </ul>
        <div class="nav-actions">
          ${authHtml}
        </div>
      </div>
    `;

    const toggleBtn = document.getElementById("nav-mobile-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        navEl.classList.toggle("menu-open");
      });
    }

    const logoutBtn = document.getElementById("nav-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        window.RencangStore.logout();
        window.location.href = `${base}index.html`;
      });
    }
  }

  function renderFooter() {
    const footEl = document.getElementById("site-footer");
    if (!footEl) return;
    const base = getBasePrefix();
    footEl.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-col">
            <a href="${base}index.html" class="brand-lockup dark" style="margin-bottom:12px;">
              <img src="${base}assets/logo.svg" alt="Logo Rencang RentCAR" width="36" height="36" />
              <span>Rencang RentCAR</span>
            </a>
            <p style="font-size:13px; line-height:1.7;">
              Pusat Layanan Penyewaan Mobil Bulanan Lepas Kunci &amp; Dengan Sopir.<br/>
              Jl. Kusuma Bangsa No. 45, Kota Pekalongan, Jawa Tengah 51114<br/>
              Telepon / WhatsApp: (0285) 421-889 &bull; info@rencangrentcar.id
            </p>
          </div>
          <div class="footer-col">
            <h4>Navigasi Pelanggan</h4>
            <ul>
              <li><a href="${base}index.html">Beranda</a></li>
              <li><a href="${base}catalog.html">Pilih Armada (32 Unit)</a></li>
              <li><a href="${base}index.html#tentang-kami">Tentang Kami</a></li>
              <li><a href="${base}login.html">Login Pelanggan (/login)</a></li>
              <li><a href="${base}register.html">Registrasi Pelanggan</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Akses Internal Pengelola</h4>
            <ul>
              <li><a href="${base}admin/login.html">Portal Staf &amp; Pengelola (/admin/login)</a></li>
              <li><span>Jam Operasional Kantor: 08.00 – 20.00 WIB</span></li>
              <li><span>Layanan Bantuan Armada 24 Jam</span></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; 2026 Rencang RentCAR Pekalongan &bull; Sistem Informasi Penyewaan Mobil Berbasis Web</span>
          <span>Kelompok 7 ADPL: Maulana Yusuf &bull; Keane Dylan Fashshal Khair &bull; Guntur Budi Pratama</span>
        </div>
      </div>
    `;
  }

  function renderVehicleCardHTML(car, driverFee, basePrefix = "") {
    const base = basePrefix || getBasePrefix();
    const hasMT = Boolean(car.prices.MT);
    const hasAT = Boolean(car.prices.AT);
    let priceText = "";
    let serviceText = "";

    if (hasMT && hasAT) {
      priceText = `MT: ${formatRupiah(car.prices.MT)}/bln | AT: ${formatRupiah(car.prices.AT)}/bln`;
      serviceText = `Lepas Kunci • +Sopir ${formatRupiah(driverFee)}/bln`;
    } else {
      const tr = hasAT ? "AT" : "MT";
      const basePrice = car.prices[tr];
      priceText = `${tr}: ${formatRupiah(basePrice)}/bulan`;
      serviceText = `Lepas Kunci • Dengan Sopir ${formatRupiah(basePrice + driverFee)}/bln`;
    }

    const photoSrc = car.photo.startsWith("data:") || car.photo.startsWith("http")
      ? car.photo
      : `${base}${car.photo}`;

    return `
      <article class="vehicle-card" data-car-id="${car.id_mobil}">
        <div class="vehicle-photo-wrap">
          <img src="${photoSrc}" alt="${escapeHtml(car.nama_mobil)}" loading="lazy" />
          <span class="badge ${statusBadgeClass(car.status)} vehicle-status-float">${escapeHtml(car.status)}</span>
        </div>
        <div class="vehicle-top-meta">
          <span class="badge ${categoryBadgeClass(car.jenis)}">${escapeHtml(car.jenis)}</span>
          <span class="min-term-label">Min. sewa 1 bulan</span>
        </div>
        <h3 class="vehicle-title">${escapeHtml(car.nama_mobil)}</h3>
        <p class="vehicle-specs">${car.seats} Kursi &bull; ${escapeHtml(car.fuel)} &bull; Transmisi ${Object.keys(car.prices).join(" & ")}</p>
        <div class="vehicle-price-box">
          <p class="vehicle-price-main">${priceText}</p>
          <p class="vehicle-service-note">${serviceText}</p>
        </div>
        <div class="vehicle-actions">
          <a href="${base}detail.html?id=${car.id_mobil}" class="btn btn-outline btn-sm">Lihat Detail</a>
          <a href="${base}booking.html?id=${car.id_mobil}" class="btn btn-secondary btn-sm">Pesan Sekarang</a>
        </div>
      </article>
    `;
  }

  function requireRole(allowedRoles) {
    const base = getBasePrefix();
    const user = window.RencangStore.getCurrentUser();
    if (!user) {
      const wantsStaff = allowedRoles.includes("Admin") || allowedRoles.includes("Petugas/Pemilik");
      window.location.href = wantsStaff ? `${base}admin/login.html?denied=auth` : `${base}login.html?denied=auth`;
      return null;
    }
    if (!allowedRoles.includes(user.role)) {
      if (user.role === "Pelanggan") {
        window.location.href = `${base}dashboard/customer.html?denied=rbac`;
      } else if (user.role === "Admin") {
        window.location.href = `${base}dashboard/admin.html?denied=rbac`;
      } else {
        window.location.href = `${base}dashboard/staff.html?denied=rbac`;
      }
      return null;
    }
    return user;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.RencangUI = {
    getBasePrefix,
    formatRupiah,
    categoryBadgeClass,
    statusBadgeClass,
    showToast,
    renderNavbar,
    renderFooter,
    renderVehicleCardHTML,
    requireRole,
    escapeHtml
  };
})(window);
