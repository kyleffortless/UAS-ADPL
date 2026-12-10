(function () {
  "use strict";

  RencangUI.renderNavbar("home");
  RencangUI.renderFooter();

  const driverFee = RencangStore.getDriverFee();
  const feeSpan = document.getElementById("hero-driver-fee");
  if (feeSpan) {
    feeSpan.textContent = `+${RencangUI.formatRupiah(driverFee)}/bulan`;
  }

  const user = RencangStore.getCurrentUser();
  const regCta = document.getElementById("hero-register-cta");
  if (user && regCta) {
    regCta.textContent = user.role === "Pelanggan" ? "Buka Dashboard Saya" : `Dashboard ${user.role}`;
    regCta.href =
      user.role === "Pelanggan"
        ? "./dashboard/customer.html"
        : user.role === "Admin"
        ? "./dashboard/admin.html"
        : "./dashboard/staff.html";
  }

  const featuredIds = [1, 10, 19, 3, 7, 28];
  const fleet = RencangStore.getFleet();
  const grid = document.getElementById("recommended-fleet-grid");
  if (grid) {
    const picked = featuredIds
      .map((id) => fleet.find((c) => c.id_mobil === id))
      .filter(Boolean);
    grid.innerHTML = picked
      .map((car) => RencangUI.renderVehicleCardHTML(car, driverFee, "./"))
      .join("");
  }

  const form = document.getElementById("hero-search-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const params = new URLSearchParams();
      const q = document.getElementById("qs-keyword").value.trim();
      const cat = document.getElementById("qs-category").value;
      const tr = document.getElementById("qs-transmission").value;
      const seats = document.getElementById("qs-seats").value;
      if (q) params.set("q", q);
      if (cat !== "Semua") params.set("cat", cat);
      if (tr !== "Semua") params.set("tr", tr);
      if (seats !== "Semua") params.set("seats", seats);
      window.location.href = `./catalog.html${params.toString() ? "?" + params.toString() : ""}`;
    });
  }
})();
