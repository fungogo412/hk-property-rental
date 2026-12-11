/**
 * 前台租盤網站主程式 (app.js)
 */
(function () {
  const Store = window.RentalStore;

  const state = {
    config: Store.getConfig(),
    listings: [],
    mainTab: "住宅", // 預設優先顯示住宅；可切換至「商鋪」
    region: "全部",
    unitType: "全部",
    leaseType: "全部", // 商鋪專用：全部 / 長租鋪 / 短租鋪
    priceRange: "all",
    sort: "latest",
    search: "",
    hideRented: false,
    activeListingId: null
  };

  // DOM 參照
  const el = {
    headerSiteName: document.getElementById("headerSiteName"),
    headerSiteSub: document.getElementById("headerSiteSub"),
    heroOfficeHours: document.getElementById("heroOfficeHours"),
    heroTitle: document.getElementById("heroTitle"),
    heroDescription: document.getElementById("heroDescription"),
    footerSiteName: document.getElementById("footerSiteName"),
    footerContactName: document.getElementById("footerContactName"),
    headerWhatsAppBtn: document.getElementById("headerWhatsAppBtn"),
    floatingWhatsAppBtn: document.getElementById("floatingWhatsAppBtn"),
    footerWhatsAppLink: document.getElementById("footerWhatsAppLink"),
    mainModeTabs: document.getElementById("mainModeTabs"),
    tabCountResidential: document.getElementById("tabCountResidential"),
    tabCountShop: document.getElementById("tabCountShop"),
    stat1Value: document.getElementById("stat1Value"),
    stat1Label: document.getElementById("stat1Label"),
    stat2Value: document.getElementById("stat2Value"),
    stat2Label: document.getElementById("stat2Label"),
    stat3Value: document.getElementById("stat3Value"),
    stat3Label: document.getElementById("stat3Label"),
    stat4Value: document.getElementById("stat4Value"),
    stat4Label: document.getElementById("stat4Label"),
    regionChips: document.getElementById("regionChips"),
    leaseTypeChips: document.getElementById("leaseTypeChips"),
    unitTypeChips: document.getElementById("unitTypeChips"),
    unitTypeFilterLabel: document.getElementById("unitTypeFilterLabel"),
    colivingFilterBtn: document.getElementById("colivingFilterBtn"),
    searchInput: document.getElementById("searchInput"),
    priceSelect: document.getElementById("priceSelect"),
    sortSelect: document.getElementById("sortSelect"),
    hideRentedCheckbox: document.getElementById("hideRentedCheckbox"),
    resultsSummary: document.getElementById("resultsSummary"),
    syncDot: document.getElementById("syncDot"),
    syncText: document.getElementById("syncText"),
    refreshSyncBtn: document.getElementById("refreshSyncBtn"),
    syncErrorBanner: document.getElementById("syncErrorBanner"),
    listingsGrid: document.getElementById("listingsGrid"),
    detailModal: document.getElementById("detailModal"),
    modalHeaderMeta: document.getElementById("modalHeaderMeta"),
    modalBody: document.getElementById("modalBody"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),
    modalWhatsAppBtn: document.getElementById("modalWhatsAppBtn"),
    copyLinkBtn: document.getElementById("copyLinkBtn"),
    browseView: document.getElementById("browseView"),
    submitListingView: document.getElementById("submitListingView"),
    submitFormCard: document.getElementById("submitFormCard"),
    submitSuccessCard: document.getElementById("submitSuccessCard"),
    ownerListingForm: document.getElementById("ownerListingForm"),
    postPriceLabel: document.getElementById("postPriceLabel"),
    postPriceSuffix: document.getElementById("postPriceSuffix"),
    postPriceHint: document.getElementById("postPriceHint"),
    postPrice: document.getElementById("postPrice"),
    postAddress: document.getElementById("postAddress"),
    postPhone: document.getElementById("postPhone"),
    postNotes: document.getElementById("postNotes"),
    photoDropzone: document.getElementById("photoDropzone"),
    postPhotosInput: document.getElementById("postPhotosInput"),
    photoPreviewGrid: document.getElementById("photoPreviewGrid"),
    postSubmitBtn: document.getElementById("postSubmitBtn"),
    submitDeliveryNote: document.getElementById("submitDeliveryNote"),
    submitSummaryBox: document.getElementById("submitSummaryBox"),
    submitMailtoFallbackBtn: document.getElementById("submitMailtoFallbackBtn"),
    submitWaFollowupBtn: document.getElementById("submitWaFollowupBtn"),
    submitAnotherBtn: document.getElementById("submitAnotherBtn"),
    backToBrowseBtn: document.getElementById("backToBrowseBtn"),
    siteHeader: document.getElementById("siteHeader"),
    scrollLightBar: document.getElementById("scrollLightBar"),
    lightOrb1: document.getElementById("lightOrb1"),
    lightOrb2: document.getElementById("lightOrb2"),
    lightOrb3: document.getElementById("lightOrb3"),
    toast: document.getElementById("toast")
  };

  let uploadedPhotos = [];
  let cardRevealObserver = null;

  const WHATSAPP_ICON_SVG =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.48 0 .12 5.36.12 11.94c0 2.1.55 4.15 1.6 5.96L0 24l6.28-1.65a11.9 11.9 0 0 0 5.77 1.47h.01c6.58 0 11.94-5.36 11.94-11.94 0-3.19-1.24-6.19-3.48-8.4Zm-8.46 18.32h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.89 9.89 0 0 1-1.52-5.24c0-5.46 4.45-9.91 9.92-9.91 2.65 0 5.14 1.03 7.01 2.91a9.84 9.84 0 0 1 2.9 7.01c0 5.47-4.45 9.85-9.92 9.85Zm5.44-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg>';

  const GPHOTOS_ICON_SVG =
    '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="#EA4335" d="M12 12V3.5a4.5 4.5 0 0 1 4.5 4.5c0 2.2-2 4-4.5 4Z"/><path fill="#FBBC04" d="M12 12H3.5A4.5 4.5 0 0 1 8 7.5c2.2 0 4 2 4 4.5Z"/><path fill="#34A853" d="M12 12v8.5a4.5 4.5 0 0 1-4.5-4.5c0-2.2 2-4 4.5-4Z"/><path fill="#4285F4" d="M12 12h8.5a4.5 4.5 0 0 1-4.5 4.5c-2.2 0-4-2-4-4.5Z"/></svg>';

  const PERSON_ICON_SVG =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.42 0-8 2.24-8 5v1.5a.5.5 0 0 0 .5.5h15a.5.5 0 0 0 .5-.5V19c0-2.76-3.58-5-8-5Z"/></svg>';

  const PLUS_SLOT_ICON_SVG =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>';

  function getUnitBadgeClass(unitType) {
    if (unitType === "合租單位") return "badge-coliving";
    if (unitType === "分間單位") return "badge-subdivided";
    return "badge-independent";
  }

  function getShopLeaseBadgeClass(leaseType) {
    if (leaseType === "共享辦公室") return "badge-cowork-shop";
    if (leaseType === "短租鋪") return "badge-short-shop";
    return "badge-long-shop";
  }

  function renderCoLivingPanel(item) {
    if (item.unitType !== "合租單位" || !item.totalSlots) return "";
    const total = Math.max(1, item.totalSlots);
    const avail = item.status === "已租出" ? 0 : Math.min(total, Math.max(0, item.availableSlots || 0));
    const occupied = Math.max(0, total - avail);
    const isFull = avail <= 0;
    const coLivingWaUrl = Store.buildCoLivingWhatsAppUrl(item, state.config);

    let slotsHtml = "";
    for (let i = 0; i < occupied; i++) {
      slotsHtml += `
        <div class="slot-box occupied" title="第 ${i + 1} 位：已入住">
          ${PERSON_ICON_SVG}
          <span>已入住</span>
        </div>
      `;
    }
    for (let j = 0; j < avail; j++) {
      slotsHtml += `
        <a href="${escapeHtml(coLivingWaUrl)}" target="_blank" rel="noopener noreferrer" class="slot-box open" title="尚餘空位！點擊立即 WhatsApp 查詢合租">
          ${PLUS_SLOT_ICON_SVG}
          <span>尚餘空位</span>
        </a>
      `;
    }

    return `
      <div class="coliving-panel ${isFull ? "is-full" : ""}">
        <div class="coliving-header">
          <div class="coliving-meta">
            <span>👥 可住 ${total} 人</span>
            <span class="coliving-pill">${isFull ? "現已滿額" : `尚餘 ${avail} 個位`}</span>
          </div>
          <a href="${escapeHtml(coLivingWaUrl)}" target="_blank" rel="noopener noreferrer" class="coliving-cta ${isFull ? "waitlist" : ""}">
            ${WHATSAPP_ICON_SVG} ${isFull ? "查詢候補" : "立即合租"}
          </a>
        </div>
        <div class="coliving-slots" aria-label="合租名額狀態：共 ${total} 個位，已入住 ${occupied} 人，尚餘 ${avail} 個空位">
          ${slotsHtml}
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.toast.classList.remove("show");
    }, 2400);
  }

  function applySiteConfig() {
    const cfg = state.config;
    document.title = `${cfg.siteName}｜香港、九龍、新界住宅及商鋪出租`;
    el.headerSiteName.textContent = cfg.siteName;
    el.headerSiteSub.textContent = cfg.siteSubtitle;
    el.heroOfficeHours.textContent = cfg.officeHours;
    el.heroTitle.textContent = cfg.heroTitle;
    el.heroDescription.textContent = cfg.heroDescription;
    el.footerSiteName.textContent = cfg.siteName;
    el.footerContactName.textContent = cfg.contactName;

    const generalWa = Store.buildGeneralWhatsAppUrl(cfg);
    el.headerWhatsAppBtn.href = generalWa;
    el.floatingWhatsAppBtn.href = generalWa;
    el.footerWhatsAppLink.href = generalWa;
  }

  function isShopListing(item) {
    return item.category !== "住宅";
  }

  function getModeListings() {
    return state.listings.filter((item) =>
      state.mainTab === "商鋪" ? isShopListing(item) : !isShopListing(item)
    );
  }

  function updateStatsAndCounts() {
    const residentialAll = state.listings.filter((x) => !isShopListing(x));
    const shopAll = state.listings.filter((x) => isShopListing(x));

    if (el.tabCountResidential) el.tabCountResidential.textContent = residentialAll.length;
    if (el.tabCountShop) el.tabCountShop.textContent = shopAll.length;

    const currentModeList = getModeListings();
    const available = currentModeList.filter((x) => x.status !== "已租出");

    if (state.mainTab === "商鋪") {
      el.stat1Value.textContent = available.length;
      el.stat1Label.textContent = "招租中商鋪";
      el.stat2Value.textContent = available.filter((x) => (x.leaseType || "長租鋪") === "長租鋪").length;
      el.stat2Label.textContent = "長租鋪";
      el.stat3Value.textContent = available.filter((x) => x.leaseType === "短租鋪").length;
      el.stat3Label.textContent = "短租鋪";
      el.stat4Value.textContent = available.filter((x) => x.leaseType === "共享辦公室").length;
      el.stat4Label.textContent = "共享辦公室";

      const leaseCounts = {
        "全部": shopAll.length,
        "長租鋪": shopAll.filter((x) => (x.leaseType || "長租鋪") === "長租鋪").length,
        "短租鋪": shopAll.filter((x) => x.leaseType === "短租鋪").length,
        "共享辦公室": shopAll.filter((x) => x.leaseType === "共享辦公室").length
      };
      Object.keys(leaseCounts).forEach((k) => {
        const badge = document.querySelector(`[data-count-lease="${k}"]`);
        if (badge) badge.textContent = leaseCounts[k];
      });
    } else {
      el.stat1Value.textContent = available.length;
      el.stat1Label.textContent = "招租中住宅";
      el.stat2Value.textContent = available.filter((x) => x.unitType === "獨立單位").length;
      el.stat2Label.textContent = "獨立單位";
      el.stat3Value.textContent = available.filter((x) => x.unitType === "分間單位").length;
      el.stat3Label.textContent = "分間單位";
      el.stat4Value.textContent = available.filter((x) => x.unitType === "合租單位" && x.availableSlots > 0).length;
      el.stat4Label.textContent = "合租單位";
    }

    const counts = {
      "全部": currentModeList.length,
      "香港": currentModeList.filter((x) => x.region === "香港").length,
      "九龍": currentModeList.filter((x) => x.region === "九龍").length,
      "新界": currentModeList.filter((x) => x.region === "新界").length
    };

    Object.keys(counts).forEach((reg) => {
      const badge = document.querySelector(`[data-count-region="${reg}"]`);
      if (badge) badge.textContent = counts[reg];
    });
  }

  function getFilteredListings() {
    const q = state.search.trim().toLowerCase();

    let list = getModeListings().filter((item) => {
      if (state.region !== "全部" && item.region !== state.region) return false;
      if (state.unitType !== "全部" && item.unitType !== state.unitType) return false;
      if (state.mainTab === "商鋪" && state.leaseType !== "全部") {
        const itemLease = item.leaseType || "長租鋪";
        if (itemLease !== state.leaseType) return false;
      }
      const isUnavailable = item.status === "已租出" || (item.unitType === "合租單位" && item.totalSlots > 0 && item.availableSlots <= 0);
      if (state.hideRented && isUnavailable) return false;

      if (state.priceRange !== "all") {
        const [min, max] = state.priceRange.split("-").map(Number);
        if (item.price < min || item.price > max) return false;
      }

      if (q) {
        const hay = [
          item.id,
          item.title,
          item.region,
          item.district,
          item.category,
          item.leaseType,
          item.unitType,
          item.address,
          item.layout,
          (item.tags || []).join(" "),
          item.description
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      // 永遠優先把「招租中／尚有合租空位」排在「已租出／已滿額」前面
      const aFull = a.status === "已租出" || (a.unitType === "合租單位" && a.totalSlots > 0 && a.availableSlots <= 0);
      const bFull = b.status === "已租出" || (b.unitType === "合租單位" && b.totalSlots > 0 && b.availableSlots <= 0);
      if (aFull !== bFull) {
        return aFull ? 1 : -1;
      }
      if (state.sort === "price-asc") return a.price - b.price;
      if (state.sort === "price-desc") return b.price - a.price;
      if (state.sort === "area-desc") return (b.area || 0) - (a.area || 0);
      return String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""));
    });

    return list;
  }

  function renderListings() {
    const items = getFilteredListings();

    const activeFilters = [state.mainTab === "商鋪" ? "商鋪租盤" : "住宅租盤"];
    if (state.region !== "全部") activeFilters.push(state.region);
    if (state.mainTab === "商鋪" && state.leaseType !== "全部") activeFilters.push(state.leaseType);
    if (state.unitType !== "全部") activeFilters.push(state.unitType);
    const filterLabel = `（${activeFilters.join(" · ")}）`;

    el.resultsSummary.innerHTML = `共找到 <strong>${items.length}</strong> 個${state.mainTab === "商鋪" ? "商鋪" : "住宅"}租盤${escapeHtml(filterLabel)}`;

    if (items.length === 0) {
      el.listingsGrid.innerHTML = `
        <div class="empty-state">
          <h3>暫時未找到符合條件的租盤</h3>
          <p>可以嘗試重設篩選條件，或直接 WhatsApp 話我知你的預算及地區，我幫你配對最新盤源。</p>
          <button type="button" class="btn btn-navy" id="resetFiltersBtn">重設全部篩選</button>
        </div>
      `;
      const resetBtn = document.getElementById("resetFiltersBtn");
      if (resetBtn) resetBtn.addEventListener("click", resetFilters);
      return;
    }

    el.listingsGrid.innerHTML = items
      .map((item) => {
        const isRented = item.status === "已租出" || (item.unitType === "合租單位" && item.totalSlots > 0 && item.availableSlots <= 0);
        const unitBadgeClass = getUnitBadgeClass(item.unitType);
        const statusLabel = item.unitType === "合租單位" && item.status !== "已租出"
          ? (item.availableSlots > 0 ? `尚餘 ${item.availableSlots} 位` : "合租已滿")
          : item.status;
        const statusBadgeClass = isRented ? "badge-rented" : "badge-available";
        const waUrl = item.unitType === "合租單位"
          ? Store.buildCoLivingWhatsAppUrl(item, state.config)
          : Store.buildWhatsAppUrl(item, state.config);
        const perSqft = item.unitType === "合租單位"
          ? `共可住 ${item.totalSlots || 0} 人`
          : (item.area > 0 ? `約 $${Math.round(item.price / item.area)}/呎` : "");
        const hasGPhotos = Boolean(item.googlePhotosUrl);
        const coLivingHtml = renderCoLivingPanel(item);

        return `
          <article class="property-card scroll-reveal ${isRented ? "is-rented" : ""}" data-id="${escapeHtml(item.id)}">
            <div class="card-media" data-open-id="${escapeHtml(item.id)}">
              <img src="${escapeHtml(item.coverImage)}" alt="${escapeHtml(item.title)}" loading="lazy" />
              <div class="card-badges-top">
                <div class="badge-stack">
                  ${
                    isShopListing(item)
                      ? `<span class="badge ${getShopLeaseBadgeClass(item.leaseType)}">${escapeHtml(item.leaseType || "長租鋪")}</span>`
                      : `<span class="badge ${unitBadgeClass}">${escapeHtml(item.unitType)}</span>
                         <span class="badge badge-category">${escapeHtml(item.category)}</span>`
                  }
                </div>
                <span class="badge ${statusBadgeClass}">${escapeHtml(statusLabel)}</span>
              </div>
              <span class="card-code">${escapeHtml(item.id)}</span>
            </div>

            <div class="card-body">
              <div class="card-location">
                <span>${escapeHtml(item.region)}${item.district ? " · " + escapeHtml(item.district) : ""}</span>
                <span style="color: var(--text-muted); font-weight: 500;">更新：${escapeHtml(item.updatedAt || "—")}</span>
              </div>

              <h3 class="card-title" data-open-id="${escapeHtml(item.id)}">${escapeHtml(item.title)}</h3>

              <div class="card-specs">
                ${item.area ? `<span class="spec-item">📐 實用 ${item.area} 呎</span>` : ""}
                ${item.layout ? `<span class="spec-item">🏠 ${escapeHtml(item.layout)}</span>` : ""}
              </div>

              ${coLivingHtml}

              ${
                item.tags && item.tags.length
                  ? `<div class="card-tags">${item.tags
                      .slice(0, 4)
                      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
                      .join("")}</div>`
                  : ""
              }

              <div class="card-price-row">
                <div>
                  <span class="price-amount">${Store.formatPrice(item.price)}</span>
                  <span class="price-unit">${item.unitType === "合租單位" ? "/ 月（每位）" : "/ 月"}</span>
                </div>
                <span class="price-per-sqft">${escapeHtml(perSqft)}</span>
              </div>

              <div class="card-actions">
                <button type="button" class="btn btn-outline" data-open-id="${escapeHtml(item.id)}">查看詳情</button>
                <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
                  ${WHATSAPP_ICON_SVG} ${item.unitType === "合租單位" ? "查詢合租" : "WhatsApp"}
                </a>
                ${
                  hasGPhotos
                    ? `<a href="${escapeHtml(item.googlePhotosUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-gphotos card-gphotos-link">
                        ${GPHOTOS_ICON_SVG} Google Photos 查看更多相片 ↗
                      </a>`
                    : ""
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    observeCardsForLightReveal();
  }

  function observeCardsForLightReveal() {
    const cards = el.listingsGrid.querySelectorAll(".property-card.scroll-reveal");
    if (!cards.length) return;

    if (!("IntersectionObserver" in window)) {
      cards.forEach((c) => c.classList.add("in-view"));
      return;
    }

    if (cardRevealObserver) cardRevealObserver.disconnect();
    cardRevealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    cards.forEach((card, idx) => {
      card.style.transitionDelay = `${Math.min(idx % 3, 2) * 55}ms`;
      cardRevealObserver.observe(card);
    });
  }

  function initScrollLightEffects() {
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ticking = false;

    const updateLights = () => {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / docHeight));

      if (el.siteHeader) {
        el.siteHeader.classList.toggle("is-scrolled", scrollY > 18);
      }
      if (el.scrollLightBar) {
        el.scrollLightBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (!prefersReduced) {
        const shift1X = Math.sin(progress * Math.PI * 1.4) * 90;
        const shift1Y = scrollY * 0.12;
        const shift2X = -Math.sin(progress * Math.PI * 1.2) * 85;
        const shift2Y = -scrollY * 0.09;
        const shift3X = Math.cos(progress * Math.PI * 1.5) * 75;
        const shift3Y = -scrollY * 0.07;

        if (el.lightOrb1) el.lightOrb1.style.transform = `translate3d(${shift1X.toFixed(1)}px, ${shift1Y.toFixed(1)}px, 0)`;
        if (el.lightOrb2) el.lightOrb2.style.transform = `translate3d(${shift2X.toFixed(1)}px, ${shift2Y.toFixed(1)}px, 0)`;
        if (el.lightOrb3) el.lightOrb3.style.transform = `translate3d(${shift3X.toFixed(1)}px, ${shift3Y.toFixed(1)}px, 0)`;
      }
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateLights);
        }
      },
      { passive: true }
    );

    // 卡片滑鼠輕移暖光跟隨
    if (el.listingsGrid && !prefersReduced) {
      el.listingsGrid.addEventListener("mousemove", (e) => {
        const card = e.target.closest(".property-card");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${x.toFixed(1)}%`);
        card.style.setProperty("--my", `${y.toFixed(1)}%`);
      });
    }

    updateLights();
  }

  function openListingModal(id) {
    const item = state.listings.find((x) => x.id === id);
    if (!item) return;

    state.activeListingId = id;
    const isRented = item.status === "已租出" || (item.unitType === "合租單位" && item.totalSlots > 0 && item.availableSlots <= 0);
    const unitBadgeClass = getUnitBadgeClass(item.unitType);
    const statusLabel = item.unitType === "合租單位" && item.status !== "已租出"
      ? (item.availableSlots > 0 ? `尚餘 ${item.availableSlots} 位` : "合租已滿")
      : item.status;
    const statusBadgeClass = isRented ? "badge-rented" : "badge-available";
    const waUrl = item.unitType === "合租單位"
      ? Store.buildCoLivingWhatsAppUrl(item, state.config)
      : Store.buildWhatsAppUrl(item, state.config);
    const gallery = item.gallery && item.gallery.length ? item.gallery : [item.coverImage];
    const perSqft = item.unitType === "合租單位"
      ? `可住 ${item.totalSlots} 人 · 尚餘 ${Math.max(0, item.availableSlots || 0)} 個合租位`
      : (item.area > 0 ? `平均約 HK$ ${Math.round(item.price / item.area)} / 呎` : "歡迎查詢");
    const coLivingHtml = renderCoLivingPanel(item);

    el.modalHeaderMeta.innerHTML = `
      ${
        isShopListing(item)
          ? `<span class="badge ${getShopLeaseBadgeClass(item.leaseType)}">${escapeHtml(item.leaseType || "長租鋪")}</span>`
          : `<span class="badge ${unitBadgeClass}">${escapeHtml(item.unitType)}</span>
             <span class="badge badge-category">${escapeHtml(item.category)}</span>`
      }
      <span class="badge ${statusBadgeClass}">${escapeHtml(statusLabel)}</span>
      <span style="font-size:13px;font-weight:700;color:var(--text-muted);">${escapeHtml(item.id)}</span>
    `;

    el.modalBody.innerHTML = `
      <div>
        <div class="gallery-stage">
          <img id="modalMainPhoto" src="${escapeHtml(gallery[0])}" alt="${escapeHtml(item.title)}" />
        </div>
        ${
          gallery.length > 1
            ? `<div class="gallery-thumbs">
                ${gallery
                  .map(
                    (imgUrl, idx) => `
                  <button type="button" class="gallery-thumb ${idx === 0 ? "active" : ""}" data-thumb-src="${escapeHtml(imgUrl)}">
                    <img src="${escapeHtml(imgUrl)}" alt="預覽相片 ${idx + 1}" />
                  </button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>

      ${
        item.googlePhotosUrl
          ? `<div class="gphotos-banner">
              <div class="gphotos-banner-text">
                ${GPHOTOS_ICON_SVG}
                <div>
                  <strong>想睇更多單位實景相片及影片？</strong>
                  <span>點擊前往此租盤專屬 Google Photos 共享相簿（高清原圖）</span>
                </div>
              </div>
              <a href="${escapeHtml(item.googlePhotosUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-gphotos">
                打開 Google Photos 相簿 ↗
              </a>
            </div>`
          : ""
      }

      <div class="detail-headline">
        <div>
          <h2 id="modalTitle">${escapeHtml(item.title)}</h2>
          <div class="detail-address">📍 ${escapeHtml(item.region)}${item.district ? " · " + escapeHtml(item.district) : ""}${item.address ? " — " + escapeHtml(item.address) : ""}</div>
        </div>
        <div class="detail-price-box">
          <div>
            <span class="price-amount">${Store.formatPrice(item.price)}</span>
            <span class="price-unit">${item.unitType === "合租單位" ? "/ 月（每位）" : "/ 月"}</span>
          </div>
          <div class="price-per-sqft">${escapeHtml(perSqft)}</div>
        </div>
      </div>

      ${coLivingHtml}

      <div class="detail-grid">
        <div class="detail-fact">
          <span>地區</span>
          <strong>${escapeHtml(item.region)}${item.district ? "（" + escapeHtml(item.district) + "）" : ""}</strong>
        </div>
        <div class="detail-fact">
          <span>${isShopListing(item) ? "商鋪類型" : "單位類型"}</span>
          <strong>${isShopListing(item) ? escapeHtml(item.leaseType || "長租鋪") : `${escapeHtml(item.unitType)} · ${escapeHtml(item.category)}`}</strong>
        </div>
        <div class="detail-fact">
          <span>實用面積</span>
          <strong>${item.area ? item.area + " 平方呎" : "歡迎查詢"}</strong>
        </div>
        <div class="detail-fact">
          <span>間隔 / 樓層</span>
          <strong>${escapeHtml(item.layout || "—")}${item.floor ? " · " + escapeHtml(item.floor) : ""}</strong>
        </div>
      </div>

      ${
        item.tags && item.tags.length
          ? `<div class="card-tags">${item.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}</div>`
          : ""
      }

      ${
        item.description
          ? `<div class="detail-section">
              <h4>單位介紹</h4>
              <p>${escapeHtml(item.description)}</p>
            </div>`
          : ""
      }

      ${
        item.terms
          ? `<div class="detail-section">
              <h4>租約條款及備註</h4>
              <p>${escapeHtml(item.terms)}</p>
            </div>`
          : ""
      }
    `;

    el.modalWhatsAppBtn.href = waUrl;
    const modalWaLabel = item.unitType === "合租單位"
      ? (item.availableSlots > 0 && item.status !== "已租出" ? "立即合租（WhatsApp 查詢）" : "查詢合租候補（WhatsApp）")
      : "一鍵 WhatsApp 查詢此單位";
    el.modalWhatsAppBtn.innerHTML = `${WHATSAPP_ICON_SVG} ${modalWaLabel}`;
    el.detailModal.classList.add("open");
    document.body.style.overflow = "hidden";

    if (history.replaceState) {
      history.replaceState(null, "", `#listing=${encodeURIComponent(item.id)}`);
    }
  }

  function closeListingModal() {
    el.detailModal.classList.remove("open");
    document.body.style.overflow = "";
    state.activeListingId = null;
    if (history.replaceState && location.hash.startsWith("#listing=")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }

  function setMainTab(tab) {
    const validTab = tab === "商鋪" || tab === "放盤" ? tab : "住宅";
    state.mainTab = validTab;

    document.querySelectorAll("[data-main-tab]").forEach((btn) => {
      const isActive = btn.dataset.mainTab === state.mainTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    const isSubmitMode = state.mainTab === "放盤";
    if (el.browseView) el.browseView.style.display = isSubmitMode ? "none" : "block";
    if (el.submitListingView) el.submitListingView.style.display = isSubmitMode ? "block" : "none";

    if (isSubmitMode) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    state.unitType = "全部";
    state.leaseType = "全部";

    const isShop = state.mainTab === "商鋪";
    if (el.leaseTypeChips) el.leaseTypeChips.style.display = isShop ? "flex" : "none";
    if (el.unitTypeChips) el.unitTypeChips.style.display = isShop ? "none" : "flex";
    if (el.colivingFilterBtn) el.colivingFilterBtn.style.display = isShop ? "none" : "inline-flex";
    if (el.searchInput) {
      el.searchInput.placeholder = isShop
        ? "搜尋商鋪地區、長租鋪、短租鋪、共享辦公室、盤號（如：銅鑼灣、旺角、共享辦公室）"
        : "搜尋住宅地區、樓盤名稱、盤號（如：銅鑼灣、旺角、紅磡）";
    }

    document.querySelectorAll("[data-unit-type]").forEach((btn) => {
      btn.classList.toggle("active-gold", btn.dataset.unitType === "全部");
    });
    document.querySelectorAll("[data-lease-type]").forEach((btn) => {
      btn.classList.toggle("active-shop", btn.dataset.leaseType === "全部");
    });

    updateStatsAndCounts();
    renderListings();
  }

  function updateSubmitPriceUI() {
    const leaseEl = document.querySelector('input[name="postLeaseTerm"]:checked');
    const isShort = leaseEl && leaseEl.value === "短租";
    if (el.postPriceLabel) el.postPriceLabel.textContent = isShort ? "4. 期望日租金" : "4. 期望月租金";
    if (el.postPriceSuffix) el.postPriceSuffix.textContent = isShort ? "/ 日" : "/ 月";
    if (el.postPrice) el.postPrice.placeholder = isShort ? "例如：650" : "例如：18000";
    if (el.postPriceHint) {
      el.postPriceHint.textContent = isShort ? "短租請填寫每日租金（港幣）" : "長租請填寫每月租金（港幣）";
    }
  }

  function renderPhotoPreviews() {
    if (!el.photoPreviewGrid) return;
    el.photoPreviewGrid.innerHTML = uploadedPhotos
      .map(
        (entry, idx) => `
      <div class="upload-preview-item">
        <img src="${entry.previewUrl}" alt="${escapeHtml(entry.file.name)}" />
        <button type="button" class="upload-remove-btn" data-remove-photo="${idx}" aria-label="移除相片">&times;</button>
      </div>
    `
      )
      .join("");
  }

  function addPhotoFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type && f.type.startsWith("image/"));
    if (files.length === 0) return;

    const maxCount = 8;
    const available = maxCount - uploadedPhotos.length;
    if (available <= 0) {
      showToast("最多可上載 8 張相片，如有多張相片歡迎稍後透過 WhatsApp 傳送！");
      return;
    }

    files.slice(0, available).forEach((file) => {
      uploadedPhotos.push({
        file,
        previewUrl: URL.createObjectURL(file)
      });
    });

    if (files.length > available) {
      showToast(`已加入 ${available} 張相片（上限 ${maxCount} 張）`);
    }
    renderPhotoPreviews();
  }

  function clearUploadedPhotos() {
    uploadedPhotos.forEach((entry) => URL.revokeObjectURL(entry.previewUrl));
    uploadedPhotos = [];
    if (el.postPhotosInput) el.postPhotosInput.value = "";
    renderPhotoPreviews();
  }

  function resetOwnerListingForm() {
    if (el.ownerListingForm) el.ownerListingForm.reset();
    clearUploadedPhotos();
    updateSubmitPriceUI();
    if (el.submitFormCard) el.submitFormCard.style.display = "block";
    if (el.submitSuccessCard) el.submitSuccessCard.style.display = "none";
  }

  async function handleOwnerListingSubmit(e) {
    e.preventDefault();
    const cfg = Store.getConfig();
    const ownerEmail = String(cfg.ownerEmail || "").trim();

    const category = (document.querySelector('input[name="postCategory"]:checked') || {}).value || "住宅";
    const unitMode = (document.querySelector('input[name="postUnitMode"]:checked') || {}).value || "獨立";
    const leaseTerm = (document.querySelector('input[name="postLeaseTerm"]:checked') || {}).value || "長租";
    const priceNum = Number(el.postPrice.value) || 0;
    const priceLabel = leaseTerm === "短租" ? `HK$ ${priceNum.toLocaleString("en-US")} / 日` : `HK$ ${priceNum.toLocaleString("en-US")} / 月`;
    const address = el.postAddress.value.trim();
    const phone = el.postPhone.value.trim();
    const pets = (document.querySelector('input[name="postPets"]:checked') || {}).value || "可以養寵物";
    const notes = el.postNotes.value.trim() || "（無額外備註）";
    const photoNames = uploadedPhotos.map((p) => p.file.name);

    const summaryLines = [
      `【${cfg.siteName} — 新業主放盤申請】`,
      `1. 物業類別：${category}`,
      `2. 單位形式：${unitMode}`,
      `3. 租期類型：${leaseTerm}`,
      `4. 期望租金：${priceLabel}`,
      `5. 物業地址：${address}`,
      `6. 聯絡電話／WhatsApp：${phone}`,
      `7. 可否養寵物：${pets}`,
      `8. 其他要求：${notes}`,
      `9. 上載相片：${uploadedPhotos.length > 0 ? `共 ${uploadedPhotos.length} 張（${photoNames.join("、")}）` : "暫未上載"}`
    ];
    const summaryText = summaryLines.join("\n");

    // 先保存一份紀錄到本地，方便業主查閱
    try {
      const existing = JSON.parse(localStorage.getItem("hk_rental_submissions_v1") || "[]");
      existing.unshift({
        submittedAt: new Date().toISOString(),
        category,
        unitMode,
        leaseTerm,
        price: priceLabel,
        address,
        phone,
        pets,
        notes,
        photoCount: uploadedPhotos.length
      });
      localStorage.setItem("hk_rental_submissions_v1", JSON.stringify(existing.slice(0, 50)));
    } catch {
      // 忽略本機儲存錯誤
    }

    if (el.postSubmitBtn) {
      el.postSubmitBtn.disabled = true;
      el.postSubmitBtn.textContent = "正在發送資料，請稍候...";
    }

    let emailSentAutomatically = false;
    let deliveryMessage = "";
    const isHttpHosted = window.location.protocol === "http:" || window.location.protocol === "https:";

    if (ownerEmail && isHttpHosted) {
      try {
        const fd = new FormData();
        fd.append("_subject", `【幫你放盤】${category} · ${unitMode} · ${leaseTerm} — ${address}`);
        fd.append("_captcha", "false");
        fd.append("_template", "table");
        fd.append("物業類別", category);
        fd.append("單位形式", unitMode);
        fd.append("租期類型", leaseTerm);
        fd.append("期望租金", priceLabel);
        fd.append("物業地址", address);
        fd.append("聯絡電話_WhatsApp", phone);
        fd.append("可否養寵物", pets);
        fd.append("其他要求", notes);
        uploadedPhotos.forEach((entry, i) => {
          fd.append(i === 0 ? "attachment" : `attachment_${i + 1}`, entry.file, entry.file.name);
        });

        const resp = await fetch(`https://formsubmit.co/${encodeURIComponent(ownerEmail)}`, {
          method: "POST",
          body: fd,
          headers: { Accept: "application/json" }
        });
        if (resp.ok) {
          emailSentAutomatically = true;
          deliveryMessage = `已自動將放盤資料${uploadedPhotos.length > 0 ? `及 ${uploadedPhotos.length} 張相片` : ""}發送至電郵 ${ownerEmail}！`;
        } else {
          deliveryMessage = `自動電郵伺服器暫時未回應，請按下方按鈕使用電郵軟件或 WhatsApp 補發給我們。`;
        }
      } catch {
        deliveryMessage = `自動電郵傳送未能連線，請按下方按鈕使用電郵軟件或 WhatsApp 直接發送給我們。`;
      }
    } else if (!ownerEmail) {
      deliveryMessage = "網站尚未設定接收電郵，請按下方 WhatsApp 按鈕直接把放盤資料傳給我們。";
    } else {
      deliveryMessage = `目前為本機預覽模式（file://），正式發佈上網後提交即會自動電郵（連同相片）寄到 ${ownerEmail}；你亦可即時按下方按鈕用電郵或 WhatsApp 傳送。`;
    }

    if (el.postSubmitBtn) {
      el.postSubmitBtn.disabled = false;
      el.postSubmitBtn.textContent = "✉️ 立即發送放盤資料";
    }

    // 顯示成功確認畫面
    if (el.submitSummaryBox) el.submitSummaryBox.textContent = summaryText;
    if (el.submitDeliveryNote) {
      el.submitDeliveryNote.textContent = deliveryMessage;
      el.submitDeliveryNote.className = "success-delivery-note" + (emailSentAutomatically ? "" : " warn");
    }

    const subject = encodeURIComponent(`【幫你放盤】${category} ${unitMode} ${leaseTerm} - ${address}`);
    const body = encodeURIComponent(summaryText + "\n\n（如有實景相片請一併附加於電郵內）");
    if (el.submitMailtoFallbackBtn) {
      if (ownerEmail && !emailSentAutomatically) {
        el.submitMailtoFallbackBtn.href = `mailto:${ownerEmail}?subject=${subject}&body=${body}`;
        el.submitMailtoFallbackBtn.style.display = "inline-flex";
      } else {
        el.submitMailtoFallbackBtn.style.display = "none";
      }
    }

    if (el.submitWaFollowupBtn) {
      const cleanWa = String(cfg.whatsappNumber || "").replace(/[^\d]/g, "");
      el.submitWaFollowupBtn.href = `https://wa.me/${cleanWa}?text=${encodeURIComponent(summaryText + "\n\n我亦會直接喺度傳送單位相片，唔該！")}`;
    }

    if (el.submitFormCard) el.submitFormCard.style.display = "none";
    if (el.submitSuccessCard) el.submitSuccessCard.style.display = "block";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setLeaseType(leaseType) {
    state.leaseType = leaseType;
    document.querySelectorAll("[data-lease-type]").forEach((btn) => {
      btn.classList.toggle("active-shop", btn.dataset.leaseType === leaseType);
    });
    renderListings();
  }

  function setRegion(region) {
    state.region = region;
    document.querySelectorAll("[data-region]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.region === region);
    });
    renderListings();
  }

  function setUnitType(unitType) {
    state.unitType = unitType;
    document.querySelectorAll("[data-unit-type]").forEach((btn) => {
      btn.classList.toggle("active-gold", btn.dataset.unitType === unitType);
    });
    renderListings();
  }

  function resetFilters() {
    state.region = "全部";
    state.unitType = "全部";
    state.leaseType = "全部";
    state.priceRange = "all";
    state.sort = "latest";
    state.search = "";
    state.hideRented = false;

    el.searchInput.value = "";
    el.priceSelect.value = "all";
    el.sortSelect.value = "latest";
    el.hideRentedCheckbox.checked = false;

    setRegion("全部");
    setLeaseType("全部");
    setUnitType("全部");
  }

  function bindEvents() {
    // 頂部主分類切換（住宅租盤 / 商鋪租盤）
    if (el.mainModeTabs) {
      el.mainModeTabs.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-main-tab]");
        if (btn) {
          setMainTab(btn.dataset.mainTab);
        }
      });
    }

    // 篩選區地區按鈕
    el.regionChips.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-region]");
      if (btn) setRegion(btn.dataset.region);
    });

    // 鋪位租期按鈕（長租鋪 / 短租鋪）
    if (el.leaseTypeChips) {
      el.leaseTypeChips.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-lease-type]");
        if (btn) setLeaseType(btn.dataset.leaseType);
      });
    }

    // 單位類型按鈕
    el.unitTypeChips.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-unit-type]");
      if (btn) setUnitType(btn.dataset.unitType);
    });

    el.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      renderListings();
    });

    el.priceSelect.addEventListener("change", (e) => {
      state.priceRange = e.target.value;
      renderListings();
    });

    el.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderListings();
    });

    el.hideRentedCheckbox.addEventListener("change", (e) => {
      state.hideRented = e.target.checked;
      renderListings();
    });

    // 卡片點擊開啟詳情
    el.listingsGrid.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const trigger = e.target.closest("[data-open-id]");
      if (trigger) {
        openListingModal(trigger.dataset.openId);
      }
    });

    // 詳情相片縮圖切換
    el.modalBody.addEventListener("click", (e) => {
      const thumb = e.target.closest("[data-thumb-src]");
      if (!thumb) return;
      const mainImg = document.getElementById("modalMainPhoto");
      if (mainImg) mainImg.src = thumb.dataset.thumbSrc;
      el.modalBody.querySelectorAll(".gallery-thumb").forEach((b) => b.classList.remove("active"));
      thumb.classList.add("active");
    });

    el.modalCloseBtn.addEventListener("click", closeListingModal);
    el.detailModal.addEventListener("click", (e) => {
      if (e.target === el.detailModal) closeListingModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.detailModal.classList.contains("open")) {
        closeListingModal();
      }
    });

    // 幫你放盤表格互動
    document.querySelectorAll('input[name="postLeaseTerm"]').forEach((radio) => {
      radio.addEventListener("change", updateSubmitPriceUI);
    });

    if (el.photoDropzone && el.postPhotosInput) {
      el.photoDropzone.addEventListener("click", () => el.postPhotosInput.click());
      el.photoDropzone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          el.postPhotosInput.click();
        }
      });
      el.postPhotosInput.addEventListener("change", (e) => {
        addPhotoFiles(e.target.files);
        e.target.value = "";
      });
      el.photoDropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        el.photoDropzone.classList.add("dragover");
      });
      el.photoDropzone.addEventListener("dragleave", () => {
        el.photoDropzone.classList.remove("dragover");
      });
      el.photoDropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        el.photoDropzone.classList.remove("dragover");
        if (e.dataTransfer && e.dataTransfer.files) {
          addPhotoFiles(e.dataTransfer.files);
        }
      });
    }

    if (el.photoPreviewGrid) {
      el.photoPreviewGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-remove-photo]");
        if (!btn) return;
        const idx = Number(btn.dataset.removePhoto);
        if (!Number.isNaN(idx) && uploadedPhotos[idx]) {
          URL.revokeObjectURL(uploadedPhotos[idx].previewUrl);
          uploadedPhotos.splice(idx, 1);
          renderPhotoPreviews();
        }
      });
    }

    if (el.ownerListingForm) {
      el.ownerListingForm.addEventListener("submit", handleOwnerListingSubmit);
    }

    if (el.submitAnotherBtn) {
      el.submitAnotherBtn.addEventListener("click", resetOwnerListingForm);
    }

    if (el.backToBrowseBtn) {
      el.backToBrowseBtn.addEventListener("click", () => {
        resetOwnerListingForm();
        setMainTab("住宅");
      });
    }

    // 重新同步按鈕
    if (el.refreshSyncBtn) {
      el.refreshSyncBtn.addEventListener("click", () => {
        refreshData(true);
      });
    }

    // 複製單一租盤分享連結
    el.copyLinkBtn.addEventListener("click", async () => {
      const shareUrl = window.location.href;
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast("已複製租盤連結，可直接傳送給客人！");
      } catch {
        showToast("請直接複製瀏覽器網址列連結");
      }
    });
  }

  async function refreshData(isManual) {
    el.syncText.textContent = "正在同步 Google Sheets...";
    if (el.syncErrorBanner) el.syncErrorBanner.style.display = "none";

    const result = await Store.loadListings();
    state.listings = result.listings;

    if (result.source === "google_sheets") {
      el.syncDot.classList.remove("warn");
      const timeStr = new Date().toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      el.syncText.textContent = `已連接 Google Sheets 即時同步（${timeStr}）`;
      if (isManual) showToast(`已從 Google Sheets 同步最新 ${state.listings.length} 個租盤！`);
    } else if (result.source === "local_fallback") {
      el.syncDot.classList.add("warn");
      el.syncText.textContent = "Google Sheets 同步失敗，現顯示本地備份";
      if (el.syncErrorBanner) {
        el.syncErrorBanner.style.display = "block";
        el.syncErrorBanner.textContent = "⚠️ 無法即時讀取 Google Sheets：" + (result.error || "請確認試算表分享權限已設為「任何知道連結的人（檢視者）」");
      }
      if (isManual) showToast("同步失敗，請查看上方黃色提示");
    } else if (result.source === "local_admin") {
      el.syncDot.classList.remove("warn");
      el.syncText.textContent = "已載入管理後台最新修改";
    } else {
      el.syncDot.classList.remove("warn");
      el.syncText.textContent = "預設樓盤資料（可於後台隨時更新）";
    }

    updateStatsAndCounts();
    renderListings();
  }

  async function init() {
    applySiteConfig();
    bindEvents();
    initScrollLightEffects();

    await refreshData(false);

    // 若網址帶有 #listing=HK-001，自動切換到對應分類並打開該單位詳情
    if (location.hash.startsWith("#listing=")) {
      const targetId = decodeURIComponent(location.hash.replace("#listing=", ""));
      const targetItem = state.listings.find((x) => x.id === targetId);
      if (targetItem) {
        setMainTab(isShopListing(targetItem) ? "商鋪" : "住宅");
        openListingModal(targetId);
      }
    }
  }

  init();
})();
