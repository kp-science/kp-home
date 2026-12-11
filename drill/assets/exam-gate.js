/* หน้าพรีเทส: คนที่เคยส่งคำตอบแล้ว ให้เห็นปุ่มดาวน์โหลดผลล่าสุดกับปุ่มทำอีกครั้ง แทนช่องกรอกชื่อ
   คนที่ยังไม่เคยทำเห็นหน้าเดิมทุกอย่าง (ครูสั่ง 11 ธ.ค. 2569)
   ใช้ร่วมทุกชุดใน drill/exam/ โดยไม่แตะโค้ดในหน้า: อ่านผลจากคลาวด์ด้วย KPAUTH.pull
   ปุ่มทำอีกครั้งเติมชื่อ ห้อง เลขที่ จากครั้งก่อนแล้วกดปุ่มเริ่มของหน้าเดิม ซึ่งจะออกชุดสุ่มตัวเลขรอบถัดไปให้เอง
   หน้า my/ ที่เปิดด้วย ?dl=1 จะเปิดหน้าต่างพิมพ์ให้ทันทีที่รายงานโหลดเสร็จ เลือกบันทึกเป็น PDF ได้ */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const DL_TEXT='ดาวน์โหลดผลคะแนนล่าสุด';

/* ---------- หน้า my/ : ?dl=1 พิมพ์อัตโนมัติ ---------- */
if(/[?&]dl=1/.test(location.search) && $('print')){
  let n=0;
  const t=setInterval(()=>{
    const p=$('print');
    if(p && !p.hidden){ clearInterval(t); history.replaceState(null,'',location.pathname); setTimeout(()=>window.print(), 400); }
    else if(++n>120) clearInterval(t);          /* รอไม่เกินราว 1 นาที */
  }, 500);
  return;
}

/* ---------- หน้าเริ่มทำแบบทดสอบ ---------- */
const gate=$('gate'), who=$('who');
if(!gate || !who || !window.KPAUTH) return;
const slug=location.pathname.split('/').filter(Boolean).filter(s=>!/\.html?$/.test(s)).pop();
const TOPIC='exam-'+slug;

/* กล่องสำหรับคนที่ทำแล้ว */
const box=document.createElement('div');
box.id='prevdone'; box.hidden=true;
box.innerHTML='<p id="pdinfo" style="margin:.2rem 0 .7rem"></p>'+
  '<div class="step" style="justify-content:flex-start;flex-wrap:wrap;gap:.5rem">'+
  '<button class="primary" id="pddl" type="button">'+DL_TEXT+'</button>'+
  '<button id="pdagain" type="button">ทำอีกครั้ง</button></div>'+
  '<div class="warn" id="pdwarn"></div>'+
  '<p class="note" id="pdnote">ผลครั้งแรกยังเก็บไว้ให้ครูเหมือนเดิม</p>';
/* ชุดที่มีคลังสุ่ม (bank.js) ทำซ้ำแล้วตัวเลขเปลี่ยน ชุดที่ไม่มีได้ข้อเดิม */
fetch('bank.js',{method:'HEAD'}).then(r=>{ if(r.ok){ const n=$('pdnote'); if(n) n.textContent='ทำอีกครั้งจะได้โจทย์เรื่องเดิมแต่ตัวเลขเปลี่ยน ผลครั้งแรกยังเก็บไว้ให้ครูเหมือนเดิม'; } }).catch(()=>{});
who.parentNode.insertBefore(box, who.nextSibling);

/* ปุ่มดาวน์โหลดในกล่อง ส่งคำตอบแล้ว (กรณีส่งจากเครื่องนี้) */
const done=$('done'), dstep=done && done.querySelector('.step');
if(dstep && !$('donedl')){
  const b=document.createElement('button'); b.id='donedl'; b.type='button'; b.textContent=DL_TEXT;
  b.onclick=()=>{ location.href='my/?dl=1'; };
  dstep.insertBefore(b, dstep.children[1]||null);
}

let last=null, turn=0;
function reset(){ box.hidden=true; who.style.display=''; last=null; }

$('pddl').onclick=()=>{ location.href='my/?dl=1'; };
$('pdagain').onclick=()=>{
  const t=(last && last.tries) || {};
  const nk=Object.keys(t).find(k=>k.indexOf('n:')===0);
  const name=nk ? nk.slice(2) : '';
  const room=t.room ? ((t.grade||5)+'/'+t.room) : '';
  const no=+t.no||0;
  box.hidden=true; who.style.display='';
  if(name && room && no>=1){
    $('nm').value=name; $('room').value=room; $('no').value=no;
    $('start').click();
  }else if(!name && !room && !no){
    $('skip').click();                            /* ครั้งก่อนกดข้ามไม่กรอก */
  }else{
    /* ข้อมูลครั้งก่อนไม่ครบ ให้กรอกเองในฟอร์มเดิม */
    if(name) $('nm').value=name; if(room) $('room').value=room; if(no) $('no').value=no;
  }
};

KPAUTH.onChange(async u=>{
  const my=++turn; reset();
  if(!u) return;
  let r=null;
  try{ r=await KPAUTH.pull(TOPIC); }catch(e){ r=null; }
  if(my!==turn || !r || !r.ok || !r.data) return;
  const t=r.data.tries||{};
  const had=Object.keys(t).some(k=>/^\d+$/.test(k) || k==='f1');
  if(!had) return;                                /* ยังไม่เคยส่ง หน้าเหมือนเดิม */
  if(gate.hidden) return;                         /* หน้ากำลังโชว์ข้อสอบหรือกล่องส่งแล้วอยู่ ไม่แทรก */
  last=r.data;
  const n=r.data.gen||1;
  const ts=r.data.updatedAt && r.data.updatedAt.toDate ? r.data.updatedAt.toDate() : null;
  $('pdinfo').innerHTML='<b>คุณเคยทำแบบทดสอบนี้แล้ว</b>'+(n>1?' '+n+' ครั้ง':'')+
    (ts?' · ส่งล่าสุด '+ts.toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'numeric'})+
        ' '+ts.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+' น.':'');
  who.style.display='none';
  box.hidden=false;
});
})();
