/* หน้าผลนักเรียนของแอดมิน — ทุกคนที่ล็อกอินเข้าทำ แยกเป็น เกม / พรีเทส แล้วแยกตามเรื่อง
   ข้อมูลมาจาก drill_scores ชุดเดียวกับหน้ามอนิเตอร์ (rules ให้อ่านทั้งคอลเลกชันได้เฉพาะครูกับแอดมิน)
   หน้าตา: แถบซ้าย = รายการเรื่อง (เกม / พรีเทส) · ขวา = รายชื่อและผลของเรื่องที่เลือก (ทีละ 25 คน)
   แต่ละเรื่องมีลิงก์ของตัวเอง (#m-ton.astronomy, #exam-astro-m1-pre) · จอแคบ แถบซ้ายเป็นแถวป้ายด้านบน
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

let docs = [], q = '', busy = false;
let cur = '';               /* เรื่องที่เลือกอยู่ (= hash ของหน้า เช่น #exam-astro-m1-pre) */
let per = 'all';            /* ช่วงเวลา: all · 7 · 30 · year — ตามเวลาที่ขยับล่าสุด (updatedAt) */
const PAGE = 25;
let limit = PAGE;           /* แสดงทีละ 25 คน กด “ดูเพิ่ม” ทีละ 25 */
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

/* ---------- กรอง ---------- */
function since(){
  if (per === 'all') return 0;
  if (per === 'year') return new Date(new Date().getFullYear(), 0, 1).getTime();
  return Date.now() - Number(per) * 86400000;
}
function match(d){
  if (tsOf(d) < since()) return false;
  if (!q) return true;
  const nk = Object.keys(d.tries || {}).filter(k => k.indexOf('n:') === 0).join(' ');
  return (whoOf(d) + ' ' + (d.email || '') + ' ' + nk).toLowerCase().indexOf(q) >= 0;
}
/* ทุกเรื่อง (รวมเรื่องที่ยังไม่มีใครทำ) → รายการเอกสารที่ผ่านตัวกรอง */
function topics(){
  const by = new Map();
  catalog.forEach(id => by.set(id, []));
  for (const d of docs){
    if (!d.topicId) continue;
    if (!by.has(d.topicId)) by.set(d.topicId, []);
    if (match(d)) by.get(d.topicId).push(d);
  }
  return by;
}
const lastOf = l => l.length ? Math.max(...l.map(tsOf)) : -1;
const liveOf = l => l.filter(d => Date.now() - tsOf(d) < 15 * 60000).length;

/* ---------- วาด ---------- */
function cells(d){
  const L = levelsOf(d.topicId), mm = d.m || {};
  const keys = L.length ? L.map(l => l.n) : Object.keys(mm).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
  if (!keys.length) return '';
  return '<div class="lvcells">' + keys.map((n, i) => {
    const v = Math.min(100, Math.round(Number(mm[n]) || 0));
    const cls = v >= 100 ? 'c-done' : n === d.lv ? 'c-now' : v > 0 ? 'c-part' : 'c-none';
    const a = Number((d.ok || {})[n]) || 0, b = Number((d.bad || {})[n]) || 0;
    return '<i class="' + cls + '" title="' + esc('ด่าน ' + n + (L[i] ? ' ' + L[i].t : '') + ' · ' + v + '/100' + (a + b ? ' · ถูก ' + a + ' ผิด ' + b : '')) +
      '"><span style="height:' + Math.max(6, v) + '%"></span></i>';
  }).join('') + '</div>';
}

/* ถูก/ผิดรวมทุกด่าน (เกมเริ่มเก็บ 10 ธ.ค. 2569 · ผลเก่าไม่มี = —) */
function okCell(d){
  const sum = o => Object.values(o || {}).reduce((t, x) => t + (Number(x) || 0), 0);
  const a = sum(d.ok), b = sum(d.bad);
  if (!a && !b) return '<td class="num small" title="ยังไม่มีข้อมูล (เริ่มเก็บ 10 ธ.ค. 2569)">—</td>';
  const run = Math.max(0, ...Object.values(d.run || {}).map(Number).filter(Number.isFinite));
  return '<td class="num" title="ถูกติดกันสูงสุด ' + run + ' ข้อ"><span class="okn">' + num(a) + '</span> · <span class="badn">' + num(b) + '</span>' +
    ' <span class="of">' + Math.round(100 * a / (a + b)) + '%</span></td>';
}

