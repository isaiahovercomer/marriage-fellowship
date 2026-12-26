'use strict';
/* 管理用的頁面（只有站長、管理者登入後才會載入這個檔案；資料由後端確認身分後才提供）
   站長：全部頁面。管理者：聖徒資料、服事父老、公開設定和匯出，看不到帳號、操作紀錄和站長的設定。 */
window.ADMIN_LOADED=true;
var ADMIN_NAV=[['admin','總覽','adm'],['saints','聖徒資料','adm'],['elders','服事父老','adm'],['visib','公開設定','adm'],['accounts','帳號與權限','adm'],['weights','配對與設定','adm'],['logs','操作紀錄','adm']];
var MANAGER_NAV=[['saints','聖徒資料','adm'],['elders','服事父老','adm'],['visib','公開設定','adm']];
const ROLE_L={admin:'站長',manager:'管理者',elder:'父老',saint:'聖徒'};
const ROLE_D={saint:'只看得到、改得到自己的資料。',elder:'可以瀏覽資料庫（姓名、電話、健康資料隱藏），看得到自己服事的聖徒的全部資料。',manager:'可以新增、編輯、轉給其他父老、刪除任何聖徒與父老資料，調整公開設定，匯出資料；看不到帳號、操作紀錄和這個後台的設定。',admin:'全部都看得到，也只有站長能設定每個人的身分。'};
var ADMIN_STEP={id:'adm',t:'管理欄位',d:'這一頁聖徒本人看不到。',f:[
 {k:'_st',l:'狀態',ty:'one',o:['開放推薦中','交通中','暫停']},{k:'_vf',l:'父老確認',ty:'one',o:['已確認','未確認']},
 {k:'note',l:'服事者備註（迫切度、補充說明）',ty:'area',h:'父老們看得到這一欄。'},{k:'flag',l:'需確認事項',ty:'area',h:'處理完就清空，這筆就不會再列在待處理。'},{k:'src',l:'資料來源',ty:'text'}]};
function safeSheetUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='docs.google.com'?u.href:'#'}catch(_){return '#'}}
function applyAdmin(j){
 S.elders=j.elders||S.elders;S.accounts=j.accounts||S.accounts;if(j.logs)S.logs=j.logs;if(j.settings)S.set=j.settings;if('sheetUrl' in j)S.sheetUrl=j.sheetUrl;if(j.user)S.user=j.user;
 if(j.saints)S.saints=j.saints;decorate();
}
function decorate(){S.saints.forEach(s=>{const c=contactOf(s,S.elders);s.eTitle=c.eTitle;s.eHall=c.eHall;if(c.ePhone)s.ePhone=c.ePhone;if(c.eLine)s.eLine=c.eLine})}
async function loadAdmin(){applyAdmin(await cachedRead('adminAll',applyAdmin));if(isAdmin())S.pub={verseText:S.set.verseText,verseRef:S.set.verseRef};S.vEdit=null}
S.acq=S.acq||{q:'',role:'',status:'',bind:'',page:0,data:null,fresh:false,loading:false};
S.lg=S.lg||{q:'',action:'',page:0,data:null,fresh:false,loading:false};
S.ul=S.ul||{id:'',page:0,data:null};
const ACC_PAGE=25,LOG_PAGE=50,OWNER_MAIL='isaiah.overcomer@gmail.com';
function keepFocus(id,fn){const el=document.getElementById(id),keep=el?el.selectionStart:0;fn();const q=document.getElementById(id);if(q){q.focus();try{q.setSelectionRange(keep,keep)}catch(_){}}}
let acqTimer=null,lgTimer=null;
function localAccts_(f){
 const q=String(f.q||'').trim().toLowerCase(),all=(S.accounts||[]).map(a=>Object.assign({},a,{hasGoogle:!!a.googleSub,hasLine:!!a.lineSub,revoked:!!a.revoked,actCount:parseInt(a.actCount,10)||0,lastAct:a.lastAct||'',mergedFrom:a.mergedFrom||'',protectedOwner:String(a.email||'').toLowerCase()===OWNER_MAIL}));
 const sum={total:all.length,active:0,revoked:0,dualBound:0,googleOnly:0,lineOnly:0,byRole:{saint:0,elder:0,manager:0,admin:0}};
 all.forEach(a=>{if(a.revoked)sum.revoked++;else sum.active++;if(a.hasGoogle&&a.hasLine)sum.dualBound++;else if(a.hasGoogle)sum.googleOnly++;else if(a.hasLine)sum.lineOnly++;sum.byRole[a.role]=(sum.byRole[a.role]||0)+1});
 const list=all.filter(a=>{if(f.role&&a.role!==f.role)return false;if(f.status==='revoked'&&!a.revoked)return false;if(f.status==='active'&&a.revoked)return false;if(f.bind==='dual'&&!(a.hasGoogle&&a.hasLine))return false;if(f.bind==='google'&&!(a.hasGoogle&&!a.hasLine))return false;if(f.bind==='line'&&!(!a.hasGoogle&&a.hasLine))return false;if(q&&[a.id,a.name,a.email,a.saintId,a.elder,a.note,a.mergedFrom].join(' ').toLowerCase().indexOf(q)<0)return false;return true});
 const off=f.page*ACC_PAGE;return {ok:true,total:list.length,items:list.slice(off,off+ACC_PAGE),hasMore:off+ACC_PAGE<list.length,summary:sum};
}
function localLogs_(f){
 const q=String(f.q||'').trim().toLowerCase(),all=S.logs||[],acts=[];all.forEach(l=>{if(l.action&&acts.indexOf(l.action)<0)acts.push(l.action)});
 const list=all.filter(l=>(!f.action||l.action===f.action)&&(!q||[l.time,l.acct,l.name,l.action,l.target,l.detail].join(' ').toLowerCase().indexOf(q)>=0));
 const off=f.page*LOG_PAGE;return {ok:true,total:list.length,items:list.slice(off,off+LOG_PAGE),hasMore:off+LOG_PAGE<list.length,actions:acts};
}
function loadAccts(){const f=S.acq;if(f.loading)return;f.loading=true;f.fresh=true;const mine=JSON.stringify([f.q,f.role,f.status,f.bind,f.page]);
 api('adminAccounts',{q:f.q,role:f.role,status:f.status,bind:f.bind,offset:f.page*ACC_PAGE,limit:ACC_PAGE},true).then(j=>{f.loading=false;if(mine!==JSON.stringify([f.q,f.role,f.status,f.bind,f.page])){f.fresh=false}else f.data=j;if(S.view==='accounts')keepFocus('acq',render)}).catch(e=>{f.loading=false;f.fresh=true;if(e&&e.code==='UNKNOWN'){f.data=localAccts_(f);if(S.view==='accounts')keepFocus('acq',render)}else toast(e.message)})}
