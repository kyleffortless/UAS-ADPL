/**
 * Rencang RentCAR — Core Domain Model & LocalStorage Store
 * Selaras penuh dengan 5 Kelas Utama Class Diagram BAB III:
 * 1. User
 * 2. Mobil (32 Armada Resmi)
 * 3. Pemesanan
 * 4. Pembayaran
 * 5. Pengembalian
 */
(function (window) {
  "use strict";

  const DB_KEY = "rencang_rentcar_db_v1";
  const SESSION_KEY = "rencang_rentcar_session_v1";

  // Sample SVG receipt encoded as Data URI so Petugas/Pemilik can preview a realistic transfer receipt immediately
  const SAMPLE_RECEIPT_URI =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="340" viewBox="0 0 520 340">
        <rect width="520" height="340" rx="16" fill="#F7F9FC" stroke="#3478C8" stroke-width="2"/>
        <rect x="24" y="24" width="472" height="54" rx="10" fill="#17365D"/>
        <text x="44" y="57" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="18" font-weight="bold">BUKTI TRANSFER M-BANKING BCA — BERHASIL</text>
        <text x="44" y="110" fill="#687386" font-family="Arial, sans-serif" font-size="13">Tanggal Transaksi: 04 Desember 2026 • 09:42 WIB</text>
        <text x="44" y="142" fill="#263238" font-family="Arial, sans-serif" font-size="14" font-weight="bold">Rekening Tujuan: BCA 238-091-8842 (CV Rencang RentCAR)</text>
        <text x="44" y="172" fill="#263238" font-family="Arial, sans-serif" font-size="14">Pengirim: MAULANA YUSUF</text>
        <text x="44" y="202" fill="#263238" font-family="Arial, sans-serif" font-size="14">Berita: Sewa Avanza AT + Sopir 2 Bulan (#PM-2026-0108)</text>
        <rect x="44" y="226" width="432" height="64" rx="10" fill="#ECFDF5" stroke="#27966A"/>
        <text x="64" y="252" fill="#27966A" font-family="Arial, sans-serif" font-size="12" font-weight="bold">NOMINAL PEMBAYARAN LUNAS</text>
        <text x="64" y="276" fill="#17365D" font-family="Arial, sans-serif" font-size="22" font-weight="bold">Rp 20.000.000</text>
      </svg>`
    );

  // =========================================================================
  // OFFICIAL 32 VEHICLES DATASET (Exact Match to Prompt Section 4)
  // =========================================================================
  const INITIAL_FLEET = [
    // TOYOTA (1-9)
    { id_mobil: 1, brand: "Toyota", model: "Grand New Avanza", nama_mobil: "Toyota Grand New Avanza", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { MT: 6500000, AT: 7000000 }, status: "Tersedia", photo: "assets/vehicles/car_01.jpg" },
    { id_mobil: 2, brand: "Toyota", model: "All New Veloz", nama_mobil: "Toyota All New Veloz", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { AT: 8000000 }, status: "Tersedia", photo: "assets/vehicles/car_02.jpg" },
    { id_mobil: 3, brand: "Toyota", model: "Innova Zenix G Hybrid", nama_mobil: "Toyota Innova Zenix G Hybrid", jenis: "MPV", seats: 7, fuel: "Hybrid", prices: { AT: 13500000 }, status: "Tersedia", photo: "assets/vehicles/car_03.jpg" },
    { id_mobil: 4, brand: "Toyota", model: "Innova Reborn Facelift", nama_mobil: "Toyota Innova Reborn Facelift", jenis: "MPV", seats: 7, fuel: "Diesel", prices: { MT: 9500000, AT: 10000000 }, status: "Tersedia", photo: "assets/vehicles/car_04.jpg" },
    { id_mobil: 5, brand: "Toyota", model: "Agya", nama_mobil: "Toyota Agya", jenis: "City", seats: 5, fuel: "Bensin", prices: { AT: 5000000 }, status: "Tersedia", photo: "assets/vehicles/car_05.jpg" },
    { id_mobil: 6, brand: "Toyota", model: "New Calya", nama_mobil: "Toyota New Calya", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { AT: 6000000 }, status: "Tersedia", photo: "assets/vehicles/car_06.jpg" },
    { id_mobil: 7, brand: "Toyota", model: "Fortuner", nama_mobil: "Toyota Fortuner", jenis: "SUV", seats: 7, fuel: "Diesel", prices: { AT: 17000000 }, status: "Tersedia", photo: "assets/vehicles/car_07.jpg" },
    { id_mobil: 8, brand: "Toyota", model: "All New Alphard", nama_mobil: "Toyota All New Alphard", jenis: "Mewah", seats: 6, fuel: "Bensin", prices: { AT: 36000000 }, status: "Tersedia", photo: "assets/vehicles/car_08.jpg" },
    { id_mobil: 9, brand: "Toyota", model: "Raize", nama_mobil: "Toyota Raize", jenis: "SUV", seats: 5, fuel: "Bensin", prices: { AT: 7000000 }, status: "Tersedia", photo: "assets/vehicles/car_09.jpg" },
    // HONDA (10-14)
    { id_mobil: 10, brand: "Honda", model: "Brio", nama_mobil: "Honda Brio", jenis: "City", seats: 5, fuel: "Bensin", prices: { AT: 6000000 }, status: "Disewa", photo: "assets/vehicles/car_10.jpg" },
    { id_mobil: 11, brand: "Honda", model: "New HR-V", nama_mobil: "Honda New HR-V", jenis: "SUV", seats: 5, fuel: "Bensin", prices: { AT: 13500000 }, status: "Tersedia", photo: "assets/vehicles/car_11.jpg" },
    { id_mobil: 12, brand: "Honda", model: "BR-V", nama_mobil: "Honda BR-V", jenis: "SUV", seats: 7, fuel: "Bensin", prices: { AT: 8000000 }, status: "Tersedia", photo: "assets/vehicles/car_12.jpg" },
    { id_mobil: 13, brand: "Honda", model: "WR-V", nama_mobil: "Honda WR-V", jenis: "SUV", seats: 5, fuel: "Bensin", prices: { AT: 8000000 }, status: "Tersedia", photo: "assets/vehicles/car_13.jpg" },
    { id_mobil: 14, brand: "Honda", model: "CR-V Prestige", nama_mobil: "Honda CR-V Prestige", jenis: "SUV", seats: 7, fuel: "Bensin", prices: { AT: 17000000 }, status: "Tersedia", photo: "assets/vehicles/car_14.jpg" },
    // DAIHATSU (15-18)
    { id_mobil: 15, brand: "Daihatsu", model: "All New Xenia", nama_mobil: "Daihatsu All New Xenia", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { AT: 7000000 }, status: "Tersedia", photo: "assets/vehicles/car_15.jpg" },
    { id_mobil: 16, brand: "Daihatsu", model: "Sigra", nama_mobil: "Daihatsu Sigra", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { AT: 6000000 }, status: "Tersedia", photo: "assets/vehicles/car_16.jpg" },
    { id_mobil: 17, brand: "Daihatsu", model: "Ayla", nama_mobil: "Daihatsu Ayla", jenis: "City", seats: 5, fuel: "Bensin", prices: { AT: 5000000 }, status: "Tersedia", photo: "assets/vehicles/car_17.jpg" },
    { id_mobil: 18, brand: "Daihatsu", model: "All New Terios", nama_mobil: "Daihatsu All New Terios", jenis: "SUV", seats: 7, fuel: "Bensin", prices: { AT: 8000000 }, status: "Tersedia", photo: "assets/vehicles/car_18.jpg" },
    // MITSUBISHI (19-22)
    { id_mobil: 19, brand: "Mitsubishi", model: "Xpander New Facelift", nama_mobil: "Mitsubishi Xpander New Facelift", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { AT: 8000000 }, status: "Tersedia", photo: "assets/vehicles/car_19.jpg" },
    { id_mobil: 20, brand: "Mitsubishi", model: "Xpander Cross", nama_mobil: "Mitsubishi Xpander Cross", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { AT: 10000000 }, status: "Tersedia", photo: "assets/vehicles/car_20.jpg" },
    { id_mobil: 21, brand: "Mitsubishi", model: "Pajero Sport", nama_mobil: "Mitsubishi Pajero Sport", jenis: "SUV", seats: 7, fuel: "Bensin", prices: { AT: 17000000 }, status: "Tersedia", photo: "assets/vehicles/car_21.jpg" },
    { id_mobil: 22, brand: "Mitsubishi", model: "Xforce", nama_mobil: "Mitsubishi Xforce", jenis: "SUV", seats: 5, fuel: "Bensin", prices: { AT: 13500000 }, status: "Tersedia", photo: "assets/vehicles/car_22.jpg" },
    // SUZUKI (23-25)
    { id_mobil: 23, brand: "Suzuki", model: "All New Ertiga", nama_mobil: "Suzuki All New Ertiga", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { AT: 7000000 }, status: "Tersedia", photo: "assets/vehicles/car_23.jpg" },
    { id_mobil: 24, brand: "Suzuki", model: "XL7", nama_mobil: "Suzuki XL7", jenis: "SUV", seats: 7, fuel: "Bensin", prices: { AT: 8000000 }, status: "Tersedia", photo: "assets/vehicles/car_24.jpg" },
    { id_mobil: 25, brand: "Suzuki", model: "Jimny", nama_mobil: "Suzuki Jimny", jenis: "SUV", seats: 4, fuel: "Bensin", prices: { AT: 17000000 }, status: "Tersedia", photo: "assets/vehicles/car_25.jpg" },
    // HYUNDAI (26-28)
    { id_mobil: 26, brand: "Hyundai", model: "Stargazer", nama_mobil: "Hyundai Stargazer", jenis: "MPV", seats: 7, fuel: "Bensin", prices: { AT: 8000000 }, status: "Tersedia", photo: "assets/vehicles/car_26.jpg" },
    { id_mobil: 27, brand: "Hyundai", model: "Creta", nama_mobil: "Hyundai Creta", jenis: "SUV", seats: 5, fuel: "Bensin", prices: { AT: 10000000 }, status: "Tersedia", photo: "assets/vehicles/car_27.jpg" },
    { id_mobil: 28, brand: "Hyundai", model: "Ioniq 5", nama_mobil: "Hyundai Ioniq 5", jenis: "EV", seats: 5, fuel: "Electric", prices: { AT: 17000000 }, status: "Tersedia", photo: "assets/vehicles/car_28.jpg" },
    // WULING (29-30)
    { id_mobil: 29, brand: "Wuling", model: "Air EV", nama_mobil: "Wuling Air EV", jenis: "EV", seats: 4, fuel: "Electric", prices: { AT: 10000000 }, status: "Tersedia", photo: "assets/vehicles/car_29.jpg" },
    { id_mobil: 30, brand: "Wuling", model: "Binguo EV", nama_mobil: "Wuling Binguo EV", jenis: "EV", seats: 5, fuel: "Electric", prices: { AT: 10000000 }, status: "Tersedia", photo: "assets/vehicles/car_30.jpg" },
    // BYD (31-32)
    { id_mobil: 31, brand: "BYD", model: "Atto 1", nama_mobil: "BYD Atto 1", jenis: "EV", seats: 5, fuel: "Electric", prices: { AT: 10000000 }, status: "Tersedia", photo: "assets/vehicles/car_31.jpg" },
    { id_mobil: 32, brand: "BYD", model: "M6", nama_mobil: "BYD M6", jenis: "EV", seats: 7, fuel: "Electric", prices: { AT: 13500000 }, status: "Tersedia", photo: "assets/vehicles/car_32.jpg" }
  ].map((m) => {
    const transKeys = Object.keys(m.prices);
    return {
      ...m,
      spesifikasi: `${m.seats} Seat • ${m.fuel} • ${transKeys.join(" / ")}`,
      harga_sewa: Math.min(...Object.values(m.prices))
    };
  });

  // =========================================================================
  // INITIAL USERS (Class: User — Exactly 3 Roles: Pelanggan, Admin, Petugas/Pemilik)
  // =========================================================================
  const INITIAL_USERS = [
    {
      id_user: 1,
      username: "admin",
      nama: "Keane Dylan Fashshal Khair",
      email: "admin@rencangrentcar.id",
      telepon: "0811-2850-088",
      alamat: "Jl. Kusuma Bangsa No. 45, Kota Pekalongan",
      password: "Admin123!",
      role: "Admin"
    },
    {
      id_user: 2,
      username: "petugas",
      nama: "Guntur Budi Pratama",
      email: "petugas@rencangrentcar.id",
      telepon: "0811-2850-137",
      alamat: "Jl. Kusuma Bangsa No. 45, Kota Pekalongan",
      password: "Petugas123!",
      role: "Petugas/Pemilik"
    },
    {
      id_user: 104,
      username: "maulana",
      nama: "Maulana Yusuf",
      email: "maulana.yusuf@pelanggan.id",
      telepon: "0812-3456-7890",
      alamat: "Jl. Hayam Wuruk No. 18, Pekalongan Timur, Kota Pekalongan",
      password: "Pelanggan123!",
      role: "Pelanggan"
    },
    {
      id_user: 105,
      username: "siti",
      nama: "Siti Rahmawati",
      email: "siti.rahma@email.id",
      telepon: "0813-8821-9044",
      alamat: "Jl. Raya Kajen No. 12, Kabupaten Pekalongan",
      password: "Pelanggan123!",
      role: "Pelanggan"
    },
    {
      id_user: 106,
      username: "budi",
      nama: "Budi Santoso",
      email: "budi.santoso@email.id",
      telepon: "0857-4120-3319",
      alamat: "Jl. Dr. Cipto No. 9, Pekalongan Barat, Kota Pekalongan",
      password: "Pelanggan123!",
      role: "Pelanggan"
    }
  ];

  // =========================================================================
  // INITIAL BOOKINGS, PAYMENTS & RETURNS (Classes: Pemesanan, Pembayaran, Pengembalian)
  // =========================================================================
  const INITIAL_PEMESANAN = [
    {
      id_pemesanan: "PM-2026-0108",
      id_user: 104,
      nama_pelanggan: "Maulana Yusuf",
      telepon_pelanggan: "0812-3456-7890",
      alamat_pelanggan: "Jl. Hayam Wuruk No. 18, Pekalongan Timur, Kota Pekalongan",
      id_mobil: 1,
      nama_mobil: "Toyota Grand New Avanza",
      transmisi: "AT",
      tanggal_mulai: "2027-01-01",
      tanggal_selesai: "2027-03-01",
      durasi_bulan: 2,
      jenis_layanan: "Dengan Sopir",
      harga_mobil_bulanan: 7000000,
      biaya_sopir_bulanan: 3000000,
      total_biaya: 20000000,
      status_pemesanan: "Menunggu Verifikasi",
      handover_date: null,
      handover_condition: null
    },
    {
      id_pemesanan: "PM-2026-0107",
      id_user: 105,
      nama_pelanggan: "Siti Rahmawati",
      telepon_pelanggan: "0813-8821-9044",
      alamat_pelanggan: "Jl. Raya Kajen No. 12, Kabupaten Pekalongan",
      id_mobil: 3,
      nama_mobil: "Toyota Innova Zenix G Hybrid",
      transmisi: "AT",
      tanggal_mulai: "2027-02-01",
      tanggal_selesai: "2027-03-01",
      durasi_bulan: 1,
      jenis_layanan: "Lepas Kunci",
      harga_mobil_bulanan: 13500000,
      biaya_sopir_bulanan: 0,
      total_biaya: 13500000,
      status_pemesanan: "Terkonfirmasi",
      handover_date: null,
      handover_condition: null
    },
    {
      id_pemesanan: "PM-2026-0106",
      id_user: 106,
      nama_pelanggan: "Budi Santoso",
      telepon_pelanggan: "0857-4120-3319",
      alamat_pelanggan: "Jl. Dr. Cipto No. 9, Pekalongan Barat, Kota Pekalongan",
      id_mobil: 10,
      nama_mobil: "Honda Brio",
      transmisi: "AT",
      tanggal_mulai: "2026-12-01",
      tanggal_selesai: "2027-01-01",
      durasi_bulan: 1,
      jenis_layanan: "Lepas Kunci",
      harga_mobil_bulanan: 6000000,
      biaya_sopir_bulanan: 0,
      total_biaya: 6000000,
      status_pemesanan: "Sedang Disewa",
      handover_date: "2026-12-01",
      handover_condition: "Bodi mulus, STNK lengkap, BBM penuh (KM 21.400)"
    },
    {
      id_pemesanan: "PM-2026-0081",
      id_user: 104,
      nama_pelanggan: "Maulana Yusuf",
      telepon_pelanggan: "0812-3456-7890",
      alamat_pelanggan: "Jl. Hayam Wuruk No. 18, Pekalongan Timur, Kota Pekalongan",
      id_mobil: 19,
      nama_mobil: "Mitsubishi Xpander New Facelift",
      transmisi: "AT",
      tanggal_mulai: "2026-10-01",
      tanggal_selesai: "2026-11-01",
      durasi_bulan: 1,
      jenis_layanan: "Dengan Sopir",
      harga_mobil_bulanan: 8000000,
      biaya_sopir_bulanan: 3000000,
      total_biaya: 11000000,
      status_pemesanan: "Selesai",
      handover_date: "2026-10-01",
      handover_condition: "Kondisi prima siap jalan"
    }
  ];

  const INITIAL_PEMBAYARAN = [
    {
      id_pembayaran: "BYR-2026-208",
      id_pemesanan: "PM-2026-0108",
      tanggal_pembayaran: "2026-12-04",
      jumlah: 20000000,
      bukti_pembayaran: SAMPLE_RECEIPT_URI,
      nama_file_bukti: "bukti_transfer_bca_maulana_20jt.svg",
      status_pembayaran: "Menunggu Verifikasi"
    },
    {
      id_pembayaran: "BYR-2026-207",
      id_pemesanan: "PM-2026-0107",
      tanggal_pembayaran: "2026-12-03",
      jumlah: 13500000,
      bukti_pembayaran: SAMPLE_RECEIPT_URI,
      nama_file_bukti: "bukti_transfer_siti_13_5jt.svg",
      status_pembayaran: "Terverifikasi Lunas"
    },
    {
      id_pembayaran: "BYR-2026-206",
      id_pemesanan: "PM-2026-0106",
      tanggal_pembayaran: "2026-11-29",
      jumlah: 6000000,
      bukti_pembayaran: SAMPLE_RECEIPT_URI,
      nama_file_bukti: "bukti_transfer_budi_6jt.svg",
      status_pembayaran: "Terverifikasi Lunas"
    },
    {
      id_pembayaran: "BYR-2026-181",
      id_pemesanan: "PM-2026-0081",
      tanggal_pembayaran: "2026-09-29",
      jumlah: 11000000,
      bukti_pembayaran: SAMPLE_RECEIPT_URI,
      nama_file_bukti: "bukti_transfer_maulana_xpander.svg",
      status_pembayaran: "Terverifikasi Lunas"
    }
  ];

  const INITIAL_PENGEMBALIAN = [
    {
      id_pengembalian: "KMB-2026-051",
      id_pemesanan: "PM-2026-0081",
      id_mobil: 19,
      tanggal_pengembalian: "2026-11-01",
      kondisi_mobil: "Bodi mulus, mesin baik, kabin bersih, BBM penuh",
      status_pengembalian: "Selesai Tepat Waktu"
    }
  ];

  function createInitialState() {
    return {
      settings: {
        biayaSopirBulanan: 3000000
      },
      users: INITIAL_USERS,
      mobil: INITIAL_FLEET,
      pemesanan: INITIAL_PEMESANAN,
      pembayaran: INITIAL_PEMBAYARAN,
      pengembalian: INITIAL_PENGEMBALIAN
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) {
        const init = createInitialState();
        localStorage.setItem(DB_KEY, JSON.stringify(init));
        return init;
      }
      return JSON.parse(raw);
    } catch (e) {
      const init = createInitialState();
      localStorage.setItem(DB_KEY, JSON.stringify(init));
      return init;
    }
  }

  function saveDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  // =========================================================================
  // STORE PUBLIC API (Methods aligned with 5 UML Classes)
  // =========================================================================
  const RencangStore = {
    SAMPLE_RECEIPT_URI,

    getDB() {
      return loadDB();
    },

    resetDemoData() {
      const init = createInitialState();
      saveDB(init);
      return init;
    },

    getDriverFee() {
      return loadDB().settings.biayaSopirBulanan || 3000000;
    },

    setDriverFee(newFee) {
      const db = loadDB();
      db.settings.biayaSopirBulanan = Math.max(0, Number(newFee) || 0);
      saveDB(db);
      return db.settings.biayaSopirBulanan;
    },

    // --- CLASS 1: USER (registrasi, login, logout) ---
    getCurrentUser() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        const session = JSON.parse(raw);
        const db = loadDB();
        return db.users.find((u) => u.id_user === session.id_user) || null;
      } catch (e) {
        return null;
      }
    },

    login(identifier, password, portalType /* 'customer' | 'staff' */) {
      const db = loadDB();
      const q = String(identifier || "").trim().toLowerCase();
      const user = db.users.find(
        (u) =>
          (u.email.toLowerCase() === q || (u.username && u.username.toLowerCase() === q)) &&
          u.password === password
      );
      if (!user) {
        return { ok: false, error: "Email/username atau password tidak sesuai." };
      }
      if (portalType === "customer" && user.role !== "Pelanggan") {
        return {
          ok: false,
          error: "Akun staf tidak dapat login melalui portal pelanggan. Gunakan halaman /admin/login."
        };
      }
      if (portalType === "staff" && user.role === "Pelanggan") {
        return {
          ok: false,
          error: "Akses ditolak: Akun Pelanggan tidak diizinkan mengakses portal internal staf (/admin/login)."
        };
      }
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ id_user: user.id_user, role: user.role, loginAt: new Date().toISOString() })
      );
      return { ok: true, user };
    },

    logout() {
      localStorage.removeItem(SESSION_KEY);
    },

    registrasi({ nama, email, telepon, alamat, password }) {
      const db = loadDB();
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: "Email sudah terdaftar. Silakan gunakan email lain atau login." };
      }
      const nextId = db.users.reduce((m, u) => Math.max(m, u.id_user), 100) + 1;
      const username = cleanEmail.split("@")[0];
      const newUser = {
        id_user: nextId,
        username,
        nama: nama.trim(),
        email: cleanEmail,
        telepon: telepon.trim(),
        alamat: alamat.trim(),
        password,
        role: "Pelanggan"
      };
      db.users.push(newUser);
      saveDB(db);
      return { ok: true, user: newUser };
    },

    updateUser(id_user, updates) {
      const db = loadDB();
      const idx = db.users.findIndex((u) => u.id_user === Number(id_user));
      if (idx === -1) return { ok: false, error: "Pengguna tidak ditemukan." };
      db.users[idx] = { ...db.users[idx], ...updates };
      saveDB(db);
      return { ok: true, user: db.users[idx] };
    },

    getCustomers() {
      return loadDB().users.filter((u) => u.role === "Pelanggan");
    },

    // --- CLASS 2: MOBIL (tambahMobil, ubahMobil, hapusMobil, cekKetersediaan) ---
    getFleet() {
      return loadDB().mobil;
    },

    getVehicleById(id_mobil) {
      return loadDB().mobil.find((m) => m.id_mobil === Number(id_mobil)) || null;
    },

    tambahMobil(carData) {
      const db = loadDB();
      const nextId = db.mobil.reduce((m, c) => Math.max(m, c.id_mobil), 0) + 1;
      const prices = {};
      if (carData.priceMT) prices.MT = Number(carData.priceMT);
      if (carData.priceAT) prices.AT = Number(carData.priceAT);
      if (!Object.keys(prices).length) prices.AT = Number(carData.harga_sewa || 6000000);
      const transKeys = Object.keys(prices);
      const nama_mobil = `${carData.brand} ${carData.model}`.trim();
      const newCar = {
        id_mobil: nextId,
        brand: carData.brand,
        model: carData.model,
        nama_mobil,
        jenis: carData.jenis || "MPV",
        seats: Number(carData.seats) || 7,
        fuel: carData.fuel || "Bensin",
        prices,
        spesifikasi: `${carData.seats} Seat • ${carData.fuel} • ${transKeys.join(" / ")}`,
        harga_sewa: Math.min(...Object.values(prices)),
        status: carData.status || "Tersedia",
        photo: carData.photo || "assets/vehicles/car_01.jpg"
      };
      db.mobil.push(newCar);
      saveDB(db);
      return { ok: true, mobil: newCar };
    },

    ubahMobil(id_mobil, updates) {
      const db = loadDB();
      const idx = db.mobil.findIndex((m) => m.id_mobil === Number(id_mobil));
      if (idx === -1) return { ok: false, error: "Kendaraan tidak ditemukan." };
      const cur = db.mobil[idx];
      const prices = updates.prices || cur.prices;
      const brand = updates.brand !== undefined ? updates.brand : cur.brand;
      const model = updates.model !== undefined ? updates.model : cur.model;
      const seats = updates.seats !== undefined ? Number(updates.seats) : cur.seats;
      const fuel = updates.fuel !== undefined ? updates.fuel : cur.fuel;
      const jenis = updates.jenis !== undefined ? updates.jenis : cur.jenis;
      const status = updates.status !== undefined ? updates.status : cur.status;
      const transKeys = Object.keys(prices);
      db.mobil[idx] = {
        ...cur,
        ...updates,
        brand,
        model,
        nama_mobil: `${brand} ${model}`.trim(),
        jenis,
        seats,
        fuel,
        prices,
        spesifikasi: `${seats} Seat • ${fuel} • ${transKeys.join(" / ")}`,
        harga_sewa: Math.min(...Object.values(prices)),
        status
      };
      saveDB(db);
      return { ok: true, mobil: db.mobil[idx] };
    },

    hapusMobil(id_mobil) {
      const db = loadDB();
      db.mobil = db.mobil.filter((m) => m.id_mobil !== Number(id_mobil));
      saveDB(db);
      return { ok: true };
    },

    cekKetersediaan(id_mobil, tanggal_mulai, tanggal_selesai, excludeId = null) {
      const db = loadDB();
      const car = db.mobil.find((m) => m.id_mobil === Number(id_mobil));
      if (!car) return { available: false, reason: "Kendaraan tidak ditemukan." };
      if (car.status === "Perawatan") {
        return { available: false, reason: "Kendaraan sedang dalam jadwal perawatan berkala." };
      }
      if (!tanggal_mulai || !tanggal_selesai) {
        return { available: true, reason: "Tersedia untuk dipesan." };
      }
      if (tanggal_selesai <= tanggal_mulai) {
        return { available: false, reason: "Tanggal selesai harus setelah tanggal mulai sewa." };
      }
      // Prevent clashing with confirmed or active bookings
      const clash = db.pemesanan.find((b) => {
        if (b.id_mobil !== Number(id_mobil)) return false;
        if (excludeId && b.id_pemesanan === excludeId) return false;
        if (!["Terkonfirmasi", "Sedang Disewa"].includes(b.status_pemesanan)) return false;
        return !(tanggal_selesai <= b.tanggal_mulai || tanggal_mulai >= b.tanggal_selesai);
      });
      if (clash) {
        return {
          available: false,
          reason: `Jadwal bertabrakan dengan pemesanan terkonfirmasi (${clash.id_pemesanan}) pada periode ${clash.tanggal_mulai} s/d ${clash.tanggal_selesai}.`,
          clash
        };
      }
      return {
        available: true,
        reason: `Unit ${car.nama_mobil} TERSEDIA pada periode ${tanggal_mulai} s/d ${tanggal_selesai}. Tidak ada jadwal bertabrakan.`
      };
    },

    // --- CLASS 3: PEMESANAN (hitungBiaya, buatPemesanan, ubahStatus) ---
    hitungDurasiBulan(tanggal_mulai, tanggal_selesai) {
      if (!tanggal_mulai || !tanggal_selesai) return 1;
      const d1 = new Date(tanggal_mulai + "T00:00:00");
      const d2 = new Date(tanggal_selesai + "T00:00:00");
      const diffDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      if (diffDays <= 0) return 0;
      return Math.max(1, Math.ceil(diffDays / 30));
    },

    hitungBiaya(id_mobil, transmisi, jenis_layanan, durasi_bulan) {
      const db = loadDB();
      const car = db.mobil.find((m) => m.id_mobil === Number(id_mobil));
      if (!car) return { hargaMobilBulanan: 0, biayaSopirBulanan: 0, durasiBulan: 1, totalBiaya: 0 };
      const hargaMobilBulanan = car.prices[transmisi] || car.harga_sewa;
      const biayaSopirBulanan =
        jenis_layanan === "Dengan Sopir" ? Number(db.settings.biayaSopirBulanan || 3000000) : 0;
      const durasi = Math.max(1, Number(durasi_bulan) || 1);
      const totalBiaya = (hargaMobilBulanan + biayaSopirBulanan) * durasi;
      return {
        hargaMobilBulanan,
        biayaSopirBulanan,
        subtotalBulanan: hargaMobilBulanan + biayaSopirBulanan,
        durasiBulan: durasi,
        totalBiaya
      };
    },

    buatPemesanan(payload) {
      const db = loadDB();
      const check = this.cekKetersediaan(payload.id_mobil, payload.tanggal_mulai, payload.tanggal_selesai);
      if (!check.available) {
        return { ok: false, error: check.reason };
      }
      const durasi = Number(payload.durasi_bulan) || this.hitungDurasiBulan(payload.tanggal_mulai, payload.tanggal_selesai);
      if (durasi < 1) {
        return { ok: false, error: "Durasi minimal penyewaan adalah 1 bulan." };
      }
      const calc = this.hitungBiaya(payload.id_mobil, payload.transmisi, payload.jenis_layanan, durasi);
      const car = db.mobil.find((m) => m.id_mobil === Number(payload.id_mobil));
      const nextNum = 109 + db.pemesanan.length;
      const id_pemesanan = `PM-2026-0${nextNum}`;
      const booking = {
        id_pemesanan,
        id_user: payload.id_user,
        nama_pelanggan: payload.nama_pelanggan,
        telepon_pelanggan: payload.telepon_pelanggan,
        alamat_pelanggan: payload.alamat_pelanggan,
        id_mobil: car.id_mobil,
        nama_mobil: car.nama_mobil,
        transmisi: payload.transmisi,
        tanggal_mulai: payload.tanggal_mulai,
        tanggal_selesai: payload.tanggal_selesai,
        durasi_bulan: calc.durasiBulan,
        jenis_layanan: payload.jenis_layanan,
        harga_mobil_bulanan: calc.hargaMobilBulanan,
        biaya_sopir_bulanan: calc.biayaSopirBulanan,
        total_biaya: calc.totalBiaya,
        status_pemesanan: "Menunggu Pembayaran",
        handover_date: null,
        handover_condition: null
      };
      db.pemesanan.unshift(booking);

      // Create initial Pembayaran record
      db.pembayaran.unshift({
        id_pembayaran: `BYR-2026-${209 + db.pembayaran.length}`,
        id_pemesanan,
        tanggal_pembayaran: null,
        jumlah: calc.totalBiaya,
        bukti_pembayaran: null,
        nama_file_bukti: null,
        status_pembayaran: "Belum Dibayar"
      });

      saveDB(db);
      return { ok: true, pemesanan: booking };
    },

    ubahStatusPemesanan(id_pemesanan, newStatus) {
      const db = loadDB();
      const bk = db.pemesanan.find((b) => b.id_pemesanan === id_pemesanan);
      if (!bk) return { ok: false, error: "Pemesanan tidak ditemukan." };
      if (newStatus === "Terkonfirmasi") {
        const check = this.cekKetersediaan(bk.id_mobil, bk.tanggal_mulai, bk.tanggal_selesai, bk.id_pemesanan);
        if (!check.available) {
          return { ok: false, error: check.reason };
        }
      }
      bk.status_pemesanan = newStatus;
      saveDB(db);
      return { ok: true, pemesanan: bk };
    },

    catatPenyerahan(id_pemesanan, { handover_date, handover_condition }) {
      const db = loadDB();
      const bk = db.pemesanan.find((b) => b.id_pemesanan === id_pemesanan);
      if (!bk) return { ok: false, error: "Pemesanan tidak ditemukan." };
      bk.handover_date = handover_date;
      bk.handover_condition = handover_condition;
      bk.status_pemesanan = "Sedang Disewa";
      const car = db.mobil.find((m) => m.id_mobil === bk.id_mobil);
      if (car) car.status = "Disewa";
      saveDB(db);
      return { ok: true, pemesanan: bk };
    },

    // --- CLASS 4: PEMBAYARAN (unggahBukti, verifikasiPembayaran) ---
    getPaymentByBooking(id_pemesanan) {
      return loadDB().pembayaran.find((p) => p.id_pemesanan === id_pemesanan) || null;
    },

    unggahBukti(id_pemesanan, { tanggal_pembayaran, bukti_pembayaran, nama_file_bukti }) {
      const db = loadDB();
      let pay = db.pembayaran.find((p) => p.id_pemesanan === id_pemesanan);
      const bk = db.pemesanan.find((b) => b.id_pemesanan === id_pemesanan);
      if (!bk) return { ok: false, error: "Pemesanan tidak ditemukan." };
      if (!pay) {
        pay = {
          id_pembayaran: `BYR-2026-${210 + db.pembayaran.length}`,
          id_pemesanan,
          jumlah: bk.total_biaya
        };
        db.pembayaran.unshift(pay);
      }
      pay.tanggal_pembayaran = tanggal_pembayaran || new Date().toISOString().slice(0, 10);
      pay.bukti_pembayaran = bukti_pembayaran;
      pay.nama_file_bukti = nama_file_bukti || "bukti_pembayaran.jpg";
      pay.status_pembayaran = "Menunggu Verifikasi";
      if (bk.status_pemesanan === "Menunggu Pembayaran") {
        bk.status_pemesanan = "Menunggu Verifikasi";
      }
      saveDB(db);
      return { ok: true, pembayaran: pay };
    },

    verifikasiPembayaran(id_pembayaran, status_pembayaran) {
      const db = loadDB();
      const pay = db.pembayaran.find((p) => p.id_pembayaran === id_pembayaran);
      if (!pay) return { ok: false, error: "Data pembayaran tidak ditemukan." };
      pay.status_pembayaran = status_pembayaran;
      const bk = db.pemesanan.find((b) => b.id_pemesanan === pay.id_pemesanan);
      if (bk) {
        if (status_pembayaran === "Terverifikasi Lunas" && bk.status_pemesanan === "Menunggu Verifikasi") {
          bk.status_pemesanan = "Terkonfirmasi";
        } else if (status_pembayaran === "Ditolak") {
          bk.status_pemesanan = "Pembayaran Ditolak";
        }
      }
      saveDB(db);
      return { ok: true, pembayaran: pay };
    },

    // --- CLASS 5: PENGEMBALIAN (catatPengembalian, perbaruiStatusMobil) ---
    catatPengembalian({ id_pemesanan, tanggal_pengembalian, kondisi_mobil, status_pengembalian, status_mobil_baru }) {
      const db = loadDB();
      const bk = db.pemesanan.find((b) => b.id_pemesanan === id_pemesanan);
      if (!bk) return { ok: false, error: "Data penyewaan tidak ditemukan." };
      bk.status_pemesanan = "Selesai";

      const ret = {
        id_pengembalian: `KMB-2026-0${52 + db.pengembalian.length}`,
        id_pemesanan,
        id_mobil: bk.id_mobil,
        tanggal_pengembalian,
        kondisi_mobil,
        status_pengembalian: status_pengembalian || "Selesai Tepat Waktu"
      };
      db.pengembalian.unshift(ret);

      const car = db.mobil.find((m) => m.id_mobil === bk.id_mobil);
      if (car) {
        car.status = status_mobil_baru || "Tersedia";
      }
      saveDB(db);
      return { ok: true, pengembalian: ret };
    }
  };

  window.RencangStore = RencangStore;
})(window);
