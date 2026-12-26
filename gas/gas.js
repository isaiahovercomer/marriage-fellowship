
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
