/* หน้าผลนักเรียนของแอดมิน — ทุกคนที่ล็อกอินเข้าทำ แยกเป็น เกม / พรีเทส แล้วแยกตามเรื่อง
   ข้อมูลมาจาก drill_scores ชุดเดียวกับหน้ามอนิเตอร์ (rules ให้อ่านทั้งคอลเลกชันได้เฉพาะครูกับแอดมิน)
   หน้านี้ซ่อนเนื้อหาจากคนที่ไม่ใช่แอดมิน — เป็นการซ่อนที่หน้าเว็บ ความปลอดภัยของข้อมูลยังอยู่ที่ rules
   เกม  = topicId แบบ 'm-ton.moment'      ชื่อและด่านอ่านจากไฟล์ของหัวข้อ (KPAUTH.topicMeta)
   พรีเทส = topicId แบบ 'exam-moment-m3-pre' คะแนนคิดด้วยเฉลยใน /drill/exam/<ชุด>/report/report.js
            ซึ่งโหลดเมื่อเปิดดูเรื่องนั้นเท่านั้น (ไฟล์ใหญ่) */
(function(){
"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ADMIN = 'komanepapato@gmail.com';
const META = window.TOPICMETA = window.TOPICMETA || {};

let docs = [], kind = 'game', open = {}, q = '', busy = false;
let catalog = [];          /* ทุกเรื่องที่หน้ารวมฝึกโจทย์มีลิงก์ไป — เรื่องที่ยังไม่มีใครทำก็ต้องขึ้น */

/* อ่านรายการเรื่องจากหน้ารวม /drill/ : เกม = data-topic="m-ton.astronomy" · พรีเทส = href="exam/astro-m1-pre/"
   เพิ่มเรื่องใหม่ในหน้ารวมเมื่อไร หน้านี้ก็เห็นเอง */
async function loadCatalog(){
  try{
    const html = await fetch('../').then(r => r.ok ? r.text() : '');
    const ids = new Set();
    html.replace(/data-topic="([a-z0-9-]+\.[a-z0-9-]+)"/g, (_, id) => ids.add(id));
    html.replace(/href="(?:\.\.\/)?exam\/([a-z0-9-]+)\/"/g, (_, x) => ids.add('exam-' + x));
    catalog = [...ids];
  }catch(e){ catalog = []; }
}
const preps = {};          /* topicId → KPREP ของพรีเทสชุดนั้น · null = โหลดไม่ได้ · Promise = กำลังโหลด */
const shown = {};          /* แถวพรีเทสที่กางดูรายข้อ */

const isExam = id => /^exam-/.test(id || '');
const nameOf = id => (META[id] && META[id].name) || id;
const levelsOf = id => (META[id] && META[id].levels) || [];
const num = n => Math.round(Number(n) || 0).toLocaleString('th-TH');
const whoOf = d => d.name || (d.email || '').split('@')[0] || 'ไม่ระบุชื่อ';
const tsOf = d => (d.updatedAt && d.updatedAt.toDate) ? d.updatedAt.toDate().getTime() : 0;
function ago(ms){
  if (!ms) return '—';
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 90) return 'เมื่อครู่';
  const m = Math.round(s / 60); if (m < 60) return m + ' นาทีที่แล้ว';
  const h = Math.round(m / 60); if (h < 24) return h + ' ชม.ที่แล้ว';
  const dy = Math.round(h / 24); return dy < 30 ? dy + ' วันที่แล้ว' : 'นานกว่าเดือน';
}
const isAdmin = u => !!u && u.emailVerified && String(u.email || '').toLowerCase() === ADMIN;

/* ---------- พรีเทส: โหลดตัวคิดคะแนนของชุด ----------
   report.js ทุกชุดตั้งชื่อ window.KPREP เหมือนกัน จึงต้องโหลดทีละไฟล์แล้วเก็บไว้ก่อนโหลดไฟล์ถัดไป */
let chain = Promise.resolve();
function prepOf(id){
  if (preps[id] !== undefined) return preps[id];
  const src = '../exam/' + id.slice(5) + '/report/report.js';
  preps[id] = chain = chain.then(() => new Promise(res => {
    window.KPREP = undefined;
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => res(window.KPREP || null);
    s.onerror = () => res(null);
    document.head.appendChild(s);
  })).then(P => { preps[id] = P; return P; });
  return preps[id];
}

/* แปลงเอกสารพรีเทสเป็นผลของคนหนึ่ง (ตรรกะเดียวกับหน้า exam/<ชุด>/results/) */
function exam(P, d){
  const N = P.N, t = d.tries || {};
  const last = Array.from({length:N}, (_, i) => +t[i + 1] || 0);
  const first = t.f1 ? P.unpack(t.f1, t.f2).slice(0, N) : last;
  const rd = +t.rd || 0, vkey = rd > 0 ? P.keyOf(+t.sd || 0, rd) : null;
  const nk = Object.keys(t).find(k => k.indexOf('n:') === 0);
  const r1 = P.mark({a:first}), r2 = P.mark({a:last, key:vkey});
  return {d, N, room: t.room ? ((t.grade || 3) + '/' + t.room) : '', no: +t.no || 0,
          name: nk ? nk.slice(2) : whoOf(d), first, last, ok1: r1.ok, ok2: r2.ok,
          s1: r1.score, s2: r2.score, gen: d.gen || 1, min: d.hp || 0, rd};
}

/* ---------- วาด ---------- */
function groups(){
  const by = new Map();
  /* ตอนค้นชื่อ แสดงเฉพาะเรื่องที่เจอ · ตอนไม่ค้น แสดงทุกเรื่อง รวมเรื่องที่ยังไม่มีใครทำ */
  if (!q) catalog.filter(id => isExam(id) === (kind === 'exam')).forEach(id => by.set(id, []));
  for (const d of docs){
    if (!d.topicId || isExam(d.topicId) !== (kind === 'exam')) continue;
    if (q && (whoOf(d) + ' ' + (d.email || '') + ' ' + JSON.stringify(Object.keys(d.tries || {}).filter(k => k.indexOf('n:') === 0))).toLowerCase().indexOf(q) < 0) continue;
    if (!by.has(d.topicId)) by.set(d.topicId, []);
    by.get(d.topicId).push(d);
  }
  /* เรื่องที่เพิ่งมีคนทำล่าสุดขึ้นก่อน */
  const last = l => l.length ? Math.max(...l.map(tsOf)) : -1;
  return [...by.entries()].sort((a, b) => last(b[1]) - last(a[1]) || nameOf(a[0]).localeCompare(nameOf(b[0]), 'th'));
}

function cells(d){
  const L = levelsOf(d.topicId), mm = d.m || {};
  const keys = L.length ? L.map(l => l.n) : Object.keys(mm).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
  if (!keys.length) return '';
  return '<div class="lvcells">' + keys.map((n, i) => {
    const v = Math.min(100, Math.round(Number(mm[n]) || 0));
    const cls = v >= 100 ? 'c-done' : n === d.lv ? 'c-now' : v > 0 ? 'c-part' : 'c-none';
    return '<i class="' + cls + '" title="' + esc('ด่าน ' + n + (L[i] ? ' ' + L[i].t : '') + ' · ' + v + '/100') +
      '"><span style="height:' + Math.max(6, v) + '%"></span></i>';
  }).join('') + '</div>';
}

function gameBody(id, list){
  const L = levelsOf(id);
  const rows = list.slice().sort((a, b) => (b.lv || 0) - (a.lv || 0) || (b.points || 0) - (a.points || 0) ||
    whoOf(a).localeCompare(whoOf(b), 'th')).map(d => {
    const tries = Object.values(d.tries || {}).reduce((t, x) => t + (Number(x) || 0), 0);
    return '<tr><td class="who"><b>' + esc(whoOf(d)) + '</b><span class="em">' + esc(d.email || '') + '</span></td>' +
      '<td class="num"><b>' + (d.lv || 1) + '</b>' + (L.length ? ' <span class="of">/ ' + L.length + '</span>' : '') + '</td>' +
      '<td class="num">' + num(d.points) + '</td><td class="num">' + num(tries) + '</td>' +
      '<td class="num">' + (d.downs ? num(d.downs) : '—') + '</td>' +
      '<td>' + cells(d) + '</td><td class="small">' + ago(tsOf(d)) + '</td></tr>';
  }).join('');
  return '<div class="tbox"><table class="tt"><thead><tr><th>นักเรียน</th><th>ด่านที่ถึง</th><th>แต้ม</th>' +
    '<th>ข้อที่ทำ</th><th>เลือดหมด</th><th>ความชำนาญแต่ละด่าน</th><th>ขยับล่าสุด</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
}

function chips(ok, a){
  return '<div class="qchips">' + ok.map((v, i) =>
    '<i class="' + (!a[i] ? 'q-skip' : v ? 'q-ok' : 'q-bad') + '" title="ข้อ ' + (i + 1) +
    (!a[i] ? ' · ไม่ได้ตอบ' : v ? ' · ถูก' : ' · ผิด') + '">' + (i + 1) + '</i>').join('') + '</div>';
}

function examBody(id, list){
  const P = preps[id];
  const link = '<p class="exlink"><a href="../exam/' + esc(id.slice(5)) + '/results/" target="_blank" rel="noopener">' +
    'เปิดหน้าวิเคราะห์ผลของชุดนี้ (รายข้อ ตัวลวง รายงานรายคน) →</a></p>';
  if (P === undefined || (P && typeof P.then === 'function')){
    prepOf(id).then(() => draw());
    return '<p class="sh-msg">กำลังโหลดเฉลยของชุดนี้…</p>';
  }
  if (!P) return '<p class="sh-msg">โหลดเฉลยของชุดนี้ไม่ได้ จึงคิดคะแนนไม่ได้</p>' + link;
  const R = list.map(d => exam(P, d)).sort((a, b) =>
    (a.room || '~').localeCompare(b.room || '~') || a.no - b.no || a.name.localeCompare(b.name, 'th'));
  const avg = k => R.length ? (R.reduce((s, r) => s + r[k], 0) / R.length).toFixed(1) : '0';
  const rows = R.map(r => {
    const key = r.d.uid + '_' + id, on = !!shown[key];
    return '<tr class="exrow' + (on ? ' on' : '') + '" data-k="' + esc(key) + '" tabindex="0" title="กดเพื่อดูรายข้อ">' +
      '<td class="small">' + esc(r.room || '—') + '</td><td class="num small">' + (r.no || '') + '</td>' +
      '<td class="who"><b>' + esc(r.name) + '</b><span class="em">' + esc(r.d.email || '') + '</span></td>' +
      '<td class="num"><b>' + r.s1 + '</b> <span class="of">/ ' + r.N + '</span></td>' +
      '<td class="num"><b>' + r.s2 + '</b> <span class="of">/ ' + r.N + '</span>' +
        (r.s2 !== r.s1 ? ' <span class="' + (r.s2 > r.s1 ? 'up' : 'dn') + '">' + (r.s2 > r.s1 ? '+' : '') + (r.s2 - r.s1) + '</span>' : '') + '</td>' +
      '<td class="num">' + r.gen + '</td><td class="num">' + (r.min ? r.min + ' นาที' : '—') + '</td>' +
      '<td class="small">' + ago(tsOf(r.d)) + '</td></tr>' +
      (on ? '<tr class="exdet"><td colspan="8">' +
        '<div class="qrow"><span>ครั้งแรก</span>' + chips(r.ok1, r.first) + '</div>' +
        (r.gen > 1 ? '<div class="qrow"><span>ล่าสุด' + (r.rd ? ' (ชุดสุ่ม รอบ ' + r.rd + ')' : '') + '</span>' + chips(r.ok2, r.last) + '</div>' : '') +
        '<div class="qleg"><i class="q-ok"></i>ถูก <i class="q-bad"></i>ผิด <i class="q-skip"></i>ไม่ได้ตอบ</div></td></tr>' : '');
  }).join('');
  return '<p class="exsum">เฉลี่ยครั้งแรก <b>' + avg('s1') + '</b> · เฉลี่ยครั้งล่าสุด <b>' + avg('s2') + '</b> จากเต็ม ' + P.N + '</p>' +
    '<div class="tbox"><table class="tt"><thead><tr><th>ห้อง</th><th>เลขที่</th><th>นักเรียน</th><th>ครั้งแรก</th>' +
    '<th>ล่าสุด</th><th>ทำกี่ครั้ง</th><th>เวลาที่ใช้</th><th>ส่งล่าสุด</th></tr></thead><tbody>' + rows + '</tbody></table></div>' + link;
}

function draw(){
  const all = new Set(catalog.concat(docs.map(d => d.topicId).filter(Boolean)));
  const nG = [...all].filter(id => !isExam(id)).length, nE = [...all].filter(isExam).length;
  $('kgame').textContent = nG; $('kexam').textContent = nE;
  document.querySelectorAll('[data-kind]').forEach(b => b.classList.toggle('on', b.dataset.kind === kind));
  const G = groups(), out = $('out');
  if (!G.length){
    out.innerHTML = '<p class="none">' + (q ? 'ไม่พบชื่อที่ค้น' : kind === 'game'
      ? 'ยังไม่มีนักเรียนที่ล็อกอินเข้าเล่นเกม' : 'ยังไม่มีนักเรียนที่ล็อกอินเข้าทำพรีเทส') + '</p>';
    return;
  }
  out.innerHTML = G.map(([id, list]) => {
    const people = new Set(list.map(d => d.uid)).size;
    const live = list.filter(d => Date.now() - tsOf(d) < 15 * 60000).length;
    const isOpen = !!open[id] || !!q;
    if (!list.length) return '<details class="topic empty" data-id="' + esc(id) + '"' + (isOpen ? ' open' : '') + '>' +
      '<summary><span class="tn">' + esc(nameOf(id)) + '</span><span class="tc">ยังไม่มีใครเข้าทำ</span></summary>' +
      (isOpen ? '<p class="sh-msg">ยังไม่มีนักเรียนที่ล็อกอินเข้า' + (kind === 'game' ? 'เล่นเกม' : 'ทำพรีเทส') +
        'เรื่องนี้ · คนที่ทำโดยไม่ล็อกอิน ผลอยู่ในเครื่องของเขาเท่านั้น</p>' : '') + '</details>';
    return '<details class="topic" data-id="' + esc(id) + '"' + (isOpen ? ' open' : '') + '>' +
      '<summary><span class="tn">' + esc(nameOf(id)) + '</span><span class="tc">' + people + ' คน' +
      (live ? ' · กำลังทำอยู่ ' + live : '') + ' · ล่าสุด ' + ago(Math.max(...list.map(tsOf))) + '</span></summary>' +
      (isOpen ? (kind === 'game' ? gameBody(id, list) : examBody(id, list)) : '') + '</details>';
  }).join('');
  out.querySelectorAll('details.topic').forEach(el => el.addEventListener('toggle', () => {
    const was = !!open[el.dataset.id];
    open[el.dataset.id] = el.open;
    if (el.open !== was) draw();
  }));
  out.querySelectorAll('tr.exrow').forEach(tr => {
    const flip = () => { shown[tr.dataset.k] = !shown[tr.dataset.k]; draw(); };
    tr.onclick = flip;
    tr.onkeydown = e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); flip(); } };
  });
}

