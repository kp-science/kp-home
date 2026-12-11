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
const ctx = cv.getContext('2d');
let drawing = false, erase = false, sized = false, inked = false, last = null, cw = 0, ch = 0;

function sizeCanvas(){
  const r = cv.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(240, Math.round(r.width)), h = Math.max(180, Math.round(r.height));
  if (sized && cv.width === Math.round(w*dpr) && cv.height === Math.round(h*dpr)) return;
  /* เก็บรอยเดิมไว้ก่อนเปลี่ยนขนาด ไม่งั้นที่ทดไว้หายตอนหมุนจอ */
  const old = sized && inked ? cv.toDataURL() : null;
  cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  sized = true;
  /* วางรอยเดิมขนาดเท่าเดิม ไม่ยืดตามกระดาน (ขยายกระดานแล้วตัวหนังสือที่ทดไว้ต้องไม่บิด) */
  const ow = cw, oh = ch; cw = w; ch = h;
  if (old){ const im = new Image(); im.onload = () => ctx.drawImage(im,0,0,ow,oh); im.src = old; }
}

function ink(){ return getComputedStyle(panel).getPropertyValue('--ink').trim() || '#222'; }

function pt(e){ const r = cv.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; }

cv.addEventListener('pointerdown', e => {
  cv.setPointerCapture(e.pointerId);
  drawing = true; last = pt(e);
  ctx.strokeStyle = ink();
  ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
  ctx.lineWidth = erase ? 18 : 2.2;
  /* แตะทีเดียวให้เป็นจุด ไม่ใช่ไม่มีอะไรเกิดขึ้น */
  ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(last[0]+0.01, last[1]); ctx.stroke();
  if (!erase) inked = true;
  e.preventDefault();
});
cv.addEventListener('pointermove', e => {
  if (!drawing) return;
  const p = pt(e);
  ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
  last = p; e.preventDefault();
});
const stop = () => { drawing = false; };
cv.addEventListener('pointerup', stop);
cv.addEventListener('pointercancel', stop);
cv.addEventListener('pointerleave', stop);

function wipe(){
  if (!sized) return;
  const dpr = window.devicePixelRatio || 1;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,cv.width,cv.height); ctx.restore();
  ctx.setTransform(dpr,0,0,dpr,0,0);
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
  if (view === 'pad') requestAnimationFrame(sizeCanvas);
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

function calc(){
  let s = out.value.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')
                   .replace(/√/g,'S(').replace(/,/g,'');
  /* ปิด ( ที่ค้างให้เอง เด็กลืมปิดวงเล็บบ่อยและไม่ควรเจอคำว่า error เพราะเรื่องนี้ */
  const open = (s.match(/\(/g)||[]).length - (s.match(/\)/g)||[]).length;
  if (open > 0) s += ')'.repeat(open);
  if (!/^[0-9+\-*/().^ S]*$/.test(s) || !s.trim()) { out.value = ''; return; }
  s = s.replace(/\^/g,'**');
  let v;
  try { v = new Function('S','"use strict";return ('+s+')')(Math.sqrt); }
  catch(err){ return flash(); }
  if (typeof v !== 'number' || !isFinite(v)) return flash();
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
  dock.querySelectorAll('.kt-fab').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  panel.classList.toggle('pad-on', v === 'pad');
  if (v === 'pad') applySize(); else out.focus();
}
function close(){
  view = null; panel.hidden = true;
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

return {open: show, close, wipe, newq};
})();
