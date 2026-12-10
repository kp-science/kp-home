/* ใบสรุปผลรายบุคคล (หน้า /drill/teacher/sheet/) — เปิดจากปุ่ม “ใบสรุป” ในหน้าผลนักเรียนของแอดมิน
   หน้าผลนักเรียนเตรียมข้อมูลไว้ใน localStorage 'kp-admin-sheet:<topicId>' แล้วเปิดหน้านี้ที่ #<topicId>/<uid หรือ *>
   หน้านี้ไม่อ่าน Firestore เอง จึงแสดงได้เฉพาะเครื่องที่แอดมินเพิ่งกดเปิด
   พรีเทส = ใช้ใบรายงานรายบุคคลของชุดนั้น (report.js → one()) ตั้งต้นที่การทำครั้งแรก เทียบกับทุกคนที่ทำชุดเดียวกัน
   เกม   = ใบที่สร้างที่นี่ จากข้อมูลที่เกมเก็บ: ความชำนาญ (0–100) และจำนวนข้อของแต่ละด่าน ด่านที่อยู่ แต้ม เลือดหมด */
(function(){
"use strict";
const $ = id => document.getElementById(id);
window.addEventListener('hashchange', () => location.reload());   /* เปลี่ยนคน/เรื่องจากลิงก์ = โหลดใบใหม่ */
const E = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const PASS = 100, MIN_TRIES = 5, NEED = 150;     /* ตรงกับ RULE ใน drill.js */

const h = decodeURIComponent(location.hash.slice(1)), cut = h.lastIndexOf('/');
const topic = cut > 0 ? h.slice(0, cut) : h, focus = cut > 0 ? h.slice(cut + 1) : '*';
let pack = null;
try{ pack = JSON.parse(localStorage.getItem('kp-admin-sheet:' + topic) || 'null'); }catch(e){}
if (!pack || !pack.rows || !pack.rows.length) return;

const thDate = ms => ms ? new Date(ms).toLocaleDateString('th-TH', {day:'numeric', month:'short', year:'numeric'}) : '—';
const eduYear = () => { const d = new Date(); return d.getFullYear() + 543 - (d.getMonth() < 4 ? 1 : 0); };
document.title = 'ใบสรุป · ' + pack.title + ' · KP Science';
$('ttl').textContent = 'ใบสรุปผลรายบุคคล · ' + pack.title;

function people(rows, label){
  $('who').innerHTML = '<option value="*">ทุกคน (' + rows.length + ')</option>' + rows.map((r, i) =>
    '<option value="' + i + '">' + E(label(r)) + '</option>').join('');
  const i = rows.findIndex(r => r.uid === focus);
  $('who').value = i >= 0 ? String(i) : '*';
}
const pick = rows => $('who').value === '*' ? rows : [rows[+$('who').value]];
$('print').onclick = () => window.print();

/* ================= พรีเทส ================= */
if (pack.kind === 'exam'){
  const base = '../../exam/' + topic.slice(5) + '/report/';
  $('css').href = base + 'report.css?v=sheet1';
  $('exw').hidden = false;
  const s = document.createElement('script');
  s.src = base + 'report.js';
  s.onerror = () => { $('out').innerHTML = '<div class="empty">โหลดเฉลยของชุดนี้ไม่ได้</div>'; };
  s.onload = () => {
    const P = window.KPREP;
    const rows = pack.rows.map(r => ({uid:r.uid, room:r.room || 'ไม่ระบุ', no:+r.no || 0, name:r.name || 'ไม่ระบุชื่อ',
      a:r.a.map(Number), ts:r.ts}));
    rows.sort((a, b) => a.room.localeCompare(b.room) || a.no - b.no || a.name.localeCompare(b.name, 'th'));
    const st = P.compute(rows);
    people(rows, r => (r.room !== 'ไม่ระบุ' ? r.room + ' ' : '') + (r.no ? 'เลขที่ ' + r.no + ' ' : '') + r.name);
    const draw = () => {
      const list = pick(rows);
      $('out').innerHTML = list.map(r => P.one(r, st, thDate(r.ts), {cmp:'ค่าเฉลี่ยของผู้ทำชุดนี้', explain:$('explain').checked})).join('');
      $('info').textContent = 'ผู้ทำ ' + st.n + ' คน · เฉลี่ย ' + P.f2(st.mean) + ' · ' + pack.basis + ' · แสดง ' + list.length + ' คน';
    };
    $('who').onchange = draw; $('explain').onchange = draw;
    draw();
  };
  document.head.appendChild(s);
  return;
}

/* ================= เกม ================= */
const L0 = (pack.levels && pack.levels.length) ? pack.levels
  : [...new Set(pack.rows.flatMap(r => Object.keys(r.m || {}).map(Number)))].filter(Number.isFinite).sort((a, b) => a - b).map(n => ({n, t:''}));
const L = L0.length ? L0 : [{n:1, t:''}], N = L.length;
const mOf = (r, n) => Math.max(0, Math.min(PASS, Math.round(Number((r.m || {})[n]) || 0)));
const tOf = (r, n) => Math.max(0, Math.round(Number((r.tries || {})[n]) || 0));
const skill = r => L.reduce((s, l) => s + mOf(r, l.n), 0) / N;                  /* ความชำนาญรวม 0–100 */
const triesAll = r => L.reduce((s, l) => s + tOf(r, l.n), 0);
const doneAll = r => r.lv >= L[L.length - 1].n && mOf(r, r.lv) >= PASS && tOf(r, r.lv) >= MIN_TRIES;
const passed = (r, n) => n < r.lv || (n === r.lv && doneAll(r));
const median = a => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };

const rows = pack.rows.map(r => Object.assign({}, r, {lv:Math.max(1, Math.round(r.lv || 1))}));
rows.sort((a, b) => (b.lv - a.lv) || (skill(b) - skill(a)) || String(a.name).localeCompare(b.name, 'th'));
const sk = rows.map(skill), n = rows.length;
const mean = sk.reduce((a, b) => a + b, 0) / n;
const sd = Math.sqrt(sk.reduce((a, b) => a + (b - mean) * (b - mean), 0) / n);
const G = {n, mean, sd, lo:Math.min(...sk), hi:Math.max(...sk),
  avg:{}, med:{}};                     /* avg = ความชำนาญเฉลี่ยรายด่าน · med = จำนวนข้อกลาง ๆ ที่คนผ่านด่านนั้นใช้ */
L.forEach(l => {
  G.avg[l.n] = rows.reduce((a, r) => a + mOf(r, l.n), 0) / n;
  G.med[l.n] = median(rows.filter(r => passed(r, l.n) && tOf(r, l.n) > 0).map(r => tOf(r, l.n)));
});
const pctile = r => Math.round(100 * sk.filter(v => v <= skill(r)).length / n);

function notes(r){
  const o = [], cur = L.find(l => l.n === r.lv) || L[0], m = mOf(r, r.lv), t = tOf(r, r.lv);
  if (doneAll(r)) o.push('<b>ผ่านครบทุกด่านแล้ว</b> ควรกลับไปทวนด่านท้าย ๆ เป็นระยะ หรือฝึกหัวข้อถัดไป');
  else {
    const exp = Math.ceil((PASS - m) * NEED / PASS), more = Math.max(0, MIN_TRIES - t);
    o.push('ตอนนี้อยู่<b>ด่าน ' + r.lv + (cur.t ? ' ' + E(cur.t) : '') + '</b> ความชำนาญ ' + m + '/100 · ต้องเก็บอีกประมาณ ' + exp + ' EXP' +
      (more ? ' และทำอีกอย่างน้อย ' + more + ' ข้อ' : '') + ' จึงผ่านด่านนี้');
    const md = G.med[r.lv];
    if (t >= Math.max(15, md ? md * 2 : 0) && m < PASS)
      o.push('<b>อาจติดที่ด่านนี้</b> ทำไปแล้ว ' + t + ' ข้อแต่ยังไม่ผ่าน' + (md ? ' (คนที่ผ่านด่านนี้ใช้กลาง ๆ ' + Math.round(md) + ' ข้อ)' : '') +
        ' ควรทบทวนเนื้อหาของด่านนี้ หรือให้ครูช่วยอธิบายก่อนทำต่อ');
  }
  const hard = L.filter(l => l.n !== r.lv && passed(r, l.n) && G.med[l.n] && tOf(r, l.n) >= Math.max(MIN_TRIES + 3, G.med[l.n] * 1.6));
  if (hard.length) o.push('ด่านที่ผ่านแล้วแต่ใช้ข้อมากกว่าคนอื่นชัดเจน: ' + hard.map(l => 'ด่าน ' + l.n + (l.t ? ' ' + E(l.t) : '') +
    ' (' + tOf(r, l.n) + ' ข้อ · กลาง ๆ ' + Math.round(G.med[l.n]) + ')').join(', ') + ' — เป็นเรื่องที่ควรทวนซ้ำ');
  if (r.downs) o.push('เคยเลือดหมด ' + r.downs + ' ครั้ง (ตอบผิดสะสมจนเลือดหมด แล้วตกลงไปด่านก่อนหน้า) แสดงว่ามีช่วงที่ตอบผิดติดกันหลายข้อ' +
    (r.downs >= 3 ? ' ค่อนข้างบ่อย ควรฝึกให้อ่านคำใบ้และคิดก่อนตอบ แทนการเดา' : ''));
  const idle = r.ts ? Math.floor((Date.now() - r.ts) / 86400000) : 0;
  if (idle >= 14 && !doneAll(r)) o.push('ไม่ได้ฝึกมา ' + idle + ' วัน ควรกระตุ้นให้กลับมาฝึกต่อจากด่าน ' + r.lv);
  if (n >= 3){
    const p = pctile(r);
    o.push('ความชำนาญรวมสูงกว่าหรือเท่ากับประมาณ ' + p + '% ของผู้ฝึกเรื่องนี้ ' + n + ' คน' +
      (p >= 75 ? ' อยู่ในกลุ่มนำ' : p <= 25 ? ' อยู่ในกลุ่มที่ควรได้รับการช่วยเหลือ' : ''));
  }
  return o;
}

function gameOne(r){
  const s = skill(r), x = v => Math.max(0, Math.min(100, v));
  let o = '<div class="page"><div class="top"></div>';
  o += '<div class="hd"><div class="brand"><b>KP Science</b><i>ฝึกทำโจทย์ ครูโกเมน</i><div class="ring">ฝึก<br>โจทย์</div>' +
    '<div class="yr">ปีการศึกษา ' + eduYear() + '</div></div><div class="ttl"><h1>รายงานผลการฝึกรายบุคคล</h1>' +
    '<h2>' + E(pack.title) + '</h2><div class="pill"><b>ชื่อ</b><span>' + E(r.name) + '</span></div>' +
    '<div class="pill"><b>บัญชี</b><span>' + E(r.email || '—') + '</span></div>' +
    '<div class="pills"><div class="pill"><b>ฝึกล่าสุด</b><span>' + thDate(r.ts) + '</span></div>' +
    '<div class="pill"><b>พิมพ์เมื่อ</b><span>' + thDate(Date.now()) + '</span></div></div></div></div>';
  /* คะแนนรวม + เทียบกลุ่ม */
  o += '<div class="card"><div class="srow"><div>ด่านที่อยู่ตอนนี้<br><span class="big">' + r.lv + '</span> / ' + L.length + ' ด่าน</div>' +
    '<div style="display:flex"><div class="box"><b>' + Math.round(s) + '%</b><span>ความชำนาญรวม</span></div>' +
    '<div class="box"><b>' + triesAll(r).toLocaleString('th-TH') + '</b><span>ข้อที่ทำ</span></div>' +
    '<div class="box"><b>' + Math.round(r.points || 0).toLocaleString('th-TH') + '</b><span>แต้ม</span></div>' +
    '<div class="box"><b>' + (r.downs || 0) + '</b><span>เลือดหมด</span></div></div></div>';
  let ticks = ''; for (let t = 0; t <= 100; t += 20) ticks += '<span class="tick" style="left:' + t + '%">' + t + '%</span>';
  o += '<div class="scale"><div class="ln"></div>';
  if (n >= 2){
    const lo = x(mean - sd), hi = x(mean + sd);
    o += '<div class="band" style="left:' + lo + '%;width:' + (hi - lo) + '%"></div>' + ticks +
      '<span class="dot" style="left:' + x(G.lo) + '%"></span><span class="dot" style="left:' + x(G.hi) + '%"></span>' +
      '<div class="mean" style="left:' + x(mean) + '%"></div>' +
      '<span class="lab" style="left:' + Math.min(Math.max(mean, 8), 92) + '%;top:16mm;color:#44524b">เฉลี่ย ' + Math.round(mean) + '%</span>';
  } else o += ticks;
  o += '<span class="me" style="left:' + x(s) + '%"></span><span class="lab" style="left:' + Math.min(Math.max(s, 10), 90) +
    '%;top:0;font-weight:bold;color:#14532d">ความชำนาญของฉัน ' + Math.round(s) + '%</span></div>';
  if (n >= 2) o += '<div class="leg"><span>● ของฉัน</span><span>┊ เฉลี่ยผู้ฝึกเรื่องนี้ ' + n + ' คน</span>' +
    '<span>● ต่ำสุด ' + Math.round(G.lo) + '% / สูงสุด ' + Math.round(G.hi) + '%</span>' +
    '<span style="color:#2e9e5b">▬ เฉลี่ย ± S.D.</span></div>';
  o += '</div>';
  /* เส้นทางด่าน */
  o += '<h3><em>1</em>เส้นทางการฝึก <small>ด่านละ 100 ความชำนาญ และทำอย่างน้อย ' + MIN_TRIES + ' ข้อจึงผ่าน</small></h3><div class="steps g">' +
    L.map(l => '<div class="' + (passed(r, l.n) ? 'dn' : l.n === r.lv ? 'on' : '') + '" style="height:' + (50 + 50 * l.n / L.length) + '%"><b>' + l.n + '</b><small>' +
      (passed(r, l.n) ? 'ผ่าน' : l.n === r.lv ? mOf(r, l.n) + '%' : '') + '</small></div>').join('') + '</div>';
  /* ข้อสังเกต */
  o += '<h3><em>2</em>ข้อสังเกตและสิ่งที่ควรทำต่อ</h3><div class="plan"><ol>' + notes(r).map(t => '<li>' + t + '</li>').join('') + '</ol></div>';
  o += '<div class="foot"><span>' + E(pack.title) + ' · KP Science</span><span>' + E(r.name) + ' · หน้า 1 / 2</span></div></div>';
  o += '<div class="page"><div class="top"></div><h3 style="margin-top:3mm"><em>3</em>ความชำนาญรายด่าน <small>' + E(r.name) + ' · ' + E(pack.title) + '</small></h3>';
  /* รายด่าน */
  o += '<div class="bars">' + L.map(l => {
    const m = mOf(r, l.n), t = tOf(r, l.n), st = passed(r, l.n) ? '<span class="st-ok">ผ่าน</span>' : l.n === r.lv ? '<span class="st-now">กำลังฝึก</span>' : l.n < r.lv ? '<span class="st-now">ต้องทวน</span>' : '<span class="st-no">ยังไม่ถึง</span>';
    return '<div class="br gbr"><div><span class="chip" style="background:' + (passed(r, l.n) ? '#2e9e5b' : l.n === r.lv ? '#e8892b' : '#b8c2c6') + '">' + l.n + '</span>' + E(l.t || 'ด่าน ' + l.n) + '</div>' +
      '<div class="tr gtr"><i style="width:' + m + '%;background:' + (m >= PASS ? '#2e9e5b' : '#e8892b') + '"></i>' +
      (n >= 2 ? '<span class="avg" style="left:' + x(G.avg[l.n]) + '%"></span>' : '') + '</div>' +
      '<div class="rt">' + m + '/100 · ' + st + '<br>ทำ ' + t + ' ข้อ' + (G.med[l.n] ? ' · กลาง ๆ ' + Math.round(G.med[l.n]) : '') + '</div></div>';
  }).join('') + '</div>';
  o += '<p class="gnote">แถบสีส้ม/เขียว = ความชำนาญของนักเรียน · เส้นม่วง = ความชำนาญเฉลี่ยของผู้ฝึกเรื่องนี้ · “ทำ x ข้อ · กลาง ๆ y” = จำนวนข้อที่นักเรียนทำในด่านนั้น เทียบกับค่ากลางของคนที่ผ่านด่านนั้นแล้ว · เกมบันทึกความชำนาญและจำนวนข้อต่อด่าน ยังไม่ได้บันทึกอัตราตอบถูกหรือการใช้คำใบ้' +
    (r.gen ? ' · นักเรียนเคยกดเริ่มใหม่ ' + r.gen + ' ครั้ง' : '') + '</p>';
  o += '<div class="foot"><span>' + E(pack.title) + ' · KP Science</span><span>' + E(r.name) + ' · หน้า 2 / 2</span></div></div>';
  return o;
}

people(rows, r => 'ด่าน ' + r.lv + ' · ' + r.name);
const draw = () => {
  const list = pick(rows);
  $('out').innerHTML = list.map(gameOne).join('');
  $('info').textContent = 'ผู้ฝึก ' + n + ' คน · ความชำนาญเฉลี่ย ' + Math.round(mean) + '% · แสดง ' + list.length + ' คน';
};
$('who').onchange = draw;
draw();
})();
