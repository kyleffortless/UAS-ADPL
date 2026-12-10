(function () {
  "use strict";

  const adminUser = RencangUI.requireRole(["Admin"]);
  if (!adminUser) return;

  document.getElementById("admin-user-name").textContent = adminUser.nama;
  document.getElementById("admin-role-pill").textContent = `Role Aktif: ADMIN • ${adminUser.nama}`;

  const params = new URLSearchParams(window.location.search);
  if (params.get("denied") === "rbac") {
    const al = document.getElementById("admin-rbac-alert");
    al.style.display = "block";
    al.className = "alert-banner alert-warning";
    al.textContent = "Pembatasan Role: Anda dialihkan ke Admin Dashboard sesuai hak akses akun Admin.";
  }

  document.getElementById("btn-admin-logout").addEventListener("click", () => {
    RencangStore.logout();
    window.location.href = "../admin/login.html";
  });

  document.getElementById("btn-reset-demo").addEventListener("click", () => {
    if (confirm("Kembalikan seluruh data armada dan transaksi ke dataset demo awal (32 kendaraan)?")) {
      RencangStore.resetDemoData();
      renderAll();
      RencangUI.showToast("Data demo 32 armada berhasil dikembalikan.", "success");
    }
  });

  // Tab navigation
  let activeTab = "vehicles";
  let carSearchQuery = "";
  let selectedCustomerId = null;

  document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.getAttribute("data-admin-tab");
      document.querySelectorAll("[data-admin-tab]").forEach((b) =>
        b.classList.toggle("active", b.getAttribute("data-admin-tab") === activeTab)
      );
      document.getElementById("tab-vehicles").style.display = activeTab === "vehicles" ? "flex" : "none";
      document.getElementById("tab-customers").style.display = activeTab === "customers" ? "flex" : "none";
      document.getElementById("tab-pricing").style.display = activeTab === "pricing" ? "flex" : "none";

      const titles = {
        vehicles: "Admin Dashboard — Overview & Pengelolaan Kendaraan",
        customers: "Admin Dashboard — Pengelolaan Data Pelanggan",
        pricing: "Admin Dashboard — Pengelolaan Harga Bulanan & Tarif Sopir"
      };
      document.getElementById("admin-page-title").textContent = titles[activeTab];
      renderAll();
    });
  });

  function renderKPIs() {
    const db = RencangStore.getDB();
    const totalCars = db.mobil.length;
    const availCars = db.mobil.filter((m) => m.status === "Tersedia").length;
    const rentedCars = db.mobil.filter((m) => m.status === "Disewa").length;
    const totalCustomers = db.users.filter((u) => u.role === "Pelanggan").length;
    const totalBookings = db.pemesanan.length;

    document.getElementById("admin-kpi-grid").innerHTML = `
      <div class="stat-card">
        <div class="stat-title">Total Kendaraan</div>
        <div class="stat-value">${totalCars} Unit</div>
        <div class="stat-meta">Katalog Rencang RentCAR</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Total Pelanggan</div>
        <div class="stat-value">${totalCustomers} Akun</div>
        <div class="stat-meta">Pelanggan Terdaftar</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Total Pemesanan</div>
        <div class="stat-value">${totalBookings} Booking</div>
        <div class="stat-meta">Seluruh Transaksi</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Kendaraan Tersedia</div>
        <div class="stat-value">${availCars} Unit</div>
        <div class="stat-meta">Siap Disewakan</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Kendaraan Disewa</div>
        <div class="stat-value">${rentedCars} Unit</div>
        <div class="stat-meta">Sedang Digunakan</div>
      </div>
    `;
  }

  function renderFleetTable() {
    const fleet = RencangStore.getFleet();
    document.getElementById("admin-fleet-count-heading").textContent = `Daftar Master Kendaraan (${fleet.length} Armada)`;
    const q = carSearchQuery.trim().toLowerCase();
    const filtered = fleet.filter((c) =>
      !q ? true : `${c.nama_mobil} ${c.jenis} ${c.fuel}`.toLowerCase().includes(q)
    );

    const tbody = document.getElementById("admin-fleet-tbody");
    tbody.innerHTML = filtered
      .map((car) => {
        const photoSrc = car.photo.startsWith("data:") || car.photo.startsWith("http")
          ? car.photo
          : `../${car.photo}`;
        const priceParts = [];
        if (car.prices.MT) priceParts.push(`MT: ${RencangUI.formatRupiah(car.prices.MT)}`);
        if (car.prices.AT) priceParts.push(`AT: ${RencangUI.formatRupiah(car.prices.AT)}`);
        return `
          <tr>
            <td><strong>MBL-${String(car.id_mobil).padStart(2, "0")}</strong></td>
            <td><img src="${photoSrc}" alt="${RencangUI.escapeHtml(car.nama_mobil)}" style="width:68px; height:44px; object-fit:cover; border-radius:6px;" /></td>
            <td><strong>${RencangUI.escapeHtml(car.nama_mobil)}</strong></td>
            <td><span class="badge ${RencangUI.categoryBadgeClass(car.jenis)}">${RencangUI.escapeHtml(car.jenis)}</span></td>
            <td>${car.seats} Kursi &bull; ${RencangUI.escapeHtml(car.fuel)} &bull; ${Object.keys(car.prices).join("/")}</td>
            <td><strong>${priceParts.join(" | ")}</strong> / bln</td>
            <td><span class="badge ${RencangUI.statusBadgeClass(car.status)}">${RencangUI.escapeHtml(car.status)}</span></td>
            <td>
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-soft btn-sm" data-edit-car="${car.id_mobil}">Edit</button>
                <button type="button" class="btn btn-danger-soft btn-sm" data-del-car="${car.id_mobil}">Hapus</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-edit-car]").forEach((btn) => {
      btn.addEventListener("click", () => populateCarEditForm(Number(btn.getAttribute("data-edit-car"))));
    });
    tbody.querySelectorAll("[data-del-car]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-del-car"));
        const c = RencangStore.getVehicleById(id);
        if (c && confirm(`Hapus kendaraan "${c.nama_mobil}" dari daftar armada?`)) {
          RencangStore.hapusMobil(id);
          renderAll();
          RencangUI.showToast(`Kendaraan ${c.nama_mobil} dihapus.`, "info");
        }
      });
    });
  }

  function populateCarEditForm(id_mobil) {
    const car = RencangStore.getVehicleById(id_mobil);
    if (!car) return;
    document.getElementById("car-edit-id").value = String(car.id_mobil);
    document.getElementById("car-brand").value = car.brand;
    document.getElementById("car-model").value = car.model;
    document.getElementById("car-category").value = car.jenis;
    document.getElementById("car-seats").value = String(car.seats);
    document.getElementById("car-fuel").value = car.fuel;
    document.getElementById("car-status").value = car.status;
    document.getElementById("car-price-mt").value = car.prices.MT || "";
    document.getElementById("car-price-at").value = car.prices.AT || "";
    document.getElementById("car-photo").value = car.photo || "assets/vehicles/car_01.jpg";

    document.getElementById("car-form-heading").textContent = `Edit Data Kendaraan: ${car.nama_mobil} (MBL-${String(car.id_mobil).padStart(2, "0")})`;
    document.getElementById("btn-save-car").textContent = "Simpan Perubahan Kendaraan";
    document.getElementById("btn-cancel-edit-car").style.display = "inline-flex";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetCarForm() {
    document.getElementById("admin-car-form").reset();
    document.getElementById("car-edit-id").value = "";
    document.getElementById("car-photo").value = "assets/vehicles/car_01.jpg";
    document.getElementById("car-form-heading").textContent = "Tambah Kendaraan Baru (Class: Mobil)";
    document.getElementById("btn-save-car").textContent = "+ Simpan Data Kendaraan";
    document.getElementById("btn-cancel-edit-car").style.display = "none";
  }

  document.getElementById("btn-cancel-edit-car").addEventListener("click", resetCarForm);

  document.getElementById("admin-car-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = document.getElementById("car-edit-id").value;
    const brand = document.getElementById("car-brand").value.trim();
    const model = document.getElementById("car-model").value.trim();
    const jenis = document.getElementById("car-category").value;
    const seats = Number(document.getElementById("car-seats").value);
    const fuel = document.getElementById("car-fuel").value;
    const status = document.getElementById("car-status").value;
    const mtVal = Number(document.getElementById("car-price-mt").value) || 0;
    const atVal = Number(document.getElementById("car-price-at").value) || 0;
    const photo = document.getElementById("car-photo").value.trim() || "assets/vehicles/car_01.jpg";

    if (!brand || !model) {
      RencangUI.showToast("Merek dan nama model kendaraan wajib diisi.", "danger");
      return;
    }
    if (mtVal <= 0 && atVal <= 0) {
      RencangUI.showToast("Isi minimal salah satu harga bulanan (MT atau AT).", "danger");
      return;
    }

    const prices = {};
    if (mtVal > 0) prices.MT = mtVal;
    if (atVal > 0) prices.AT = atVal;

    if (editId) {
      RencangStore.ubahMobil(Number(editId), { brand, model, jenis, seats, fuel, status, prices, photo });
      RencangUI.showToast(`Data ${brand} ${model} berhasil diperbarui.`, "success");
    } else {
      RencangStore.tambahMobil({ brand, model, jenis, seats, fuel, status, priceMT: mtVal, priceAT: atVal, photo });
      RencangUI.showToast(`Kendaraan baru ${brand} ${model} berhasil ditambahkan.`, "success");
    }
    resetCarForm();
    renderAll();
  });

  document.getElementById("admin-car-search").addEventListener("input", (e) => {
    carSearchQuery = e.target.value;
    renderFleetTable();
  });

  // TAB 2: CUSTOMERS
  function renderCustomers() {
    const db = RencangStore.getDB();
    const customers = RencangStore.getCustomers();
    if (!selectedCustomerId && customers[0]) selectedCustomerId = customers[0].id_user;

    const tbody = document.getElementById("admin-customers-tbody");
    tbody.innerHTML = customers
      .map((c) => {
        const count = db.pemesanan.filter((b) => b.id_user === c.id_user).length;
        return `
          <tr style="${c.id_user === selectedCustomerId ? "background:var(--color-secondary-soft);" : ""}">
            <td><strong>USR-${c.id_user}</strong></td>
            <td><strong>${RencangUI.escapeHtml(c.nama)}</strong></td>
            <td>${RencangUI.escapeHtml(c.email)}</td>
            <td>${RencangUI.escapeHtml(c.telepon || "-")}</td>
            <td><span class="badge badge-mpv">${count}x Sewa</span></td>
            <td><button type="button" class="btn btn-soft btn-sm" data-sel-cust="${c.id_user}">Detail / Edit</button></td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-sel-cust]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedCustomerId = Number(btn.getAttribute("data-sel-cust"));
        renderCustomers();
      });
    });

    const cur = customers.find((c) => c.id_user === selectedCustomerId);
    const panel = document.getElementById("admin-customer-detail-panel");
    if (cur) {
      const custBookings = db.pemesanan.filter((b) => b.id_user === cur.id_user);
      panel.innerHTML = `
        <h2 style="font-size:18px; margin-bottom:12px;">Detail Pelanggan (USR-${cur.id_user})</h2>
        <form id="admin-cust-edit-form" style="display:flex; flex-direction:column; gap:12px;">
          <div class="form-group">
            <label class="form-label">Nama Lengkap</label>
            <input type="text" id="ac-nama" class="form-control" value="${RencangUI.escapeHtml(cur.nama)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" id="ac-email" class="form-control" value="${RencangUI.escapeHtml(cur.email)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Nomor Telepon</label>
            <input type="text" id="ac-telp" class="form-control" value="${RencangUI.escapeHtml(cur.telepon || "")}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Alamat</label>
            <input type="text" id="ac-alamat" class="form-control" value="${RencangUI.escapeHtml(cur.alamat || "")}" required />
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Simpan Perubahan Data Pelanggan</button>
        </form>
        <div style="margin-top:16px; border-top:1px solid var(--color-border-default); padding-top:12px;">
          <strong style="font-size:13px; display:block; margin-bottom:6px;">Riwayat Pemesanan (${custBookings.length}):</strong>
          ${
            custBookings.length
              ? custBookings
                  .map(
                    (b) =>
                      `<div style="font-size:12px; color:var(--color-text-secondary); margin-bottom:4px;">&bull; #${RencangUI.escapeHtml(b.id_pemesanan)} — ${RencangUI.escapeHtml(b.nama_mobil)} (${RencangUI.formatRupiah(b.total_biaya)}) [${RencangUI.escapeHtml(b.status_pemesanan)}]</div>`
                  )
                  .join("")
              : `<span style="font-size:12px; color:var(--color-text-secondary);">Belum ada transaksi.</span>`
          }
        </div>
      `;

      document.getElementById("admin-cust-edit-form").addEventListener("submit", (e) => {
        e.preventDefault();
        RencangStore.updateUser(cur.id_user, {
          nama: document.getElementById("ac-nama").value.trim(),
          email: document.getElementById("ac-email").value.trim(),
          telepon: document.getElementById("ac-telp").value.trim(),
          alamat: document.getElementById("ac-alamat").value.trim()
        });
        renderCustomers();
        RencangUI.showToast(`Data pelanggan ${cur.nama} berhasil disimpan.`, "success");
      });
    }
  }

  // TAB 3: PRICING MANAGEMENT
  function renderPricing() {
    const fee = RencangStore.getDriverFee();
    document.getElementById("input-driver-fee").value = String(fee);

    const fleet = RencangStore.getFleet();
    const tbody = document.getElementById("admin-pricing-tbody");
    tbody.innerHTML = fleet
      .map((car) => {
        const atBase = car.prices.AT || car.prices.MT || 0;
        return `
          <tr>
            <td><strong>${RencangUI.escapeHtml(car.nama_mobil)}</strong></td>
            <td><span class="badge ${RencangUI.categoryBadgeClass(car.jenis)}">${RencangUI.escapeHtml(car.jenis)}</span></td>
            <td>
              <input type="number" class="form-control" style="width:155px; padding:7px 10px;" data-pm-mt="${car.id_mobil}" value="${car.prices.MT || ""}" placeholder="-" step="500000" />
            </td>
            <td>
              <input type="number" class="form-control" style="width:155px; padding:7px 10px;" data-pm-at="${car.id_mobil}" value="${car.prices.AT || ""}" placeholder="-" step="500000" />
            </td>
            <td style="color:var(--color-success-green); font-weight:700;">${RencangUI.formatRupiah(atBase + fee)} / bln</td>
            <td>
              <button type="button" class="btn btn-secondary btn-sm" data-save-price="${car.id_mobil}">Simpan Harga</button>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-save-price]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-save-price"));
        const mtInp = tbody.querySelector(`[data-pm-mt="${id}"]`);
        const atInp = tbody.querySelector(`[data-pm-at="${id}"]`);
        const mt = Number(mtInp.value) || 0;
        const at = Number(atInp.value) || 0;
        if (mt <= 0 && at <= 0) {
          RencangUI.showToast("Minimal satu harga transmisi harus lebih dari Rp0.", "danger");
          return;
        }
        const prices = {};
        if (mt > 0) prices.MT = mt;
        if (at > 0) prices.AT = at;
        RencangStore.ubahMobil(id, { prices });
        renderPricing();
        RencangUI.showToast("Harga sewa bulanan berhasil disimpan.", "success");
      });
    });
  }

  document.getElementById("driver-fee-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const newFee = Number(document.getElementById("input-driver-fee").value);
    RencangStore.setDriverFee(newFee);
    renderPricing();
    RencangUI.showToast(`Biaya layanan sopir diperbarui menjadi ${RencangUI.formatRupiah(newFee)}/bulan.`, "success");
  });

  function renderAll() {
    renderKPIs();
    renderFleetTable();
    renderCustomers();
    renderPricing();
  }

  renderAll();
})();
