/* 適婚聖徒交通平台後端 Code.gs（自動組合：core.js＋server.js＋gas/gas.js，請改原始檔後重新組合） */
/* 適婚聖徒交通平台：欄位定義、配對規則、資料處理邏輯。
   同一份程式給網站與 Google Apps Script 後端共用。 */
var CORE_VERSION='0.5.0';

// ───────── 欄位定義 ─────────
// ty: text/tel/num/date/sel/one(單選)/many(複選)/area/photos/check　req: 必填
// vis: 't'=不公開（只有信託父老與負責服事的弟兄）　'age'=其他父老只看年次　'pub'=顯示給被推薦的一方　'photo'=本人決定
var CITIES=['台中市','彰化縣','南投縣','苗栗縣','雲林縣','台北市','新北市','桃園市','新竹縣市','嘉義縣市','台南市','高雄市','屏東縣','宜蘭縣','花蓮縣','台東縣','基隆市','離島','海外'];
var COND_KEYS=['穩定聚會','愛主、願意服事聖徒','願意打開家','有穩定工作','參加過全時間訓練','父母已得救','願意生養兒女','在台中成家','會司琴或樂器','外語能力','有全時間或海外開展的心願'];
var NO_KEYS=['沒有穩定聚會','不方便打開家','沒有穩定工作','家人反對信主','曾有婚姻'];
var STEPS=[
 {id:'basic',t:'基本資料',d:'姓名和電話不公開，只有您信託的父老與負責婚姻服事的弟兄看得到。',f:[
  {k:'name',l:'姓名',ty:'text',req:1,vis:'t'},
  {k:'gender',l:'弟兄或姊妹',ty:'one',o:['弟兄','姊妹'],req:1,use:'只配對弟兄與姊妹'},
  {k:'birth',l:'出生年月日',ty:'date',req:1,vis:'age',use:'年齡'},
  {k:'origin',l:'籍貫／國籍',ty:'text',ph:'例：台灣'},
  {k:'phone',l:'手機',ty:'tel',req:1,vis:'t',ph:'09xx-xxx-xxx'},
  {k:'lineId',l:'LINE ID',ty:'text',vis:'t'},
  {k:'city',l:'現居縣市',ty:'sel',o:CITIES,req:1},
  {k:'marital',l:'婚姻狀況',ty:'one',o:['未婚','曾有婚姻'],req:1,use:'可設為不能接受'}]},
 {id:'church',t:'得救與召會生活',f:[
  {k:'saved',l:'受浸年月日',ty:'text',req:1,ph:'例：2009 或 2009.07.19',h:'至少填年'},
  {k:'church',l:'所在召會',ty:'text',req:1},
  {k:'district',l:'大區',ty:'text',req:1,ph:'例：30'},
  {k:'group',l:'小區',ty:'text'},
  {k:'life',l:'召會生活情形',ty:'many',o:['有服事','正常聚會','偶爾聚會'],req:1,use:'召會生活'},
  {k:'meetings',l:'固定參加的聚會',ty:'many',o:['主日聚會','禱告聚會','小排','青職排','晨興','福音出訪','家聚會']},
  {k:'serving',l:'配搭服事',ty:'many',o:['兒童','青少年','大專','青職','福音','書報','司琴／詩歌','影音','整潔','飯食','小區或排的負責']},
  {k:'train',l:'參加過的特會、成全、訓練',ty:'many',o:['特會','週三成全班','週末開展成全班','全時間訓練','壯年班訓練','PSRP','青年短期訓練','尚未參加過'],ex:'尚未參加過',req:1,use:'召會生活'},
  {k:'lifeNote',l:'召會生活與配搭服事情形',ty:'area',ph:'目前在哪裏聚會、參加哪些聚會、配搭哪些服事'}]},
 {id:'heart',t:'向主的心願',f:[
  {k:'asp',l:'心願（可複選）',ty:'many',o:['一生愛主事奉主','打開家服事','服事青年人','服事兒童','福音與牧養','全時間服事','海外開展','帶職事奉','跟上一年七次特會'],req:1,use:'向主的心願'},
  {k:'ft',l:'全時間服事的心願',ty:'one',o:['有心願','願意尋求','目前沒有'],use:'向主的心願'},
  {k:'aspNote',l:'向主心願（自述）',ty:'area',ph:'用自己的話寫下向主的心願、心志與奉獻'}]},
 {id:'work',t:'學經歷與工作',f:[
  {k:'edu',l:'最高學歷',ty:'one',o:['高中','五專','大學','研究所','博士'],req:1,use:'學歷'},
  {k:'school',l:'學校與科系',ty:'text'},
  {k:'job',l:'職業類別',ty:'sel',o:['製造業','科技業','服務業','金融業','軍公教','醫療','教育','全時間','自營','學生','待業','其他'],req:1,use:'工作'},
  {k:'jobTitle',l:'工作內容／職稱',ty:'text'},
  {k:'skills',l:'專長',ty:'many',o:['英語','日語','其他外語','鋼琴／司琴','吉他','其他樂器','烹飪','文書簡報','程式設計','開車'],use:'興趣與專長'},
  {k:'skillsNote',l:'其他專長',ty:'text'},
  {k:'hobbies',l:'興趣',ty:'many',o:['運動','爬山露營','音樂','閱讀','旅行','烹飪烘焙','攝影','手作','動物','電影影集'],use:'興趣與專長'},
  {k:'hobbiesNote',l:'其他興趣',ty:'text'},
  {k:'pers',l:'個性',ty:'one',o:['內向','適中','外向'],req:1,use:'個性'},
  {k:'persNote',l:'個性自述',ty:'text',ph:'例：親切大方、情緒穩定'}]},
 {id:'body',t:'外型、健康與照片',d:'健康資料不公開，只有您信託的父老與負責婚姻服事的弟兄看得到。',f:[
  {k:'height',l:'身高（公分）',ty:'num',req:1,use:'外型'},
  {k:'weight',l:'體重（公斤）',ty:'num'},
  {k:'health',l:'個人或家族遺傳疾病',ty:'many',o:['無／不清楚','高血壓','心臟病','憂鬱症','癌症','其他'],ex:'無／不清楚',req:1,vis:'t'},
  {k:'healthNote',l:'健康補充說明',ty:'text',vis:'t'},
  {k:'photos',l:'照片（個人及團體，2 至 3 張）',ty:'photos',vis:'photo'},
  {k:'photoShare',l:'照片給誰看',ty:'one',o:['不公開','開放給所有父老']}]},
 {id:'family',t:'家庭背景',f:[
  {k:'family',l:'家庭成員',ty:'text',req:1,ph:'例：父、母、兄'},
  {k:'pSaved',l:'父母是否得救',ty:'one',o:['都已得救','父親已得救','母親已得救','尚未得救'],req:1,use:'家庭背景'},
  {k:'fSaved',l:'其他家人得救情形',ty:'text'},
  {k:'fAtt',l:'家人對信主的態度',ty:'one',o:['接受','不反對','反對'],req:1,use:'家庭背景'},
  {k:'fAttNote',l:'態度補充說明',ty:'text'},
  {k:'pCity',l:'父母居住縣市',ty:'text',req:1,ph:'例：彰化縣'},
  {k:'pJob',l:'父母的工作',ty:'text'}]},
 {id:'home',t:'對成家的想法',f:[
  {k:'living',l:'若成家，居住的考量',ty:'one',o:['需要、可以與家人同住','希望夫妻自己住','都可以'],req:1,use:'成家的想法'},
  {k:'settle',l:'希望成家的地點',ty:'sel',o:['不限'].concat(CITIES),use:'成家的想法'},
  {k:'open',l:'若成家，希望的配搭服事方式',ty:'one',o:['願意打開家服事','願意配搭服事（不方便打開家）','再禱告看看'],req:1,use:'成家的想法'},
  {k:'kids',l:'對生養兒女的想法',ty:'one',o:['希望有孩子','順其自然','再禱告看看'],use:'成家的想法'},
  {k:'homeHope',l:'對家的期許和盼望',ty:'area'}]},
 {id:'pref',t:'希望對象的條件',d:'請禱告後填寫，結果讓神作主。',f:[
  {k:'older',l:'對方最多比我大幾歲',ty:'num',req:1,use:'超過就不推薦'},
  {k:'younger',l:'對方最多比我小幾歲',ty:'num',req:1,use:'超過就不推薦'},
  {k:'hRule',l:'對方身高',ty:'one',o:['不限','比我高','比我矮','指定範圍'],use:'外型'},
  {k:'hMin',l:'身高最低（公分）',ty:'num',when:'hRule=指定範圍'},
  {k:'hMax',l:'身高最高（公分）',ty:'num',when:'hRule=指定範圍'},
  {k:'eduMin',l:'對方學歷',ty:'one',o:['不限','大學以上','研究所以上'],use:'學歷'},
  {k:'must',l:'條件（一定要有）',ty:'many',o:COND_KEYS,use:'少一項扣分'},
  {k:'plus',l:'更好的條件（有更好）',ty:'many',o:COND_KEYS,use:'多一項加分'},
  {k:'no',l:'不能接受',ty:'many',o:NO_KEYS,use:'符合就不推薦'},
  {k:'prefNote',l:'其他條件（自述）',ty:'area',h:'像「眼神明亮」「看得順眼」這類條件，系統無法計分，會原文交給父老參考。'}]},
 {id:'elder',t:'信託的服事父老',d:'這位父老的姓名與電話，會顯示給被推薦的一方作為聯絡窗口。',f:[
  {k:'eName',l:'父老姓名',ty:'text',req:1,vis:'pub'},
  {k:'ePhone',l:'父老電話',ty:'tel',req:1,vis:'pub'},
  {k:'eLine',l:'父老 LINE ID',ty:'text',vis:'pub'},
  {k:'e2Name',l:'第二位服事者（例如父老的姊妹）',ty:'text',vis:'pub'},
  {k:'e2Phone',l:'第二位服事者電話',ty:'tel',vis:'pub'},
  {k:'filler',l:'填表人（代填時才填）',ty:'text',vis:'t'},
  {k:'eAgree',l:'我已經和這位父老交通過，他願意作我的聯絡窗口。',ty:'check',req:1},
  {k:'consent',l:'我同意把以上資料（含健康資料）提供給負責婚姻服事的弟兄和父老，只用在婚姻服事；我可以隨時修改、暫停或刪除。',ty:'check',req:1}]}
];
var W_LABEL={age:'年齡',look:'外型（身高）',edu:'學歷',work:'工作',church:'召會生活與受成全',heart:'向主的心願與奉獻',home:'成家的想法',family:'家庭背景',pers:'個性',fun:'興趣與專長'};
var W_DEFAULT={age:14,look:10,edu:8,work:6,church:14,heart:16,home:12,family:6,pers:6,fun:8};
var EDU=['高中','五專','大學','研究所','博士'];
var EDUMIN={'不限':0,'大學以上':2,'研究所以上':3};
var FIELDS=[];STEPS.forEach(function(s){s.f.forEach(function(f){FIELDS.push(f)})});
var MULTI=FIELDS.filter(function(f){return f.ty==='many'}).map(function(f){return f.k});
var NUMS=FIELDS.filter(function(f){return f.ty==='num'}).map(function(f){return f.k});
var has=function(a,v){return Array.isArray(a)&&a.indexOf(v)>=0};
var num=function(v,d){var n=parseFloat(v);return isNaN(n)?d:n};
function fieldShown(f,p){if(!f.when)return true;var kv=f.when.split('=');return p[kv[0]]===kv[1]}
function fieldFilled(p,f){var v=p[f.k];return Array.isArray(v)?v.length>0:f.ty==='check'?v===true:(v!==undefined&&v!==null&&String(v).trim()!=='')}
function reqStat(p){var t=0,d=0,miss=[];STEPS.forEach(function(st,i){st.f.forEach(function(f){if(f.req&&fieldShown(f,p)){t++;if(fieldFilled(p,f))d++;else miss.push([i,f.l])}})});return {t:t,d:d,miss:miss,pct:t?Math.round(d/t*100):0}}

