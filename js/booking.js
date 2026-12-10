(function () {
  "use strict";

  RencangUI.renderNavbar("catalog");
  RencangUI.renderFooter();

  const params = new URLSearchParams(window.location.search);
  const fleet = RencangStore.getFleet();
  const driverFee = RencangStore.getDriverFee();
  let currentUser = RencangStore.getCurrentUser();

  const sopirTitle = document.getElementById("bk-sopir-title");
  if (sopirTitle) {
    sopirTitle.textContent = `Dengan Sopir (+${RencangUI.formatRupiah(driverFee)}/bulan)`;
  }

  // Auth notice if guest or staff
  const authNotice = document.getElementById("booking-auth-notice");
  if (!currentUser) {
    authNotice.style.display = "block";
    authNotice.className = "alert-banner alert-warning";
    authNotice.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
        <span>Anda belum login sebagai Pelanggan. Silakan login terlebih dahulu atau gunakan tombol Login Demo Cepat agar pesanan tersimpan ke akun Anda.</span>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-primary btn-sm" id="quick-login-pelanggan">Login Demo Pelanggan (Maulana Yusuf)</button>
          <a href="./login.html?redirect=${encodeURIComponent("booking.html" + window.location.search)}" class="btn btn-outline btn-sm">Ke Halaman /login</a>
        </div>
      </div>
    `;
    document.getElementById("quick-login-pelanggan").addEventListener("click", () => {
      RencangStore.login("maulana.yusuf@pelanggan.id", "Pelanggan123!", "customer");
      window.location.reload();
    });
  } else if (currentUser.role !== "Pelanggan") {
    authNotice.style.display = "block";
    authNotice.className = "alert-banner alert-danger";
    authNotice.textContent = `Anda sedang login sebagai ${currentUser.role}. Pemesanan kendaraan hanya diperuntukkan bagi role Pelanggan.`;
  }

  const vehicleSel = document.getElementById("bk-vehicle");
  const transSel = document.getElementById("bk-transmission");
  const startInp = document.getElementById("bk-start");
  const durInp = document.getElementById("bk-duration");
  const endInp = document.getElementById("bk-end");
  const namaInp = document.getElementById("bk-nama");
  const waInp = document.getElementById("bk-whatsapp");
  const alamatInp = document.getElementById("bk-alamat");
  const availBanner = document.getElementById("bk-availability-banner");
  const submitBtn = document.getElementById("btn-submit-booking");
  const errAlert = document.getElementById("booking-error-alert");

  // Populate 32 vehicles
  vehicleSel.innerHTML = fleet
    .map(
      (c) =>
        `<option value="${c.id_mobil}">${RencangUI.escapeHtml(c.nama_mobil)} (${c.jenis} • ${c.seats} Kursi)</option>`
    )
    .join("");

  const initCarId = Number(params.get("id")) || fleet[0].id_mobil;
  if (fleet.some((c) => c.id_mobil === initCarId)) {
    vehicleSel.value = String(initCarId);
  }

  let selectedService = params.get("svc") === "Dengan Sopir" ? "Dengan Sopir" : "Lepas Kunci";

  // Pre-fill customer details if logged in as Pelanggan
  if (currentUser && currentUser.role === "Pelanggan") {
    namaInp.value = currentUser.nama || "";
    waInp.value = currentUser.telepon || "";
    alamatInp.value = currentUser.alamat || "";
  }

  // Date helpers
  function addMonthsISO(isoDate, months) {
    const d = new Date(isoDate + "T00:00:00");
    d.setMonth(d.getMonth() + Number(months));
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  startInp.value = params.get("start") || "2027-01-01";
  if (params.get("end")) {
    endInp.value = params.get("end");
    durInp.value = String(Math.max(1, RencangStore.hitungDurasiBulan(startInp.value, endInp.value)));
  } else {
    durInp.value = "2";
    endInp.value = addMonthsISO(startInp.value, 2);
  }

  function populateTransmissions(preferredTr) {
    const car = RencangStore.getVehicleById(vehicleSel.value);
    if (!car) return;
    const keys = Object.keys(car.prices);
    transSel.innerHTML = keys
      .map(
        (tr) =>
          `<option value="${tr}">${tr === "MT" ? "Manual (MT)" : "Automatic (AT)"} — ${RencangUI.formatRupiah(
            car.prices[tr]
          )} / bulan</option>`
      )
      .join("");
    if (preferredTr && keys.includes(preferredTr)) {
      transSel.value = preferredTr;
    } else if (keys.includes("AT")) {
      transSel.value = "AT";
    }
  }

  populateTransmissions(params.get("tr"));

  function syncServiceButtons() {
    document.querySelectorAll("#bk-service-choices .choice-card").forEach((btn) => {
      btn.classList.toggle("selected", btn.getAttribute("data-svc") === selectedService);
    });
  }
  syncServiceButtons();

  function recalculateUI() {
    const car = RencangStore.getVehicleById(vehicleSel.value);
    if (!car) return;
    const tr = transSel.value;
    const dur = Math.max(1, Number(durInp.value) || 1);
    const calc = RencangStore.hitungBiaya(car.id_mobil, tr, selectedService, dur);

    const photoSrc = car.photo.startsWith("data:") || car.photo.startsWith("http")
      ? car.photo
      : `./${car.photo}`;
    document.getElementById("bk-summary-photo").src = photoSrc;
    document.getElementById("sum-car-name").textContent = `${car.nama_mobil} (${tr})`;
    document.getElementById("sum-car-price").textContent = `${RencangUI.formatRupiah(calc.hargaMobilBulanan)} / bulan`;
    document.getElementById("sum-svc-label").textContent = `Layanan: ${selectedService}`;
    document.getElementById("sum-svc-price").textContent =
      calc.biayaSopirBulanan > 0 ? `+${RencangUI.formatRupiah(calc.biayaSopirBulanan)} / bulan` : "Rp0 / bulan";
    document.getElementById("sum-monthly-subtotal").textContent = `${RencangUI.formatRupiah(calc.subtotalBulanan)} / bulan`;
    document.getElementById("sum-duration").textContent = `${calc.durasiBulan} Bulan`;
    document.getElementById("sum-grand-total").textContent = RencangUI.formatRupiah(calc.totalBiaya);
    document.getElementById("sum-formula-text").textContent = `Rumus: (${RencangUI.formatRupiah(
      calc.hargaMobilBulanan
    )} + ${RencangUI.formatRupiah(calc.biayaSopirBulanan)}) × ${calc.durasiBulan} Bulan`;

    const check = RencangStore.cekKetersediaan(car.id_mobil, startInp.value, endInp.value);
    availBanner.className = `alert-banner ${check.available ? "alert-success" : "alert-danger"}`;
    availBanner.textContent = (check.available ? "✓ Validasi Ketersediaan: " : "⚠ Jadwal Tidak Tersedia: ") + check.reason;
    submitBtn.disabled = !check.available || (currentUser && currentUser.role !== "Pelanggan");
  }

  vehicleSel.addEventListener("change", () => {
    populateTransmissions();
    recalculateUI();
  });

  transSel.addEventListener("change", recalculateUI);

  startInp.addEventListener("change", () => {
    const dur = Math.max(1, Number(durInp.value) || 1);
    endInp.value = addMonthsISO(startInp.value, dur);
    recalculateUI();
  });

  durInp.addEventListener("input", () => {
    let dur = parseInt(durInp.value, 10);
    if (isNaN(dur) || dur < 1) dur = 1;
    endInp.value = addMonthsISO(startInp.value, dur);
    recalculateUI();
  });

  endInp.addEventListener("change", () => {
    const computedMonths = RencangStore.hitungDurasiBulan(startInp.value, endInp.value);
    if (computedMonths >= 1) {
      durInp.value = String(computedMonths);
    }
    recalculateUI();
  });

  document.querySelectorAll("#bk-service-choices .choice-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedService = btn.getAttribute("data-svc");
      syncServiceButtons();
      recalculateUI();
    });
  });

  document.getElementById("booking-form").addEventListener("submit", (e) => {
    e.preventDefault();
    errAlert.style.display = "none";
    currentUser = RencangStore.getCurrentUser();
    if (!currentUser) {
      errAlert.style.display = "block";
      errAlert.className = "alert-banner alert-danger";
      errAlert.textContent = "Silakan login sebagai Pelanggan terlebih dahulu sebelum mengonfirmasi pemesanan.";
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (currentUser.role !== "Pelanggan") {
      errAlert.style.display = "block";
      errAlert.className = "alert-banner alert-danger";
      errAlert.textContent = "Hanya akun dengan role Pelanggan yang dapat membuat pemesanan.";
      return;
    }

    const nama = namaInp.value.trim();
    const wa = waInp.value.trim();
    const alamat = alamatInp.value.trim();
    const dur = parseInt(durInp.value, 10);

    if (!nama || !wa || !alamat) {
      errAlert.style.display = "block";
      errAlert.className = "alert-banner alert-danger";
      errAlert.textContent = "Mohon lengkapi Nama Pelanggan, Nomor WhatsApp, dan Alamat.";
      return;
    }
    if (isNaN(dur) || dur < 1) {
      errAlert.style.display = "block";
      errAlert.className = "alert-banner alert-danger";
      errAlert.textContent = "Durasi penyewaan minimal adalah 1 bulan.";
      return;
    }

    const res = RencangStore.buatPemesanan({
      id_user: currentUser.id_user,
      nama_pelanggan: nama,
      telepon_pelanggan: wa,
      alamat_pelanggan: alamat,
      id_mobil: Number(vehicleSel.value),
      transmisi: transSel.value,
      tanggal_mulai: startInp.value,
      tanggal_selesai: endInp.value,
      durasi_bulan: dur,
      jenis_layanan: selectedService
    });

    if (!res.ok) {
      errAlert.style.display = "block";
      errAlert.className = "alert-banner alert-danger";
      errAlert.textContent = res.error;
      return;
    }

    window.location.href = `./payment.html?bookingId=${encodeURIComponent(res.pemesanan.id_pemesanan)}`;
  });

  recalculateUI();
})();
