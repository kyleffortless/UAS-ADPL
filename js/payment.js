(function () {
  "use strict";

  RencangUI.renderNavbar("");
  RencangUI.renderFooter();

  const params = new URLSearchParams(window.location.search);
  const db = RencangStore.getDB();
  const user = RencangStore.getCurrentUser();
  const requestedId = params.get("bookingId");

  let booking = requestedId
    ? db.pemesanan.find((b) => b.id_pemesanan === requestedId)
    : user
    ? db.pemesanan.find((b) => b.id_user === user.id_user)
    : db.pemesanan[0];

  const container = document.getElementById("payment-content");
  const statusBadge = document.getElementById("pay-status-badge");

  if (!booking) {
    container.innerHTML = `
      <div class="surface-card" style="grid-column: 1 / -1; text-align:center;">
        <h3>Data Pemesanan Tidak Ditemukan</h3>
        <p style="color:var(--color-text-secondary); margin:8px 0 18px;">Silakan pilih kendaraan terlebih dahulu melalui halaman katalog.</p>
        <a href="./catalog.html" class="btn btn-secondary">Pilih Armada</a>
      </div>
    `;
    return;
  }

  let payment = RencangStore.getPaymentByBooking(booking.id_pemesanan);
  let previewDataUrl = payment && payment.bukti_pembayaran ? payment.bukti_pembayaran : null;
  let previewFileName = payment && payment.nama_file_bukti ? payment.nama_file_bukti : "";

  function render() {
    payment = RencangStore.getPaymentByBooking(booking.id_pemesanan);
    const curPayStatus = payment ? payment.status_pembayaran : "Belum Dibayar";
    statusBadge.className = `badge ${RencangUI.statusBadgeClass(curPayStatus)}`;
    statusBadge.textContent = `● Status Pembayaran: ${curPayStatus}`;

    const todayISO = new Date().toISOString().slice(0, 10);

    container.innerHTML = `
      <!-- Left: Booking Details & Bank Transfer Instructions -->
      <div class="surface-card" style="display:flex; flex-direction:column; gap:18px;">
        <h2 style="font-size:19px;">Detail Pemesanan (#${RencangUI.escapeHtml(booking.id_pemesanan)})</h2>

        <div style="display:flex; flex-direction:column; gap:10px; font-size:13.5px;">
          <div style="display:flex; justify-content:space-between; gap:12px;">
            <span style="color:var(--color-text-secondary);">Nama Pelanggan</span>
            <strong>${RencangUI.escapeHtml(booking.nama_pelanggan)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; gap:12px;">
            <span style="color:var(--color-text-secondary);">Kendaraan &amp; Transmisi</span>
            <strong>${RencangUI.escapeHtml(booking.nama_mobil)} (${RencangUI.escapeHtml(booking.transmisi)})</strong>
          </div>
          <div style="display:flex; justify-content:space-between; gap:12px;">
            <span style="color:var(--color-text-secondary);">Jenis Layanan</span>
            <strong>${RencangUI.escapeHtml(booking.jenis_layanan)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; gap:12px;">
            <span style="color:var(--color-text-secondary);">Periode Sewa</span>
            <strong>${RencangUI.escapeHtml(booking.tanggal_mulai)} s/d ${RencangUI.escapeHtml(booking.tanggal_selesai)} (${booking.durasi_bulan} Bulan)</strong>
          </div>
          <div style="display:flex; justify-content:space-between; gap:12px;">
            <span style="color:var(--color-text-secondary);">Status Booking</span>
            <span class="badge ${RencangUI.statusBadgeClass(booking.status_pemesanan)}">${RencangUI.escapeHtml(booking.status_pemesanan)}</span>
          </div>
          <div style="display:flex; justify-content:space-between; gap:12px; border-top:1px solid var(--color-border-default); padding-top:10px;">
            <span style="color:var(--color-text-secondary); font-weight:600;">Total Pembayaran</span>
            <strong style="font-size:18px; color:var(--color-secondary-blue);">${RencangUI.formatRupiah(booking.total_biaya)}</strong>
          </div>
        </div>

        <div>
          <h3 style="font-size:16px; margin-bottom:10px;">Instruksi Pembayaran Resmi (Simulasi Prototype)</h3>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div style="background:var(--color-bg-page); border:1px solid var(--color-border-default); border-radius:12px; padding:12px 16px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <strong>Bank BCA — KCU Pekalongan</strong>
              <span style="color:var(--color-secondary-blue); font-weight:700;">238-091-8842 a.n. CV Rencang RentCAR</span>
            </div>
            <div style="background:var(--color-bg-page); border:1px solid var(--color-border-default); border-radius:12px; padding:12px 16px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <strong>Bank Mandiri — Cabang Pekalongan</strong>
              <span style="color:var(--color-secondary-blue); font-weight:700;">139-00-2284910-3 a.n. CV Rencang RentCAR</span>
            </div>
            <div style="background:var(--color-bg-page); border:1px solid var(--color-border-default); border-radius:12px; padding:12px 16px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
              <strong>Bank BRI — Pekalongan</strong>
              <span style="color:var(--color-secondary-blue); font-weight:700;">0068-01-002941-30-8 a.n. CV Rencang RentCAR</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Upload Payment Proof with Preview -->
      <form id="payment-upload-form" class="surface-card" style="display:flex; flex-direction:column; gap:16px;">
        <h2 style="font-size:19px;">Formulir Unggah Bukti Pembayaran (Class: Pembayaran)</h2>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="pay-date">Tanggal Pembayaran *</label>
            <input type="date" id="pay-date" class="form-control" value="${payment?.tanggal_pembayaran || todayISO}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Nominal Tagihan</label>
            <input type="text" class="form-control" value="${RencangUI.formatRupiah(booking.total_biaya)}" readonly />
          </div>
        </div>

        <label class="upload-dropzone" for="pay-file-input">
          <div style="font-weight:700; font-size:15px; color:var(--color-primary-navy); margin-bottom:4px;">
            📤 Pilih atau Unggah Gambar Bukti Transfer
          </div>
          <div style="font-size:12px; color:var(--color-secondary-blue);" id="pay-file-label">
            ${previewFileName ? `File terpilih: ${RencangUI.escapeHtml(previewFileName)}` : "Format JPG, PNG, atau WebP — Preview tampil otomatis di bawah"}
          </div>
          <input type="file" id="pay-file-input" accept="image/*" style="display:none;" />
          ${
            previewDataUrl
              ? `<img src="${previewDataUrl}" alt="Preview Bukti Pembayaran" class="proof-preview-img" id="pay-preview-img" />`
              : ""
          }
        </label>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:12px; color:var(--color-text-secondary);">Ingin menguji cepat tanpa memilih file lokal?</span>
          <button type="button" class="btn btn-soft btn-sm" id="btn-sample-receipt">Gunakan Contoh Bukti Transfer Simulasi</button>
        </div>

        <button type="submit" class="btn btn-success btn-lg btn-block">
          Kirim Bukti Pembayaran &amp; Lihat Status di Dashboard &rarr;
        </button>

        <a href="./dashboard/customer.html" class="btn btn-outline-muted btn-block">Buka Dashboard Pelanggan</a>
      </form>
    `;

    const fileInput = document.getElementById("pay-file-input");
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        previewDataUrl = ev.target.result;
        previewFileName = file.name;
        render();
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("btn-sample-receipt").addEventListener("click", () => {
      previewDataUrl = RencangStore.SAMPLE_RECEIPT_URI;
      previewFileName = `bukti_simulasi_${booking.id_pemesanan}.svg`;
      render();
      RencangUI.showToast("Contoh bukti transfer simulasi berhasil dimuat.", "success");
    });

    document.getElementById("payment-upload-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!previewDataUrl) {
        RencangUI.showToast("Mohon pilih gambar bukti pembayaran atau klik tombol bukti simulasi terlebih dahulu.", "danger");
        return;
      }
      const payDate = document.getElementById("pay-date").value;
      const res = RencangStore.unggahBukti(booking.id_pemesanan, {
        tanggal_pembayaran: payDate,
        bukti_pembayaran: previewDataUrl,
        nama_file_bukti: previewFileName
      });
      if (!res.ok) {
        RencangUI.showToast(res.error, "danger");
        return;
      }
      RencangUI.showToast("Bukti pembayaran berhasil diunggah! Mengarahkan ke Dashboard Pelanggan...", "success");
      setTimeout(() => {
        window.location.href = "./dashboard/customer.html?uploaded=1";
      }, 600);
    });
  }

  render();
})();