// ───────── 配對規則 ─────────
function age(p){
 if(!p||!p.birth)return null;var s=String(p.birth),m=s.match(/^(\d{4})(?:\D+(\d{1,2})\D+(\d{1,2}))?/);if(!m)return null;
 var now=new Date(),a=now.getFullYear()-(+m[1]);
 if(m[2]){var mo=now.getMonth()+1-(+m[2]);if(mo<0||(mo===0&&now.getDate()<(+m[3])))a--}
 return a;
}
var steady=function(b){return has(b.life,'正常聚會')||has(b.life,'有服事')};
var COND={
 '穩定聚會':steady,
 '愛主、願意服事聖徒':function(b){return has(b.life,'有服事')||(b.serving||[]).length>0},
 '願意打開家':function(b){return b.open==='願意打開家服事'},
 '有穩定工作':function(b){return ['待業','學生'].indexOf(b.job)<0},
 '參加過全時間訓練':function(b){return has(b.train,'全時間訓練')},
 '父母已得救':function(b){return b.pSaved==='都已得救'},
 '願意生養兒女':function(b){return b.kids==='希望有孩子'},
 '在台中成家':function(b){return b.settle==='台中市'||(b.city==='台中市'&&(!b.settle||b.settle==='不限'))},
 '會司琴或樂器':function(b){return ['鋼琴／司琴','吉他','其他樂器'].some(function(x){return has(b.skills,x)})},
 '外語能力':function(b){return ['英語','日語','其他外語'].some(function(x){return has(b.skills,x)})},
 '有全時間或海外開展的心願':function(b){return has(b.asp,'全時間服事')||has(b.asp,'海外開展')||b.ft==='有心願'}};
var NOPE={
 '沒有穩定聚會':function(b){return !steady(b)},
 '不方便打開家':function(b){return b.open==='願意配搭服事（不方便打開家）'},
 '沒有穩定工作':function(b){return b.job==='待業'},
 '家人反對信主':function(b){return b.fAtt==='反對'},
 '曾有婚姻':function(b){return b.marital==='曾有婚姻'}};
// a 的硬性條件擋掉 b 的原因（空字串＝沒有擋）
function blocked(a,b){
 if(a.gender===b.gender)return '同為'+a.gender;
 if(b.status!=='open'||!b.verified)return '對方未開放';
 if(has(a.skip,b.id))return '已標記不考慮';
 var aa=age(a),ab=age(b);
 if(aa!=null&&ab!=null){var d=ab-aa;if(d>num(a.older,99)||-d>num(a.younger,99))return '年齡超出範圍'}
 var no=a.no||[];for(var i=0;i<no.length;i++)if(NOPE[no[i]]&&NOPE[no[i]](b))return no[i];
 return '';
}
var LIFE={'有服事':1,'正常聚會':.8,'偶爾聚會':.4};
function lifeS(p){var m=0;(p.life||[]).forEach(function(x){m=Math.max(m,LIFE[x]||0)});return m||.3}
function jac(a,b){a=a||[];b=b||[];var u={},n=0,i=0;a.concat(b).forEach(function(x){if(!u[x]){u[x]=1;n++}});if(!n)return .5;a.forEach(function(x){if(b.indexOf(x)>=0)i++});return i/n}
// b 在各項上有多符合 a（每項 0 到 1）
function parts(a,b){
 var aa=age(a),ab=age(b),d=(aa!=null&&ab!=null)?ab-aa:0,span=Math.max(num(a.older,5),num(a.younger,5),1);
 var ha=num(a.height,0),hb=num(b.height,0);
 var hOK=(!ha||!hb)?null:a.hRule==='比我高'?hb>ha:a.hRule==='比我矮'?hb<ha:a.hRule==='指定範圍'?(hb>=num(a.hMin,0)&&hb<=num(a.hMax,999)):null;
 var ea=Math.max(0,EDU.indexOf(a.edu)),eb=Math.max(0,EDU.indexOf(b.edu)),emin=EDUMIN[a.eduMin]||0;
 var tr=(b.train||[]).filter(function(x){return x!=='尚未參加過'}).length;
 var FT=['目前沒有','願意尋求','有心願'],fi=function(p){return Math.max(0,FT.indexOf(p.ft||'願意尋求'))};
 var liv=function(x,y){return (!x||!y)?.7:x===y?1:(x==='都可以'||y==='都可以')?.85:.3};
 var OV={'願意打開家服事':2,'再禱告看看':1,'願意配搭服事（不方便打開家）':0},ov=function(x){return x in OV?OV[x]:1};
 var kid=function(x,y){return (!x||!y)?.7:x===y?1:.6};
 var st=(!a.settle||!b.settle||a.settle==='不限'||b.settle==='不限')?.8:a.settle===b.settle?1:.4;
 var SV={'都已得救':1,'父親已得救':.75,'母親已得救':.75,'尚未得救':.5},sv=function(p){return p.pSaved in SV?SV[p.pSaved]:.6};
 var AT={'接受':1,'不反對':.7,'反對':.3};
 var pp=function(x,y){return (!x||!y)?.75:(x==='適中'||y==='適中')?.85:x===y?.7:.9};
 return {
  age:Math.max(.4,1-.6*Math.abs(d)/span),
  look:hOK===null?.8:hOK?1:.15,
  edu:Math.max(.2,(eb>=emin?1:.3)-Math.max(0,Math.abs(ea-eb)-1)*.15),
  work:b.job==='待業'?.3:b.job==='學生'?.6:1,
  church:.5*lifeS(b)+.2*Math.min(1,tr/3)+.3*(1-Math.abs(lifeS(a)-lifeS(b))),
  heart:.7*(.3+.7*jac(a.asp,b.asp))+.3*(1-Math.abs(fi(a)-fi(b))/2),
  home:(liv(a.living,b.living)+(1-Math.abs(ov(a.open)-ov(b.open))*.35)+kid(a.kids,b.kids)+st)/4,
  family:.5*(b.fAtt in AT?AT[b.fAtt]:.7)+.3*sv(b)+.2*(1-Math.abs(sv(a)-sv(b))),
  pers:pp(a.pers,b.pers),
  fun:.4+.6*jac((a.hobbies||[]).concat(a.skills||[]),(b.hobbies||[]).concat(b.skills||[]))};
}
function oneWay(a,b,w){
 var p=parts(a,b),s=0,tw=0,k;for(k in w){if(k in p){s+=w[k]*p[k];tw+=w[k]}}
 s=tw?s/tw*100:0;
 var miss=(a.must||[]).filter(function(x){return COND[x]&&!COND[x](b)});
 var hit=(a.plus||[]).filter(function(x){return COND[x]&&COND[x](b)});
 s=Math.min(100,s*Math.max(.5,1-.12*miss.length)+2*hit.length);
 return {s:s,p:p,miss:miss,hit:hit};
}
// 雙向都合適才算：兩邊分數取幾何平均
function match(a,b,w){
 if(blocked(a,b)||blocked(b,a))return null;
 var x=oneWay(a,b,w),y=oneWay(b,a,w);
 return {b:b,score:Math.round(Math.sqrt(x.s*y.s)),x:x,y:y};
}
// 全體一起配：分數高的先配成一對，雙方都會看到對方的父老；每人最多 cap 位
function pairAll(all,w,minScore,cap){
 var P=all.filter(function(p){return p.status==='open'&&p.verified}),pairs=[],out={},i,j;
 P.forEach(function(p){out[p.id]=[]});
 for(i=0;i<P.length;i++)for(j=i+1;j<P.length;j++){var m=match(P[i],P[j],w);if(m&&m.score>=minScore)pairs.push([P[i],P[j],m])}
 pairs.sort(function(x,y){return y[2].score-x[2].score});
 pairs.forEach(function(t){var a=t[0],b=t[1],m=t[2];if(out[a.id].length<cap&&out[b.id].length<cap){out[a.id].push({b:b,score:m.score,x:m.x,y:m.y});out[b.id].push({b:a,score:m.score,x:m.y,y:m.x})}});
 return out;
}