function loadLogs(){const f=S.lg;if(f.loading)return;f.loading=true;f.fresh=true;const mine=JSON.stringify([f.q,f.action,f.page]);
 api('adminLogs',{q:f.q,logAction:f.action,offset:f.page*LOG_PAGE,limit:LOG_PAGE},true).then(j=>{f.loading=false;if(mine!==JSON.stringify([f.q,f.action,f.page])){f.fresh=false}else f.data=j;if(S.view==='logs')keepFocus('lgq',render)}).catch(e=>{f.loading=false;f.fresh=true;if(e&&e.code==='UNKNOWN'){f.data=localLogs_(f);if(S.view==='logs')keepFocus('lgq',render)}else toast(e.message)})}
function loadUserLogs(){const u=S.ul;api('adminUserLogs',{id:u.id,offset:u.page*LOG_PAGE,limit:LOG_PAGE},true).then(j=>{u.data=j;userLogsModal()}).catch(e=>{if(e&&e.code==='UNKNOWN'){const list=(S.logs||[]).filter(l=>l.acct===u.id),off=u.page*LOG_PAGE;u.data={ok:true,ids:[u.id],total:list.length,items:list.slice(off,off+LOG_PAGE),hasMore:off+LOG_PAGE<list.length};userLogsModal()}else toast(e.message)})}
function pager(total,page,size,act){
 const pages=Math.max(1,Math.ceil(total/size));if(page>=pages)page=pages-1;
 const nums=[];for(let i=0;i<pages;i++)if(i===0||i===pages-1||Math.abs(i-page)<=2)nums.push(i);
 let last=-1,btns='';nums.forEach(i=>{if(last>=0&&i-last>1)btns+='<span class="small">…</span>';btns+=`<button class="btn sm ${i===page?'':'ghost'}" data-act="${act}" data-p="${i}" ${i===page?'aria-current="page"':''}>${i+1}</button>`;last=i});
 return `<div class="row between" style="margin:10px 0"><span class="small">第 ${page+1} / ${pages} 頁，共 ${total} 筆</span><span class="row"><button class="btn sm ghost" data-act="${act}" data-p="${page-1}" ${page<=0?'disabled':''}>上一頁</button>${btns}<button class="btn sm ghost" data-act="${act}" data-p="${page+1}" ${page>=pages-1?'disabled':''}>下一頁</button></span></div>`;
}
function refreshLogs(){if(!isAdmin())return;S.lg.fresh=false;S.acq.fresh=false;api('adminAll').then(j=>{applyAdmin(j);if(['logs','admin','accounts'].indexOf(S.view)>=0)render()}).catch(()=>{})}
const A_FLT={all:['全部',()=>true],bro:['弟兄',p=>p.gender==='弟兄'],sis:['姊妹',p=>p.gender==='姊妹'],open:['開放推薦中',p=>p.status==='open'&&p.verified],talk:['交通中',p=>p.status==='talk'],pause:['暫停',p=>p.status==='pause'],
 pend:['等父老確認',p=>!p.verified],flag:['需確認',p=>!!p.flag],thin:['資料待補',p=>!p.birth||!p.edu],noelder:['沒有服事者',p=>!p.eName],self:['本人已綁定帳號',p=>!!p.acct]};
const cnt=k=>S.saints.filter(A_FLT[k][1]).length;
const acctOf=id=>S.accounts.find(a=>a.id===id);
function simulate(set){const P=S.saints.filter(p=>p.status==='open'&&p.verified),R=pairAll(S.saints,set.weights,set.minScore,set.cap);let a=0,b=0,c=0;P.forEach(p=>{const n=(R[p.id]||[]).length;n>=set.cap?a++:n>0?b++:c++});
 const bro=P.filter(p=>p.gender==='弟兄'),sis=P.filter(p=>p.gender==='姊妹'),full=g=>g.filter(p=>(R[p.id]||[]).length>=set.cap).length;
 return `照這組規則試算：開放中的 ${P.length} 位（弟兄 ${bro.length}、姊妹 ${sis.length}）裏，${a} 位得到滿 ${set.cap} 位推薦（弟兄 ${full(bro)}、姊妹 ${full(sis)}），${b} 位較少，${c} 位暫時沒有。`}

