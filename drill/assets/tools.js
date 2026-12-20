/* กระดานทดเลข + เครื่องคิดเลข — เรียกออกมาเมื่อต้องการ ปิดไว้เป็นค่าตั้งต้น
   เหตุผลที่ต้องมี: โจทย์โมเมนต์คิดในใจไม่ได้ ถ้าไม่มีที่ทด เด็กจะเดาคำตอบ
   ซึ่งทำให้ระบบเลือดลงโทษผิดคน และเราจะอ่านไม่ออกว่าใครไม่เข้าใจจริง
   ออกแบบให้ไม่กินที่หน้าจอ: มีปุ่มกลมสองปุ่มมุมขวาล่าง กดแล้วแผ่นลอยขึ้นมา */
window.KPTOOLS = (function(){
"use strict";

const ICO = {
  pad: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h11l5 5v13H4z"/><path d="M15 3v5h5"/><path d="M8 13.5l3 3 5.5-6"/></svg>',
  calc:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M7.5 7h9"/><path d="M8 12h.01M12 12h.01M16 12h.01M8 16.5h.01M12 16.5h.01M16 16.5h.01"/></svg>',
  x:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>',
  er:  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 20h12"/><path d="M15.5 6.5l3 3-8 8h-4l-2-2z"/></svg>',
  big: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
  sml: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 11h-6V5M5 13h6v6M13 11l7-7M11 13l-7 7"/></svg>',
  bin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg>',
};

/* ---------- โครงหน้าจอ ---------- */
const dock = document.createElement('div');
dock.className = 'kt-dock';
dock.innerHTML =
  '<button type="button" class="kt-fab" data-v="pad" title="กระดานทด" aria-label="กระดานทด">'+ICO.pad+'</button>' +
  '<button type="button" class="kt-fab" data-v="calc" title="เครื่องคิดเลข" aria-label="เครื่องคิดเลข">'+ICO.calc+'</button>';

const panel = document.createElement('section');
panel.className = 'kt-panel';
panel.hidden = true;
panel.innerHTML =
  '<div class="kt-grip" title="ลากมุมนี้เพื่อปรับขนาดกระดาน" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M2 8L8 2M2 13L13 2"/></svg></div>' +
  '<div class="kt-head">' +
    '<strong class="kt-title">กระดานทด</strong>' +
    '<div class="kt-act" id="kt-act"></div>' +
    '<button type="button" class="kt-close" aria-label="ปิด">'+ICO.x+'</button>' +
  '</div>' +
  '<div class="kt-body">' +
    '<div class="kt-pad" hidden><canvas id="kt-cv"></canvas></div>' +
    '<div class="kt-calc" hidden>' +
      '<input id="kt-out" class="kt-out num" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="ช่องคิดเลข">' +
      '<div class="kt-keys" id="kt-keys"></div>' +
    '</div>' +
  '</div>';

document.body.appendChild(panel);
document.body.appendChild(dock);
document.body.classList.add('has-kt');   /* เว้นที่ท้ายหน้าไม่ให้ปุ่มลอยทับปุ่มใน footer */

const $  = s => panel.querySelector(s);
const padBox = $('.kt-pad'), calcBox = $('.kt-calc'), title = $('.kt-title'), act = $('#kt-act');
let view = null;

/* ---------- กระดานทด ----------
   วาดด้วย pointer event ตัวเดียว จึงใช้ได้ทั้งเมาส์ นิ้ว และปากกา */
const cv = $('#kt-cv');
/* desynchronized: ให้เบราว์เซอร์ที่รองรับส่งเส้นขึ้นจอทันที ไม่ต้องรอคิววาดพร้อมทั้งหน้า (ตัวที่ไม่รองรับจะข้ามไปเอง) */
const ctx = cv.getContext('2d', {desynchronized:true}) || cv.getContext('2d');
let erase = false, sized = false, inked = false, cw = 0, ch = 0;

/* ความละเอียดเกิน 2 เท่าตาแยกไม่ออก แต่ทำให้มือถือวาดช้าลง */
const ratio = () => Math.min(2, window.devicePixelRatio || 1);

function sizeCanvas(){
  const dpr = ratio();
  const w = Math.max(240, cv.clientWidth), h = Math.max(160, cv.clientHeight);
  const W = Math.round(w*dpr), H = Math.round(h*dpr);
  if (sized && cv.width === W && cv.height === H) return;
  /* เก็บรอยเดิมไว้ก่อนเปลี่ยนขนาด ไม่งั้นที่ทดไว้หายตอนหมุนจอ
     ก๊อปลง canvas อีกใบตรง ๆ (เดิมแปลงเป็นไฟล์ PNG ทุกครั้ง ลากปรับขนาดแล้วกระตุก) */
  let old = null;
  if (sized && inked){ old = document.createElement('canvas'); old.width = cv.width; old.height = cv.height; old.getContext('2d').drawImage(cv,0,0); }
  const ow = cw, oh = ch;
  cv.width = W; cv.height = H;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  sized = true; cw = w; ch = h;
  /* วางรอยเดิมขนาดเท่าเดิม ไม่ยืดตามกระดาน (ขยายกระดานแล้วตัวหนังสือที่ทดไว้ต้องไม่บิด) */
  if (old) ctx.drawImage(old,0,0,ow,oh);
  if (cur) pen();        /* ตั้งขนาดใหม่ล้างค่าปากกาไปด้วย ถ้ากำลังเขียนอยู่ต้องตั้งคืน */
}

function ink(){ return getComputedStyle(panel).getPropertyValue('--ink').trim() || '#222'; }
function pen(){
  ctx.strokeStyle = ink();
  ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
  ctx.lineWidth = erase ? 18 : 2.2;
}

/* เส้นที่กำลังเขียน: จำว่ามาจากนิ้วหรือปากกาอันไหน (id) และตำแหน่งกระดาน (วัดครั้งเดียวตอนจรดปากกา) */
let cur = null, penAt = -1e9;
const PALM = 20000;    /* ใช้ปากกาอยู่ ภายใน 20 วินาทีนี้ไม่รับนิ้ว เพราะมักเป็นฝ่ามือที่วางบนจอ */

function begin(e){
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.pointerType === 'pen') penAt = e.timeStamp;
  else if (e.pointerType === 'touch' && e.timeStamp - penAt < PALM) return;
  if (cur && !(e.pointerType === 'pen' && cur.type !== 'pen')) return;   /* นิ้วที่สองไม่รับ แต่ปากกามาทีหลังให้ปากกาแทน */
  const r = cv.getBoundingClientRect();
  cur = {id:e.pointerId, type:e.pointerType, ox:r.left+cv.clientLeft, oy:r.top+cv.clientTop, x:0, y:0, px:0, py:0, ts:e.timeStamp};
  cur.x = cur.px = e.clientX-cur.ox; cur.y = cur.py = e.clientY-cur.oy;
  try { cv.setPointerCapture(e.pointerId); } catch(err){}
  pen();
  /* แตะทีเดียวให้เป็นจุด ไม่ใช่ไม่มีอะไรเกิดขึ้น */
  ctx.beginPath(); ctx.moveTo(cur.x, cur.y); ctx.lineTo(cur.x+0.01, cur.y); ctx.stroke();
  if (!erase) inked = true;
}
/* เก็บทุกจุดที่ปากกาส่งมาระหว่างเฟรม (จอบางรุ่นส่ง 240 จุดต่อวินาที) แล้วลากเป็นเส้นโค้งในครั้งเดียว
   ปลายเส้นไปถึงจุดล่าสุดเสมอ เส้นจึงไม่ตามหลังปากกา */
function trace(e){
  if (!cur || e.pointerId !== cur.id) return;
  if (cur.type === 'pen') penAt = e.timeStamp;
  let list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
  if (!list || !list.length) list = [e];
  let n = 0;
  for (const q of list){
    if (q.timeStamp < cur.ts) continue;              /* จุดที่วาดไปแล้วจาก pointerrawupdate */
    const x = q.clientX-cur.ox, y = q.clientY-cur.oy, dx = x-cur.x, dy = y-cur.y, d = Math.hypot(dx,dy);
    cur.ts = q.timeStamp;
    if (d < 0.2) continue;
    if (!n++){ ctx.beginPath(); ctx.moveTo(cur.x, cur.y); }
    const ax = cur.x-cur.px, ay = cur.y-cur.py, a = Math.hypot(ax,ay);
    /* ออกจากจุดเดิมตามทิศที่ลากมา มุมจึงมน แต่ถ้าหักมุมจริง (เช่น เลข 7) ให้คมตามที่เขียน */
    if (a > 0.2 && ax*dx+ay*dy > 0.3*a*d){ const k = d/a/3; ctx.bezierCurveTo(cur.x+ax*k, cur.y+ay*k, x-dx/3, y-dy/3, x, y); }
    else ctx.lineTo(x, y);
    cur.px = cur.x; cur.py = cur.y; cur.x = x; cur.y = y;
  }
  if (n) ctx.stroke();
}
function end(e){ if (cur && e.pointerId === cur.id){ if (e.type === 'pointerup') trace(e); cur = null; } }

cv.addEventListener('pointerdown', e => { begin(e); e.preventDefault(); });
/* pointerrawupdate มาทันทีที่ปากกาขยับ ไม่ต้องรอเฟรมถัดไป (มีใน Chrome/Edge) ที่อื่นใช้ pointermove */
if ('onpointerrawupdate' in window) cv.addEventListener('pointerrawupdate', trace);
cv.addEventListener('pointermove', trace);
cv.addEventListener('pointerup', end);
cv.addEventListener('pointercancel', end);
cv.addEventListener('lostpointercapture', end);
/* iPad/iPhone: กันระบบรอดูว่าจะเลื่อนหน้า ซูม เลือกข้อความ หรือแปลงลายมือเป็นตัวพิมพ์ ซึ่งทำให้เส้นออกช้าหรือขาด */
['touchstart','touchmove'].forEach(t => cv.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, {passive:false}));
cv.addEventListener('contextmenu', e => e.preventDefault());

