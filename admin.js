/**
 * 業主管理後台主程式 (admin.js)
 */
(function () {
  const Store = window.RentalStore;
  const AUTH_SESSION_KEY = "hk_rental_admin_unlocked";

  let config = Store.getConfig();
  let listings = Store.getLocalListings();
  let searchQuery = "";

  const el = {
    lockScreen: document.getElementById("lockScreen"),
    adminApp: document.getElementById("adminApp"),
    loginForm: document.getElementById("loginForm"),
    passcodeInput: document.getElementById("passcodeInput"),
    loginError: document.getElementById("loginError"),
    logoutBtn: document.getElementById("logoutBtn"),
    adminHeaderName: document.getElementById("adminHeaderName"),

    sumTotal: document.getElementById("sumTotal"),
    sumAvailable: document.getElementById("sumAvailable"),
    sumIndependent: document.getElementById("sumIndependent"),
    sumSubdivided: document.getElementById("sumSubdivided"),
    adminTableBody: document.getElementById("adminTableBody"),
    adminSearchInput: document.getElementById("adminSearchInput"),

    addListingBtn: document.getElementById("addListingBtn"),
    exportResCsvBtn: document.getElementById("exportResCsvBtn"),
    exportShopCsvBtn: document.getElementById("exportShopCsvBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    exportDataJsBtn: document.getElementById("exportDataJsBtn"),
    resetDefaultBtn: document.getElementById("resetDefaultBtn"),

    sheetResUrlInput: document.getElementById("sheetResUrlInput"),
    sheetShopUrlInput: document.getElementById("sheetShopUrlInput"),
    sheetUrlInput: document.getElementById("sheetUrlInput"),
    testAndSaveSheetBtn: document.getElementById("testAndSaveSheetBtn"),
    downloadResTemplateBtn: document.getElementById("downloadResTemplateBtn"),
    downloadShopTemplateBtn: document.getElementById("downloadShopTemplateBtn"),
    downloadTemplateBtn: document.getElementById("downloadTemplateBtn"),
    clearSheetBtn: document.getElementById("clearSheetBtn"),
    sheetStatusMsg: document.getElementById("sheetStatusMsg"),

    settingsForm: document.getElementById("settingsForm"),
    cfgSiteName: document.getElementById("cfgSiteName"),
    cfgSiteSubtitle: document.getElementById("cfgSiteSubtitle"),
    cfgWhatsapp: document.getElementById("cfgWhatsapp"),
    cfgOwnerEmail: document.getElementById("cfgOwnerEmail"),
    cfgContactName: document.getElementById("cfgContactName"),
    cfgOfficeHours: document.getElementById("cfgOfficeHours"),
    cfgPasscode: document.getElementById("cfgPasscode"),
    cfgHeroTitle: document.getElementById("cfgHeroTitle"),
    cfgHeroDesc: document.getElementById("cfgHeroDesc"),
    exportConfigJsBtn: document.getElementById("exportConfigJsBtn"),

    editModal: document.getElementById("editModal"),
    editModalTitle: document.getElementById("editModalTitle"),
    editModalCloseBtn: document.getElementById("editModalCloseBtn"),
    editModalCancelBtn: document.getElementById("editModalCancelBtn"),
    listingForm: document.getElementById("listingForm"),
    editOriginalId: document.getElementById("editOriginalId"),
    fId: document.getElementById("fId"),
    fStatus: document.getElementById("fStatus"),
    fTitle: document.getElementById("fTitle"),
    fRegion: document.getElementById("fRegion"),
    fDistrict: document.getElementById("fDistrict"),
    fUnitType: document.getElementById("fUnitType"),
    fCategory: document.getElementById("fCategory"),
    shopLeaseWrap: document.getElementById("shopLeaseWrap"),
    fLeaseType: document.getElementById("fLeaseType"),
    colivingTotalWrap: document.getElementById("colivingTotalWrap"),
    colivingAvailWrap: document.getElementById("colivingAvailWrap"),
    fTotalSlots: document.getElementById("fTotalSlots"),
    fAvailableSlots: document.getElementById("fAvailableSlots"),
    fPrice: document.getElementById("fPrice"),
    fArea: document.getElementById("fArea"),
    fLayout: document.getElementById("fLayout"),
    fFloor: document.getElementById("fFloor"),
    fAddress: document.getElementById("fAddress"),
    fGooglePhotos: document.getElementById("fGooglePhotos"),
    fCoverImage: document.getElementById("fCoverImage"),
    fGallery: document.getElementById("fGallery"),
    fTags: document.getElementById("fTags"),
    fDescription: document.getElementById("fDescription"),
    fTerms: document.getElementById("fTerms"),
    presetPhotos: document.getElementById("presetPhotos"),
    toast: document.getElementById("toast")
  };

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
    showToast._timer = setTimeout(() => el.toast.classList.remove("show"), 2500);
  }

  function unlock() {
    sessionStorage.setItem(AUTH_SESSION_KEY, "1");
    el.lockScreen.style.display = "none";
    el.adminApp.style.display = "block";
    el.logoutBtn.style.display = "inline-flex";
    populateSettingsForm();
    renderTable();
  }

  function lock() {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    el.adminApp.style.display = "none";
    el.logoutBtn.style.display = "none";
    el.lockScreen.style.display = "grid";
    el.passcodeInput.value = "";
    el.loginError.textContent = "";
  }

  function populateSettingsForm() {
    config = Store.getConfig();
    el.adminHeaderName.textContent = `${config.siteName} · 管理後台`;
    el.cfgSiteName.value = config.siteName || "";
    el.cfgSiteSubtitle.value = config.siteSubtitle || "";
    el.cfgWhatsapp.value = config.whatsappNumber || "";
    if (el.cfgOwnerEmail) el.cfgOwnerEmail.value = config.ownerEmail || "";
    el.cfgContactName.value = config.contactName || "";
    el.cfgOfficeHours.value = config.officeHours || "";
    el.cfgPasscode.value = config.adminPasscode || "8888";
    el.cfgHeroTitle.value = config.heroTitle || "";
    el.cfgHeroDesc.value = config.heroDescription || "";
    el.sheetUrlInput.value = config.googleSheetCsvUrl || "";
    if (el.sheetResUrlInput) el.sheetResUrlInput.value = config.googleSheetResidentialUrl || "";
    if (el.sheetShopUrlInput) el.sheetShopUrlInput.value = config.googleSheetShopUrl || "";
  }

  function updateSummary() {
    el.sumTotal.textContent = listings.length;
    el.sumAvailable.textContent = listings.filter((x) => x.status !== "已租出").length;
    el.sumIndependent.textContent = listings.filter((x) => x.unitType === "獨立單位").length;
    el.sumSubdivided.textContent = listings.filter((x) => x.unitType === "分間單位").length;
  }

  function renderTable() {
    updateSummary();
    const q = searchQuery.trim().toLowerCase();
    const filtered = listings.filter((item) => {
      if (!q) return true;
      return [item.id, item.title, item.region, item.district, item.unitType, item.category]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });

    if (filtered.length === 0) {
      el.adminTableBody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align:center; padding:36px; color:var(--text-muted);">
            沒有符合條件的租盤資料
          </td>
        </tr>
      `;
      return;
    }

    el.adminTableBody.innerHTML = filtered
      .map((item) => {
        const isRented = item.status === "已租出";
        return `
          <tr data-row-id="${escapeHtml(item.id)}">
            <td>
              <img class="thumb-mini" src="${escapeHtml(item.coverImage)}" alt="${escapeHtml(item.title)}" />
            </td>
            <td>
              <div style="font-weight:700; color:var(--bg-navy);">${escapeHtml(item.title)}</div>
              <div style="font-size:12px; color:var(--text-muted);">${escapeHtml(item.id)} · ${item.area ? item.area + " 呎" : "面積待定"} · ${escapeHtml(item.layout || "—")}</div>
            </td>
            <td>
              <strong>${escapeHtml(item.region)}</strong>
              <div style="font-size:12px; color:var(--text-muted);">${escapeHtml(item.district || "—")}</div>
            </td>
            <td>
              ${
                item.category !== "住宅"
                  ? `<span class="badge ${item.leaseType === "共享辦公室" ? "badge-cowork-shop" : (item.leaseType === "短租鋪" ? "badge-short-shop" : "badge-long-shop")}" style="box-shadow:none; font-size:11px;">${escapeHtml(item.leaseType || "長租鋪")}</span>`
                  : `<span class="badge ${item.unitType === "合租單位" ? "badge-coliving" : (item.unitType === "分間單位" ? "badge-subdivided" : "badge-independent")}" style="box-shadow:none; font-size:11px;">${escapeHtml(item.unitType)}</span>`
              }
              <div style="font-size:12px; color:var(--text-secondary); margin-top:4px;">${escapeHtml(item.category)}</div>
              ${
                item.unitType === "合租單位"
                  ? `<div style="display:flex; align-items:center; gap:4px; margin-top:6px; font-size:11.5px; color:#0f766e; font-weight:700;">
                      <span>空位 ${item.availableSlots}/${item.totalSlots}</span>
                      <button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px; font-size:12px;" data-slot-delta="-1" data-slot-id="${escapeHtml(item.id)}" title="減少 1 個合租空位">-</button>
                      <button type="button" class="btn btn-outline btn-sm" style="padding:1px 7px; font-size:12px;" data-slot-delta="1" data-slot-id="${escapeHtml(item.id)}" title="增加 1 個合租空位">+</button>
                    </div>`
                  : ""
              }
            </td>
            <td>
              <div class="quick-price-wrap">
                <input type="number" class="quick-price-input" value="${item.price}" min="0" step="100" data-price-input="${escapeHtml(item.id)}" aria-label="修改月租" />
                <button type="button" class="btn btn-outline btn-sm" data-save-price="${escapeHtml(item.id)}">改價</button>
              </div>
            </td>
            <td>
              <button type="button" class="status-toggle-btn ${isRented ? "rented" : "available"}" data-toggle-status="${escapeHtml(item.id)}" title="點擊切換狀態">
                ${escapeHtml(item.status)}
              </button>
            </td>
            <td>
              ${
                item.googlePhotosUrl
                  ? `<a href="${escapeHtml(item.googlePhotosUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--gphotos-blue); font-weight:600; font-size:12.5px;">已連接 ↗</a>`
                  : `<span style="color:var(--text-muted); font-size:12px;">未設定</span>`
              }
            </td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn btn-outline btn-sm" data-edit-id="${escapeHtml(item.id)}">編輯</button>
                <button type="button" class="btn btn-danger btn-sm" data-delete-id="${escapeHtml(item.id)}">刪除</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function syncCoLivingFormFields() {
    const isCoLiving = el.fUnitType.value === "合租單位";
    if (el.colivingTotalWrap) el.colivingTotalWrap.style.display = isCoLiving ? "flex" : "none";
    if (el.colivingAvailWrap) el.colivingAvailWrap.style.display = isCoLiving ? "flex" : "none";
    const isShop = el.fCategory.value !== "住宅";
    if (el.shopLeaseWrap) el.shopLeaseWrap.style.display = isShop ? "flex" : "none";
  }

  function openEditModal(item) {
    const isNew = !item;
    el.editModalTitle.textContent = isNew ? "新增租盤／商鋪" : `編輯租盤：${item.id}`;
    el.editOriginalId.value = isNew ? "" : item.id;

    const nextNum = String(listings.length + 1).padStart(3, "0");
    el.fId.value = isNew ? `HK-${nextNum}` : item.id;
    el.fStatus.value = isNew ? "招租中" : item.status;
    el.fTitle.value = isNew ? "" : item.title;
    el.fRegion.value = isNew ? "香港" : item.region;
    el.fDistrict.value = isNew ? "" : item.district;
    el.fUnitType.value = isNew ? "獨立單位" : item.unitType;
    el.fCategory.value = isNew ? "住宅" : item.category;
    if (el.fLeaseType) el.fLeaseType.value = isNew ? "長租鋪" : (item.leaseType || "長租鋪");
    if (el.fTotalSlots) el.fTotalSlots.value = isNew ? "3" : (item.totalSlots || 3);
    if (el.fAvailableSlots) el.fAvailableSlots.value = isNew ? "1" : (item.availableSlots !== undefined ? item.availableSlots : 1);
    syncCoLivingFormFields();
    el.fPrice.value = isNew ? "" : item.price;
    el.fArea.value = isNew ? "" : item.area || "";
    el.fLayout.value = isNew ? "" : item.layout;
    el.fFloor.value = isNew ? "" : item.floor;
    el.fAddress.value = isNew ? "" : item.address;
    el.fGooglePhotos.value = isNew ? "" : item.googlePhotosUrl;
    el.fCoverImage.value = isNew ? "images/hk-apartment.jpg" : item.coverImage;
    el.fGallery.value = isNew ? "" : (item.gallery || []).join(" | ");
    el.fTags.value = isNew ? "" : (item.tags || []).join("、");
    el.fDescription.value = isNew ? "" : item.description;
    el.fTerms.value = isNew ? "" : item.terms;

    el.editModal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeEditModal() {
    el.editModal.classList.remove("open");
    document.body.style.overflow = "";
  }

  function persistListings() {
    listings = Store.saveLocalListings(listings);
    renderTable();
  }

  function bindEvents() {
    // 登入
    el.loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = el.passcodeInput.value.trim();
      const currentPasscode = String(Store.getConfig().adminPasscode || "8888").trim();
      if (input === currentPasscode) {
        unlock();
      } else {
        el.loginError.textContent = "密碼錯誤，請再試一次（預設密碼為 8888）。";
      }
    });

    el.logoutBtn.addEventListener("click", lock);

    // 分頁切換
    document.querySelectorAll(".admin-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const target = tabBtn.dataset.tab;
        document.querySelectorAll(".admin-tab").forEach((b) => b.classList.toggle("active", b === tabBtn));
        document.querySelectorAll(".admin-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${target}`));
      });
    });

    // 搜尋
    el.adminSearchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderTable();
    });

    // 新增樓盤
    el.addListingBtn.addEventListener("click", () => openEditModal(null));
    el.fUnitType.addEventListener("change", syncCoLivingFormFields);
    el.fCategory.addEventListener("change", syncCoLivingFormFields);

    // 表格操作（快速改價、切換狀態、快速調整合租空位、編輯、刪除）
    el.adminTableBody.addEventListener("click", (e) => {
      const slotBtn = e.target.closest("[data-slot-id]");
      if (slotBtn) {
        const id = slotBtn.dataset.slotId;
        const delta = Number(slotBtn.dataset.slotDelta) || 0;
        const item = listings.find((x) => x.id === id);
        if (item) {
          const total = Math.max(1, item.totalSlots || 1);
          item.availableSlots = Math.max(0, Math.min(total, (item.availableSlots || 0) + delta));
          item.updatedAt = new Date().toISOString().slice(0, 10);
          persistListings();
          showToast(`已更新 ${id} 尚餘合租位為 ${item.availableSlots} / ${total}`);
        }
        return;
      }

      const savePriceBtn = e.target.closest("[data-save-price]");
      if (savePriceBtn) {
        const id = savePriceBtn.dataset.savePrice;
        const input = el.adminTableBody.querySelector(`[data-price-input="${CSS.escape(id)}"]`);
        const newPrice = Number(input.value);
        if (Number.isNaN(newPrice) || newPrice < 0) {
          showToast("請輸入有效租金數字");
          return;
        }
        const item = listings.find((x) => x.id === id);
        if (item) {
          item.price = newPrice;
          item.updatedAt = new Date().toISOString().slice(0, 10);
          persistListings();
          showToast(`已更新 ${id} 月租為 ${Store.formatPrice(newPrice)}`);
        }
        return;
      }

      const statusBtn = e.target.closest("[data-toggle-status]");
      if (statusBtn) {
        const id = statusBtn.dataset.toggleStatus;
        const item = listings.find((x) => x.id === id);
        if (item) {
          item.status = item.status === "已租出" ? "招租中" : "已租出";
          item.updatedAt = new Date().toISOString().slice(0, 10);
          persistListings();
          showToast(`已將 ${id} 狀態改為「${item.status}」`);
        }
        return;
      }

      const editBtn = e.target.closest("[data-edit-id]");
      if (editBtn) {
        const item = listings.find((x) => x.id === editBtn.dataset.editId);
        if (item) openEditModal(item);
        return;
      }

      const deleteBtn = e.target.closest("[data-delete-id]");
      if (deleteBtn) {
        const id = deleteBtn.dataset.deleteId;
        if (confirm(`確定要刪除租盤 ${id} 嗎？`)) {
          listings = listings.filter((x) => x.id !== id);
          persistListings();
          showToast(`已刪除租盤 ${id}`);
        }
      }
    });

    // 在價錢欄位按 Enter 直接改價
    el.adminTableBody.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches("[data-price-input]")) {
        const id = e.target.dataset.priceInput;
        const btn = el.adminTableBody.querySelector(`[data-save-price="${CSS.escape(id)}"]`);
        if (btn) btn.click();
      }
    });

    // 編輯表單提交
    el.listingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const origId = el.editOriginalId.value.trim();
      const newObj = Store.normalizeListing({
        id: el.fId.value.trim(),
        status: el.fStatus.value,
        title: el.fTitle.value.trim(),
        region: el.fRegion.value,
        district: el.fDistrict.value.trim(),
        unitType: el.fUnitType.value,
        totalSlots: el.fUnitType.value === "合租單位" ? (Number(el.fTotalSlots.value) || 2) : 0,
        availableSlots: el.fUnitType.value === "合租單位" ? Math.max(0, Number(el.fAvailableSlots.value) || 0) : 0,
        category: el.fCategory.value,
        leaseType: el.fCategory.value !== "住宅" ? (el.fLeaseType ? el.fLeaseType.value : "長租鋪") : "",
        price: Number(el.fPrice.value) || 0,
        area: Number(el.fArea.value) || 0,
        layout: el.fLayout.value.trim(),
        floor: el.fFloor.value.trim(),
        address: el.fAddress.value.trim(),
        googlePhotosUrl: el.fGooglePhotos.value.trim(),
        coverImage: el.fCoverImage.value.trim() || "images/hk-apartment.jpg",
        gallery: el.fGallery.value.trim(),
        tags: el.fTags.value.trim(),
        description: el.fDescription.value.trim(),
        terms: el.fTerms.value.trim(),
        updatedAt: new Date().toISOString().slice(0, 10)
      });

      if (origId) {
        const idx = listings.findIndex((x) => x.id === origId);
        if (idx >= 0) {
          listings[idx] = newObj;
        } else {
          listings.unshift(newObj);
        }
        showToast(`已更新租盤 ${newObj.id}`);
      } else {
        listings.unshift(newObj);
        showToast(`已新增租盤 ${newObj.id}`);
      }

      persistListings();
      closeEditModal();
    });

    // 套用預設相片按鈕
    el.presetPhotos.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-photo]");
      if (btn) {
        el.fCoverImage.value = btn.dataset.photo;
      }
    });

    el.editModalCloseBtn.addEventListener("click", closeEditModal);
    el.editModalCancelBtn.addEventListener("click", closeEditModal);
    el.editModal.addEventListener("click", (e) => {
      if (e.target === el.editModal) closeEditModal();
    });

    // 匯出與重設
    const downloadResCsv = () => {
      const csv = Store.exportResidentialToCsv(listings);
      Store.triggerDownload("hk-residential-template.csv", csv, "text/csv;charset=utf-8");
      showToast("已下載住宅專用範本 (hk-residential-template.csv)！");
    };
    const downloadShopCsv = () => {
      const csv = Store.exportShopsToCsv(listings);
      Store.triggerDownload("hk-shop-template.csv", csv, "text/csv;charset=utf-8");
      showToast("已下載商鋪專用範本 (hk-shop-template.csv)！");
    };
    const downloadCsv = () => {
      const csv = Store.exportListingsToCsv(listings);
      Store.triggerDownload("hk-rentals-template.csv", csv, "text/csv;charset=utf-8");
      showToast("已下載合併範本 (hk-rentals-template.csv)！");
    };

    if (el.exportResCsvBtn) el.exportResCsvBtn.addEventListener("click", downloadResCsv);
    if (el.exportShopCsvBtn) el.exportShopCsvBtn.addEventListener("click", downloadShopCsv);
    if (el.downloadResTemplateBtn) el.downloadResTemplateBtn.addEventListener("click", downloadResCsv);
    if (el.downloadShopTemplateBtn) el.downloadShopTemplateBtn.addEventListener("click", downloadShopCsv);
    el.exportCsvBtn.addEventListener("click", downloadCsv);
    el.downloadTemplateBtn.addEventListener("click", downloadCsv);

    el.exportDataJsBtn.addEventListener("click", () => {
      const content = Store.exportListingsToDataJs(listings);
      Store.triggerDownload("data.js", content, "application/javascript;charset=utf-8");
      showToast("已下載最新 data.js，覆蓋網站同名檔案即可發布！");
    });

    el.resetDefaultBtn.addEventListener("click", () => {
      if (confirm("確定重設回預設示範樓盤資料嗎？你在瀏覽器內的本地修改將會清除。")) {
        Store.clearLocalListings();
        listings = Store.getLocalListings();
        renderTable();
        showToast("已重設為預設樓盤資料");
      }
    });

    // Google Sheets 測試並儲存（支援雙分頁或單一分頁）
    el.testAndSaveSheetBtn.addEventListener("click", async () => {
      const resRaw = el.sheetResUrlInput ? el.sheetResUrlInput.value.trim() : "";
      const shopRaw = el.sheetShopUrlInput ? el.sheetShopUrlInput.value.trim() : "";
      const rawUrl = el.sheetUrlInput.value.trim();

      if (!resRaw && !shopRaw && !rawUrl) {
        el.sheetStatusMsg.className = "status-message err";
        el.sheetStatusMsg.textContent = "請先貼上至少一個 Google Sheets 連結。";
        return;
      }

      el.sheetStatusMsg.className = "status-message";
      el.sheetStatusMsg.textContent = "正在測試連線及讀取 Google Sheets...";

      try {
        let fetched = [];
        if (resRaw || shopRaw) {
          const jobs = [];
          if (resRaw) jobs.push(Store.fetchFromGoogleSheet(resRaw, "住宅"));
          if (shopRaw) jobs.push(Store.fetchFromGoogleSheet(shopRaw, "商鋪"));
          fetched = (await Promise.all(jobs)).flat();
        } else {
          fetched = await Store.fetchFromGoogleSheet(rawUrl);
        }

        config = Store.getConfig();
        config.googleSheetResidentialUrl = resRaw ? Store.normalizeGoogleSheetUrl(resRaw) : "";
        config.googleSheetShopUrl = shopRaw ? Store.normalizeGoogleSheetUrl(shopRaw) : "";
        config.googleSheetCsvUrl = rawUrl ? Store.normalizeGoogleSheetUrl(rawUrl) : "";
        Store.saveLocalConfig(config);

        listings = Store.saveLocalListings(fetched);
        renderTable();

        el.sheetStatusMsg.className = "status-message ok";
        el.sheetStatusMsg.textContent = `連線成功！已從 Google Sheets 讀取 ${fetched.length} 個租盤並啟用即時同步。`;
        showToast("Google Sheets 同步成功！");
      } catch (err) {
        el.sheetStatusMsg.className = "status-message err";
        el.sheetStatusMsg.textContent = `連線失敗：${err.message}`;
      }
    });

    el.clearSheetBtn.addEventListener("click", () => {
      config = Store.getConfig();
      config.googleSheetCsvUrl = "";
      config.googleSheetResidentialUrl = "";
      config.googleSheetShopUrl = "";
      Store.saveLocalConfig(config);
      el.sheetUrlInput.value = "";
      if (el.sheetResUrlInput) el.sheetResUrlInput.value = "";
      if (el.sheetShopUrlInput) el.sheetShopUrlInput.value = "";
      el.sheetStatusMsg.className = "status-message ok";
      el.sheetStatusMsg.textContent = "已中斷 Google Sheets 同步，網站現會讀取本地資料。";
      showToast("已改回本地資料模式");
    });

    // 網站及 WhatsApp 設定
    el.settingsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const updated = Object.assign({}, Store.getConfig(), {
        siteName: el.cfgSiteName.value.trim() || "港居租務",
        siteSubtitle: el.cfgSiteSubtitle.value.trim(),
        whatsappNumber: el.cfgWhatsapp.value.replace(/[^\d]/g, ""),
        ownerEmail: el.cfgOwnerEmail ? el.cfgOwnerEmail.value.trim() : "",
        contactName: el.cfgContactName.value.trim(),
        officeHours: el.cfgOfficeHours.value.trim(),
        adminPasscode: el.cfgPasscode.value.trim() || "8888",
        heroTitle: el.cfgHeroTitle.value.trim(),
        heroDescription: el.cfgHeroDesc.value.trim()
      });

      Store.saveLocalConfig(updated);
      populateSettingsForm();
      showToast("已儲存網站及 WhatsApp 設定！");
    });

    el.exportConfigJsBtn.addEventListener("click", () => {
      const content = Store.exportConfigToConfigJs(Store.getConfig());
      Store.triggerDownload("config.js", content, "application/javascript;charset=utf-8");
      showToast("已下載最新 config.js 檔案！");
    });
  }

  function init() {
    bindEvents();
    if (sessionStorage.getItem(AUTH_SESSION_KEY) === "1") {
      unlock();
    }
  }

  init();
})();
