'use strict';
/* 適婚聖徒交通平台：畫面與操作（聖徒、父老共用）。管理用的畫面另外放，確認身分後才載入。 */
const VERSIONS=[
 ['0.5.1','2026/12/26','信息選讀的《初信造就》第三十篇〈婚姻〉、第三十一篇〈擇配〉、第三十二篇〈夫婦〉轉成繁體，可以直接開啟閱讀；見證選集收錄「水深之處」六十一篇文字婚姻見證全文，並將九支 YouTube 夫婦專訪整理成文章，文末嵌入播放畫面，分成五類在站內閱讀。'],
 ['0.5.0','2026/12/26','兩種登入方式雙向綁定後，兩邊的帳號與聖徒資料會自動合併成一個帳號；站長可以查看每個人的完整使用紀錄，也能停權與恢復權限。'],
 ['0.4.2','2026/12/25','改善載入速度、操作便利性與資料保護。'],
 ['0.4.1','2026/12/25','見證選集分成四類，放上「水深之處」的婚姻見證：三十五篇文字見證的連結，和七支可以直接在這裏播放的夫婦專訪影片。'],
 ['0.4.0','2026/12/25','填表時每一欄旁邊，會照最新的設定標出這一欄開放給誰看；「配對方式與資料保護」也會列出只給信託父老看的欄位。'],
 ['0.3.1','2026/12/25','信息選讀放上「青年聖徒在婚姻與擇配上應有的認識」三篇，可以直接在網站裏閱讀。'],
 ['0.3.0','2026/12/25','可以上傳照片；照片、PDF、Word 可以自動辨識帶入欄位；新增英文介面；信息選讀放上《初信造就》婚姻、擇配、夫婦三篇的連結。'],
 ['0.2.3','2026/12/24','分享連結時的預覽縮圖換成新版，寫上網址，在 LINE 裏被裁成方形也看得到標題。'],
 ['0.2.2','2026/12/24','網址改成 greatmystery.pages.dev，比較好記。'],
 ['0.2.1','2026/12/24','新增「隱私說明」頁：收集哪些資料、放在哪裏、誰看得到、怎麼刪除，都寫在這裏。'],
 ['0.2.0','2026/12/24','可以用 LINE 或 Google 登入，填寫的資料會安全地存起來；可以安裝到手機主畫面；換上晨光風格的新畫面。'],
 ['0.1.0','2026/12/24','設計預覽。']];
const LIVE_HOST=/(^|\.)(pages\.dev|github\.io|loc\.cc)$/.test(location.hostname);   // 正式網址
const DEMO=!CFG.api&&!LIVE_HOST;   // 正式網址上不啟用示範模式
const STATUS={open:'開放推薦中',talk:'交通中',pause:'暫停'};
const VIS_S={t:'不公開',age:'其他父老只看年次',pub:'會顯示給被推薦者',photo:'由我決定'};
const S={user:null,session:'',view:'login',step:0,sel:null,from:null,doc:null,open:null,showMiss:false,auto:{},imp:'',
 flt:{g:'',a:'',q:''},my:null,recs:null,pub:{},edit:null,editMode:'',dirty:false,eSaints:null,eSet:null,
 saints:[],elders:[],accounts:[],logs:[],set:null,sheetUrl:'',aflt:{q:'',f:'all'},lflt:'',rd:{size:18,font:'ming',bg:'paper'}};
S.photos={};S.photoWait={};S.impState='';
const VIEWS={};
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const pill=(c,t)=>`<span class="pill ${c}">${esc(t)}</span>`;
const tags=a=>a.filter(Boolean).map(t=>`<span class="tag">${esc(t)}</span>`).join('');
const IC={
 shield:'<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9.2 12.2l2 2 3.8-4"/>',
 home:'<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
 user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-5.5 7-5.5s6 1.5 7 5.5"/>',
 users:'<circle cx="9" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3.5 19c.8-3.4 3-4.8 5.5-4.8s4.7 1.4 5.5 4.8"/><path d="M15 14.4c2.4-.2 4.6 1 5.4 4.2"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
 leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/>',
 book:'<path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v13c-3-1-5-1-8 1-3-2-5-2-8-1z"/><path d="M12 6v13"/>',
 pen:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const ic=(n,c)=>`<span class="ico ${c||''}">${svg(n)}</span>`;
// 主視覺：晨光裏亮著燈的小屋
function scene(h){h=h||190;return `<svg viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="晨光裏亮著燈的小屋">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7E8E8"/><stop offset=".58" stop-color="#FBE3CC"/><stop offset="1" stop-color="#FFF1DC"/></linearGradient>
<radialGradient id="sn" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF7DA"/><stop offset=".4" stop-color="#FFE19A" stop-opacity=".85"/><stop offset="1" stop-color="#FFE19A" stop-opacity="0"/></radialGradient></defs>
<rect width="390" height="${h}" fill="url(#sk)"/>
<g transform="translate(0 ${h-190})"><circle cx="290" cy="126" r="96" fill="url(#sn)"/><circle cx="290" cy="126" r="29" fill="#FFE9A8"/>
<path d="M318 60q5-6 10 0q5-6 10 0M344 46q4-5 8 0q4-5 8 0" fill="none" stroke="#93A3A6" stroke-width="1.8" stroke-linecap="round"/>
<path d="M0 148c60-24 122-28 192-10s130 8 198-18v70H0z" fill="#D3E3C6"/>
<path d="M0 166c72-20 150-14 222 0s118 4 168-8v32H0z" fill="#B7D0A8"/>
<g transform="translate(66 96)"><path d="M2 30L34 5l32 25v38H2z" fill="#FFF8EC"/><path d="M-5 32L34 1l39 31" fill="none" stroke="#C98B6B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="27" y="42" width="14" height="26" rx="7" fill="#C98B6B"/><rect x="9" y="37" width="11" height="12" rx="2.5" fill="#FFD36E"/><rect x="48" y="37" width="11" height="12" rx="2.5" fill="#FFD36E"/></g>
<g transform="translate(318 186) rotate(-24)" fill="#7C9A69"><path d="M0 0c26-4 52-18 72-42" stroke="#6C875A" stroke-width="2" fill="none"/><ellipse cx="14" cy="-9" rx="9" ry="3.6" transform="rotate(-38 14 -9)"/><ellipse cx="22" cy="3" rx="9" ry="3.6" transform="rotate(14 22 3)"/><ellipse cx="34" cy="-18" rx="9" ry="3.6" transform="rotate(-46 34 -18)"/><ellipse cx="44" cy="-7" rx="9" ry="3.6" transform="rotate(8 44 -7)"/><ellipse cx="54" cy="-30" rx="9" ry="3.6" transform="rotate(-52 54 -30)"/><ellipse cx="64" cy="-22" rx="8" ry="3.4" transform="rotate(-4 64 -22)"/></g></g></svg>`}

// ───────── 與後端溝通 ─────────
let demoDb=null,busyN=0,tt;
// 個資只保留於此頁記憶體；登出或寫入時立即失效。
let readCache=Object.create(null),cacheEpoch=0;
function clearReadCache(){readCache=Object.create(null);cacheEpoch++}
async function cachedRead(action,apply){
 const cached=readCache[action],session=S.session,epoch=cacheEpoch;
 const update=api(action).then(j=>{if(S.session===session&&cacheEpoch===epoch){readCache[action]=clone(j);if(cached&&!S.dirty&&!S.edit){apply(j);render()}}return j});
 if(cached){update.catch(e=>toast(e.message));return clone(cached)}
 return update;
}
const demoEnv={verifyGoogle:t=>JSON.parse(t),verifyLine:t=>JSON.parse(t),now:()=>Date.now(),uuid:()=>Math.random().toString(36).slice(2)+Date.now().toString(36),
 sha256:s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 'h'+h},stamp:()=>stamp(new Date()),sheetUrl:''};
function stamp(d){const p=n=>('0'+n).slice(-2);return d.getFullYear()+'/'+p(d.getMonth()+1)+'/'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}
function busy(on){busyN=Math.max(0,busyN+(on?1:-1));$('#busy').hidden=!busyN}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3600)}
async function api(action,data,quiet){
 if(!quiet)busy(true);
 try{
  const body=Object.assign({},data||{},{action:action,session:S.session||''});let j;
  if(!['myProfile','elderData','adminAll','me','publicInfo','myRecs','photos','trackEvent','adminAccounts','adminLogs','adminUserLogs'].includes(action))clearReadCache();
  if(DEMO){await new Promise(r=>setTimeout(r,90));j=clone(handle(demoDb,demoEnv,clone(body)))}
  else{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);try{const r=await fetch(CFG.api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),signal:controller.signal});if(!r.ok)throw new Error('HTTP '+r.status);j=await r.json()}finally{clearTimeout(timer)}}
  if(!j.ok){if(j.error==='SESSION_EXPIRED'&&S.user){signOut(true)}if(j.error==='ACCOUNT_REVOKED'){const had=S.user;if(had)signOut(true);S.session='';store.set('mf_session',null);toast(j.message||'這個帳號已被停權，無法使用，請聯絡站長')}const e=new Error(j.message||'發生錯誤，請再試一次');e.code=j.error||'ERROR';throw e}
  return j;
 }catch(e){if(!e.code)e.message=e.name==='AbortError'?'連線逾時，請檢查網路後再試一次':'連線失敗，請檢查網路後再試一次';throw e}
 finally{if(!quiet)busy(false)}
}
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
// ---- 英文介面：資料仍以中文儲存，只把畫面上的字換成英文（對照表在 i18n.js，選英文時才下載）----
S.lang=store.get('mf_lang')||(/^en/i.test(navigator.language||'')?'en':'zh');
function setLang(l){
 S.lang=l;store.set('mf_lang',l);document.documentElement.lang=l==='en'?'en':'zh-Hant';
 const b=$('#langBtn');if(b){b.textContent=l==='en'?'中文':'EN';b.setAttribute('aria-label',l==='en'?'切換成中文':'Switch to English')}
 if(l==='en')(window.I18N?Promise.resolve():loadScript('i18n.js?v='+VERSIONS[0][0])).then(()=>{if(S.lang==='en')I18N.start()}).catch(()=>toast('英文介面載入失敗，請再試一次。'));
 else if(window.I18N)I18N.stop();
}

