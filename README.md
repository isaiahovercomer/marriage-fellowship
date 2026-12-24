# 適婚聖徒交通平台（marriage-fellowship）

在主裏成家：適婚聖徒用 LINE 或 Google 登入後填寫資料、交託服事的父老；父老瀏覽隱藏姓名的資料庫；系統只告訴聖徒該找哪一位父老交通。

- 網站：https://greatmystery.pages.dev/ （Cloudflare Pages 專案 `greatmystery`，直接上傳；舊網址 isaiahovercomer.github.io/marriage-fellowship 會自動轉過來）
- 目前版本：v0.5.0（2026/12/26）；後端 v0.5.0（Apps Script 要貼上新的 Code.gs、執行一次 `setup()` 補欄位並建立新版本）
- 隱私說明：https://greatmystery.pages.dev/privacy

## 架構

| 部分 | 位置 |
|---|---|
| 前端 | 這個 repo 的 main 分支是原始檔；網站放在 Cloudflare Pages 專案 `greatmystery`。純靜態檔，沒有任何真實資料。 |
| 後端 | Google Apps Script 網頁應用程式（`Code.gs`），綁定在私人試算表「適婚聖徒資料庫」上。 |
| 資料 | 試算表分頁：適婚聖徒、服事父老、帳號、登入（隱藏）、紀錄、設定。 |
| 登入 | LINE（LIFF）與 Google（Google Identity Services）。後端向 LINE／Google 驗證身分後才給資料。 |

## 檔案

- `index.html`、`style.css`：頁面外框與「晨光裏的家」樣式。
- `config.js`：後端網址、LIFF ID、Google 用戶端 ID。三個都是公開代號，不是密碼。
- `core.js`：欄位定義（9 步 66 欄）、配對規則、文字匯入。前端與後端共用。
- `app.js`：聖徒與父老的畫面。
- `admin.js`：管理用的畫面，後端確認是站長或管理者後才載入。
- `export.js`：把一位聖徒的資料存成圖片、PDF、Word；站長或管理者按了匯出才載入（html2canvas、jsPDF、docx 由 jsDelivr 載入，全部在裝置上製作）。
- `server.js`：資料處理邏輯（權限、隱私過濾、推薦、管理動作）。後端使用；示範模式也用同一份。
- `gas/gas.js`：Apps Script 專用（試算表存取、登入驗證、`doPost`、`setup`）。
- `Code.gs`：由 `tools/build-gs.sh` 把 `core.js`＋`server.js`＋`gas/gas.js` 組合而成，貼到 Apps Script 用。
- `demo.js`：示範模式的虛構資料（`config.js` 的 `api` 留空、且不在正式網址時才會用到）。
- `i18n.js`：英文介面的對照表（中文字串 → 英文，選英文時才下載）。資料仍以中文儲存；管理後台只有中文。改了畫面文字後執行 `node tests/i18n-check.js -v` 看有沒有漏掉。
- 照片：前端把照片縮到長邊 1000 像素以內的 JPEG（約 300 KB 以下）再上傳；後端以文字分段存在另一份私人試算表「適婚聖徒資料庫－照片」（第一次上傳時自動建立，編號記在「設定」的 `photoSheetId`），不需要雲端硬碟權限。只有本人、信託父老、站長看得到；本人選「開放給所有父老」時名單上的父老才看得到。
- 照片／PDF／Word 帶入：都在使用者的裝置上處理，檔案不上傳。Word 用 mammoth、PDF 用 pdf.js、圖片與掃描檔用 Tesseract.js（繁體中文），從 jsDelivr 下載，版本寫在 `app.js` 的 `LIB`。
- 信息選讀：`docs/<id>.json` 是放在本站閱讀的篇目，用 `python3 tools/docx2doc.py <id> <檔案.docx>` 從 Word 檔轉出來（只重新排版，不改文字），再把篇目加進 `app.js` 的 `DOCS.vision.files`；只放連結的篇目寫在 `DOCS.vision.links`。《初信造就》三篇已改為站內閱讀：資料檔 `docs/cx-30.json`～`cx-32.json` 用 `python3 tools/ezoe2doc.py <來源目錄> <輸出目錄>` 從 ezoe.work 的簡體原網頁轉成繁體（只轉字形與排版，不改文字），並在 `DOCS.vision.links` 各篇加上 `id`，就會出現「開啟閱讀」。這一頁不用登入就看得到，repo 也是公開的。
- `privacy.html`：個人資料與隱私說明（Google 登入設定的隱私權政策連結指向這一頁）。
- `tools/gen-images.py`：產生圖示與連結預覽縮圖（`img/`）。縮圖改版時，`index.html` 裏 og:image 後面的 `?v=` 要跟著改，LINE 才會抓新的。
- `CHANGELOG.md`：工作日誌（修正、管理後台的更新、部署紀錄）。
- `tests/server.test.js`：`node tests/server.test.js` 檢查權限與隱私規則。