// ───────── 文字匯入：把「1.姓名：…」這類條列文字帶入欄位 ─────────
var LABELS=[[/^(適婚聖徒)?姓名/,'name'],[/^籍貫/,'origin'],[/^出生/,'birth'],[/^(得救|受浸)/,'saved'],[/^家庭成員/,'family'],[/^家人得救/,'fSaved'],[/^家人對(信仰|信主)/,'fAttNote'],[/^父母的?工作/,'pJob'],[/^父母居住/,'pCity'],[/^學經歷|^學歷/,'school'],[/^職業/,'jobTitle'],[/^專長/,'skillsNote'],[/^興趣/,'hobbiesNote'],[/^個性/,'persNote'],[/^身高/,'height'],[/^體重/,'weight'],[/^召會生活/,'lifeNote'],[/^配搭服事/,'serveNote'],[/^向主心願/,'aspNote'],[/^擇偶條件|^希望對象/,'prefNote'],[/^對家的期許/,'homeHope'],[/^更好的條件$/,'plusList'],[/^不能接受$/,'noList'],[/^條件$/,'mustList'],[/^(聯繫方式|手機|電話)/,'phone'],[/^(所在)?大區/,'district'],[/^(所在)?小區/,'group']];
var CN={'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10};
function parseText(txt){
 var o={},L={mustList:[],plusList:[],noList:[]},cur=null;
 // PDF 常把「大、生、月」存成長得一樣的部首字元，先換回一般的字，才認得出標題
 txt=String(txt).replace(/[\u2E80-\u2FDF\uF900-\uFAFF]/g,function(c){return c.normalize?c.normalize('NFKC'):c});
 String(txt).split(/\r?\n/).forEach(function(raw){
  var line=raw.trim();if(!line)return;
  if(/^請附上照片|^（個人及團體）|^\(個人及團體\)/.test(line)){cur=null;return}
  var m=line.match(/^(\d+)\s*[.、)）．]\s*(.*)$/),body=m?m[2].trim():line;
  if(m&&!body){cur=null;return}
  var lm=body.match(/^([^:：]{1,14})[:：]\s*(.*)$/),head=(lm?lm[1]:body).trim(),hit=null;
  for(var i=0;i<LABELS.length;i++){var k=LABELS[i][1];if(LABELS[i][0].test(head)&&(lm||k in L)){hit=k;break}}
  if(hit){cur=hit;var v=lm?lm[2].trim():'';if(v){if(cur in L)L[cur].push(v);else o[cur]=(o[cur]?o[cur]+'\n':'')+v}return}
  if(!cur)return;
  if(cur in L)L[cur].push(body);else o[cur]=(o[cur]?o[cur]+'\n':'')+line;
 });
 var r={},set=function(k,v){if(v!==undefined&&v!==null&&v!==''&&!(Array.isArray(v)&&!v.length))r[k]=v};
 ['name','origin','saved','family','fSaved','fAttNote','pJob','pCity','school','jobTitle','skillsNote','hobbiesNote','persNote','aspNote','prefNote','homeHope','phone','district','group'].forEach(function(k){set(k,o[k])});
 var bd=(o.birth||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);if(bd)set('birth',bd[1]+'-'+('0'+bd[2]).slice(-2)+'-'+('0'+bd[3]).slice(-2));
 ['height','weight'].forEach(function(k){var n=parseFloat((o[k]||'').replace(/[^\d.]/g,''));if(n)set(k,n)});
 set('lifeNote',[o.lifeNote,o.serveNote].filter(Boolean).join('\n'));
 var sc=o.school||'';set('edu',/博士/.test(sc)?'博士':/研究所|碩士/.test(sc)?'研究所':/大學|學士|二技|四技/.test(sc)?'大學':/五專|專科/.test(sc)?'五專':/高中|高職/.test(sc)?'高中':'');
 var jb=o.jobTitle||'';set('job',/製造/.test(jb)?'製造業':/科技|半導體|軟體/.test(jb)?'科技業':/金融|銀行|保險/.test(jb)?'金融業':/軍|公務|公教/.test(jb)?'軍公教':/醫|護理|藥/.test(jb)?'醫療':/教師|老師|教育/.test(jb)?'教育':/全時間/.test(jb)?'全時間':/服務/.test(jb)?'服務業':'');
 var ps=o.persNote||'';set('pers',/外向/.test(ps)&&/內向/.test(ps)?'適中':/外向/.test(ps)?'外向':/內向/.test(ps)?'內向':'');
 var at=o.fAttNote||'';set('fAtt',/不反對/.test(at)?'不反對':/反對/.test(at)?'反對':/接受|敞開|支持/.test(at)?'接受':'');
 if(/皆已得救|全家得救|都已得救|都得救/.test(o.fSaved||''))set('pSaved','都已得救');
 var lf=r.lifeNote||'',life=[];if(/服事|配搭/.test(lf))life.push('有服事');if(/穩定|正常|主日/.test(lf))life.push('正常聚會');set('life',life);
 var dm=lf.match(/([〇零一二三四五六七八九十\d]{1,4})大區/);if(dm&&!r.district)set('district',dm[1]);
 var gm=lf.match(/[、，,]\s*([^、，,。\s]{1,6})小區/);if(gm&&!r.group)set('group',gm[1]);
 if(/特會/.test(lf+(o.aspNote||'')))set('train',['特會']);
 var hp=(o.aspNote||'')+(o.homeHope||''),asp=[];
 if(/事奉|服事/.test(hp))asp.push('一生愛主事奉主');if(/打開家|家打開|開家/.test(hp))asp.push('打開家服事');if(/青年|青少年|青職/.test(hp))asp.push('服事青年人');if(/福音/.test(hp))asp.push('福音與牧養');if(/七次特會/.test(hp))asp.push('跟上一年七次特會');set('asp',asp);
 if(/孩子|兒女/.test(o.homeHope||''))set('kids','希望有孩子');
 var sm=(o.aspNote||'').match(/在(台中|台北|新北|桃園|台南|高雄)成家/);if(sm)set('settle',sm[1]+'市');
 var toC=function(arr){var c=[],t=arr.join('／');if(/穩定聚會|召會生活/.test(t))c.push('穩定聚會');if(/愛主|服事/.test(t))c.push('愛主、願意服事聖徒');if(/家打開|開家|打開家/.test(t))c.push('願意打開家');if(/穩定收入|穩定工作/.test(t))c.push('有穩定工作');if(/參訓|全時間訓練/.test(t))c.push('參加過全時間訓練');if(/台中/.test(t))c.push('在台中成家');if(/鋼琴|吉他|司琴/.test(t))c.push('會司琴或樂器');if(/外語|英語|英文/.test(t))c.push('外語能力');if(/生養|孩子|小孩/.test(t))c.push('願意生養兒女');return c};
 var mustSrc=L.mustList.concat(o.prefNote?[o.prefNote]:[]);
 set('must',toC(mustSrc));set('plus',toC(L.plusList).filter(function(x){return !has(r.must,x)}));
 if(/比我高/.test(mustSrc.join('')))set('hRule','比我高');
 var om=L.noList.join('／').match(/大我\s*([一二兩三四五六七八九十\d]+)\s*歲/);if(om)set('older',CN[om[1]]||parseInt(om[1],10));
 var note=[o.prefNote,L.mustList.length?'【條件】'+L.mustList.join('；'):'',L.plusList.length?'【更好的條件】'+L.plusList.join('；'):'',L.noList.length?'【不能接受】'+L.noList.join('；'):''].filter(Boolean).join('\n');
 set('prefNote',note);
 return r;
}
// 聯絡窗口：以父老名單上的電話與 LINE 為準
function contactOf(s,elders){var e=null,i;for(i=0;i<elders.length;i++)if(elders[i].name&&elders[i].name===s.eName){e=elders[i];break}
 return {eName:s.eName||'',eTitle:e&&e.title?e.title:'',ePhone:(e&&e.phone)||s.ePhone||'',eLine:(e&&e.line)||s.eLine||'',eHall:e&&e.hall?e.hall:''}}
if(typeof module!=='undefined')module.exports={STEPS:STEPS,FIELDS:FIELDS,MULTI:MULTI,NUMS:NUMS,W_DEFAULT:W_DEFAULT,W_LABEL:W_LABEL,parseText:parseText,pairAll:pairAll,match:match,age:age,reqStat:reqStat,contactOf:contactOf,CORE_VERSION:CORE_VERSION};