async function pull(){
  if (busy) return;
  const msg = $('amsg'), btn = $('arefresh');
  busy = true; btn.disabled = true; msg.textContent = 'กำลังดึง…';
  const [got] = await Promise.all([KPAUTH.classList(), loadCatalog()]);
  busy = false; btn.disabled = false;
  if (!got){ msg.textContent = 'ดึงไม่สำเร็จ ลองกดดึงใหม่อีกครั้ง'; return; }
  docs = got;
  draw();
  msg.textContent = 'อัปเดตล่าสุด ' + new Date().toLocaleTimeString('th-TH', {hour:'2-digit', minute:'2-digit'});
  /* ชื่อเรื่องที่ยังไม่รู้จัก (เรื่องใหม่) อ่านจากไฟล์ของเรื่องนั้น แล้ววาดใหม่ */
  KPAUTH.topicMeta(catalog.concat(docs.map(d => d.topicId))).then(draw);
}

document.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { kind = b.dataset.kind; draw(); });
$('arefresh').onclick = pull;
$('aq').oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };

KPAUTH.mount($('acct'));
let first = true;
KPAUTH.onChange(u => {
  const ok = isAdmin(u);
  $('signinbar').classList.toggle('done', !!u);
  $('adminbox').hidden = !ok;
  $('notadmin').hidden = !u || ok;
  if (ok && first){ first = false; pull(); }
  if (!ok){ first = true; docs = []; $('out').innerHTML = ''; }
});
})();