## 誰看得到什麼（後端強制）

- 聖徒：只有自己的資料；推薦只回傳對方父老的姓名、電話、LINE 與對方編號。
- 父老：看得到已確認、未暫停的聖徒條件；姓名、電話、LINE、健康資料、填表人不給，出生預設只給年次；管理者在「公開設定」設成看不到的欄位也不給。自己服事的聖徒看得到全部。
- 管理者：全部聖徒與父老資料（新增、編輯、轉給其他父老、刪除）、公開設定、匯出；拿不到帳號、操作紀錄、試算表連結和站長的設定，不能改任何人的身分。由站長在「帳號與權限」指定。
- 站長：全部資料與管理功能。站長＝試算表「設定」分頁 `adminEmails` 裏的 Google 帳號（可再加綁 LINE）。

## 登入設定

- LINE：Provider「CITC」的 LINE Login channel「活動報名」（Channel ID 2012412693）底下的 LIFF「適婚聖徒交通平台」`2012412693-5fnNq9HK`，Endpoint 是網站網址，scopes openid＋profile。
- Google：Google Cloud 專案 `marriage-fellowship` 的 Google Auth Platform，對象「外部」、發布狀態「實際運作中」；OAuth 用戶端「marriage-fellowship web」，已授權的 JavaScript 來源 `https://greatmystery.pages.dev`。沒有上傳標誌、只用基本登入資料，所以不用送審。
- 後端驗證用的 `googleClientId`、`lineChannelId` 放在試算表「設定」分頁。

## 改版流程

1. 版本號一起改：`app.js` 的 `VERSIONS`、`sw.js` 的 `CACHE` 與檔名後的 `?v=`、`index.html` 和 `privacy.html` 的 `?v=`。`core.js` 的 `CORE_VERSION` 是後端版本，後端有改才改，並重新部署。
2. `VERSIONS` 是給所有人看的更新紀錄，只寫新增的功能；管理後台的更新和修正的過程寫在 `CHANGELOG.md`。
3. 前端：commit、push 到 main；執行 `sh tools/build-site.sh` 產生 `dist/greatmystery-site.zip`，到 Cloudflare 控制台 Workers & Pages → greatmystery → Create deployment 上傳。GitHub Pages 只放 `redirect` 分支（把舊網址轉到新網址）。
4. 要換網址或部署到新網址之前，先讓使用者選網址。
5. 後端有改（`core.js`、`server.js`、`gas/gas.js`）：執行 `sh tools/build-gs.sh`，把 `Code.gs` 貼到 Apps Script 專案，儲存；欄位有增加就執行 `setup`；「部署 → 管理部署作業 → 編輯 → 建立新版本」（網址不變）。
6. 真實資料只放在私人試算表，不要放進這個 repo，也不要放進測試檔。

## 還沒做的

- 照片上傳、照片／PDF／Word 自動辨識
- 信息選讀與見證選集的內容上傳（比照信息文字閱讀網頁）
- 英文介面
