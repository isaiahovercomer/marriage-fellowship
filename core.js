/* 適婚聖徒交通平台：欄位定義、配對規則、資料處理邏輯。
   同一份程式給網站與 Google Apps Script 後端共用。 */
var CORE_VERSION='0.3.0';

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