/* 適婚聖徒交通平台：資料處理邏輯（Apps Script 後端與示範模式共用；正式網站的使用者不會載入這個檔案） */
// ───────── 資料處理（後端邏輯）─────────
// db：資料存取介面（試算表或示範用的記憶體資料）；env：驗證登入、時間、雜湊等環境功能
var DEFAULT_SETTINGS={weights:W_DEFAULT,minPool:5,minScore:60,cap:3,recOpen:false,adminEmails:'',googleClientId:'',lineChannelId:'',verseText:'',verseRef:'',vis:''};
var SESSION_DAYS=60;
var PHOTO_MAX=3,PHOTO_MAX_CHARS=420000;   // 每人最多 3 張；一張照片（縮小後的 JPEG）最多約 300 KB
var PHOTO_OPEN='開放給所有父老';
var SYS_ADMIN=['src','ts','elderRaw','flag','acct','updated','consentAt','skip'];   // 只有站長看得到的系統欄位
var ROLE_ZH={admin:'站長',manager:'管理者',elder:'父老',saint:'聖徒'};
// 身分：站長（全部）＞管理者（聖徒與父老資料、公開設定、匯出）＞父老（看資料庫）＞聖徒（只看自己的）
// 哪些欄位開放給其他父老：預設照欄位表的 vis，管理者可以逐欄調整（存在設定的 vis）。
// 姓名、電話、LINE、健康資料、填表人固定不公開；被推薦的一方永遠只看得到父老的姓名與電話。
var VIS_LOCKED=['name','phone','lineId','health','healthNote','filler'],VIS_SHOWN=['gender'];   // 性別一定要顯示（資料庫靠它分弟兄、姊妹）
function visMap(st){
 var raw=st.vis,o={};if(typeof raw==='string'){try{raw=JSON.parse(raw||'{}')}catch(e){raw={}}}raw=raw||{};
 FIELDS.forEach(function(f){if(f.ty==='check'||f.ty==='photos'||f.k==='photoShare'||f.vis==='pub')return;
  var v=(VIS_LOCKED.indexOf(f.k)<0&&(f.k in raw))?raw[f.k]:(f.vis||'');if(v!=='t'&&!(v==='age'&&f.k==='birth'))v='';if(VIS_LOCKED.indexOf(f.k)>=0)v='t';if(VIS_SHOWN.indexOf(f.k)>=0)v='';o[f.k]=v});
 return o;
}
function coreErr(code,msg){var e=new Error(msg);e.code=code;return e}
function getSettings(db){var s=db.settings()||{},o={},k;for(k in DEFAULT_SETTINGS)o[k]=(k in s&&s[k]!==''&&s[k]!=null)?s[k]:DEFAULT_SETTINGS[k];if(typeof o.weights==='string'){try{o.weights=JSON.parse(o.weights)}catch(e){o.weights=W_DEFAULT}}o.minPool=num(o.minPool,5);o.minScore=num(o.minScore,60);o.cap=Math.max(1,num(o.cap,3));o.recOpen=o.recOpen===true||o.recOpen==='是'||o.recOpen==='true';return o}
function cleanSaint(data,o){   // 只收欄位表裏有的欄位，並整理型別
 o=o||{};
 FIELDS.forEach(function(f){
  if(!data||!(f.k in data)||f.ty==='photos')return;var v=data[f.k];
  if(f.ty==='many')v=Array.isArray(v)?v.filter(function(x){return typeof x==='string'}).slice(0,30):[];
  else if(f.ty==='check')v=v===true;
  else if(f.ty==='num')v=(v===''||v==null)?'':(isNaN(parseFloat(v))?String(v).slice(0,20):parseFloat(v));
  else v=String(v==null?'':v).slice(0,f.ty==='area'?4000:300);
  o[f.k]=v;
 });
 return o;
}
function changedLabels(a,b){var out=[];FIELDS.forEach(function(f){if(f.ty==='photos')return;if(JSON.stringify(a[f.k]==null?'':a[f.k])!==JSON.stringify(b[f.k]==null?'':b[f.k]))out.push(f.l.replace(/（.*?）/g,'').slice(0,12))});return out}
function pubUser(a){return {id:a.id,name:a.name,picture:a.picture||'',role:a.role,email:a.email||'',hasGoogle:!!a.googleSub,hasLine:!!a.lineSub,saintId:a.saintId||'',elder:a.elder||''}}
function ownView(s){var o={},k;for(k in s)if(SYS_ADMIN.indexOf(k)<0||k==='updated'||k==='skip')o[k]=s[k];return o}
// 其他父老看到的內容：去掉姓名、電話、LINE、健康資料、填表人，出生只留年次
function elderView(s,vm){
 var o={id:s.id,status:s.status,verified:s.verified,note:s.note||''};
 FIELDS.forEach(function(f){if(f.ty==='check'||f.ty==='photos'||f.k==='photoShare')return;var m=f.vis==='pub'?'':(vm&&(f.k in vm)?vm[f.k]:(f.vis||''));if(m==='t')return;var v=s[f.k];if(m==='age')v=String(v||'').slice(0,4);if(v!==undefined)o[f.k]=v});
 if(s.photoShare===PHOTO_OPEN&&s.photos&&s.photos.length)o.photos=s.photos;   // 本人選「開放給所有父老」才看得到照片
 return o;
}
var OWNER_EMAIL='isaiah.overcomer@gmail.com';
function isAdminEmail(st,email){if(!email)return false;var e=String(email).toLowerCase();if(e===OWNER_EMAIL)return true;return String(st.adminEmails||'').toLowerCase().split(/[\s,;，、]+/).filter(Boolean).indexOf(e)>=0}
function isProtectedOwner(st,a){var e=String((a&&a.email)||'').toLowerCase();return !!e&&(e===OWNER_EMAIL||isAdminEmail(st,e))}
function dropSessions_(db,id){db.sessions().slice().forEach(function(s){if(s.acct===id)db.deleteSession(s.hash)})}
function touchAct(db,env,a){a.actCount=(parseInt(a.actCount,10)||0)+1;a.lastAct=env.stamp();db.saveAccount(a)}
function uniq_(arr){var o=[];arr.forEach(function(x){if(x!==''&&x!=null&&o.indexOf(x)<0)o.push(x)});return o}
function mergeSaints_(db,env,cur,a){
 var all=db.saints(),sMain=null,sSec=null,i;
 for(i=0;i<all.length;i++){if(cur.saintId&&all[i].id===cur.saintId)sMain=all[i];if(a.saintId&&all[i].id===a.saintId)sSec=all[i]}
 if(!sSec)return false;
 if(!sMain||cur.saintId===a.saintId){if(!sMain){cur.saintId=sSec.id;sSec.acct=cur.id;db.saveSaint(sSec)}return false}
 FIELDS.forEach(function(f){
  var k=f.k;if(f.ty==='photos')return;
  if(f.ty==='many')sMain[k]=uniq_((Array.isArray(sMain[k])?sMain[k]:[]).concat(Array.isArray(sSec[k])?sSec[k]:[])).slice(0,30);
  else if(f.ty==='check')sMain[k]=!!(sMain[k]||sSec[k]);
  else if((sMain[k]===undefined||sMain[k]===null||sMain[k]==='')&&sSec[k]!==undefined&&sSec[k]!==null&&sSec[k]!=='')sMain[k]=sSec[k];
 });
 sMain.skip=uniq_((sMain.skip||[]).concat(sSec.skip||[]));
 sMain.verified=!!(sMain.verified||sSec.verified);
 sMain.consentAt=sMain.consentAt||sSec.consentAt||'';
 sMain.note=uniq_([sMain.note,sSec.note]).join('；');
 sMain.flag=uniq_([sMain.flag,sSec.flag]).join('；');
 sMain.photos=sMain.photos||[];
 if(sSec.photos&&sSec.photos.length&&sMain.photos.length<PHOTO_MAX){
  var pics=db.photosOf(sSec.id);
  sSec.photos.forEach(function(pid){
   if(sMain.photos.length>=PHOTO_MAX)return;
   var pc=null;pics.forEach(function(x){if(x.pid===pid)pc=x});if(!pc)return;
   var np='P'+env.uuid().slice(0,12);db.savePhoto(np,sMain.id,pc.data);sMain.photos=sMain.photos.concat([np]);
  });
 }
 db.deletePhotosOf(sSec.id);db.deleteSaint(sSec.id);
 sMain.acct=cur.id;sMain.updated=env.stamp();db.saveSaint(sMain);
 return true;
}
function mergeAccounts_(db,env,st,cur,a,key,idn){
 var rank={saint:0,elder:1,manager:2,admin:3},savedBoth=!!(cur.saintId&&a.saintId&&cur.saintId!==a.saintId),merged;
 if((rank[a.role]||0)>(rank[cur.role]||0))cur.role=a.role;
 cur.googleSub=cur.googleSub||a.googleSub;cur.lineSub=cur.lineSub||a.lineSub;cur[key]=idn.sub;
 cur.email=(String(cur.email||'').toLowerCase()===OWNER_EMAIL||String(a.email||'').toLowerCase()===OWNER_EMAIL)?OWNER_EMAIL:(cur.email||a.email||'');cur.name=cur.name||a.name||'';cur.picture=cur.picture||a.picture||'';cur.elder=cur.elder||a.elder||'';
 if(isAdminEmail(st,cur.email))cur.role='admin';
 if(a.first&&(!cur.first||a.first<cur.first))cur.first=a.first;
 cur.count=(parseInt(cur.count,10)||0)+(parseInt(a.count,10)||0);
 cur.actCount=(parseInt(cur.actCount,10)||0)+(parseInt(a.actCount,10)||0);
 if(a.lastAct&&(!cur.lastAct||a.lastAct>cur.lastAct))cur.lastAct=a.lastAct;
 cur.note=uniq_([cur.note,a.note]).join('；').slice(0,500);
 cur.mergedFrom=uniq_(String(cur.mergedFrom||'').split(',').concat([a.id],String(a.mergedFrom||'').split(',')).map(function(x){return String(x).trim()})).join(',');
 merged=mergeSaints_(db,env,cur,a);
 if(!cur.saintId&&a.saintId&&!merged){cur.saintId=a.saintId}
 dropSessions_(db,a.id);db.deleteAccount(a.id);
 db.addLog({time:env.stamp(),acct:cur.id,name:cur.name,action:'合併帳號',target:cur.id,detail:'併入 '+a.id+(merged?'，兩邊的聖徒資料已合併':(a.saintId?'，聖徒資料 '+cur.saintId+' 已歸入':'，沒有需要合併的聖徒資料'))});
}
function auth_(db,env,session){
 if(!session)throw coreErr('SESSION_EXPIRED','請重新登入');
 var h=env.sha256(String(session)),ss=db.sessions(),s=null,i;for(i=0;i<ss.length;i++)if(ss[i].hash===h){s=ss[i];break}
 if(!s||!(s.exp>env.now()))throw coreErr('SESSION_EXPIRED','登入已過期，請重新登入');
 var as=db.accounts(),a=null;for(i=0;i<as.length;i++)if(as[i].id===s.acct){a=as[i];break}
 if(!a)throw coreErr('SESSION_EXPIRED','找不到帳號，請重新登入');
 if(a.revoked&&String(a.email||'').toLowerCase()!==OWNER_EMAIL)throw coreErr('ACCOUNT_REVOKED','這個帳號已被停權，無法使用，請聯絡站長');
 if(String(a.email||'').toLowerCase()===OWNER_EMAIL&&a.role!=='admin')a.role='admin';
 return a;
}
function login_(db,env,q,st){
 var g=q.provider==='google',idn=g?env.verifyGoogle(q.token,st.googleClientId):env.verifyLine(q.token,st.lineChannelId);
 if(!idn||!idn.sub)throw coreErr('LOGIN_FAILED','登入驗證沒有通過，請再試一次');
 var key=g?'googleSub':'lineSub',as=db.accounts(),a=null,cur=null,now=env.now(),i,merged=false,mergedFrom='';
 for(i=0;i<as.length;i++)if(as[i][key]&&as[i][key]===idn.sub){a=as[i];break}
 if(q.session){try{cur=auth_(db,env,q.session)}catch(e){cur=null}}
 if(a&&a.revoked&&String(a.email||'').toLowerCase()!==OWNER_EMAIL){dropSessions_(db,a.id);throw coreErr('ACCOUNT_REVOKED',cur?'這個帳號已被停權，無法綁定或登入，請聯絡站長':'這個帳號已被停權，無法使用，請聯絡站長')}
 if(cur&&(!a||a.id!==cur.id)){   // 已登入時再登入另一種帳號＝綁定在同一個人身上
  if(a){mergeAccounts_(db,env,st,cur,a,key,idn);merged=true;mergedFrom=a.id}
  else cur[key]=idn.sub;
  if(!merged)db.addLog({time:env.stamp(),acct:cur.id,name:cur.name,action:'綁定帳號',target:cur.id,detail:g?'綁定 Google':'綁定 LINE'});
  if(g&&idn.email&&!cur.email)cur.email=idn.email;
  a=cur;
 }
 if(!a){a={id:db.nextId('A'),role:'saint',name:idn.name||'',email:'',googleSub:'',lineSub:'',picture:'',first:env.stamp(),last:'',count:0,saintId:'',elder:'',note:'',revoked:false,actCount:0,lastAct:'',mergedFrom:''};a[key]=idn.sub}
 if(g&&idn.email)a.email=idn.email;
 if((g&&isAdminEmail(st,idn.email))||String(a.email||'').toLowerCase()===OWNER_EMAIL)a.role='admin';
 if(!a.name&&idn.name)a.name=idn.name;if(idn.picture)a.picture=idn.picture;
 a.last=env.stamp();a.count=(parseInt(a.count,10)||0)+1;db.saveAccount(a);
 var token=env.uuid()+env.uuid();
 db.sessions().slice().forEach(function(s){if(!(s.exp>now))db.deleteSession(s.hash)});
 db.addSession({hash:env.sha256(token),acct:a.id,exp:now+SESSION_DAYS*864e5,made:env.stamp()});
 db.addLog({time:env.stamp(),acct:a.id,name:a.name,action:'登入',target:'',detail:g?'Google':'LINE'});
 var out={ok:true,session:token,user:pubUser(a)};if(merged){out.merged=true;out.mergedFrom=mergedFrom}
 return out;
}
function recsFor(db,st,me){
 var all=db.saints(),s=null,i;for(i=0;i<all.length;i++)if(all[i].id===me.saintId){s=all[i];break}
 if(!s)return {state:'none'};
 if(!st.recOpen)return {state:'closed'};
 if(reqStat(s).miss.length)return {state:'incomplete'};
 if(!s.verified)return {state:'unverified'};
 if(s.status!=='open')return {state:'paused'};
 var opp=all.filter(function(p){return p.status==='open'&&p.verified&&p.gender!==s.gender}).length;
 if(opp<st.minPool)return {state:'small',opp:opp,need:st.minPool};
 var elders=db.elders(),list=(pairAll(all,st.weights,st.minScore,st.cap)[s.id]||[]).map(function(m){var c=contactOf(m.b,elders);c.code=m.b.id;c.score=m.score;c.same=!!s.eName&&m.b.eName===s.eName;return c});
 return {state:'ok',list:list,cap:st.cap};
}
function handle(db,env,req){
 try{return route_(db,env,req||{})}catch(e){return {ok:false,error:e.code||'ERROR',message:e.code?e.message:'系統發生錯誤：'+e.message}}
}
function route_(db,env,q){
 var act=q.action,st=getSettings(db);
 if(act==='publicInfo')return {ok:true,version:CORE_VERSION,verseText:st.verseText,verseRef:st.verseRef};
 if(act==='login')return login_(db,env,q,st);
 var me=auth_(db,env,q.session),A=me.role==='admin',M=A||me.role==='manager',E=M||me.role==='elder',vm=visMap(st);
 var need=function(c){if(!c)throw coreErr('FORBIDDEN','這個帳號沒有這項權限')};
 var log=function(action,target,detail){db.addLog({time:env.stamp(),acct:me.id,name:me.name,action:action,target:target||'',detail:detail||''})};
 var findSaint=function(id){var all=db.saints(),i;for(i=0;i<all.length;i++)if(all[i].id===id)return all[i];return null};
 var mineOf=function(s){return !!me.elder&&(s.eName===me.elder||s.e2Name===me.elder)};
 var pubSet={recOpen:st.recOpen,verseText:st.verseText,verseRef:st.verseRef,cap:st.cap,minPool:st.minPool,vis:vm};
 switch(act){
 case 'me':return {ok:true,user:pubUser(me)};
 case 'trackEvent':{
  var EV={page_view:'瀏覽頁面',profile_view:'查看聖徒資料',doc_view:'閱讀信息',testimony_view:'瀏覽見證',video_view:'觀看影音',search:'搜尋資料'},ev=String(q.event||'');
  if(!Object.prototype.hasOwnProperty.call(EV,ev))throw coreErr('INVALID','不認得的使用事件');
  var clean=function(v,n){return String(v==null?'':v).replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,n)};
  log(EV[ev],clean(q.target,80),clean(q.detail,200));touchAct(db,env,me);return {ok:true}}
 case 'logout':log('登出');touchAct(db,env,me);db.deleteSession(env.sha256(String(q.session)));return {ok:true};
 case 'myProfile':{var s=me.saintId?findSaint(me.saintId):null;return {ok:true,saint:s?ownView(s):null,settings:pubSet,user:pubUser(me)}}
 case 'saveMyProfile':{
  var cur=me.saintId?findSaint(me.saintId):null,isNew=!cur,before=cur?JSON.parse(JSON.stringify(cur)):{};
  if(isNew)cur={id:db.nextId('S'),status:'open',verified:false,src:'本人填寫',ts:env.stamp(),acct:me.id,elderRaw:'',note:'',flag:'',skip:[]};
  cleanSaint(q.data,cur);
  if(q.data&&['open','talk','pause'].indexOf(q.data.status)>=0)cur.status=q.data.status;
  if(!isNew&&before.verified&&(before.eName||'')!==(cur.eName||'')){cur.verified=false}   // 換了父老要重新確認
  if(cur.consent===true&&!cur.consentAt)cur.consentAt=env.stamp();
  cur.updated=env.stamp();db.saveSaint(cur);
  if(isNew){me.saintId=cur.id;db.saveAccount(me)}
  var ch=changedLabels(before,cur);if(before.status!==cur.status&&!isNew)ch.push('狀態');
  log(isNew?'新增自己的資料':'修改自己的資料',cur.id,ch.slice(0,12).join('、')+(ch.length>12?'…等 '+ch.length+' 欄':''));touchAct(db,env,me);
  return {ok:true,saint:ownView(cur)}}
 case 'deleteMyProfile':{if(me.saintId&&findSaint(me.saintId)){db.deletePhotosOf(me.saintId);db.deleteSaint(me.saintId);log('刪除自己的資料',me.saintId)}me.saintId='';db.saveAccount(me);return {ok:true}}
 case 'addMyPhoto':{
  var pd=String(q.data||'');
  if(!/^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(pd)||pd.length>PHOTO_MAX_CHARS)throw coreErr('INVALID','照片格式不對或檔案太大，請重新選一張');
  var ps=me.saintId?findSaint(me.saintId):null;
  if(!ps){ps={id:db.nextId('S'),status:'open',verified:false,src:'本人填寫',ts:env.stamp(),acct:me.id,elderRaw:'',note:'',flag:'',skip:[],photos:[]};me.saintId=ps.id;db.saveAccount(me)}
  ps.photos=ps.photos||[];
  if(ps.photos.length>=PHOTO_MAX)throw coreErr('INVALID','最多放 '+PHOTO_MAX+' 張照片，請先刪掉一張');
  var pid='P'+env.uuid().slice(0,12);db.savePhoto(pid,ps.id,pd);ps.photos=ps.photos.concat([pid]);ps.updated=env.stamp();db.saveSaint(ps);
  log('新增照片',ps.id);return {ok:true,saint:ownView(ps),pid:pid}}
 case 'deleteMyPhoto':{
  var dsn=me.saintId?findSaint(me.saintId):null,dp=String(q.pid||'');
  if(!dsn||(dsn.photos||[]).indexOf(dp)<0)throw coreErr('NOT_FOUND','找不到這張照片');
  db.deletePhoto(dp);dsn.photos=dsn.photos.filter(function(x){return x!==dp});dsn.updated=env.stamp();db.saveSaint(dsn);
  log('刪除照片',dsn.id);return {ok:true,saint:ownView(dsn)}}
 case 'photos':{   // 照片只給：本人、信託父老、負責服事的弟兄；本人選「開放給所有父老」時，名單上的父老也看得到
  var tg=findSaint(String(q.id||''));if(!tg)throw coreErr('NOT_FOUND','找不到這筆資料');
  var shared=E&&tg.photoShare===PHOTO_OPEN&&tg.verified&&tg.status!=='pause';
  if(!(me.saintId===tg.id||M||(E&&mineOf(tg))||shared))throw coreErr('FORBIDDEN','這個帳號不能看這些照片');
  var want=tg.photos||[];log('查看照片',tg.id);touchAct(db,env,me);
  return {ok:true,photos:want.length?db.photosOf(tg.id).filter(function(x){return want.indexOf(x.pid)>=0}):[]}}
 case 'adminDeletePhoto':{need(M);
  var ads=findSaint(String(q.id||'')),adp=String(q.pid||'');if(!ads||(ads.photos||[]).indexOf(adp)<0)throw coreErr('NOT_FOUND','找不到這張照片');
  db.deletePhoto(adp);ads.photos=ads.photos.filter(function(x){return x!==adp});db.saveSaint(ads);log('管理刪除照片',ads.id);return {ok:true,saint:ads}}
 case 'myRecs':{log('查看推薦');touchAct(db,env,me);return Object.assign({ok:true},recsFor(db,st,me))}
 case 'skipRec':{var m=me.saintId?findSaint(me.saintId):null;if(!m)throw coreErr('NOT_FOUND','找不到您的資料');m.skip=(m.skip||[]).concat([String(q.id)]);db.saveSaint(m);log('標記先不考慮',m.id,String(q.id));return Object.assign({ok:true},recsFor(db,st,me))}
 case 'elderData':{need(E);log('瀏覽資料庫');touchAct(db,env,me);
  var elders=db.elders(),list=db.saints().filter(function(s){return mineOf(s)||(s.verified&&s.status!=='pause')}).map(function(s){var mine=mineOf(s),o=mine?ownView(s):elderView(s,vm),c=contactOf(s,elders),k;for(k in c)o[k]=c[k];o._mine=mine;if(mine)o.note=s.note||'';return o});
  return {ok:true,saints:list,elder:me.elder||'',settings:{weights:st.weights,minScore:st.minScore,cap:st.cap,vis:vm},user:pubUser(me)}}
 case 'elderVerify':{need(E);var v=findSaint(String(q.id));if(!v||!(mineOf(v)||A))throw coreErr('FORBIDDEN','只能確認自己服事的聖徒');v.verified=true;v.updated=env.stamp();db.saveSaint(v);log('確認服事的聖徒',v.id);return {ok:true}}
 case 'elderNote':{need(E);var n=findSaint(String(q.id));if(!n||!(mineOf(n)||A))throw coreErr('FORBIDDEN','只能填寫自己服事的聖徒');n.note=String(q.note||'').slice(0,2000);n.updated=env.stamp();db.saveSaint(n);log('修改服事者備註',n.id);return {ok:true}}
 // ── 以下只有站長 ──
 case 'adminAll':need(M);   // 管理者拿不到帳號、操作紀錄、試算表連結和站長的設定
  if(!A)return {ok:true,saints:db.saints(),elders:db.elders(),accounts:[],logs:[],settings:{weights:st.weights,minScore:st.minScore,cap:st.cap,minPool:st.minPool,recOpen:st.recOpen,vis:vm},sheetUrl:'',user:pubUser(me)};
  return {ok:true,saints:db.saints(),elders:db.elders(),accounts:db.accounts(),logs:db.logs(0),settings:Object.assign({},st,{vis:vm}),sheetUrl:env.sheetUrl||'',user:pubUser(me)};
 case 'saveVisibility':{need(M);
  var pv=q.vis||{},ov={},vch=[];
  FIELDS.forEach(function(f){if(!(f.k in vm)||VIS_LOCKED.indexOf(f.k)>=0||VIS_SHOWN.indexOf(f.k)>=0)return;var x=(f.k in pv)?String(pv[f.k]):vm[f.k];if(x!=='t'&&!(x==='age'&&f.k==='birth'))x='';if(x!==(f.vis||''))ov[f.k]=x;if(x!==vm[f.k])vch.push(f.l.replace(/（.*?）/g,'').slice(0,12))});
  db.saveSettings({vis:JSON.stringify(ov)});log('調整公開範圍','',vch.slice(0,12).join('、')+(vch.length>12?'…等 '+vch.length+' 欄':''));
  return {ok:true,vis:visMap(getSettings(db))}}
 case 'exportSheet':{need(M);if(!A&&!me.email)throw coreErr('NEED_GOOGLE','匯出的試算表要分享到您的 Google 帳號。請先到右上角「我的帳號」加綁 Google，或改用 Google 登入。');var xurl=db.exportAll('適婚聖徒資料庫匯出 '+env.stamp(),me.email||'');log('匯出整個資料庫','',me.email?'分享給 '+me.email:'');return {ok:true,url:xurl,shared:!!me.email}}
 case 'logExport':{need(M);var xs=findSaint(String(q.id||''));if(!xs)throw coreErr('NOT_FOUND','找不到這筆資料');log('匯出個人資料',xs.id,({png:'圖片',pdf:'PDF',docx:'Word'})[q.kind]||'');return {ok:true}}
 case 'adminSaveSaint':{need(M);
  var d=q.saint||{},old=d.id?findSaint(d.id):null,was=old?JSON.parse(JSON.stringify(old)):{},rec=old||{id:db.nextId('S'),status:'open',verified:true,src:A?'站長代填':'管理者代填',ts:env.stamp(),acct:'',elderRaw:'',note:'',flag:'',skip:[]};
  cleanSaint(d,rec);
  if(['open','talk','pause'].indexOf(d.status)>=0)rec.status=d.status;
  if(typeof d.verified==='boolean')rec.verified=d.verified;
  ['note','flag','src'].forEach(function(k){if(k in d)rec[k]=String(d[k]==null?'':d[k]).slice(0,3000)});
  rec.updated=env.stamp();db.saveSaint(rec);
  var cl=changedLabels(was,rec);['status','verified','note','flag'].forEach(function(k){if(old&&JSON.stringify(was[k])!==JSON.stringify(rec[k]))cl.push({status:'狀態',verified:'父老確認',note:'服事者備註',flag:'需確認事項'}[k])});
  log(old?'修改聖徒資料':'新增聖徒資料',rec.id,cl.slice(0,12).join('、')+(cl.length>12?'…等 '+cl.length+' 欄':''));
  return {ok:true,saint:rec}}
 case 'adminDeleteSaint':{need(M);var del=findSaint(String(q.id));if(!del)throw coreErr('NOT_FOUND','找不到這筆資料');db.deletePhotosOf(del.id);db.deleteSaint(del.id);
  db.accounts().forEach(function(a){if(a.saintId===del.id){a.saintId='';db.saveAccount(a)}});log('刪除聖徒資料',del.id,(del.gender||'')+' '+String(del.birth||'').slice(0,4)+' 年次');return {ok:true}}
 case 'adminSaveElder':{need(M);var e=q.elder||{},nm=String(e.name||'').trim();if(!nm)throw coreErr('INVALID','父老姓名要填');
  var el={name:nm,title:String(e.title||''),phone:String(e.phone||''),line:String(e.line||''),hall:String(e.hall||''),note:String(e.note||'')};
  var oldName=String(q.oldName||'');if(!oldName&&db.elders().some(function(x){return x.name===nm}))throw coreErr('INVALID','名單裏已經有這位父老');
  db.saveElder(el,oldName);
  if(oldName&&oldName!==nm){db.saints().forEach(function(s){var c=false;if(s.eName===oldName){s.eName=nm;c=true}if(s.e2Name===oldName){s.e2Name=nm;c=true}if(c)db.saveSaint(s)});db.accounts().forEach(function(a){if(a.elder===oldName){a.elder=nm;db.saveAccount(a)}})}
  log(oldName?'修改父老資料':'新增父老',nm,oldName&&oldName!==nm?'原名 '+oldName:'');return {ok:true,elders:db.elders()}}
 case 'adminDeleteElder':{need(M);db.deleteElder(String(q.name));db.accounts().forEach(function(a){if(a.elder===String(q.name)){a.elder='';if(a.role==='elder')a.role='saint';db.saveAccount(a)}});log('移除父老',String(q.name));return {ok:true,elders:db.elders(),accounts:A?db.accounts():[]}}
 case 'adminAccounts':{need(A);
  var aq=String(q.q||'').trim().toLowerCase(),arole=String(q.role||''),ast=String(q.status||''),abd=String(q.bind||''),aall=db.accounts(),
   sm={total:aall.length,both:0,google:0,line:0,active:0,revoked:0};
  aall.forEach(function(x){if(x.googleSub&&x.lineSub)sm.both++;else if(x.googleSub)sm.google++;else if(x.lineSub)sm.line++;if(x.revoked)sm.revoked++;else sm.active++});
  var af=aall.filter(function(x){
   if(arole&&x.role!==arole)return false;
   if(ast==='revoked'&&!x.revoked)return false;if((ast==='active'||ast==='normal')&&x.revoked)return false;
   if(abd==='both'&&!(x.googleSub&&x.lineSub))return false;if(abd==='google'&&!(x.googleSub&&!x.lineSub))return false;if(abd==='line'&&!(x.lineSub&&!x.googleSub))return false;
   if(aq&&[x.name,x.email,x.id,x.saintId,x.elder,x.mergedFrom].join('\n').toLowerCase().indexOf(aq)<0)return false;
   return true});
  var ao=Math.max(0,parseInt(q.offset,10)||0),al=Math.min(2000,Math.max(1,parseInt(q.limit,10)||25));
  var aitems=af.slice(ao,ao+al).map(function(x){var o=Object.assign({},x,{hasGoogle:!!x.googleSub,hasLine:!!x.lineSub,protectedOwner:isProtectedOwner(st,x)});delete o.googleSub;delete o.lineSub;return o});
  return {ok:true,total:af.length,items:aitems,hasMore:ao+al<af.length,summary:sm}}
 case 'adminUserLogs':{need(A);
  var uid=String(q.id||''),uac=null;db.accounts().forEach(function(x){if(x.id===uid)uac=x});
  var ids=uniq_([uid].concat(String(uac&&uac.mergedFrom||'').split(',').map(function(x){return x.trim()})));
  var uact=String(q.logAction||''),ulist=db.logs(0).filter(function(l){return ids.indexOf(l.acct)>=0&&(!uact||l.action===uact)});
  var uo=Math.max(0,parseInt(q.offset,10)||0),ul=Math.min(2000,Math.max(1,parseInt(q.limit,10)||50));
  return {ok:true,total:ulist.length,items:ulist.slice(uo,uo+ul),hasMore:uo+ul<ulist.length,ids:ids,account:uac?{id:uac.id,name:uac.name,actCount:uac.actCount||0,lastAct:uac.lastAct||'',count:uac.count||0}:null}}
 case 'adminLogs':{need(A);
  var lq=String(q.q||'').trim().toLowerCase(),lact=String(q.logAction||''),lacct=String(q.acct||''),lall=db.logs(0),acts=[];
  lall.forEach(function(l){if(acts.indexOf(l.action)<0)acts.push(l.action)});
  var lf=lall.filter(function(l){if(lact&&l.action!==lact)return false;if(lacct&&l.acct!==lacct)return false;if(lq&&[l.name,l.acct,l.detail,l.target,l.action].join('\n').toLowerCase().indexOf(lq)<0)return false;return true});
  var lo=Math.max(0,parseInt(q.offset,10)||0),ll=Math.min(2000,Math.max(1,parseInt(q.limit,10)||50));
  return {ok:true,total:lf.length,items:lf.slice(lo,lo+ll),hasMore:lo+ll<lf.length,actions:acts}}
 case 'adminRevokeAccount':{need(A);var rac=null;db.accounts().forEach(function(x){if(x.id===String(q.id))rac=x});
  if(!rac)throw coreErr('NOT_FOUND','找不到這個帳號');
  if(rac.id===me.id)throw coreErr('INVALID','不能停權自己的帳號');
  if(isProtectedOwner(st,rac))throw coreErr('INVALID','這是站長（擁有者）帳號，不能停權');
  var rr=String(q.reason||'').trim().slice(0,200);
  rac.revoked=true;rac.revokedAt=env.stamp();rac.revokedBy=me.name||me.id;rac.revokedReason=rr;db.saveAccount(rac);
  log('停權帳號',rac.id,rac.name+(rr?'：'+rr:''));
  return {ok:true,account:rac,accounts:db.accounts()}}
 case 'adminRestoreAccount':{need(A);var sac=null;db.accounts().forEach(function(x){if(x.id===String(q.id))sac=x});
  if(!sac)throw coreErr('NOT_FOUND','找不到這個帳號');
  sac.revoked=false;sac.revokedAt='';sac.revokedBy='';sac.revokedReason='';db.saveAccount(sac);
  dropSessions_(db,sac.id);log('恢復權限',sac.id,sac.name);
  return {ok:true,account:sac,accounts:db.accounts()}}
 case 'adminSaveAccount':{need(A);var as=db.accounts(),ac=null,i;for(i=0;i<as.length;i++)if(as[i].id===String(q.id)){ac=as[i];break}
  if(!ac)throw coreErr('NOT_FOUND','找不到這個帳號');
  if(ac.id===me.id&&q.role&&q.role!=='admin')throw coreErr('INVALID','不能把自己的站長身分拿掉');
  if(q.role&&q.role!=='admin'&&String(ac.email||'').toLowerCase()===OWNER_EMAIL)throw coreErr('INVALID','這是站長（擁有者）帳號，不能降級');
  var chg=[];
  if(['admin','manager','elder','saint'].indexOf(q.role)>=0&&q.role!==ac.role){chg.push('角色改為'+ROLE_ZH[q.role]);ac.role=q.role}
  if('saintId' in q&&String(q.saintId||'')!==(ac.saintId||'')){ac.saintId=String(q.saintId||'');chg.push('對應聖徒 '+(ac.saintId||'（無）'));if(ac.saintId){var ls=findSaint(ac.saintId);if(ls){ls.acct=ac.id;db.saveSaint(ls)}}}
  if('elder' in q&&String(q.elder||'')!==(ac.elder||'')){ac.elder=String(q.elder||'');chg.push('對應父老 '+(ac.elder||'（無）'))}
  if('note' in q)ac.note=String(q.note||'').slice(0,500);
  db.saveAccount(ac);log('修改帳號',ac.id+' '+ac.name,chg.join('、'));return {ok:true,accounts:db.accounts()}}
 case 'adminDeleteAccount':{need(A);if(String(q.id)===me.id)throw coreErr('INVALID','不能刪除自己的帳號');var dac=null;db.accounts().forEach(function(x){if(x.id===String(q.id))dac=x});if(dac&&String(dac.email||'').toLowerCase()===OWNER_EMAIL)throw coreErr('INVALID','這是站長（擁有者）帳號，不能刪除');db.deleteAccount(String(q.id));db.sessions().forEach(function(s){if(s.acct===String(q.id))db.deleteSession(s.hash)});log('刪除帳號',String(q.id));return {ok:true,accounts:db.accounts()}}
 case 'adminSaveSettings':{need(A);var p=q.settings||{},o={},keys=['minPool','minScore','cap','verseText','verseRef','adminEmails','googleClientId','lineChannelId'];
  keys.forEach(function(k){if(k in p)o[k]=String(p[k])});
  if('recOpen' in p)o.recOpen=p.recOpen?'是':'否';
  if(p.weights){var w={},k;for(k in W_DEFAULT)w[k]=Math.max(0,Math.min(30,num(p.weights[k],W_DEFAULT[k])));o.weights=JSON.stringify(w)}
  if('adminEmails' in o&&!isAdminEmail({adminEmails:o.adminEmails},me.email))throw coreErr('INVALID','站長名單裏要保留您自己的 Email');
  if('adminEmails' in o&&String(o.adminEmails||'').toLowerCase().split(/[\s,;，、]+/).indexOf(OWNER_EMAIL)<0)o.adminEmails=OWNER_EMAIL+(o.adminEmails?',':'')+o.adminEmails;
  db.saveSettings(o);log('修改設定','',Object.keys(o).map(function(k){return {minPool:'推薦門檻',minScore:'最低契合度',cap:'每人推薦上限',verseText:'首頁經節',verseRef:'經節出處',adminEmails:'站長名單',googleClientId:'Google 登入設定',lineChannelId:'LINE 登入設定',recOpen:'推薦開關',weights:'計分比重'}[k]}).join('、'));
  return {ok:true,settings:getSettings(db)}}
 }
 throw coreErr('UNKNOWN','不認得的動作');
}

