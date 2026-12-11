/**
 * 資料層與 Google Sheets 同步工具 (store.js)
 */
(function (global) {
  const STORAGE_LISTINGS_KEY = "hk_rental_listings_v1";
  const STORAGE_CONFIG_KEY = "hk_rental_config_v1";

  function getConfig() {
    const base = Object.assign(
      {
        siteName: "港居租務",
        siteSubtitle: "HK SPACES · 住宅及商鋪出租",
        heroTitle: "嚴選香港住宅及商鋪租盤",
        heroDescription:
          "涵蓋港島、九龍、新界獨立單位及分間單位，提供高清 Google Photos 相簿及一鍵 WhatsApp 預約睇樓。",
        whatsappNumber: "85291234567",
        ownerEmail: "fungogo412@gmail.com",
        contactName: "業主／租務顧問",
        officeHours: "每日 09:30 - 21:30 歡迎查詢",
        googleSheetCsvUrl: "",
        googleSheetResidentialUrl: "",
        googleSheetShopUrl: "",
        adminPasscode: "8888"
      },
      global.SITE_CONFIG || {}
    );

    try {
      const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = Object.assign({}, base, parsed);
        // 若本地舊快取沒有填入 Google Sheets 連結，但 config.js 已有設定，則保留 config.js 的連結
        ["googleSheetCsvUrl", "googleSheetResidentialUrl", "googleSheetShopUrl"].forEach((key) => {
          if (!String(parsed[key] || "").trim() && String(base[key] || "").trim()) {
            merged[key] = base[key];
          }
        });
        return merged;
      }
    } catch (err) {
      console.warn("讀取本地設定失敗:", err);
    }
    return base;
  }

  function saveLocalConfig(newConfig) {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(newConfig));
  }

  function clearLocalConfig() {
    localStorage.removeItem(STORAGE_CONFIG_KEY);
  }

  function getLocalListings() {
    try {
      const saved = localStorage.getItem(STORAGE_LISTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.map(normalizeListing);
      }
    } catch (err) {
      console.warn("讀取本地租盤失敗:", err);
    }
    return (global.DEFAULT_LISTINGS || []).map(normalizeListing);
  }

  function saveLocalListings(listings) {
    const clean = listings.map(normalizeListing);
    localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(clean));
    return clean;
  }

  function clearLocalListings() {
    localStorage.removeItem(STORAGE_LISTINGS_KEY);
  }

  function hasLocalOverrides() {
    return (
      localStorage.getItem(STORAGE_LISTINGS_KEY) !== null ||
      localStorage.getItem(STORAGE_CONFIG_KEY) !== null
    );
  }

  /**
   * 自動把常見的 Google Sheets 網址轉為 CSV 下載連結
   */
  function normalizeGoogleSheetUrl(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url) return "";

    // 已是發佈至網絡的 pub?output=csv 或 export?format=csv
    if (url.includes("output=csv") || url.includes("format=csv")) {
      return url;
    }

    // 一般分享連結: https://docs.google.com/spreadsheets/d/SHEET_ID/edit#gid=0
    const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (match && match[1]) {
      const gidMatch = url.match(/[?&#]gid=(\d+)/);
      const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : "";
      return `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv${gidParam}`;
    }

    return url;
  }

  /**
   * 支援把 Google Drive 分享相片連結轉成直接顯示連結
   */
  function normalizeImageUrl(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url) return "images/hk-apartment.jpg";

    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9-_]+)/);
    if (driveMatch && driveMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${driveMatch[1]}=w1200`;
    }

    const driveOpenMatch = url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9-_]+)/);
    if (driveOpenMatch && driveOpenMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${driveOpenMatch[1]}=w1200`;
    }

    return url;
  }

  function normalizeRegion(val) {
    const s = String(val || "").trim();
    if (s.includes("港") || s.toLowerCase().includes("hk")) return "香港";
    if (s.includes("九") || s.toLowerCase().includes("kln") || s.toLowerCase().includes("kowloon")) return "九龍";
    if (s.includes("新") || s.toLowerCase().includes("nt")) return "新界";
    return s || "香港";
  }

  function normalizeUnitType(val) {
    const s = String(val || "").trim();
    if (s.includes("合租") || s.includes("共居") || s.toLowerCase().includes("share") || s.toLowerCase().includes("coliv")) {
      return "合租單位";
    }
    if (s.includes("分間") || s.includes("套房") || s.includes("劏") || s.toLowerCase().includes("sub")) {
      return "分間單位";
    }
    return "獨立單位";
  }

  function normalizeCategory(val) {
    const s = String(val || "").trim();
    if (s.includes("商") || s.includes("鋪") || s.includes("舖") || s.toLowerCase().includes("shop")) {
      return "商鋪";
    }
    if (s.includes("工") || s.includes("寫字樓") || s.includes("辦公") || s.toLowerCase().includes("office")) {
      return "工廈/商廈";
    }
    return "住宅";
  }

  function normalizeLeaseType(val, category, fallbackText) {
    if (category === "住宅") return "";
    const s = String(val || "").trim();
    if (
      s.includes("共享") ||
      s.includes("辦公") ||
      s.includes("寫字樓") ||
      s.toLowerCase().includes("cowork") ||
      s.toLowerCase().includes("co-work") ||
      s.toLowerCase().includes("office")
    ) {
      return "共享辦公室";
    }
    if (s.includes("短") || s.toLowerCase().includes("short") || s.toLowerCase().includes("pop")) {
      return "短租鋪";
    }
    if (s.includes("長") || s.toLowerCase().includes("long")) {
      return "長租鋪";
    }
    const hint = String(fallbackText || "");
    if (hint.includes("共享辦公") || hint.toLowerCase().includes("co-work") || hint.toLowerCase().includes("cowork")) {
      return "共享辦公室";
    }
    if (hint.includes("短租") || hint.includes("快閃") || hint.toLowerCase().includes("pop-up")) {
      return "短租鋪";
    }
    return "長租鋪";
  }

  function normalizeStatus(val) {
    const s = String(val || "").trim();
    if (s.includes("已租") || s.includes("租出") || s.toLowerCase().includes("rented")) {
      return "已租出";
    }
    return "招租中";
  }

  function splitList(val) {
    if (Array.isArray(val)) return val.map((x) => String(x).trim()).filter(Boolean);
    return String(val || "")
      .split(/[,，|、;\n]+/)
      .map((x) => x.trim())
      .filter(Boolean);
  }

  function normalizeListing(raw, index) {
    const coverImage = normalizeImageUrl(raw.coverImage || "");
    const galleryInput = splitList(raw.gallery).map(normalizeImageUrl);
    const gallery = galleryInput.length > 0 ? galleryInput : [coverImage];
    if (coverImage && !gallery.includes(coverImage)) {
      gallery.unshift(coverImage);
    }

    const category = normalizeCategory(raw.category);
    const unitType = normalizeUnitType(raw.unitType);
    const leaseType = normalizeLeaseType(
      raw.leaseType,
      category,
      `${raw.title || ""} ${raw.tags || ""} ${raw.terms || ""}`
    );
    const parsedTotalSlots = Math.max(0, parseInt(String(raw.totalSlots || 0).replace(/[^\d]/g, ""), 10) || 0);
    const totalSlots = unitType === "合租單位" ? (parsedTotalSlots > 0 ? parsedTotalSlots : 2) : parsedTotalSlots;
    const hasAvailInput = raw.availableSlots !== undefined && raw.availableSlots !== null && String(raw.availableSlots).trim() !== "";
    const parsedAvail = hasAvailInput
      ? Math.max(0, parseInt(String(raw.availableSlots).replace(/[^\d]/g, ""), 10) || 0)
      : (unitType === "合租單位" ? 1 : 0);
    const availableSlots = totalSlots > 0 ? Math.min(totalSlots, parsedAvail) : 0;

    return {
      id: String(raw.id || `PROP-${String((index || 0) + 1).padStart(3, "0")}`).trim(),
      title: String(raw.title || "未命名租盤").trim(),
      region: normalizeRegion(raw.region),
      district: String(raw.district || "").trim(),
      category,
      leaseType,
      unitType,
      totalSlots,
      availableSlots,
      price: Math.max(0, Number(String(raw.price || 0).replace(/[^\d.]/g, "")) || 0),
      area: Math.max(0, Number(String(raw.area || 0).replace(/[^\d.]/g, "")) || 0),
      layout: String(raw.layout || "").trim(),
      floor: String(raw.floor || "").trim(),
      address: String(raw.address || "").trim(),
      status: normalizeStatus(raw.status),
      tags: splitList(raw.tags),
      coverImage,
      gallery,
      googlePhotosUrl: String(raw.googlePhotosUrl || "").trim(),
      description: String(raw.description || "").trim(),
      terms: String(raw.terms || "").trim(),
      updatedAt: String(raw.updatedAt || new Date().toISOString().slice(0, 10)).trim()
    };
  }

  /**
   * 完整 RFC-4180 CSV 解析器（支援引號內換行與逗號）
   */
  function parseCsv(text) {
    const cleanText = String(text || "").replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < cleanText.length; i++) {
      const char = cleanText[i];
      const next = cleanText[i + 1];

      if (inQuotes) {
        if (char === '"' && next === '"') {
          field += '"';
          i++;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          field += char;
        }
      } else {
        if (char === '"') {
          inQuotes = true;
        } else if (char === ",") {
          row.push(field);
          field = "";
        } else if (char === "\r" && next === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
          i++;
        } else if (char === "\n" || char === "\r") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += char;
        }
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    return rows.filter((r) => r.some((cell) => String(cell).trim() !== ""));
  }

  const HEADER_MAP = {
    id: "id",
    "編號": "id",
    "盤號": "id",
    title: "title",
    "標題": "title",
    "樓盤名稱": "title",
    "名稱": "title",
    region: "region",
    "區域": "region",
    "大區": "region",
    district: "district",
    "分區": "district",
    "地區": "district",
    category: "category",
    "類別": "category",
    "用途": "category",
    "物業類型": "category",
    leasetype: "leaseType",
    "鋪位租期": "leaseType",
    "舖位租期": "leaseType",
    "長短租": "leaseType",
    "租期類型": "leaseType",
    "商鋪類型": "leaseType",
    "鋪位類型": "leaseType",
    unittype: "unitType",
    "單位類型": "unitType",
    "獨立/分間": "unitType",
    "獨立/分間/合租": "unitType",
    totalslots: "totalSlots",
    "合租總人數": "totalSlots",
    "可住人數": "totalSlots",
    "總人數": "totalSlots",
    "合租人數": "totalSlots",
    "總名額": "totalSlots",
    availableslots: "availableSlots",
    "尚餘合租位": "availableSlots",
    "尚餘名額": "availableSlots",
    "剩餘名額": "availableSlots",
    "剩餘合租位": "availableSlots",
    "尚餘位置": "availableSlots",
    "空位": "availableSlots",
    price: "price",
    "月租": "price",
    "價錢": "price",
    "租金": "price",
    area: "area",
    "實用面積": "area",
    "面積": "area",
    "呎數": "area",
    layout: "layout",
    "間隔": "layout",
    floor: "floor",
    "樓層": "floor",
    "層數": "floor",
    address: "address",
    "地址": "address",
    "位置": "address",
    status: "status",
    "狀態": "status",
    tags: "tags",
    "特色標籤": "tags",
    "標籤": "tags",
    coverimage: "coverImage",
    "封面相片": "coverImage",
    "封面圖片": "coverImage",
    gallery: "gallery",
    "更多相片": "gallery",
    "預覽相片": "gallery",
    googlephotosurl: "googlePhotosUrl",
    "googlephotos連結": "googlePhotosUrl",
    "google photos連結": "googlePhotosUrl",
    "google photo連結": "googlePhotosUrl",
    "google相簿": "googlePhotosUrl",
    "相簿連結": "googlePhotosUrl",
    description: "description",
    "詳細描述": "description",
    "介紹": "description",
    "簡介": "description",
    terms: "terms",
    "租約備註": "terms",
    "備註": "terms",
    updatedat: "updatedAt",
    "更新日期": "updatedAt"
  };

  function mapCsvRowsToListings(rows, defaultCategory) {
    if (!rows || rows.length < 2) return [];
    const headers = rows[0].map((h) => {
      const key = String(h || "").trim().toLowerCase();
      return HEADER_MAP[key] || HEADER_MAP[String(h || "").trim()] || null;
    });

    const items = [];
    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const obj = {};
      headers.forEach((field, colIdx) => {
        if (field) {
          obj[field] = row[colIdx] !== undefined ? row[colIdx] : "";
        }
      });
      if (!obj.category && defaultCategory) {
        obj.category = defaultCategory;
      }
      if (obj.title || obj.id) {
        items.push(normalizeListing(obj, items.length));
      }
    }
    return items;
  }

  function extractSheetMeta(rawUrl) {
    const url = String(rawUrl || "").trim();
    const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!match || !match[1]) return null;
    const gidMatch = url.match(/[?&#]gid=(\d+)/);
    return {
      sheetId: match[1],
      gid: gidMatch ? gidMatch[1] : ""
    };
  }

  function formatGvizCell(cell) {
    if (!cell || cell.v === null || cell.v === undefined) return "";
    if (typeof cell.v === "string" && /^Date\(\d+,\d+,\d+/.test(cell.v)) {
      if (cell.f) return String(cell.f);
      const parts = cell.v.match(/\d+/g);
      if (parts && parts.length >= 3) {
        const y = parts[0];
        const m = String(Number(parts[1]) + 1).padStart(2, "0");
        const d = String(Number(parts[2])).padStart(2, "0");
        return `${y}-${m}-${d}`;
      }
    }
    if (typeof cell.v === "number") return String(cell.v);
    return String(cell.v);
  }

  function parseGvizTableToRows(table) {
    if (!table || !Array.isArray(table.rows)) return [];
    const colLabels = (table.cols || []).map((c) => String((c && c.label) || "").trim());
    const hasRecognizedHeader = colLabels.some((lbl) => {
      const lower = lbl.toLowerCase();
      return Boolean(HEADER_MAP[lower] || HEADER_MAP[lbl]);
    });

    const dataRows = table.rows.map((r) => {
      const cells = (r && r.c) || [];
      return cells.map(formatGvizCell);
    });

    if (hasRecognizedHeader) {
      return [colLabels, ...dataRows];
    }
    return dataRows;
  }

  /**
   * 透過 JSONP 讀取 Google Sheets（完全不受本機 file:// 跨域 CORS 限制！）
   */
  function fetchViaGvizJsonp(sheetId, gid, defaultCategory) {
    return new Promise((resolve, reject) => {
      if (typeof document === "undefined") {
        reject(new Error("非瀏覽器環境"));
        return;
      }

      const cbName = "__hkRentalGvizCb_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
      const script = document.createElement("script");
      let settled = false;

      const cleanup = () => {
        clearTimeout(timer);
        try {
          delete global[cbName];
        } catch {
          global[cbName] = undefined;
        }
        if (script.parentNode) script.parentNode.removeChild(script);
      };

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error("讀取 Google Sheets 逾時，請檢查網絡連線或確認試算表已開放檢視權限。"));
      }, 9000);

      global[cbName] = (resp) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (!resp || resp.status === "error") {
          const detail =
            resp && resp.errors && resp.errors[0]
              ? resp.errors[0].detailed_message || resp.errors[0].message
              : "權限不足或分頁不存在";
          reject(new Error(`Google Sheets 回傳錯誤：${detail}（請確認試算表右上角「共用」已設為「任何知道連結的人（檢視者）」）。`));
          return;
        }
        const rows = parseGvizTableToRows(resp.table);
        const listings = mapCsvRowsToListings(rows, defaultCategory);
        if (listings.length === 0) {
          reject(new Error("試算表內找不到有效租盤資料，請檢查第一行欄位名稱是否包含「編號」「樓盤名稱」等。"));
          return;
        }
        resolve(listings);
      };

      script.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(
          new Error(
            "無法讀取 Google Sheets！請確認該試算表右上角「共用 → 一般存取權」已改為「任何知道連結的人（檢視者）」。"
          )
        );
      };

      const gidParam = gid ? `&gid=${encodeURIComponent(gid)}` : "";
      script.src = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=responseHandler:${cbName}&headers=1${gidParam}&_t=${Date.now()}`;
      document.head.appendChild(script);
    });
  }

  function buildCandidateSheetUrls(rawUrl) {
    const url = String(rawUrl || "").trim();
    if (!url) return [];

    const meta = extractSheetMeta(url);
    if (meta) {
      const gidParam = meta.gid ? `&gid=${meta.gid}` : "";
      const gvizUrl = `https://docs.google.com/spreadsheets/d/${meta.sheetId}/gviz/tq?tqx=out:csv${gidParam}`;
      const exportUrl = `https://docs.google.com/spreadsheets/d/${meta.sheetId}/export?format=csv${gidParam}`;
      return [gvizUrl, exportUrl];
    }

    return [normalizeGoogleSheetUrl(url)];
  }

  async function fetchCsvText(targetUrl) {
    const cacheBuster = targetUrl.includes("?") ? `&_t=${Date.now()}` : `?_t=${Date.now()}`;
    const response = await fetch(targetUrl + cacheBuster, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`無法讀取試算表（HTTP ${response.status}），請確認已設定為「任何知道連結的人皆可檢視」或已「發佈至網絡」。`);
    }
    const text = await response.text();
    if (text.trim().startsWith("<!DOCTYPE html") || text.trim().startsWith("<html")) {
      throw new Error("回傳內容為網頁而非 CSV，請確認 Google Sheets 分享權限已開放為「任何知道連結的人（檢視者）」。");
    }
    return text;
  }

  async function fetchFromGoogleSheet(rawUrl, defaultCategory) {
    const meta = extractSheetMeta(rawUrl);
    let lastError = null;

    // 1. 優先使用 JSONP（支援本機 file:// 及任何網頁伺服器，完全無 CORS 問題）
    if (meta) {
      try {
        return await fetchViaGvizJsonp(meta.sheetId, meta.gid, defaultCategory);
      } catch (err) {
        lastError = err;
      }
    }

    // 2. 後備方案：使用 fetch 讀取 CSV（適用於「發佈到網絡」的 /pub?output=csv 連結）
    const candidates = buildCandidateSheetUrls(rawUrl);
    for (const candidateUrl of candidates) {
      try {
        const text = await fetchCsvText(candidateUrl);
        const rows = parseCsv(text);
        const listings = mapCsvRowsToListings(rows, defaultCategory);
        if (listings.length > 0) {
          return listings;
        }
        lastError = new Error("試算表內找不到有效租盤資料，請檢查第一行標題欄位名稱。");
      } catch (err) {
        if (!lastError) lastError = err;
      }
    }

    throw lastError || new Error("讀取 Google Sheets 失敗");
  }

  /**
   * 載入租盤資料：支援雙分頁（住宅＋商鋪分開）或單一分頁 Google Sheets，否則使用本地資料
   */
  async function loadListings() {
    const config = getConfig();
    const resUrl = String(config.googleSheetResidentialUrl || "").trim();
    const shopUrl = String(config.googleSheetShopUrl || "").trim();

    if (resUrl || shopUrl) {
      try {
        const jobs = [];
        if (resUrl) jobs.push(fetchFromGoogleSheet(resUrl, "住宅"));
        if (shopUrl) jobs.push(fetchFromGoogleSheet(shopUrl, "商鋪"));
        const results = await Promise.all(jobs);
        const merged = results.flat();
        return {
          listings: merged,
          source: "google_sheets",
          error: null
        };
      } catch (err) {
        console.warn("Google Sheets 雙分頁同步失敗，改用本地資料:", err);
        return {
          listings: getLocalListings(),
          source: "local_fallback",
          error: err.message
        };
      }
    }

    if (config.googleSheetCsvUrl && config.googleSheetCsvUrl.trim()) {
      try {
        const sheetListings = await fetchFromGoogleSheet(config.googleSheetCsvUrl);
        return {
          listings: sheetListings,
          source: "google_sheets",
          error: null
        };
      } catch (err) {
        console.warn("Google Sheets 同步失敗，改用本地資料:", err);
        return {
          listings: getLocalListings(),
          source: "local_fallback",
          error: err.message
        };
      }
    }

    return {
      listings: getLocalListings(),
      source: localStorage.getItem(STORAGE_LISTINGS_KEY) ? "local_admin" : "default_file",
      error: null
    };
  }

  function cleanPhone(phone) {
    return String(phone || "").replace(/[^\d]/g, "");
  }

  function formatPrice(amount) {
    const num = Number(amount) || 0;
    return "HK$ " + num.toLocaleString("en-US");
  }

  function buildWhatsAppUrl(listing, configOverride) {
    const cfg = configOverride || getConfig();
    const phone = cleanPhone(cfg.whatsappNumber);
    const typeLabel = listing.leaseType
      ? `${listing.leaseType}（${listing.category}）`
      : `${listing.unitType} · ${listing.category}`;
    const lines = [
      `你好！我喺「${cfg.siteName}」網站見到以下租盤，想查詢詳情：`,
      `• 盤號：${listing.id}`,
      `• 樓盤：${listing.title}`,
      `• 地區：${listing.region}（${listing.district || "—"}）`,
      `• 類型：${typeLabel}`,
      `• 月租：${formatPrice(listing.price)}`
    ];
    if (listing.area) lines.push(`• 面積：約 ${listing.area} 呎`);
    lines.push("請問現時仲有冇位可以預約睇樓？謝謝！");
    return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  function buildCoLivingWhatsAppUrl(listing, configOverride) {
    const cfg = configOverride || getConfig();
    const phone = cleanPhone(cfg.whatsappNumber);
    const total = listing.totalSlots || 0;
    const avail = listing.availableSlots || 0;
    const isFull = avail <= 0;
    const lines = [
      `你好！我喺「${cfg.siteName}」網站見到以下【合租單位】，想查詢合租事宜：`,
      `• 盤號：${listing.id}`,
      `• 樓盤：${listing.title}`,
      `• 地區：${listing.region}（${listing.district || "—"}）`,
      `• 合租名額：可住 ${total} 人（${isFull ? "目前暫滿，想查詢候補或相近合租盤" : `現時尚餘 ${avail} 個合租位`}）`,
      `• 月租：${formatPrice(listing.price)}`
    ];
    if (listing.area) lines.push(`• 單位面積：約 ${listing.area} 呎`);
    lines.push(isFull ? "請問如有位騰出或同區有其他合租單位可否通知我？謝謝！" : "請問現時仲可以預約睇樓及申請合租嗎？謝謝！");
    return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  function buildGeneralWhatsAppUrl(configOverride) {
    const cfg = configOverride || getConfig();
    const phone = cleanPhone(cfg.whatsappNumber);
    const msg = `你好！我喺「${cfg.siteName}」網站睇緊租盤，想查詢香港／九龍／新界最新出租單位或商鋪資料，謝謝！`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  }

  function csvEscape(value) {
    const str = String(value === undefined || value === null ? "" : value);
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function exportListingsToCsv(listings) {
    const headers = [
      "編號",
      "樓盤名稱",
      "區域",
      "分區",
      "類別",
      "鋪位租期",
      "單位類型",
      "合租總人數",
      "尚餘合租位",
      "月租",
      "實用面積",
      "間隔",
      "樓層",
      "地址",
      "狀態",
      "特色標籤",
      "封面相片",
      "更多相片",
      "GooglePhotos連結",
      "詳細描述",
      "租約備註",
      "更新日期"
    ];

    const lines = [headers.map(csvEscape).join(",")];
    listings.forEach((item) => {
      const row = [
        item.id,
        item.title,
        item.region,
        item.district,
        item.category,
        item.category !== "住宅" ? (item.leaseType || "長租鋪") : "",
        item.unitType,
        item.unitType === "合租單位" ? item.totalSlots : "",
        item.unitType === "合租單位" ? item.availableSlots : "",
        item.price,
        item.area,
        item.layout,
        item.floor,
        item.address,
        item.status,
        (item.tags || []).join("、"),
        item.coverImage,
        (item.gallery || []).join(" | "),
        item.googlePhotosUrl,
        item.description,
        item.terms,
        item.updatedAt
      ];
      lines.push(row.map(csvEscape).join(","));
    });

    return "\uFEFF" + lines.join("\r\n");
  }

  function exportResidentialToCsv(listings) {
    const headers = [
      "編號",
      "樓盤名稱",
      "區域",
      "分區",
      "類別",
      "單位類型",
      "合租總人數",
      "尚餘合租位",
      "月租",
      "實用面積",
      "間隔",
      "樓層",
      "地址",
      "狀態",
      "特色標籤",
      "封面相片",
      "更多相片",
      "GooglePhotos連結",
      "詳細描述",
      "租約備註",
      "更新日期"
    ];
    const residential = listings.filter((x) => x.category === "住宅");
    const lines = [headers.map(csvEscape).join(",")];
    residential.forEach((item) => {
      const row = [
        item.id,
        item.title,
        item.region,
        item.district,
        "住宅",
        item.unitType,
        item.unitType === "合租單位" ? item.totalSlots : "",
        item.unitType === "合租單位" ? item.availableSlots : "",
        item.price,
        item.area,
        item.layout,
        item.floor,
        item.address,
        item.status,
        (item.tags || []).join("、"),
        item.coverImage,
        (item.gallery || []).join(" | "),
        item.googlePhotosUrl,
        item.description,
        item.terms,
        item.updatedAt
      ];
      lines.push(row.map(csvEscape).join(","));
    });
    return "\uFEFF" + lines.join("\r\n");
  }

  function exportShopsToCsv(listings) {
    const headers = [
      "編號",
      "樓盤名稱",
      "區域",
      "分區",
      "類別",
      "商鋪類型",
      "月租",
      "實用面積",
      "間隔",
      "樓層",
      "地址",
      "狀態",
      "特色標籤",
      "封面相片",
      "更多相片",
      "GooglePhotos連結",
      "詳細描述",
      "租約備註",
      "更新日期"
    ];
    const shops = listings.filter((x) => x.category !== "住宅");
    const lines = [headers.map(csvEscape).join(",")];
    shops.forEach((item) => {
      const row = [
        item.id,
        item.title,
        item.region,
        item.district,
        item.category || "商鋪",
        item.leaseType || "長租鋪",
        item.price,
        item.area,
        item.layout,
        item.floor,
        item.address,
        item.status,
        (item.tags || []).join("、"),
        item.coverImage,
        (item.gallery || []).join(" | "),
        item.googlePhotosUrl,
        item.description,
        item.terms,
        item.updatedAt
      ];
      lines.push(row.map(csvEscape).join(","));
    });
    return "\uFEFF" + lines.join("\r\n");
  }

  function exportListingsToDataJs(listings) {
    return (
      "/**\n * 租盤資料 (data.js) — 由管理後台自動匯出\n */\nwindow.DEFAULT_LISTINGS = " +
      JSON.stringify(listings, null, 2) +
      ";\n"
    );
  }

  function exportConfigToConfigJs(config) {
    return (
      "/**\n * 網站基本設定檔 (config.js) — 由管理後台自動匯出\n */\nwindow.SITE_CONFIG = " +
      JSON.stringify(config, null, 2) +
      ";\n"
    );
  }

  function triggerDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  global.RentalStore = {
    getConfig,
    saveLocalConfig,
    clearLocalConfig,
    getLocalListings,
    saveLocalListings,
    clearLocalListings,
    hasLocalOverrides,
    normalizeGoogleSheetUrl,
    normalizeImageUrl,
    normalizeListing,
    fetchFromGoogleSheet,
    loadListings,
    formatPrice,
    buildWhatsAppUrl,
    buildCoLivingWhatsAppUrl,
    buildGeneralWhatsAppUrl,
    exportListingsToCsv,
    exportResidentialToCsv,
    exportShopsToCsv,
    exportListingsToDataJs,
    exportConfigToConfigJs,
    triggerDownload
  };
})(window);
