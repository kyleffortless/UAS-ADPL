(function () {
  "use strict";

  RencangUI.renderNavbar("catalog");
  RencangUI.renderFooter();

  const driverFee = RencangStore.getDriverFee();
  const bannerFee = document.getElementById("catalog-banner-fee");
  const metaFee = document.getElementById("catalog-meta-fee");
  if (bannerFee) bannerFee.textContent = `+${RencangUI.formatRupiah(driverFee)}/bulan`;
  if (metaFee) metaFee.textContent = `+${RencangUI.formatRupiah(driverFee)}/bln`;

  const state = {
    q: "",
    cat: "Semua",
    seats: "Semua",
    tr: "Semua",
    maxPrice: 36000000,
    sort: "default"
  };

  // Pre-populate from URL query params (from Landing Page quick search)
  const params = new URLSearchParams(window.location.search);
  if (params.get("q")) state.q = params.get("q");
  if (params.get("cat")) state.cat = params.get("cat");
  if (params.get("seats")) state.seats = params.get("seats");
  if (params.get("tr")) state.tr = params.get("tr");

  const searchInput = document.getElementById("filter-search");
  const transSelect = document.getElementById("filter-transmission");
  const sortSelect = document.getElementById("filter-sort");
  const priceSlider = document.getElementById("filter-max-price");
  const priceLabel = document.getElementById("price-slider-label");
  const countText = document.getElementById("catalog-count-text");
  const grid = document.getElementById("catalog-fleet-grid");
  const emptyState = document.getElementById("catalog-empty-state");

  // Adapt slider max if Admin added/edited higher priced vehicle
  const allFleet = RencangStore.getFleet();
  const highestPrice = Math.max(
    36000000,
    ...allFleet.flatMap((c) => Object.values(c.prices))
  );
  priceSlider.max = String(highestPrice);
  state.maxPrice = highestPrice;
  priceSlider.value = String(highestPrice);

  function syncControlsFromState() {
    searchInput.value = state.q;
    transSelect.value = state.tr;
    sortSelect.value = state.sort;
    priceSlider.value = String(state.maxPrice);
    priceLabel.textContent = `Rp0 – ${RencangUI.formatRupiah(state.maxPrice)}`;

    document.querySelectorAll("#category-pills .filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-cat") === state.cat);
    });
    document.querySelectorAll("#seat-pills .filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-seats") === state.seats);
    });
  }

  function getMatchingPriceForCar(car) {
    if (state.tr === "MT") return car.prices.MT || Infinity;
    if (state.tr === "AT") return car.prices.AT || Infinity;
    return Math.min(...Object.values(car.prices));
  }

  function renderCatalog() {
    const fleet = RencangStore.getFleet();
    const qLower = state.q.trim().toLowerCase();

    let filtered = fleet.filter((car) => {
      if (qLower) {
        const hay = `${car.nama_mobil} ${car.brand} ${car.model} ${car.jenis} ${car.fuel}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      if (state.cat !== "Semua" && car.jenis !== state.cat) return false;
      if (state.seats !== "Semua" && String(car.seats) !== String(state.seats)) return false;
      if (state.tr === "MT" && !car.prices.MT) return false;
      if (state.tr === "AT" && !car.prices.AT) return false;

      const effectivePrice = getMatchingPriceForCar(car);
      if (effectivePrice > state.maxPrice) return false;
      return true;
    });

    if (state.sort === "asc") {
      filtered = [...filtered].sort((a, b) => getMatchingPriceForCar(a) - getMatchingPriceForCar(b));
    } else if (state.sort === "desc") {
      filtered = [...filtered].sort((a, b) => getMatchingPriceForCar(b) - getMatchingPriceForCar(a));
    }

    countText.textContent = `Menampilkan ${filtered.length} armada`;

    if (filtered.length === 0) {
      grid.style.display = "none";
      emptyState.style.display = "block";
    } else {
      emptyState.style.display = "none";
      grid.style.display = "grid";
      grid.innerHTML = filtered
        .map((car) => RencangUI.renderVehicleCardHTML(car, driverFee, "./"))
        .join("");
    }
  }

  searchInput.addEventListener("input", () => {
    state.q = searchInput.value;
    renderCatalog();
  });

  transSelect.addEventListener("change", () => {
    state.tr = transSelect.value;
    renderCatalog();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    renderCatalog();
  });

  priceSlider.addEventListener("input", () => {
    state.maxPrice = Number(priceSlider.value);
    priceLabel.textContent = `Rp0 – ${RencangUI.formatRupiah(state.maxPrice)}`;
    renderCatalog();
  });

  document.querySelectorAll("#category-pills .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.cat = btn.getAttribute("data-cat");
      syncControlsFromState();
      renderCatalog();
    });
  });

  document.querySelectorAll("#seat-pills .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.seats = btn.getAttribute("data-seats");
      syncControlsFromState();
      renderCatalog();
    });
  });

  function resetAllFilters() {
    state.q = "";
    state.cat = "Semua";
    state.seats = "Semua";
    state.tr = "Semua";
    state.maxPrice = highestPrice;
    state.sort = "default";
    syncControlsFromState();
    renderCatalog();
  }

  document.getElementById("btn-reset-filter").addEventListener("click", resetAllFilters);
  document.getElementById("btn-empty-reset").addEventListener("click", resetAllFilters);

  syncControlsFromState();
  renderCatalog();
})();