/* ---------- แบบโจทย์ที่ผิดบ่อย ----------
   เกมเก็บ qa (ครั้งที่ทำ) / qw (ครั้งที่ผิด) ต่อรหัสแบบโจทย์ (เริ่ม 10 ธ.ค. 2569)
   ข้อความโจทย์อ่านจาก topic.js ของเรื่องนั้น (ไฟล์เดียวกับที่เกมใช้) แทนตัวแปร {x} ด้วย … */
const tpls = {};           /* topicId → {id: {lv, q}} · null = อ่านไม่ได้ · Promise = กำลังโหลด */
function tplsOf(id){
  if (tpls[id] !== undefined) return tpls[id];
  tpls[id] = fetch('../' + id.replace('.', '/') + '/topic.js').then(r => r.ok ? r.text() : '').then(js => {
    const out = {};
    js.split(/\{id:\s*'/).slice(1).forEach(ch => {
      const k = ch.slice(0, ch.indexOf("'"));
      const q = ch.match(/\bq:\s*'((?:\\.|[^'\\])*)'/);
      if (!k || !q) return;
      const lv = ch.match(/\blv:\s*(\d+)/);
      out[k] = {lv: lv ? +lv[1] : 0, q: q[1].replace(/\\(.)/g, '$1').replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '…').replace(/\s+/g, ' ').trim()};
    });
    return (tpls[id] = Object.keys(out).length ? out : null);
  }).catch(() => (tpls[id] = null));
  return tpls[id];
}
const sumKeys = (list, k) => { const o = {}; list.forEach(d => { for (const t in (d[k] || {})) o[t] = (o[t] || 0) + (Number(d[k][t]) || 0); }); return o; };
let allWrong = false;      /* กด “ดูทุกแบบ” */
function wrongBody(id, list){
  const qa = sumKeys(list, 'qa'), qw = sumKeys(list, 'qw');
  const ids = Object.keys(qa);
  if (!ids.length) return '<h3 class="wh">แบบโจทย์ที่ผิดบ่อย</h3><p class="sh-msg">ยังไม่มีข้อมูล เกมเริ่มเก็บว่าแต่ละแบบโจทย์ทำกี่ครั้ง ผิดกี่ครั้ง ตั้งแต่ 10 ธ.ค. 2569 · จะขึ้นเมื่อนักเรียนเล่นหลังวันนั้น</p>';
  let T = tplsOf(id);
  if (T && typeof T.then === 'function'){ T.then(() => { if (cur === id) draw(); }); T = null; }
  const ppl = t => list.filter(d => (d.qa || {})[t]).length, pplW = t => list.filter(d => (d.qw || {})[t]).length;
  const rows = ids.map(t => ({t, a:qa[t], w:qw[t] || 0, r:(qw[t] || 0) / qa[t]}))
    .filter(x => x.w > 0)
    .sort((x, y) => (y.a >= 3) - (x.a >= 3) || y.r - x.r || y.w - x.w);
  const shown = allWrong ? rows : rows.slice(0, 12);
  const html = shown.map(x => {
    const m = T && T[x.t];
    return '<tr><td class="num"><b class="badn">' + Math.round(100 * x.r) + '%</b></td>' +
      '<td class="num">' + num(x.w) + ' / ' + num(x.a) + '</td><td class="num">' + pplW(x.t) + ' / ' + ppl(x.t) + '</td>' +
      '<td class="num">' + (m && m.lv ? m.lv : '—') + '</td><td class="qt"><span class="tid">' + esc(x.t) + '</span>' + esc(m ? m.q : '') + '</td></tr>';
  }).join('');
  return '<h3 class="wh">แบบโจทย์ที่ผิดบ่อย <span class="of">รวม ' + new Set(list.filter(d => d.qa).map(d => d.uid)).size + ' คนที่มีข้อมูล · เรียงตาม % ผิด (แบบที่ทำอย่างน้อย 3 ครั้งขึ้นก่อน)</span></h3>' +
    (rows.length ? '<div class="tbox"><table class="tt wt"><thead><tr><th>% ผิด</th><th>ผิด / ทำ (ครั้ง)</th><th>คนที่ผิด / คนที่ทำ</th><th>ด่าน</th><th>แบบโจทย์ (ตัวเลขสุ่มแทนด้วย …)</th></tr></thead><tbody>' + html + '</tbody></table></div>' +
      (rows.length > 12 ? '<div class="more"><button type="button" id="wall">' + (allWrong ? 'ย่อเหลือ 12 แบบ' : 'ดูทั้งหมด ' + rows.length + ' แบบ') + '</button></div>' : '')
      : '<p class="sh-msg">ยังไม่มีแบบโจทย์ที่มีคนตอบผิด</p>');
}

