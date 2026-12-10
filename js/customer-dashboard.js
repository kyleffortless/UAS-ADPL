(function () {
  "use strict";

  const user = RencangUI.requireRole(["Pelanggan"]);
  if (!user) return;

  RencangUI.renderNavbar("");
  RencangUI.renderFooter();

  const params = new URLSearchParams(window.location.search);
  const alertEl = document.getElementById("cust-dash-alert");
  if (params.get("denied") === "rbac") {
    alertEl.style.display = "block";
    alertEl.className = "alert-banner alert-danger";
    alertEl.textContent = "Akses Ditolak: Pelanggan tidak diizinkan mengakses halaman dashboard internal Admin maupun Petugas/Pemilik.";
  } else if (params.get("uploaded") === "1") {
    alertEl.style.display = "block";
    alertEl.className = "alert-banner alert-success";
    alertEl.textContent = "Bukti pembayaran berhasil dikirim dan sedang menunggu verifikasi Petugas/Pemilik.";
  } else if (params.get("welcome") === "1") {
    alertEl.style.display = "block";
    alertEl.className = "alert-banner alert-success";
    alertEl.textContent = `Selamat datang di Rencang RentCAR, ${user.nama}! Akun pelanggan Anda telah aktif.`;
  }

  document.getElementById("btn-cust-logout").addEventListener("click", () => {
    RencangStore.logout();
    window.location.href = "../index.html";
  });

  function renderDashboard() {
    const freshUser = RencangStore.getCurrentUser();
    const db = RencangStore.getDB();
    const myBookings = db.pemesanan.filter((b) => b.id_user === freshUser.id_user);
    const activeBookings = myBookings.filter((b) =>
      ["Menunggu Pembayaran", "Menunggu Verifikasi", "Terkonfirmasi", "Sedang Disewa"].includes(b.status_pemesanan)
    );

    document.getElementById("cust-dash-heading").textContent = `Dashboard Pelanggan — ${freshUser.nama}`;

    const latestBooking = myBookings[0];
    const latestPay = latestBooking ? RencangStore.getPaymentByBooking(latestBooking.id_pemesanan) : null;

    // 1. KPI Grid
    document.getElementById("cust-kpi-grid").innerHTML = `
      <div class="stat-card">
        <div class="stat-title">Pemesanan Aktif</div>
        <div class="stat-value">${activeBookings.length} Armada</div>
        <div class="stat-meta">${activeBookings[0] ? RencangUI.escapeHtml(activeBookings[0].nama_mobil) : "Belum ada sewa berjalan"}</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Status Pemesanan Terkini</div>
        <div class="stat-value" style="font-size:18px;">${latestBooking ? RencangUI.escapeHtml(latestBooking.status_pemesanan) : "-"}</div>
        <div class="stat-meta">${latestBooking ? "#" + RencangUI.escapeHtml(latestBooking.id_pemesanan) : "Silakan pilih armada"}</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Status Pembayaran Terkini</div>
        <div class="stat-value" style="font-size:18px;">${latestPay ? RencangUI.escapeHtml(latestPay.status_pembayaran) : "-"}</div>
        <div class="stat-meta">${latestBooking ? RencangUI.formatRupiah(latestBooking.total_biaya) : "Rp0"}</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Total Riwayat Penyewaan</div>
        <div class="stat-value">${myBookings.length} Transaksi</div>
        <div class="stat-meta">Akun Pelanggan Terverifikasi</div>
      </div>
    `;

    // 2. Active Bookings Panel
    const activeEl = document.getElementById("cust-active-bookings");
    if (activeBookings.length === 0) {
      activeEl.innerHTML = `
        <h2 style="font-size:19px; margin-bottom:10px;">Pemesanan Aktif Saat Ini</h2>
        <p style="color:var(--color-text-secondary); margin-bottom:16px;">Anda belum memiliki penyewaan yang sedang berjalan saat ini.</p>
        <a href="../catalog.html" class="btn btn-secondary">Jelajahi 32 Armada Sekarang &rarr;</a>
      `;
    } else {
      activeEl.innerHTML = `
        <h2 style="font-size:19px; margin-bottom:14px;">Pemesanan Aktif Saat Ini (${activeBookings.length})</h2>
        <div style="display:flex; flex-direction:column; gap:14px;">
          ${activeBookings
            .map((bk) => {
              const car = RencangStore.getVehicleById(bk.id_mobil);
              const pay = RencangStore.getPaymentByBooking(bk.id_pemesanan);
              const photoSrc = car
                ? car.photo.startsWith("data:") || car.photo.startsWith("http")
                  ? car.photo
                  : `../${car.photo}`
                : "../assets/vehicles/car_01.jpg";
              return `
                <div style="background:var(--color-bg-page); border:1px solid var(--color-border-default); border-radius:14px; padding:16px; display:flex; gap:16px; align-items:center; flex-wrap:wrap;">
                  <img src="${photoSrc}" alt="${RencangUI.escapeHtml(bk.nama_mobil)}" style="width:160px; height:104px; object-fit:cover; border-radius:10px;" />
                  <div style="flex:1; min-width:220px;">
                    <div style="font-size:12px; font-weight:700; color:var(--color-secondary-blue);">#${RencangUI.escapeHtml(bk.id_pemesanan)}</div>
                    <h3 style="font-size:16px; margin:2px 0 4px;">${RencangUI.escapeHtml(bk.nama_mobil)} (${RencangUI.escapeHtml(bk.transmisi)}) &bull; ${RencangUI.escapeHtml(bk.jenis_layanan)}</h3>
                    <div style="font-size:13px; color:var(--color-text-secondary); margin-bottom:8px;">
                      Periode: ${RencangUI.escapeHtml(bk.tanggal_mulai)} s/d ${RencangUI.escapeHtml(bk.tanggal_selesai)} (${bk.durasi_bulan} Bulan) &bull; <strong>${RencangUI.formatRupiah(bk.total_biaya)}</strong>
                    </div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                      <span class="badge ${RencangUI.statusBadgeClass(bk.status_pemesanan)}">Booking: ${RencangUI.escapeHtml(bk.status_pemesanan)}</span>
                      <span class="badge ${RencangUI.statusBadgeClass(pay ? pay.status_pembayaran : "Belum")}">Pembayaran: ${RencangUI.escapeHtml(pay ? pay.status_pembayaran : "Belum Dibayar")}</span>
                      <a href="../payment.html?bookingId=${encodeURIComponent(bk.id_pemesanan)}" class="btn btn-soft btn-sm">
                        ${pay && pay.bukti_pembayaran ? "Lihat / Perbarui Bukti Bayar" : "Unggah Bukti Pembayaran"}
                      </a>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    }

    // 3. Customer Profile Card
    document.getElementById("cust-profile-card").innerHTML = `
      <h2 style="font-size:19px; margin-bottom:12px;">Profil Akun Pelanggan</h2>
      <form id="cust-profile-form" style="display:flex; flex-direction:column; gap:12px;">
        <div class="form-group">
          <label class="form-label">ID Pengguna &amp; Role</label>
          <input type="text" class="form-control" value="USR-${freshUser.id_user} • Role: ${freshUser.role}" readonly />
        </div>
        <div class="form-group">
          <label class="form-label" for="prof-nama">Nama Lengkap</label>
          <input type="text" id="prof-nama" class="form-control" value="${RencangUI.escapeHtml(freshUser.nama)}" required />
        </div>
        <div class="form-group">
          <label class="form-label">Email Terdaftar</label>
          <input type="email" class="form-control" value="${RencangUI.escapeHtml(freshUser.email)}" readonly />
        </div>
        <div class="form-group">
          <label class="form-label" for="prof-telp">Nomor Telepon / WhatsApp</label>
          <input type="text" id="prof-telp" class="form-control" value="${RencangUI.escapeHtml(freshUser.telepon || "")}" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="prof-alamat">Alamat Domisili</label>
          <input type="text" id="prof-alamat" class="form-control" value="${RencangUI.escapeHtml(freshUser.alamat || "")}" required />
        </div>
        <button type="submit" class="btn btn-primary btn-sm">Simpan Perubahan Profil</button>
      </form>
    `;

    document.getElementById("cust-profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      RencangStore.updateUser(freshUser.id_user, {
        nama: document.getElementById("prof-nama").value.trim(),
        telepon: document.getElementById("prof-telp").value.trim(),
        alamat: document.getElementById("prof-alamat").value.trim()
      });
      RencangUI.renderNavbar("");
      renderDashboard();
      RencangUI.showToast("Profil pelanggan berhasil diperbarui.", "success");
    });

    // 4. Rental History Table
    const tbody = document.getElementById("cust-history-tbody");
    if (myBookings.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--color-text-secondary);">Belum ada riwayat transaksi penyewaan.</td></tr>`;
    } else {
      tbody.innerHTML = myBookings
        .map((bk) => {
          const pay = RencangStore.getPaymentByBooking(bk.id_pemesanan);
          const pStat = pay ? pay.status_pembayaran : "Belum Dibayar";
          return `
            <tr>
              <td><strong>#${RencangUI.escapeHtml(bk.id_pemesanan)}</strong></td>
              <td>${RencangUI.escapeHtml(bk.nama_mobil)} (${RencangUI.escapeHtml(bk.transmisi)})</td>
              <td>${RencangUI.escapeHtml(bk.jenis_layanan)}</td>
              <td>${RencangUI.escapeHtml(bk.tanggal_mulai)} s/d ${RencangUI.escapeHtml(bk.tanggal_selesai)} (${bk.durasi_bulan} Bln)</td>
              <td><strong>${RencangUI.formatRupiah(bk.total_biaya)}</strong></td>
              <td><span class="badge ${RencangUI.statusBadgeClass(bk.status_pemesanan)}">${RencangUI.escapeHtml(bk.status_pemesanan)}</span></td>
              <td><span class="badge ${RencangUI.statusBadgeClass(pStat)}">${RencangUI.escapeHtml(pStat)}</span></td>
              <td>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-soft btn-sm" data-view-trx="${RencangUI.escapeHtml(bk.id_pemesanan)}">Detail Transaksi</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");
    }

    tbody.querySelectorAll("[data-view-trx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openTransactionModal(btn.getAttribute("data-view-trx"));
      });
    });
  }

  // Transaction Detail Modal
  const modal = document.getElementById("trx-detail-modal");
  document.getElementById("close-trx-modal").addEventListener("click", () => modal.classList.remove("open"));

  function openTransactionModal(bookingId) {
    const db = RencangStore.getDB();
    const bk = db.pemesanan.find((b) => b.id_pemesanan === bookingId);
    if (!bk) return;
    const pay = RencangStore.getPaymentByBooking(bookingId);
    const ret = db.pengembalian.find((r) => r.id_pemesanan === bookingId);

    document.getElementById("trx-modal-title").textContent = `Detail Transaksi #${bk.id_pemesanan}`;
    document.getElementById("trx-modal-body").innerHTML = `
      <div style="display:flex; flex-direction:column; gap:14px; font-size:13.5px;">
        <div style="background:var(--color-bg-page); border-radius:12px; padding:14px; display:flex; flex-direction:column; gap:6px;">
          <div><strong>Kendaraan:</strong> ${RencangUI.escapeHtml(bk.nama_mobil)} (Transmisi ${RencangUI.escapeHtml(bk.transmisi)})</div>
          <div><strong>Jenis Layanan:</strong> ${RencangUI.escapeHtml(bk.jenis_layanan)}</div>
          <div><strong>Periode Sewa:</strong> ${RencangUI.escapeHtml(bk.tanggal_mulai)} s/d ${RencangUI.escapeHtml(bk.tanggal_selesai)} (${bk.durasi_bulan} Bulan)</div>
          <div><strong>Rincian Biaya:</strong> (${RencangUI.formatRupiah(bk.harga_mobil_bulanan)} + ${RencangUI.formatRupiah(bk.biaya_sopir_bulanan)}) &times; ${bk.durasi_bulan} Bulan = <strong>${RencangUI.formatRupiah(bk.total_biaya)}</strong></div>
          <div><strong>Status Pemesanan:</strong> <span class="badge ${RencangUI.statusBadgeClass(bk.status_pemesanan)}">${RencangUI.escapeHtml(bk.status_pemesanan)}</span></div>
          ${bk.handover_date ? `<div><strong>Serah Terima Kendaraan:</strong> ${RencangUI.escapeHtml(bk.handover_date)} (${RencangUI.escapeHtml(bk.handover_condition || "-")})</div>` : ""}
          ${ret ? `<div><strong>Pengembalian Kendaraan:</strong> ${RencangUI.escapeHtml(ret.tanggal_pengembalian)} — ${RencangUI.escapeHtml(ret.kondisi_mobil)} (${RencangUI.escapeHtml(ret.status_pengembalian)})</div>` : ""}
        </div>

        <div style="border:1px solid var(--color-border-default); border-radius:12px; padding:14px;">
          <strong style="display:block; margin-bottom:6px;">Informasi Pembayaran (${pay ? RencangUI.escapeHtml(pay.id_pembayaran) : "-"})</strong>
          <div>Status: <span class="badge ${RencangUI.statusBadgeClass(pay ? pay.status_pembayaran : "Belum")}">${RencangUI.escapeHtml(pay ? pay.status_pembayaran : "Belum Dibayar")}</span></div>
          ${pay && pay.tanggal_pembayaran ? `<div style="margin-top:4px;">Tanggal Unggah: ${RencangUI.escapeHtml(pay.tanggal_pembayaran)}</div>` : ""}
          ${
            pay && pay.bukti_pembayaran
              ? `<img src="${pay.bukti_pembayaran}" alt="Bukti Pembayaran" class="proof-preview-img" />`
              : `<div style="margin-top:10px;"><a href="../payment.html?bookingId=${encodeURIComponent(bk.id_pemesanan)}" class="btn btn-secondary btn-sm">Unggah Bukti Pembayaran Sekarang</a></div>`
          }
        </div>
      </div>
    `;
    modal.classList.add("open");
  }

  renderDashboard();
})();