// ───────── 記憶體資料介面（示範模式與測試用；正式資料在試算表）─────────
function memDb(T){
 var by=function(arr,k,v){for(var i=0;i<arr.length;i++)if(arr[i][k]===v)return i;return -1};
 var put=function(arr,k,o){var i=by(arr,k,o[k]);if(i>=0)arr[i]=o;else arr.push(o)};
 return {
  saints:function(){return T.saints},saveSaint:function(o){put(T.saints,'id',o)},deleteSaint:function(id){T.saints=T.saints.filter(function(x){return x.id!==id})},
  elders:function(){return T.elders},saveElder:function(o,old){var i=by(T.elders,'name',old||o.name);if(i>=0)T.elders[i]=o;else T.elders.push(o)},deleteElder:function(n){T.elders=T.elders.filter(function(x){return x.name!==n})},
  accounts:function(){return T.accounts},saveAccount:function(o){put(T.accounts,'id',o)},deleteAccount:function(id){T.accounts=T.accounts.filter(function(x){return x.id!==id})},
  sessions:function(){return T.sessions},addSession:function(o){T.sessions.push(o)},deleteSession:function(h){T.sessions=T.sessions.filter(function(x){return x.hash!==h})},
  addLog:function(o){T.logs.unshift(o)},logs:function(n){return (!n||n<=0)?T.logs.slice():T.logs.slice(0,n)},
  savePhoto:function(pid,sid,data){T.photos=T.photos||[];T.photos.push({pid:pid,sid:sid,data:data})},
  photosOf:function(sid){return (T.photos||[]).filter(function(x){return x.sid===sid}).map(function(x){return {pid:x.pid,data:x.data}})},
  deletePhoto:function(pid){T.photos=(T.photos||[]).filter(function(x){return x.pid!==pid})},
  deletePhotosOf:function(sid){T.photos=(T.photos||[]).filter(function(x){return x.sid!==sid})},
  exportAll:function(name,email){T.exports=(T.exports||[]).concat([{name:name,email:email}]);return 'https://docs.google.com/spreadsheets/d/DEMO-EXPORT'},
  settings:function(){return T.settings},saveSettings:function(p){for(var k in p)T.settings[k]=p[k]},
  nextId:function(p){var arr=p==='S'?T.saints:T.accounts,m=0;arr.forEach(function(x){var n=parseInt(String(x.id).replace(/\D/g,''),10);if(n>m)m=n});return p+('00'+(m+1)).slice(-3)}
 };
}
if(typeof module!=='undefined')module.exports={handle:handle,getSettings:getSettings,elderView:elderView,ownView:ownView,memDb:memDb,visMap:visMap};


