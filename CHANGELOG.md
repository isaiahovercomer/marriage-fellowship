# 工作日誌

給維護的人看的紀錄：修正、管理後台的更新、部署。給所有人看的更新紀錄在 `app.js` 的 `VERSIONS`。

## v0.3.1（2026/12/25）

- 信息選讀放上使用者提供的三個 Word 檔「青年聖徒在婚姻與擇配上應有的認識」（一）（二）（三），在站內用閱讀版面顯示：篇題置中、大點中點懸掛編號、經文暗紅、敘述深藍。文字與原檔逐字相同（只整理空白）。
- 新增 `tools/docx2doc.py`、`docs/yp-1.json`～`yp-3.json`；`build-site.sh` 會把 `docs/` 一起打包。
- 後端沒有改（v0.3.0，Apps Script 部署版本 2）。

## v0.3.0（2026/12/25）

- 照片上傳：表單第五步可以放最多 3 張，選好就存；可以放大、刪除。後端新增 `addMyPhoto`、`deleteMyPhoto`、`photos`、`adminDeletePhoto`，刪除聖徒資料時一併刪照片。照片存在另一份私人試算表（建不了檔時改放資料庫裏的隱藏分頁「照片」）。
- 權限：照片只給本人、信託父老、站長；本人選「開放給所有父老」且已確認、沒有暫停時，名單上的父老才看得到。被推薦的一方永遠看不到。存檔不能改照片清單。
- 照片／PDF／Word（.docx）／文字檔帶入欄位：在裝置上辨識，不上傳。PDF 裏長得一樣的部首字元（⼤、⽣、⽉…）先換回一般的字再辨識標題。掃描的 PDF 只辨識前 3 頁。
- 英文介面：右上角 EN／中文 切換，會記住；瀏覽器語言是英文時預設英文。版面範例的示意文字和使用者自己填的內容維持中文。
- 信息選讀：先放上《初信造就》第三十篇〈婚姻〉、第三十一篇〈擇配〉、第三十二篇〈夫婦〉的連結（另開分頁到 ezoe.work 的原頁，不把全文複製到本站）。篇目寫在 `app.js` 的 `DOCS.vision.links`。
- 頁首在窄螢幕（360）不再超出畫面。
- 測試：後端 251 項、試算表轉接 53 項（含照片分段存取）、瀏覽器流程（照片、權限、四種檔案帶入、中英文 360 寬不超出）。
- 後端 v0.3.0：Apps Script 要貼上新的 Code.gs 並建立新版本。

## v0.2.3（2026/12/24）

- 連結預覽縮圖 `img/og.png` 重做：內容置中（LINE 裁成正方形時標題不會被切掉）、標題改用和網站一樣的霞鶩文楷、加上網址 greatmystery.pages.dev。
- `index.html` 補上 og:site_name、og:locale、og:image 的寬高與說明、twitter 的標題／說明／圖片；og:image 加上 `?v=`。
- 新增 `tools/gen-images.py`（圖示與縮圖的產生程式）。圖示沒有改。

## v0.2.2（2026/12/24）

- 網址改為 https://greatmystery.pages.dev/ （使用者選定）。前端搬到 Cloudflare Pages 專案 `greatmystery`（直接上傳），新增 `_headers` 與 `tools/build-site.sh`。
- LINE LIFF 的 Endpoint、Google 登入的 JavaScript 來源與品牌頁連結都改成新網址。
- 舊網址 isaiahovercomer.github.io/marriage-fellowship 改由 `redirect` 分支轉址。
- 正式網址判斷加上 pages.dev（正式網址不啟用示範模式）。

## v0.2.1（2026/12/24）

- 新增 `privacy.html`（個人資料與隱私說明），頁尾加上連結。
- 修正：正式網址上頁首下方多出一條空白的淡黃色橫條。原因是 `.demo{display:flex}` 蓋掉了 `hidden` 屬性；加上 `[hidden]{display:none!important}`。
- `config.js` 填入後端網址、LIFF ID、Google 用戶端 ID。
- 部署：GitHub Pages 開啟（main／root）。Google 登入發布為「實際運作中」，品牌頁填了首頁與隱私權政策連結。試算表「設定」填入 `googleClientId`、`lineChannelId`。
- 後端沒有改，維持 v0.2.0（Apps Script 部署版本 1）。

## v0.2.0（2026/12/24）

- LINE（LIFF）與 Google 登入、Apps Script 後端、管理後台、可安裝到主畫面、晨光風格。
- 後端：Apps Script 專案「適婚聖徒交通平台後端」綁在私人試算表「適婚聖徒資料庫」，執行 `setup` 建立帳號、登入、紀錄、設定四個分頁。
