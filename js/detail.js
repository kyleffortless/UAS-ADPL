(function () {
  "use strict";

  RencangUI.renderNavbar("catalog");
  RencangUI.renderFooter();

  const params = new URLSearchParams(window.location.search);
  const carId = Number(params.get("id")) || 1;
  const car = RencangStore.getVehicleById(carId) || RencangStore.getFleet()[0];
  const driverFee = RencangStore.getDriverFee();

  const transOptions = Object.keys(car.prices);
  let selectedTrans = transOptions.includes("AT") ? "AT" : transOptions[0];
  let selectedService = "Lepas Kunci";
  let checkStart = "2027-01-01";
  let checkEnd = "2027-02-01";

  const bc = document.getElementById("detail-breadcrumb");
  if (bc) {
    bc.textContent = `/  ${car.brand}  /  ${car.model}`;
  }

  const container = document.getElementById("detail-container");

  function render() {
    const baseMonthly = car.prices[selectedTrans];
    const sopirMonthly = selectedService === "Dengan Sopir" ? driverFee : 0;
    const totalMonthly = baseMonthly + sopirMonthly;
    const avail = RencangStore.cekKetersediaan(car.id_mobil, checkStart, checkEnd);

    const photoSrc = car.photo.startsWith("data:") || car.photo.startsWith("http")
      ? car.photo
      : `./${car.photo}`;

    container.innerHTML = `
      <!-- Left Column: Photo & Complete Specifications -->
      <div style="display:flex; flex-direction:column; gap:20px;">
        <div class="surface-card" style="padding:18px;">
          <img src="${photoSrc}" alt="${RencangUI.escapeHtml(car.nama_mobil)}" class="detail-main-photo" />
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <span style="font-size:12.5px; color:var(--color-text-secondary);">
              Foto representatif armada resmi <strong>${RencangUI.escapeHtml(car.nama_mobil)}</strong> — Rencang RentCAR Pekalongan
            </span>
            <span class="badge ${RencangUI.statusBadgeClass(car.status)}">Status Unit: ${RencangUI.escapeHtml(car.status)}</span>
          </div>
        </div>

        <div class="surface-card">
          <h2 style="font-size:19px; margin-bottom:6px;">Spesifikasi Lengkap Kendaraan</h2>
          <p style="color:var(--color-text-secondary); font-size:13px;">Data spesifikasi mengacu pada atribut entitas <code>Mobil</code>.</p>
          <div class="spec-grid-6">
            <div class="spec-box"><span>Merek</span><strong>${RencangUI.escapeHtml(car.brand)}</strong></div>
            <div class="spec-box"><span>Model</span><strong>${RencangUI.escapeHtml(car.model)}</strong></div>
            <div class="spec-box"><span>Kategori (jenis)</span><strong>${RencangUI.escapeHtml(car.jenis)}</strong></div>
            <div class="spec-box"><span>Kapasitas Kursi</span><strong>${car.seats} Penumpang</strong></div>
            <div class="spec-box"><span>Bahan Bakar</span><strong>${RencangUI.escapeHtml(car.fuel)}</strong></div>
            <div class="spec-box"><span>Transmisi Tersedia</span><strong>${transOptions.join(" & ")}</strong></div>
          </div>
        </div>
      </div>

      <!-- Right Column: Transmission, Service, Availability Check & Booking CTA -->
      <div class="surface-card" style="display:flex; flex-direction:column; gap:18px;">
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <span class="badge ${RencangUI.categoryBadgeClass(car.jenis)}">${RencangUI.escapeHtml(car.jenis)}</span>
          <span class="badge badge-info">Minimal Sewa 1 Bulan</span>
        </div>

        <div>
          <h1 style="font-size:28px; margin-bottom:6px;">${RencangUI.escapeHtml(car.nama_mobil)}</h1>
          <p style="color:var(--color-text-secondary); font-size:13.5px;">
            Armada nyaman dan terawat untuk penyewaan bulanan pribadi, keluarga, maupun dinas di wilayah Pekalongan.
          </p>
        </div>

        <!-- 1. Transmission Choice -->
        <div>
          <span class="form-label" style="margin-bottom:8px;">1. Pilih Transmisi &amp; Harga Dasar Bulanan</span>
          <div class="choice-grid">
            ${transOptions
              .map(
                (tr) => `
                <button type="button" class="choice-card ${selectedTrans === tr ? "selected" : ""}" data-select-tr="${tr}">
                  <div style="font-weight:600; font-size:13px; color:var(--color-primary-navy);">${tr === "MT" ? "Manual (MT)" : "Automatic (AT)"}</div>
                  <div style="font-weight:700; font-size:15px; color:var(--color-secondary-blue); margin-top:3px;">${RencangUI.formatRupiah(car.prices[tr])} / bulan</div>
                </button>
              `
              )
              .join("")}
          </div>
        </div>

        <!-- 2. Service Choice -->
        <div>
          <span class="form-label" style="margin-bottom:8px;">2. Pilihan Layanan Penyewaan</span>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <button type="button" class="choice-card ${selectedService === "Lepas Kunci" ? "selected" : ""}" data-select-svc="Lepas Kunci">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div>
                  <div style="font-weight:700; color:var(--color-primary-navy);">Lepas Kunci</div>
                  <div style="font-size:12px; color:var(--color-text-secondary);">Harga asli katalog &bull; Biaya sopir Rp0/bulan</div>
                </div>
                <strong style="color:var(--color-primary-navy);">${RencangUI.formatRupiah(baseMonthly)}/bln</strong>
              </div>
            </button>

            <button type="button" class="choice-card ${selectedService === "Dengan Sopir" ? "selected" : ""}" data-select-svc="Dengan Sopir">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div>
                  <div style="font-weight:700; color:var(--color-primary-navy);">Dengan Sopir (+${RencangUI.formatRupiah(driverFee)}/bln)</div>
                  <div style="font-size:12px; color:var(--color-text-secondary);">Termasuk sopir berpengalaman area Pekalongan</div>
                </div>
                <strong style="color:var(--color-secondary-blue);">${RencangUI.formatRupiah(baseMonthly + driverFee)}/bln</strong>
              </div>
            </button>
          </div>
        </div>

        <!-- 3. Quick Period Availability Check -->
        <div style="background:var(--color-bg-page); border:1px solid var(--color-border-default); border-radius:12px; padding:14px;">
          <span class="form-label" style="margin-bottom:8px;">3. Cek Ketersediaan Periode Sewa</span>
          <div class="form-row-2" style="margin-bottom:10px;">
            <div class="form-group">
              <label style="font-size:11.5px; color:var(--color-text-secondary);">Mulai Sewa</label>
              <input type="date" id="det-start-date" class="form-control" value="${checkStart}" />
            </div>
            <div class="form-group">
              <label style="font-size:11.5px; color:var(--color-text-secondary);">Selesai Sewa</label>
              <input type="date" id="det-end-date" class="form-control" value="${checkEnd}" />
            </div>
          </div>
          <div class="alert-banner ${avail.available ? "alert-success" : "alert-danger"}" style="font-size:12px;">
            ${avail.available ? "&check; " : "⚠ "}${RencangUI.escapeHtml(avail.reason)}
          </div>
        </div>

        <!-- Monthly Price Summary Box -->
        <div class="total-navy-box">
          <div style="font-size:12px; color:#93C5FD;">Estimasi Tarif per Bulan (${selectedTrans} &bull; ${selectedService})</div>
          <div class="amount">${RencangUI.formatRupiah(totalMonthly)} <span style="font-size:14px; font-weight:500;">/ bulan</span></div>
          <div style="font-size:11.5px; color:#DCE7F5;">Minimal penyewaan 1 bulan penuh (tidak menyediakan tarif harian).</div>
        </div>

        <a
          href="./booking.html?id=${car.id_mobil}&tr=${encodeURIComponent(selectedTrans)}&svc=${encodeURIComponent(selectedService)}&start=${encodeURIComponent(checkStart)}&end=${encodeURIComponent(checkEnd)}"
          class="btn btn-primary btn-lg btn-block"
        >
          Pesan Sekarang &rarr; Lanjut ke Formulir Booking
        </a>
      </div>
    `;

    container.querySelectorAll("[data-select-tr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedTrans = btn.getAttribute("data-select-tr");
        render();
      });
    });

    container.querySelectorAll("[data-select-svc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedService = btn.getAttribute("data-select-svc");
        render();
      });
    });

    document.getElementById("det-start-date").addEventListener("change", (e) => {
      checkStart = e.target.value;
      render();
    });
    document.getElementById("det-end-date").addEventListener("change", (e) => {
      checkEnd = e.target.value;
      render();
    });
  }

  render();
})();
