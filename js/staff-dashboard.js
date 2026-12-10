(function () {
  "use strict";

  const staffUser = RencangUI.requireRole(["Petugas/Pemilik"]);
  if (!staffUser) return;

  document.getElementById("staff-user-name").textContent = staffUser.nama;
  document.getElementById("staff-role-pill").textContent = `Role Aktif: PETUGAS/PEMILIK • ${staffUser.nama}`;

  const params = new URLSearchParams(window.location.search);
  if (params.get("denied") === "rbac") {
    const al = document.getElementById("staff-rbac-alert");
    al.style.display = "block";
    al.className = "alert-banner alert-warning";
    al.textContent = "Pembatasan Role: Anda dialihkan ke Operational Dashboard sesuai hak akses Petugas/Pemilik.";
  }

  document.getElementById("btn-staff-logout").addEventListener("click", () => {
    RencangStore.logout();
    window.location.href = "../admin/login.html";
  });

  const todayISO = new Date().toISOString().slice(0, 10);
  document.getElementById("ho-date").value = todayISO;
  document.getElementById("ret-date").value = todayISO;

  let activeTab = "bookings";
  document.querySelectorAll("[data-staff-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.getAttribute("data-staff-tab");
      document.querySelectorAll("[data-staff-tab]").forEach((b) =>
        b.classList.toggle("active", b.getAttribute("data-staff-tab") === activeTab)
      );
      document.getElementById("stab-bookings").style.display = activeTab === "bookings" ? "block" : "none";
      document.getElementById("stab-payments").style.display = activeTab === "payments" ? "block" : "none";
      document.getElementById("stab-handover").style.display = activeTab === "handover" ? "flex" : "none";
      document.getElementById("stab-reports").style.display = activeTab === "reports" ? "flex" : "none";

      const titles = {
        bookings: "Operational Dashboard — Pengelolaan & Verifikasi Pemesanan",
        payments: "Operational Dashboard — Pemeriksaan & Verifikasi Pembayaran",
        handover: "Operational Dashboard — Penyerahan & Pengembalian Kendaraan",
        reports: "Operational Dashboard — Laporan Transaksi Penyewaan"
      };
      document.getElementById("staff-page-title").textContent = titles[activeTab];
      renderAll();
    });
  });

  function renderKPIs() {
    const db = RencangStore.getDB();
    const totalBookings = db.pemesanan.length;
    const pendingBookings = db.pemesanan.filter((b) =>
      ["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(b.status_pemesanan)
    ).length;
    const pendingPayments = db.pembayaran.filter((p) => p.status_pembayaran === "Menunggu Verifikasi").length;
    const rentedCars = db.mobil.filter((m) => m.status === "Disewa").length;
    const availCars = db.mobil.filter((m) => m.status === "Tersedia").length;

    document.getElementById("staff-kpi-grid").innerHTML = `
      <div class="stat-card">
        <div class="stat-title">Jumlah Booking Masuk</div>
        <div class="stat-value">${totalBookings} Booking</div>
        <div class="stat-meta">Total Pemesanan Sistem</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Booking Menunggu Verifikasi</div>
        <div class="stat-value">${pendingBookings} Pesanan</div>
        <div class="stat-meta">Perlu Tindak Lanjut</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Pembayaran Menunggu Verifikasi</div>
        <div class="stat-value">${pendingPayments} Bukti</div>
        <div class="stat-meta">Perlu Pemeriksaan</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Kendaraan Sedang Disewa</div>
        <div class="stat-value">${rentedCars} Unit</div>
        <div class="stat-meta">Penyewaan Berjalan</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Kendaraan Tersedia</div>
        <div class="stat-value">${availCars} Unit</div>
        <div class="stat-meta">Siap Diserahkan</div>
      </div>
    `;
  }

  function renderBookings() {
    const db = RencangStore.getDB();
    const tbody = document.getElementById("staff-bookings-tbody");
    tbody.innerHTML = db.pemesanan
      .map((b) => {
        const canVerify = ["Menunggu Pembayaran", "Menunggu Verifikasi"].includes(b.status_pemesanan);
        return `
          <tr>
            <td><strong>#${RencangUI.escapeHtml(b.id_pemesanan)}</strong></td>
            <td>
              <strong>${RencangUI.escapeHtml(b.nama_pelanggan)}</strong><br/>
              <span style="font-size:11.5px; color:var(--color-text-secondary);">${RencangUI.escapeHtml(b.telepon_pelanggan || "-")}</span>
            </td>
            <td>${RencangUI.escapeHtml(b.nama_mobil)} (${RencangUI.escapeHtml(b.transmisi)})</td>
            <td>${RencangUI.escapeHtml(b.jenis_layanan)}</td>
            <td>${RencangUI.escapeHtml(b.tanggal_mulai)} s/d ${RencangUI.escapeHtml(b.tanggal_selesai)} (${b.durasi_bulan} Bln)</td>
            <td><strong>${RencangUI.formatRupiah(b.total_biaya)}</strong></td>
            <td><span class="badge ${RencangUI.statusBadgeClass(b.status_pemesanan)}">${RencangUI.escapeHtml(b.status_pemesanan)}</span></td>
            <td>
              ${
                canVerify
                  ? `<div style="display:flex; gap:6px;">
                      <button type="button" class="btn btn-success btn-sm" data-approve-bk="${RencangUI.escapeHtml(b.id_pemesanan)}">Setujui</button>
                      <button type="button" class="btn btn-danger-soft btn-sm" data-reject-bk="${RencangUI.escapeHtml(b.id_pemesanan)}">Tolak</button>
                    </div>`
                  : `<span style="font-size:12px; color:var(--color-text-secondary);">Terproses</span>`
              }
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-approve-bk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-approve-bk");
        const res = RencangStore.ubahStatusPemesanan(id, "Terkonfirmasi");
        if (!res.ok) {
          RencangUI.showToast(res.error, "danger");
          return;
        }
        renderAll();
        RencangUI.showToast(`Pemesanan #${id} berhasil diverifikasi & disetujui.`, "success");
      });
    });

    tbody.querySelectorAll("[data-reject-bk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-reject-bk");
        RencangStore.ubahStatusPemesanan(id, "Ditolak");
        renderAll();
        RencangUI.showToast(`Pemesanan #${id} ditolak.`, "danger");
      });
    });
  }

  // Modal proof preview
  const proofModal = document.getElementById("proof-modal");
  document.getElementById("close-proof-modal").addEventListener("click", () => proofModal.classList.remove("open"));

  function renderPayments() {
    const db = RencangStore.getDB();
    const tbody = document.getElementById("staff-payments-tbody");
    tbody.innerHTML = db.pembayaran
      .map((p) => {
        const bk = db.pemesanan.find((b) => b.id_pemesanan === p.id_pemesanan);
        return `
          <tr>
            <td><strong>${RencangUI.escapeHtml(p.id_pembayaran)}</strong></td>
            <td>#${RencangUI.escapeHtml(p.id_pemesanan)}</td>
            <td>${RencangUI.escapeHtml(bk ? bk.nama_pelanggan : "-")}</td>
            <td>${RencangUI.escapeHtml(p.tanggal_pembayaran || "Belum Unggah")}</td>
            <td><strong>${RencangUI.formatRupiah(p.jumlah)}</strong></td>
            <td>
              ${
                p.bukti_pembayaran
                  ? `<button type="button" class="btn btn-soft btn-sm" data-preview-proof="${RencangUI.escapeHtml(p.id_pembayaran)}">👁 Lihat Bukti</button>`
                  : `<span style="font-size:12px; color:var(--color-text-secondary);">Belum ada file</span>`
              }
            </td>
            <td><span class="badge ${RencangUI.statusBadgeClass(p.status_pembayaran)}">${RencangUI.escapeHtml(p.status_pembayaran)}</span></td>
            <td>
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-success btn-sm" data-verify-pay="${RencangUI.escapeHtml(p.id_pembayaran)}">Verifikasi Lunas</button>
                <button type="button" class="btn btn-danger-soft btn-sm" data-reject-pay="${RencangUI.escapeHtml(p.id_pembayaran)}">Tolak</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-preview-proof]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-preview-proof");
        const pay = RencangStore.getDB().pembayaran.find((x) => x.id_pembayaran === pid);
        if (!pay) return;
        document.getElementById("proof-modal-title").textContent = `Bukti Pembayaran ${pay.id_pembayaran} (#${pay.id_pemesanan})`;
        document.getElementById("proof-modal-body").innerHTML = `
          <img src="${pay.bukti_pembayaran}" alt="Bukti Pembayaran" style="max-width:100%; max-height:380px; margin:0 auto 12px; border-radius:12px; border:1px solid var(--color-border-default);" />
          <div style="font-size:13px; color:var(--color-text-secondary);">File: ${RencangUI.escapeHtml(pay.nama_file_bukti || "bukti_transfer")} &bull; Nominal: <strong>${RencangUI.formatRupiah(pay.jumlah)}</strong></div>
        `;
        proofModal.classList.add("open");
      });
    });

    tbody.querySelectorAll("[data-verify-pay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-verify-pay");
        RencangStore.verifikasiPembayaran(pid, "Terverifikasi Lunas");
        renderAll();
        RencangUI.showToast(`Pembayaran ${pid} diverifikasi LUNAS.`, "success");
      });
    });

    tbody.querySelectorAll("[data-reject-pay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-reject-pay");
        RencangStore.verifikasiPembayaran(pid, "Ditolak");
        renderAll();
        RencangUI.showToast(`Pembayaran ${pid} ditolak.`, "danger");
      });
    });
  }

  function renderHandoverAndReturn() {
    const db = RencangStore.getDB();
    const confirmedList = db.pemesanan.filter((b) => b.status_pemesanan === "Terkonfirmasi");
    const activeRentals = db.pemesanan.filter((b) => b.status_pemesanan === "Sedang Disewa");

    const hoSel = document.getElementById("ho-booking");
    hoSel.innerHTML = confirmedList.length
      ? confirmedList
          .map(
            (b) =>
              `<option value="${RencangUI.escapeHtml(b.id_pemesanan)}">#${RencangUI.escapeHtml(b.id_pemesanan)} — ${RencangUI.escapeHtml(b.nama_pelanggan)} (${RencangUI.escapeHtml(b.nama_mobil)})</option>`
          )
          .join("")
      : `<option value="">Tidak ada pemesanan berstatus Terkonfirmasi</option>`;

    const retSel = document.getElementById("ret-booking");
    retSel.innerHTML = activeRentals.length
      ? activeRentals
          .map(
            (b) =>
              `<option value="${RencangUI.escapeHtml(b.id_pemesanan)}">#${RencangUI.escapeHtml(b.id_pemesanan)} — ${RencangUI.escapeHtml(b.nama_pelanggan)} (${RencangUI.escapeHtml(b.nama_mobil)})</option>`
          )
          .join("")
      : `<option value="">Tidak ada armada yang sedang disewa saat ini</option>`;

    const retTbody = document.getElementById("staff-returns-tbody");
    retTbody.innerHTML = db.pengembalian.length
      ? db.pengembalian
          .map((r) => {
            const car = RencangStore.getVehicleById(r.id_mobil);
            return `
              <tr>
                <td><strong>${RencangUI.escapeHtml(r.id_pengembalian)}</strong></td>
                <td>#${RencangUI.escapeHtml(r.id_pemesanan)}</td>
                <td>${RencangUI.escapeHtml(car ? car.nama_mobil : "Mobil #" + r.id_mobil)}</td>
                <td>${RencangUI.escapeHtml(r.tanggal_pengembalian)}</td>
                <td>${RencangUI.escapeHtml(r.kondisi_mobil)}</td>
                <td><span class="badge badge-tersedia">${RencangUI.escapeHtml(r.status_pengembalian)}</span></td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="6" style="text-align:center; padding:18px;">Belum ada data pengembalian.</td></tr>`;
  }

  document.getElementById("handover-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const id_pemesanan = document.getElementById("ho-booking").value;
    if (!id_pemesanan) {
      RencangUI.showToast("Pilih pemesanan terkonfirmasi terlebih dahulu.", "danger");
      return;
    }
    const res = RencangStore.catatPenyerahan(id_pemesanan, {
      handover_date: document.getElementById("ho-date").value,
      handover_condition: document.getElementById("ho-condition").value.trim()
    });
    if (!res.ok) {
      RencangUI.showToast(res.error, "danger");
      return;
    }
    renderAll();
    RencangUI.showToast(`Penyerahan kendaraan untuk #${id_pemesanan} berhasil dicatat!`, "success");
  });

  document.getElementById("return-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const id_pemesanan = document.getElementById("ret-booking").value;
    if (!id_pemesanan) {
      RencangUI.showToast("Pilih penyewaan aktif terlebih dahulu.", "danger");
      return;
    }
    const newStatus = document.getElementById("ret-car-status").value;
    const res = RencangStore.catatPengembalian({
      id_pemesanan,
      tanggal_pengembalian: document.getElementById("ret-date").value,
      kondisi_mobil: document.getElementById("ret-condition").value.trim(),
      status_pengembalian: "Selesai Dikembalikan",
      status_mobil_baru: newStatus
    });
    if (!res.ok) {
      RencangUI.showToast(res.error, "danger");
      return;
    }
    renderAll();
    RencangUI.showToast(`Pengembalian #${id_pemesanan} disimpan & status mobil diperbarui menjadi ${newStatus}.`, "success");
  });

  function renderReports() {
    const db = RencangStore.getDB();
    const startFilter = document.getElementById("rep-start").value;
    const endFilter = document.getElementById("rep-end").value;

    const filtered = db.pemesanan.filter((b) => {
      if (startFilter && b.tanggal_mulai < startFilter) return false;
      if (endFilter && b.tanggal_mulai > endFilter) return false;
      return true;
    });

    const totalRevenue = filtered
      .filter((b) => !["Ditolak", "Pembayaran Ditolak"].includes(b.status_pemesanan))
      .reduce((sum, b) => sum + Number(b.total_biaya || 0), 0);

    const completedCount = filtered.filter((b) => b.status_pemesanan === "Selesai").length;
    const activeCount = filtered.filter((b) => ["Terkonfirmasi", "Sedang Disewa"].includes(b.status_pemesanan)).length;

    document.getElementById("report-summary-kpis").innerHTML = `
      <div class="stat-card">
        <div class="stat-title">Total Transaksi Periode</div>
        <div class="stat-value">${filtered.length} Transaksi</div>
        <div class="stat-meta">Sesuai Filter Tanggal</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Total Nilai Transaksi</div>
        <div class="stat-value" style="font-size:20px;">${RencangUI.formatRupiah(totalRevenue)}</div>
        <div class="stat-meta">Akumulasi Sewa Bulanan</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Transaksi Berjalan / Aktif</div>
        <div class="stat-value">${activeCount} Sewa</div>
        <div class="stat-meta">Terkonfirmasi &amp; Disewa</div>
      </div>
      <div class="stat-card">
        <div class="stat-title">Transaksi Selesai Kembali</div>
        <div class="stat-value">${completedCount} Sewa</div>
        <div class="stat-meta">Unit Telah Dikembalikan</div>
      </div>
    `;

    document.getElementById("staff-reports-tbody").innerHTML = filtered.length
      ? filtered
          .map((b) => {
            const pay = RencangStore.getPaymentByBooking(b.id_pemesanan);
            const pStat = pay ? pay.status_pembayaran : "Belum Dibayar";
            return `
              <tr>
                <td><strong>#${RencangUI.escapeHtml(b.id_pemesanan)}</strong></td>
                <td>${RencangUI.escapeHtml(b.nama_pelanggan)}</td>
                <td>${RencangUI.escapeHtml(b.nama_mobil)} (${RencangUI.escapeHtml(b.transmisi)})</td>
                <td>${RencangUI.escapeHtml(b.jenis_layanan)}</td>
                <td>${RencangUI.escapeHtml(b.tanggal_mulai)} s/d ${RencangUI.escapeHtml(b.tanggal_selesai)} (${b.durasi_bulan} Bln)</td>
                <td><strong>${RencangUI.formatRupiah(b.total_biaya)}</strong></td>
                <td><span class="badge ${RencangUI.statusBadgeClass(pStat)}">${RencangUI.escapeHtml(pStat)}</span></td>
                <td><span class="badge ${RencangUI.statusBadgeClass(b.status_pemesanan)}">${RencangUI.escapeHtml(b.status_pemesanan)}</span></td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="8" style="text-align:center; padding:24px;">Tidak ada transaksi pada rentang periode tersebut.</td></tr>`;
  }

  document.getElementById("btn-apply-report-filter").addEventListener("click", renderReports);
  document.getElementById("btn-reset-report-filter").addEventListener("click", () => {
    document.getElementById("rep-start").value = "";
    document.getElementById("rep-end").value = "";
    renderReports();
  });

  function renderAll() {
    renderKPIs();
    renderBookings();
    renderPayments();
    renderHandoverAndReturn();
    renderReports();
  }

  renderAll();
})();
