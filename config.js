/**
 * 網站基本設定檔 (config.js)
 * 你可以直接修改此檔案，或在管理後台 (admin.html) 內修改並匯出。
 */
window.SITE_CONFIG = {
  // 網站 / 品牌名稱
  siteName: "港居租務",
  siteSubtitle: "HK SPACES · 住宅及商鋪出租",
  heroTitle: "嚴選香港住宅及商鋪租盤",
  heroDescription: "涵蓋港島、九龍、新界獨立單位及分間單位，提供高清 Google Photos 相簿及一鍵 WhatsApp 預約睇樓。",

  // 你的 WhatsApp 聯絡電話（包含區號，不要加 + 號或空格，例如香港電話 85291234567）
  whatsappNumber: "85291234567",
  // 接收「幫你放盤」表格資料及相片的電郵地址
  ownerEmail: "fungogo412@gmail.com",
  contactName: "陳先生（業主／租務顧問）",
  officeHours: "每日 09:30 - 21:30 歡迎查詢",

  // Google Sheets 即時同步 CSV 連結（選填）
  // 方式 A（單一分頁）：把住宅及商鋪放同一分頁，填 googleSheetCsvUrl
  // 方式 B（雙分頁更整齊）：把住宅及商鋪分別放在兩個分頁，填下方兩個連結（如有填寫會優先使用）
  googleSheetCsvUrl: "",
  googleSheetResidentialUrl: "https://docs.google.com/spreadsheets/d/1tR0epF7E9CHClyGsFy38bAitKGv9EaqGKRCmBitpaNI/export?format=csv&gid=738604699",
  googleSheetShopUrl: "https://docs.google.com/spreadsheets/d/1tR0epF7E9CHClyGsFy38bAitKGv9EaqGKRCmBitpaNI/export?format=csv&gid=137638803",

  // 管理後台預設密碼（建議上線前更改）
  adminPasscode: "8888"
};