// ───────── 登入 ─────────
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=res;s.onerror=()=>rej(new Error('載入失敗'));document.head.appendChild(s)})}
let liffReady=null,gsiReady=null;
function initLiff(){if(DEMO||!CFG.liffId)return Promise.resolve(false);if(!liffReady)liffReady=loadScript('https://static.line-scdn.net/liff/edge/2/sdk.js').then(()=>liff.init({liffId:CFG.liffId})).then(()=>true).catch(e=>{console.warn('LIFF',e);return false});return liffReady}
async function lineLogin(){
 const ok=await initLiff();if(!ok){toast('LINE 登入暫時無法使用，請改用 Google 或稍後再試。');return}
 if(!liff.isLoggedIn()){store.set('mf_line','1');liff.login({redirectUri:location.origin+location.pathname});return}
 await finishLine();
}
async function finishLine(){store.set('mf_line',null);const t=liff.getIDToken();if(!t){toast('沒有拿到 LINE 的登入資料，請再試一次。');return}await doLogin('line',t)}
function initGsi(){if(DEMO||!CFG.googleClientId)return Promise.resolve(false);if(!gsiReady)gsiReady=loadScript('https://accounts.google.com/gsi/client').then(()=>{google.accounts.id.initialize({client_id:CFG.googleClientId,callback:r=>doLogin('google',r.credential),auto_select:false});return true}).catch(()=>false);return gsiReady}
function mountGoogle(){const el=$('#gbtn');if(!el)return;initGsi().then(ok=>{const b=$('#gbtn');if(!b)return;if(ok)google.accounts.id.renderButton(b,{theme:'outline',size:'large',shape:'pill',text:'signin_with',locale:'zh-TW',width:Math.min(320,b.offsetWidth||300)});else b.innerHTML='<span class="small">Google 登入準備中</span>'})}
async function doLogin(provider,token){
 const binding=!!S.user;
 try{const j=await api('login',{provider:provider,token:token});S.session=j.session;S.user=j.user;if(!DEMO)store.set('mf_session',j.session);$('#modal').hidden=true;
  toast(j.merged?'已綁定並自動合併兩邊帳號與聖徒資料，現在統一為單一帳號。':binding?'已綁定，之後兩種方式都能登入。':'登入成功，'+(j.user.name||'')+'平安！');
  if(j.merged){clearReadCache();S.my=null;S.recs=null;S.eSaints=null;await enter()}else if(binding)renderWho();else await enter()}
 catch(e){toast(e.message);if(provider==='line'&&window.liff){try{liff.logout()}catch(_){}}}
}
function signOut(silent){
 const had=S.session;clearReadCache();S.session='';S.user=null;S.my=null;S.recs=null;S.eSaints=null;S.saints=[];S.accounts=[];S.logs=[];S.edit=null;S.photos={};S.photoWait={};store.set('mf_session',null);
 if(had&&!silent)api('logout',{session:had}).catch(()=>{});
 try{if(window.liff&&liff.isLoggedIn())liff.logout()}catch(e){}
 try{if(window.google)google.accounts.id.disableAutoSelect()}catch(e){}
 go('login');if(silent)toast('登入已過期，請重新登入。');
}
const isAdmin=()=>!!S.user&&S.user.role==='admin';
const isStaff=()=>!!S.user&&(S.user.role==='admin'||S.user.role==='manager');   // 站長、管理者：會載入管理用的程式
const isElder=()=>!!S.user&&(S.user.role==='elder'||isStaff());
// 這一欄其他父老看不看得到：預設照欄位表，管理者可以在「公開設定」調整
function visOf(f){if(f.vis==='pub'||f.vis==='photo')return f.vis;const m=(S.set&&S.set.vis)||(S.eSet&&S.eSet.vis)||(S.pub&&S.pub.vis);return m&&(f.k in m)?m[f.k]:(f.vis||'')}
async function enter(want){
 const r=S.user.role;
 if(r==='admin'||r==='manager'){if(!window.ADMIN_LOADED)await loadScript('admin.js?v='+VERSIONS[0][0]);await loadAdmin();go(want&&allowed(want)?want:(r==='admin'?'admin':'saints'))}
 else if(r==='elder'){await loadElder();go(want&&allowed(want)?want:'elder')}
 else{await loadMine();go(want&&allowed(want)?want:'home')}
}
function applyMine(j){S.my=j.saint;S.pub=j.settings||{};S.user=j.user;S.recs=null}
async function loadMine(){applyMine(await cachedRead('myProfile',applyMine))}
function applyElder(j){S.eSaints=j.saints;S.eSet=j.settings;S.user=j.user}
async function loadElder(){applyElder(await cachedRead('elderData',applyElder))}
function nav(){
 if(!S.user)return [['login','登入'],['vision','信息選讀'],['testimony','見證選集']];
 if(isStaff()&&window.ADMIN_NAV)return (isAdmin()?ADMIN_NAV:MANAGER_NAV).concat([['elder','父老入口'],['mine','我服事的聖徒'],['vision','信息選讀'],['testimony','見證選集']]);
 if(S.user.role==='elder')return [['elder','資料庫'],['mine','我服事的聖徒'],['vision','信息選讀'],['testimony','見證選集']];
 return [['home','首頁'],['form','我的資料'],['match','為我推薦'],['vision','信息選讀'],['testimony','見證選集']];
}
const allowed=v=>v==='rules'||nav().some(n=>n[0]===v)||(isStaff()&&['saint','fields','form'].indexOf(v)>=0);

// ───────── 共用畫面元件 ─────────
const eLabel=p=>p.eName?esc(p.eName)+esc(p.eTitle||''):'（還沒填服事者）';
function contact(p){
 const ln=p.eLine?`<a class="btn sm line" href="https://line.me/ti/p/~${encodeURIComponent(p.eLine)}" rel="noopener">LINE</a>`:'';
 const ph=p.ePhone?`<span class="tel">${esc(p.ePhone)}</span><a class="btn sm ghost" href="tel:${esc(String(p.ePhone).replace(/[^\d+]/g,''))}">撥電話</a>`:'<span class="small">電話還沒登錄</span>';
 return `<div class="row">${ph}${ln}</div>`;
}
function facts(p){const a=age(p),y=String(p.birth||'').slice(0,4);return [a!=null?a+' 歲':'',y?y+' 年次':'',p.edu,p.job,p.height?p.height+' 公分':'',p.district?p.district+' 大區':'']}
function verse(){const v=S.pub||{};return v.verseText?`<blockquote class="verse">${esc(v.verseText)}<cite>${esc(v.verseRef||'')}</cite></blockquote>`:''}
const safeCard=()=>`<section class="card calm"><h2>${ic('shield','g')}您的資料受到保護</h2><div class="safe">
 <div>${ic('user','g')}<span>姓名、電話和健康資料不公開，只有您信託的父老與負責婚姻服事的弟兄看得到。</span></div>
 <div>${ic('users','g')}<span>被推薦的一方，只會看到您父老的姓名與電話，看不到您的任何資料。</span></div>
 <div>${ic('pen','g')}<span>資料隨時可以修改、暫停，或整筆刪除。</span></div></div></section>`;
function openModal(title,body,foot){$('#mT').textContent=title;$('#mB').innerHTML=body;$('#mF').innerHTML=(foot||'')+'<button class="btn ghost" type="button" data-act="close">關閉</button>';$('#modal').hidden=false}
function ask(title,body,act,label,extra){openModal(title,`<p>${body}</p>`,`<button class="btn danger" type="button" data-act="${act}" ${extra||''}>${label}</button>`)}

// ───────── 登入頁 ─────────
VIEWS.login=()=>`<section class="hero arch">${scene(250)}</section>
 <section style="text-align:center;display:grid;gap:6px"><h1>在主裏成家</h1><p class="lead">把心願交託給主，也交託給您信任的父老。</p></section>${verse()}
 <section class="card glow" style="justify-items:center;text-align:center"><h2>登入後開始</h2>
  ${DEMO?`<p class="small">這是示範模式，請從上方選一個身分進入。</p>`:`<div style="display:grid;gap:10px;width:min(100%,320px)"><button class="btn line" data-act="line">用 LINE 登入</button><div id="gbtn" style="min-height:44px;display:grid;justify-items:center"></div></div>
  <p class="small">第一次登入就會建立帳號。同一個人可以把 LINE 和 Google 綁在一起。</p>`}</section>
 ${safeCard()}
 <section class="row" style="justify-content:center"><button class="btn gold" data-act="install">安裝到手機主畫面</button></section>`;