function gameBody(id, list){
  const L = levelsOf(id);
  const rows = list.slice().sort((a, b) => (b.lv || 0) - (a.lv || 0) || (b.points || 0) - (a.points || 0) ||
    whoOf(a).localeCompare(whoOf(b), 'th')).slice(0, limit).map(d => {
    const tries = Object.values(d.tries || {}).reduce((t, x) => t + (Number(x) || 0), 0);
    return '<tr><td class="who"><b>' + esc(whoOf(d)) + '</b><span class="em">' + esc(d.email || '') + '</span></td>' +
      '<td class="num"><b>' + (d.lv || 1) + '</b>' + (L.length ? ' <span class="of">/ ' + L.length + '</span>' : '') + '</td>' +
      '<td class="num">' + num(d.points) + '</td><td class="num">' + num(tries) + '</td>' +
      '<td class="num">' + (d.downs ? num(d.downs) : '—') + '</td>' + okCell(d) +
      '<td>' + cells(d) + '</td><td class="small">' + ago(tsOf(d)) + '</td>' +
      '<td><button type="button" class="sheetbtn" data-u="' + esc(d.uid) + '">ใบสรุป</button></td></tr>';
  }).join('');
  return '<div class="tbox"><table class="tt"><thead><tr><th>นักเรียน</th><th>ด่านที่ถึง</th><th>แต้ม</th>' +
    '<th>ข้อที่ทำ</th><th>เลือดหมด</th><th>ถูก · ผิด</th><th>ความชำนาญแต่ละด่าน</th><th>ขยับล่าสุด</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' + more(list.length) +
    wrongBody(id, list);
}

function more(n){
  if (n <= limit) return '';
  return '<div class="more"><span>แสดง ' + num(limit) + ' จาก ' + num(n) + ' คน</span>' +
    '<button type="button" id="amore">ดูเพิ่ม ' + Math.min(PAGE, n - limit) + ' คน</button></div>';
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
    prepOf(id).then(() => { if (cur === id) draw(); });
    return '<p class="sh-msg">กำลังโหลดเฉลยของชุดนี้…</p>';
  }
  if (!P) return '<p class="sh-msg">โหลดเฉลยของชุดนี้ไม่ได้ จึงคิดคะแนนไม่ได้</p>' + link;
  const R = list.map(d => exam(P, d)).sort((a, b) =>
    (a.room || '~').localeCompare(b.room || '~') || a.no - b.no || a.name.localeCompare(b.name, 'th'));
  const avg = k => R.length ? (R.reduce((s, r) => s + r[k], 0) / R.length).toFixed(1) : '0';
  const rows = R.slice(0, limit).map(r => {
    const key = r.d.uid + '_' + id, on = !!shown[key];
    return '<tr class="exrow' + (on ? ' on' : '') + '" data-k="' + esc(key) + '" tabindex="0" title="กดเพื่อดูรายข้อ">' +
      '<td class="small">' + esc(r.room || '—') + '</td><td class="num small">' + (r.no || '') + '</td>' +
      '<td class="who"><b>' + esc(r.name) + '</b><span class="em">' + esc(r.d.email || '') + '</span></td>' +
      '<td class="num"><b>' + r.s1 + '</b> <span class="of">/ ' + r.N + '</span></td>' +
      '<td class="num"><b>' + r.s2 + '</b> <span class="of">/ ' + r.N + '</span>' +
        (r.s2 !== r.s1 ? ' <span class="' + (r.s2 > r.s1 ? 'up' : 'dn') + '">' + (r.s2 > r.s1 ? '+' : '') + (r.s2 - r.s1) + '</span>' : '') + '</td>' +
      '<td class="num">' + r.gen + '</td><td class="num">' + (r.min ? r.min + ' นาที' : '—') + '</td>' +
      '<td class="small">' + ago(tsOf(r.d)) + '</td>' +
      '<td><button type="button" class="sheetbtn" data-u="' + esc(r.d.uid) + '">ใบสรุป</button></td></tr>' +
      (on ? '<tr class="exdet"><td colspan="9">' +
        '<div class="qrow"><span>ครั้งแรก</span>' + chips(r.ok1, r.first) + '</div>' +
        (r.gen > 1 ? '<div class="qrow"><span>ล่าสุด' + (r.rd ? ' (ชุดสุ่ม รอบ ' + r.rd + ')' : '') + '</span>' + chips(r.ok2, r.last) + '</div>' : '') +
        '<div class="qleg"><i class="q-ok"></i>ถูก <i class="q-bad"></i>ผิด <i class="q-skip"></i>ไม่ได้ตอบ</div></td></tr>' : '');
  }).join('');
  return '<p class="exsum">เฉลี่ยครั้งแรก <b>' + avg('s1') + '</b> · เฉลี่ยครั้งล่าสุด <b>' + avg('s2') + '</b> จากเต็ม ' + P.N + '</p>' +
    '<div class="tbox"><table class="tt"><thead><tr><th>ห้อง</th><th>เลขที่</th><th>นักเรียน</th><th>ครั้งแรก</th>' +
    '<th>ล่าสุด</th><th>ทำกี่ครั้ง</th><th>เวลาที่ใช้</th><th>ส่งล่าสุด</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' + more(R.length) + link;
}

