(function () {
  "use strict";

  const base = RencangUI.getBasePrefix();
  RencangUI.renderNavbar("");
  RencangUI.renderFooter();

  // Password show/hide toggles across all auth forms
  document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-toggle-pw");
      const inp = document.getElementById(targetId);
      if (!inp) return;
      if (inp.type === "password") {
        inp.type = "text";
        btn.textContent = "🙈 Sembunyikan";
      } else {
        inp.type = "password";
        btn.textContent = "👁 Tampilkan";
      }
    });
  });

  function setAlert(elId, msg, type = "danger") {
    const el = document.getElementById(elId);
    if (!el) return;
    el.style.display = "block";
    el.className = `alert-banner alert-${type}`;
    el.textContent = msg;
  }

  // Show access restriction notice if redirected
  const params = new URLSearchParams(window.location.search);
  if (params.get("denied") === "auth") {
    setAlert("login-alert", "Silakan login terlebih dahulu untuk melanjutkan.", "warning");
    setAlert("staff-login-alert", "Silakan login menggunakan akun staf yang berwenang.", "warning");
  }

  // 1. CUSTOMER LOGIN (/login)
  const custForm = document.getElementById("customer-login-form");
  if (custForm) {
    const demoBtn = document.getElementById("fill-demo-customer");
    if (demoBtn) {
      demoBtn.addEventListener("click", () => {
        document.getElementById("cust-identifier").value = "maulana.yusuf@pelanggan.id";
        document.getElementById("cust-password").value = "Pelanggan123!";
      });
    }

    custForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = document.getElementById("cust-identifier").value.trim();
      const pwVal = document.getElementById("cust-password").value;
      if (!idVal || !pwVal) {
        setAlert("login-alert", "Mohon isi email/username dan password Anda.");
        return;
      }
      const res = RencangStore.login(idVal, pwVal, "customer");
      if (!res.ok) {
        setAlert("login-alert", res.error);
        return;
      }
      const redirect = params.get("redirect");
      window.location.href = redirect ? `${base}${redirect}` : `${base}dashboard/customer.html`;
    });

    // Forgot password modal
    const modal = document.getElementById("forgot-modal");
    const openBtn = document.getElementById("forgot-pw-btn");
    const closeBtn = document.getElementById("close-forgot-modal");
    const forgotForm = document.getElementById("forgot-form");
    if (openBtn && modal) {
      openBtn.addEventListener("click", () => modal.classList.add("open"));
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener("click", () => modal.classList.remove("open"));
    }
    if (forgotForm && modal) {
      forgotForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const em = document.getElementById("forgot-email").value.trim();
        modal.classList.remove("open");
        setAlert(
          "login-alert",
          `Simulasi Prototype: Instruksi pemulihan password telah dikirim ke ${em}.`,
          "success"
        );
      });
    }
  }

  // 2. CUSTOMER REGISTRATION (/register)
  const regForm = document.getElementById("customer-register-form");
  if (regForm) {
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nama = document.getElementById("reg-nama").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const telepon = document.getElementById("reg-telepon").value.trim();
      const alamat = document.getElementById("reg-alamat").value.trim();
      const password = document.getElementById("reg-password").value;
      const confirm = document.getElementById("reg-confirm").value;

      if (!nama || !email || !telepon || !alamat || !password || !confirm) {
        setAlert("register-alert", "Seluruh kolom bertanda bintang (*) wajib diisi.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setAlert("register-alert", "Format alamat email tidak valid.");
        return;
      }
      if (password.length < 6) {
        setAlert("register-alert", "Password minimal terdiri dari 6 karakter.");
        return;
      }
      if (password !== confirm) {
        setAlert("register-alert", "Konfirmasi password tidak cocok dengan password.");
        return;
      }

      const res = RencangStore.registrasi({ nama, email, telepon, alamat, password });
      if (!res.ok) {
        setAlert("register-alert", res.error);
        return;
      }
      // Auto-login newly registered customer and direct to Customer Dashboard
      RencangStore.login(email, password, "customer");
      window.location.href = `${base}dashboard/customer.html?welcome=1`;
    });
  }

  // 3. STAFF LOGIN (/admin/login) -> Role Validation -> Admin vs Petugas/Pemilik Dashboard
  const staffForm = document.getElementById("staff-login-form");
  if (staffForm) {
    const fillAdmin = document.getElementById("fill-demo-admin");
    const fillStaff = document.getElementById("fill-demo-staff");
    if (fillAdmin) {
      fillAdmin.addEventListener("click", () => {
        document.getElementById("staff-identifier").value = "admin@rencangrentcar.id";
        document.getElementById("staff-password").value = "Admin123!";
      });
    }
    if (fillStaff) {
      fillStaff.addEventListener("click", () => {
        document.getElementById("staff-identifier").value = "petugas@rencangrentcar.id";
        document.getElementById("staff-password").value = "Petugas123!";
      });
    }

    staffForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const idVal = document.getElementById("staff-identifier").value.trim();
      const pwVal = document.getElementById("staff-password").value;
      if (!idVal || !pwVal) {
        setAlert("staff-login-alert", "Mohon masukkan email/username dan password staf.");
        return;
      }
      const res = RencangStore.login(idVal, pwVal, "staff");
      if (!res.ok) {
        setAlert("staff-login-alert", res.error);
        return;
      }
      const targetUrl =
        res.user.role === "Admin"
          ? `${base}dashboard/admin.html`
          : `${base}dashboard/staff.html`;
      setAlert(
        "staff-login-alert",
        `Autentikasi berhasil! Role terverifikasi sebagai ${res.user.role}. Mengarahkan ke dashboard...`,
        "success"
      );
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 450);
    });
  }
})();
