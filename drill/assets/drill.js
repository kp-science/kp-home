/* เครื่องยนต์เกมฝึกทำโจทย์ KP Science — ใช้ร่วมกันทุกหัวข้อ
   หน้าหนึ่งโหลด drill.js แล้วตามด้วยไฟล์ข้อมูลหัวข้อ จากนั้นเรียก DRILL.start(TOPIC)
   กติกาความชำนาญอยู่ที่ตัวแปร RULE ด้านล่าง */
(function(){
"use strict";
let LEVELS = [], T = [], FIGS = {};
let SOLFIGS = {}, CONCEPTS = {};   /* ภาพประกอบเฉลย และแนวคิดของข้อเลือกตอบ มีเฉพาะหัวข้อที่ใส่มา หัวข้ออื่นแสดงเหมือนเดิม */

const U = {N:'N', NM:'N·m', M:'m', CM:'cm', KG:'kg', X:'เท่า',
           J:'J', WATT:'W', MS:'m/s', S:'s', PCT:'%',
           /* สัมประสิทธิ์ความเสียดทานกับ tan θ ไม่มีหน่วย แต่ช่องคำตอบบังคับให้เลือกหน่วยเสมอ
              จึงต้องมีปุ่มนี้ไว้ ไม่งั้นเด็กตอบเลขถูกแล้วยังผ่านไม่ได้ */
           NONE:'ไม่มีหน่วย',
           /* แสงเชิงรังสีตอบเป็นมุมกับอัตราเร็วหน่วยเซนติเมตร */
           DEG:'°', CMS:'cm/s', NS:'ns',
           /* การเคลื่อนที่แบบวงกลมตอบเป็นคาบ ความถี่ อัตราเร็วเชิงมุม และความเร่ง */
           HZ:'Hz', RADS:'rad/s', MS2:'m/s²', RPM:'รอบ/นาที', HR:'ชั่วโมง'};
/* ปุ่มหน่วยที่ให้เลือกท้ายช่องคำตอบ — แต่ละหัวข้อขอชุดของตัวเองได้ผ่าน topic.units
   ไม่งั้นหัวข้อโมเมนต์จะมีปุ่มจูลกับวัตต์โผล่มาให้เลือกทั้งที่ไม่มีวันใช้ */
const UNITS_DEFAULT = ['N','N·m','m','cm','kg','เท่า'];
let UNITS = UNITS_DEFAULT;
const CCW = 'ทวนเข็มนาฬิกา', CW = 'ตามเข็มนาฬิกา';


/* ======================================================================
   รูปคาน — ยังใช้พิกัดกว้าง 340 แบบเดิมเหมือนเล่มเรียน (ต้นฉบับ/fig.py)
   แต่เปลี่ยนไปวาดบน canvas ด้วยชุดวาดของสกิล kp-physics-figure (assets/kpfig.js)
   ชุดเดียวกับที่ใช้ทำคลิปสอน  G.* ไม่คืนข้อความ SVG แล้ว แต่จดคำสั่งวาดไว้ในคิว
   พอถึง G.svg จึงส่งคิวให้ KPFIG ไปวาดตอนรูปอยู่ในหน้าแล้ว
   ไฟล์หัวข้อจึงเรียกใช้ท่าเดิมได้ทุกบรรทัดโดยไม่ต้องแก้
   คานครีม · ลิ่มเทา · ลูกศรแรงส้ม · เส้นบอกระยะเขียว · หุ่นเส้นคน
   ====================================================================== */
const FW=340, FX0=44, FX1=296;
const FS=2.65;                     /* ตัวคูณจากพิกัดเล่มเรียนไปเป็นพิกัดภาพจริง */
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const n1=v=>Math.round(v*10)/10;
/* ป้ายในรูปที่คำนวณจากการลบทศนิยม เช่น 1.2 − 0.4 ได้ 0.7999999999999999 ให้ปัดกลับเป็น 0.8 */
const fx=s=>String(s).replace(/\d+\.\d{7,}/g, m=>String(+parseFloat(m).toFixed(6)));
const C_INK='#22201C', C_MUTE='#8A8173', C_DIM='#0F766E', C_F='#D9480F';
const COL={ft:C_INK, fts:C_MUTE, fdt:C_DIM, ff2:C_F, fbt:C_INK};
let FQ=[];                        /* คิวคำสั่งวาดของรูปที่กำลังประกอบอยู่ */
const q=fn=>{ FQ.push(fn); return ''; };
/* ชื่อการจัดวางของ SVG (start/middle/end) ไม่ตรงกับของ canvas (left/center/right)
   ถ้าไม่แปลง ป้ายที่ตั้งใจชิดขวาจะกางไปทางขวาแล้วไปทับเชือกกับเส้นระยะ */
const AL=a=>a==='end'?'right':a==='start'?'left':'center';

const G={
 svg:(w,h)=>{ const job=FQ; FQ=[]; return window.KPFIG.fig(w*FS, h*FS, ()=>{ for(const f of job) f(); }); },
 reset:()=>{ FQ=[]; },
 t:(x,y,s,size,cls,anchor,weight)=>q(()=>W(String(s), x*FS, y*FS,
    {size:(size||10.5)*FS, wt:+(weight||400), c:COL[cls]||C_INK, align:AL(anchor)})),
 beam:(x,y,w,h)=>q(()=>blk((x+w/2)*FS,(y+h/2)*FS, w*FS, h*FS, '#E6DECB','')),
 ful:(cx,yt)=>q(()=>poly([[cx*FS,yt*FS],[(cx-13)*FS,(yt+19)*FS],[(cx+13)*FS,(yt+19)*FS]],'#D6CCB6','ลิ่ม')),
 hang:(cx,yt,lab,drop)=>{ const yb=yt+24+(drop||0); return q(()=>{
    ln(cx*FS,yt*FS,cx*FS,yb*FS,{w:4});
    /* ป้ายยาวอย่าง "แผ่นปูน 60 kg" ไม่พอดีกล่อง ให้แยกชื่อกับมวลเป็นสองบรรทัดในกล่องที่สูงขึ้น
       กล่องจึงไม่ล้นและไม่กว้างจนไปทับลิ่มหรือป้ายจุดหมุนข้าง ๆ */
    const L=fx(lab), bw0=50*FS; font(38,700);
    const sp=L.indexOf(' ');
    if(ctx.measureText(L).width+20<=bw0 || sp<0 || !/[\u0E00-\u0E7F]/.test(L)){   // ตัวเลขล้วนอย่าง "480 N" ไม่แยก ขยายกล่องแทน
      const bw=Math.max(bw0, ctx.measureText(L).width+30);
      blk(cx*FS,(yb+10.5)*FS, bw, 21*FS, '#CFE0F0', L); return; }
    const l1=L.slice(0,sp), l2=L.slice(sp+1); font(34,700);
    const bw=Math.max(bw0, Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width)+26), bh=38*FS;
    /* แขวนที่ปลายคาน ให้กล่องยื่นออกไปทางนอกคาน จะได้ไม่บังลิ่มและป้ายจุดหมุนที่มักอยู่ใกล้ปลาย */
    let bx=cx*FS;
    if(cx<=FX0+1) bx=Math.max(bw/2+6, bx-bw*0.3);
    else if(cx>=FX1-1) bx=Math.min(FW*FS-bw/2-6, bx+bw*0.3);
    blk(bx,(yb+bh/FS/2)*FS, bw, bh, '#CFE0F0', '');
    W(l1, bx, (yb+16)*FS, {align:'center', size:34, wt:700, free:1});
    W(l2, bx, (yb+32)*FS, {align:'center', size:34, wt:700, free:1}); }); },
 /* ป้ายแรงของลูกศรแนวดิ่ง ด้านที่ขอมาถ้าไม่พอที่ ให้สลับไปอีกด้านแทนการโดนตัด */
 force:(x,y1,y2,lab,side)=>{
   /* side 't' = ป้ายอยู่เหนือหัวลูกศร ใช้ตอนซ้ายขวาของลูกศรมีป้ายอื่นจับจองอยู่แล้ว */
   if(side==='t') return q(()=>{
     arrow(x*FS,y1*FS,x*FS,y2*FS,{c:C_F,w:6,head:22});
     W(String(lab), x*FS, (Math.min(y1,y2)-10)*FS,
       {size:10.5*FS, wt:700, c:C_F, align:'center'});
   });
   const w=String(lab).length*5.9;
   let l=(side==='l');
   if(!l && x+7+w>FW-4) l=true;
   if(l && x-7-w<4) l=false;
   return q(()=>{ arrow(x*FS,y1*FS,x*FS,y2*FS,{c:C_F,w:6,head:22});
     W(String(lab), (x+(l?-7:7))*FS, ((y1+y2)/2+4)*FS,
       {size:10.5*FS, wt:700, c:C_F, align:l?'right':'left'}); });
 },
 /* ป้ายแรงของลูกศรเอียง ถ้าวางด้านปลายลูกศรแล้วเลยขอบกรอบ ให้ย้ายไปอยู่เหนือปลายลูกศรแทน */
 ang:(x,y,dx,dy,lab)=>{
   const tx=x+dx, ty=y+dy, w=String(lab).length*5.9;
   let lx=tx+(dx<0?-8:8), ly=ty+4, an=dx<0?'end':'start';
   if(dy===0){ ly=ty-10; }
   if(an==='start' && lx+w>FW-4){ lx=tx-7; ly=ty+(dy>0?16:-7); an='end'; }
   if(an==='end'   && lx-w<4)   { lx=tx+7; ly=ty-7; an='start'; }
   return q(()=>{ arrow(x*FS,y*FS,tx*FS,ty*FS,{c:C_F,w:6,head:22});
     W(String(lab), lx*FS, ly*FS, {size:10.5*FS, wt:700, c:C_F, align:an==='end'?'right':'left'}); });
 },
 dim:(x1,x2,y,lab)=>q(()=>{
   const Y=y*FS, m=(x1+x2)/2*FS;
   ln(x1*FS,Y-5*FS,x1*FS,Y+5*FS,{c:C_DIM,w:2.5}); ln(x2*FS,Y-5*FS,x2*FS,Y+5*FS,{c:C_DIM,w:2.5});
   arrow(m,Y,x1*FS,Y,{c:C_DIM,w:2.5,head:11}); arrow(m,Y,x2*FS,Y,{c:C_DIM,w:2.5,head:11});
   /* ป้ายระยะอยู่เหนือเส้นเสมอ แต่ไม่ให้ขึ้นไปเกินขอบบนจนโดนตัด */
   W(fx(lab), m, Math.max(13,y-10)*FS, {size:10*FS, wt:700, c:C_DIM, align:'center'});
 }),
 dimv:(x,y1,y2,lab)=>q(()=>{
   const X=x*FS, m=(y1+y2)/2*FS;
   ln(X-5*FS,y1*FS,X+5*FS,y1*FS,{c:C_DIM,w:2.5}); ln(X-5*FS,y2*FS,X+5*FS,y2*FS,{c:C_DIM,w:2.5});
   arrow(X,m,X,y1*FS,{c:C_DIM,w:2.5,head:11}); arrow(X,m,X,y2*FS,{c:C_DIM,w:2.5,head:11});
   W(String(lab), (x-8)*FS, ((y1+y2)/2+4)*FS, {size:10*FS, wt:700, c:C_DIM, align:'right'});
 }),
 ceil:(x1,x2,y)=>q(()=>ceilL(x1*FS,x2*FS,y*FS)),
 wall:(x,y1,y2)=>q(()=>{ ln(x*FS,y1*FS,x*FS,y2*FS,{w:5});
   for(let y=y1;y<=y2;y+=9) ln(x*FS,y*FS,(x-7)*FS,(y+7)*FS,{c:C_MUTE,w:2}); }),
 rope:(x,y1,y2)=>q(()=>ln(x*FS,y1*FS,x*FS,y2*FS,{w:4})),
 dot:(x,y,lab,ldx)=>{ q(()=>dot(x*FS,y*FS,3.4*FS));
   return lab?G.t(x+(ldx||0),y+17,lab,9.5,'ft',ldx?(ldx<0?'end':'start'):'middle'):''; },
 tick:(x,y,lab,dy)=>{ q(()=>ln(x*FS,(y-4)*FS,x*FS,(y+4)*FS,{w:4})); return G.t(x,y+(dy||56),lab,9,'fts'); },
 arm:(x1,y1,x2,y2)=>q(()=>{
   const m=[(x1+x2)/2*FS,(y1+y2)/2*FS];
   arrow(m[0],m[1],x1*FS,y1*FS,{c:C_DIM,w:2.5,head:11});
   arrow(m[0],m[1],x2*FS,y2*FS,{c:C_DIM,w:2.5,head:11});
 }),
 circle:(x,y,r,fill)=>q(()=>dot(x*FS,y*FS,r*FS,fill||'#D6CCB6')),
 shape:(pts,fill,name)=>q(()=>poly(pts.map(p=>[p[0]*FS,p[1]*FS]), fill||'#D6CCB6', name||'ชิ้นส่วน')),
 rot:(deg,cx,cy)=>q(()=>rotStart(deg,cx*FS,cy*FS)),
 unrot:()=>q(()=>rotEnd()),
 dash:(x1,y1,x2,y2)=>q(()=>ln(x1*FS,y1*FS,x2*FS,y2*FS,{c:C_MUTE,w:2.5,dash:[11,9]})),
 /* หุ่นเส้นคน — หัวกลม ลำตัว ขาสองข้าง แขนหนึ่งเส้น */
 person:(cx,feet)=>q(()=>{
   const h=40, r=6.8, hy=feet-h+r;
   dot(cx*FS, hy*FS, r*FS, '#F3E6D2');
   ln(cx*FS,(hy+r)*FS, cx*FS,(feet-h*0.33)*FS, {w:4});
   ln(cx*FS,(feet-h*0.33)*FS, (cx-h*0.17)*FS, feet*FS, {w:4});
   ln(cx*FS,(feet-h*0.33)*FS, (cx+h*0.17)*FS, feet*FS, {w:4});
   ln((cx-h*0.22)*FS,(feet-h*0.55)*FS, (cx+h*0.22)*FS,(feet-h*0.55)*FS, {w:4});
 }),
};

/* คานแนวนอน — items: [ตำแหน่ง(m), ชนิด, ป้าย] ชนิด: hang down up person dot tick ang
   ความสูงของแถบต่าง ๆ คิดเองจากของที่มีจริงในรูป ไม่ต้องกะ y ของเส้นบอกระยะทีละรูปอีก
   เส้นบอกระยะเรียงแบบงานเขียนแบบ: ช่วงสั้นอยู่ใกล้คาน ช่วงยาวอยู่นอกสุด จึงไม่มีวันซ้อนกัน */
function beamFig(o){
  const L=o.L, th=12, sc=(FX1-FX0)/L, X=p=>FX0+p*sc;
  const items=o.items||[], has=k=>items.some(it=>it[1]===k);
  const dims=(o.dims||[]).slice().sort((a,b)=>Math.abs(a[1]-a[0])-Math.abs(b[1]-b[0]));
  /* เว้นที่เหนือคานให้ของที่สูงที่สุดในรูปก่อน แล้วค่อยวางเส้นบอกระยะไล่ขึ้นไป */
  let base=26;
  if(has('up')||has('downtop')||has('tlabel')) base=56;
  if(o.ropes||(o.ceil!==undefined&&o.ceil!==null)) base=Math.max(base,76);
  if(has('person')) base=74;
  const yb=Math.max(o.ybeam||78, base + Math.max(0,dims.length-1)*24 + 24);
  /* ของแขวนสองชิ้นที่อยู่ใกล้กันจนกล่องชนกัน ให้ชิ้นหลังห้อยต่ำลงอีกระดับ
     ถ้าแขวนจุดเดียวกัน ชิ้นหลังจะห้อยต่อใต้ชิ้นแรก จึงเห็นครบทั้งสองกล่อง */
  const hx=items.map((it,i)=>[i,X(it[0])]).filter(a=>items[a[0]][1]==='hang').sort((a,b)=>a[1]-b[1]), drop={};
  for(let i=1;i<hx.length;i++) if(hx[i][1]-hx[i-1][1]<54 && !drop[hx[i-1][0]]) drop[hx[i][0]]=34;
  const stag=Object.keys(drop).length?34:0;
  const bottom=yb+th+ (has('hang')?62:48) + stag + (o.support&&o.support[1]!=='ลิ่ม'?22:0);
  const h=Math.max(o.h||170, bottom + 24);
  let s='';
  dims.forEach((d,i)=>{ s+=G.dim(X(d[0]),X(d[1]),yb-base-i*24,d[2]); });
  if(o.ceil!==undefined && o.ceil!==null){ s+=G.ceil(X(o.ceil)-34,X(o.ceil)+34,yb-46)+G.rope(X(o.ceil),yb-46,yb); }
  if(o.ropes){ s+=G.ceil(FX0-6,FX1+6,yb-48); o.ropes.forEach(p=>{ s+=G.rope(X(p),yb-48,yb); }); }
  if(o.wall!==undefined) s+=G.wall(FX0-2,yb-26,yb+34);
  s+=G.beam(FX0,yb,FX1-FX0,th);
  if(o.support){ const sp=X(o.support[0]);
    /* คำว่าจุดหมุนใต้ลิ่ม ถ้าตรงนั้นมีของแขวนหรือลูกศรอยู่ด้วย ต้องหย่อนลงไปใต้ของนั้น */
    if(o.support[1]==='ลิ่ม') s+=G.ful(sp,yb+th)+
      G.t(sp, yb+th+(items.some(it=>['hang','down'].indexOf(it[1])>=0 && Math.abs(X(it[0])-sp)<46)?62+(items.some((it,i)=>drop[i] && Math.abs(X(it[0])-sp)<60)?34:0):32),
          'จุดหมุน',8.8,'fts');
    /* ป้ายจุดหมุนหลบไปด้านที่ว่าง ถ้ามีของแขวนหรือลูกศรคร่อมอยู่ทั้งสองข้าง ก็ลงไปอยู่ใต้ของนั่น */
    else {
      /* ป้ายกว้างราว 30 กล่องของแขวนกว้าง 50 จึงต้องว่างราว 84 ถึงจะวางป้ายข้างนั้นได้
         ไม่ว่างทั้งสองข้างก็ลงไปอยู่ใต้ของที่แขวนอยู่ */
      const obs=items.filter(it=>['hang','down','up','downtop'].indexOf(it[1])>=0).map(it=>X(it[0]));
      const freeL = sp-FX0>46 && !obs.some(x=>x<sp && sp-x<95);
      const freeR = FX1-sp>46 && !obs.some(x=>x>sp && x-sp<95);
      s+= freeL ? G.dot(sp,yb+th/2,'จุดหมุน',-30)
        : freeR ? G.dot(sp,yb+th/2,'จุดหมุน',30)
        : G.dot(sp,yb+th/2,'')+G.t(sp,yb+th+58,'จุดหมุน',9.5,'ft');
    } }
  items.forEach((it,ii)=>{ const x=X(it[0]), k=it[1], lab=it[2];
    if(k==='hang') s+=G.hang(x,yb+th,lab,drop[ii]||0);
    else if(k==='down') s+=G.force(x,yb+th,yb+th+36,lab);
    else if(k==='downtop') s+=G.force(x,yb-34,yb,lab,it[3]||'l');
    else if(k==='up') s+=G.force(x,yb,yb-36,lab,it[3]);
    else if(k==='person') s+=G.person(x,yb)+(lab?G.t(x,yb-46,lab,9.2,'fts'):'');
    else if(k==='dot') s+=G.dot(x,yb+th/2,lab,(o.wall!==undefined&&it[0]===0)?20:0);
    else if(k==='tick') s+=G.tick(x,yb+th+4,lab,
        (items.some(it=>['hang','down'].indexOf(it[1])>=0 && Math.abs(X(it[0])-x)<70)
         || (o.support && Math.abs(X(o.support[0])-x)<70)) ? 56 : 20);
    else if(k==='tlabel') s+=G.t(x+(it[0]===0?17:-17),yb-40,lab,10.5,'ff2',it[0]===0?'start':'end','700');
    else if(k==='ang') s+=G.ang(x,yb+th/2,it[3],it[4],lab);
  });
  if(o.extra) s+=o.extra(X,yb,th);
  return G.svg(FW,h,s);
}

/* แขนหมุนเดี่ยว — ประตู ประแจ หรือคานที่สนใจแค่จุดหมุนกับแรงเดียว
   เส้นบอกระยะเรียงจากช่วงสั้นไปยาวเหนือลูกศรแรง แล้วค่อยคิดความสูงของภาพจากนั้น */
function armFig(o){
  const x0=FX0, x1=FX1, L=o.L, sc=(x1-x0)/L, X=p=>x0+p*sc;
  const rows=[[0,o.at,o.dim]]; if(o.full) rows.push([0,L,o.full]);
  rows.sort((a,b)=>(a[1]-a[0])-(b[1]-b[0]));
  const y=52 + (rows.length-1)*24 + 24;
  const h=Math.max(o.h||118, y+9+ (o.hangAt!==undefined?62:40) + (o.extra?42:0));
  let s='';
  rows.forEach((d,i)=>{ s+=G.dim(X(d[0]),X(d[1]),y-52-i*24,d[2]); });
  s+=G.beam(x0,y,x1-x0,9);
  s+=G.dot(x0,y+4.5,'')+G.t(x0+14,y-14,o.pivot||'จุดหมุน',9.5,'ft','start');
  if(o.ang) s+=G.ang(X(o.at),y+4.5,o.ang[0],o.ang[1],o.force);
  else s+=G.force(X(o.at),y,y-34,o.force);
  if(o.hangAt!==undefined) s+=G.hang(X(o.hangAt),y+9,o.hangLab);
  if(o.extra) s+=o.extra(X,y);
  return G.svg(FW,h,s);
}

/* เหล็กฉากรูปตัว L — จุดหมุนที่มุม */
function lFig(o){
  const h=175, cx=120, cy=130, ph=o.h*110, pb=o.b*110;
  const hh=Math.min(ph,84), bb=Math.min(pb,150);
  let s=G.beam(cx-5,cy-hh,10,hh+10)+G.beam(cx-5,cy,bb+5,10);
  s+=G.dot(cx,cy+5,'จุดหมุน',-14);
  s+=G.dimv(cx-16,cy-hh,cy,o.hlab);
  s+=G.dim(cx,cx+bb,cy+34,o.blab);
  s+=G.ang(cx,cy-hh+4,46,0,o.flab);
  s+=G.force(cx+bb,cy+10,cy+10+30,o.wlab);
  return G.svg(FW,h,s);
}

/* แรงเอียง — ให้เห็นว่าอาร์มจริงคือระยะตั้งฉากจากจุดหมุนถึงแนวแรง ไม่ใช่ความยาวคาน */
function angleFig(e){
  const h=215, yb=62, th=12, ybm=yb+th/2, O=[FX0,ybm], P=[FX1,ybm];
  const a=20*Math.PI/180, ux=Math.cos(a), uy=-Math.sin(a);
  const k=(O[0]-P[0])*ux+(O[1]-P[1])*uy;          // ระยะตามแนวแรงจาก P ถึงเท้าตั้งฉาก
  const Ft=[P[0]+k*ux, P[1]+k*uy];                 // เท้าของเส้นตั้งฉาก
  let s=G.dim(FX0,FX1,28,'คานยาว '+e.L+' m');
  s+=G.beam(FX0,yb,FX1-FX0,th);
  s+=G.dash(Ft[0]-14*ux,Ft[1]-14*uy,P[0]+46*ux,P[1]+46*uy);
  s+=G.dot(O[0],ybm,'จุดหมุน',-14);
  s+=G.ang(P[0],ybm,40*ux,40*uy,'F = '+e.F+' N');
  s+=G.arm(O[0],O[1],Ft[0],Ft[1]);
  /* ป้ายอาร์มวางใต้ปลายล่างของเส้นอาร์ม ที่นั่นเป็นที่ว่างแน่ ๆ
     ข้าง ๆ เส้นอาร์มมีทั้งคานและเส้นประแนวแรงขนาบอยู่ ขยับไปทางไหนก็ชน */
  s+=G.t(Ft[0]+6, Math.min(Ft[1]+28, h-34),'อาร์มจริง '+e.d+' m',10,'fdt','start');
  s+=G.t(FW/2,h-8,'ระยะอาร์มวัดตั้งฉากจากจุดหมุนถึงแนวแรง ไม่ใช่ความยาวคาน',9.4,'fts');
  return G.svg(FW,h,s);
}


function figFor(tpl,env){
  const f=FIGS[tpl.id]; if(!f) return '';
  G.reset();
  try{ return '<div class="fig">'+f(env)+'</div>'; }catch(err){ return ''; }
}


/* ======================================================================
   กฎการผ่าน — คะแนนความชำนาญ ขึ้นช้า ลงเร็ว
   ====================================================================== */
/* กติกาแบบเกมไต่เลเวล — ตอบถูกได้ EXP ตามความยากของข้อ ตอบผิดเสียเลือด
   เลือดหมดจึงตกเลเวล ไม่ใช่ผิดทีเดียวแล้วถอยหลังทันที
   แยกสองแกนแบบนี้เพราะ EXP คือ "ทำได้แค่ไหน" ส่วนเลือดคือ "ยังเดาสุ่มอยู่หรือเปล่า" */
const RULE = {
  right:20,            // EXP เมื่อตอบถูกโดยไม่ใช้คำใบ้
  rightHint:8,         // EXP เมื่อตอบถูกโดยใช้คำใบ้
  expReview:10,        // EXP ของข้อทวน
  expMulti:1.25,       // โจทย์หลายชั้น (ต้องหาหลายค่า) ได้ EXP มากกว่า
  expMC:0.8,           // ข้อเลือกตอบเดาได้ จึงได้ EXP น้อยกว่า
  pass:100,            // ค่าภายใน: หลอดเก็บเป็น 0–100 เสมอ (คลาวด์ หน้าครู ยศ ใช้ค่านี้เป็นร้อยละ)
  streakBonus:30,      // ถูกติดกันครบทุก 5 ข้อ ได้ EXP โบนัสเท่านี้ (ครูสั่ง 8 ธ.ค. 2569 · คนเดาแทบไม่มีทางถูกติดกัน 5 ข้อ)
  streakEvery:5,
  need:150,            // EXP ที่เด็กเห็นว่าต้องได้ต่อด่าน (ครูสั่ง 8 ธ.ค. 2569 เพิ่มครึ่งหนึ่งจาก 100)
                       // EXP ที่ได้ต่อข้อแสดงตามจริง แต่เข้าหลอดภายในเป็น gain × pass/need
  minTries:5,          // และต้องทำในระดับนั้นมาแล้วไม่น้อยกว่า 5 ข้อ
  hp:100,              // เลือดเต็ม
  dmg:20,              // ตอบผิดเสียเลือดเท่านี้ (ผิด 5 ข้อสะสมคือเลือดหมด)
  dmgReview:28,        // ข้อทวนพลาด เจ็บกว่า เพราะเคยผ่านมาแล้ว
  heal:8,              // ตอบถูกฟื้นเลือดเท่านี้ (จำลองแล้ว: 50% แม่นยังไต่จบได้ 97% · 40% ไต่จบ 7% · 30% ไม่จบเลย)
  downHp:70,           // ตกเลเวลแล้วฟื้นเลือดมาให้เท่านี้
  downExp:60,          // และ EXP ของเลเวลที่ตกลงมาเหลือเท่านี้
  expLowNear:0.30,     // ต่ำกว่าตัวเอง 1 ระดับ ได้ EXP เท่านี้ของปกติ
  expLowFar:0.10,      // ต่ำกว่า 2 ระดับ
  expLowDeep:0.03,     // ต่ำกว่า 3 ระดับขึ้นไป ยิ่งด่านง่ายยิ่งแทบไม่ได้ EXP
  dmgLow:10,           // ตอบผิดในด่านเก่า เสียเลือดน้อยกว่า เพราะความเสี่ยงต่ำ รางวัลก็ต่ำ
  reviewEvery:8,       // (เลิกใช้แล้ว ตั้งแต่เปลี่ยนเป็นเลือกด่านเอง)
  reviewBack:60,
  wrong:-25,           // (เลิกใช้แล้ว เก็บไว้กันไฟล์หัวข้อเก่าอ้างถึง)
  reviewFail:-30,
};
/* ---------- คีย์เก็บความคืบหน้า ----------
   เครื่องหนึ่งเครื่องมีหลายคนใช้ (ห้องคอม ห้องสมุด มือถือพี่น้อง) จึงต้องแยกต่อบัญชี
   kp-drill:<หัวข้อ>@<uid>  = ความคืบหน้าของบัญชีนั้น
   kp-drill:<หัวข้อ>@local  = ที่เล่นตอนต่อระบบบัญชีไม่ได้ ยังไม่รู้ว่าเป็นของใคร
   kp-drill:<หัวข้อ>        = คีย์เดิมก่อนมีระบบบัญชี ไม่รู้ว่าเป็นของใคร ห้ามรวมเองและห้ามลบ */
let KEY = 'kp-drill:unset';
let ACCT = null;        /* uid ที่กำลังใช้อยู่ · null = ยังไม่ล็อกอิน */
let CLOUDOK = false;    /* อ่านคลาวด์ของบัญชีนี้สำเร็จแล้วหรือยัง ถ้ายัง ห้ามส่งขึ้น */
const keyFor = uid => 'kp-drill:' + TOPIC_ID + '@' + (uid || 'local');

let S = null;
function fresh(){
  const m={}; LEVELS.forEach(l=>m[l.n]=0);
  /* lv = เลเวลตัวละคร (ด่านสูงสุดที่เปิดแล้ว) · map = ด่านที่กำลังเล่นอยู่ */
  return {m, tries:{}, lv:1, map:1, score:0, best:0, streak:0, wrong:0, since:0, lastSeen:{}, mode:'normal',
          quest:null, cards:{}, days:[], gold:0, hp:RULE.hp, downs:0, gen:0, done:{}, round:1, doneAt:0,
          ok:{}, bad:{}, run:{}, cur:{}, qa:{}, qw:{}, tl:[]};   /* tl = เวลาและสัญญาณรายข้อ ดู QTIME */   /* qa/qw = ทำ/ผิด ของแต่ละแบบโจทย์ (tpl.id) */   /* ok/bad = ข้อที่ตอบถูก/ผิดของแต่ละด่าน · run = ถูกติดกันสูงสุดในด่านนั้น · cur = ที่กำลังติดกันอยู่ (ไม่ขึ้นคลาวด์) */
}
function load(){
  try{const r=localStorage.getItem(KEY); if(r){const o=JSON.parse(r); if(o&&o.m) return Object.assign(fresh(),migrate(o));}}catch(e){}
  const f=fresh(); if(LAYOUT) f.gen=LAYOUT; return f;
}

/* ---------- ย้ายความคืบหน้าเมื่อหัวข้อเปลี่ยนโครงด่าน ----------
   หัวข้อที่จัดด่านใหม่ (ครูสั่ง 4 ธ.ค. 2569 ให้ด่านไต่ตามความยากแทนหัวข้อ) ระบุ layoutGen กับ oldLevels ไว้ใน TOPIC
   ความคืบหน้าที่ gen ยังต่ำกว่า layoutGen คือของโครงเดิม ให้เทียบด่านตามสัดส่วน เช่น เคยถึงด่าน 6 จาก 10 → ด่าน 5 จาก 8
   ด่านที่ต่ำกว่าถือว่าผ่านแล้ว ด่านปัจจุบันเริ่ม EXP ใหม่ แต้มสะสมเก็บไว้เหมือนเดิม แล้วบวก layoutGen เข้าไปใน gen
   cloud เก็บได้เฉพาะช่องเดิม จึงใช้ gen เป็นเครื่องหมาย: ของที่ย้ายแล้ว gen สูงกว่าเสมอ
   ตามกติกา gen ของ mergeCloud เครื่องเก่าที่ยังถือของโครงเดิมจึงดันค่าเดิมกลับขึ้นไปทับไม่ได้ */
let LAYOUT = 0, OLDN = 0, LAYN = 0;
function migrate(o){
  if(!o || !LAYOUT || genOf(o) >= LAYOUT) return o;
  /* layoutLevels = จำนวนด่านของโครงที่ layoutGen หมายถึง ด่านข้อสอบเข้า ม.4 ที่เติมต่อท้ายทีหลังจึงไม่ถูกนับ
     ไม่งั้นความคืบหน้าเก่าจะถูกยืดไปถึงด่านใหม่ แล้วเด็กข้ามด่านข้อสอบเข้าไปเลย */
  const N = Math.min(LEVELS.length, LAYN || LEVELS.length), oldLv = Math.max(1, Math.round(Number(o.lv) || 1));
  const lv = OLDN > 1 ? Math.max(1, Math.min(N, 1 + Math.round((Math.min(oldLv, OLDN) - 1) * (N - 1) / (OLDN - 1)))) : 1;
  const m = {}, tries = {}, cards = {};
  LEVELS.forEach(l => { m[l.n] = l.n < lv ? RULE.pass : 0; tries[l.n] = l.n < lv ? RULE.minTries : 0; if(l.n < lv) cards[l.n] = 1; });
  return Object.assign({}, o, {lv, map:lv, m, tries, cards, quest:null, lastSeen:{}, gen: genOf(o) + LAYOUT,
    ok:{}, bad:{}, run:{}, cur:{}, tl:[]});   /* สถิติถูก/ผิดของโครงเดิมใช้กับด่านใหม่ไม่ได้ */
}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}
  /* ส่งขึ้นคลาวด์แบบหน่วง ไม่ยิงทุกข้อ และต้องอ่านคลาวด์สำเร็จมาก่อน
     ไม่งั้นเครื่องที่เน็ตสะดุดตอนอ่านจะเอาค่าเริ่มต้นไปทับความคืบหน้าจริง
     (รวมถึงข้อที่เด็กตอบไปก่อน pull เสร็จ ซึ่งจะถูกส่งทีเดียวตอน pull สำเร็จ) */
  if(window.KPAUTH && CLOUDOK && ACCT && KPAUTH.uid && KPAUTH.uid()===ACCT) KPAUTH.pushLater(TOPIC_ID, S);
}