/* ---------- ใบสรุปรายบุคคล ----------
   เตรียมข้อมูลของทุกคนในเรื่องนั้น (ไว้เทียบกลุ่ม) ลง localStorage แล้วเปิด /drill/teacher/sheet/#<เรื่อง>/<uid หรือ *>
   พรีเทสตั้งต้นที่การทำครั้งแรก เหมือนหน้าวิเคราะห์ผลของชุด (ครั้งหลังเห็นเฉลยแล้ว และอาจเป็นชุดสุ่ม) */
function openSheet(id, uid){
  const all = docs.filter(d => d.topicId === id && d.uid);
  let pack;
  if (isExam(id)){
    const P = preps[id];
    if (!P || typeof P.then === 'function'){ $('amsg').textContent = 'รอโหลดเฉลยของชุดนี้ก่อน'; return; }
    pack = {kind:'exam', title:nameOf(id), basis:'ตามการทำครั้งแรก', rows:all.map(d => {
      const r = exam(P, d);
      return {uid:d.uid, room:r.room, no:r.no, name:r.name, a:r.first, ts:tsOf(d)};
    })};
  } else {
    pack = {kind:'game', title:nameOf(id), levels:levelsOf(id), rows:all.map(d => ({uid:d.uid, name:whoOf(d), email:d.email || '',
      lv:d.lv || 1, m:d.m || {}, tries:d.tries || {}, points:d.points || 0, downs:d.downs || 0, gen:d.gen || 0, ts:tsOf(d),
      ok:d.ok || {}, bad:d.bad || {}, run:d.run || {}, qa:d.qa || {}, qw:d.qw || {}, tl:Array.isArray(d.tl) ? d.tl : []})),
      tpls:(tpls[id] && typeof tpls[id].then !== 'function') ? tpls[id] : null};
  }
  try{ localStorage.setItem('kp-admin-sheet:' + id, JSON.stringify(pack)); }
  catch(e){ $('amsg').textContent = 'เครื่องนี้เก็บข้อมูลชั่วคราวไม่ได้ จึงเปิดใบสรุปไม่ได้'; return; }
  window.open('sheet/#' + encodeURIComponent(id) + '/' + encodeURIComponent(uid), '_blank');
}

function sideItem(id, list){
  const n = new Set(list.map(d => d.uid)).size;
  return '<a href="#' + esc(id) + '" data-id="' + esc(id) + '" class="' + (id === cur ? 'on' : '') +
    (n ? '' : ' empty') + (liveOf(list) ? ' live' : '') + '"' + (id === cur ? ' aria-current="page"' : '') +
    ' title="' + esc(nameOf(id)) + '"><span>' + esc(nameOf(id)) + '</span><span class="c">' + n + '</span></a>';
}

