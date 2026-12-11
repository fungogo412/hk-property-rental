# 港居租務｜香港住宅及商鋪出租網站

一個專為香港樓盤及商鋪出租而設的輕量級網站，無需伺服器或月費資料庫，隨時可在電腦或手機輕鬆更新租盤資料及價錢。

## 主要功能

1. **三區分類篩選**：支援 **香港島 / 九龍 / 新界** 快速切換及實時盤源數量顯示。
2. **單位類型及用途分類**：支援 **獨立單位 / 分間單位**，以及 **住宅 / 商鋪 / 工廈商廈** 篩選、關鍵字搜尋、月租預算及排序。
3. **Google Photos 高清相簿整合**：每個租盤卡片及詳情頁均設有「Google Photos 查看更多相片」按鈕，直接連到你建立的 Google Photos 共享相簿。
4. **一鍵 WhatsApp 查詢**：點擊即開啟 WhatsApp 並自動填寫盤號、樓盤名稱、地區、單位類型及月租，讓你即時知道客人查詢哪一個單位。
5. **超簡單更新樓盤及價錢（兩種方式任選）**：
   - **方法 A（最推薦）Google Sheets 即時同步**：在 `admin.html` 下載 CSV 範本並匯入 Google Sheets，之後用手機改試算表的價錢或新增樓盤，網站就會自動更新，無需改程式碼。
   - **方法 B：內置業主管理後台 (`admin.html`)**：登入後台（預設密碼 `8888`），可直接快速改價、切換「招租中／已租出」、新增或刪除租盤，完成後一鍵下載 `data.js` 及 `config.js` 覆蓋原檔即可。

## 檔案結構

- `index.html`：客人瀏覽的前台租盤網站
- `admin.html`：業主管理後台（新增/編輯/改價/連接 Google Sheets）
- `config.js`：網站名稱、WhatsApp 電話號碼、Google Sheets 連結、後台密碼
- `data.js`：預設租盤資料
- `store.js`：資料處理、Google Sheets CSV 解析與 WhatsApp 連結工具
- `app.js` / `admin.js`：前台與後台邏輯
- `styles.css` / `admin.css`：版面樣式
- `images/`：示範樓盤相片

## 如何免費放上網（3 分鐘上線）

此網站屬於純靜態網頁，你可以將整個 `hk-property-rental` 資料夾免費部署到以下任一平台：
- **Netlify Drop**：前往 [app.netlify.com/drop](https://app.netlify.com/drop)，直接把整個資料夾拖拉進去即獲免費網址。
- **Cloudflare Pages** 或 **GitHub Pages**：上傳整個資料夾即可免費託管並綁定自訂域名。