/* ---------- รุ่นของความคืบหน้า (gen) ----------
   เอา "มากกว่า" อย่างเดียวไม่พอ เพราะการกดล้างความคืบหน้าคือการตั้งใจให้ค่าลดลง
   เครื่องอื่นที่ยังมีของเก่าจะรวมแบบเอามากกว่าแล้วดันค่าเดิมกลับขึ้นคลาวด์
   จึงนับรุ่นไว้: กดล้างทีหนึ่ง gen เพิ่มหนึ่ง · ฝั่งที่ gen สูงกว่าคือคนที่สั่งทีหลัง ให้ถือของฝั่งนั้นทั้งก้อน
   gen เท่ากันจึงกลับไปรวมแบบเอามากกว่าเหมือนเดิม · ข้อมูลเก่าที่ยังไม่มี gen นับเป็น 0 */
const genOf = o => Math.max(0, Math.round(Number(o && o.gen) || 0));

/* เอาของคลาวด์ทั้งก้อน ใช้เมื่อเครื่องอื่นกดล้างทีหลังเรา */
function takeCloud(c){
  for(const l of LEVELS){
    S.m[l.n] = Math.round(Number((c.m||{})[l.n]) || 0);
    S.tries[l.n] = Math.round(Number((c.tries||{})[l.n]) || 0);
  }
  for(const k of ['ok','bad','run']){
    S[k] = {};
    for(const l of LEVELS){ const v = Math.round(Number((c[k]||{})[l.n]) || 0); if(v > 0) S[k][l.n] = v; }
  }
  for(const k of ['qa','qw']){
    S[k] = {};
    for(const id in (c[k]||{})){ const v = Math.round(Number(c[k][id]) || 0); if(v > 0) S[k][id] = v; }
  }
  S.cur = {};
  S.tl = (Array.isArray(c.tl) ? c.tl : []).map(v => Math.round(Number(v) || 0)).filter(v => v > 0).slice(-TL_MAX);
  S.lv = Math.max(1, Math.min(LEVELS.length, Math.round(Number(c.lv) || 1)));
  S.score = Math.max(0, Math.round(Number(c.points) || 0));
  S.best = Math.max(0, Math.round(Number(c.points) || 0));
  S.downs = Math.max(0, Math.round(Number(c.downs) || 0));
  S.hp = Number.isFinite(Number(c.hp)) ? Math.max(0, Math.round(Number(c.hp))) : RULE.hp;
  S.streak = 0; S.since = 0;
  S.gen = genOf(c);
  S.doneAt = Math.max(0, Math.round(Number(c.doneAt) || 0));
  S.map = S.lv;
  return true;
}

