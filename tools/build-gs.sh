#!/bin/sh
# 組合 Apps Script 後端：core.js＋server.js＋gas/gas.js → Code.gs
cd "$(dirname "$0")/.." || exit 1
{ echo "/* 適婚聖徒交通平台後端 Code.gs（自動組合：core.js＋server.js＋gas/gas.js，請改原始檔後重新組合） */"; cat core.js; echo; cat server.js; echo; cat gas/gas.js; } > Code.gs
node -e "require('fs').copyFileSync('Code.gs','/tmp/_codegs.js')" && node --check /tmp/_codegs.js && echo "Code.gs OK"
