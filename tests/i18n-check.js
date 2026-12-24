// 檢查 app.js 裏的畫面文字有沒有漏掉英文對照（只看片段，組合出來的句子請用瀏覽器實際切換檢查）
const fs=require('fs'),path=require('path');
global.window={};global.document={};global.NodeFilter={};
require(path.join(__dirname,'..','i18n.js'));
const tx=window.I18N.text,D=window.I18N.dict,src=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8').replace(/\/\/[^\n]*/g,'');
const miss=new Set();
for(const m of src.matchAll(/[\u3400-\u9fff][^<>`${}'"\n]*[\u3400-\u9fff。！？：）」…]|[\u3400-\u9fff]/g)){const t=m[0].replace(/\s+/g,' ').trim();if(t.length>=4&&tx(t)==null&&D['@'+t]===undefined)miss.add(t)}
console.log('沒有完整對照的片段（多半是組合句的一部分或版面範例）：'+miss.size);
if(process.argv[2]==='-v')console.log([...miss].join('\n'));