/* รวมความคืบหน้าของเครื่องนี้กับของคลาวด์ โดยเอา "มากกว่า" ของแต่ละอย่าง
   เพราะเด็กอาจเล่นค้างไว้ทั้งสองที่ และการลดความคืบหน้าของใครลงคือสิ่งที่ยอมไม่ได้
   ยกเว้นกรณีที่อีกฝั่งกดล้างทีหลัง ซึ่งดูจาก gen */
function mergeCloud(c){
  if(!c) return false;
  c = migrate(c);
  const mine=genOf(S), theirs=genOf(c);
  if(theirs > mine) return takeCloud(c);   /* อีกเครื่องกดล้างทีหลัง ของเราเป็นรุ่นเก่า */
  if(theirs < mine) return false;          /* เราล้างทีหลัง ไม่เอาของรุ่นเก่ากลับมา */
  let changed=false;
  const bump=(a,b)=>{ const v=Math.max(Number(a)||0, Number(b)||0); return v; };
  for(const l of LEVELS){
    const n=l.n;
    const m=bump(S.m[n], (c.m||{})[n]); if(m!==S.m[n]){ S.m[n]=m; changed=true; }
    const t=bump(S.tries[n], (c.tries||{})[n]); if(t!==(S.tries[n]||0)){ S.tries[n]=t; changed=true; }
    /* ถูก/ผิด/ถูกติดกัน เอามากกว่าเหมือน tries (เล่นสองเครื่องแล้วนับไม่ซ้อนกัน แต่ไม่ลดลง) */
    for(const k of ['ok','bad','run']){
      S[k]=S[k]||{};
      const v=bump(S[k][n], (c[k]||{})[n]); if(v>0 && v!==(S[k][n]||0)){ S[k][n]=v; changed=true; }
    }
  }
  for(const k of ['qa','qw']){
    S[k]=S[k]||{};
    for(const id in (c[k]||{})){ const v=bump(S[k][id], c[k][id]); if(v>0 && v!==(S[k][id]||0)){ S[k][id]=v; changed=true; } }
  }
  /* เวลารายข้อเป็นลำดับ รวมกันไม่ได้ ถือฝั่งที่ยาวกว่า (เครื่องใหม่ที่ยังไม่มีอะไรจะรับของคลาวด์) */
  if(Array.isArray(c.tl) && c.tl.length > (S.tl||[]).length){
    S.tl = c.tl.map(v => Math.round(Number(v) || 0)).filter(v => v > 0).slice(-TL_MAX); changed=true; }
  const lv=Math.min(LEVELS.length, bump(S.lv, c.lv)); if(lv!==S.lv){ S.lv=lv; changed=true; }
  const sc=bump(S.score, c.points); if(sc!==S.score){ S.score=sc; S.best=Math.max(S.best||0,sc); changed=true; }
  const dn=bump(S.downs, c.downs); if(dn!==(S.downs||0)){ S.downs=dn; changed=true; }
  /* เวลาทำครบ เอาที่เร็วกว่า (ครบที่เครื่องไหนก่อนก็นับเครื่องนั้น) */
  const da=Math.round(Number(c.doneAt)||0); if(da>0 && (!S.doneAt || da<S.doneAt)){ S.doneAt=da; changed=true; }
  if(!S.map || S.map>S.lv) S.map=S.lv;
  return changed;
}

/* ความคืบหน้าที่เก็บในเครื่อง (คีย์เดิมหรือคีย์ @local) ใช้ชื่อฟิลด์ score ไม่ใช่ points
   แปลงให้ตรงกันก่อน แล้วรวมด้วยกติกาเดียวกับของคลาวด์ */
function mergeLocal(o){
  if(!o) return false;
  return mergeCloud(Object.assign({}, o, {points: o.score}));
}

/* ---------- สุ่มโจทย์จาก template ---------- */
const rnd=(a,b,s)=>{const n=Math.round((b-a)/s); return +(a+s*Math.floor(Math.random()*(n+1))).toFixed(4);};
/* คำตอบต้องเป็นเลขสวยและไม่ใหญ่เกินจนเด็กเชื่อว่าพิมพ์ผิด
   เพดานตั้งไว้สองหมื่น เพราะโจทย์พลังงานจริง ๆ แตะหลักพันถึงหมื่นได้ตามปกติ */
const nice=v=>Number.isFinite(v)&&v>=0&&Math.abs(v*100-Math.round(v*100))<1e-6&&v<=20000;
const fmt=v=>{if(typeof v!=='number')return v; const r=Math.round(v*100)/100; return String(r);};

/* x เป็นจำนวนเท่าของ s ไหม — ต้องมีตัวช่วย เพราะในจาวาสคริปต์ 0.25 % 0.05 ไม่ได้ศูนย์
   (ทศนิยมฐานสองปัดไม่ลงตัว) เงื่อนไข ok ที่เขียนด้วย % กับเลขทศนิยมจึงเคยทำให้
   โจทย์บางแบบสุ่มไม่ออกเลยสักข้อ ใช้ STEP(ค่า, ขั้น) แทนทุกครั้งที่ขั้นไม่ใช่จำนวนเต็ม */
const STEP=(x,s)=>Number.isFinite(x) && Math.abs(x/s-Math.round(x/s))<1e-9;

function evalIn(expr,env){
  const k=Object.keys(env);
  try{ return Function(...k,'CCW','CW','STEP','"use strict";return ('+expr+')')(...k.map(x=>env[x]),CCW,CW,STEP); }
  catch(e){ return NaN; }
}

function build(tpl){
  for(let tryN=0;tryN<500;tryN++){
    const env={};
    /* ฉากของโจทย์ — โครงคิดเหมือนเดิม แต่เปลี่ยนของจริงที่พูดถึง
       ข้อเดียวกันจึงอ่านเป็นคนละข้อ และนักเรียนต้องอ่านโจทย์จริง ๆ ไม่ใช่จำรูปประโยค */
    if(tpl.vset && tpl.vset.length){
      const o=tpl.vset[Math.floor(Math.random()*tpl.vset.length)];
      for(const k in o) env[k]=o[k];
    }
    for(const k in tpl.p) env[k]=rnd(...tpl.p[k]);
    if(tpl.c) for(const k in tpl.c) env[k]=evalIn(tpl.c[k],env);
    if(tpl.ok && !evalIn(tpl.ok,env)) continue;
    const ans=(tpl.f||[]).map(f=>evalIn(f.e,env));
    if(ans.some(a=>typeof a==='number' ? !nice(a) : !a)) continue;
    if(tpl.need && !evalIn(tpl.need,env)) continue;
    if(tpl.c2) for(const k in tpl.c2) env[k]=evalIn(tpl.c2[k],env);
    ans.forEach((a,i)=>env['A'+(i+1)]=typeof a==='number'?fmt(a):a);
    if(tpl.id==='1e'){ env.M1=fmt(env.F1*env.d1); env.M2=fmt(env.F2*env.d2); }
    /* ข้อเลือกตอบ: สลับลำดับตัวเลือกทุกครั้ง เด็กจะได้จำไม่ได้ว่าข้อ ข ถูกเสมอ */
    let order=null;
    if(tpl.mc){
      order=tpl.mc.map((o,i)=>i);
      for(let k=order.length-1;k>0;k--){ const j=Math.floor(Math.random()*(k+1)); const t=order[k]; order[k]=order[j]; order[j]=t; }
    }
    return {tpl, env, ans, order};
  }
  return null;
}
function fill(str,env){ return String(str).replace(/\{(\w+)\}/g,(m,k)=>k in env?fmt(env[k]):m); }

/* เลือกข้อถัดไปของด่านหนึ่ง มีกันซ้ำสองชั้น
   ชั้นแรก ถุงสุ่ม: สับแบบโจทย์ทั้งด่านใส่ถุง แล้วหยิบจนหมดถุงถึงสับใหม่
   แบบหนึ่งจึงไม่กลับมาอีกจนกว่าแบบอื่นในด่านจะออกครบ และกันไม่ให้แบบท้ายถุงเก่า
   ไปชนแบบแรกของถุงใหม่ (ของเดิมสุ่มจากกลุ่มที่ยังไม่ออกไม่เกิน 4 แบบ
   ด่านที่มีแบบเกินห้าจึงยังวนกลับมาเร็วกว่าที่ควร)
   ชั้นสอง จำข้อความโจทย์ที่เติมเลขแล้วของข้อหลัง ๆ ไว้ ถ้าสุ่มตัวเลขได้ชุดเดิม
   ก็สุ่มใหม่ ไม่เปลี่ยนแบบ เพราะถ้าเปลี่ยนแบบจะทำให้แบบที่มีหน้าตาเดียว
   (ข้อเลือกตอบเชิงแนวคิด) ถูกดันขึ้นมาบ่อยกว่าเดิมแทน */
const bags={}, lastPick={}, recentQ={};
const shuffle=a=>{ for(let k=a.length-1;k>0;k--){ const j=Math.floor(Math.random()*(k+1)); const t=a[k]; a[k]=a[j]; a[j]=t; } return a; };
/* บางแบบเก็บข้อความไว้ใน scene ไม่ใช่ q ต้องนับทั้งคู่ ไม่งั้นคีย์จะว่างเหมือนกันหมด */
function keyOf(q){ const t=q.tpl; return t.id+'|'+fill((t.q||'')+'¦'+(t.scene||''), q.env); }
function pickLevel(lv){
  const pool=T.filter(t=>t.lv===lv);
  if(!pool.length) return null;
  let b=bags[lv];
  if(!b || !b.length){
    b=shuffle(pool.slice());
    if(b.length>1 && b[0].id===lastPick[lv]) b.push(b.shift());
    bags[lv]=b;
  }
  const t=b.shift(); lastPick[lv]=t.id;
  const hist=recentQ[lv]||(recentQ[lv]=[]);
  let q=null;
  for(let k=0;k<10;k++){
    const cand=build(t);
    if(!cand) break;
    q=cand;
    if(hist.indexOf(keyOf(cand))<0) break;
  }
  if(!q) q=build(pool[0]);
  if(q){ hist.push(keyOf(q)); while(hist.length>Math.max(6, pool.length)) hist.shift(); }
  return q;
}