// ───────── Apps Script 專用：試算表存取、登入驗證、網頁入口 ─────────
// 這份程式綁定在「適婚聖徒資料庫」試算表上。部署成網頁應用程式（執行身分：我；存取權：所有人）。
// 所有要求都先在這裏向 Google／LINE 驗證登入身分，再決定能看到什麼。
var SHEETS={S:'適婚聖徒',E:'服事父老',A:'帳號',T:'登入',L:'紀錄',C:'設定'};
// 「適婚聖徒」分頁：程式代號 ↔ 試算表標題（標題改了要一起改這裏）
var SAINT_COLS=[["id", "編號"], ["statusZh", "狀態"], ["src", "資料來源"], ["ts", "原填表時間"], ["name", "姓名"], ["gender", "弟兄或姊妹"], ["birth", "出生年月日"], ["origin", "籍貫／國籍"], ["phone", "手機"], ["lineId", "LINE ID"], ["city", "現居縣市"], ["marital", "婚姻狀況"], ["saved", "受浸年月日"], ["church", "所在召會"], ["district", "大區"], ["group", "小區"], ["life", "召會生活情形"], ["meetings", "固定參加的聚會"], ["serving", "配搭服事"], ["train", "參加過的特會、成全、訓練"], ["lifeNote", "召會生活與配搭服事情形"], ["asp", "心願"], ["ft", "全時間服事的心願"], ["aspNote", "向主心願"], ["edu", "最高學歷"], ["school", "學校與科系"], ["job", "職業類別"], ["jobTitle", "工作內容／職稱"], ["skills", "專長"], ["skillsNote", "其他專長"], ["hobbies", "興趣"], ["hobbiesNote", "其他興趣"], ["pers", "個性"], ["persNote", "個性自述"], ["height", "身高（公分）"], ["weight", "體重（公斤）"], ["health", "個人或家族遺傳疾病"], ["healthNote", "健康補充說明"], ["photos", "照片"], ["family", "家庭成員"], ["pSaved", "父母是否得救"], ["fSaved", "其他家人得救情形"], ["fAtt", "家人對信主的態度"], ["fAttNote", "態度補充說明"], ["pCity", "父母居住縣市"], ["pJob", "父母的工作"], ["living", "若成家，居住的考量"], ["settle", "希望成家的地點"], ["open", "若成家，希望的配搭服事方式"], ["kids", "對生養兒女的想法"], ["homeHope", "對家的期許和盼望"], ["older", "對方最多比我大幾歲"], ["younger", "對方最多比我小幾歲"], ["hRule", "對方身高"], ["hMin", "身高最低"], ["hMax", "身高最高"], ["eduMin", "對方學歷"], ["must", "條件"], ["plus", "更好的條件"], ["no", "不能接受"], ["prefNote", "其他條件"], ["eName", "父老姓名"], ["ePhone", "父老電話"], ["eLine", "父老 LINE ID"], ["e2Name", "第二位服事者"], ["e2Phone", "第二位服事者電話"], ["filler", "填表人"], ["elderRaw", "信任的婚姻服事者（原填寫）"], ["note", "服事者備註（迫切度、補充說明）"], ["flag", "需確認事項"], ["verified", "父老確認"], ["acct", "綁定帳號"], ["updated", "最後更新"], ["photoShare", "照片給誰看"], ["eAgree", "父老同意擔任窗口"], ["consentAt", "同意時間"], ["skip", "先不考慮的編號"]];
var ELDER_COLS=[['name','姓名'],['title','稱呼'],['phone','手機'],['line','LINE ID'],['hall','會所'],['note','備註']];
var ACCT_COLS=[['id','帳號編號'],['roleZh','角色'],['name','名稱'],['email','Email'],['googleSub','Google 識別碼'],['lineSub','LINE 識別碼'],['picture','頭像'],['first','首次登入'],['last','最近登入'],['count','登入次數'],['saintId','對應聖徒編號'],['elder','對應父老'],['note','備註'],['revoked','停權'],['revokedAt','停權時間'],['revokedBy','停權操作者'],['revokedReason','停權原因'],['actCount','使用次數'],['lastAct','最近活動'],['mergedFrom','合併來源']];
var SESS_COLS=[['hash','雜湊'],['acct','帳號編號'],['exp','到期'],['made','建立']];
var LOG_COLS=[['time','時間'],['acct','帳號編號'],['name','名稱'],['action','動作'],['target','對象'],['detail','內容']];
var SET_COLS=[['key','項目'],['value','值'],['memo','說明']];
var SET_MEMO={vis:'哪些欄位開放給其他父老（由網站的「公開設定」頁調整，請勿手動修改）',photoSheetId:'照片存放的試算表（系統自動填，請勿更動）',adminEmails:'站長的 Google 帳號 Email（多位用逗號分開）',recOpen:'推薦是否開放給聖徒（是／否）',minPool:'弟兄、姊妹各要累積幾位才開始推薦',minScore:'契合度至少幾分才推薦',cap:'每人最多同時有幾位推薦',weights:'計分比重（由網站的管理後台調整）',verseText:'首頁經節（恢復本原文）',verseRef:'首頁經節出處',googleClientId:'Google 登入用戶端 ID',lineChannelId:'LINE Login Channel ID'};
var STATUS_ZH={open:'開放推薦中',talk:'交通中',pause:'暫停'},STATUS_EN={'開放推薦中':'open','交通中':'talk','暫停':'pause'};
var ROLE_EN={'站長':'admin','管理者':'manager','父老':'elder','聖徒':'saint'};
var _ss=null,_tbl={},_mem={};
// 照片：縮小後的 JPEG 以文字分段存在另一份私人試算表（不佔資料庫的版面，也不需要額外的雲端硬碟權限）
var PHOTO_FILE='適婚聖徒資料庫－照片（系統使用，請勿更動）',PHOTO_TAB='照片',PHOTO_CHUNK=45000,_ps=null;
function photoSheet_(db,create){
 if(_ps)return _ps;
 var id=String(db.settings().photoSheetId||''),sh=null;
 if(id==='same')sh=ss_().getSheetByName(PHOTO_TAB);
 else if(id){try{sh=SpreadsheetApp.openById(id).getSheets()[0]}catch(e){sh=null}}
 if(!sh&&create){
  try{var f=SpreadsheetApp.create(PHOTO_FILE);sh=f.getSheets()[0];sh.setName(PHOTO_TAB);db.saveSettings({photoSheetId:f.getId()})}
  catch(e){sh=ss_().getSheetByName(PHOTO_TAB)||ss_().insertSheet(PHOTO_TAB);sh.hideSheet();db.saveSettings({photoSheetId:'same'})}
  if(sh.getLastRow()<1)sh.getRange(1,1,1,5).setValues([['照片編號','聖徒編號','第幾段','內容','時間']]);
 }
 return _ps=sh||null;
}
function photoRows_(sh,col,val){   // 找出某張照片（col=0）或某位聖徒（col=1）的列號
 var n=sh.getLastRow(),out=[],i;if(n<2)return out;
 var v=sh.getRange(2,1,n-1,2).getValues();
 for(i=0;i<v.length;i++)if(String(v[i][col])===val)out.push({row:i+2,pid:String(v[i][0])});
 return out;
}
function photoDrop_(sh,rows){   // 由下往上刪，連續的列一次刪掉
 var i=rows.length-1,j;while(i>=0){j=i;while(j>0&&rows[j-1].row===rows[j].row-1)j--;sh.deleteRows(rows[j].row,i-j+1);i=j-1}
}
function ss_(){return _ss||(_ss=SpreadsheetApp.getActiveSpreadsheet())}
function resetCache_(){_tbl={};_mem={};_ps=null}
function load_(name,cols){
 if(_tbl[name])return _tbl[name];
 var sh=ss_().getSheetByName(name);if(!sh)throw coreErr('SETUP','找不到「'+name+'」分頁，請先執行 setup');
 var v=sh.getDataRange().getDisplayValues(),head=v[0]||[],map={},rows=[],r;
 cols.forEach(function(c){map[c[0]]=head.indexOf(c[1])});
 for(r=1;r<v.length;r++){if(v[r].join('')==='')continue;var o={_row:r+1};cols.forEach(function(c){o[c[0]]=map[c[0]]>=0?v[r][map[c[0]]]:''});rows.push(o)}
 return _tbl[name]={sh:sh,head:head,map:map,rows:rows,last:Math.max(1,v.length)};
}
var FORMULA_KEYS=['note','detail','revokedReason','target'];
function safeCell_(k,v){   // 避免試算表把內容當成公式：這幾欄開頭是 = + - @ 又不是純數字時，前面補一個空格（儲存格也已設成純文字）
 v=v==null?'':String(v);
 if(FORMULA_KEYS.indexOf(k)>=0&&/^[=+\-@]/.test(v)&&isNaN(Number(v)))v=' '+v;
 return v;
}
function put_(name,cols,o){
 var t=load_(name,cols),n=t.head.length,row=[],i;
 if(o._row)row=t.sh.getRange(o._row,1,1,n).getDisplayValues()[0];else for(i=0;i<n;i++)row.push('');
 cols.forEach(function(c){var j=t.map[c[0]];if(j>=0)row[j]=c[0]==='revoked'?(o.revoked?'是':''):safeCell_(c[0],o[c[0]])});
 if(!o._row){o._row=t.last+1;t.last++;if(o._row>t.sh.getMaxRows())t.sh.insertRowsAfter(t.sh.getMaxRows(),50)}
 t.sh.getRange(o._row,1,1,n).setNumberFormat('@').setValues([row]);
}
function drop_(name,cols,list,obj){   // 刪掉一列，並把後面各列的列號往前移
 var t=load_(name,cols),row=obj._row;t.sh.deleteRow(row);t.last--;
 var i=list.indexOf(obj);if(i>=0)list.splice(i,1);
 list.forEach(function(x){if(x._row>row)x._row--});
}
function toSaint_(r){
 var o={_row:r._row};
 SAINT_COLS.forEach(function(c){var k=c[0],v=r[k];
  if(MULTI.indexOf(k)>=0||k==='skip'||k==='photos')v=v?String(v).split('、').filter(Boolean):[];
  else if(NUMS.indexOf(k)>=0)v=(v!==''&&!isNaN(Number(v)))?Number(v):v;
  o[k]=v});
 o.status=STATUS_EN[r.statusZh]||'open';delete o.statusZh;
 o.verified=r.verified==='是';o.eAgree=r.eAgree==='是';o.consent=!!r.consentAt;
 return o;
}
function fromSaint_(o){
 var r={_row:o._row};
 SAINT_COLS.forEach(function(c){var k=c[0],v=o[k];if(Array.isArray(v))v=v.join('、');r[k]=v==null?'':v});
 r.statusZh=STATUS_ZH[o.status]||'開放推薦中';r.verified=o.verified?'是':'否';r.eAgree=o.eAgree?'是':'';
 return r;
}
function sheetDb_(){
 var get=function(key,name,cols,conv){if(!_mem[key])_mem[key]=load_(name,cols).rows.map(conv||function(x){return x});return _mem[key]};
 var acct=function(r){r.role=ROLE_EN[r.roleZh]||'saint';r.count=parseInt(r.count,10)||0;r.revoked=r.revoked==='是';r.actCount=parseInt(r.actCount,10)||0;r.lastAct=r.lastAct||'';r.mergedFrom=r.mergedFrom||'';return r};
 var sess=function(r){r.exp=Number(r.exp)||0;return r};
 var byIdx=function(list,k,v){for(var i=0;i<list.length;i++)if(list[i][k]===v)return i;return -1};
 var db={
  saints:function(){return get('S',SHEETS.S,SAINT_COLS,toSaint_)},
  saveSaint:function(o){var r=fromSaint_(o);put_(SHEETS.S,SAINT_COLS,r);o._row=r._row;var l=db.saints();if(l.indexOf(o)<0){var i=byIdx(l,'id',o.id);if(i>=0)l[i]=o;else l.push(o)}},
  deleteSaint:function(id){var l=db.saints(),i=byIdx(l,'id',id);if(i>=0)drop_(SHEETS.S,SAINT_COLS,l,l[i])},
  elders:function(){return get('E',SHEETS.E,ELDER_COLS)},
  saveElder:function(o,old){var l=db.elders(),i=byIdx(l,'name',old||o.name);if(i>=0){o._row=l[i]._row;l[i]=o}else l.push(o);put_(SHEETS.E,ELDER_COLS,o)},
  deleteElder:function(n){var l=db.elders(),i=byIdx(l,'name',n);if(i>=0)drop_(SHEETS.E,ELDER_COLS,l,l[i])},
  accounts:function(){return get('A',SHEETS.A,ACCT_COLS,acct)},
  saveAccount:function(o){o.roleZh=ROLE_ZH[o.role]||'聖徒';o.revoked=!!o.revoked;var l=db.accounts();if(l.indexOf(o)<0){var i=byIdx(l,'id',o.id);if(i>=0){o._row=l[i]._row;l[i]=o}else l.push(o)}put_(SHEETS.A,ACCT_COLS,o)},
  deleteAccount:function(id){var l=db.accounts(),i=byIdx(l,'id',id);if(i>=0)drop_(SHEETS.A,ACCT_COLS,l,l[i])},
  sessions:function(){return get('T',SHEETS.T,SESS_COLS,sess)},
  addSession:function(o){db.sessions().push(o);put_(SHEETS.T,SESS_COLS,o)},
  deleteSession:function(h){var l=db.sessions(),i=byIdx(l,'hash',h);if(i>=0)drop_(SHEETS.T,SESS_COLS,l,l[i])},
  savePhoto:function(pid,sid,data){var sh=photoSheet_(db,true),rows=[],i,k=0,t=gasEnv.stamp(),last=sh.getLastRow();
   for(i=0;i<data.length;i+=PHOTO_CHUNK)rows.push([pid,sid,++k,'~'+data.substr(i,PHOTO_CHUNK),t]);   // 前面加 ~，免得試算表把內容當成公式
   if(last+rows.length>sh.getMaxRows())sh.insertRowsAfter(sh.getMaxRows(),rows.length+200);
   sh.getRange(last+1,1,rows.length,5).setValues(rows)},
  photosOf:function(sid){var sh=photoSheet_(db,false);if(!sh)return [];var rows=photoRows_(sh,1,sid),g={},order=[];
   rows.forEach(function(r){if(!g[r.pid]){g[r.pid]=[];order.push(r.pid)}g[r.pid].push(r.row)});
   return order.map(function(p){var a=g[p][0],b=g[p][g[p].length-1],s='';sh.getRange(a,1,b-a+1,4).getValues().forEach(function(r){if(String(r[0])===p)s+=String(r[3]).slice(1)});return {pid:p,data:s}})},
  deletePhoto:function(pid){var sh=photoSheet_(db,false);if(sh)photoDrop_(sh,photoRows_(sh,0,pid))},
  deletePhotosOf:function(sid){var sh=photoSheet_(db,false);if(sh)photoDrop_(sh,photoRows_(sh,1,sid))},
  exportAll:function(name,email){   // 另建一份試算表放聖徒與父老資料（不含照片），建在站長的雲端硬碟；有 Email 就分享給按匯出的人檢視
   var f=SpreadsheetApp.create(name),first=f.getSheets()[0];
   var copy=function(t,src){var v=ss_().getSheetByName(src).getDataRange().getDisplayValues(),c=v[0].length;t.setName(src);
    if(c>t.getMaxColumns())t.insertColumnsAfter(t.getMaxColumns(),c-t.getMaxColumns());if(v.length>t.getMaxRows())t.insertRowsAfter(t.getMaxRows(),v.length-t.getMaxRows());
    t.getRange(1,1,v.length,c).setNumberFormat('@').setValues(v);t.setFrozenRows(1)};
   copy(first,SHEETS.S);copy(f.insertSheet(),SHEETS.E);
   if(email){try{f.addViewer(email)}catch(e){}}
   return f.getUrl()},
  addLog:function(o){if(_mem.L)_mem.L.push(o);put_(SHEETS.L,LOG_COLS,o)},
  logs:function(n){var l=get('L',SHEETS.L,LOG_COLS);return (!n||n<=0)?l.slice().reverse():l.slice(-n).reverse()},
  settings:function(){var o={};get('C',SHEETS.C,SET_COLS).forEach(function(r){if(r.key)o[r.key]=r.value});return o},
  saveSettings:function(p){var l=get('C',SHEETS.C,SET_COLS),k,i;for(k in p){i=byIdx(l,'key',k);if(i>=0){l[i].value=p[k];put_(SHEETS.C,SET_COLS,l[i])}else{var r={key:k,value:p[k],memo:SET_MEMO[k]||''};l.push(r);put_(SHEETS.C,SET_COLS,r)}}},
  nextId:function(p){var l=p==='S'?db.saints():db.accounts(),m=0;l.forEach(function(x){var n=parseInt(String(x.id).replace(/\D/g,''),10);if(n>m)m=n});return p+('00'+(m+1)).slice(-3)}
 };
 return db;
}
var gasEnv={
 verifyGoogle:function(token,clientId){
  if(!clientId)throw coreErr('LOGIN_FAILED','Google 登入還沒設定好');
  var r=UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(String(token)),{muteHttpExceptions:true});
  if(r.getResponseCode()!==200)throw coreErr('LOGIN_FAILED','Google 登入驗證沒有通過，請再試一次');
  var p=JSON.parse(r.getContentText());
  if(p.aud!==clientId||['accounts.google.com','https://accounts.google.com'].indexOf(p.iss)<0||!(Number(p.exp)*1000>Date.now()))throw coreErr('LOGIN_FAILED','Google 登入驗證沒有通過，請再試一次');
  return {sub:String(p.sub),name:p.name||'',email:(p.email_verified==='true'||p.email_verified===true)?String(p.email||''):'',picture:p.picture||''};
 },
 verifyLine:function(token,channelId){
  if(!channelId)throw coreErr('LOGIN_FAILED','LINE 登入還沒設定好');
  var r=UrlFetchApp.fetch('https://api.line.me/oauth2/v2.1/verify',{method:'post',payload:{id_token:String(token),client_id:String(channelId)},muteHttpExceptions:true});
  if(r.getResponseCode()!==200)throw coreErr('LOGIN_FAILED','LINE 登入已過期，請再登入一次');
  var p=JSON.parse(r.getContentText());
  if(String(p.aud)!==String(channelId)||!p.sub)throw coreErr('LOGIN_FAILED','LINE 登入驗證沒有通過，請再試一次');
  return {sub:String(p.sub),name:p.name||'',email:'',picture:p.picture||''};
 },
 now:function(){return Date.now()},
 uuid:function(){return Utilities.getUuid().replace(/-/g,'')},
 sha256:function(s){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(s),Utilities.Charset.UTF_8).map(function(b){return ('0'+((b+256)%256).toString(16)).slice(-2)}).join('')},
 stamp:function(){return Utilities.formatDate(new Date(),'Asia/Taipei','yyyy/MM/dd HH:mm')},
 sheetUrl:''
};
function doPost(e){
 var out,lock=LockService.getScriptLock();
 try{
  lock.waitLock(25000);resetCache_();
  var req=JSON.parse(e.postData.contents);
  if(req.action==='adminAll')gasEnv.sheetUrl=ss_().getUrl();
  out=handle(sheetDb_(),gasEnv,req);
 }catch(err){out={ok:false,error:'ERROR',message:'系統忙碌中，請稍後再試（'+err.message+'）'}}
 finally{try{lock.releaseLock()}catch(x){}}
 return ContentService.createTextOutput(JSON.stringify(out,function(k,v){return k==='_row'||k==='roleZh'?undefined:v})).setMimeType(ContentService.MimeType.JSON);
}
function doGet(){return ContentService.createTextOutput('適婚聖徒交通平台後端 v'+CORE_VERSION+'（請從網站使用）')}