VIEWS.admin=()=>{
 const todo=[['pend','等父老確認','聖徒自己填寫後，要父老（或您）確認才會列入。'],['flag','需確認事項','匯入時發現的疑點，處理完把那一欄清空。'],['thin','資料待補','缺年次或學歷，配對會不準。'],['noelder','沒有服事者','被推薦時沒有聯絡窗口。']].map(t=>[t[0],t[1],t[2],cnt(t[0])]);
 const noPhone=S.elders.filter(e=>!e.phone).length,newAcc=S.accounts.filter(a=>a.role==='saint'&&!a.saintId).length;
 return `<section><h1>管理後台</h1><p class="lead">這裏的內容只有站長看得到。</p></section>
 <section class="tiles">${[['bro','弟兄'],['sis','姊妹'],['open','開放推薦中'],['talk','交通中']].map(t=>`<button class="tile" data-af="${t[0]}"><b>${cnt(t[0])}</b>${t[1]}</button>`).join('')}</section>
 <section class="card"><h2>${ic('list')}待處理</h2>
  ${todo.map(t=>`<div class="todo"><span><b>${t[1]}</b>　<span class="small">${t[2]}</span></span><button class="btn sm ${t[3]?'':'ghost'}" data-af="${t[0]}">${t[3]} 筆</button></div>`).join('')}
  <div class="todo"><span><b>父老沒有電話</b>　<span class="small">被推薦的一方會看不到聯絡電話。</span></span><button class="btn sm ${noPhone?'':'ghost'}" data-go="elders">${noPhone} 位</button></div>
  <div class="todo"><span><b>已登入、還沒有資料的帳號</b>　<span class="small">可能是父老（要設角色），或已有舊資料的聖徒（要對應編號）。</span></span><button class="btn sm ${newAcc?'':'ghost'}" data-go="accounts">${newAcc} 個</button></div></section>
 <section class="card"><h2>${ic('heart')}推薦</h2><div class="row">${pill(S.set.recOpen?'ok':'warn',S.set.recOpen?'已開放：聖徒看得到推薦':'還沒開放：聖徒看到「準備中」')}<button class="btn sm ghost" data-go="weights">調整規則與開關</button></div><p class="small">${simulate(S.set)}</p></section>
 <section class="card"><h2>${ic('clock')}最近動態</h2><div class="tw"><table><tbody>${S.logs.slice(0,8).map(l=>`<tr><td class="nw">${esc(l.time)}</td><td class="nw">${esc(l.name||l.acct)}</td><td>${esc(l.action)} ${esc(l.target||'')}</td></tr>`).join('')||'<tr><td>還沒有紀錄</td></tr>'}</tbody></table></div><div><button class="btn sm ghost" data-go="logs">看全部紀錄</button></div></section>
 <section class="card"><h2>${ic('gear','b')}資料放在哪裏</h2><p class="small">所有資料都存在您 Google 雲端硬碟的私人試算表「適婚聖徒資料庫」，分成聖徒、父老、帳號、紀錄、設定幾個分頁。這個後台改的，就是那份試算表。</p>
  <div class="row">${S.sheetUrl?`<a class="btn sm ghost" href="${esc(safeSheetUrl(S.sheetUrl))}" target="_blank" rel="noopener">開啟試算表</a>`:''}<button class="btn sm ghost" data-act="asksheet">匯出成 Google 試算表</button><button class="btn sm ghost" data-act="export">下載全部聖徒資料（CSV）</button><button class="btn sm ghost" data-go="fields">看欄位說明</button></div></section>`;
};
function saintFlags(p){return (p.verified?'':pill('warn','等確認'))+(p.flag?pill('warn','需確認'):'')+(!p.birth||!p.edu?pill('','資料待補'):'')+(p.acct?pill('ok','本人帳號'):'')}
VIEWS.saints=()=>{
 const f=S.aflt,q=f.q.trim();let list=S.saints.filter(A_FLT[f.f][1]);
 if(q)list=list.filter(p=>(pubText(p)+' '+(p.phone||'')+' '+(p.flag||'')).indexOf(q)>=0);
 return `<section><h1>聖徒資料</h1><p class="lead">共 ${S.saints.length} 筆。點一筆看全部內容、編輯或刪除。</p></section>
 <section style="display:grid;gap:10px"><input id="aq" type="search" data-aq="1" value="${esc(f.q)}" placeholder="搜尋編號、姓名、電話、父老、條件……" aria-label="搜尋聖徒資料">
  <div class="chips">${Object.keys(A_FLT).map(k=>`<button class="chip" data-af="${k}" aria-pressed="${f.f===k}">${A_FLT[k][0]} ${cnt(k)}</button>`).join('')}</div>
  <div class="row"><button class="btn sm" data-act="newsaint">新增聖徒資料</button><button class="btn sm ghost" data-act="asksheet">匯出成 Google 試算表</button><button class="btn sm ghost" data-act="export">下載 CSV</button><span class="small">目前列出 ${list.length} 筆</span></div></section>
 <section class="card" style="padding:8px 10px"><div class="tw"><table><thead><tr><th>編號</th><th>姓名</th><th>年次</th><th>大區</th><th>服事父老</th><th>狀態</th><th>標記</th></tr></thead><tbody>
  ${list.map(p=>`<tr class="click" data-open="${esc(p.id)}"><td class="nw"><span class="code">${esc(p.id)}</span></td><td class="nw">${esc(p.name||'（未填）')}${esc(p.gender||'')}</td><td>${esc(String(p.birth||'').slice(0,4))}</td><td>${esc(p.district||'')}</td><td class="nw">${esc(p.eName||'')}</td><td class="nw">${STATUS[p.status]||''}</td><td class="nw">${saintFlags(p)}</td></tr>`).join('')||'<tr><td colspan="7">沒有符合的資料。</td></tr>'}</tbody></table></div></section>`;
};
VIEWS.saint=()=>vDetail(S.saints.find(x=>x.id===S.sel),true);
function adminDetailTop(p){
 const a=p.acct?acctOf(p.acct):null;
 return `<section class="card glow"><h2>${ic('gear')}管理</h2>
  ${p.flag?`<div class="note"><b>需確認：</b>${esc(p.flag)}</div>`:''}
  <div class="row"><button class="btn sm" data-act="editsaint" data-id="${esc(p.id)}">編輯全部欄位</button>
   <label class="small" for="stSel">狀態</label><select id="stSel" data-setstatus="${esc(p.id)}" style="width:auto;min-height:38px">${Object.keys(STATUS).map(k=>`<option value="${k}" ${p.status===k?'selected':''}>${STATUS[k]}</option>`).join('')}</select>
   <button class="btn sm ${p.verified?'ghost':'gold'}" data-act="setverify" data-id="${esc(p.id)}" data-v="${p.verified?'0':'1'}">${p.verified?'改回未確認':'代父老確認'}</button>
   <button class="btn sm danger" data-act="askdel" data-id="${esc(p.id)}">刪除</button></div>
  <div class="row"><label class="small" for="mvSel">轉給其他父老服事</label><select id="mvSel" data-moveto="${esc(p.id)}" style="width:auto;min-height:38px"><option value="">${p.eName?esc(p.eName)+'（目前）':'（還沒有服事者）'}</option>${S.elders.filter(e=>e.name!==p.eName).map(e=>`<option value="${esc(e.name)}">${esc(e.name)}${esc(e.title||'')}</option>`).join('')}</select></div>
  <div class="row"><span class="small">匯出這一位的資料</span><button class="btn sm ghost" data-act="xone" data-kind="png" data-id="${esc(p.id)}">存成圖片</button><button class="btn sm ghost" data-act="xone" data-kind="pdf" data-id="${esc(p.id)}">存成 PDF</button><button class="btn sm ghost" data-act="xone" data-kind="docx" data-id="${esc(p.id)}">存成 Word</button></div>
  <dl class="kv small"><dt>資料來源</dt><dd>${esc(p.src||'')}</dd><dt>原填表時間</dt><dd>${esc(p.ts||'')}</dd><dt>最後更新</dt><dd>${esc(p.updated||'（匯入後沒有改過）')}</dd><dt>本人帳號</dt><dd>${a?esc(a.name)+'（'+esc(a.id)+'）':p.acct?'已綁定':'還沒有綁定'}</dd>${p.elderRaw?`<dt>服事者原填寫</dt><dd>${esc(p.elderRaw)}</dd>`:''}</dl></section>`;
}
function adminDetailBottom(p){
 return `<section class="card"><h2>${ic('heart')}配對試算</h2><p class="small">照目前的規則，這位聖徒會配到的對象（不論推薦有沒有開放，這裏都看得到）。</p>${p.status==='open'&&p.verified?suggest(p,S.saints,S.set):'<p class="small">這位不在「開放推薦中」或還沒確認，所以不會被配對。</p>'}</section>`;
}
VIEWS.elders=()=>{
 const served=e=>S.saints.filter(p=>p.eName===e.name||p.e2Name===e.name);
 const extra=[];S.saints.forEach(p=>{[p.eName,p.e2Name].forEach(n=>{if(n&&!S.elders.some(e=>e.name===n)&&extra.indexOf(n)<0)extra.push(n)})});
 return `<section><h1>服事父老</h1><p class="lead">共 ${S.elders.length} 位。這裏的電話與 LINE ID，就是被推薦的一方看到的聯絡方式。</p></section>
 <section class="row"><button class="btn sm" data-act="elderform" data-n="">新增父老</button><span class="small">${isAdmin()?'要讓父老能登入瀏覽，請到「帳號與權限」把他的身分設成父老。':'父老要登入瀏覽，需要另外開通身分。'}</span></section>
 ${extra.length?`<section class="card"><h2>${ic('users','b')}聖徒填了、還不在名單的服事者</h2>${extra.map(n=>`<div class="todo"><span>${esc(n)}</span><button class="btn sm soft" data-act="elderform" data-n="" data-new="${esc(n)}">加入名單</button></div>`).join('')}</section>`:''}
 <ul class="rows">${S.elders.map(e=>{const sv=served(e),ac=S.accounts.filter(a=>a.elder===e.name);return `<li><div class="row between"><span class="whon">${esc(e.name)}${esc(e.title||'')}</span><span class="row">${e.phone?'':pill('warn','缺電話')}${isAdmin()?(ac.length?pill('ok','已有帳號'):pill('','還沒登入')):''}</span></div>
  <div class="row">${tags([e.hall,e.phone,e.line?'LINE：'+e.line:''])}</div>
  <div class="small">服事 ${sv.length} 位：${sv.map(p=>`<button class="btn link" data-open="${esc(p.id)}">${esc(p.id)}</button>`).join('、')||'（無）'}${e.note?'　備註：'+esc(e.note):''}</div>
  <div class="row"><button class="btn sm ghost" data-act="elderform" data-n="${esc(e.name)}">編輯</button><button class="btn sm danger" data-act="askdelelder" data-n="${esc(e.name)}">移出名單</button></div></li>`}).join('')}</ul>`;
};
function elderForm(name,preset){
 const e=S.elders.find(x=>x.name===name)||{name:preset||'',title:'弟兄',phone:'',line:'',hall:'',note:''};
 const inp=(id,l,v,ty)=>`<label class="lab" for="${id}">${l}</label><input id="${id}" type="${ty||'text'}" value="${esc(v||'')}">`;
 openModal(name?'編輯父老資料':'新增父老',inp('ef_name','姓名＊',e.name)+`<label class="lab" for="ef_title">稱呼</label><select id="ef_title"><option ${e.title==='弟兄'?'selected':''}>弟兄</option><option ${e.title==='姊妹'?'selected':''}>姊妹</option></select>`+inp('ef_phone','手機',e.phone,'tel')+inp('ef_line','LINE ID',e.line)+`<p class="hint">填了才會出現 LINE 聯絡鈕。登入 LINE 拿不到可以開啟聊天的連結，所以要請父老提供 LINE ID。</p>`+inp('ef_hall','會所',e.hall)+inp('ef_note','備註',e.note),
  `<button class="btn" type="button" data-act="saveelder" data-n="${esc(name)}">儲存</button>`);
}
VIEWS.accounts=()=>{
 const f=S.acq;if(!f.fresh&&!f.loading)setTimeout(loadAccts,0);
 const d=f.data,sm=d?d.summary:{total:S.accounts.length,both:0,google:0,line:0,active:0,revoked:0},items=d?d.items:[];
 const stat=(n,l)=>`<div class="card" style="padding:10px 14px;min-width:110px"><div class="small">${l}</div><b style="font-size:1.4em">${n}</b></div>`;
 const opt=(v,l,cur)=>`<option value="${v}" ${cur===v?'selected':''}>${l}</option>`;
 return `<section><h1>帳號與權限</h1><p class="lead">一個人只有一個帳號（1 人＝1 列）：Google 與 LINE 綁定後會自動合併。點「設定」決定他的身分，或對應到聖徒、父老。</p></section>
 <section class="row" style="gap:10px;flex-wrap:wrap">${stat(sm.total,'總人數（1 人＝1 列）')}${stat(sm.both,'雙向已綁定')}${stat(sm.google,'僅 Google')}${stat(sm.line,'僅 LINE')}${stat(sm.active,'使用中')}${stat(sm.revoked,'已停權')}</section>
 <section class="card"><h2>${ic('shield','b')}四種身分</h2><dl class="kv">${['saint','elder','manager','admin'].map(k=>`<dt>${ROLE_L[k]}（${S.accounts.filter(a=>a.role===k).length}）</dt><dd>${ROLE_D[k]}</dd>`).join('')}</dl></section>
 <div class="note">新登入的人一律先是「聖徒」。要讓他成為父老：把身分改成父老，並選他在父老名單上的名字。要請人幫忙管理資料：把身分改成管理者（建議請他用 Google 登入，匯出的試算表才能分享給他）。已有舊資料的聖徒：選他對應的聖徒編號，他登入後就能看到並修改自己那一筆。停權後這個帳號立刻不能使用，也不能再登入，可以隨時恢復。</div>
 <section class="row" style="gap:8px;flex-wrap:wrap"><input id="acq" data-acq="1" type="search" placeholder="搜尋姓名、Email、帳號編號、聖徒編號、父老" value="${esc(f.q)}" aria-label="搜尋帳號" style="min-width:220px;flex:1">
  <select data-accf="role" aria-label="身分篩選">${opt('','全部身分',f.role)}${['saint','elder','manager','admin'].map(k=>opt(k,ROLE_L[k],f.role)).join('')}</select>
  <select data-accf="bind" aria-label="綁定篩選">${opt('','全部綁定',f.bind)}${opt('both','雙向已綁定',f.bind)}${opt('google','僅 Google',f.bind)}${opt('line','僅 LINE',f.bind)}</select>
  <select data-accf="status" aria-label="權限篩選">${opt('','全部權限',f.status)}${opt('active','正常',f.status)}${opt('revoked','已停權',f.status)}</select></section>
 ${d?pager(d.total,f.page,ACC_PAGE,'accpage'):'<p class="small">載入中……</p>'}
 <ul class="rows">${items.map(a=>{const owner=a.protectedOwner||String(a.email||'').toLowerCase()===OWNER_MAIL,me=a.id===S.user.id;
  return `<li><div class="row between"><span class="row">${a.picture?`<img class="ava" src="${esc(a.picture)}" alt="" referrerpolicy="no-referrer">`:`<span class="ava">${esc((a.name||'?').slice(0,1))}</span>`}<b>${esc(a.name||'（沒有名稱）')}</b><span class="code">${esc(a.id)}</span></span><span class="row">${a.revoked?pill('no','已停權'):''}${pill(a.role==='admin'||a.role==='manager'?'talk':a.role==='elder'?'ok':'',ROLE_L[a.role]||a.role)}</span></div>
  <div class="row">${a.hasGoogle&&a.hasLine?pill('ok','Google ＋ LINE 雙向已綁定'):(a.hasGoogle?pill('','Google'):'')+(a.hasLine?pill('','LINE'):'')}${tags([a.email,a.saintId?'聖徒 '+a.saintId:'',a.elder?'父老 '+a.elder:'',a.mergedFrom?'合併來源 '+a.mergedFrom:''])}</div>
  <div class="small">首次登入 ${esc(a.first||'')}　最近登入 ${esc(a.last||'')}　登入 ${esc(a.count||0)} 次　活動 ${esc(a.actCount||0)} 次　最近活動 ${esc(a.lastAct||'（無）')}${a.note?'　備註：'+esc(a.note):''}</div>
  ${a.revoked?`<div class="small">停權時間 ${esc(a.revokedAt||'')}　操作者 ${esc(a.revokedBy||'')}　原因：${esc(a.revokedReason||'（未填）')}</div>`:''}
  <div class="row"><button class="btn sm ghost" data-act="acctform" data-id="${esc(a.id)}">設定</button><button class="btn sm ghost" data-act="acctlogs" data-id="${esc(a.id)}">使用紀錄</button>${a.revoked?`<button class="btn sm" data-act="askrestore" data-id="${esc(a.id)}">恢復權限</button>`:(me||owner?'':`<button class="btn sm danger" data-act="askrevoke" data-id="${esc(a.id)}">停權</button>`)}${me?'':`<button class="btn sm danger" data-act="askdelacct" data-id="${esc(a.id)}">刪除帳號</button>`}</div></li>`}).join('')||(d?'<li>沒有符合的帳號。</li>':'')}</ul>
 ${d&&d.total>ACC_PAGE?pager(d.total,f.page,ACC_PAGE,'accpage'):''}</section>`;
};
function userLogsModal(){
 const u=S.ul,d=u.data,a=acctOf(u.id)||{};
 const body=d?`<p class="small">${d.ids&&d.ids.length>1?'含合併前的舊帳號：'+esc(d.ids.slice(1).join('、'))+'。':''}登入 ${esc(a.count||0)} 次，活動 ${esc(a.actCount||0)} 次，最近活動 ${esc(a.lastAct||'（無）')}</p>${pager(d.total,u.page,LOG_PAGE,'ulpage')}<ul class="rows">${d.items.map(l=>`<li class="small"><b>${esc(l.time)}</b>　${esc(l.action)}${l.target?'　'+esc(l.target):''}${l.detail?'　'+esc(l.detail):''}${l.acct!==u.id?'　<span class="code">'+esc(l.acct)+'</span>':''}</li>`).join('')||'<li>還沒有紀錄。</li>'}</ul>`:'<p>載入中……</p>';
 openModal('使用紀錄：'+(a.name||u.id),body);
}
function acctForm(id){
 const a=acctOf(id);if(!a)return;
 openModal('設定帳號：'+(a.name||a.id),`<label class="lab" for="af_role">身分</label><select id="af_role">${['saint','elder','manager','admin'].map(k=>`<option value="${k}" ${a.role===k?'selected':''}>${ROLE_L[k]}</option>`).join('')}</select><p class="hint">聖徒：只看自己的資料。父老：瀏覽資料庫。管理者：管理全部聖徒與父老資料、匯出。站長：全部。</p>
  <label class="lab" for="af_elder">對應的父老（角色是父老時要選）</label><select id="af_elder"><option value="">（無）</option>${S.elders.map(e=>`<option ${a.elder===e.name?'selected':''}>${esc(e.name)}</option>`).join('')}</select>
  <label class="lab" for="af_saint">對應的聖徒資料</label><select id="af_saint"><option value="">（無）</option>${S.saints.map(p=>`<option value="${esc(p.id)}" ${a.saintId===p.id?'selected':''}>${esc(p.id)} ${esc(p.name||'（未填姓名）')}${esc(p.gender||'')} ${esc(String(p.birth||'').slice(0,4))}</option>`).join('')}</select>
  <label class="lab" for="af_note">備註</label><input id="af_note" type="text" value="${esc(a.note||'')}">`,
  `<button class="btn" type="button" data-act="saveacct" data-id="${esc(a.id)}">儲存</button>`);
}
VIEWS.weights=()=>{
 const st=S.wEdit||(S.wEdit=clone(S.set)),tot=Object.keys(W_LABEL).reduce((a,k)=>a+(+st.weights[k]||0),0);
 return `<section><h1>配對與設定</h1><p class="lead">調整後按最下面的「儲存設定」才會生效。</p></section>
 <section class="card"><h2>${ic('heart')}推薦開關</h2><div class="seg" role="group" aria-label="推薦開關"><button type="button" data-act="recopen" data-v="0" aria-pressed="${!st.recOpen}">先不開放</button><button type="button" data-act="recopen" data-v="1" aria-pressed="${!!st.recOpen}">開放給聖徒</button></div>
  <p class="small">不開放時，聖徒在「為我推薦」看到的是「準備中」；父老與您仍然看得到配對建議。</p></section>
 <section class="card"><h2>${ic('gear')}計分比重</h2>${Object.keys(W_LABEL).map(k=>`<div class="wrow"><label for="w_${k}">${W_LABEL[k]}</label><input type="range" id="w_${k}" data-w="${k}" min="0" max="30" value="${st.weights[k]}"><span id="wv_${k}">${st.weights[k]}</span></div>`).join('')}
  <p class="small">合計 <span id="wtot">${tot}</span>，系統會自動換算成百分比。</p><div><button class="btn sm ghost" data-act="wreset">還原預設值</button></div></section>
 <section class="card"><h2>${ic('list')}門檻</h2>
  <label class="lab" for="set_minPool">弟兄、姊妹各要累積幾位才開始推薦</label><input type="number" id="set_minPool" data-set="minPool" min="1" value="${esc(st.minPool)}">
  <label class="lab" for="set_minScore">契合度至少幾分才推薦</label><input type="number" id="set_minScore" data-set="minScore" min="0" max="100" value="${esc(st.minScore)}">
  <label class="lab" for="set_cap">每人最多同時有幾位推薦</label><input type="number" id="set_cap" data-set="cap" min="1" max="5" value="${esc(st.cap)}"><p class="hint">推薦是成對的。設上限是為了不讓同一位聖徒同時被推薦給太多人。</p></section>
 <div class="note" id="sim">${simulate(st)}</div>
 <section class="card"><h2>${ic('book')}首頁經節</h2><p class="small">顯示在登入頁與首頁。請貼上恢復本原文與出處；留空就不顯示。</p>
  <label class="lab" for="set_verseText">經文</label><textarea id="set_verseText" data-set="verseText" rows="3">${esc(st.verseText||'')}</textarea>
  <label class="lab" for="set_verseRef">出處</label><input type="text" id="set_verseRef" data-set="verseRef" value="${esc(st.verseRef||'')}" placeholder="例：詩一二七1"></section>
 <section class="card"><h2>${ic('shield','b')}站長與登入設定</h2>
  <label class="lab" for="set_adminEmails">站長的 Google 帳號（Email，多位用逗號分開）</label><input type="text" id="set_adminEmails" data-set="adminEmails" value="${esc(st.adminEmails||'')}"><p class="hint">用這些 Google 帳號登入的人就是站長。要讓 LINE 也是站長：先用 Google 登入，再到右上角「我的帳號」加綁 LINE。</p>
  <dl class="kv small"><dt>Google 登入代號</dt><dd>${esc(st.googleClientId||'（未設定）')}</dd><dt>LINE 登入代號</dt><dd>${esc(st.lineChannelId||'（未設定）')}</dd></dl></section>
 <section class="card"><h2>${ic('list')}一定不推薦的情形</h2><ul class="plain"><li>同為弟兄或同為姊妹。</li><li>任一方不在「開放推薦中」，或父老還沒確認。</li><li>年齡差超出任一方填的範圍。</li><li>符合任一方勾選的「不能接受」。</li><li>任一方按過「這次先不考慮」。</li></ul>
  <p class="small">「條件」每少一項，分數打八八折，最低五折；「更好的條件」每多一項加 2 分。雙方各算一次取幾何平均，全體一起配對，分數高的先配成一對。</p></section>
 <div class="savebar"><span class="small">${S.wDirty?'有還沒儲存的修改':'設定已儲存'}</span><button class="btn sm" data-act="savesettings">儲存設定</button></div>`;
};
VIEWS.logs=()=>{
 const f=S.lg;if(!f.fresh&&!f.loading)setTimeout(loadLogs,0);
 const d=f.data,acts=d?d.actions:[];
 return `<section><h1>操作紀錄</h1><p class="lead">誰在什麼時候登入、看了或改了什麼，都記在這裏${d?'（共 '+d.total+' 筆，沒有筆數上限）':''}。紀錄只寫改了哪些欄位，不寫內容。</p></section>
 <section class="row" style="gap:8px;flex-wrap:wrap"><input id="lgq" data-lgq="1" type="search" placeholder="搜尋姓名、帳號、內容" value="${esc(f.q)}" aria-label="搜尋紀錄" style="min-width:220px;flex:1"><select id="lf" data-lf="1" aria-label="篩選動作"><option value="">全部動作</option>${acts.map(a=>`<option ${f.action===a?'selected':''}>${esc(a)}</option>`).join('')}</select></section>
 ${d?pager(d.total,f.page,LOG_PAGE,'lgpage'):'<p class="small">載入中……</p>'}
 <section class="card" style="padding:8px 10px"><div class="tw"><table><thead><tr><th>時間</th><th>誰</th><th>動作</th><th>對象</th><th>內容</th></tr></thead><tbody>${(d?d.items:[]).map(l=>`<tr><td class="nw">${esc(l.time)}</td><td class="nw">${esc(l.name||'')}<span class="small"> ${esc(l.acct||'')}</span></td><td class="nw">${esc(l.action)}</td><td class="nw">${esc(l.target||'')}</td><td>${esc(l.detail||'')}</td></tr>`).join('')||`<tr><td colspan="5">${d?'沒有符合的紀錄。':'載入中……'}</td></tr>`}</tbody></table></div></section>
 ${d&&d.total>LOG_PAGE?pager(d.total,f.page,LOG_PAGE,'lgpage'):''}`;
};
const VIS_L={'':'所有父老（姓名隱藏）',t:'只有信託父老與管理者',age:'其他父老只看到年次與年齡',pub:'會顯示給被推薦的一方',photo:'本人決定是否開放'};
VIEWS.fields=()=>`<div><button class="btn sm ghost" data-go="${isAdmin()?'admin':'visib'}">${isAdmin()?'回總覽':'回公開設定'}</button></div><section><h1>欄位說明</h1><p class="lead">共 ${FIELDS.length} 欄，其中 ${FIELDS.filter(f=>f.req).length} 欄必填，分成 ${STEPS.length} 步。</p></section>
 ${STEPS.map((s,i)=>`<section class="card"><h2>${i+1}　${s.t}</h2><div class="tw"><table class="wide"><thead><tr><th>欄位</th><th>必填</th><th>誰看得到</th><th>配對用途</th></tr></thead><tbody>${s.f.map(f=>`<tr><td>${f.ty==='check'?'勾選：'+f.l.slice(0,14)+'……':f.l}</td><td class="nw">${f.req?'<b class="req">必填</b>':'選填'}</td><td>${f.ty==='check'?'':VIS_L[visOf(f)]}</td><td>${f.use||''}</td></tr>`).join('')}</tbody></table></div></section>`).join('')}`;