/* ---------- โหมดสุ่มรวมหลังจบด่านสุดท้าย (ครูสั่ง 8 ธ.ค. 2569) ----------
   ผ่านด่านสุดท้ายแล้ว (EXP เต็มและทำครบขั้นต่ำ) ข้อต่อไปในด่านสุดท้ายจะสุ่มจากแบบโจทย์ทุกด่าน
   เฉพาะแบบที่ยังไม่เคยตอบถูก แล้วคิดแต้มตามด่านของแบบนั้น ไม่ใช่ด่านของตัวผู้เล่น
   S.done จดรหัสแบบที่ตอบถูกแล้ว (จดตั้งแต่เล่นตามปกติ) ทำถูกครบทุกแบบแล้วเริ่มรอบใหม่
   S.done เก็บในเครื่องเท่านั้น คลาวด์รับเฉพาะช่องเดิม */
let mixed=false, justDone=false;
function finished(){
  const L=LEVELS.length;
  return S.lv===L && (S.m[L]||0)>=RULE.pass && (S.tries[L]||0)>=RULE.minTries;
}
function leftCount(){ S.done=S.done||{}; return T.filter(t=>!S.done[t.id]).length; }
function pickMixed(){
  S.done=S.done||{};
  let pool=T.filter(t=>!S.done[t.id]);
  if(!pool.length){ S.done={}; S.round=(S.round||1)+1; pool=T.slice(); }
  if(pool.length>1) pool=pool.filter(t=>t.id!==lastPick.mix);
  for(const t of shuffle(pool.slice())){
    const q=build(t);
    if(q){ lastPick.mix=t.id; return q; }
  }
  return null;
}

/* ---------- ภารกิจวันนี้ · ข้อทอง · บัตรความรู้ ----------
   สามอย่างนี้คือชั้นแรงจูงใจ: ให้เลือกเองได้ (autonomy) · รางวัลที่ไม่รู้ล่วงหน้า
   (variable ratio) · และช่องว่างที่อยากเติม (curiosity gap)
   ทุกตัวผูกกับการทำโจทย์ถูกจริง ไม่ใช่เวลาที่นั่งอยู่หน้าจอ */
let CARDS = [];

function today(){
  const d=new Date();
  return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
}

const QUESTS=[
  {id:'q8',  name:'ตอบถูก 8 ข้อ',               need:8, pts:60,  step:ev=>ev.ok?1:0},
  {id:'nh5', name:'ตอบถูกโดยไม่เปิดคำใบ้ 5 ข้อ', need:5, pts:70,  step:ev=>(ev.ok&&!ev.hint)?1:0},
  {id:'st5', name:'ตอบถูกติดกัน 5 ข้อ',          need:5, pts:70,  step:(ev,p)=>Math.max(p,ev.streak||0)-p},
  {id:'rv3', name:'ตอบถูกในด่านเก่า 3 ข้อ',       need:3, pts:80,  needPassed:true, step:ev=>(ev.ok&&ev.review)?1:0},
  {id:'gd2', name:'เจอข้อทอง 2 ข้อ',             need:2, pts:80,  step:ev=>(ev.ok&&ev.gold)?1:0},
  {id:'up1', name:'ขึ้นระดับใหม่ 1 ระดับ',        need:1, pts:100, step:ev=>ev.up?1:0},
];

/* สุ่มแบบผูกกับวันที่ เปิดใหม่กี่ครั้งก็ได้ภารกิจชุดเดิมของวันนั้น */
function seedRnd(str){
  let h=2166136261;
  for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); }
  return ()=>{ h^=h<<13; h^=h>>>17; h^=h<<5; return ((h>>>0)%100000)/100000; };
}
function offerToday(){
  const passed=LEVELS.some(l=>(S.m[l.n]||0)>=RULE.pass && l.n<S.lv);
  const pool=QUESTS.filter(q=>!q.needPassed||passed).slice();
  const r=seedRnd(today()+':'+TOPIC_ID);
  for(let i=pool.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); const t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
  return pool.slice(0,3).map(q=>q.id);
}
function quest(){
  if(!S.quest || S.quest.day!==today())
    S.quest={day:today(), offer:offerToday(), pick:null, prog:0, done:false};
  return S.quest;
}
function questEvent(ev){
  const q=quest();
  if(!q.pick || q.done) return;
  const def=QUESTS.find(x=>x.id===q.pick); if(!def) return;
  const add=def.step(ev, q.prog)||0;
  if(add<=0) return;
  q.prog=Math.min(def.need, q.prog+add);
  if(q.prog>=def.need){ q.done=true; S.score+=def.pts; questDone=def; }
  save(); questUI(); head();
}
let questDone=null;

function questUI(){
  const box=$('quest'); if(!box) return;
  const q=quest();
  const ic=id=>(window.KPART&&KPART.quest)?KPART.quest(id):'';
  if(!q.pick){
    box.className='quest pick';
    box.innerHTML='<div class="q-h">ภารกิจวันนี้ เลือกอย่างเดียว</div>'+
      '<div class="q-opts">'+q.offer.map(id=>{
        const d=QUESTS.find(x=>x.id===id); if(!d) return '';
        return '<button type="button" data-q="'+d.id+'">'+ic(d.id)+'<b>'+d.name+'</b><span>+'+d.pts+'</span></button>';
      }).join('')+'</div>';
    box.querySelectorAll('button[data-q]').forEach(b=>b.onclick=()=>{
      q.pick=b.dataset.q; q.prog=0; q.done=false; save(); questUI();
    });
    return;
  }
  const d=QUESTS.find(x=>x.id===q.pick);
  if(!d){ q.pick=null; questUI(); return; }
  box.className='quest'+(q.done?' done':'');
  box.innerHTML=ic(d.id)+'<span class="q-name">'+d.name+'</span>'+
    '<div class="q-bar"><i style="width:'+Math.round(q.prog/d.need*100)+'%"></i></div>'+
    '<span class="q-v">'+(q.done?'+'+d.pts+' แต้ม ✓':q.prog+'/'+d.need)+'</span>';
}

function cardsUI(open){
  const box=$('cards'); if(!box) return;
  if(!CARDS.length){ box.innerHTML=''; return; }
  const got=CARDS.filter((c,i)=>S.cards&&S.cards[i+1]).length;
  /* พับเก็บไว้ ไม่ให้บังโจทย์ แต่หัวข้อยังเห็นว่าขาดอีกกี่ใบ */
  const wasOpen = open || box.querySelector('details')?.open;
  box.innerHTML='<details'+(wasOpen?' open':'')+'>'+
    '<summary><b>คลังบัตรความรู้ '+got+' / '+CARDS.length+'</b>'+
      '<span>'+(got<CARDS.length?'ผ่านระดับไหน ได้บัตรของระดับนั้น':'ครบทุกใบแล้ว')+'</span></summary>'+
    '<div class="cd-grid">'+CARDS.map((c,i)=>{
      const on=!!(S.cards&&S.cards[i+1]);
      const art = (window.KPART && KPART.card) ? KPART.card(i) : '';
      return '<div class="cd'+(on?' on':'')+'"><b>'+(i+1)+'</b>'+art+
        (on ? '<h4>'+c.t+'</h4><p>'+(c.d||c.b||'')+'</p>'
            : '<h4>ยังไม่ได้</h4><p>ผ่านระดับ '+(i+1)+' แล้วบัตรใบนี้จะเปิด</p>')+'</div>';
    }).join('')+'</div></details>';
}

/* ---------- เลือกโจทย์ถัดไป: ปกติ / ข้อทวน / ข้อปรับพื้น ---------- */
let Q=null, usedHint=0, shownHint=0, subMode=false, review=false, basic=false, gold=false, practice=false, lastBonus=0;

/* ---------- เวลาและสัญญาณรายข้อ (ครูสั่ง 10 ธ.ค. 2569 ไว้ดูว่าเด็กอาจใช้ AI ช่วยตอบหรือไม่) ----------
   จับเวลาตั้งแต่ข้อขึ้นจอจนกดส่ง · จดว่าระหว่างทำข้อนั้นเด็กสลับออกจากหน้า (แท็บ/แอปอื่น) หรือคัดลอกข้อความโจทย์
   เก็บเฉพาะข้อที่คิดคะแนน ล่าสุด TL_MAX ข้อ ใน S.tl เป็นตัวเลขเดียวต่อข้อ:
     วินาที×10000 + ด่าน×100 + ธง  (ธง 1 = ตอบถูก · 2 = ออกจากหน้า · 4 = คัดลอกโจทย์ · 8 = เปิดคำใบ้)
   เป็นแค่สัญญาณให้ครูไปคุยต่อ ไม่ใช่หลักฐาน — ออกไปเปิดเครื่องคิดเลขหรือมีคนทักแชตก็ขึ้นว่าออกจากหน้าเหมือนกัน */
const TL_MAX = 150;
const QTIME = {t0:0, left:0, copy:0};
function qtimeStart(){ QTIME.t0 = Date.now(); QTIME.left = 0; QTIME.copy = 0; }
(function(){
  const away = () => { if(QTIME.t0) QTIME.left = 1; };
  document.addEventListener('visibilitychange', () => { if(document.hidden) away(); });
  window.addEventListener('blur', away);
  /* นับเฉพาะการคัดลอกข้อความในกล่องโจทย์ ปุ่มคัดลอกรหัสส่งครูของเกมเองไม่นับ */
  document.addEventListener('copy', () => {
    if(!QTIME.t0) return;
    const sel = document.getSelection && document.getSelection(), n = sel && sel.anchorNode;
    const el = n && (n.nodeType === 1 ? n : n.parentElement);
    if(el && el.closest && el.closest('#stage, #quest')) QTIME.copy = 1;
  });
})();
function qtimeStop(ok, lv){
  if(!QTIME.t0) return;
  const sec = Math.max(1, Math.min(9999, Math.round((Date.now() - QTIME.t0) / 1000)));
  const flags = (ok ? 1 : 0) | (QTIME.left ? 2 : 0) | (QTIME.copy ? 4 : 0) | (usedHint || shownHint ? 8 : 0);
  S.tl = (S.tl || []).concat(sec * 10000 + Math.max(1, Math.min(99, lv)) * 100 + flags).slice(-TL_MAX);
  QTIME.t0 = 0;
}

function next(opts){
  if(gateUI()) return;
  opts=opts||{};
  if(window.KPTOOLS) KPTOOLS.newq();   /* ขึ้นข้อใหม่ ล้างกระดานทดให้ */
  qtimeStart();
  subMode=false; usedHint=0; shownHint=0;
  if(!S.map || S.map>S.lv || S.map<1) S.map=S.lv;
  /* ด่านเก่า = ด่านที่ต่ำกว่าเลเวลตัวเอง ได้ EXP น้อยลงและไม่มีข้อทอง */
  review = S.map < S.lv;
  basic = false;
  /* ข้อฝาแฝดหลังตอบผิดเป็นข้อฝึก ไม่คิด EXP แต้ม และไม่นับถูกติดกัน
     เพราะข้อเลือกตอบเชิงทฤษฎีที่ไม่มีตัวเลข ข้อฝาแฝดคือข้อเดิมที่เพิ่งเห็นเฉลย (ครูแจ้งเด็กกดมั่วแล้วขึ้นด่าน 8 ธ.ค. 2569) */
  practice = !!opts.twin;
  /* ข้อทอง: ราว 1 ใน 8 ข้อ แต้มคูณสาม แต่จะรู้ก็ต่อเมื่อตอบถูกแล้ว
     ถ้าบอกก่อนตอบ เด็กจะเกร็งกลัวพลาดข้อสำคัญ ซึ่งตรงข้ามกับที่ต้องการ */
  gold = !review && !practice && Math.random() < 0.125;

  if(opts.twin && Q){ Q=build(Q.tpl)||pickLevel(S.map); Q.lv=mixed?Q.tpl.lv:S.map; render(); return; }

  mixed = !review && finished();
  if(mixed){ const q=pickMixed(); if(q){ Q=q; Q.lv=q.tpl.lv; render(); return; } mixed=false; }
  Q=pickLevel(S.map); Q.lv=S.map; render();
}

/* เลือกด่าน — เปิดเฉพาะด่านที่ปลดล็อกแล้ว (ไม่เกินเลเวลตัวเอง) */
function setMap(n){
  n=Math.max(1,Math.min(S.lv,n|0));
  if(n===S.map) return;
  S.map=n; save(); next({});
}

/* ---------- วาดหน้าจอ ---------- */
const $=id=>document.getElementById(id);

/* กล่องรายละเอียดหลังปุ่ม i — ชื่อระดับเต็ม กติกาคะแนน และประวัติเลือดหมด
   เก็บไว้ในนี้เพราะอ่านครั้งเดียวก็พอ ไม่ต้องกินที่หน้าจอทุกข้อ */
function moreHTML(info){
  const lvInfo=LEVELS.find(l=>l.n===S.lv)||LEVELS[0];
  const mapInfo=LEVELS.find(l=>l.n===S.map)||lvInfo;
  return '<b>เลเวล '+S.lv+' · '+lvInfo.t+'</b>'+
    '<span>กำลังเล่นด่าน '+S.map+' · '+mapInfo.t+
      (S.map<S.lv ? ' · ด่านเก่า ได้ EXP เพียง '+Math.round(mapRate()*100)+'% ของปกติ'
                  : ' · ด่านประจำเลเวล ได้ EXP เต็ม')+'</span>'+
    '<span>ตอบถูก +'+RULE.right+' EXP · เปิดคำใบ้แล้วถูก +'+RULE.rightHint+
    ' · ถูกติดกันครบทุก '+RULE.streakEvery+' ข้อ โบนัส +'+RULE.streakBonus+' EXP'+
    ' · ข้อฝาแฝดหลังตอบผิดเป็นข้อฝึก ไม่คิด EXP และแต้ม'+
    ' · ตอบผิดเสียเลือด '+RULE.dmg+' (ด่านเก่า '+RULE.dmgLow+')'+
    ' · เลือดหมดลดเลเวล · ขึ้นเลเวลต้องได้ EXP ครบ '+RULE.need+' ในด่านประจำเลเวล และทำอย่างน้อย '+RULE.minTries+' ข้อ</span>'+
    '<span>กดตัวเลขบนแถบด่านเพื่อย้ายด่านได้ตลอด ด่านที่ยังไม่ถึงจะล็อกไว้</span>'+
    (S.downs?'<span>เคยเลือดหมด '+S.downs+' ครั้ง</span>':'');
}