function wipe(){
  if (!sized) return;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,cv.width,cv.height); ctx.restore();
  inked = false;
}

const PAD_ACT =
  '<button type="button" class="kt-tb on" data-t="pen" title="ปากกา" aria-label="ปากกา">'+ICO.pen+'</button>' +
  '<button type="button" class="kt-tb" data-t="er" title="ยางลบ" aria-label="ยางลบ">'+ICO.er+'</button>' +
  '<button type="button" class="kt-tb" data-t="clr" title="ล้างกระดาน" aria-label="ล้างกระดาน">'+ICO.bin+'</button>' +
  '<button type="button" class="kt-tb" data-t="size" id="kt-size">'+ICO.big+'</button>';

act.addEventListener('click', e => {
  const b = e.target.closest('.kt-tb'); if (!b) return;
  const t = b.dataset.t;
  if (t === 'clr'){ wipe(); return; }
  if (t === 'size'){ cycleSize(); return; }
  erase = (t === 'er');
  act.querySelectorAll('.kt-tb[data-t="pen"],.kt-tb[data-t="er"]')
     .forEach(x => x.classList.toggle('on', x.dataset.t === t));
});

/* ---------- ขนาดกระดาน (ครูสั่ง 12 ธ.ค. 2569 ให้ใหญ่ขึ้นหรือปรับขนาดได้) ----------
   ปุ่มวนขนาด ปกติ → ใหญ่ → เต็มจอ · หรือลากมุมซ้ายบนของแผ่นเพื่อปรับเองตามใจ
   ขนาดจำไว้ในเครื่อง เปิดครั้งหน้าได้ขนาดเดิม · เครื่องคิดเลขใช้ขนาดเดิมเสมอ */