function draw(){
  const by = topics();
  const sort = ids => ids.sort((a, b) => lastOf(by.get(b)) - lastOf(by.get(a)) || nameOf(a).localeCompare(nameOf(b), 'th'));
  const G = sort([...by.keys()].filter(id => !isExam(id))), E = sort([...by.keys()].filter(isExam));
  if (!by.has(cur)){
    /* ยังไม่ได้เลือก (หรือลิงก์ชี้เรื่องที่ไม่มี) → เรื่องที่เพิ่งมีคนทำล่าสุด */
    cur = [...G, ...E].sort((a, b) => lastOf(by.get(b)) - lastOf(by.get(a)))[0] || '';
  }
  $('side').innerHTML =
    '<h3>เกม <span>' + G.length + '</span></h3>' + G.map(id => sideItem(id, by.get(id))).join('') +
    '<h3>พรีเทส <span>' + E.length + '</span></h3>' + E.map(id => sideItem(id, by.get(id))).join('');
  const on = $('side').querySelector('a.on');
  if (on && window.matchMedia('(max-width:900px)').matches) on.scrollIntoView({block:'nearest', inline:'nearest'});

  const main = $('main');
  if (!cur){ main.innerHTML = '<p class="none">ยังไม่มีเรื่องให้แสดง</p>'; return; }
  const list = by.get(cur), ex = isExam(cur), all = docs.filter(d => d.topicId === cur);
  const people = new Set(list.map(d => d.uid)).size, live = liveOf(list);
  const perTxt = {all:'', '7':' ใน 7 วันที่ผ่านมา', '30':' ใน 30 วันที่ผ่านมา', year:' ในปีนี้'}[per];
  let html = '<div class="kindtag">' + (ex ? 'พรีเทส' : 'เกม') + '</div><h2>' + esc(nameOf(cur)) + '</h2>' +
    '<p class="sub">' + (people ? people + ' คน' + perTxt + (q ? ' (ตรงกับที่ค้น)' : '') +
      (live ? ' · กำลังทำอยู่ ' + live : '') + ' · ล่าสุด ' + ago(lastOf(list)) : '') +
      (all.length !== list.length ? (people ? ' · ' : '') + 'ทั้งหมด ' + new Set(all.map(d => d.uid)).size + ' คน' : '') + '</p>';
  if (!list.length){
    html += '<p class="sh-msg">' + (all.length ? 'ไม่มีใครตรงกับช่วงเวลาหรือชื่อที่ค้น'
      : 'ยังไม่มีนักเรียนที่ล็อกอินเข้า' + (ex ? 'ทำพรีเทส' : 'เล่นเกม') + 'เรื่องนี้ · คนที่ทำโดยไม่ล็อกอิน ผลอยู่ในเครื่องของเขาเท่านั้น') + '</p>';
    if (ex) html += '<p class="exlink"><a href="../exam/' + esc(cur.slice(5)) + '/results/" target="_blank" rel="noopener">เปิดหน้าวิเคราะห์ผลของชุดนี้ →</a></p>';
  } else {
    html += '<p class="sheetall"><button type="button" class="sheetbtn" data-u="*">ใบสรุปรายบุคคลทุกคน (พิมพ์ได้)</button></p>';
    html += ex ? examBody(cur, list) : gameBody(cur, list);
  }
  main.innerHTML = html;

  main.querySelectorAll('.sheetbtn').forEach(b => b.onclick = e => { e.stopPropagation(); openSheet(cur, b.dataset.u); });
  const wa = $('wall');
  if (wa) wa.onclick = () => { allWrong = !allWrong; draw(); };
  const m = $('amore');
  if (m) m.onclick = () => { limit += PAGE; draw(); };
  main.querySelectorAll('tr.exrow').forEach(tr => {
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

const fromHash = () => { try{ return decodeURIComponent(location.hash.slice(1)); }catch(e){ return ''; } };
cur = fromHash();
window.addEventListener('hashchange', () => {
  const h = fromHash();
  if (h && h !== cur){ cur = h; limit = PAGE; if (docs.length || catalog.length) draw(); }
});
document.querySelectorAll('[data-per]').forEach(b => b.onclick = () => {
  per = b.dataset.per; limit = PAGE;
  document.querySelectorAll('[data-per]').forEach(x => x.classList.toggle('on', x === b));
  draw();
});
$('arefresh').onclick = pull;
$('aq').oninput = e => { q = e.target.value.trim().toLowerCase(); limit = PAGE; draw(); };

KPAUTH.mount($('acct'));
let first = true;
KPAUTH.onChange(u => {
  const ok = isAdmin(u);
  $('signinbar').classList.toggle('done', !!u);
  $('adminbox').hidden = !ok;
  $('notadmin').hidden = !u || ok;
  if (ok && first){ first = false; pull(); }
  if (!ok){ first = true; docs = []; $('side').innerHTML = ''; $('main').innerHTML = ''; }
});
})();
