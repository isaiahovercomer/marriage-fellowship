#!/bin/sh
# 產生要上傳到 Cloudflare Pages（專案 greatmystery）的檔案：dist/greatmystery-site.zip
# 只放網站用得到的檔案；後端原始檔、測試、示範資料不上傳。
cd "$(dirname "$0")/.." || exit 1
rm -rf dist && mkdir -p dist/site/img
cp version.json dist/site/
cp index.html privacy.html style.css core.js config.js app.js admin.js export.js i18n.js manifest.json sw.js _headers dist/site/
cp img/*.png dist/site/img/
mkdir -p dist/site/docs && cp docs/*.json dist/site/docs/
(cd dist/site && python3 -c "
import zipfile,os
z=zipfile.ZipFile('../greatmystery-site.zip','w',zipfile.ZIP_DEFLATED)
for r,d,f in os.walk('.'):
    for n in sorted(f):
        p=os.path.join(r,n); z.write(p,os.path.relpath(p,'.'))
z.close()")
ls -la dist/greatmystery-site.zip