const SIZE_KEY = 'kp-drill-pad-size';
const SIZES = ['n', 'l', 'f'];
const SIZE_NAME = {n:'ขนาดปกติ', l:'ขนาดใหญ่', f:'เต็มจอ'};
let size = {m:'n', w:0, h:0};
try { size = Object.assign(size, JSON.parse(localStorage.getItem(SIZE_KEY) || '{}')); } catch(e){}
let sizing = 0;
function applySize(){
  panel.classList.toggle('kt-l', size.m === 'l');
  panel.classList.toggle('kt-f', size.m === 'f');
  panel.classList.toggle('kt-c', size.m === 'c');
  if (size.m === 'c'){ panel.style.setProperty('--kt-w', size.w+'px'); panel.style.setProperty('--kt-ch', size.h+'px'); }
  else { panel.style.removeProperty('--kt-w'); panel.style.removeProperty('--kt-ch'); }
  const b = act.querySelector('#kt-size');
  if (b){
    const nx = SIZES[(SIZES.indexOf(size.m)+1) % SIZES.length] || 'l';
    b.innerHTML = size.m === 'f' ? ICO.sml : ICO.big;
    b.title = 'เปลี่ยนเป็น' + SIZE_NAME[nx]; b.setAttribute('aria-label', b.title);
  }
  if (view === 'pad' && !sizing) sizing = requestAnimationFrame(() => { sizing = 0; if (view === 'pad') sizeCanvas(); });
}
function saveSize(){ try { localStorage.setItem(SIZE_KEY, JSON.stringify(size)); } catch(e){} }
function cycleSize(){
  const i = SIZES.indexOf(size.m);
  size.m = SIZES[(i < 0 ? 0 : i+1) % SIZES.length];   /* ขนาดที่ลากเองกดแล้วไปขนาดปกติก่อน */
  saveSize(); applySize();
}
/* ลากมุมซ้ายบน (แผ่นติดมุมขวาล่าง ลากขึ้นซ้ายคือขยาย) ใช้ได้ทั้งเมาส์ นิ้ว ปากกา */
const grip = $('.kt-grip');
let drag = null;
grip.addEventListener('pointerdown', e => {
  if (view !== 'pad') return;
  const pr = panel.getBoundingClientRect(), cr = cv.getBoundingClientRect();
  drag = {x:e.clientX, y:e.clientY, w:pr.width, h:cr.height};
  try { grip.setPointerCapture(e.pointerId); } catch(err){}
  e.preventDefault();
});
grip.addEventListener('pointermove', e => {
  if (!drag) return;
  const maxW = window.innerWidth - 24, maxH = window.innerHeight - 170;
  size = {m:'c',
    w: Math.round(Math.max(260, Math.min(maxW, drag.w + drag.x - e.clientX))),
    h: Math.round(Math.max(160, Math.min(maxH, drag.h + drag.y - e.clientY)))};
  applySize(); e.preventDefault();
});
const endDrag = () => { if (drag){ drag = null; saveSize(); } };
grip.addEventListener('pointerup', endDrag);
grip.addEventListener('pointercancel', endDrag);

