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