function head(){
  const info=LEVELS.find(l=>l.n===S.lv)||LEVELS[0];
  const m=S.m[S.lv]||0, tries=S.tries[S.lv]||0, pc=Math.max(0,Math.min(100,m));
  $('lvn').textContent=S.lv; $('lvt').textContent=info.t;
  $('mv').textContent=Math.round(m*RULE.need/RULE.pass);
  { const bv=$('mv').parentNode, t=bv && bv.lastChild; if(t && t.nodeType===3) t.textContent='/'+RULE.need; }
  const xf=$('xpf'); if(xf) xf.style.width=pc+'%';

  /* แถบสถานะต้องเตี้ยพอให้เห็นโจทย์ทันทีที่เปิดหน้า
     บรรทัดนี้จึงขึ้นเฉพาะตอนที่เปลี่ยนการตัดสินใจของเด็กจริง ๆ คือใกล้ขึ้นระดับ
     ส่วนกติกาคะแนนย้ายไปอยู่ในปุ่ม i ซึ่งเปิดดูเมื่อไหร่ก็ได้ */
  const oneMore = m<RULE.pass && m>=RULE.pass-RULE.right*RULE.pass/RULE.need && tries+1>=RULE.minTries;
  const pn=$('pn');
  if(pn){
    pn.classList.toggle('close', oneMore);
    if(oneMore) pn.textContent='อีกข้อเดียวขึ้นระดับ';
    else if(m>=RULE.pass) pn.textContent = tries>=RULE.minTries
      ? 'EXP เต็มแล้ว ข้อถัดไปขึ้นระดับใหม่'
      : 'EXP เต็มแล้ว ขอให้ครบ '+RULE.minTries+' ข้อก่อน (ทำแล้ว '+tries+')';
    pn.hidden = !(oneMore || m>=RULE.pass);
  }
  const more=$('more');
  if(more && !more.hidden) more.innerHTML = moreHTML(info);

  /* หลอดเลือด — ผิดสะสมจนหมดคือตกเลเวล */
  const hp=Math.max(0,Math.min(RULE.hp,S.hp));
  const hpf=$('hpf'); if(hpf) hpf.style.width=(hp/RULE.hp*100).toFixed(1)+'%';
  const hpv=$('hpv'); if(hpv) hpv.textContent=Math.round(hp);
  const hpw=$('hpwrap');
  if(hpw){ hpw.classList.toggle('low',hp<=40); hpw.classList.toggle('crit',hp<=20); }

  /* มุมขวาบน: ยศ แต้ม และสตรีค รวมเป็นก้อนเดียว ไม่แยกเป็นการ์ดอีกใบ */
  const skill=LEVELS.reduce((a,l)=>a+Math.round(S.m[l.n]||0),0);
  const rk=KPRANK.of(skill, LEVELS.length*100);
  const box=$('rank');
  if(box) box.innerHTML =
    '<div class="me-id" title="'+(rk.top?rk.note:'อีก '+rk.need+' คะแนนถึงยศ '+rk.next)+'">'+
      ((window.KPART&&KPART.rank)?KPART.rank(rk.i).replace('class="badge','class="badge sm'):'')+
      '<div class="me-txt"><b>'+rk.name+'</b>'+
      '<span>'+(rk.top?'ยศสูงสุด':'อีก '+rk.need+' ถึง '+rk.next)+'</span></div></div>'+
    '<div class="me-num"><span>'+S.score+' แต้ม</span>'+
      (S.streak>=3?'<span class="hot">ถูกติดกัน '+S.streak+'</span>':'')+'</div>';

  /* แถบด่าน: กดเพื่อย้ายด่านได้เอง ด่านที่ยังไม่ปลดล็อกกดไม่ได้
     จุดที่เลือกอยู่มีวงรอบ ส่วนจุดทึบคือด่านประจำเลเวลตัวเอง (ที่ได้ EXP เต็ม) */
  $('map').innerHTML=LEVELS.map(l=>{
    const mm=S.m[l.n]||0, lock=l.n>S.lv;
    const cls=[ mm>=RULE.pass?'done':'', l.n===S.lv?'now':'', lock?'lock':'',
                l.n===S.map?'sel':'' ].filter(Boolean).join(' ');
    const rate = lock ? '' : l.n===S.lv ? ' · EXP เต็ม'
               : ' · EXP ' + Math.round(mapRate(S.lv,l.n)*100) + '%';
    const t = 'ด่าน '+l.n+' · '+l.t+(lock?' · ยังล็อก':rate);
    return '<li class="'+cls+'"><button type="button" data-m="'+l.n+'" title="'+t+'"'+
           (lock?' disabled aria-disabled="true"':'')+'>'+l.n+'</button></li>';
  }).join('');
}

/* แตะภาพเพื่อขยาย ใช้กับภาพโจทย์และภาพเฉลยทุกภาพ
   เปิดมาเห็นทั้งภาพก่อน (ตัดขอบว่างรอบภาพออกแล้ว) แตะภาพซ้ำจึงขยายตรงจุดที่แตะ และเลื่อนดูส่วนอื่นได้ */
function inkBox(c){
  const w=c.width, h=c.height, all={x:0,y:0,w,h};
  try{
    const d=c.getContext('2d').getImageData(0,0,w,h).data, r0=d[0], g0=d[1], b0=d[2];
    let x1=w, y1=h, x2=-1, y2=-1;
    for(let y=0;y<h;y+=2) for(let x=0;x<w;x+=2){
      const i=(y*w+x)*4;
      if(Math.abs(d[i]-r0)+Math.abs(d[i+1]-g0)+Math.abs(d[i+2]-b0)>24){ if(x<x1)x1=x; if(x>x2)x2=x; if(y<y1)y1=y; if(y>y2)y2=y; }
    }
    if(x2<0) return all;
    const p=Math.round(w*0.03); x1=Math.max(0,x1-p); y1=Math.max(0,y1-p); x2=Math.min(w,x2+p); y2=Math.min(h,y2+p);
    return {x:x1, y:y1, w:x2-x1, h:y2-y1};
  }catch(e){ return all; }
}
function zoomFig(src){
  if(document.querySelector('.figzoom')) return;
  const b=inkBox(src), k=src.width/(+src.dataset.w||900);
  const dlg=document.createElement('dialog'); dlg.className='figzoom'; dlg.setAttribute('aria-label','ภาพขยาย');
  dlg.innerHTML='<div class="fz-tip"></div><div class="fz-in"></div><button type="button" class="fz-x">ปิด</button>';
  const tip=dlg.children[0], box=dlg.children[1], c=document.createElement('canvas');
  c.width=b.w; c.height=b.h; c.getContext('2d').drawImage(src,b.x,b.y,b.w,b.h,0,0,b.w,b.h);
  box.appendChild(c);
  let big=false;
  const fit=(px,py)=>{ const W=b.w/k, H=b.h/k;
    const z0=Math.min(2, (innerWidth-24)/W, (innerHeight-130)/H), z=big ? Math.min(2.4, Math.max(0.95, z0*1.8)) : z0;
    c.style.width=Math.round(W*z)+'px'; c.style.height=Math.round(H*z)+'px';
    box.scrollLeft=c.offsetWidth*(px==null?.5:px)-box.clientWidth/2; box.scrollTop=c.offsetHeight*(py==null?.5:py)-box.clientHeight/2;
    dlg.classList.toggle('big',big); tip.textContent=big ? 'เลื่อนดูส่วนอื่นได้ · แตะภาพเพื่อย่อ' : 'แตะภาพเพื่อขยายอีก'; };
  const refit=()=>fit();
  const shut=()=>{ removeEventListener('resize',refit); if(dlg.open && dlg.close) dlg.close(); dlg.remove(); src.focus({preventScroll:true}); };
  c.addEventListener('click',e=>{ e.stopPropagation(); const q=c.getBoundingClientRect(); big=!big; fit((e.clientX-q.left)/q.width,(e.clientY-q.top)/q.height); });
  dlg.addEventListener('click',shut);              /* แตะนอกภาพหรือปุ่มปิด */
  dlg.addEventListener('cancel',e=>{ e.preventDefault(); shut(); });   /* ปุ่ม Esc หรือปุ่มย้อนกลับของ Android */
  document.body.appendChild(dlg);
  if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  addEventListener('resize',refit); fit();
}
function zoomable(root){
  root.querySelectorAll('.fig canvas.kpfig').forEach(c=>{
    if(c.dataset.zoom) return; c.dataset.zoom='1';
    c.tabIndex=0; c.setAttribute('role','button'); c.setAttribute('aria-label','แตะเพื่อขยายภาพ'); c.title='แตะเพื่อขยายภาพ';
    c.addEventListener('click',()=>zoomFig(c));
    c.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); zoomFig(c); } });
    c.closest('.fig').insertAdjacentHTML('afterend','<div class="zoomtip" aria-hidden="true">แตะภาพเพื่อขยาย</div>');
  });
}

function render(){
  head();
  const tpl=Q.tpl, env=Q.env;
  /* ป้ายระดับขึ้นเฉพาะตอนที่ไม่ใช่ระดับปัจจุบัน ไม่งั้นซ้ำกับแผงสถานะด้านบนเปล่า ๆ */
  const qlv=review?Q.lv:tpl.lv;
  const tags=[];
  if(review||basic||qlv!==S.lv) tags.push('<span class="tag lv">ด่าน '+qlv+'</span>');
  if(mixed && !basic) tags.push('<span class="tag rev">สุ่มข้อที่ยังไม่เคยทำ · แต้มตามด่าน '+qlv+'</span>');
  if(review) tags.push('<span class="tag rev">ด่านเก่า · ได้ EXP '+Math.round(mapRate()*100)+'%</span>');
  if(basic) tags.push('<span class="tag sub">ข้อปรับพื้น ไม่คิดคะแนน</span>');
  if(practice && !basic) tags.push('<span class="tag sub">ข้อฝึกซ้ำหลังดูเฉลย · ไม่คิด EXP และแต้ม</span>');
  if(subMode) tags.push('<span class="tag sub">ขั้นย่อย ทำทีละขั้น</span>');

  const fields = subMode ? [{l:'คำตอบ', u:tpl.sub.u}] : tpl.f;
  const qtext = subMode ? fill(tpl.sub.q,env) : fill(tpl.q,env);
  const isMC = !!(tpl.mc && !subMode);
  /* กล่องสถานการณ์: เรื่องเล่าที่ต้องอ่านก่อน แยกออกจากคำถามให้ชัด */
  const scene = (!subMode && tpl.scene) ? '<div class="scene">'+fill(tpl.scene,env)+'</div>' : '';

  $('stage').innerHTML =
   '<div class="card">'+
    '<div class="tagrow">'+tags.join('')+'</div>'+
    scene+
    '<div class="qtext">'+qtext.replace(/(\d+(\.\d+)?)/g,'<b>$1</b>')+'</div>'+
    (subMode?'':figFor(tpl,env))+
    (isMC
      ? '<div class="choices" role="radiogroup" aria-label="เลือกคำตอบ">'+
        Q.order.map((oi,j)=>
          '<label class="ch" for="ch'+j+'"><input type="radio" name="mc" id="ch'+j+'" value="'+oi+'">'+
          '<span class="ch-k">'+'กขคง จฉชญ'.replace(/ /g,'').charAt(j)+'</span>'+
          '<span class="ch-t">'+fill(tpl.mc[oi].t,env)+'</span></label>').join('')+'</div>'
      : '<div class="fields">'+fields.map((f,i)=>
      '<div class="f">'+
      '<label for="in'+i+'">'+fill(f.l,env)+'</label>'+
      (f.opts
        ? '<select id="in'+i+'"><option value="">— เลือกคำตอบ —</option>'+f.opts.map(o=>'<option>'+o+'</option>').join('')+'</select>'
        : '<div class="row"><input id="in'+i+'" type="text" inputmode="decimal" autocomplete="off" placeholder="ตัวเลข">'+
          '<div class="units" role="radiogroup" aria-label="หน่วยของคำตอบ">'+
          UNITS.map((u,j)=>'<input type="radio" name="u'+i+'" id="u'+i+'_'+j+'" value="'+u+'"><label for="u'+i+'_'+j+'">'+u+'</label>').join('')+
          '</div></div>')+
      '</div>').join('')+'</div>')+
    '<div class="acts">'+
      '<button class="primary" id="go">ส่งคำตอบ</button>'+
      (!subMode && tpl.h ? '<button id="hint">ขอคำใบ้</button>' : '')+
      '<span class="sp"></span>'+
      '<button id="skip">ข้ามข้อนี้</button>'+
    '</div>'+
    '<div id="hb"></div><div id="fb"></div>'+
   '</div>';

  /* รูปที่วาดด้วย kpfig เป็น canvas วาดได้ต่อเมื่อ element อยู่ในหน้าแล้ว จึงสั่งวาดตอนนี้ */
  if(window.KPFIG) KPFIG.flush();
  zoomable($('stage'));

  $('go').onclick=check;
  $('skip').onclick=()=>{ S.streak=0; S.cur=S.cur||{}; S.cur[qlv]=0; save(); next({}); };
  if($('hint')) $('hint').onclick=hint;
  const first=$('in0'); if(first) first.focus();
  if(isMC) $('stage').querySelectorAll('input[name=mc]').forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter')check();}));
  $('stage').querySelectorAll('input').forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter')check();}));
}

function hint(){
  const hs=Q.tpl.h||[];
  if(shownHint>=hs.length) return;
  usedHint=1; shownHint++;
  $('hb').innerHTML='<div class="hints">'+hs.slice(0,shownHint).map((h,i)=>'<p><b>คำใบ้ '+(i+1)+'</b> · '+fill(h,Q.env)+'</p>').join('')+'</div>';
  if(shownHint>=hs.length) $('hint').disabled=true;
}

function closeEnough(got,want){
  const g=parseFloat(String(got).replace(/,/g,'').trim());
  if(!Number.isFinite(g)) return false;
  return Math.abs(g-want) <= Math.max(0.01, Math.abs(want)*0.01);
}

let rankUp=null, mcPick=-1, lastExp=0, lastDmg=0, lastHeal=0, lastLeft=0, levelDown=null;
/* EXP ของข้อนี้ — ยากกว่าได้มากกว่า
   ข้อทวนให้น้อยเพราะเคยผ่านแล้ว · หลายชั้นให้มากเพราะต้องคิดต่อกันหลายทอด
   · เลือกตอบให้น้อยลงเพราะเดาได้ 1 ใน 4 */
/* ตัวคูณ EXP ตามด่านที่เลือก — ด่านเท่าเลเวลตัวเองได้เต็ม ด่านเก่าได้น้อยลงมาก
   เพื่อให้ "ย้อนไปทบ" ยังมีค่า แต่ไม่คุ้มถ้าจะอยู่ฟาร์มด่านง่ายแทนการขึ้นด่านใหม่ */
function mapRate(lv,map){
  const gap = (lv===undefined?S.lv:lv) - (map===undefined?(S.map||S.lv):map);
  if(gap<=0) return 1;
  if(gap===1) return RULE.expLowNear;
  if(gap===2) return RULE.expLowFar;
  return RULE.expLowDeep;
}

function expOf(){
  let g = usedHint ? RULE.rightHint : RULE.right;
  const tpl = Q.tpl;
  if(tpl.mc) g *= RULE.expMC;
  else if((tpl.f||[]).length >= 2) g *= RULE.expMulti;
  if(tpl.exp) g *= tpl.exp;        /* เผื่อให้ไฟล์หัวข้อตั้งน้ำหนักเองเป็นข้อ ๆ */
  g *= mapRate();
  return Math.max(1, Math.round(g));
}

/* เลือดหมด = ตกเลเวล ถอยลงหนึ่งขั้นแล้วได้เลือดใหม่
   ไม่ล้าง EXP ทิ้งทั้งหมด เพราะจุดประสงค์คือให้กลับไปทบ ไม่ใช่ลงโทษให้เลิกเล่น */
function dropLevel(){
  S.downs=(S.downs||0)+1;
  S.hp=RULE.downHp; S.wrong=0; S.streak=0;
  if(S.lv>1){
    S.lv--;
    S.map=S.lv;                                  /* ตกเลเวลแล้วกลับไปอยู่ด่านของเลเวลใหม่ */
    S.m[S.lv]=Math.min(S.m[S.lv]||0, RULE.downExp);
    S.tries[S.lv]=Math.min(S.tries[S.lv]||0, RULE.minTries-1);
    return {to:S.lv, first:false};
  }
  S.m[1]=Math.max(0,(S.m[1]||0)-RULE.downExp);   /* อยู่ระดับ 1 แล้ว ตกต่ำกว่านี้ไม่ได้ */
  return {to:1, first:true};
}