// ───────── 適婚聖徒 ─────────
function blank(){return {church:'台中市召會',life:[],meetings:[],serving:[],train:[],asp:[],skills:[],hobbies:[],health:[],must:[],plus:[],no:[],status:'open'}}
VIEWS.home=()=>{
 const p=S.my,name=p&&p.name?p.name+esc(p.gender||''):(S.user.name||'');
 const hero=`<section class="hero">${scene(190)}<div class="txt"><h1>${esc(name)}，平安</h1><p>願主親自帶領您的每一步。</p></div></section>`;
 if(!p)return hero+`<section class="card glow"><h2>${ic('pen')}先把資料填好</h2><ol class="plain"><li>分九步填寫，可以隨時存起來、下次再填。</li><li>您信託的父老確認後，資料才會交給服事的父老們。</li><li>在禱告和交通裏，等候主的帶領。</li></ol>
   <div class="row"><button class="btn" data-go="form">開始填寫</button><span class="small">已經有打好的資料？第一步可以直接貼上帶入。</span></div></section>${verse()}${safeCard()}`;
 const st=reqStat(p);let next;
 if(st.miss.length)next=`<h2>${ic('pen')}還有 ${st.miss.length} 個必填欄位</h2><p>${st.miss.slice(0,4).map(m=>esc(m[1].replace(/（.*?）/g,''))).join('、')}${st.miss.length>4?'……':''}</p><div><button class="btn" data-go="form" data-step="${st.miss[0][0]}">繼續填寫</button></div>`;
 else if(!p.verified)next=`<h2>${ic('clock')}等候父老確認</h2><p>${eLabel(p)}確認您是他服事的聖徒後，資料就會交到服事的父老們手中。可以先告訴他一聲。</p>`;
 else if(p.status!=='open')next=`<h2>${ic('leaf','g')}目前${STATUS[p.status]}</h2><p>狀態改回「開放推薦中」，就會重新列入推薦。</p>`;
 else next=`<h2>${ic('sun')}資料已經就緒</h2><p>父老們正在為您禱告、留意合適的對象。</p><div><button class="btn" data-go="match">看為我推薦</button></div>`;
 return hero+`<section class="pills">${pill(st.pct===100?'ok':'warn','必填完成 '+st.pct+'%')}${pill(p.verified?'ok':'warn',p.verified?'父老已確認':'等候父老確認')}${pill(p.status==='open'?'ok':'talk',STATUS[p.status])}</section>
 <section class="card glow">${next}</section>
 <section class="card"><h2>${ic('leaf','g')}我的狀態</h2><div class="seg" role="group" aria-label="我的狀態">${Object.keys(STATUS).map(k=>`<button type="button" data-status="${k}" aria-pressed="${p.status===k}">${STATUS[k]}</button>`).join('')}</div><p class="small">開始交通後請改成「交通中」，就不會再被推薦給別人。</p></section>
 <section class="card"><h2>${ic('users','b')}我信託的服事父老</h2><p class="whon">${eLabel(p)}</p>${contact(p)}<p class="small">被推薦給別人時，對方只會看到這位父老的姓名與電話。</p><div><button class="btn sm ghost" data-go="form" data-step="${STEPS.length-1}">更換父老</button></div></section>
 ${verse()}${safeCard()}
 <section class="row"><button class="btn gold" data-act="install">安裝到手機主畫面</button><a href="#rules">配對方式與資料保護</a></section>`;
};
const editSteps=()=>S.editMode==='admin'&&window.ADMIN_STEP?[window.ADMIN_STEP].concat(STEPS):STEPS;
function fieldOf(k){const st=editSteps();for(const s of st)for(const f of s.f)if(f.k===k)return f}
function field(f,p){
 if(!fieldShown(f,p))return '';
 const v=p[f.k],id='f_'+f.k,miss=S.showMiss&&f.req&&!fieldFilled(p,f),grp=['one','many','photos'].includes(f.ty);
 const tg=`${f.req?'<b class="req">＊</b>':''}${S.auto[f.k]?'<em class="auto">自動帶入</em>':''}${visOf(f)?`<em class="vis">${VIS_S[visOf(f)]}</em>`:''}`;
 if(f.ty==='check')return `<div class="fld ${miss?'miss':''}"><label class="chk lab"><input type="checkbox" id="${id}" data-k="${f.k}" ${v?'checked':''}><span>${f.l}${tg}</span></label>${miss?'<p class="err">請勾選這一項</p>':''}</div>`;
 let c;
 if(f.ty==='one'||f.ty==='many')c=`<div class="chips" role="group" aria-label="${esc(f.l)}">${f.o.map(o=>`<button type="button" class="chip" data-k="${f.k}" data-v="${esc(o)}" aria-pressed="${f.ty==='one'?v===o:has(v,o)}">${esc(o)}</button>`).join('')}</div>`;
 else if(f.ty==='sel')c=`<select id="${id}" data-k="${f.k}"><option value="">請選擇</option>${f.o.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}${v&&f.o.indexOf(v)<0?`<option selected>${esc(v)}</option>`:''}</select>`;
 else if(f.ty==='area')c=`<textarea id="${id}" data-k="${f.k}" rows="4" placeholder="${esc(f.ph||'')}">${esc(v||'')}</textarea>`;
 else if(f.ty==='photos')c=S.editMode==='my'?photoEditor():`<p class="small">照片請回到這位聖徒的資料頁查看。</p>`;
 else c=`<input id="${id}" data-k="${f.k}" type="${f.ty==='num'?'number':f.ty==='date'&&v&&!/^\d{4}-\d{2}-\d{2}$/.test(v)?'text':f.ty}" ${f.ty==='num'?'inputmode="decimal"':''} value="${esc(v==null?'':v)}" placeholder="${esc(f.ph||'')}">`;
 return `<div class="fld ${miss?'miss':''}">${grp?`<span class="lab">${f.l}${tg}</span>`:`<label class="lab" for="${id}">${f.l}${tg}</label>`}${c}${f.h?`<p class="hint">${f.h}</p>`:''}${miss?'<p class="err">這一欄是必填</p>':''}</div>`;
}
// ---- 照片：選好就縮小、存到後端；只給有權限的人看 ----
const PHOTO_N=3,PHOTO_OPEN_ALL='開放給所有父老';
function photoTiles(sid,ids,mode){
 const c=S.photos[sid];
 return ids.map((pid,i)=>{const d=c&&c.find(x=>x.pid===pid);
  return `<figure class="ph">${d?`<button type="button" class="phv" data-act="viewphoto" data-sid="${esc(sid)}" data-pid="${esc(pid)}" aria-label="放大第 ${i+1} 張照片"><img src="${esc(d.data)}" alt="第 ${i+1} 張照片"></button>`:'<span class="phw" role="img" aria-label="照片載入中"></span>'}${mode?`<button type="button" class="phx" data-act="${mode==='my'?'askdelphoto':'askadmindelphoto'}" data-sid="${esc(sid)}" data-pid="${esc(pid)}">刪除</button>`:''}</figure>`}).join('');
}
function photoEditor(){
 const sid=S.my?S.my.id:'',ids=(S.my&&S.my.photos)||[];
 return `<div class="photos" ${sid&&ids.length?`data-photos="${esc(sid)}"`:''}>${photoTiles(sid,ids,'my')}${ids.length<PHOTO_N?`<label class="phadd" for="photoFile"><b>＋</b><span>加一張照片</span></label><input type="file" id="photoFile" accept="image/*" hidden>`:''}</div>
 <p class="hint">已放 ${ids.length} 張，最多 ${PHOTO_N} 張。照片選好就會存起來，不用再按儲存。</p>
 <p class="hint">照片只有您信託的父老和負責婚姻服事的弟兄看得到；下面選「${PHOTO_OPEN_ALL}」，名單上的其他父老才看得到。被推薦的一方看不到照片。</p>`;
}
function photoCard(p,adminMode,full){
 if(!p.photos||!p.photos.length)return '';
 return `<section class="card"><h2>${ic('user','b')}照片</h2><div class="photos" data-photos="${esc(p.id)}">${photoTiles(p.id,p.photos,adminMode?'admin':'')}</div><p class="small">${full?(p.photoShare===PHOTO_OPEN_ALL?'本人已開放給名單上的父老。':'本人沒有開放給其他父老。')+'請不要轉傳。':'本人同意開放給服事的父老，請不要轉傳。'}</p></section>`;
}
function hydratePhotos(){   // 畫面上有還沒載入的照片，就向後端要一次
 document.querySelectorAll('[data-photos]').forEach(el=>{const sid=el.dataset.photos;
  if(!sid||S.photos[sid]||S.photoWait[sid]||!S.user)return;S.photoWait[sid]=1;
  api('photos',{id:sid}).then(j=>{S.photos[sid]=j.photos||[]}).catch(()=>{S.photos[sid]=[]}).then(()=>{delete S.photoWait[sid];if(document.querySelector('[data-photos="'+sid+'"]'))render()})});
}
async function shrinkPhoto(file){
 let bmp;
 try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}
 catch(e){bmp=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('這個檔案讀不出來，請換一張照片。'));im.src=URL.createObjectURL(file)})}
 let side=1000,q=.82,out='';
 for(let i=0;i<7;i++){
  const k=Math.min(1,side/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bmp.width*k));c.height=Math.max(1,Math.round(bmp.height*k));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);
  if(out.length<=300000)break;if(q>.62)q-=.1;else side=Math.round(side*.8);
 }
 if(out.length>400000||out.indexOf('data:image/jpeg;base64,')!==0)throw new Error('這張照片處理不了，請換一張。');
 return out;
}
async function addPhoto(file){
 if(!/^image\//.test(file.type||'')&&!/\.(jpe?g|png|heic|heif|webp)$/i.test(file.name||''))throw new Error('請選照片檔。');
 const data=await shrinkPhoto(file),j=await api('addMyPhoto',{data:data});
 S.my=j.saint;if(S.edit&&S.editMode==='my'){S.edit.photos=j.saint.photos;if(!S.edit.id)S.edit.id=j.saint.id}
 S.photos[j.saint.id]=(S.photos[j.saint.id]||[]).concat([{pid:j.pid,data:data}]);render();toast('照片已存好。');
}
// ---- 照片、PDF、Word 自動辨識：都在這台裝置上處理，檔案不會上傳 ----
const LIB={tess:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',pdf:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',pdfw:'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',docx:'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js'};
const libP={};
const lib=k=>libP[k]||(libP[k]=loadScript(LIB[k]).catch(e=>{delete libP[k];throw new Error('辨識程式下載失敗，請檢查網路後再試一次。')}));
function impSay(m){S.impState=m;const el=$('#impState');if(el)el.textContent=m}
const tidyOcr=t=>String(t||'').replace(/([\u3400-\u9fff\u3000-\u303f\uff00-\uffef])[ \t]+(?=[\u3400-\u9fff\u3000-\u303f\uff00-\uffef])/g,'$1').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
async function ocrImages(list){
 await lib('tess');impSay('正在準備文字辨識（第一次要下載辨識資料，請稍候）…');
 const w=await Tesseract.createWorker(['chi_tra','eng'],1,{logger:m=>{if(m.status==='recognizing text')impSay('正在辨識文字… '+Math.round(m.progress*100)+'%');else if(/load|initializ/.test(m.status))impSay('正在準備文字辨識（第一次要下載辨識資料，請稍候）… '+Math.round((m.progress||0)*100)+'%')}});
 let out='';
 try{for(let i=0;i<list.length;i++){if(list.length>1)impSay('正在辨識第 '+(i+1)+' 頁，共 '+list.length+' 頁…');const r=await w.recognize(list[i]);out+=(out?'\n':'')+r.data.text}}
 finally{try{await w.terminate()}catch(e){}}
 return tidyOcr(out);
}
async function imageForOcr(file){
 let bmp;try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){throw new Error('這個檔案讀不出來，請換一個檔案。')}
 const k=Math.min(1,2200/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);return c;
}
async function pdfText(file){
 await lib('pdf');pdfjsLib.GlobalWorkerOptions.workerSrc=LIB.pdfw;
 const doc=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise,n=Math.min(doc.numPages,8);let txt='';
 for(let i=1;i<=n;i++){impSay('正在讀第 '+i+' 頁，共 '+n+' 頁…');const pg=await doc.getPage(i),tc=await pg.getTextContent();let y=null,line='';
  tc.items.forEach(it=>{const ty=it.transform?Math.round(it.transform[5]):y;if(y!==null&&Math.abs(ty-y)>3){txt+=line+'\n';line=''}y=ty;line+=it.str});txt+=line+'\n'}
 if(txt.replace(/\s/g,'').length>=30)return {text:txt,ocr:false};
 const pages=[];   // 掃描檔沒有文字，把前幾頁畫成圖再辨識
 for(let i=1;i<=Math.min(n,3);i++){const pg=await doc.getPage(i),vp=pg.getViewport({scale:2}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;pages.push(c)}
 return {text:await ocrImages(pages),ocr:true};
}
async function importFile(file){
 const name=(file.name||'').toLowerCase(),type=file.type||'';let text='',ocr=false;
 try{
  if(/\.txt$/.test(name)||type==='text/plain')text=await file.text();
  else if(/\.docx$/.test(name)){impSay('正在讀 Word 檔…');await lib('docx');text=(await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value}
  else if(/\.doc$/.test(name))throw new Error('舊版 Word（.doc）讀不了，請另存成 .docx 或 PDF 再選一次。');
  else if(/\.pdf$/.test(name)||type==='application/pdf'){impSay('正在讀 PDF…');const r=await pdfText(file);text=r.text;ocr=r.ocr}
  else if(/^image\//.test(type)||/\.(jpe?g|png|webp|heic|heif|bmp|gif)$/.test(name)){text=await ocrImages([await imageForOcr(file)]);ocr=true}
  else throw new Error('這種檔案讀不了，請選照片、PDF、Word（.docx）或文字檔。');
 }catch(e){impSay('');throw e}
 if(!text.trim()){impSay('');throw new Error('沒有讀到文字。照片請拍正、拍清楚一點再試。')}
 if(ocr){S.imp=text;impSay('已辨識出 '+text.replace(/\s/g,'').length+' 個字，放在上面的框裏。請看一下有沒有認錯，改好再按「辨識並帶入」。');render();const b=$('#impText');if(b)b.focus()}
 else{impSay('');applyImport(text)}
}
function startEdit(mode,rec){S.editMode=mode;S.edit=clone(rec||blank());if(mode==='admin'){S.edit._st=STATUS[S.edit.status||'open'];S.edit._vf=S.edit.verified===false?'未確認':'已確認'}S.dirty=false;S.auto={};S.showMiss=false;S.step=0}
VIEWS.form=()=>{
 if(!S.edit||(S.editMode!=='admin'&&S.editMode!=='my'))startEdit('my',S.my);
 const p=S.edit,steps=editSteps(),i=Math.min(S.step,steps.length-1),st=steps[i],rs=reqStat(p),adm=S.editMode==='admin';
 const stps=steps.map((s,j)=>{const m=s.f.filter(f=>f.req&&fieldShown(f,p)&&!fieldFilled(p,f)).length;return `<button type="button" class="stp" data-step="${j}" ${j===i?'aria-current="step"':''}><i class="${m?'':'done'}">${m?j+1:'✓'}</i>${s.t}</button>`}).join('');
 const imp=!adm&&i===0||adm&&i===1?`<section class="card"><h2>${ic('book')}已經有打好的資料？先帶入</h2><p class="small">把資料文字貼進來，或選一張照片、一個 PDF 或 Word 檔，系統先填好能辨識的欄位，其餘空格再補。</p>
  <label class="lab" for="impText">貼上資料文字</label><textarea id="impText" rows="4" placeholder="例：1.姓名：……　2.籍貫：……">${esc(S.imp)}</textarea>
  <div class="row"><button class="btn soft" data-act="parse">辨識並帶入</button><label class="btn ghost" for="impFile">選擇照片或檔案</label><input type="file" id="impFile" accept="image/*,.pdf,.docx,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden></div>
  <p id="impState" class="small impstate" role="status">${esc(S.impState)}</p>
  <p class="hint">可以選照片、PDF、Word（.docx）或文字檔。辨識在您這台手機或電腦上進行，檔案不會上傳。打字的資料辨識得比較準；手寫的表格容易認錯，帶入後請逐欄檢查。</p></section>`:'';
 return `<section>${adm?`<div><button class="btn sm ghost" data-act="canceledit">不儲存，回上一頁</button></div>`:''}<h1>${adm?(p.id?'編輯 '+esc(p.id):'新增聖徒資料')+'｜':''}${st.t}</h1>${st.d?`<p class="lead">${st.d}</p>`:''}
  <div class="bar" role="progressbar" aria-valuenow="${rs.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="必填完成度"><span style="width:${rs.pct}%"></span></div>
  <p class="small">第 ${i+1} 步，共 ${steps.length} 步。必填已完成 ${rs.d}／${rs.t}；有 <b class="req">＊</b> 的是必填。</p><div class="stps">${stps}</div></section>
 ${imp}<section class="card form" style="gap:0">${st.f.map(f=>field(f,p)).join('')}</section>
 <div class="savebar"><span class="small" id="saveState">${S.dirty?'有還沒儲存的修改':'已儲存'}</span><span class="row">${i?`<button class="btn sm ghost" data-step="${i-1}">上一步</button>`:''}<button class="btn sm" data-act="save">${adm?'儲存':i<steps.length-1?'儲存，下一步':'儲存並送出'}</button></span></div>`;
};
async function saveEdit(){
 const p=S.edit;
 if(S.editMode==='admin'){
  const d=clone(p);d.status=Object.keys(STATUS).find(k=>STATUS[k]===d._st)||'open';d.verified=d._vf!=='未確認';
  const j=await api('adminSaveSaint',{saint:d});const i=S.saints.findIndex(x=>x.id===j.saint.id);if(i>=0)S.saints[i]=j.saint;else S.saints.push(j.saint);
  S.edit=null;S.sel=j.saint.id;S.view='saint';render();toast('已儲存 '+j.saint.id);window.scrollTo(0,0);refreshLogs();return;
 }
 const last=S.step>=STEPS.length-1;
 if(S.dirty){const j=await api('saveMyProfile',{data:p});S.my=j.saint;S.edit=clone(j.saint);S.dirty=false;S.recs=null}
 if(!last){S.step++;S.showMiss=false;render();window.scrollTo(0,0);return}
 if(!S.my){toast('還沒有填寫任何資料。');return}
 const st=reqStat(S.my);
 if(st.miss.length){S.step=st.miss[0][0];S.showMiss=true;render();window.scrollTo(0,0);toast('已儲存。還有 '+st.miss.length+' 個必填欄位，已標成紅色。')}
 else{go('home');toast(S.my.verified?'已儲存。':'已送出，等候父老確認。')}
}
VIEWS.match=()=>{
 const p=S.my,r=S.recs,head=`<section><h1>可以去找哪位父老交通</h1><p class="lead">這裏只會出現對方父老的姓名與電話，不會出現對方的資料。</p></section>`;
 if(!r)return head+`<section class="card"><p class="small">讀取中……</p></section>`;
 const M={none:['先把資料填好','填完資料、父老確認後，才會列入推薦。','form','去填寫'],closed:['推薦功能準備中','資料正在累積，服事的父老們也在禱告中。開放之後，這裏會告訴您可以去找哪位父老交通。'],incomplete:['資料還沒填完','必填欄位都填完、父老確認後，才會列入推薦。','form','繼續填寫'],unverified:['等候父老確認','您信託的父老確認後，資料才會列入推薦。'],paused:['目前不在推薦名單內','回首頁把狀態改成「開放推薦中」，就會重新列入。','home','回首頁'],small:['資料累積中','可配對的人數滿 '+(r.need||'')+' 位後開始推薦，目前 '+(r.opp||0)+' 位。']}[r.state];
 if(M)return head+`<section class="card glow"><h2>${ic('clock')}${M[0]}</h2><p>${M[1]}</p>${M[2]?`<div><button class="btn" data-go="${M[2]}">${M[3]}</button></div>`:''}</section>${verse()}`;
 const R=['一','二','三','四','五'];
 const cards=r.list.map((m,i)=>`<article class="match"><div class="rank" aria-label="第 ${i+1} 位">${R[i]||i+1}</div><div class="body">
   <div class="row between"><span class="small">請與這位父老交通</span><span class="small">契合度 ${m.score}</span></div>
   <div class="meter" aria-hidden="true"><span style="width:${m.score}%"></span></div>
   <p class="whon">${eLabel(m)}${m.eHall?`<span class="small">　${esc(m.eHall)}</span>`:''}</p>${contact(m)}
   ${m.same?'<p class="small">這位也是您自己的父老。</p>':''}
   <p class="small">聯絡時告訴父老這個編號：<span class="code">${esc(m.code)}</span>，他就知道是哪一位聖徒。</p>
   <div><button class="btn sm ghost" data-act="skip" data-id="${esc(m.code)}">這次先不考慮</button></div></div></article>`).join('');
 return head+`<div class="note">建議先和您自己的父老 <b>${eLabel(p)}</b> 交通，再由兩位父老彼此聯絡。推薦是成對的，對方也會看到您父老的姓名與電話。</div>
 ${cards||'<section class="empty">目前沒有合適的推薦。過一段時間再回來看看，也可以和父老交通是否放寬條件。</section>'}`;
};

// ───────── 父老 ─────────
function pubText(p){return [p.id,p.gender,p.edu,p.job,p.jobTitle,p.district,p.city,p.pers,p.eName,p.name].concat(p.life,p.train,p.asp,p.skills,p.hobbies,[p.prefNote,p.aspNote,p.note]).join(' ')}
function eRows(list){
 return list.map(p=>`<li><div class="row"><span class="whon">${p._mine?esc(p.name||p.id)+esc(p.gender||''):eLabel(p)}</span>${p._mine?'':`<span>服事的${esc(p.gender||'')}</span>`}<span class="code">${esc(p.id)}</span>${p.status==='talk'?pill('talk','交通中'):''}${p._mine?pill('ok','我服事的'):''}</div>
  <div class="row">${tags(facts(p))}</div><div class="small">${esc((p.life||[]).join('、'))}　${esc((p.train||[]).join('、'))}</div>
  <div class="row">${p._mine?'':contact(p)}<button class="btn sm soft" data-open="${esc(p.id)}">看條件</button></div></li>`).join('')||'<li class="small">沒有符合的資料。</li>';
}
VIEWS.elder=()=>{
 if(!S.eSaints)return `<section class="card"><p class="small">讀取中……</p></section>`;
 if(S.sel)return vDetail(S.eSaints.find(x=>x.id===S.sel),false);
 const f=S.flt;let list=S.eSaints.filter(p=>p.verified);
 if(f.g)list=list.filter(p=>p.gender===f.g);
 if(f.a){const lo=+f.a.split('-')[0],hi=+f.a.split('-')[1];list=list.filter(p=>{const a=age(p);return a!=null&&a>=lo&&a<=hi})}
 if(f.q.trim())list=list.filter(p=>pubText(p).indexOf(f.q.trim())>=0);
 const opt=(v,t,c)=>`<option value="${v}" ${c===v?'selected':''}>${t}</option>`;
 return `<section><h1>適婚聖徒資料庫</h1><p class="lead">姓名先隱藏，改顯示服事他的父老。看了合適的，直接聯絡那位父老，告訴他編號。</p></section>
 <section class="filters"><select id="fg" data-flt="g" aria-label="弟兄或姊妹">${opt('','弟兄與姊妹',f.g)}${opt('弟兄','弟兄',f.g)}${opt('姊妹','姊妹',f.g)}</select>
  <select id="fa" data-flt="a" aria-label="年齡">${opt('','不限年齡',f.a)}${opt('0-25','25 歲以下',f.a)}${opt('26-30','26 至 30 歲',f.a)}${opt('31-35','31 至 35 歲',f.a)}${opt('36-99','36 歲以上',f.a)}</select>
  <input id="fq" type="search" data-flt="q" value="${esc(f.q)}" placeholder="搜尋條件，例：全時間訓練、研究所" aria-label="搜尋條件"></section>
 <p class="small">符合 ${list.length} 位（弟兄 ${list.filter(p=>p.gender==='弟兄').length}、姊妹 ${list.filter(p=>p.gender==='姊妹').length}）</p>
 <ul class="rows">${eRows(list)}</ul>`;
};
function val(p,f){const v=p[f.k];if(Array.isArray(v))return esc(v.join('、'));if(v===true)return '是';return esc(v==null?'':v)}
// full：看得到全部欄位
function vDetail(p,adminMode){
 if(!p)return `<section class="card"><p>找不到這筆資料。</p><div><button class="btn sm ghost" data-act="back">回上一頁</button></div></section>`;
 const full=adminMode||p._mine;
 const secs=STEPS.filter(st=>full||st.id!=='elder').map(st=>{
  const rows=st.f.filter(f=>f.ty!=='check'&&f.ty!=='photos'&&fieldShown(f,p)).map(f=>{
   let d;
   if(!full&&visOf(f)==='t')d='<span class="lock">不公開，請洽他的父老</span>';
   else if(!full&&visOf(f)==='age'){const a=age(p);d=(a!=null?a+' 歲（':'（')+esc(String(p.birth||'').slice(0,4))+' 年次）'}
   else d=val(p,f);
   if(!d||(!full&&f.k==='photoShare'))return '';
   return `<dt>${f.l.replace(/（.*?）/g,'')}</dt><dd>${d}</dd>`}).join('');
  return rows?`<section class="card"><h2>${st.t}</h2><dl class="kv">${rows}</dl></section>`:''}).join('');
 const title=full?esc(p.name||'（姓名未填）')+esc(p.gender||''):eLabel(p)+' 服事的'+esc(p.gender||'');
 return `<div><button class="btn sm ghost" data-act="back">回上一頁</button></div>
 <section><h1>${title}</h1><div class="row" style="margin-top:6px"><span class="code">${esc(p.id)}</span>${pill(p.status==='open'?'ok':'talk',STATUS[p.status]||'')}${p.verified?'':pill('warn','等候父老確認')}${tags(facts(p))}</div></section>
 ${adminMode&&window.adminDetailTop?adminDetailTop(p):''}
 <section class="card"><h2>${ic('users','b')}聯絡窗口</h2><p class="whon">${eLabel(p)}</p>${contact(p)}${full?'':'<p class="small">姓名、電話與健康資料不在這裏顯示。看了合適，請聯絡這位父老並告訴他編號。</p>'}</section>
 ${photoCard(p,adminMode,full)}${p.note?`<section class="card"><h2>${ic('pen')}服事者備註</h2><p style="white-space:pre-wrap">${esc(p.note)}</p></section>`:''}${secs}${adminMode&&window.adminDetailBottom?adminDetailBottom(p):''}`;
}
function breakdown(m){
 return `<div class="parts">${Object.keys(W_LABEL).map(k=>{const v=Math.round((m.x.p[k]+m.y.p[k])/2*100);return `<span>${W_LABEL[k]}</span><div class="meter"><span style="width:${v}%"></span></div><span>${v}</span>`}).join('')}</div>
 ${m.x.miss.length?`<p class="small">對方沒有的條件：${esc(m.x.miss.join('、'))}</p>`:''}${m.y.miss.length?`<p class="small">對方要求、這位聖徒沒有的：${esc(m.y.miss.join('、'))}</p>`:''}`;
}
function suggest(p,all,set){
 const ms=(pairAll(all,set.weights,set.minScore,set.cap)[p.id]||[]);
 return ms.length?ms.map(m=>`<div class="card calm"><div class="row between"><b>${m.b.name&&(m.b._mine||isStaff()&&S.view==='saint')?esc(m.b.name)+esc(m.b.gender||''):eLabel(m.b)+' 服事的'+esc(m.b.gender||'')}</b><span class="small">契合度 ${m.score}　<span class="code">${esc(m.b.id)}</span></span></div><div class="row">${tags(facts(m.b))}</div>${breakdown(m)}
   <div class="row">${contact(m.b)}<button class="btn sm ghost" data-open="${esc(m.b.id)}">看對方條件</button></div></div>`).join(''):'<p class="small">目前沒有契合度達標的對象（對方要在「開放推薦中」且已確認）。</p>';
}
VIEWS.mine=()=>{
 if(!S.eSaints)return `<section class="card"><p class="small">讀取中……</p></section>`;
 const mine=S.eSaints.filter(p=>p._mine);
 const cards=mine.map(p=>`<section class="card"><div class="row between"><span class="whon">${esc(p.name||p.id)}${esc(p.gender||'')}</span>${p.verified?pill(p.status==='open'?'ok':'talk',STATUS[p.status]):pill('warn','等您確認')}</div>
   <div class="row"><span class="code">${esc(p.id)}</span>${tags(facts(p))}</div>
   <div class="row">${p.verified?'':`<button class="btn sm" data-act="verify" data-id="${esc(p.id)}">確認是我服事的聖徒</button>`}<button class="btn sm ghost" data-open="${esc(p.id)}">看完整資料</button>${p.verified?`<button class="btn sm soft" data-act="toggle" data-id="${esc(p.id)}">${S.open===p.id?'收起建議':'看配對建議'}</button>`:''}</div>
   ${S.open===p.id?suggest(p,S.eSaints,S.eSet):''}</section>`).join('');
 return `<section><h1>我服事的聖徒</h1><p class="lead">填您為信託父老的聖徒。確認之後，他們的資料才會交到服事的父老們手中。</p></section>
 ${cards||`<section class="empty"><p>還沒有聖徒對應到您的名字。</p><p class="small">如果有聖徒已經填您為服事者卻沒有出現，請聯絡負責婚姻服事的弟兄。</p></section>`}`;
};

// ───────── 信息選讀／見證選集／說明 ─────────
// links：原本只放連結的篇目；已搬進本站的加上 id（資料檔 docs/<id>.json，用 tools/ezoe2doc.py 從原網頁轉成繁體），就可以在站內開啟閱讀
const DOCS={vision:{t:'婚姻異象信息選讀',d:'關於婚姻異象的職事信息，供適婚聖徒與父老一同追求。',kind:'綱目與信息',
 // files：放在本站、可以直接閱讀的篇目（資料檔在 docs/，用 tools/docx2doc.py 從 Word 檔轉出來）
 files:{t:'青年聖徒在婚姻與擇配上應有的認識',items:[
  {id:'yp-1',n:'（一）',d:'前言、讀經；壹、認識婚姻的意義與價值'},
  {id:'yp-2',n:'（二）',d:'貳、擇偶上該有的認識'},
  {id:'yp-3',n:'（三）',d:'參、擇配上之題醒；肆、具體實行的路；伍、交往中應有的認識'}]},
 src:'《初信造就》',by:'倪柝聲',links:[
 {id:'cx-30',n:'第三十篇',t:'婚姻',d:'從聖經看婚姻的由來與意義，也談到守童身、與信徒結婚、離婚與再婚等實際的問題。',u:'https://ezoe.work/books/2/2026-30.html'},
 {id:'cx-31',n:'第三十一篇',t:'擇配',d:'青年聖徒選擇配偶時該留意的幾方面：身體、家庭、年齡、性情、品格，以及是否同心奉獻給主。',u:'https://ezoe.work/books/2/2026-31.html'},
 {id:'cx-32',n:'第三十二篇',t:'夫婦',d:'夫妻在主面前學習作丈夫、作妻子：彼此體恤、欣賞、赦免，不自私，讓神在家中居首位。',u:'https://ezoe.work/books/2/2026-32.html'}]},testimony:{t:'婚姻見證選集',d:'弟兄姊妹在主裏成家的見證，收錄「水深之處」文字與影音見證，可直接於本站閱讀。',kind:'見證',
 src:'水深之處',srcUrl:'https://www.luke54.org/',art:'https://www.luke54.org/articles/',
 groups:[
  {id:'wait',t:'等候與禱告',d:'還沒遇見那一位的時候，怎樣把婚姻交給主。',items:[
   [37678,'等候到看見'],[37244,'如何在神面前求婚姻'],[37532,'不釣金龜婿，是求神的國神的義'],
   [36569,'高富帥我都不挑，你幫我挑'],[39340,'集滿了五分之四的條件後，就決定是你了！'],[38315,'從「不結婚比較好」到「愛在我心懷」'],
   [35533,'雖然我們甚麼都沒有，但我們甚麼都不缺'],[37531,'萬事都互相效力'],[41147,'教戰守則通通沒有用，只有靠主的話才有用'],
   [37622,'未婚姊妹在婚姻上如何讓神的旨意顯明'],[37095,'我在等待一個準備好進入婚姻的人'],[37094,'不是等太久，是在對的時間給你對的人'],
   [37481,'我們尋求婚姻過程中的三點蒙恩（結婚十週年見證）'],[36553,'31歲前完成了終身大事：我的婚姻及家人得救見證']]},
  {id:'meet',t:'相遇與交往',d:'主怎樣豫備那一位，又怎樣帶領兩個人走到一起。',items:[
   [39339,'原來我的鋼琴是為了妳學的'],[38647,'比我所求的更美：主為我豫備了新婦'],[38648,'因為主耶穌，使大不相同的我們在祂裡面結為婚配'],
   [37967,'她可能有一點點喜歡我'],[37521,'那個很有做麵包才華的好弟兄'],[37399,'那個不死心的同事成為我親愛的弟兄'],
   [37398,'我想追求她，神卻同時給了我基督與她！'],[36734,'那個彈吉他而且愛我到底的弟兄'],[36731,'那個讓我心動的司琴姊妹'],
   [36564,'她不會鋼琴，但她是主為我量身訂做的妻子'],[35653,'你願意成為我的終生活力伴嗎？'],[37630,'我們是這樣的彼此相遇：一對夫婦的婚姻見證'],
   [40721,'就把她娶回家吧：一個令人感動的婚姻見證'],[37476,'木訥與偏執的完美結合'],[35299,'原來還是他：一段失去又得回的婚姻見證'],
   [44153,'眼睛未曾看見的豫備：在婚姻中學習向主敞開'],[37756,'吃醋沒有用，不如讓她來信主'],[36612,'我竟也可以擁有幸福人生！'],
   [35643,'主耶穌的 Mission Impossible－I’m possible 妻子篇'],[35624,'主耶穌的 Mission Impossible－I’m possible 丈夫篇'],[38161,'在祂，沒有難成的事'],
   [38154,'茫茫網海中我們互許終身'],[37723,'婚姻這件事，我終於明白了－我們的結婚見證'],[37696,'嫁給他，不怕沒飯吃！'],
   [37694,'沒自信的小夥子今天結婚了'],[37516,'讓我牽妳的手保護妳'],[37510,'誰說不配？主使我們彼此相配'],
   [34118,'我們的結婚見證'],[37284,'神主宰的婚姻'],[35281,'一路上有你們陪伴：我的結婚見證'],
   [35188,'浪子今天要成家：一篇回顧和感激的見證']]},
  {id:'home',t:'成家以後',d:'結婚之後，在婚姻生活裏的學習與蒙恩。',items:[
   [37939,'每天，擁抱對方一分鐘'],[37856,'基督徒結婚後可以做甚麼？'],[37902,'我們，在陽明山上成家了！'],
   [36770,'從兩個人到一個人的生活'],[43457,'一對夫婦八年的婚姻見證：常新連於永恆'],[40696,'神為我所寫的最佳劇本：一個日本青年的婚姻見證'],
   [36566,'他若不愛主，就不會愛我'],[36526,'嫁來台灣以後的事：一位新住民姊妹的蒙恩見證'],[36095,'放下佛經，改看聖經：一對夫妻的蒙恩見證'],
   [34807,'真實的愛情：一個丈夫對早逝妻子的見證'],[29635,'沒有妳，我不知從何而愛：『彼此相愛』的見證'],[37558,'當了十幾年福音朋友的丈夫']]},
  {id:'heal',t:'婚姻修復與更新',d:'走過衝突、裂痕或低谷，在主裏重新得著挽回與更新。',items:[
   [37526,'從四分五裂到重新像個家'],[36598,'哦，那不肯放我之愛！從外遇的混亂中得拯救的見證'],[32963,'從異國之戀到婚姻的冰點'],
   [32465,'出死入生享平安：夫妻生命改變的見證']]}],
 videos:{id:'video',t:'影音見證',d:'「水深之處」頻道的夫婦專訪：已整理為去口語化文章並於文末嵌入播放畫面，也可直接點縮圖播放。',items:[
  {v:'-BsGTDaDR_Q',n:'幸福到底誰能給？',s:'《你可以過得更好》EP19　專訪黨約翰夫婦',len:'17:32',doc:1},
  {v:'-R-k913tCkY',n:'婚姻真是愛情的墳墓嗎？',s:'《你可以過得更好》EP26　專訪李明光夫婦',len:'18:35',doc:1},
  {v:'KHTSCwJwx4k',n:'婚姻出現第三者還有救嗎',s:'《你可以過得更好》EP13　專訪趙賢弟兄夫婦',len:'15:41',doc:1},
  {v:'_Apz7kty8YQ',n:'江湖大哥背後的女人（上）',s:'《你可以過得更好》EP14　專訪蔡承恩弟兄夫婦',len:'17:22',doc:1},
  {v:'wNJLGHAeEYo',n:'高 IQ 夫妻婚姻也會出問題？',s:'【二胡談心 S2】EP7',len:'22:04',doc:1},
  {v:'5WZ_aWm8Twk',n:'沈迷於酒精和牌桌的夫妻，該怎麼度過餘生？',s:'《你可以過得更好》EP33　專訪劉有龍弟兄夫婦',len:'20:09',doc:1},
  {v:'iiXZp5urU0Y',n:'聖經和詩歌是我追求妻子的法寶',s:'《你可以過得更好》EP34　專訪楊明湖弟兄夫婦（上）',len:'24:48',doc:1},
  {v:'azAZvOSND0o',n:'當宗教信仰成了我們結婚的難題',s:'《你可以過得更好》EP35　專訪楊明湖弟兄夫婦（下）',len:'25:47',doc:1},
  {v:'CeJtYuya9WI',n:'從怨偶變佳偶的商人夫妻',s:'《你可以過得更好》EP76　專訪王志強弟兄夫婦',len:'45:23',doc:1},
  {v:'FTYobv1hkgc',n:'來自破碎家庭下的婚姻',s:'《你可以過得更好》EP9　專訪張明里弟兄夫婦',len:'22:36'},
  {v:'Uvqx5eYqVMo',n:'失婚婦女的意外人生',s:'《你可以過得更好》EP3　專訪徐菲比女士',len:'19:42'}]}}};
function vDocs(cat){
 const D=DOCS[cat];if(S.doc===cat)return vDoc(cat);if(S.doc)return vRead(cat,S.doc);
 if(D.groups)return vTestimony(cat,D);
 return `<section><h1>${D.t}</h1><p class="lead">${D.d}</p></section>
 ${isAdmin()?`<section class="card"><h2>${ic('book')}上傳內容</h2><p class="small">上傳功能下一版接上：支援 PDF、Word、TXT、網址，比照信息文字閱讀網頁的規則自動排版。</p></section>`:''}
 ${D.files?`<section class="card"><h2>${ic('book')}${D.files.t}</h2><ul class="rows">${D.files.items.map(f=>`<li class="lk"><b>${f.n}</b><p class="small">${f.d}</p><div><button class="btn sm" data-doc="${f.id}">開啟閱讀</button></div></li>`).join('')}</ul></section>`:''}
 ${D.links?`<section class="card"><h2>${ic('book')}${D.src}</h2><p class="small">${D.by}</p><ul class="rows">${D.links.map(l=>`<li class="lk"><b>${l.n}　${l.t}</b><p class="small">${l.d}</p><div>${l.id?`<button class="btn sm" data-doc="${l.id}">開啟閱讀</button> `:''}<a class="btn sm ghost" href="${l.u}" target="_blank" rel="noopener">開啟原文</a></div></li>`).join('')}</ul><p class="small">${D.links.every(l=>l.id)?'這幾篇已轉成繁體，放在本站：點「開啟閱讀」就在這裏閱讀；點「開啟原文」會另開分頁，到原來的網頁（簡體字）。':'這幾篇先放連結：點「開啟原文」會另開分頁，到原來的網頁閱讀（簡體字）。'}</p></section>`
 :`<section class="empty"><p><b>內容預備中</b></p><p class="small">上傳後，篇目會依序列在這裏。</p></section>`}
 ${isAdmin()||DEMO?`<ul class="rows"><li><div class="row between"><span><b>版面範例</b>　<span class="small">${D.kind}的排版樣式，內容為示意文字</span></span><button class="btn sm ghost" data-doc="${cat}">開啟</button></div></li></ul>`:''}`;
}
// 見證選集：分類瀏覽。文字見證與影音見證文章皆可直接在站內閱讀
function vTestimony(cat,D){
 const cats=D.groups.concat([D.videos]),on=S.tcat&&cats.some(c=>c.id===S.tcat)?S.tcat:'',show=c=>!on||on===c.id;
 const chip=(id,t,n)=>`<button class="chip" data-act="tcat" data-c="${id}" aria-pressed="${on===id}">${t} ${n}</button>`;
 return `<section><h1>${D.t}</h1><p class="lead">${D.d}</p></section>
 <section style="display:grid;gap:10px"><div class="chips">${chip('','全部',cats.reduce((a,c)=>a+c.items.length,0))}${cats.map(c=>chip(c.id,c.t,c.items.length)).join('')}</div>
  <p class="small">這些見證出自福音網站「<a href="${D.srcUrl}" target="_blank" rel="noopener">${D.src}</a>」和它的 YouTube 頻道。點篇名可直接在網站裏閱讀；影音見證也整理了逐字稿文章並在文末嵌入影片。</p></section>
 ${D.groups.filter(show).map(g=>`<section class="card"><h2>${ic('heart')}${g.t}</h2><p class="small">${g.d}</p><ul class="tlist" data-noi18n>${g.items.map(x=>`<li><button type="button" class="tbtn" data-doc="t-${x[0]}">${esc(x[1])}</button></li>`).join('')}</ul></section>`).join('')}
 ${show(D.videos)?`<section class="card"><h2>${ic('sun')}${D.videos.t}</h2><p class="small">${D.videos.d}</p><div class="vgrid">${D.videos.items.map(x=>`<figure class="vid"><div class="vbox" data-noi18n>${S.vplay===x.v?`<iframe src="https://www.youtube-nocookie.com/embed/${x.v}?autoplay=1&rel=0" title="${esc(x.n)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`:`<button type="button" class="vplay" data-act="vplay" data-v="${x.v}" aria-label="播放：${esc(x.n)}"><img src="https://i.ytimg.com/vi/${x.v}/hqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="vgo" aria-hidden="true"></span><span class="vlen">${x.len}</span></button>`}</div>
   <figcaption data-noi18n><b>${esc(x.n)}</b><span class="small">${esc(x.s)}</span><div class="vact">${x.doc?`<button type="button" class="btn sm" data-doc="v-${x.v}">閱讀文章</button>`:''}<a class="small" href="https://www.youtube.com/watch?v=${x.v}" target="_blank" rel="noopener">在 YouTube 開啟</a></div></figcaption></figure>`).join('')}</div></section>`:''}
 ${isAdmin()?`<section class="card"><h2>${ic('book')}上傳內容</h2><p class="small">自己的見證稿（Word、PDF、TXT）可以排成站內閱讀，上傳功能之後接上。</p></section>`:''}`;
}
function vDoc(cat){
 const r=S.rd,D=DOCS[cat];
 const body=cat==='vision'?`<p class="ser">第一篇</p><p class="ttl">篇題顯示在這裏</p><p class="pl" style="text-indent:0">讀經：書卷章節</p>
  <div class="ol l1"><span>壹</span><span>大點文字；底下還有中點時，結尾用冒號：</span></div>
  <div class="ol l2"><span>一</span><span>中點文字，結尾的經節出處前面加破折號─書卷章節。</span></div>
  <p class="sc">書1:1　經文全文用暗紅色，一節一行。</p>
  <div class="ol l3"><span>1</span><span>小點文字，編號對齊、懸掛縮排。</span></div>
  <div class="ol l2"><span>二</span><span>第二個中點文字。</span></div>
  <div class="ol l1"><span>貳</span><span>第二個大點文字。</span></div>
  <p class="sub">職事信息摘錄</p><p class="ds">信息的敘述段落用深藍色，首行縮排兩個字。上傳的檔案會先去掉原有格式，再照這個樣式重新排版。</p>`
  :`<p class="ttl">見證篇題顯示在這裏</p><p class="ser">弟兄姊妹的稱呼與所在召會</p><p class="sub">小標題置中</p><p class="pl">見證的段落首行縮排兩個字，段與段之間不空行。上傳的檔案會先去掉原有格式，再照這個樣式重新排版。</p><p class="pl">照片會放在原來那一段的後面，點一下可以放大。</p>`;
 return readerWrap(cat,body,'');
}
function readerWrap(cat,body,cls){
 const r=S.rd,D=DOCS[cat];
 return `<div><button class="btn sm ghost" data-act="back">回${D.t}</button></div>
 <div class="tools" role="group" aria-label="閱讀工具"><button class="btn sm ghost" data-rd="size" data-v="-2" aria-label="字縮小">A−</button><button class="btn sm ghost" data-rd="size" data-v="2" aria-label="字放大">A＋</button><button class="btn sm ghost" data-rd="font">${r.font==='ming'?'改楷體':'改明體'}</button><button class="btn sm ghost" data-rd="bg">換底色</button></div>
 <article class="reader ${cls||''} ${r.font==='kai'?'kai':''} ${r.bg==='paper'?'':r.bg}" style="font-size:${r.size}px" data-noi18n>${body}</article>`;
}
// 放在本站的信息與見證：第一次開啟時才下載那一篇
S.docs={};
function vRead(cat,id){
 const doc=S.docs[id],back=`<div><button class="btn sm ghost" data-act="back">回${DOCS[cat].t}</button></div>`;
 if(doc===undefined){S.docs[id]=null;fetch('docs/'+encodeURIComponent(id)+'.json?v='+VERSIONS[0][0]).then(r=>{if(!r.ok)throw new Error('x');return r.json()}).then(j=>{S.docs[id]=j}).catch(()=>{S.docs[id]=false}).then(()=>{if(S.doc===id)render()})}
 if(doc===false){delete S.docs[id];return back+`<section class="card"><p>這一篇暫時讀不到，請檢查網路後再試一次。</p></section>`}
 if(!doc)return back+`<section class="card"><p class="small">讀取中……</p></section>`;
 const ol=(l,b)=>`<div class="ol ${l}"><span>${esc(b[1])}</span><span>${esc(b[2])}</span></div>`;
 const isTest=doc.kind==='testimony';
 const body=doc.blocks.map(b=>{
  const t=b[0],v=esc(b[2]);
  if(t==='ttl')return `<p class="ttl">${v}</p>`;
  if(t==='ser')return `<p class="ser">${v}</p>`;
  if(t==='sub')return `<p class="sub">${v}</p>`;
  if(t==='lb')return `<p class="lb">${v}</p>`;
  if(t==='o1')return ol('l1',b);
  if(t==='o2')return ol('l2',b);
  if(t==='o3')return ol('l3',b);
  if(t==='sc')return `<p class="sc">${v}</p>`;
  if(t==='qt')return `<p class="qt">${v}</p>`;
  if(t==='pl')return `<p class="pl">${v}</p>`;
  return `<p class="${isTest?'pl':'ds'}">${v}</p>`;
 }).join('');
 const vid=doc.video&&/^[A-Za-z0-9_-]{11}$/.test(doc.video.id)?doc.video:null;
 const vidHtml=vid?`<div class="reader-video"><p class="sub">觀看見證影片</p><div class="vbox"><iframe src="https://www.youtube-nocookie.com/embed/${vid.id}?rel=0" title="${esc(vid.title||doc.title||'')}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="small" style="margin:8px 0 0">${esc(vid.sub||'')}${vid.len?'　('+esc(vid.len)+')':''}　<a href="https://www.youtube.com/watch?v=${vid.id}" target="_blank" rel="noopener">在 YouTube 開啟</a></p></div>`:'';
 const srcOk=doc.sourceUrl&&/^https:\/\//.test(doc.sourceUrl);
 const srcHtml=srcOk?`<div class="reader-src small">原文出處：${esc(doc.source||'水深之處')}　<a href="${esc(doc.sourceUrl)}" target="_blank" rel="noopener">查看原始連結</a></div>`:'';
 return readerWrap(cat,body+vidHtml+srcHtml,isTest?'':'msg');
}
VIEWS.vision=()=>vDocs('vision');VIEWS.testimony=()=>vDocs('testimony');
const hiddenList=()=>FIELDS.filter(f=>f.vis!=='t'&&f.ty!=='check'&&visOf(f)==='t').map(f=>f.l.replace(/（.*?）/g,''));
VIEWS.rules=()=>`<section><h1>配對方式與資料保護</h1></section>
 <section class="card"><h2>${ic('sun')}推薦之後怎麼作</h2><ol class="plain"><li>系統按契合度列出最多三位，只顯示對方父老的姓名、電話與一個編號。推薦是成對的，對方也會看到您父老的姓名與電話。</li><li>先和自己的父老交通，再由兩位父老彼此聯絡；父老用編號就能查到是哪一位聖徒。</li><li>父老看過雙方條件、禱告後，再決定要不要安排認識。</li><li>開始交通後，把狀態改成「交通中」，就不會再被推薦。</li></ol></section>
 <section class="card"><h2>${ic('shield','g')}誰看得到什麼</h2><div class="tw"><table class="wide"><thead><tr><th>資料</th><th>本人</th><th>信託父老與負責服事的弟兄</th><th>其他父老</th><th>被推薦的聖徒</th></tr></thead><tbody>
  <tr><td>姓名、電話、LINE</td><td>看得到</td><td>看得到</td><td>不顯示</td><td>不顯示</td></tr>
  <tr><td>年齡、學經歷、召會生活、心願、家庭、成家想法、對象條件</td><td>看得到</td><td>看得到</td><td>看得到${hiddenList().length?'（下列欄位除外）':''}</td><td>不顯示</td></tr>
  <tr><td>健康資料</td><td>看得到</td><td>看得到</td><td>不顯示</td><td>不顯示</td></tr>
  <tr><td>照片</td><td>看得到</td><td>看得到</td><td>本人開放才看得到</td><td>不顯示</td></tr>
  <tr><td>信託父老的姓名與電話</td><td>看得到</td><td>看得到</td><td>看得到</td><td>看得到</td></tr></tbody></table></div>
  ${hiddenList().length?`<p class="small">目前只給信託父老看的欄位：${esc(hiddenList().join('、'))}。</p>`:''}<p class="small">第二列的欄位，負責婚姻服事的弟兄可以逐欄改成只給信託父老看。被推薦的一方永遠只看得到父老的姓名與電話。</p></section>
 <section class="card"><h2>${ic('heart')}契合度怎麼算</h2><p>先排除不合適的情形（年齡差超出任一方填的範圍、符合任一方的「不能接受」），再就十個項目計分：${Object.keys(W_LABEL).map(k=>W_LABEL[k]).join('、')}。雙方各算一次再合併，兩邊都合適才會排在前面。</p><p class="small">主觀的條件（例如看得順眼、眼神明亮）不計分，原文交給父老參考。分數只是幫助父老縮小範圍，結果讓神作主。</p></section>
 <section class="card"><h2>${ic('leaf','g')}資料保護</h2><ul class="plain"><li>送出前要勾選同意，資料只用在婚姻服事。</li><li>本人可以隨時修改、暫停，或刪除全部資料。</li><li>配對在後端計算，別人的手機拿不到您的資料。</li><li>每一次查看、修改與匯出都留有紀錄。</li></ul></section>`;

// ───────── 畫面更新 ─────────
function renderWho(){
 const u=S.user,w=$('#who');
 w.innerHTML=u?`<button class="who" type="button" data-act="account" aria-label="我的帳號">${u.picture?`<img class="ava" src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">`:`<span class="ava">${esc((u.name||'我').slice(0,1))}</span>`}<span>${esc(u.name||'我的帳號')}</span></button>`:'';
}
function render(){
 if(!allowed(S.view))S.view=nav()[0][0];
 renderWho();
 const tabs=$('#tabs'),nv=nav();
 tabs.innerHTML=nv.map(n=>`<a href="#${n[0]}" class="${n[2]||''}" ${n[0]===S.view||(n[0]==='saints'&&S.view==='saint')?'aria-current="page"':''}>${n[1]}</a>`).join('');
 document.querySelectorAll('#demoBar [data-demo]').forEach(b=>b.setAttribute('aria-pressed',String(S.user?(S.user.role===b.dataset.demo):b.dataset.demo==='')));
 $('#main').innerHTML=(VIEWS[S.view]||VIEWS.login)();
 const cur=tabs.querySelector('[aria-current]');if(cur)tabs.scrollLeft=cur.offsetLeft-(tabs.clientWidth-cur.offsetWidth)/2;
 if(S.view==='login')mountGoogle();
 hydratePhotos();
}
// 輕量的使用情形記錄：不阻斷畫面；舊版後端（v0.4.0）不認得時靜默略過
function track(ev,target,detail){
 if(!S.user||!S.session)return;
 try{api('trackEvent',{event:ev,target:String(target||'').slice(0,80),detail:String(detail||'').slice(0,200)},true).catch(()=>{})}catch(_){}
}
function go(v){
 if(S.dirty&&S.view==='form'&&v!=='form'&&S.editMode==='my'&&S.user){   // 離開表單時自動存起來
  const d=S.edit;S.dirty=false;api('saveMyProfile',{data:d}).then(j=>{S.my=j.saint;S.recs=null;if(S.view==='home')render();toast('剛才的修改已自動儲存。')}).catch(e=>toast('自動儲存失敗：'+e.message))}
 if(v!=='form'&&S.editMode==='my')S.edit=null;
 S.sel=null;S.from=null;S.doc=null;S.open=null;if(v!=='form'&&S.editMode==='admin'){S.edit=null;S.editMode=''}
 S.view=allowed(v)?v:nav()[0][0];
 if(location.hash.slice(1)!==S.view){try{location.hash=S.view}catch(e){}}
 render();window.scrollTo(0,0);
 track('page_view',S.view);
 if(S.view==='match'&&!S.recs&&S.user)api('myRecs').then(j=>{S.recs=j;if(S.view==='match')render()}).catch(e=>toast(e.message));
 if((S.view==='elder'||S.view==='mine')&&!S.eSaints&&isElder())loadElder().then(render).catch(e=>toast(e.message));
}
function applyImport(txt){
 const r=parseText(txt),p=S.edit,keys=Object.keys(r);
 if(!keys.length){toast('沒有辨識到欄位。請確認文字裏有「姓名：」這類標題。');return}
 keys.forEach(k=>{p[k]=r[k];S.auto[k]=1});S.dirty=true;S.imp='';S.impState='';render();toast('已帶入 '+keys.length+' 個欄位，請逐步檢查後儲存。');
}
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
function install(){
 if(deferredInstall){deferredInstall.prompt();deferredInstall=null;return}
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 openModal('安裝到手機主畫面',ios?'<p>用 Safari 開啟這個網站，點下方的「分享」，再選「加入主畫面」。</p>':'<p>點瀏覽器右上角的選單，選「安裝應用程式」或「加到主畫面」。</p><p class="small">如果是在 LINE 裏開啟，請先點右上角選「以預設瀏覽器開啟」。</p>');
}
function accountModal(){
 const u=S.user;
 openModal('我的帳號',`<p><b>${esc(u.name||'')}</b>${u.email?'　'+esc(u.email):''}</p><div class="row">${pill(u.hasLine?'ok':'','LINE '+(u.hasLine?'已綁定':'未綁定'))}${pill(u.hasGoogle?'ok':'','Google '+(u.hasGoogle?'已綁定':'未綁定'))}</div>
  ${DEMO?'':`<div style="display:grid;gap:10px;justify-items:start">${u.hasLine?'':'<button class="btn sm line" data-act="line">加綁 LINE</button>'}${u.hasGoogle?'':'<div id="gbtn"></div>'}</div><p class="small">兩種都綁定後，用哪一種登入都是同一個帳號。</p><p class="small">兩邊如果各有帳號或聖徒資料，加綁後會自動合併成同一個帳號（1 人＝1 列）。</p>`}
  ${u.role==='saint'&&S.my?'<p><button class="btn link" data-act="askdelme" style="color:var(--rose)">刪除我的全部資料</button></p>':''}`,
  '<button class="btn soft" type="button" data-act="signout">登出</button>');
 if(!DEMO&&!u.hasGoogle)mountGoogle();
}
async function act(d,t){
 switch(d.act){
  case 'line':await lineLogin();break;
  case 'account':accountModal();break;
  case 'tcat':S.tcat=d.c||'';S.vplay='';render();break;
  case 'vplay':S.vplay=d.v;track('video_view',d.v);render();break;
  case 'signout':$('#modal').hidden=true;signOut();break;
  case 'install':install();break;
  case 'lang':setLang(S.lang==='en'?'zh':'en');break;
  case 'close':$('#modal').hidden=true;break;
  case 'log':openModal('更新紀錄',VERSIONS.map(v=>`<p><b>v${v[0]}</b>（${v[1]}）<br>${v[2]}</p>`).join(''));break;
  case 'save':await saveEdit();break;
  case 'parse':applyImport(S.imp);break;
  case 'skip':S.recs=await api('skipRec',{id:d.id});render();toast('已記錄，這位不會再出現。');break;
  case 'back':if(S.doc){S.doc=null}else{const f=S.from;S.sel=null;S.from=null;S.view=f&&VIEWS[f]&&f!=='saint'&&f!=='form'?f:(S.view==='saint'?'saints':S.view)}render();window.scrollTo(0,0);break;
  case 'verify':await api('elderVerify',{id:d.id});{const a=(S.eSaints||[]).find(x=>x.id===d.id);if(a)a.verified=true;const b=S.saints.find(x=>x.id===d.id);if(b)b.verified=true}render();toast('已確認，這位聖徒的資料會交給服事的父老們。');break;
  case 'toggle':S.open=S.open===d.id?null:d.id;render();break;
  case 'viewphoto':{const c=(S.photos[d.sid]||[]).find(x=>x.pid===d.pid);if(c)openModal('照片',`<img class="phbig" src="${esc(c.data)}" alt="放大的照片">`);break}
  case 'askdelphoto':ask('刪除這張照片','刪除後無法復原。確定要刪除嗎？','delphoto','確定刪除',`data-pid="${esc(d.pid)}"`);break;
  case 'delphoto':{const j=await api('deleteMyPhoto',{pid:d.pid});S.my=j.saint;if(S.edit&&S.editMode==='my')S.edit.photos=j.saint.photos;S.photos[j.saint.id]=(S.photos[j.saint.id]||[]).filter(x=>x.pid!==d.pid);$('#modal').hidden=true;render();toast('已刪除這張照片。');break}
  case 'askdelme':ask('刪除我的全部資料','刪除後無法復原，父老們也不會再看到您的資料。確定要刪除嗎？','delme','確定刪除');break;
  case 'delme':await api('deleteMyProfile');S.my=null;S.recs=null;S.edit=null;$('#modal').hidden=true;go('home');toast('已刪除您的全部資料。');break;
  default:if(window.adminAct)await adminAct(d,t);
 }
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-demo],[data-go],[data-step],[data-k][data-v],[data-act],[data-open],[data-status],[data-doc],[data-rd],[data-af]');if(!t)return;
 const d=t.dataset;
 if(t.dataset.pending==='1')return;
 if(t.tagName==='BUTTON')t.dataset.pending='1';
 (async()=>{
  if('demo' in d){if(!d.demo){signOut(true);$('#toast').classList.remove('on');return}const w=DEMO_WHO[d.demo];S.user=null;S.session='';await doLogin(w.provider,JSON.stringify(w));return}
  if(d.step!==undefined){S.step=+d.step;S.showMiss=false;if(!d.go){render();window.scrollTo(0,0);return}}
  if(d.go){go(d.go);return}
  if(d.k&&d.v!==undefined){const f=fieldOf(d.k),p=S.edit;if(!f||!p)return;
   if(f.ty==='one')p[d.k]=p[d.k]===d.v?'':d.v;
   else{let a=(p[d.k]||[]).slice();if(a.includes(d.v))a=a.filter(x=>x!==d.v);else{a.push(d.v);if(f.ex)a=d.v===f.ex?[f.ex]:a.filter(x=>x!==f.ex)}p[d.k]=a}
   delete S.auto[d.k];S.dirty=true;render();return}
  if(d.open){const elderSide=S.view==='elder'||S.view==='mine'||!isStaff();if(S.view!=='elder'&&S.view!=='saint'&&S.view!=='form')S.from=S.view;S.sel=d.open;S.view=elderSide?'elder':'saint';track('profile_view',d.open);render();window.scrollTo(0,0);return}
  if(d.status){const j=await api('saveMyProfile',{data:{status:d.status}});S.my=j.saint;S.recs=null;render();toast('狀態已改為「'+STATUS[d.status]+'」');return}
  if(d.doc){S.doc=d.doc;track(S.view==='testimony'?'testimony_view':'doc_view',d.doc);render();window.scrollTo(0,0);return}
  if(d.rd){const r=S.rd;if(d.rd==='size')r.size=Math.max(14,Math.min(30,r.size+ +d.v));else if(d.rd==='font')r.font=r.font==='ming'?'kai':'ming';else r.bg={paper:'green',green:'white',white:'paper'}[r.bg];render();return}
  if(d.af!==undefined&&window.adminAct){await adminAct({act:'af',f:d.af},t);return}
  if(d.act)await act(d,t);
 })().catch(err=>toast(err.message||'發生錯誤')).finally(()=>{delete t.dataset.pending});
});
document.addEventListener('input',e=>{
 const t=e.target,d=t.dataset;
 if(t.id==='impText'){S.imp=t.value;return}
 if(d.k&&d.v===undefined&&S.edit){const f=fieldOf(d.k);S.edit[d.k]=t.type==='checkbox'?t.checked:f&&f.ty==='num'?(t.value===''?'':+t.value):t.value;delete S.auto[d.k];S.dirty=true;const s=$('#saveState');if(s)s.textContent='有還沒儲存的修改';return}
 if(d.flt){S.flt[d.flt]=t.value;if(d.flt==='q'){const keep=t.selectionStart;render();const q=$('#fq');q.focus();try{q.setSelectionRange(keep,keep)}catch(_){}}else render();return}
 if(window.adminInput)adminInput(t,d);
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.k&&S.edit&&(t.tagName==='SELECT'||t.type==='checkbox'||t.type==='date'))render();
 if(t.id==='impFile'&&t.files[0]){const f=t.files[0];t.value='';importFile(f).catch(err=>toast(err.message||'讀取失敗，請再試一次。'))}
 if(t.id==='photoFile'&&t.files[0]){const f=t.files[0];t.value='';addPhoto(f).catch(err=>toast(err.message||'照片沒有存成功，請再試一次。'))}
 if(window.adminChange)adminChange(t);
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')e.target.hidden=true});
window.addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(VIEWS[v]&&v!==S.view)go(v)});
$('#verBtn').textContent='適婚聖徒交通平台 v'+VERSIONS[0][0]+'（'+VERSIONS[0][1]+'）';

// ───────── 啟動 ─────────
async function boot(){
 const want=location.hash.slice(1);
 setLang(S.lang);
 if(!DEMO&&!CFG.api){$('#main').innerHTML='<section class="card"><h2>網站準備中</h2><p>再過一會兒就能使用。</p></section>';return}
 if(DEMO){
  await Promise.all([loadScript('server.js?v='+VERSIONS[0][0]),loadScript('demo.js?v='+VERSIONS[0][0])]);demoDb=memDb(demoSeed());$('#demoBar').innerHTML=DEMO_BAR;$('#demoBar').hidden=false;
  const hot=window.claude&&window.claude.hot,d=(hot&&hot.data)||{};
  if(hot&&hot.snapshot)hot.snapshot(()=>({role:S.user?S.user.role:'',view:S.view}));
  const role=d.role||'saint';await doLogin(DEMO_WHO[role].provider,JSON.stringify(DEMO_WHO[role]));$('#toast').classList.remove('on');
  if(d.view&&allowed(d.view))go(d.view);else if(want&&allowed(want))go(want);
  return;
 }
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 api('publicInfo').then(j=>{S.pub=Object.assign({},j,S.pub);if(S.view==='login')render()}).catch(()=>{});
 const sess=store.get('mf_session');
 if(sess){S.session=sess;try{const j=await api('me');S.user=j.user;await enter(want);}catch(e){S.session='';S.user=null;store.set('mf_session',null)}}
 if(!S.user){S.view=want&&allowed(want)?want:'login';render()}
 // 從 LINE 登入頁回來，或在 LINE 裏開啟
 initLiff().then(ok=>{if(ok&&liff.isLoggedIn()&&(store.get('mf_line')||(!S.user&&liff.isInClient())))finishLine()});
}
boot().catch(e=>{$('#main').innerHTML=`<section class="card"><h2>網站暫時開不起來</h2><p>${esc(e.message)}</p><p class="small">請重新整理頁面，或稍後再試。</p></section>`});
