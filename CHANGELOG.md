# 工作日誌

給維護的人看的紀錄：修正、管理後台的更新、部署。給所有人看的更新紀錄在 `app.js` 的 `VERSIONS`。

## v0.2.1（2026/12/24）

- 新增 `privacy.html`（個人資料與隱私說明），頁尾加上連結。
- 修正：正式網址上頁首下方多出一條空白的淡黃色橫條。原因是 `.demo{display:flex}` 蓋掉了 `hidden` 屬性；加上 `[hidden]{display:none!important}`。
- `config.js` 填入後端網址、LIFF ID、Google 用戶端 ID。
- 部署：GitHub Pages 開啟（main／root）。Google 登入發布為「實際運作中」，品牌頁填了首頁與隱私權政策連結。試算表「設定」填入 `googleClientId`、`lineChannelId`。
- 後端沒有改，維持 v0.2.0（Apps Script 部署版本 1）。

## v0.2.0（2026/12/24）

- LINE（LIFF）與 Google 登入、Apps Script 後端、管理後台、可安裝到主畫面、晨光風格。
- 後端：Apps Script 專案「適婚聖徒交通平台後端」綁在私人試算表「適婚聖徒資料庫」，執行 `setup` 建立帳號、登入、紀錄、設定四個分頁。
