'use strict';
/* 把一位聖徒的資料存成圖片、PDF 或 Word（只有站長、管理者按了匯出才會載入這個檔案）。
   全部在這台裝置上製作，資料不會傳到別的地方；每一次匯出後端都會留紀錄。 */
(function(){
 const XLIB={h2c:'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',pdf:'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',docx:'https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js'};
 const need=async(k,ok)=>{if(!ok())await loadScript(XLIB[k]);if(!ok())throw new Error('匯出元件沒有載入成功，請確認網路後再試一次。')};
 const text=v=>Array.isArray(v)?v.join('、'):v===true?'是':v===false?'否':v==null?'':String(v);
 const label=f=>f.l.replace(/（.*?）/g,'');
 const W=794,PAD=48,PAGE_H=1123,MARGIN=44;   // A4 在 96dpi 的大小

 // 兩種輸出共用的內容
 function model(p){
  const secs=STEPS.filter(st=>st.id!=='elder').map(st=>({t:st.t,rows:st.f.filter(f=>f.ty!=='check'&&f.ty!=='photos'&&fieldShown(f,p)).map(f=>[label(f),text(p[f.k])]).filter(r=>r[1])})).filter(s=>s.rows.length);
  const elder=[['信託的服事父老',(p.eName||'')+(p.eTitle||'')],['父老電話',p.ePhone||''],['父老 LINE ID',p.eLine||''],['會所',p.eHall||''],['第二位服事者',p.e2Name||''],['第二位服事者電話',p.e2Phone||'']].filter(r=>r[1]);
  return {id:p.id,name:(p.name||'（姓名未填）')+(p.gender?'　'+p.gender:''),status:(STATUS[p.status]||'')+(p.verified?'':'（等候父老確認）'),facts:facts(p).filter(Boolean),elder:elder,note:p.note||'',secs:secs,
   foot:'匯出時間 '+stamp(new Date())+'　匯出者 '+((S.user&&S.user.name)||'')+'　最後更新 '+(p.updated||p.ts||'—'),warn:'這份資料只用在婚姻服事，請妥善保管，不要轉傳。'};
 }
 const fileName=(p,ext)=>'適婚聖徒_'+p.id+(p.name?'_'+String(p.name).replace(/[\\/:*?"<>|\s]/g,''):'')+'.'+ext;
 function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

 // 畫面外排一張 A4 寬的資料卡，圖片和 PDF 都從它產生
 function card(m,photos){
  const e=document.createElement('div');e.setAttribute('data-noi18n','');e.setAttribute('aria-hidden','true');
  e.style.cssText='position:fixed;left:-12000px;top:0;width:'+W+'px;box-sizing:border-box;padding:'+MARGIN+'px '+PAD+'px;background:#FFFFFF;color:#3F342E;font:15px/1.7 "Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  const disp="font-family:'LXGW WenKai TC','BiauKai','DFKai-SB','Kaiti TC','Noto Serif TC',serif";
  const kv=rows=>rows.map(r=>`<div data-brk style="display:flex;gap:14px;padding:5px 0;border-bottom:1px solid #F3E9DC"><div style="flex:0 0 172px;color:#85746A">${esc(r[0])}</div><div style="flex:1;white-space:pre-wrap;overflow-wrap:anywhere">${esc(r[1])}</div></div>`).join('');
  const sec=(t,body)=>`<div data-brk="h" style="margin-top:20px;${disp};font-size:18px;font-weight:700;color:#465E3C;border-bottom:2px solid #E3A93F;padding-bottom:3px">${esc(t)}</div>${body}`;
  e.innerHTML=`<div data-brk style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:3px solid #5E7B4F;padding-bottom:10px">
    <div><div style="font-size:13px;color:#85746A;letter-spacing:.08em">適婚聖徒資料</div><div style="${disp};font-size:30px;font-weight:700;line-height:1.3">${esc(m.name)}</div></div>
    <div style="text-align:right;font-size:13px;color:#85746A"><div style="font-size:17px;color:#3F342E;font-weight:700;letter-spacing:.04em">${esc(m.id)}</div><div>${esc(m.status)}</div></div></div>
   ${m.facts.length?`<div data-brk style="margin-top:10px;color:#465E3C">${esc(m.facts.join('  ·  '))}</div>`:''}
   ${photos.length?`<div data-brk style="display:flex;gap:12px;margin-top:14px">${photos.map(x=>`<img src="${esc(x.data)}" alt="" style="height:190px;max-width:230px;object-fit:cover;border-radius:8px">`).join('')}</div>`:''}
   ${m.elder.length?sec('聯絡窗口',kv(m.elder)):''}
   ${m.note?sec('服事者備註',`<div data-brk style="padding:6px 0;white-space:pre-wrap">${esc(m.note)}</div>`):''}
   ${m.secs.map(s=>sec(s.t,kv(s.rows))).join('')}
   <div data-brk style="margin-top:22px;padding-top:8px;border-top:1px solid #F0E3D3;font-size:12px;color:#85746A">${esc(m.foot)}<br>${esc(m.warn)}</div>`;
  document.body.appendChild(e);return e;
 }
 async function shot(e){
  await need('h2c',()=>!!window.html2canvas);
  try{await document.fonts.ready}catch(_){}
  await Promise.all([].map.call(e.querySelectorAll('img'),i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
  return html2canvas(e,{scale:2,backgroundColor:'#FFFFFF',logging:false,windowWidth:W});
 }
 const toBlob=(cv,type,q)=>new Promise(r=>cv.toBlob(r,type,q));

 async function png(p,m,photos){const e=card(m,photos);try{save(await toBlob(await shot(e),'image/png'),fileName(p,'png'))}finally{e.remove()}}

 async function pdf(p,m,photos){
  await need('pdf',()=>!!(window.jspdf&&window.jspdf.jsPDF));
  const e=card(m,photos);
  try{
   const top=e.getBoundingClientRect().top,els=[].slice.call(e.querySelectorAll('[data-brk]')),cuts=els.filter((x,i)=>!(i&&els[i-1].getAttribute('data-brk')==='h')).map(x=>Math.round(x.getBoundingClientRect().top-top)).sort((a,b)=>a-b);   // 不在小標題和它的第一列中間換頁
   const cv=await shot(e),k=cv.width/W,H=cv.height/k,doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),mm=210/W;
   let y=0,first=true;
   while(y<H-1){
    const room=PAGE_H-MARGIN-(first?0:MARGIN);let end=H;   // 第一頁用資料卡自己的上邊距
    if(H-y>room){const ok=cuts.filter(c=>c>y+40&&c<=y+room);end=ok.length?ok[ok.length-1]:y+room}
    const part=document.createElement('canvas');part.width=cv.width;part.height=Math.round((end-y)*k);
    const g=part.getContext('2d');g.fillStyle='#FFFFFF';g.fillRect(0,0,part.width,part.height);g.drawImage(cv,0,Math.round(y*k),cv.width,part.height,0,0,part.width,part.height);
    if(!first)doc.addPage();
    doc.addImage(part.toDataURL('image/jpeg',.92),'JPEG',0,first?0:MARGIN*mm,210,(end-y)*mm);
    y=end;first=false;
   }
   const n=doc.getNumberOfPages();if(n>1)for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(9);doc.setTextColor(133,116,106);doc.text(m.id+'  '+i+' / '+n,210-PAD*mm,297-6,{align:'right'})}
   save(doc.output('blob'),fileName(p,'pdf'));
  }finally{e.remove()}
 }

 const imgSize=src=>new Promise(r=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r([4,3]);i.src=src});
 function bytes(dataUrl){const b=atob(String(dataUrl).split(',')[1]||''),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
 async function word(p,m,photos){
  await need('docx',()=>!!window.docx);
  const D=window.docx,F={ascii:'Microsoft JhengHei',eastAsia:'Microsoft JhengHei',hAnsi:'Microsoft JhengHei',cs:'Microsoft JhengHei'},K={ascii:'DFKai-SB',eastAsia:'標楷體',hAnsi:'DFKai-SB',cs:'DFKai-SB'};
  const run=(t,o)=>new D.TextRun(Object.assign({text:t,font:F,size:22},o||{}));
  const lines=(t,o)=>String(t).split(/\r?\n/).map((s,i)=>new D.TextRun(Object.assign({text:s,font:F,size:22,break:i?1:0},o||{})));
  const para=(kids,o)=>new D.Paragraph(Object.assign({children:[].concat(kids),spacing:{after:60}},o||{}));
  const line={style:D.BorderStyle.SINGLE,size:4,color:'E6D9C8'},none={style:D.BorderStyle.NONE,size:0,color:'FFFFFF'};
  const cell=(kids,w,shade)=>new D.TableCell({width:{size:w,type:D.WidthType.DXA},margins:{top:60,bottom:60,left:100,right:100},shading:shade?{type:D.ShadingType.CLEAR,color:'auto',fill:'FBF4E8'}:undefined,borders:{top:line,bottom:line,left:none,right:none},children:[para(kids,{spacing:{after:0}})]});
  const table=rows=>new D.Table({width:{size:9300,type:D.WidthType.DXA},columnWidths:[2500,6800],layout:D.TableLayoutType.FIXED,rows:rows.map(r=>new D.TableRow({cantSplit:true,children:[cell(run(r[0],{color:'6B5C52'}),2500,true),cell(lines(r[1]),6800)]}))});
  const head=t=>para(run(t,{font:K,size:28,bold:true,color:'465E3C'}),{spacing:{before:260,after:100},keepNext:true,border:{bottom:{style:D.BorderStyle.SINGLE,size:8,color:'E3A93F',space:2}}});
  const kids=[para(run('適婚聖徒資料',{size:18,color:'85746A'}),{spacing:{after:0}}),
   para([run(m.name,{font:K,size:44,bold:true}),run('　　'+m.id+'　'+m.status,{size:20,color:'6B5C52'})],{spacing:{after:80},border:{bottom:{style:D.BorderStyle.SINGLE,size:12,color:'5E7B4F',space:4}}})];
  if(m.facts.length)kids.push(para(run(m.facts.join('  ·  '),{color:'465E3C'})));
  if(photos.length){const pics=[];for(const x of photos){const s=await imgSize(x.data),h=170,w=Math.round(Math.min(230,h*s[0]/s[1]));pics.push(new D.ImageRun({data:bytes(x.data),transformation:{width:w,height:Math.round(w*s[1]/s[0])}}));pics.push(run('  '))}kids.push(para(pics,{spacing:{before:80,after:80}}))}
  if(m.elder.length){kids.push(head('聯絡窗口'));kids.push(table(m.elder))}
  if(m.note){kids.push(head('服事者備註'));kids.push(para(lines(m.note)))}
  m.secs.forEach(s=>{kids.push(head(s.t));kids.push(table(s.rows))});
  kids.push(para(run(m.foot,{size:16,color:'85746A'}),{spacing:{before:300,after:0}}));kids.push(para(run(m.warn,{size:16,color:'85746A'})));
  const doc=new D.Document({creator:'適婚聖徒交通平台',title:'適婚聖徒資料 '+m.id,styles:{default:{document:{run:{font:F,size:22}}}},
   sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1134,bottom:1134,left:1304,right:1304}}},children:kids}]});
  save(await D.Packer.toBlob(doc),fileName(p,'docx'));
 }

 window.EXPORT={model:model,run:async(kind,p,photos)=>{
  if(/\bLine\//i.test(navigator.userAgent))throw new Error('LINE 內建的瀏覽器不能下載檔案。請按右上角選單「以預設瀏覽器開啟」，登入後再匯出。');
  const m=model(p),ph=(photos||[]).filter(x=>x&&x.data);
  if(kind==='png')return png(p,m,ph);if(kind==='pdf')return pdf(p,m,ph);if(kind==='docx')return word(p,m,ph);throw new Error('不支援的格式')}};
})();