function check(){
  const tpl=Q.tpl, env=Q.env;
  const rankBefore=KPRANK.of(LEVELS.reduce((a,l)=>a+Math.round(S.m[l.n]||0),0), LEVELS.length*100).i;
  const isMC = !!(tpl.mc && !subMode);
  const fields = isMC ? [] : (subMode ? [{u:tpl.sub.u, e:tpl.sub.e}] : tpl.f);
  const want   = isMC ? [] : (subMode ? [evalIn(tpl.sub.e,env)] : Q.ans);

  let allOk=true, notes=[];
  if(isMC){
    const el=document.querySelector('input[name=mc]:checked');
    if(!el){ $('fb').innerHTML='<div class="tip">เลือกคำตอบสักข้อก่อน แล้วค่อยกดส่ง</div>'; return; }
    mcPick=+el.value;
    allOk=!!tpl.mc[mcPick].ok;
  }
  fields.forEach((f,i)=>{
    const el=$('in'+i); const v=el?el.value:'';
    if(f.opts){ if(v!==want[i]) {allOk=false;} return; }
    if(!closeEnough(v,want[i])){ allOk=false; return; }
    const us=document.querySelector('input[name=u'+i+']:checked');
    if(!us){ allOk=false; notes.push('ยังไม่ได้เลือกหน่วยของคำตอบ'); }
    else if(us.value!==f.u){ allOk=false; notes.push('ตัวเลขถูกแล้ว แต่หน่วยยังไม่ถูก คำตอบนี้มีหน่วยเป็น '+f.u); }
  });

  if(basic || practice){ // ข้อปรับพื้น และข้อฝาแฝดหลังตอบผิด ไม่คิดคะแนน
    showFb(allOk, fields, want, notes, true);
    return;
  }
  if(subMode){ // ขั้นย่อย: ถูกแล้วกลับไปทำข้อเต็ม
    if(allOk){ S.wrong=0; save(); subMode=false; feedbackSub(); }
    else showFb(false, fields, want, notes, true);
    return;
  }

  /* EXP เข้าที่เลเวลตัวเองเสมอ เล่นด่านเก่าก็ได้ EXP ของเลเวลตัวเอง เพียงแต่น้อยลง
     ส่วนจำนวนข้อที่นับเพื่อขึ้นเลเวล นับเฉพาะด่านประจำเลเวล จะได้ไม่ขึ้นเลเวลด้วยด่านง่าย */
  const lv = S.lv;
  lastExp=0; lastDmg=0; lastHeal=0; lastLeft=S.hp; levelDown=null; lastBonus=0;
  /* สถิติรายด่านสำหรับครู (ครูสั่ง 10 ธ.ค. 2569): นับตามด่านของโจทย์ข้อนี้ เฉพาะข้อที่คิดคะแนน
     (ข้อปรับพื้น ข้อฝาแฝดหลังตอบผิด และขั้นย่อย ออกไปก่อนถึงตรงนี้แล้ว) */
  const ql = review ? Q.lv : tpl.lv;
  S.ok=S.ok||{}; S.bad=S.bad||{}; S.run=S.run||{}; S.cur=S.cur||{};
  if(allOk){ S.ok[ql]=(S.ok[ql]||0)+1; S.cur[ql]=(S.cur[ql]||0)+1; S.run[ql]=Math.max(S.run[ql]||0, S.cur[ql]); }
  else { S.bad[ql]=(S.bad[ql]||0)+1; S.cur[ql]=0; }
  /* แบบโจทย์ที่ผิดบ่อย (ครูสั่ง 10 ธ.ค. 2569): qa = ครั้งที่ทำแบบนี้ · qw = ครั้งที่ผิด */
  S.qa=S.qa||{}; S.qw=S.qw||{};
  S.qa[tpl.id]=(S.qa[tpl.id]||0)+1;
  if(!allOk) S.qw[tpl.id]=(S.qw[tpl.id]||0)+1;
  qtimeStop(allOk, ql);
  if(allOk){
    const gain = expOf();
    lastExp = gain;
    S.m[lv]=Math.min(RULE.pass, Math.round(((S.m[lv]||0)+gain*RULE.pass/RULE.need)*100)/100);
    if(!review) S.tries[lv]=(S.tries[lv]||0)+1;
    S.streak++; S.wrong=0;
    /* โบนัสถูกติดกัน: ครบทุก 5 ข้อ (5 10 15 ...) เฉพาะด่านประจำเลเวล ด่านเก่าไม่ได้ */
    lastBonus = (!review && S.streak % RULE.streakEvery === 0) ? RULE.streakBonus : 0;
    if(lastBonus){ lastExp += lastBonus; S.m[lv]=Math.min(RULE.pass, Math.round(((S.m[lv]||0)+lastBonus*RULE.pass/RULE.need)*100)/100); }
    /* ตอบถูกฟื้นเลือด แต่ไม่เกินเต็ม — เล่นต่อเนื่องแล้วเลือดกลับมาเอง */
    const before=S.hp; S.hp=Math.min(RULE.hp, S.hp+RULE.heal); lastHeal=S.hp-before;
    /* โหมดสุ่มรวม: แต้มตามด่านของแบบโจทย์ข้อนี้ */
    const P=KPRANK.points({level:mixed?tpl.lv:lv, hint:!!usedHint, streak:S.streak, review:review});
    if(mixed) P.why='โจทย์ด่าน '+tpl.lv+' · '+P.why;
    S.done=S.done||{}; S.done[tpl.id]=1;
    /* เวลาที่ทำถูกครบทุกแบบครั้งแรก ใช้ตัดสินอันดับเมื่อระดับและแต้มเท่ากัน (ครูสั่ง 8 ธ.ค. 2569) */
    if(!S.doneAt && T.every(t=>S.done[t.id])){ S.doneAt=Date.now(); justDone=true; }
    if(gold){ P.total*=3; P.why+=' · ข้อทอง ×3'; S.gold=(S.gold||0)+1; }
    S.lastPts=P.total; S.lastWhy=P.why;
    S.score+=P.total; S.best=Math.max(S.best,S.score);
    if(!review) S.since++;
    S.lastSeen[lv]=Date.now();
  }else{
    S.streak=0; S.wrong++;
    lastDmg = review ? RULE.dmgLow : RULE.dmg;
    S.hp = Math.max(0, S.hp - lastDmg);
    lastLeft = S.hp;                       /* เก็บเลือดที่เหลือก่อนตกเลเวล ไม่งั้นบรรทัดสรุปจะโชว์เลือดใหม่ */
    if(!review) S.tries[lv]=(S.tries[lv]||0)+1;
    if(S.hp<=0) levelDown = dropLevel();
  }
  const rankAfter=KPRANK.of(LEVELS.reduce((a,l)=>a+Math.round(S.m[l.n]||0),0), LEVELS.length*100);
  rankUp = rankAfter.i>rankBefore ? rankAfter.name : null;
  questDone=null;
  questEvent({ok:allOk, hint:!!usedHint, review:review, gold:gold, streak:S.streak, up:false});
  save();
  head();                       /* ให้แต้มกับคานขยับทันทีที่ตอบ ไม่ต้องรอข้อถัดไป */
  showFb(allOk, fields, want, notes, false);
}

function feedbackSub(){
  $('fb').innerHTML='<div class="fb good"><div class="h">✓ ขั้นย่อยถูกแล้ว</div>'+
    '<div>กลับไปทำข้อเต็มด้วยตัวเลขเดิม ใช้ค่านี้ต่อได้เลย</div></div>';
  $('go').disabled=true; if($('hint'))$('hint').disabled=true;
  const b=document.createElement('button'); b.className='primary'; b.textContent='ทำข้อเต็มต่อ';
  b.onclick=()=>{ subMode=false; render(); };
  $('fb').appendChild(b);
}


/* บรรทัดสรุปผลของข้อนี้แบบเกม: ได้ EXP เท่าไร เสียเลือดเท่าไร */
function statline(ok){
  if(ok){
    const h = lastHeal>0 ? '<span class="st-hp">เลือด +'+lastHeal+'</span>' : '';
    const b = lastBonus>0 ? '<span class="st-xp">โบนัสถูกติดกัน '+S.streak+' ข้อ +'+lastBonus+'</span>' : '';
    return '<div class="statline"><span class="st-xp">EXP +'+lastExp+'</span>'+b+h+'</div>';
  }
  return '<div class="statline"><span class="st-dm">เลือด −'+lastDmg+'</span>'+
    '<span class="st-left">เหลือ '+Math.round(lastLeft)+' / '+RULE.hp+'</span></div>';
}

/* วิธีทำเมื่อตอบผิด มีสองรูปแบบ
   แบบเดิม: รายการข้อความล้วน แสดงเป็นขั้นเรียงเลข
   แบบเฉลยละเอียด (หัวข้อที่มีไฟล์ sol.js): รายการปนกันระหว่าง ข้อความ = ย่อหน้า · ข้อความขึ้นต้นด้วย # = หัวข้อย่อย ·
   [ซ้าย, ขวา, ที่มา, เครื่องหมาย] = บรรทัดสมการ ทั้งข้ออยู่ในตารางเดียว เครื่องหมายเท่ากับจึงตรงกันทุกบรรทัด · [บน|ล่าง] คือเศษส่วน */
/* ภาพประกอบเฉลย: topic.solfigs[รหัสแบบ] = [[ขั้นที่วางภาพ, ฟังก์ชันวาด, คำบรรยาย], ...]
   ขั้น 0 = ใต้แนวคิด · ขั้น k = ใต้หัวข้อ "ขั้นที่ k" · วาดไม่ได้ก็ข้ามไป เฉลยส่วนอื่นต้องยังขึ้น */
function solFigs(id, env){
  return (SOLFIGS[id]||[]).map(x=>{
    try{ return {at:x[0], html:'<div class="solfig"><div class="fig">'+x[1](env)+'</div>'+(x[2]?'<div class="solcap">'+x[2]+'</div>':'')+'</div>'}; }catch(e){ return null; }
  }).filter(Boolean);
}