// 第一次使用、或欄位有增加時，在 Apps Script 編輯器選這個函式按「執行」。可以重複執行。
function setup(){
 var ss=ss_(),msg=[];
 var ensure=function(name,cols,hide){
  var sh=ss.getSheetByName(name);
  if(!sh){sh=ss.insertSheet(name);msg.push('新增分頁 '+name)}
  var lastCol=sh.getLastColumn(),head=lastCol?sh.getRange(1,1,1,lastCol).getDisplayValues()[0]:[];
  var miss=cols.map(function(c){return c[1]}).filter(function(h){return head.indexOf(h)<0});
  if(miss.length){
   if(lastCol+miss.length>sh.getMaxColumns())sh.insertColumnsAfter(sh.getMaxColumns(),lastCol+miss.length-sh.getMaxColumns());
   sh.getRange(1,lastCol+1,1,miss.length).setNumberFormat('@').setValues([miss]);msg.push(name+' 加欄位：'+miss.join('、'));
  }
  sh.getRange(1,1,sh.getMaxRows(),sh.getMaxColumns()).setNumberFormat('@');sh.setFrozenRows(1);
  if(hide)sh.hideSheet();
  return sh;
 };
 // 服事父老：把標題裏的（待補）拿掉，移除會過時的兩欄
 var se=ss.getSheetByName(SHEETS.E);
 if(se){var h=se.getRange(1,1,1,se.getLastColumn()).getDisplayValues()[0],c;
  for(c=h.length-1;c>=0;c--){if(h[c]==='服事的聖徒編號'||h[c]==='人數'){se.deleteColumn(c+1);msg.push('服事父老 移除欄位：'+h[c])}else if(/（待補）/.test(h[c]))se.getRange(1,c+1).setValue(h[c].replace('（待補）',''))}}
 var sS=ensure(SHEETS.S,SAINT_COLS);ensure(SHEETS.E,ELDER_COLS);ensure(SHEETS.A,ACCT_COLS);ensure(SHEETS.T,SESS_COLS,true);ensure(SHEETS.L,LOG_COLS);ensure(SHEETS.C,SET_COLS);
 // 匯入的舊資料是服事者填的，視為已確認
 resetCache_();var t=load_(SHEETS.S,SAINT_COLS),vc=t.map.verified,n=0;
 if(vc>=0&&t.last>1){var rng=sS.getRange(2,vc+1,t.last-1,1),vals=rng.getDisplayValues();vals.forEach(function(r){if(r[0]===''){r[0]='是';n++}});if(n){rng.setValues(vals);msg.push('把 '+n+' 筆舊資料標為父老已確認')}}
 // 設定的預設值
 resetCache_();var db=sheetDb_(),cur=db.settings(),def={adminEmails:Session.getEffectiveUser().getEmail(),recOpen:'否',minPool:'5',minScore:'60',cap:'3',weights:JSON.stringify(W_DEFAULT),verseText:'',verseRef:'',googleClientId:'',lineChannelId:''},add={},k;
 for(k in def)if(!(k in cur))add[k]=def[k];
 if(Object.keys(add).length){db.saveSettings(add);msg.push('設定 加項目：'+Object.keys(add).join('、'))}
 var summary='setup 完成。'+(msg.length?msg.join('；'):'沒有需要調整的地方。');Logger.log(summary);return summary;
}
