const vm=require('vm'),fs=require('fs'),assert=require('assert');
const ctx=vm.createContext({console,JSON,Math,Date,parseInt,parseFloat,isNaN,Object,Array,String,Error});
for(const f of ['core.js','server.js','demo.js'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f,'utf8'),ctx,{filename:f});
const env={verifyGoogle:t=>JSON.parse(t),verifyLine:t=>JSON.parse(t),now:()=>Date.now(),uuid:()=>Math.random().toString(36).slice(2),sha256:s=>'h'+s.length+s.slice(0,12),stamp:()=>'2026/12/24 17:00',sheetUrl:'URL'};
ctx.env=env;
const db=vm.runInContext('memDb(demoSeed())',ctx);
const call=q=>JSON.parse(JSON.stringify(vm.runInContext('handle',ctx)(db,env,q)));
const login=(p,who)=>call({action:'login',provider:p,token:JSON.stringify(who)});
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++};
// 1 聖徒
const s=login('line',{sub:'d-saint',name:'方以安'});ok(s.ok&&s.user.role==='saint','saint login');
const mp=call({action:'myProfile',session:s.session});ok(mp.saint.id==='S001'&&mp.saint.name==='方以安','own profile');
ok(!('flag' in mp.saint)&&!('acct' in mp.saint)&&!('src' in mp.saint),'own view hides admin fields');
for(const a of ['elderData','adminAll','adminSaveSaint','adminDeleteSaint','adminSaveElder','adminDeleteElder','adminSaveAccount','adminDeleteAccount','adminSaveSettings','elderVerify','elderNote'])ok(call({action:a,session:s.session,id:'S002',saint:{id:'S002',name:'X'}}).error==='FORBIDDEN','saint forbidden '+a);
// 推薦只含父老資訊
const rc=call({action:'myRecs',session:s.session});ok(rc.state==='ok'&&rc.list.length===3,'recs ok '+rc.state);
rc.list.forEach(m=>ok(Object.keys(m).sort().join()===['code','eHall','eLine','eName','ePhone','eTitle','same','score'].sort().join(),'rec keys only elder: '+Object.keys(m)));
ok(!JSON.stringify(rc).match(/高承恩|游頌恩|柯以諾|葉信宏|0900-100/),'recs leak no saint names/phones');
// 不能改別人的資料或系統欄位
const sv=call({action:'saveMyProfile',session:s.session,data:{id:'S002',name:'方以安改',verified:false,flag:'hack',acct:'A001',src:'x',note:'n',height:'164',life:'bad',must:['穩定聚會',5]}});
ok(sv.saint.id==='S001'&&sv.saint.name==='方以安改'&&sv.saint.height===164&&Array.isArray(sv.saint.life)&&sv.saint.life.length===0&&sv.saint.must.length===1,'clean types');
const all0=db.saints();ok(all0.find(x=>x.id==='S002').name==='許心慈','other saint untouched');
const me0=all0.find(x=>x.id==='S001');ok(me0.verified===true&&me0.flag===''&&me0.acct==='A003'&&me0.src==='示範資料'&&me0.note==='','system fields untouched');
// 換父老 → 重新確認
const sv2=call({action:'saveMyProfile',session:s.session,data:{eName:'王恩典'}});ok(sv2.saint.verified===false,'elder change resets verify');
// 2 新使用者
const nu=login('line',{sub:'brand-new',name:'新人'});ok(nu.user.role==='saint'&&!nu.user.saintId,'new user');
ok(call({action:'myProfile',session:nu.session}).saint===null,'no profile yet');
const np=call({action:'saveMyProfile',session:nu.session,data:{name:'新人甲',gender:'弟兄'}});ok(np.saint.id==='S017'&&np.saint.verified===false,'new profile id '+np.saint.id);
ok(call({action:'myRecs',session:nu.session}).state==='incomplete','new recs incomplete');
// 3 父老
const e=login('line',{sub:'d-elder',name:'王恩典'});ok(e.user.role==='elder','elder login');
const ed=call({action:'elderData',session:e.session});
const mine=ed.saints.filter(x=>x._mine),oth=ed.saints.filter(x=>!x._mine);ok(mine.length>=4&&oth.length>5,'elder lists '+mine.length+'/'+oth.length);
oth.forEach(o=>{for(const k of ['name','phone','lineId','health','healthNote','filler','flag','acct','src','ts','elderRaw','skip','consentAt','photoShare','eAgree','consent'])ok(!(k in o),'elder view hides '+k);ok(String(o.birth).length===4,'birth year only')});
ok(mine.every(m=>m.name)&&mine.every(m=>!('flag' in m)),'mine full but no admin fields');
ok(!ed.saints.some(x=>!x._mine&&(!x.verified||x.status==='pause')),'unverified/paused hidden from other elders');
ok(call({action:'adminAll',session:e.session}).error==='FORBIDDEN','elder not admin');
ok(call({action:'elderVerify',session:e.session,id:oth[0].id}).error==='FORBIDDEN','elder verify other forbidden');
const pend=mine.find(m=>!m.verified);ok(pend&&call({action:'elderVerify',session:e.session,id:pend.id}).ok,'elder verify own');
// 4 站長
const g=login('google',{sub:'someone',name:'路人',email:'other@example.com'});ok(g.user.role==='saint','non-admin google is saint');
const a=login('google',{sub:'d-admin',name:'示範站長',email:'demo-admin@example.com'});ok(a.user.role==='admin','admin login');
const aa=call({action:'adminAll',session:a.session});ok(aa.saints.length===17&&aa.elders.length===4&&aa.accounts.length>=5&&aa.sheetUrl==='URL','adminAll');
const up=call({action:'adminSaveSaint',session:a.session,saint:{id:'S002',status:'talk'}});ok(up.saint.status==='talk'&&up.saint.name==='許心慈','partial update');
const nw=call({action:'adminSaveSaint',session:a.session,saint:{name:'代填',gender:'姊妹',birth:'1995'}});ok(nw.saint.id==='S018'&&nw.saint.verified===true&&nw.saint.src==='站長代填','admin create');
ok(call({action:'adminDeleteSaint',session:a.session,id:'S018'}).ok&&!db.saints().some(x=>x.id==='S018'),'admin delete');
const re=call({action:'adminSaveElder',session:a.session,elder:{name:'王恩典改',title:'弟兄',phone:'0911'},oldName:'王恩典'});ok(re.ok&&db.saints().some(x=>x.eName==='王恩典改')&&!db.saints().some(x=>x.eName==='王恩典')&&db.accounts().find(x=>x.id==='A002').elder==='王恩典改','elder rename propagates');
ok(call({action:'adminSaveAccount',session:a.session,id:'A001',role:'saint'}).error==='INVALID','cannot demote self');
const sa=call({action:'adminSaveAccount',session:a.session,id:nu.user.id,role:'elder',elder:'林信實'});ok(sa.ok&&sa.accounts.find(x=>x.id===nu.user.id).role==='elder','set role');
ok(call({action:'elderData',session:nu.session}).ok,'promoted elder can browse');
const ss=call({action:'adminSaveSettings',session:a.session,settings:{recOpen:false,cap:2,weights:{age:30},adminEmails:'demo-admin@example.com',verseText:'T',verseRef:'R'}});ok(ss.ok&&ss.settings.recOpen===false&&ss.settings.cap===2&&ss.settings.weights.age===30&&ss.settings.weights.fun===8,'settings saved');
ok(call({action:'adminSaveSettings',session:a.session,settings:{adminEmails:'x@y.z'}}).error==='INVALID','cannot lock self out');
ok(call({action:'myRecs',session:s.session}).state==='closed','recs closed after switch off');
ok(call({action:'publicInfo'}).verseText==='T','public info');
// 5 綁定
const b=call({action:'login',provider:'google',token:JSON.stringify({sub:'g-of-saint',name:'方',email:'fang@example.com'}),session:s.session});ok(b.user.id===s.user.id&&b.user.hasGoogle&&b.user.hasLine,'bind google to line account');
// 6 登入失效
ok(call({action:'me',session:'nope'}).error==='SESSION_EXPIRED','bad session');ok(call({action:'me'}).error==='SESSION_EXPIRED','no session');
ok(call({action:'logout',session:g.session}).ok&&call({action:'me',session:g.session}).error==='SESSION_EXPIRED','logout');
ok(db.logs(999).length>15,'logs written '+db.logs(999).length);
ok(!JSON.stringify(db.logs(999)).match(/0900-100|163|教育研究所/),'logs carry no field values');
// 照片：只有本人、信託父老、站長看得到；本人選「開放給所有父老」時其他父老才看得到
{
 const db2=vm.runInContext('memDb(demoSeed())',ctx),h=vm.runInContext('handle',ctx);
 const c2=q=>JSON.parse(JSON.stringify(h(db2,env,q)));
 const lg=(p,who)=>c2({action:'login',provider:p,token:JSON.stringify(who)});
 const J=k=>'data:image/jpeg;base64,'+String(k).repeat(3000);
 const me=lg('line',{sub:'d-saint',name:'方以安'}),el=lg('line',{sub:'d-elder',name:'王恩典'}),ad=lg('google',{sub:'d-admin',name:'示範站長',email:'demo-admin@example.com'}),nw=lg('line',{sub:'brand-new-2',name:'新人二'});
 ok(c2({action:'addMyPhoto',session:me.session,data:'data:image/png;base64,AAAA'}).error==='INVALID','png rejected');
 ok(c2({action:'addMyPhoto',session:me.session,data:'data:image/jpeg;base64,<script>'}).error==='INVALID','non-base64 rejected');
 ok(c2({action:'addMyPhoto',session:me.session,data:'data:image/jpeg;base64,'+'A'.repeat(500000)}).error==='INVALID','oversize rejected');
 ok(c2({action:'addMyPhoto',data:J('A')}).error==='SESSION_EXPIRED','photo needs login');
 const p1=c2({action:'addMyPhoto',session:me.session,data:J('A')});ok(p1.ok&&p1.saint.id==='S001'&&p1.saint.photos.length===1&&p1.pid===p1.saint.photos[0],'first photo');
 c2({action:'addMyPhoto',session:me.session,data:J('B')});const p3=c2({action:'addMyPhoto',session:me.session,data:J('C')});ok(p3.saint.photos.length===3,'three photos');
 ok(c2({action:'addMyPhoto',session:me.session,data:J('D')}).error==='INVALID','fourth photo rejected');
 const mine=c2({action:'photos',session:me.session,id:'S001'});ok(mine.ok&&mine.photos.length===3&&mine.photos[0].data===J('A')&&mine.photos[2].data===J('C'),'owner reads photos back intact');
 ok(c2({action:'photos',session:nw.session,id:'S001'}).error==='FORBIDDEN','another saint cannot see photos');
 ok(c2({action:'photos',id:'S001'}).error==='SESSION_EXPIRED','photos need login');
 ok(c2({action:'adminDeletePhoto',session:me.session,id:'S001',pid:p1.pid}).error==='FORBIDDEN','saint cannot use admin delete');
 // 存檔不會改到照片清單
 const sv=c2({action:'saveMyProfile',session:me.session,data:{hobby:'爬山',photos:['HACK'],photoShare:''}});ok(sv.ok&&sv.saint.photos.length===3&&sv.saint.photos.indexOf('HACK')<0,'profile save cannot forge photo list');
 const s1=db2.saints().find(x=>x.id==='S001'),own1=s1.eName==='王恩典'||s1.e2Name==='王恩典';
 const other=db2.saints().find(x=>x.eName!=='王恩典'&&x.e2Name!=='王恩典'&&x.verified&&x.status!=='pause'&&x.id!=='S001');
 ok(!!other,'found a saint of another elder');
 db2.savePhoto('PX1',other.id,J('X'));other.photos=['PX1'];other.photoShare='不公開';
 ok(c2({action:'photos',session:el.session,id:other.id}).error==='FORBIDDEN','other elder blocked when not shared');
 let ed2=c2({action:'elderData',session:el.session}).saints.find(x=>x.id===other.id);ok(ed2&&!('photos' in ed2)&&!('photoShare' in ed2)&&!('name' in ed2),'elder list hides unshared photos');
 other.photoShare='開放給所有父老';
 const sh=c2({action:'photos',session:el.session,id:other.id});ok(sh.ok&&sh.photos.length===1&&sh.photos[0].data===J('X'),'shared photos visible to listed elders');
 ed2=c2({action:'elderData',session:el.session}).saints.find(x=>x.id===other.id);ok(ed2.photos.join()==='PX1'&&!('name' in ed2)&&!('phone' in ed2),'elder list shows shared photo ids without name');
 ok(c2({action:'photos',session:nw.session,id:other.id}).error==='FORBIDDEN','shared photos still hidden from saints');
 other.status='pause';ok(c2({action:'photos',session:el.session,id:other.id}).error==='FORBIDDEN','paused saint photos hidden from other elders');other.status='open';
 if(own1)ok(c2({action:'photos',session:el.session,id:'S001'}).photos.length===3,'trusted elder sees photos');
 ok(c2({action:'photos',session:ad.session,id:'S001'}).photos.length===3,'admin sees photos');
 ok(c2({action:'deleteMyPhoto',session:me.session,pid:'PX1'}).error==='NOT_FOUND','cannot delete another saint photo');
 const d1=c2({action:'deleteMyPhoto',session:me.session,pid:p1.pid});ok(d1.ok&&d1.saint.photos.length===2&&db2.photosOf('S001').length===2,'delete own photo');
 const d2=c2({action:'adminDeletePhoto',session:ad.session,id:'S001',pid:d1.saint.photos[0]});ok(d2.ok&&db2.photosOf('S001').length===1,'admin delete photo');
 const n1=c2({action:'addMyPhoto',session:nw.session,data:J('N')});ok(n1.ok&&n1.saint.photos.length===1&&c2({action:'me',session:nw.session}).user.saintId===n1.saint.id,'photo before profile creates the record');
 c2({action:'deleteMyProfile',session:nw.session});ok(db2.photosOf(n1.saint.id).length===0,'deleting profile deletes photos');
 c2({action:'adminDeleteSaint',session:ad.session,id:other.id});ok(db2.photosOf(other.id).length===0,'admin deleting a saint deletes photos');
 const lg2=JSON.stringify(db2.logs(999));ok(/新增照片/.test(lg2)&&/刪除照片/.test(lg2)&&!/base64/.test(lg2),'photo logs carry no image data');
}
let tgt2;
// 管理者：能管聖徒與父老資料、公開設定、匯出；拿不到帳號、紀錄、站長設定
{
 const db3=vm.runInContext('memDb(demoSeed())',ctx),h=vm.runInContext('handle',ctx);
 const c3=q=>JSON.parse(JSON.stringify(h(db3,env,q)));
 const lg=(p,who)=>c3({action:'login',provider:p,token:JSON.stringify(who)});
 const ad=lg('google',{sub:'d-admin',name:'示範站長',email:'demo-admin@example.com'}),sa=lg('line',{sub:'d-saint',name:'方以安'}),el=lg('line',{sub:'d-elder',name:'王恩典'});
 let mg=lg('google',{sub:'g-mgr',name:'管理弟兄',email:'mgr@example.com'});ok(mg.user.role==='saint','new google user starts as saint');
 ok(c3({action:'adminSaveAccount',session:mg.session,id:mg.user.id,role:'manager'}).error==='FORBIDDEN','cannot promote self');
 ok(c3({action:'adminSaveAccount',session:ad.session,id:mg.user.id,role:'manager'}).ok,'admin sets manager role');
 ok(c3({action:'me',session:mg.session}).user.role==='manager','role is manager');
 const all=c3({action:'adminAll',session:mg.session});
 ok(all.ok&&all.saints.length>10&&all.elders.length>0&&all.accounts.length===0&&all.logs.length===0&&all.sheetUrl===''&&!('adminEmails' in all.settings)&&!('googleClientId' in all.settings)&&all.settings.vis.name==='t','manager data load has no accounts, logs or owner settings');
 for(const a of ['adminSaveAccount','adminDeleteAccount','adminSaveSettings'])ok(c3({action:a,session:mg.session,id:'A003',role:'elder',settings:{adminEmails:'x@y'}}).error==='FORBIDDEN','manager blocked from '+a);
 for(const [who,nm] of [[sa,'saint'],[el,'elder']])for(const a of ['adminAll','saveVisibility','exportSheet','logExport','adminSaveSaint','adminDeleteSaint','adminSaveElder','adminDeleteElder','adminDeletePhoto'])ok(c3({action:a,session:who.session,id:'S002',saint:{id:'S002'},elder:{name:'X'},vis:{edu:'t'}}).error==='FORBIDDEN',nm+' blocked from '+a);
 const tgt=all.saints.find(x=>x.eName!=='王恩典'&&x.e2Name!=='王恩典'&&x.verified&&x.status==='open'&&x.edu);
 const sv=c3({action:'adminSaveSaint',session:mg.session,saint:Object.assign({},tgt,{jobTitle:'管理者改過'})});ok(sv.ok&&sv.saint.jobTitle==='管理者改過','manager edits a saint');
 const se=c3({action:'adminSaveElder',session:mg.session,elder:{name:'新父老',title:'弟兄',phone:'0900-000-999'}});ok(se.ok&&se.elders.some(e=>e.name==='新父老')&&(se.accounts||[]).length===0,'manager adds an elder, gets no accounts');
 ok(c3({action:'adminDeleteElder',session:mg.session,name:'新父老'}).ok,'manager removes an elder');
 const seen=()=>c3({action:'elderData',session:el.session}).saints.find(x=>x.id===tgt.id);
 let v=seen();ok(v.edu===tgt.edu&&!('name' in v)&&!('phone' in v)&&String(v.birth).length===4,'default visibility for another elder');
 const r1=c3({action:'saveVisibility',session:mg.session,vis:{edu:'t',birth:'t',name:'',phone:'',health:''}});
 ok(r1.ok&&r1.vis.edu==='t'&&r1.vis.birth==='t'&&r1.vis.name==='t'&&r1.vis.phone==='t'&&r1.vis.health==='t','visibility saved; name, phone, health stay locked');
 v=seen();ok(!('edu' in v)&&!('birth' in v)&&!('name' in v)&&!('phone' in v)&&!('health' in v),'hidden fields no longer sent to other elders');
 ok(c3({action:'myProfile',session:sa.session}).settings.vis.edu==='t','saints are told which fields are private');
 const mine=c3({action:'elderData',session:el.session}).saints.find(x=>x._mine);ok(mine&&('edu' in mine)&&('name' in mine),'trusted elder still sees everything');
 const r2=c3({action:'saveVisibility',session:mg.session,vis:{edu:'',birth:''}});v=seen();ok(r2.vis.edu===''&&v.edu===tgt.edu&&v.birth===tgt.birth,'fields reopened, full birth date shown when opened');
 c3({action:'saveVisibility',session:mg.session,vis:{birth:'age',edu:'bogus'}});v=seen();ok(String(v.birth).length===4&&v.edu===tgt.edu,'birth back to year only; bad value treated as open');
 const ex=c3({action:'exportSheet',session:mg.session});ok(ex.ok&&/^https:/.test(ex.url)&&ex.shared===true&&db3.settings&&true,'manager exports the database');
 ok(c3({action:'logExport',session:mg.session,id:tgt.id,kind:'pdf'}).ok&&c3({action:'logExport',session:mg.session,id:'S999',kind:'pdf'}).error==='NOT_FOUND','per-person export is logged');
 db3.savePhoto('PM1',tgt.id,'data:image/jpeg;base64,AAAA');tgt2=db3.saints().find(x=>x.id===tgt.id);tgt2.photos=['PM1'];
 ok(c3({action:'photos',session:mg.session,id:tgt.id}).photos.length===1&&c3({action:'adminDeletePhoto',session:mg.session,id:tgt.id,pid:'PM1'}).ok,'manager views and deletes photos');
 ok(c3({action:'adminDeleteSaint',session:mg.session,id:tgt.id}).ok&&!db3.saints().some(x=>x.id===tgt.id),'manager deletes a saint');
 const lgs=JSON.stringify(c3({action:'adminAll',session:ad.session}).logs);ok(/調整公開範圍/.test(lgs)&&/匯出整個資料庫/.test(lgs)&&/匯出個人資料/.test(lgs),'manager actions appear in the owner log');
 ok(c3({action:'adminSaveAccount',session:ad.session,id:mg.user.id,role:'saint'}).ok&&c3({action:'adminAll',session:mg.session}).error==='FORBIDDEN','owner can take the manager role away');
}
// 7 v0.5.0 雙向綁定合併：Google→LINE、LINE→Google、雙邊聖徒資料合併、權限取高、次數相加、合併後 adminUserLogs 含舊帳號紀錄
{
 const db4=vm.runInContext('memDb(demoSeed())',ctx),h=vm.runInContext('handle',ctx);
 const c4=q=>JSON.parse(JSON.stringify(h(db4,env,q)));
 const lg=(p,who,sess)=>c4(Object.assign({action:'login',provider:p,token:JSON.stringify(who)},sess?{session:sess}:{}));
 const J=k=>'data:image/jpeg;base64,'+String(k).repeat(1200);
 const ad=lg('google',{sub:'d-admin',name:'示範站長',email:'demo-admin@example.com'});
 // 7a Google→LINE：兩邊都有聖徒資料、照片合併上限 3 張、空欄補齊、多選聯集、角色取高、次數相加
 const g1=lg('google',{sub:'m-g1',name:'合併弟兄G',email:'mg1@example.com'});
 const l1=lg('line',{sub:'m-l1',name:'合併弟兄L'});
 ok(c4({action:'adminSaveAccount',session:ad.session,id:l1.user.id,role:'elder',elder:'王恩典'}).ok,'promote l1 to elder');
 const sg1=c4({action:'saveMyProfile',session:g1.session,data:{name:'合併弟兄',gender:'弟兄',birth:'1994/05/01',city:'台北市',meetings:['主日聚會'],skills:['音樂'],consent:false,note:'主備註'}});
 const sl1=c4({action:'saveMyProfile',session:l1.session,data:{name:'舊名不蓋',gender:'弟兄',city:'台中市',edu:'碩士',school:'台大',meetings:['主日聚會','禱告聚會'],skills:['攝影'],consent:true,eAgree:true}});
 ok(sg1.ok&&sl1.ok,'both sides saved saint profiles');
 // 兩邊各有 2 張照片，合併後上限 3 張
 const pg1=c4({action:'addMyPhoto',session:g1.session,data:J('A')}),pg2=c4({action:'addMyPhoto',session:g1.session,data:J('B')});
 const pl1=c4({action:'addMyPhoto',session:l1.session,data:J('C')}),pl2=c4({action:'addMyPhoto',session:l1.session,data:J('D')});
 ok(pg1.ok&&pg2.ok&&pl1.ok&&pl2.ok,'photos added on both sides');
 // 在兩個帳號各自留下 trackEvent 與較早/較晚時間
 ok(c4({action:'trackEvent',session:g1.session,event:'doc_view',target:'yp-1'}).ok,'g1 trackEvent');
 ok(c4({action:'trackEvent',session:l1.session,event:'testimony_view',target:'t-1'}).ok,'l1 trackEvent');
 ok(c4({action:'trackEvent',session:l1.session,event:'video_view',target:'v-1'}).ok,'l1 trackEvent 2');
 const accG1Before=db4.accounts().find(x=>x.id===g1.user.id);
 const accL1Before=db4.accounts().find(x=>x.id===l1.user.id);
 accG1Before.first='2026/12/10 08:00';accL1Before.first='2026/12/01 09:00';
 accG1Before.lastAct='2026/12/20 10:00';accL1Before.lastAct='2026/12/25 18:00';
 const expectedCount=accG1Before.count+accL1Before.count+1;
 const expectedActCount=accG1Before.actCount+accL1Before.actCount;
 const acctCountBefore=db4.accounts().length;
 const saintCountBefore=db4.saints().length;
 // 執行 Google→LINE 雙向綁定合併
 const mGL=lg('line',{sub:'m-l1',name:'合併弟兄L'},g1.session);
 ok(mGL.ok&&mGL.merged===true&&mGL.mergedFrom===l1.user.id,'Google->LINE merged');
 ok(mGL.user.id===g1.user.id&&mGL.user.hasGoogle&&mGL.user.hasLine,'kept primary id with both providers');
 ok(mGL.user.role==='elder'&&mGL.user.elder==='王恩典','role promoted to higher privilege (elder)');
 ok(db4.accounts().length===acctCountBefore-1&&!db4.accounts().some(x=>x.id===l1.user.id),'secondary account deleted (1 person = 1 row)');
 ok(db4.saints().length===saintCountBefore-1&&!db4.saints().some(x=>x.id===sl1.saint.id),'secondary saint deleted');
 ok(db4.photosOf(sl1.saint.id).length===0,'secondary saint photos deleted');
 const mergedAcc=db4.accounts().find(x=>x.id===g1.user.id);
 ok(mergedAcc.count===expectedCount,'login count summed (+1 for current login)');
 ok(mergedAcc.actCount===expectedActCount,'actCount summed');
 ok(mergedAcc.first==='2026/12/01 09:00'&&mergedAcc.lastAct==='2026/12/25 18:00','first takes earlier, lastAct takes later');
 ok(mergedAcc.mergedFrom.split(',').indexOf(l1.user.id)>=0,'mergedFrom records old account id');
 const mergedSaint=db4.saints().find(x=>x.id===sg1.saint.id);
 ok(mergedSaint.name==='合併弟兄'&&mergedSaint.city==='台北市','primary non-empty fields preserved');
 ok(mergedSaint.edu==='碩士'&&mergedSaint.school==='台大','empty fields filled from secondary');
 ok(mergedSaint.meetings.length===2&&mergedSaint.meetings.indexOf('主日聚會')>=0&&mergedSaint.meetings.indexOf('禱告聚會')>=0,'multi-select unioned (meetings)');
 ok(mergedSaint.skills.length===2&&mergedSaint.skills.indexOf('音樂')>=0&&mergedSaint.skills.indexOf('攝影')>=0,'multi-select unioned (skills)');
 ok(mergedSaint.consent===true&&mergedSaint.eAgree===true,'check fields ORed');
 ok(mergedSaint.photos.length===3&&db4.photosOf(mergedSaint.id).length===3,'photos merged and capped at 3');
 const pRead=c4({action:'photos',session:mGL.session,id:mergedSaint.id});
 ok(pRead.ok&&pRead.photos.length===3&&pRead.photos[0].data===J('A')&&pRead.photos[1].data===J('B')&&pRead.photos[2].data===J('C'),'merged photos readable intact');
 // 舊帳號的 session 已失效
 ok(c4({action:'me',session:l1.session}).error==='SESSION_EXPIRED','secondary account session dropped');
 // adminAccounts 顯示 1 人＝1 列
 const aaGL=c4({action:'adminAccounts',session:ad.session,q:'mg1@example.com'});
 ok(aaGL.ok&&aaGL.total===1&&aaGL.items[0].id===g1.user.id&&aaGL.items[0].hasGoogle&&aaGL.items[0].hasLine,'adminAccounts shows 1 person = 1 row');
 // 合併後 adminUserLogs 包含舊帳號（mergedFrom）紀錄
 const ulogs=c4({action:'adminUserLogs',session:ad.session,id:g1.user.id,limit:100});
 ok(ulogs.ok&&ulogs.ids.indexOf(g1.user.id)>=0&&ulogs.ids.indexOf(l1.user.id)>=0,'adminUserLogs ids include mergedFrom');
 ok(ulogs.items.some(x=>x.acct===g1.user.id&&x.action==='閱讀信息'),'adminUserLogs has primary logs');
 ok(ulogs.items.some(x=>x.acct===l1.user.id&&x.action==='瀏覽見證')&&ulogs.items.some(x=>x.acct===l1.user.id&&x.action==='觀看影音'),'adminUserLogs includes old mergedFrom logs');

 // 7b LINE→Google 雙向綁定合併（且 Google 側為 manager 較高權限、僅 Google 側有聖徒資料）
 const l2=lg('line',{sub:'m-l2',name:'姊妹L2'});
 const g2=lg('google',{sub:'m-g2',name:'姊妹G2',email:'mg2@example.com'});
 ok(c4({action:'adminSaveAccount',session:ad.session,id:g2.user.id,role:'manager'}).ok,'promote g2 to manager');
 const sg2=c4({action:'saveMyProfile',session:g2.session,data:{name:'姊妹二',gender:'姊妹',birth:'1996/03/03'}});
 ok(sg2.ok,'g2 created saint');
 ok(c4({action:'trackEvent',session:g2.session,event:'search',target:'台北'}).ok,'g2 tracked search');
 const mLG=lg('google',{sub:'m-g2',name:'姊妹G2',email:'mg2@example.com'},l2.session);
 ok(mLG.ok&&mLG.merged===true&&mLG.mergedFrom===g2.user.id,'LINE->Google merged');
 ok(mLG.user.id===l2.user.id&&mLG.user.hasGoogle&&mLG.user.hasLine&&mLG.user.role==='manager'&&mLG.user.email==='mg2@example.com','LINE->Google kept primary id, elevated role to manager, carried email');
 ok(mLG.user.saintId===sg2.saint.id&&db4.saints().find(x=>x.id===sg2.saint.id).acct===l2.user.id,'LINE->Google adopted secondary saint');
 ok(!db4.accounts().some(x=>x.id===g2.user.id),'g2 account deleted after LINE->Google merge');
 const ulogs2=c4({action:'adminUserLogs',session:ad.session,id:l2.user.id,limit:100});
 ok(ulogs2.ok&&ulogs2.items.some(x=>x.acct===g2.user.id&&x.action==='搜尋資料'),'LINE->Google adminUserLogs includes old Google account logs');
}
// 8 v0.5.0 停權與復權：立即 ACCOUNT_REVOKED、禁再登入、禁另一帳號綁定繞過、禁停權自己與 isaiah.overcomer@gmail.com、復權後可登入
{
 const db5=vm.runInContext('memDb(demoSeed())',ctx),h=vm.runInContext('handle',ctx);
 const c5=q=>JSON.parse(JSON.stringify(h(db5,env,q)));
 const lg=(p,who,sess)=>c5(Object.assign({action:'login',provider:p,token:JSON.stringify(who)},sess?{session:sess}:{}));
 const ad=lg('google',{sub:'d-admin',name:'示範站長',email:'demo-admin@example.com'});
 const owner=lg('google',{sub:'g-owner',name:'擁有者',email:'isaiah.overcomer@gmail.com'});
 const u1=lg('google',{sub:'g-rev1',name:'待停權人',email:'rev1@example.com'});
 const u2=lg('line',{sub:'l-active',name:'另一帳號'});
 // 非站長不能停權或復權
 ok(c5({action:'adminRevokeAccount',session:u2.session,id:u1.user.id,reason:'x'}).error==='FORBIDDEN','non-admin cannot revoke');
 ok(c5({action:'adminRestoreAccount',session:u2.session,id:u1.user.id}).error==='FORBIDDEN','non-admin cannot restore');
 // 禁止停權自己與 isaiah.overcomer@gmail.com
 ok(c5({action:'adminRevokeAccount',session:ad.session,id:ad.user.id,reason:'self'}).error==='INVALID','cannot revoke self');
 ok(c5({action:'adminRevokeAccount',session:ad.session,id:owner.user.id,reason:'try owner'}).error==='INVALID','cannot revoke isaiah.overcomer@gmail.com');
 const aaOwner=c5({action:'adminAccounts',session:ad.session,q:'isaiah.overcomer@gmail.com'});
 ok(aaOwner.ok&&aaOwner.items[0].protectedOwner===true,'owner marked protectedOwner in adminAccounts');
 // 停權 u1
 const rv=c5({action:'adminRevokeAccount',session:ad.session,id:u1.user.id,reason:'測試停權'});
 ok(rv.ok&&rv.account.revoked===true&&rv.account.revokedReason==='測試停權','revoke succeeded');
 // 停權後所有 API 立即回 ACCOUNT_REVOKED
 for(const act of ['me','myProfile','myRecs','trackEvent','saveMyProfile']){
  ok(c5({action:act,session:u1.session,event:'page_view',data:{name:'X'}}).error==='ACCOUNT_REVOKED','revoked api blocked: '+act);
 }
 // 停權帳號無法再登入
 ok(lg('google',{sub:'g-rev1',name:'待停權人',email:'rev1@example.com'}).error==='ACCOUNT_REVOKED','revoked account cannot re-login');
 // 停權帳號無法被另一帳號綁定繞過
 const bypass=lg('google',{sub:'g-rev1',name:'待停權人',email:'rev1@example.com'},u2.session);
 ok(bypass.error==='ACCOUNT_REVOKED','revoked account cannot be bypassed via binding from another account');
 ok(db5.accounts().some(x=>x.id===u1.user.id&&x.revoked===true)&&!db5.accounts().find(x=>x.id===u2.user.id).googleSub,'accounts remain unmerged after blocked bind');
 // 復權後可重新登入並正常使用
 const rs=c5({action:'adminRestoreAccount',session:ad.session,id:u1.user.id});
 ok(rs.ok&&rs.account.revoked===false&&rs.account.revokedReason==='','restore succeeded');
 const relog=lg('google',{sub:'g-rev1',name:'待停權人',email:'rev1@example.com'});
 ok(relog.ok&&relog.user.id===u1.user.id,'restored account can login again');
 ok(c5({action:'me',session:relog.session}).ok,'restored account can call APIs');
}
// 9 v0.5.0 trackEvent 白名單驗證、非法 event 拒絕、actCount 與 lastAct 更新
{
 const db6=vm.runInContext('memDb(demoSeed())',ctx),h=vm.runInContext('handle',ctx);
 let stampVal='2026/12/26 10:00';
 const env6=Object.assign({},env,{stamp:()=>stampVal});
 const c6=q=>JSON.parse(JSON.stringify(h(db6,env6,q)));
 const u=c6({action:'login',provider:'line',token:JSON.stringify({sub:'tr-1',name:'追蹤者'})});
 ok(db6.accounts().find(x=>x.id===u.user.id).actCount===0,'initial actCount is 0');
 // 合法白名單事件全部通過並遞增 actCount 與更新 lastAct
 const validEvents=['page_view','profile_view','doc_view','testimony_view','video_view','search'];
 validEvents.forEach((ev,idx)=>{
  stampVal='2026/12/26 10:0'+(idx+1);
  const r=c6({action:'trackEvent',session:u.session,event:ev,target:'T'+idx,detail:'D'+idx});
  ok(r.ok,'trackEvent accepts '+ev);
 });
 const accAfterValid=db6.accounts().find(x=>x.id===u.user.id);
 ok(accAfterValid.actCount===validEvents.length&&accAfterValid.lastAct==='2026/12/26 10:06','actCount and lastAct updated');
 // 非法事件全部拒絕且不增加 actCount
 for(const bad of ['','hack','__proto__','toString','admin_login']){
  ok(c6({action:'trackEvent',session:u.session,event:bad}).error==='INVALID','trackEvent rejects '+bad);
 }
 ok(db6.accounts().find(x=>x.id===u.user.id).actCount===validEvents.length,'invalid events do not increment actCount');
}
// 10 v0.5.0 無 500 筆上限分頁：550+ 帳號與 600+ 紀錄，驗證 adminAccounts / adminLogs / adminUserLogs 分頁完整讀回
{
 const db7=vm.runInContext('memDb(demoSeed())',ctx),h=vm.runInContext('handle',ctx);
 const c7=q=>JSON.parse(JSON.stringify(h(db7,env,q)));
 const ad=c7({action:'login',provider:'google',token:JSON.stringify({sub:'d-admin',name:'示範站長',email:'demo-admin@example.com'})});
 const sa=c7({action:'login',provider:'line',token:JSON.stringify({sub:'d-saint',name:'方以安'})});
 // 非站長不能呼叫分頁管理 API
 for(const act of ['adminAccounts','adminLogs','adminUserLogs'])ok(c7({action:act,session:sa.session,id:'A003'}).error==='FORBIDDEN','non-admin blocked from '+act);
 // 建立 560 筆額外帳號（總數 > 550）
 for(let i=1;i<=560;i++){
  db7.saveAccount({id:'AX'+String(i).padStart(4,'0'),role:'saint',name:'大量帳號'+i,email:'u'+i+'@example.com',googleSub:'gsub-'+i,lineSub:i%2===0?'lsub-'+i:'',picture:'',first:'2026/12/01 00:00',last:'2026/12/26 00:00',count:1,saintId:'',elder:'',note:'',revoked:i%50===0,actCount:i%5,lastAct:'2026/12/26 01:00',mergedFrom:''});
 }
 // 建立 620 筆紀錄（其中 610 筆屬於 AX0001，驗證 adminLogs 與 adminUserLogs 都超過 500 筆）
 for(let i=1;i<=620;i++){
  db7.addLog({time:'2026/12/26 12:00',acct:i<=610?'AX0001':'AX0002',name:'大量帳號',action:'瀏覽頁面',target:'P'+i,detail:'序號 '+i});
 }
 // 分頁完整讀回 adminAccounts（超過 500 筆）
 const accSeen=[];let off=0,totalAcc=0;
 while(true){
  const pg=c7({action:'adminAccounts',session:ad.session,offset:off,limit:100});
  ok(pg.ok,'adminAccounts page ok at '+off);
  totalAcc=pg.total;
  pg.items.forEach(x=>accSeen.push(x.id));
  if(!pg.hasMore)break;
  off+=100;
 }
 ok(totalAcc>=560&&accSeen.length===totalAcc&&accSeen.indexOf('AX0560')>=0,'adminAccounts paginates all '+totalAcc+' accounts beyond 500');
 // 分頁完整讀回 adminLogs（超過 500 筆）
 const logSeen=[];off=0;let totalLog=0;
 while(true){
  const pg=c7({action:'adminLogs',session:ad.session,offset:off,limit:100});
  ok(pg.ok,'adminLogs page ok at '+off);
  totalLog=pg.total;
  pg.items.forEach(x=>logSeen.push(x.target));
  if(!pg.hasMore)break;
  off+=100;
 }
 ok(totalLog>=620&&logSeen.length===totalLog&&logSeen.indexOf('P1')>=0&&logSeen.indexOf('P620')>=0,'adminLogs paginates all '+totalLog+' logs beyond 500');
 // 分頁完整讀回 adminUserLogs（單一使用者超過 500 筆）
 const ulogSeen=[];off=0;let totalULog=0;
 while(true){
  const pg=c7({action:'adminUserLogs',session:ad.session,id:'AX0001',offset:off,limit:100});
  ok(pg.ok,'adminUserLogs page ok at '+off);
  totalULog=pg.total;
  pg.items.forEach(x=>ulogSeen.push(x.target));
  if(!pg.hasMore)break;
  off+=100;
 }
 ok(totalULog===610&&ulogSeen.length===610&&ulogSeen.indexOf('P1')>=0&&ulogSeen.indexOf('P610')>=0,'adminUserLogs paginates all '+totalULog+' user logs beyond 500');
 // logAction 篩選正常運作（不會被 RPC action 覆蓋）
 const fltLog=c7({action:'adminLogs',session:ad.session,logAction:'瀏覽頁面',limit:10});
 ok(fltLog.ok&&fltLog.total===620&&fltLog.items.every(x=>x.action==='瀏覽頁面'),'adminLogs logAction filter works');
 const fltULog=c7({action:'adminUserLogs',session:ad.session,id:'AX0001',logAction:'瀏覽頁面',limit:10});
 ok(fltULog.ok&&fltULog.total===610&&fltULog.items.every(x=>x.action==='瀏覽頁面'),'adminUserLogs logAction filter works');
}
console.log('server tests passed:',n);
