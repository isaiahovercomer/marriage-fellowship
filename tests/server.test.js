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
console.log('server tests passed:',n);