// 公開設定：其他父老在資料庫看得到哪些欄位
const VIS_FIXED=['name','phone','lineId','health','healthNote','filler'];
function visDefault(){const o={};FIELDS.forEach(f=>{if(f.k in S.set.vis)o[f.k]=VIS_FIXED.indexOf(f.k)>=0?'t':f.k==='birth'?'age':''});return o}
VIEWS.visib=()=>{
 const v=S.vEdit||(S.vEdit=clone(S.set.vis)),hid=FIELDS.filter(f=>(f.k in v)&&VIS_FIXED.indexOf(f.k)<0&&v[f.k]==='t').length;
 const row=f=>{
  const name=esc(f.l.replace(/（.*?）/g,''));
  if(f.ty==='check')return '';
  if(f.vis==='pub')return `<tr><td>${name}</td><td class="small">父老的聯絡方式：所有父老和被推薦的一方都看得到</td></tr>`;
  if(f.ty==='photos'||f.k==='photoShare')return `<tr><td>${name}</td><td class="small">由聖徒本人決定</td></tr>`;
  if(VIS_FIXED.indexOf(f.k)>=0)return `<tr><td>${name}</td><td class="small">一律不公開</td></tr>`;
  if(f.k==='gender')return `<tr><td>${name}</td><td class="small">一律顯示（資料庫靠它分弟兄、姊妹）</td></tr>`;
  return `<tr><td><label for="vis_${f.k}">${name}</label></td><td><select id="vis_${f.k}" data-vis="${f.k}" style="min-height:38px"><option value="" ${v[f.k]===''?'selected':''}>看得到</option>${f.k==='birth'?`<option value="age" ${v[f.k]==='age'?'selected':''}>只看到年次</option>`:''}<option value="t" ${v[f.k]==='t'?'selected':''}>看不到</option></select></td></tr>`};
 return `<section><h1>公開設定</h1><p class="lead">決定每一欄資料要不要開放給名單上的其他父老。按最下面的「儲存」才會生效。</p></section>
 <section class="card"><h2>${ic('shield','g')}不會變的三件事</h2><ul class="plain"><li>聖徒本人和他信託的父老，看得到他的全部資料。</li><li>被推薦的一方只看得到父老的姓名與電話，其他一概看不到。</li><li>姓名、電話、LINE 和健康資料，不開放給其他父老。</li></ul>
  <p class="small">目前有 ${hid} 欄設成其他父老「看不到」（只有信託父老看得到）。設成不公開的欄位，父老入口的配對試算也用不到它，試算結果會比較粗略；聖徒看到的「為我推薦」不受影響。</p>
  <div class="row"><button class="btn sm ghost" data-act="vreset">全部還原成預設</button><button class="btn sm ghost" data-go="fields">看欄位說明</button></div></section>
 ${STEPS.map((s,i)=>`<section class="card"><h2>${i+1}　${s.t}</h2><div class="tw"><table class="wide vist"><thead><tr><th>欄位</th><th>其他父老</th></tr></thead><tbody>${s.f.map(row).join('')}</tbody></table></div></section>`).join('')}
 <div class="savebar"><span class="small" id="visState">${S.vDirty?'有還沒儲存的修改':'設定已儲存'}</span><button class="btn sm" data-act="savevis">儲存</button></div>`;
};