/* ---------- เครื่องคิดเลข ----------
   คิดเฉพาะเลขคณิตและรากที่สอง พอกับโจทย์โมเมนต์ และไม่ต้องพึ่งไลบรารีข้างนอก */
const out = $('#kt-out'), keys = $('#kt-keys');
const KEYS = [
  ['C','k'],['←','k'],['(','k'],[')','k'],
  ['7','k'],['8','k'],['9','k'],['÷','k op'],
  ['4','k'],['5','k'],['6','k'],['×','k op'],
  ['1','k'],['2','k'],['3','k'],['−','k op'],
  ['0','k'],['.','k'],['√','k op'],['+','k op'],
  ['=','k eq wide4'],
];
keys.innerHTML = KEYS.map(([t,c]) =>
  '<button type="button" class="'+c+'" data-k="'+t+'">'+t+'</button>').join('');

/* อ่านนิพจน์เองตามลำดับที่เด็กเรียน: วงเล็บ → √ และยกกำลัง → คูณหาร → บวกลบ
   √ คลุมแค่ตัวเลขหรือวงเล็บที่ตามมาติดกัน √16×3 = 12 ถ้าจะคลุมทั้งก้อนให้ใส่วงเล็บ √(16×3)
   เขียนติดกันคือคูณ เช่น 2√9 หรือ 2(3+1) · วงเล็บที่ลืมปิดตอนท้ายปิดให้เอง */