function stepsHtml(steps, env, figs){
  figs = figs || [];
  if(steps.every(x=>typeof x==='string' && x[0]!=='#'))
    return '<ol class="steps">'+steps.map(x=>'<li>'+fill(x,env)+'</li>').join('')+'</ol>';
  const fr=t=>{ for(let i=0;i<2;i++) t=t.replace(/\[([^\[\]|]+)\|([^\[\]|]+)\]/g,'<span class="efr"><span>$1</span><span>$2</span></span>'); return t; };
  /* ค่าติดลบที่เติมลงวิธีทำ แสดงเป็นเครื่องหมายลบจริง (−) ไม่ใช่ขีด */
  const fillM=t=>String(t).replace(/\{(\w+)\}/g,(m,k)=>k in env?String(fmt(env[k])).replace(/^-(?=\d)/,'\u2212'):m);
  const F=t=>fr(fillM(t==null?'':t));
  const figRow=k=>figs.filter(f=>f.at===k).map(f=>'<tr><td class="ef" colspan="4">'+f.html+'</td></tr>').join('');
  let step=0, zero=false;
  const row=x=>{
    if(typeof x==='string'){
      if(x[0]==='#') return '<tr><td class="eh" colspan="4">'+F(x.slice(1))+'</td></tr>';
      const m=/^แนวคิด:\s*/.exec(x);
      return '<tr><td class="ep" colspan="4">'+(m?'<b>แนวคิด</b> '+F(x.slice(m[0].length)):F(x))+'</td></tr>';
    }
    const note=F(x[2]);
    return '<tr><td class="el">'+F(x[0])+'</td><td class="eo">'+(x[3]||'=')+'</td><td class="er">'+F(x[1])+(note?'<div class="en2">'+note+'</div>':'')+'</td><td class="en">'+note+'</td></tr>';
  };
  return '<table class="eqs">'+steps.map(x=>{
    let pre='', post='';
    /* ภาพขั้น 0 วางก่อนหัวข้อย่อยแรก คือใต้แนวคิดพอดี */
    if(!zero && !(typeof x==='string' && x[0]!=='#')){ zero=true; pre=figRow(0); }
    if(typeof x==='string' && /^#ขั้นที่ \d/.test(x)) post=figRow(++step);
    return pre+row(x)+post;
  }).join('')+'</table>';
}

function showFb(ok, fields, want, notes, noScore){
  const tpl=Q.tpl, env=Q.env;
  const isMC = !!(tpl.mc && !subMode);
  const right = isMC ? tpl.mc.findIndex(o=>o.ok) : -1;
  const ansLine = isMC
    ? '<span class="ansbox ans">'+fill(tpl.mc[right].t,env)+'</span>'
    : '<span class="ansbox ans">'+fields.map((f,i)=>(f.l?fill(f.l,env)+' = ':'')+fmt(want[i])+(f.u?' '+f.u:'')).join('  ·  ')+'</span>';
  /* ข้อเลือกตอบ: บอกด้วยว่าทำไมข้อที่เลือกถึงผิด ไม่ใช่แค่เฉลยข้อถูก */
  const why = isMC
    ? (ok ? (tpl.mc[right].why ? '<div class="why">'+fill(tpl.mc[right].why,env)+'</div>' : '')
          : (tpl.mc[mcPick] && tpl.mc[mcPick].why ? '<div class="why">ที่เลือกไป · '+fill(tpl.mc[mcPick].why,env)+'</div>' : '') +
            (tpl.mc[right].why ? '<div class="why">ข้อที่ถูก · '+fill(tpl.mc[right].why,env)+'</div>' : ''))
    : '';
  const stats = noScore ? '' : statline(ok);
  let html;

  if(ok){
    const gstar = (window.KPART && KPART.gold) ? KPART.gold() : '⭐';
    html=(gold&&!noScore?'<div class="goldbar">'+gstar+'ข้อทอง · แต้มข้อนี้คูณสาม</div>':'')+
      '<div class="fb good"><div class="h">✓ ถูก'+(noScore?'':' · ได้ '+S.lastPts+' แต้ม')+'</div>'+
      stats+
      (noScore?'':'<div class="why">'+S.lastWhy+'</div>')+
      '<div>'+ansLine+'</div>'+why+'</div>';
  }else{
    const steps=(subMode||noScore)?null:tpl.s;
    const sf=(subMode||noScore)?[]:solFigs(tpl.id, env);
    const idea=(isMC && CONCEPTS[tpl.id]) ? '<div class="solidea"><b>แนวคิด</b> '+fill(CONCEPTS[tpl.id],env)+'</div>' : '';
    html='<div class="fb bad"><div class="h">✕ ยังไม่ถูก</div>'+
      stats+
      (notes.length?'<div>'+notes.join(' · ')+'</div>':'')+
      '<div>คำตอบที่ถูกคือ '+ansLine+'</div>'+idea+(isMC?sf.map(f=>f.html).join(''):'')+why+
      (steps?stepsHtml(steps,env,sf):'')+
      '</div>';
  }
  $('fb').innerHTML=html;
  if(window.KPFIG) KPFIG.flush();   /* ภาพเฉลยเป็น canvas วาดได้ต่อเมื่ออยู่ในหน้าแล้ว */
  zoomable($('fb'));
  $('go').disabled=true; if($('hint'))$('hint').disabled=true;
  $('skip').remove();

  const bar=document.createElement('div'); bar.className='acts';
  const add=(txt,fn,pri)=>{const b=document.createElement('button'); b.textContent=txt; if(pri)b.className='primary'; b.onclick=fn; bar.appendChild(b);};

  if(ok){
    const lv=review?Q.lv:S.lv;
    const up = !review && !noScore && S.m[S.lv]>=RULE.pass && (S.tries[S.lv]||0)>=RULE.minTries && S.lv<LEVELS.length;
    if(up){
      const passedLv=S.lv;
      S.cards=S.cards||{}; S.cards[passedLv]=1;
      S.lv++; S.since=0; S.map=S.lv;   /* ขึ้นเลเวลแล้วเปิดด่านใหม่ และพาไปด่านนั้นเลย */
      questEvent({up:true});
      save(); head(); cardsUI(true);
      $('fb').insertAdjacentHTML('beforeend','<div class="up">ขึ้นเลเวล '+S.lv+' แล้ว · เปิดด่านใหม่: '+LEVELS[S.lv-1].t+'</div>');
      const c=CARDS[passedLv-1];
      if(c){
        const art=(window.KPART&&KPART.card)?KPART.card(passedLv-1):'';
        $('fb').insertAdjacentHTML('beforeend',
          '<div class="cardwon"><div class="cw-art">'+art+'</div><div><span>ได้บัตรความรู้ใบที่ '+passedLv+'</span>'+
          '<h4>'+c.t+'</h4><p>'+(c.d||c.b||'')+'</p></div></div>');
      }
    }else if(!review && !noScore && S.m[S.lv]>=RULE.pass && S.lv===LEVELS.length && (S.tries[LEVELS.length]||0)>=RULE.minTries){
      const left=leftCount();
      $('fb').insertAdjacentHTML('beforeend','<div style="margin-top:.6rem;font-weight:600;color:var(--ok)">จบทั้ง '+LEVELS.length+' ด่านแล้ว · ข้อต่อไปสุ่มจากโจทย์ทุกด่านที่ยังไม่เคยทำถูก แต้มคิดตามด่านของข้อนั้น · '+
        (left ? 'เหลืออีก '+left+' แบบจาก '+T.length+' แบบ' : 'ทำถูกครบทุกแบบแล้ว ข้อต่อไปเริ่มรอบใหม่')+'</div>');
    }
    if(!noScore && justDone){
      justDone=false;
      $('fb').insertAdjacentHTML('beforeend','<div class="up">ทำถูกครบทุกแบบโจทย์แล้ว · บันทึกเวลา '+new Date(S.doneAt).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'})+' ใช้ตัดสินอันดับเมื่อระดับและแต้มเท่ากัน</div>');
    }
    if(!noScore && questDone){
      $('fb').insertAdjacentHTML('beforeend','<div class="up">ภารกิจวันนี้สำเร็จ · '+questDone.name+' · +'+questDone.pts+' แต้ม</div>');
      questDone=null;
    }
    if(!noScore && rankUp) $('fb').insertAdjacentHTML('beforeend','<div class="up">เลื่อนยศเป็น '+rankUp+' แล้ว</div>');
    add('ข้อต่อไป',()=>next({}),true);
  }else{
    if(levelDown){
      $('fb').insertAdjacentHTML('beforeend','<div class="down">เลือดหมด · '+
        (levelDown.first ? 'ยังอยู่เลเวล 1 แต่ EXP ถูกหักลง'
                         : 'ตกลงไปเลเวล '+levelDown.to+' · กลับไปด่าน '+levelDown.to+' · '+LEVELS[levelDown.to-1].t)+
        ' · ได้เลือดใหม่ '+RULE.downHp+' แล้วเริ่มไต่ใหม่</div>');
      add('ลุยต่อที่ด่าน '+S.map,()=>next({}),true);
    }
    else if(noScore){ add('ลองข้อนี้อีกครั้ง',()=>next({twin:true}),true); }
    else if(S.wrong>=5 && S.map>1){
      $('fb').insertAdjacentHTML('beforeend','<div class="tip">ผิดติดกัน '+S.wrong+' ข้อ — ถอยไปด่านที่ง่ายกว่าก่อน พอมือเข้าที่แล้วค่อยกลับมา</div>');
      add('ไปด่าน '+(S.map-1),()=>setMap(S.map-1),true);
      add('ดื้ออยู่ด่านนี้ต่อ',()=>next({}));
    }else if(S.wrong>=3 && Q.tpl.sub){
      $('fb').insertAdjacentHTML('beforeend','<div class="tip">ลองทำทีละขั้นดู จะเห็นว่าติดที่ขั้นไหน</div>');
      add('ทำขั้นย่อย',()=>{subMode=true;render();},true);
      add('ข้อฝาแฝด เลขใหม่',()=>next({twin:true}));
    }else{
      add('ข้อฝาแฝด เลขใหม่',()=>next({twin:true}),true);
      add('ข้อต่อไป',()=>next({}));
    }
  }
  $('fb').appendChild(bar);
}

/* ---------- ส่งผลให้ครู: สร้างรหัสผลให้คัดลอกไปวางในไลน์ ---------- */
/* ชื่อที่พิมพ์ในกล่องส่งผลให้ครู ก็เป็นของแต่ละบัญชี ไม่ใช่ของเครื่อง */
const whoKey = () => 'kp-drill:who@' + (ACCT || 'local');
let TOPIC_ID = 'unset';

function myCode(){
  const who = (($('who')&&$('who').value) || '').trim();
  try{ who ? localStorage.setItem(whoKey(), who) : localStorage.removeItem(whoKey()); }catch(e){}
  const d = new Date();
  const date = d.getFullYear() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
  const tries = LEVELS.reduce((a,l)=>a+(S.tries[l.n]||0),0);
  return KPRANK.pack({who, topic:TOPIC_ID, lv:S.lv, m:LEVELS.map(l=>S.m[l.n]||0),
                      points:S.score, tries, date});
}

/* ---------- กระดานอันดับของหัวข้อนี้ ----------
   เด็กกดดูได้เองว่าตัวเองอยู่อันดับไหน ไม่ต้องรอครูประกาศ
   อ่านจากคลังอันดับที่มีแค่ชื่อ ระดับ แต้ม ผลเต็มของแต่ละคนยังอ่านได้เฉพาะเจ้าของกับครู */
function rankRows(list, meUid){
  const meAt = list.findIndex(r=>r.uid===meUid);
  /* โชว์ 10 อันดับแรก บวกคนที่อยู่ติดเราทั้งบนและล่าง จะได้รู้ว่ากำลังไล่ใครอยู่ */
  const keep = new Set();
  for(let i=0;i<Math.min(10,list.length);i++) keep.add(i);
  if(meAt>=0) for(let i=meAt-1;i<=meAt+1;i++) if(i>=0 && i<list.length) keep.add(i);
  const idx=[...keep].sort((a,b)=>a-b);
  let out='', prev=-1;
  for(const i of idx){
    if(prev>=0 && i>prev+1) out+='<li class="rk-gap">⋯</li>';
    prev=i;
    const r=list[i], me=r.uid===meUid;
    out += '<li class="'+(me?'rk-me':'')+(i<3?' rk-top':'')+'">'+
      '<span class="rk-n">'+(i+1)+'</span>'+
      '<span class="rk-w">'+esc(r.name)+(me?' <em>(เรา)</em>':'')+(r.doneAt?' <em title="ทำครบทุกข้อเมื่อ '+new Date(r.doneAt).toLocaleString('th-TH')+'">✓ ครบ</em>':'')+'</span>'+
      '<span class="rk-l">ระดับ '+(r.lv||1)+'</span>'+
      '<span class="rk-p">'+Math.round(r.points||0).toLocaleString('th-TH')+' แต้ม</span></li>';
  }
  return out;
}
async function rankUI(){
  const box=$('rankbox'); if(!box) return;
  const close='<button type="button" class="sh-x" id="rkx">ปิด</button>';
  box.hidden=false;
  box.innerHTML='<div class="sh-head"><b>อันดับในหัวข้อนี้</b>'+close+'</div>'+
                '<p class="sh-note">กำลังดึงอันดับ…</p>';
  $('rkx').onclick=()=>{ box.hidden=true; };
  if(!window.KPAUTH || KPAUTH.failed() || !KPAUTH.user()){
    box.innerHTML='<div class="sh-head"><b>อันดับในหัวข้อนี้</b>'+close+'</div>'+
      '<p class="sh-note">ต้องเข้าสู่ระบบก่อนถึงจะเห็นอันดับ</p>';
    $('rkx').onclick=()=>{ box.hidden=true; };
    return;
  }
  try{ KPAUTH.flush(); }catch(e){}        /* ส่งแต้มล่าสุดขึ้นก่อน จะได้ไม่ดูอันดับของเมื่อกี้ */
  const list = await KPAUTH.rankList(TOPIC_ID);
  const me = KPAUTH.user() ? KPAUTH.user().uid : null;
  if(!list){
    box.innerHTML='<div class="sh-head"><b>อันดับในหัวข้อนี้</b>'+close+'</div>'+
      '<p class="sh-note">ดึงอันดับไม่สำเร็จ ลองใหม่อีกครั้ง</p>';
  }else if(!list.length){
    box.innerHTML='<div class="sh-head"><b>อันดับในหัวข้อนี้</b>'+close+'</div>'+
      '<p class="sh-note">ยังไม่มีใครในกระดาน ทำโจทย์สักข้อแล้วกลับมาดูใหม่</p>';
  }else{
    const at = list.findIndex(r=>r.uid===me);
    const head = at>=0
      ? 'อันดับของเรา <b>'+(at+1)+'</b> จาก '+list.length+' คน'
      : 'ยังไม่มีชื่อเราในกระดาน ทำโจทย์สักข้อก่อน';
    box.innerHTML='<div class="sh-head"><b>อันดับในหัวข้อนี้</b>'+close+'</div>'+
      '<p class="rk-sum">'+head+'</p>'+
      '<ol class="rk">'+rankRows(list, me)+'</ol>'+
      '<p class="sh-note">เรียงตามระดับที่ไปถึงก่อน ระดับเท่ากันจึงดูแต้ม · อันดับขยับช้ากว่าที่ทำจริงไม่กี่วินาที</p>';
  }
  $('rkx').onclick=()=>{ box.hidden=true; };
  box.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function shareUI(){
  const box = $('sharebox'); if(!box) return;
  let who=''; try{ who = localStorage.getItem(whoKey()) || ''; }catch(e){}
  box.innerHTML =
    '<div class="sh-head"><b>ส่งผลให้ครู</b>' +
      '<button type="button" class="sh-x" id="shx">ปิด</button></div>' +
    '<label class="sh-row">ชื่อของฉัน <input id="who" maxlength="24" placeholder="ชื่อ-ชั้น เช่น สมชาย ม.3/1" value="' +
      who.replace(/"/g,'&quot;') + '"></label>' +
    '<textarea id="shcode" readonly rows="3" spellcheck="false"></textarea>' +
    '<div class="sh-act"><button type="button" class="go" id="shcopy">คัดลอกรหัสผล</button>' +
      '<span class="sh-msg" id="shmsg"></span></div>' +
    '<p class="sh-note">คัดลอกแล้วส่งให้ครูในไลน์ได้เลย รหัสนี้บอกชื่อ ระดับ ความชำนาญทุกระดับ และแต้มของเรา</p>';
  const ta = $('shcode'), re = () => { ta.value = myCode(); };
  re(); $('who').oninput = re;
  $('shx').onclick = () => { box.hidden = true; };
  $('shcopy').onclick = async () => {
    ta.select(); let ok=false;
    try{ await navigator.clipboard.writeText(ta.value); ok=true; }
    catch(e){ try{ ok = document.execCommand('copy'); }catch(e2){} }
    $('shmsg').textContent = ok ? 'คัดลอกแล้ว ไปวางในไลน์ได้' : 'คัดลอกไม่ได้ กดค้างที่รหัสเพื่อคัดลอกเอง';
  };
  box.hidden = false;
  box.scrollIntoView({behavior:'smooth', block:'nearest'});
}

/* ---------- ด่านล็อกอิน ----------
   ครูขอให้เข้าสู่ระบบก่อนทำโจทย์ เพื่อให้ผลของเด็กไปถึงครูทุกคนโดยไม่ต้องส่งรหัส
   แต่ถ้าต่อ Firebase ไม่ได้เลย (เน็ตล่ม โรงเรียนบล็อก) ต้องปล่อยให้ทำได้
   ไม่งั้นเด็กที่เน็ตไม่ดีจะถูกกันออกจากบทเรียนทั้งบท ซึ่งแย่กว่าการไม่มีผลส่งครู */
let gateOn = null;            /* null = ยังไม่เคยวาด */
function needLogin(){
  if(!window.KPAUTH) return false;          /* ไม่มีไฟล์ล็อกอิน ก็ให้ทำได้ */
  if(KPAUTH.failed()) return false;         /* ต่อไม่ได้จริง ๆ ปล่อยผ่าน */
  return !KPAUTH.user();
}
function gateHTML(waiting){
  if(waiting) return '<div class="gate-in"><div class="gate-wait">กำลังตรวจสอบบัญชี…</div></div>';
  return '<div class="gate-in">'+
    '<div class="gate-ic" aria-hidden="true">'+
      '<svg viewBox="0 0 48 48"><path d="M14 21v-5a10 10 0 0 1 20 0v5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>'+
      '<rect x="9" y="21" width="30" height="20" rx="4.5" fill="currentColor"/>'+
      '<circle cx="24" cy="30" r="2.6" fill="var(--card)"/><path d="M24 32v4" stroke="var(--card)" stroke-width="2.6" stroke-linecap="round"/></svg>'+
    '</div>'+
    '<h2>เข้าสู่ระบบก่อนเริ่มทำโจทย์</h2>'+
    '<p>ใช้บัญชีเดียวกับเว็บคอร์ส ไม่ต้องสมัครใหม่ ล็อกอินแล้วความคืบหน้าจะตามไปทุกเครื่อง และครูเห็นผลได้เลยโดยไม่ต้องส่งรหัส</p>'+
    '<div class="gate-acct" id="gacct"></div>'+
    '<p class="gate-sm">ยังไม่มีบัญชี สมัครที่เว็บคอร์สก่อน แล้วกลับมาล็อกอินที่นี่</p>'+
  '</div>';
}
/* วาดหรือเก็บด่านล็อกอิน คืนค่า true ถ้าตอนนี้ยังเล่นไม่ได้ */
function gateUI(){
  const g=$('gate'), play=$('play');
  if(!g || !play) return false;
  const waiting = window.KPAUTH && !KPAUTH.ready() && !KPAUTH.failed();
  const lock = waiting || needLogin();
  const stateKey = lock ? (waiting?'wait':'lock') : 'open';
  if(gateOn !== stateKey){
    gateOn = stateKey;
    g.hidden = !lock; play.hidden = lock;
    const sh=$('share'), rs=$('reset'), rk=$('rankbtn');
    if(sh) sh.hidden = lock;
    if(rs) rs.hidden = lock;
    if(rk) rk.hidden = lock;
    if(lock){
      g.innerHTML = gateHTML(waiting);
      if(!waiting && window.KPAUTH){
        KPAUTH.mount($('gacct'));
        /* ในด่านนี้กางช่องกรอกให้เลย ไม่ต้องให้เด็กกดอีกชั้น */
        const b=$('gacct') && $('gacct').querySelector('.acct-btn');
        if(b) b.click();
      }
    } else g.innerHTML='';
  }
  return lock;
}

/* ======================================================================
   สลับบัญชี — ล็อกอิน ออกจากระบบ หรือเปลี่ยนคน ต้องเปลี่ยนทั้งคีย์และ S
   ถ้าเปลี่ยนแค่คีย์ คนถัดไปจะยังเห็นความคืบหน้าของคนเดิมที่ค้างอยู่ในหน่วยความจำ
   ====================================================================== */
function resetLevel(){
  S.gen = genOf(S) + 1;
  S.lv = 1; S.map = 1; S.m = {}; S.tries = {};
  LEVELS.forEach(l => { S.m[l.n] = 0; S.tries[l.n] = 0; });
  S.hp = RULE.hp; S.wrong = 0; S.streak = 0; S.since = 0; S.cur = {};
  save();
  if(window.KPAUTH && CLOUDOK) { try{ KPAUTH.flush(); }catch(e){} }   /* ส่งทันที เด็กมักปิดหน้าต่อเลย */
  head(); questUI(); cardsUI(); next({});
}
function closeReset(){ const o=$('rsdlg'); if(o) o.remove(); }
function resetAsk(){
  closeReset();
  if(!document.getElementById('rsdlg-css')){
    const st=document.createElement('style'); st.id='rsdlg-css';
    st.textContent='#rsdlg{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:1rem}'+
      '#rsdlg .bx{background:var(--card,#fff);color:var(--ink,#222);border-radius:14px;max-width:380px;width:100%;padding:1.3rem 1.3rem 1.1rem;box-shadow:0 10px 40px rgba(0,0,0,.3)}'+
      '#rsdlg h3{margin:0 0 .6rem;font-size:1.15rem}#rsdlg p{margin:.35rem 0;font-size:.92rem;line-height:1.55}'+
      '#rsdlg .rw{display:flex;gap:.6rem;justify-content:flex-end;margin-top:1rem}#rsdlg .rw button{font-size:.95rem;padding:.5rem 1.1rem}'+
      '#rsdlg .go{background:var(--bad,#d9534f);border-color:var(--bad,#d9534f);color:#fff}';
    document.head.appendChild(st);
  }
  const o=document.createElement('div'); o.id='rsdlg';
  o.innerHTML='<div class="bx" role="dialog" aria-modal="true" aria-labelledby="rsdlg-h">'+
    '<h3 id="rsdlg-h">มั่นใจไหมว่าจะรีเซตเลเวล</h3>'+
    '<p>ตอนนี้อยู่เลเวล <b>'+S.lv+'</b> ถ้ารีเซต จะกลับไปเริ่มด่าน 1 และ EXP ของทุกด่านจะเป็นศูนย์ ย้อนกลับไม่ได้</p>'+
    '<p>แต้มสะสม การ์ดที่เก็บได้ และผลที่ส่งให้ครูยังอยู่เหมือนเดิม</p>'+
    '<div class="rw"><button type="button" class="no">ยกเลิก</button><button type="button" class="go">รีเซตเลเวล</button></div></div>';
  document.body.appendChild(o);
  o.querySelector('.no').onclick=closeReset;
  o.querySelector('.go').onclick=()=>{ closeReset(); resetLevel(); };
  o.onclick=e=>{ if(e.target===o) closeReset(); };
  o.onkeydown=e=>{ if(e.key==='Escape') closeReset(); };
  o.querySelector('.no').focus();
}
function redrawAll(){
  head(); questUI(); cardsUI();
  const rb=$('reset');
  closeReset();
  const sb=$('sharebox'); if(sb) sb.hidden=true;
  const rkb=$('rankbox'); if(rkb) rkb.hidden=true;
  if(!gateUI()) next({});            /* ข้อที่ค้างอยู่ของคนเดิมต้องทิ้ง ขึ้นข้อใหม่ */
}
function note(txt){ const n=$('note'); if(n) n.textContent=txt; }

let retryT=null;
function stopRetry(){ if(retryT){ clearTimeout(retryT); retryT=null; } }

/* อ่านคลาวด์ของบัญชีนี้ แล้วรวมกับของเครื่อง · ห้ามส่งขึ้นจนกว่าจะอ่านสำเร็จ */
async function syncCloud(uid){
  stopRetry();
  const r = await KPAUTH.pull(TOPIC_ID);
  if(ACCT !== uid) return;           /* สลับบัญชีไปแล้วระหว่างรออ่าน ทิ้งผลนี้ */
  if(!r || !r.ok){
    if(r && r.off) return;           /* ไม่ได้ล็อกอิน ไม่ต้องทำอะไร */
    note('ยังอ่านความคืบหน้าจากคลาวด์ไม่ได้ ตอนนี้เก็บไว้ในเครื่องก่อน จะลองใหม่ให้เอง');
    retryT = setTimeout(()=>{ retryT=null; if(ACCT===uid) syncCloud(uid); }, 20000);
    return;
  }
  CLOUDOK = true;
  const changed = mergeCloud(r.data);
  save();                            /* อ่านสำเร็จแล้ว ค่อยส่งของเครื่องนี้ขึ้นไปได้ */
  if(changed) redrawAll();
  note('ซิงค์กับบัญชี '+KPAUTH.name()+' แล้ว');
}

/* ---------- ความคืบหน้าที่ยังไม่รู้ว่าเป็นของใคร ----------
   ข้อมูลในคีย์เดิม (ก่อนมีระบบบัญชี) และที่เล่นตอนต่อระบบบัญชีไม่ได้
   ห้ามรวมเข้าบัญชีเอง เพราะอาจเป็นของคนก่อนหน้าในเครื่องเดียวกัน
   และห้ามลบ จึงถามเจ้าตัวครั้งเดียว · ตอบใช่แล้วทำเครื่องหมายไว้ กันคนถัดไปรับซ้ำ */
const gets = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
const sets = (k,v) => { try{ localStorage.setItem(k,v); }catch(e){} };
const hasProgress = o => !!(o && o.m && (Object.keys(o.m).some(n=>(o.m[n]||0)>0) || (o.lv||1)>1 || (o.score||0)>0));
function readKey(k){ try{ const r=gets(k); return r ? JSON.parse(r) : null; }catch(e){ return null; } }

function orphans(uid){
  const out=[];
  const add=(key, mark, label)=>{
    if(key===KEY) return;
    if(gets(mark)) return;                       /* มีคนรับไปแล้ว */
    if(gets(mark+'!'+uid)) return;               /* บัญชีนี้ตอบแล้วว่าไม่ใช่ของตัวเอง */
    const o=readKey(key);
    if(hasProgress(o)) out.push({key, mark, label, data:o});
  };
  add('kp-drill:'+TOPIC_ID, 'kp-drill:moved:'+TOPIC_ID,
      'ความคืบหน้าที่เคยทำไว้ในเครื่องนี้ก่อนจะมีระบบบัญชี');
  add(keyFor(null), 'kp-drill:moved-local:'+TOPIC_ID,
      'ความคืบหน้าที่ทำไว้ในเครื่องนี้ตอนยังไม่ได้ล็อกอิน');
  return out;
}

function adoptUI(uid){
  const box=$('adopt'); if(!box) return;
  const list = uid ? orphans(uid) : [];
  if(!list.length){ box.hidden=true; box.innerHTML=''; return; }
  const it = list[0];
  const lv = it.data.lv||1, pts = Math.round(it.data.score||0);
  box.hidden=false;
  box.innerHTML =
    '<b>ความคืบหน้าในเครื่องนี้เป็นของคุณหรือไม่</b>'+
    '<p>'+esc(it.label)+' — ทำถึงระดับ '+lv+' · '+pts.toLocaleString('th-TH')+' แต้ม<br>'+
    'ถ้าเป็นของคุณ จะรวมเข้าบัญชี '+esc(KPAUTH.name())+' ให้ โดยเอาค่าที่มากกว่าของแต่ละอย่าง '+
    'ถ้าไม่ใช่ ข้อมูลจะยังอยู่ในเครื่องเหมือนเดิม ไม่ถูกลบ</p>'+
    '<div class="adopt-act">'+
      '<button type="button" class="primary" id="adoptyes">ใช่ รวมเข้าบัญชีของฉัน</button>'+
      '<button type="button" id="adoptno">ไม่ใช่ของฉัน</button>'+
    '</div>';
  $('adoptyes').onclick=()=>{
    if(ACCT!==uid) return;
    sets(it.mark, uid);                 /* ทำเครื่องหมายว่าย้ายแล้ว กันคนถัดไปรับซ้ำ */
    const changed = mergeLocal(it.data);
    save();
    if(changed) redrawAll(); else adoptUI(uid);
    adoptUI(uid);
  };
  $('adoptno').onclick=()=>{
    sets(it.mark+'!'+uid, '1');         /* ไม่ถามบัญชีนี้ซ้ำ แต่คนอื่นยังรับได้ */
    adoptUI(uid);
  };
}

/* เปลี่ยนบัญชี: เปลี่ยนคีย์ → โหลดของบัญชีนั้น → วาดใหม่ทั้งหน้า → ค่อยไปอ่านคลาวด์ */
async function useAccount(u){
  const uid = u ? u.uid : null;
  stopRetry();
  ACCT = uid; CLOUDOK = false;
  KEY = keyFor(uid);
  S = load();
  S.days = S.days||[];
  if(S.days.indexOf(today())<0){ S.days.push(today()); if(S.days.length>400) S.days.shift(); }
  try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){}   /* ยังไม่ส่งคลาวด์ */
  redrawAll();
  adoptUI(uid);
  if(!uid){ note(''); return; }
  await syncCloud(uid);
  adoptUI(uid);
}

/* ---------- เริ่มเกมของหัวข้อหนึ่ง ---------- */
/* ลิงก์ใบรายงานผลของตัวเอง — ใส่ให้ทุกหัวข้อจากที่นี่ ไม่ต้องแก้หน้าเรื่องทีละหน้า (ครูสั่ง 11 ธ.ค. 2569)
   หน้า /drill/my/ แสดงส่วนที่ 1-3 ของใบเดียวกับที่ครูใช้ · ส่วนที่ 4-5 เป็นของแอดมินเท่านั้น */
function mySheetLink(){
  const f=document.querySelector('footer'); if(!f || $('mysheet') || TOPIC_ID==='unset') return;
  const a=document.createElement('a');
  a.id='mysheet'; a.className='site'; a.href='/drill/my/#'+encodeURIComponent(TOPIC_ID);
  a.target='_blank'; a.rel='noopener';
  a.textContent='ใบรายงานผลของฉัน';
  const rk=$('rankbtn');
  if(rk) f.insertBefore(a, rk); else f.appendChild(a);
}

function start(topic){
  LEVELS = topic.levels; T = topic.templates; FIGS = topic.figs || {};
  SOLFIGS = topic.solfigs || {}; CONCEPTS = topic.concepts || {};
  LAYOUT = Math.max(0, Math.round(Number(topic.layoutGen) || 0)); OLDN = Math.max(0, Math.round(Number(topic.oldLevels) || 0)); LAYN = Math.max(0, Math.round(Number(topic.layoutLevels) || 0));
  UNITS = topic.units || UNITS_DEFAULT;
  CARDS = topic.cards || [];
  TOPIC_ID = topic.id;
  /* เริ่มที่คีย์ของบัญชีล่าสุดที่เครื่องนี้จดไว้ กันหน้าแรกกะพริบเป็นของคนอื่น
     ถ้า onChange บอกว่าเป็นคนอื่นหรือยังไม่ล็อกอิน useAccount() จะสลับให้เอง */
  ACCT = (window.KPRANK && KPRANK.lastUid) ? KPRANK.lastUid() : null;
  CLOUDOK = false;
  KEY = keyFor(ACCT);
  S = load();
  const set=(id,v)=>{const el=$(id); if(el&&v) el.textContent=v;};
  set('title', topic.title); set('sub', topic.sub); set('note', topic.note);
  if(topic.title) document.title = topic.title + ' · KP Science';
  /* ---------- รีเซตเลเวล (ครูสั่ง 14 ธ.ค. 2569) ----------
     กลับไปด่าน 1 และล้าง EXP ของทุกด่าน แต่เก็บแต้มสะสม การ์ด สถิติถูก/ผิด และเวลารายข้อไว้
     เพราะครูยังต้องดูใบผลข้อ 4–5 ย้อนหลัง และเด็กไม่ควรลบร่องรอยของตัวเองได้
     ต้องยืนยันในกล่องกลางจอก่อนทุกครั้ง · gen เพิ่มหนึ่ง เครื่องอื่นจะได้ไม่ดันเลเวลเดิมกลับขึ้นมา */
  const rb=$('reset');
  if(rb){ rb.textContent='รีเซตเลเวล'; rb.onclick=resetAsk; }
  /* นับวันที่เข้ามาทำ สะสมอย่างเดียว ขาดวันไม่รีเซ็ต จะได้ไม่กลายเป็นภาระ
     (ถ้ามีระบบบัญชี useAccount() จะนับให้อีกครั้งด้วยคีย์ของบัญชีที่ถูกต้อง) */
  S.days=S.days||[];
  if(S.days.indexOf(today())<0){ S.days.push(today()); if(S.days.length>400) S.days.shift(); save(); }
  /* แถบบัญชี — ล็อกอิน ออกจากระบบ หรือสลับคน ต้องสลับทั้งคีย์และ S แล้ววาดใหม่ทั้งหน้า */
  if(window.KPAUTH){
    KPAUTH.mount($('acct'));
    let seen = '\u0000';                 /* ค่าที่ยังไม่เคยเท่ากับ uid ใดและไม่เท่ากับ null */
    KPAUTH.onChange(u=>{
      const uid = u ? u.uid : null;
      if(uid === seen){ gateUI(); return; }
      seen = uid;
      useAccount(u);
    });
    window.addEventListener('beforeunload',()=>{ try{KPAUTH.flush();}catch(e){} });
  }
  const mp=$('map');
  if(mp) mp.addEventListener('click', e=>{
    const b=e.target.closest('button[data-m]'); if(!b||b.disabled) return;
    setMap(+b.dataset.m);
  });
  const pi=$('pinfo'), mo=$('more');
  if(pi && mo) pi.onclick=()=>{
    const open = mo.hidden;
    mo.hidden = !open; pi.setAttribute('aria-expanded', open?'true':'false');
    pi.classList.toggle('on', open);
    if(open) mo.innerHTML = moreHTML(LEVELS.find(l=>l.n===S.lv)||LEVELS[0]);
  };
  gateUI();
  questUI(); cardsUI();
  const sh=$('share');
  if(sh) sh.onclick=()=>{ const b=$('sharebox'); if(b && !b.hidden){ b.hidden=true; } else { shareUI(); } };
  const rb2=$('rankbtn');
  if(rb2) rb2.onclick=()=>{ const b=$('rankbox'); if(b && !b.hidden){ b.hidden=true; } else { rankUI(); } };
  mySheetLink();
  next({});
}

/* สุ่มตัวอย่างโจทย์ออกมาเป็นข้อมูลล้วน สำหรับทำเอกสารให้ครูตรวจว่าโจทย์ครบและถูกไหม
   ใช้เส้นทางเดียวกับที่เด็กเห็นจริง ๆ (build + fill + figFor) เอกสารจึงตรงกับเกมเสมอ */
function sample(topic, per){
  LEVELS = topic.levels; T = topic.templates; FIGS = topic.figs || {};
  UNITS = topic.units || UNITS_DEFAULT;
  const out = [];
  for(const tpl of T){
    const draws = [];
    for(let i=0; i<(per||3); i++){
      const q = build(tpl);
      if(!q) continue;
      const env = q.env;
      draws.push({
        scene: tpl.scene ? fill(tpl.scene, env) : '',
        q: fill(tpl.q, env),
        fig: tpl.id in FIGS ? figFor(tpl, env) : '',
        hint: tpl.h ? fill(tpl.h, env) : '',
        mc: tpl.mc ? tpl.mc.map(o=>({t:fill(o.t,env), ok:!!o.ok, why:o.why?fill(o.why,env):''})) : null,
        ans: tpl.mc ? null : (tpl.f||[]).map((f,i)=>({
          l: fill(f.l, env), v: env['A'+(i+1)], u: f.u || (f.opts ? '' : '')
        })),
        sub: tpl.sub ? fill(tpl.sub.q, env) : '',
      });
    }
    out.push({id:tpl.id, lv:tpl.lv, vset:(tpl.vset||[]).length, draws});
  }
  return {levels: LEVELS, items: out};
}

/* build เปิดไว้ให้เครื่องมือตรวจเรียกได้ จะได้ดูพารามิเตอร์ที่สุ่มกับคำตอบคู่กัน
   ตอนไล่ตรวจว่าสูตรในไฟล์หัวข้อถูกจริงไหม */
window.DRILL = Object.assign(window.DRILL||{}, {start, sample, build, U, UNITS, CCW, CW, RULE,
  fig:{G, beamFig, armFig, lFig, angleFig, FW, FX0, FX1}});
})();