function exportCsv(){
 const cols=[['id','編號'],['status','狀態'],['verified','父老確認']].concat(FIELDS.filter(f=>f.ty!=='check'&&f.ty!=='photos').map(f=>[f.k,f.l.replace(/（.*?）/g,'')]),[['note','服事者備註'],['flag','需確認事項'],['src','資料來源'],['updated','最後更新']]);
 const cell=v=>{v=Array.isArray(v)?v.join('、'):v===true?'是':v===false?'否':v==null?'':String(v);if(/^[\s\u0000-\u001f]*[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 const rows=[cols.map(c=>cell(c[1])).join(',')].concat(S.saints.map(p=>cols.map(c=>cell(c[0]==='status'?STATUS[p.status]:p[c[0]])).join(',')));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv'}));a.download='適婚聖徒資料_'+stamp(new Date()).slice(0,10).replace(/\//g,'')+'.csv';document.body.appendChild(a);a.click();a.remove();
}
async function adminAct(d,t){
 const v=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
 switch(d.act){
  case 'askadmindelphoto':ask('刪除這張照片','刪除後無法復原，本人也看不到這張照片了。確定要刪除嗎？','admindelphoto','確定刪除',`data-sid="${esc(d.sid)}" data-pid="${esc(d.pid)}"`);break;
  case 'admindelphoto':{const j=await api('adminDeletePhoto',{id:d.sid,pid:d.pid}),i=S.saints.findIndex(x=>x.id===d.sid);if(i>=0)S.saints[i].photos=j.saint.photos;S.photos[d.sid]=(S.photos[d.sid]||[]).filter(x=>x.pid!==d.pid);$('#modal').hidden=true;render();toast('已刪除這張照片。');break}
  case 'af':S.aflt.f=d.f;S.sel=null;if(S.view!=='saints')go('saints');else render();break;
  case 'newsaint':S.from='saints';startEdit('admin',null);S.view='form';render();window.scrollTo(0,0);break;
  case 'editsaint':startEdit('admin',S.saints.find(x=>x.id===d.id));S.view='form';render();window.scrollTo(0,0);break;
  case 'canceledit':{const id=S.edit&&S.edit.id;S.edit=null;S.editMode='';S.dirty=false;if(id){S.sel=id;S.view='saint'}else S.view='saints';render();window.scrollTo(0,0);break}
  case 'setverify':{const j=await api('adminSaveSaint',{saint:{id:d.id,verified:d.v==='1'}});Object.assign(S.saints.find(x=>x.id===d.id),j.saint);decorate();render();toast(d.v==='1'?'已確認，這位列入名單。':'已改回未確認。');refreshLogs();break}
  case 'askdel':ask('刪除 '+d.id,'刪除後無法復原，試算表裏的這一列也會移除。確定要刪除嗎？','del','確定刪除',`data-id="${esc(d.id)}"`);break;
  case 'del':await api('adminDeleteSaint',{id:d.id});S.saints=S.saints.filter(x=>x.id!==d.id);$('#modal').hidden=true;S.sel=null;S.view='saints';render();toast('已刪除 '+d.id);refreshLogs();break;
  case 'elderform':elderForm(d.n,d.new);break;
  case 'saveelder':{const j=await api('adminSaveElder',{elder:{name:v('ef_name'),title:v('ef_title'),phone:v('ef_phone'),line:v('ef_line'),hall:v('ef_hall'),note:v('ef_note')},oldName:d.n});$('#modal').hidden=true;applyAdmin(await api('adminAll'));render();toast('已儲存父老資料。');break}
  case 'askdelelder':ask('移出名單：'+d.n,'這位父老會從名單移除，他的帳號也不能再瀏覽資料庫。聖徒資料裏填的服事者姓名不會變。','delelder','確定移出',`data-n="${esc(d.n)}"`);break;
  case 'delelder':applyAdmin(await api('adminDeleteElder',{name:d.n}));$('#modal').hidden=true;render();toast('已移出名單。');refreshLogs();break;
  case 'acctform':acctForm(d.id);break;
  case 'accpage':S.acq.page=Math.max(0,+d.p);S.acq.fresh=false;render();break;
  case 'lgpage':S.lg.page=Math.max(0,+d.p);S.lg.fresh=false;render();break;
  case 'acctlogs':S.ul={id:d.id,page:0,data:null};userLogsModal();loadUserLogs();break;
  case 'ulpage':S.ul.page=Math.max(0,+d.p);loadUserLogs();break;
  case 'askrevoke':{const a=acctOf(d.id)||{};openModal('停權帳號：'+(a.name||d.id),`<p>停權後這個帳號立刻不能使用，也不能再用 Google 或 LINE 登入；可以隨時恢復。</p><label class="lab" for="rv_reason">停權原因</label><input id="rv_reason" type="text" maxlength="200">`,`<button class="btn danger" type="button" data-act="dorevoke" data-id="${esc(d.id)}">確定停權</button>`);break}
  case 'dorevoke':{const j=await api('adminRevokeAccount',{id:d.id,reason:v('rv_reason')});S.accounts=j.accounts||S.accounts;S.acq.fresh=false;$('#modal').hidden=true;render();toast('已停權這個帳號。');refreshLogs();break}
  case 'askrestore':ask('恢復權限：'+d.id,'恢復後這個帳號可以重新登入使用。','dorestore','確定恢復',`data-id="${esc(d.id)}"`);break;
  case 'dorestore':{const j=await api('adminRestoreAccount',{id:d.id});S.accounts=j.accounts||S.accounts;S.acq.fresh=false;$('#modal').hidden=true;render();toast('已恢復權限。');refreshLogs();break}
  case 'saveacct':{const j=await api('adminSaveAccount',{id:d.id,role:v('af_role'),elder:v('af_elder'),saintId:v('af_saint'),note:v('af_note')});$('#modal').hidden=true;applyAdmin(await api('adminAll'));S.acq.fresh=false;render();toast('已儲存帳號設定。');break}
  case 'askdelacct':ask('刪除帳號 '+d.id,'這個人下次登入會變成新的帳號。他填的聖徒資料不會被刪除。','delacct','確定刪除',`data-id="${esc(d.id)}"`);break;
  case 'delacct':applyAdmin(await api('adminDeleteAccount',{id:d.id}));S.acq.fresh=false;$('#modal').hidden=true;render();toast('已刪除帳號。');refreshLogs();break;
  case 'recopen':S.wEdit.recOpen=d.v==='1';S.wDirty=true;render();break;
  case 'wreset':S.wEdit.weights=clone(W_DEFAULT);S.wDirty=true;render();break;
  case 'savesettings':{const j=await api('adminSaveSettings',{settings:S.wEdit});S.set=j.settings;S.wEdit=null;S.wDirty=false;S.pub={verseText:S.set.verseText,verseRef:S.set.verseRef};render();toast('設定已儲存。');refreshLogs();break}
  case 'export':exportCsv();toast('已下載。這個檔案有個人資料，請妥善保管。');break;
  case 'asksheet':openModal('匯出成 Google 試算表',`<p>會另外建立一份新的 Google 試算表，放進全部 ${S.saints.length} 筆聖徒資料和 ${S.elders.length} 位父老（不含照片）。</p><p class="small">${isAdmin()?'試算表會存在您的 Google 雲端硬碟。':'試算表會以「只能檢視」分享到您登入用的 Google 帳號，Google 會寄一封通知信給您。'}裏面有姓名、電話和健康資料，請不要轉傳；用完可以直接刪掉，不影響網站。</p>`,'<button class="btn" type="button" data-act="dosheet">建立試算表</button>');break;
  case 'dosheet':{t.disabled=true;t.textContent='建立中……';try{const j=await api('exportSheet');openModal('試算表建好了',`<p>已匯出 ${S.saints.length} 筆聖徒資料和 ${S.elders.length} 位父老。</p><p><a class="btn" href="${esc(safeSheetUrl(j.url))}" target="_blank" rel="noopener">開啟試算表</a></p><p class="small">這是匯出當下的一份副本，之後網站上的修改不會同步過去。</p>`);refreshLogs()}catch(e){openModal('沒有匯出成功',`<p>${esc(e.message)}</p><p class="small">也可以改按「下載 CSV」，再用 Google 試算表開啟。</p>`)}break}
  case 'xone':{const p=S.saints.find(x=>x.id===d.id);if(!p)break;const lab=t.textContent;t.disabled=true;t.textContent='製作中……';
   try{await api('logExport',{id:p.id,kind:d.kind});if(!window.EXPORT)await loadScript('export.js?v='+VERSIONS[0][0]);
    let ph=[];if(p.photos&&p.photos.length){ph=S.photos[p.id]||(S.photos[p.id]=(await api('photos',{id:p.id})).photos)}
    await EXPORT.run(d.kind,p,ph);toast('已下載。這個檔案有個人資料，請妥善保管。');refreshLogs()}catch(e){toast(e.message||'匯出沒有成功，請再試一次。')}
   t.disabled=false;t.textContent=lab;break}
  case 'vreset':S.vEdit=visDefault();S.vDirty=true;render();break;
  case 'savevis':{const j=await api('saveVisibility',{vis:S.vEdit});S.set.vis=j.vis;S.vEdit=null;S.vDirty=false;render();toast('公開設定已儲存。');refreshLogs();break}
 }
}
function adminInput(t,d){
 if(d.acq){S.acq.q=t.value;S.acq.page=0;S.acq.fresh=false;clearTimeout(acqTimer);acqTimer=setTimeout(()=>{if(S.view==='accounts')loadAccts()},300);return}
 if(d.lgq){S.lg.q=t.value;S.lg.page=0;S.lg.fresh=false;clearTimeout(lgTimer);lgTimer=setTimeout(()=>{if(S.view==='logs')loadLogs()},300);return}
 if(d.aq){S.aflt.q=t.value;const keep=t.selectionStart;render();const q=$('#aq');q.focus();try{q.setSelectionRange(keep,keep)}catch(_){}return}
 if(d.w&&S.wEdit){S.wEdit.weights[d.w]=+t.value;S.wDirty=true;$('#wv_'+d.w).textContent=t.value;$('#wtot').textContent=Object.keys(W_LABEL).reduce((a,k)=>a+(+S.wEdit.weights[k]||0),0);$('#sim').textContent=simulate(S.wEdit);return}
 if(d.set&&S.wEdit){S.wEdit[d.set]=t.type==='number'?Math.max(d.set==='cap'?1:0,+t.value||0):t.value;S.wDirty=true;if(t.type==='number')$('#sim').textContent=simulate(S.wEdit)}
}
function adminChange(t){
 if(t.dataset.setstatus){const id=t.dataset.setstatus;api('adminSaveSaint',{saint:{id:id,status:t.value}}).then(j=>{Object.assign(S.saints.find(x=>x.id===id),j.saint);decorate();render();toast('狀態已改為「'+STATUS[t.value]+'」');refreshLogs()}).catch(e=>toast(e.message))}
 if(t.dataset.lf){S.lg.action=t.value;S.lg.page=0;S.lg.fresh=false;render()}
 if(t.dataset.accf){S.acq[t.dataset.accf]=t.value;S.acq.page=0;S.acq.fresh=false;render()}
 if(t.dataset.moveto&&t.value){const id=t.dataset.moveto,to=t.value;api('adminSaveSaint',{saint:{id:id,eName:to}}).then(j=>{Object.assign(S.saints.find(x=>x.id===id),j.saint);decorate();render();toast('已轉給 '+to+' 服事。');refreshLogs()}).catch(e=>{toast(e.message);render()})}
 if(t.dataset.vis&&S.vEdit){S.vEdit[t.dataset.vis]=t.value;S.vDirty=true;const b=$('#visState');if(b)b.textContent='有還沒儲存的修改'}
}