function evaluate(s){
  const t = s.match(/\d+\.?\d*|\.\d+|[-+*/^()√]/g) || [];
  if (t.join('') !== s) throw new Error('อ่านไม่ได้');
  let i = 0;
  const sum = () => { let v = prod(); while (t[i]==='+' || t[i]==='-') v = t[i++]==='+' ? v+prod() : v-prod(); return v; };
  const prod = () => { let v = sign();
    for(;;){
      if (t[i]==='*'){ i++; v *= sign(); }
      else if (t[i]==='/'){ i++; v /= sign(); }
      else if (t[i]==='(' || t[i]==='√' || (/^[\d.]/.test(t[i]||'') && t[i-1]===')')) v *= pow();
      else return v;
    } };
  const sign = () => { if (t[i]==='-'){ i++; return -sign(); } if (t[i]==='+'){ i++; return sign(); } return pow(); };
  const pow = () => { const v = atom(); if (t[i]==='^'){ i++; return Math.pow(v, sign()); } return v; };
  const atom = () => {
    const k = t[i++];
    if (k==='√') return Math.sqrt(atom());
    if (k==='('){ const v = sum(); if (t[i]===')') i++; else if (i < t.length) throw new Error('วงเล็บ'); return v; }
    if (k===undefined || !/^[\d.]/.test(k)) throw new Error('ขาดตัวเลข');
    return parseFloat(k);
  };
  const v = sum();
  if (i < t.length) throw new Error('เกิน');
  return v;
}
function calc(){
  const s = out.value.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/[,\s]/g,'');
  if (!s) { out.value = ''; return; }
  let v;
  try { v = evaluate(s); } catch(err){ return flash(); }
  if (!isFinite(v)) return flash();
  out.value = String(Math.round(v*1e10)/1e10);
}
function flash(){ out.classList.add('bad'); setTimeout(()=>out.classList.remove('bad'), 320); }

keys.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.k;
  if (k === 'C') out.value = '';
  else if (k === '←') out.value = out.value.slice(0,-1);
  else if (k === '=') calc();
  else out.value += k;
  out.focus();
});
out.addEventListener('keydown', e => {
  if (e.key === 'Enter'){ e.preventDefault(); calc(); }
});

/* ---------- เปิด ปิด สลับ ---------- */
function show(v){
  if (view === v){ close(); return; }
  view = v;
  panel.hidden = false;
  panel.classList.toggle('calc-on', v === 'calc');
  padBox.hidden = v !== 'pad'; calcBox.hidden = v !== 'calc';
  title.textContent = v === 'pad' ? 'กระดานทด' : 'เครื่องคิดเลข';
  act.innerHTML = v === 'pad' ? PAD_ACT : '';
  erase = false;         /* ปุ่มที่สร้างใหม่ไฮไลต์ปากกา ต้องเป็นปากกาจริง */
  dock.querySelectorAll('.kt-fab').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  panel.classList.toggle('pad-on', v === 'pad');
  document.body.classList.toggle('kt-writing', v === 'pad');
  if (v === 'pad') applySize(); else out.focus();
}
function close(){
  view = null; panel.hidden = true; cur = null;
  document.body.classList.remove('kt-writing');
  dock.querySelectorAll('.kt-fab').forEach(b => b.classList.remove('on'));
}

dock.addEventListener('click', e => {
  const b = e.target.closest('.kt-fab'); if (!b) return;
  show(b.dataset.v);
});
$('.kt-close').addEventListener('click', close);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && view) close(); });
window.addEventListener('resize', () => { if (view === 'pad') sizeCanvas(); });

/* โจทย์ข้อใหม่ ล้างกระดานให้ ที่ทดของข้อเก่าไม่มีประโยชน์และทำให้สับสน
   แต่ไม่แตะเครื่องคิดเลข เพราะเด็กมักเอาเลขจากข้อก่อนมาใช้ต่อ */
function newq(){ wipe(); }

return {open: show, close, wipe, newq, evaluate};
})();
