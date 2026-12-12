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
/* ใบของครูอ่าน pack ที่หน้าผลนักเรียนของแอดมินวางไว้ใน localStorage
   ใบของนักเรียน (หน้า /drill/my/) เตรียม pack ของตัวเองคนเดียวไว้ใน window.KP_SHEET_PACK แล้วโหลดไฟล์นี้ต่อ */
let pack = window.KP_SHEET_PACK || null;
if (!pack) try{ pack = JSON.parse(localStorage.getItem('kp-admin-sheet:' + topic) || 'null'); }catch(e){}
if (!pack || !pack.rows || !pack.rows.length) return;
/* ใบของนักเรียน — ครูสั่ง 11 ธ.ค. 2569 ให้นักเรียนเห็นแค่ส่วนที่ 1-3
   ส่วนที่ 4 เวลาที่ใช้รายข้อ และ 5 สิ่งที่ควรดู เป็นของแอดมินเท่านั้น
   และเพราะมีแค่ข้อมูลของตัวเอง (อ่านของเพื่อนไม่ได้) จึงไม่เทียบตัวเลขรายด่านกับกลุ่ม */
const STU = pack.scope === 'student';
const WHO = STU ? 'ของเรา' : 'ของนักเรียนคนนี้';

const thDate = ms => ms ? new Date(ms).toLocaleDateString('th-TH', {day:'numeric', month:'short', year:'numeric'}) : '—';
const eduYear = () => { const d = new Date(); return d.getFullYear() + 543 - (d.getMonth() < 4 ? 1 : 0); };
document.title = 'ใบสรุป · ' + pack.title + ' · KP Science';
$('ttl').textContent = (STU ? 'ใบรายงานผลของฉัน · ' : 'ใบสรุปผลรายบุคคล · ') + pack.title;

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
/* ถูก/ผิด/ถูกติดกันสูงสุดรายด่าน — เกมเริ่มเก็บ 10 ธ.ค. 2569 ผลก่อนหน้านั้นไม่มีช่องนี้ */
const cnt = (r, k, n) => Math.max(0, Math.round(Number((r[k] || {})[n]) || 0));
const hasStats = r => ['ok', 'bad'].some(k => Object.keys(r[k] || {}).length);
const okAll = r => L.reduce((s, l) => s + cnt(r, 'ok', l.n), 0);
const badAll = r => L.reduce((s, l) => s + cnt(r, 'bad', l.n), 0);
const runBest = r => Math.max(0, ...L.map(l => cnt(r, 'run', l.n)));
const accTxt = (ok, bad) => ok + bad ? Math.round(100 * ok / (ok + bad)) + '%' : '—';
const STATS_FROM = '10 ธ.ค. 2569';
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
if (!STU) L.forEach(l => {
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
  if (hasStats(r)){
    const ok = okAll(r), bad = badAll(r);
    o.push('ตอบถูก ' + ok + ' ข้อ ผิด ' + bad + ' ข้อ (ถูก ' + accTxt(ok, bad) + ') · ถูกติดกันสูงสุด ' + runBest(r) + ' ข้อ');
    const weak = L.filter(l => { const a = cnt(r, 'ok', l.n), b = cnt(r, 'bad', l.n); return a + b >= 5 && a < b; });
    if (weak.length) o.push('<b>ด่านที่ตอบผิดมากกว่าถูก</b>: ' + weak.map(l => 'ด่าน ' + l.n + (l.t ? ' ' + E(l.t) : '') +
      ' (ถูก ' + cnt(r, 'ok', l.n) + ' ผิด ' + cnt(r, 'bad', l.n) + ')').join(', ') + ' — ควรทบทวนเนื้อหาเหล่านี้');
  } else o.push('ยังไม่มีข้อมูลถูก/ผิด' + WHO + ' (เกมเริ่มเก็บตั้งแต่ ' + STATS_FROM + ' จะขึ้นเมื่อ' + (STU ? 'เราเล่น' : 'นักเรียนเล่น') + 'อีกครั้ง)');
  if (r.downs) o.push('เคยเลือดหมด ' + r.downs + ' ครั้ง (ตอบผิดสะสมจนเลือดหมด แล้วตกลงไปด่านก่อนหน้า) แสดงว่ามีช่วงที่ตอบผิดติดกันหลายข้อ' +
    (r.downs >= 3 ? ' ค่อนข้างบ่อย ควรฝึกให้อ่านคำใบ้และคิดก่อนตอบ แทนการเดา' : ''));
  const idle = r.ts ? Math.floor((Date.now() - r.ts) / 86400000) : 0;
  if (idle >= 14 && !doneAll(r)) o.push('ไม่ได้ฝึกมา ' + idle + ' วัน ' + (STU ? 'กลับมาฝึกต่อที่ด่าน ' + r.lv + ' ได้เลย' : 'ควรกระตุ้นให้กลับมาฝึกต่อจากด่าน ' + r.lv));
  if (n >= 3){
    const p = pctile(r);
    o.push('ความชำนาญรวมสูงกว่าหรือเท่ากับประมาณ ' + p + '% ของผู้ฝึกเรื่องนี้ ' + n + ' คน' +
      (p >= 75 ? ' อยู่ในกลุ่มนำ' : p <= 25 ? ' อยู่ในกลุ่มที่ควรได้รับการช่วยเหลือ' : ''));
  }
  return o;
}

/* ไดอะแกรม: แท่งเขียวขึ้น = ตอบถูก · แท่งแดงลง = ตอบผิด · จุดส้ม = ถูกติดกันสูงสุด (สเกลเดียวกับแท่งเขียว) */
function chart(r){
  if (!hasStats(r)) return '<div class="nochart">ยังไม่มีข้อมูลถูก/ผิดรายด่าน' + WHO + '<br><small>เกมเริ่มเก็บตั้งแต่ ' + STATS_FROM +
    ' ข้อมูลจะขึ้นเมื่อ' + (STU ? 'เรา' : 'นักเรียน') + 'เล่นเรื่องนี้อีกครั้ง</small></div>';
  const W = 1000, top = 18, bottom = 34, H = 250, ns = L.map(l => l.n);
  const ok = ns.map(n => cnt(r, 'ok', n)), bad = ns.map(n => cnt(r, 'bad', n)), run = ns.map(n => cnt(r, 'run', n));
  const mo = Math.max(1, ...ok), mb = Math.max(0, ...bad), plot = H - top - bottom;
  const y0 = top + plot * mo / (mo + mb || mo), k = plot / (mo + mb || mo), cw = W / ns.length, bw = Math.min(46, cw * 0.62);
  const fs = ns.length > 20 ? 15 : 19;
  let g = '<line x1="0" x2="' + W + '" y1="' + y0 + '" y2="' + y0 + '" stroke="#9aa6a0" stroke-width="1.5"/>';
  ns.forEach((n, i) => {
    const cx = cw * i + cw / 2, x = cx - bw / 2, ho = ok[i] * k, hb = bad[i] * k;
    if (ok[i]) g += '<rect x="' + x + '" y="' + (y0 - ho) + '" width="' + bw + '" height="' + ho + '" rx="3" fill="#2e9e5b"/>' +
      (ho > fs + 4 ? '<text x="' + cx + '" y="' + (y0 - ho + fs) + '" fill="#fff" font-size="' + fs + '" text-anchor="middle" font-weight="bold">' + ok[i] + '</text>'
                   : '<text x="' + cx + '" y="' + (y0 - ho - 4) + '" fill="#157a43" font-size="' + fs + '" text-anchor="middle" font-weight="bold">' + ok[i] + '</text>');
    if (bad[i]) g += '<rect x="' + x + '" y="' + y0 + '" width="' + bw + '" height="' + hb + '" rx="3" fill="#d9534f"/>' +
      (hb > fs + 4 ? '<text x="' + cx + '" y="' + (y0 + hb - 5) + '" fill="#fff" font-size="' + fs + '" text-anchor="middle" font-weight="bold">' + bad[i] + '</text>'
                   : '<text x="' + cx + '" y="' + (y0 + hb + fs) + '" fill="#c0392b" font-size="' + fs + '" text-anchor="middle" font-weight="bold">' + bad[i] + '</text>');
    g += '<text x="' + cx + '" y="' + (H - 8) + '" fill="#44524b" font-size="' + fs + '" text-anchor="middle">' + n + '</text>';
  });
  const pts = ns.map((n, i) => run[i] ? [cw * i + cw / 2, y0 - run[i] * k] : null);
  let seg = [], lines = '';
  pts.concat([null]).forEach(p => { if (p) seg.push(p); else { if (seg.length > 1) lines += '<polyline points="' + seg.map(q => q.join(',')).join(' ') + '" fill="none" stroke="#e8892b" stroke-width="2.5" stroke-dasharray="6 4"/>'; seg = []; } });
  g += lines + pts.filter(Boolean).map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#e8892b" stroke="#fff" stroke-width="2"/>').join('');
  return '<div class="chartbox"><svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="ตอบถูกและผิดรายด่าน">' + g + '</svg>' +
    '<div class="leg"><span style="color:#2e9e5b">■ ตอบถูก (ขึ้น)</span><span style="color:#d9534f">■ ตอบผิด (ลง)</span>' +
    '<span style="color:#e8892b">● ถูกติดกันสูงสุดของด่าน</span><span>ตัวเลขด้านล่าง = ด่าน</span></div></div>';
}

/* ---------- เวลาและสัญญาณรายข้อ (ครูสั่ง 10 ธ.ค. 2569 ไว้ดูว่าอาจใช้ AI ช่วยตอบ) ----------
   r.tl = ตัวเลขละข้อ: วินาที×10000 + ด่าน×100 + ธง (1 ถูก · 2 ออกจากหน้า · 4 คัดลอกโจทย์ · 8 เปิดคำใบ้) ดู QTIME ใน drill.js */
const tlOf = r => (Array.isArray(r.tl) ? r.tl : []).map(v => Math.round(Number(v) || 0)).filter(v => v > 0)
  .map(v => ({sec: Math.floor(v / 10000), lv: Math.floor(v / 100) % 100, ok: !!(v & 1), left: !!(v % 100 & 2), copy: !!(v % 100 & 4), hint: !!(v % 100 & 8)}));
const cvOf = a => { if (a.length < 2) return 0; const m = a.reduce((x, y) => x + y, 0) / a.length;
  return m ? Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length) / m : 0; };
/* ค่ากลางเวลาต่อข้อของทุกคนในด่านเดียวกัน ไว้เทียบว่าเร็ว/ช้ากว่าเพื่อน */
const TLV = {}; rows.forEach(x => tlOf(x).forEach(a => (TLV[a.lv] = TLV[a.lv] || []).push(a.sec)));
/* ช่วงที่ควรดู: ถูกติดกันอย่างน้อย 8 ข้อ และเวลาแต่ละข้อใกล้กันมาก (สัมประสิทธิ์การแปรผัน < 0.15 ≈ ส่วนใหญ่ห่างจากค่าเฉลี่ยไม่เกิน ±15%)
   คนทำเองเวลาขึ้นลงตามความยากของข้อมาก เกณฑ์จึงตั้งเข้มไว้ไม่ให้ขึ้นเตือนพร่ำเพรื่อ
   หรือถูกติดกันอย่างน้อย 3 ข้อที่ออกจากหน้าทุกข้อ */
const STEADY_N = 8, STEADY_CV = 0.15;
function tlFlags(t){
  const out = [];
  let i = 0;
  while (i < t.length){
    if (!t[i].ok){ i++; continue; }
    let j = i; while (j < t.length && t[j].ok) j++;
    if (j - i >= STEADY_N){
      /* หาช่วงย่อยยาวสุดที่เวลาสม่ำเสมอ */
      let best = null;
      for (let a = i; a < j; a++) for (let b = j; b - a >= STEADY_N; b--){
        if (best && b - a <= best[1] - best[0]) break;
        if (cvOf(t.slice(a, b).map(x => x.sec)) < STEADY_CV){ best = [a, b]; break; }
      }
      if (best) out.push({from: best[0], to: best[1], why: 'steady'});
    }
    let k = i; while (k < j){
      if (!t[k].left){ k++; continue; }
      let m = k; while (m < j && t[m].left) m++;
      if (m - k >= 3) out.push({from: k, to: m, why: 'left'});
      k = m;
    }
    i = j;
  }
  return out;
}
function timeChart(r, t, fl){
  const W = 1000, H = 250, top = 26, bottom = 30, plot = H - top - bottom, n = t.length, cw = W / n;
  const secs = t.map(a => a.sec).sort((a, b) => a - b), q95 = secs[Math.floor(secs.length * 0.95)] || secs[secs.length - 1];
  const ymax = Math.max(60, Math.ceil(q95 * 1.25 / 30) * 30), y = v => top + plot * (1 - Math.min(v, ymax) / ymax);
  const bw = Math.max(2, Math.min(14, cw * 0.7)), med = median(t.map(a => a.sec));
  let g = '';
  fl.forEach(f => g += '<rect x="' + (f.from * cw) + '" y="' + top + '" width="' + ((f.to - f.from) * cw) + '" height="' + plot + '" fill="' + (f.why === 'left' ? '#fde2cf' : '#fff3bf') + '"/>');
  for (let v = 0; v <= ymax; v += ymax / 4)
    g += '<line x1="0" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e3e7e4"/>' +
      (v > 0 && v < ymax ? '<text x="' + (W - 4) + '" y="' + (y(v) - 3) + '" font-size="14" fill="#7a857f" text-anchor="end">' + fmtSec(v) + '</text>' : '');
  t.forEach((a, i) => {
    if (i && a.lv !== t[i - 1].lv || !i) g += (i ? '<line x1="' + (i * cw) + '" x2="' + (i * cw) + '" y1="' + top + '" y2="' + (top + plot) + '" stroke="#b9c2bd" stroke-dasharray="3 3"/>' : '') +
      '<text x="' + (i * cw + 3) + '" y="' + (top - 8) + '" font-size="15" fill="#44524b">ด่าน ' + a.lv + '</text>';
    const cx = i * cw + cw / 2, yy = y(a.sec);
    g += '<rect x="' + (cx - bw / 2) + '" y="' + yy + '" width="' + bw + '" height="' + (top + plot - yy) + '" rx="1.5" fill="' + (a.ok ? '#2e9e5b' : '#d9534f') + '"/>';
    if (a.sec > ymax) g += '<text x="' + cx + '" y="' + (top + 11) + '" font-size="11" fill="#44524b" text-anchor="middle">▲</text>';
    let my = yy - 5;
    if (a.left){ g += '<path d="M' + (cx - 5) + ' ' + my + ' L' + (cx + 5) + ' ' + my + ' L' + cx + ' ' + (my - 8) + ' Z" fill="#e8892b"/>'; my -= 10; }
    if (a.copy) g += '<rect x="' + (cx - 4) + '" y="' + (my - 8) + '" width="8" height="8" transform="rotate(45 ' + cx + ' ' + (my - 4) + ')" fill="#8944ab"/>';
  });
  g += '<line x1="0" x2="' + W + '" y1="' + y(med) + '" y2="' + y(med) + '" stroke="#1d4ed8" stroke-width="1.5" stroke-dasharray="6 4"/>' +
    '<text x="' + (W - 4) + '" y="' + (y(med) - 4) + '" font-size="15" fill="#1d4ed8" text-anchor="end">ค่ากลาง ' + fmtSec(med) + '</text>' +
    '<text x="' + (W / 2) + '" y="' + (H - 6) + '" font-size="15" fill="#44524b" text-anchor="middle">ข้อที่ทำ เรียงตามเวลา (ล่าสุดอยู่ขวา ' + n + ' ข้อ)</text>';
  return '<div class="chartbox"><svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="เวลาที่ใช้รายข้อ">' + g + '</svg>' +
    '<div class="leg"><span style="color:#2e9e5b">■ ตอบถูก</span><span style="color:#d9534f">■ ตอบผิด</span><span style="color:#e8892b">▲ ออกจากหน้าระหว่างทำ</span>' +
    '<span style="color:#8944ab">◆ คัดลอกข้อความโจทย์</span><span style="background:#fff3bf;padding:0 .3em">ถูกติดกัน เวลาใกล้กันมาก</span>' +
    '<span style="background:#fde2cf;padding:0 .3em">ถูกติดกัน ออกจากหน้าทุกข้อ</span><span>ความสูง = วินาที</span></div></div>';
}
function midHalf(a){ const s = a.slice().sort((x, y) => x - y), q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  return fmtSec(q(0.25)) + '–' + fmtSec(q(0.75)); }
function fmtSec(v){ v = Math.round(v); return v < 60 ? v + ' วิ' : Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0') + ' น.'; }
/* แอดมิน: คนที่ยังไม่มีเวลารายข้อก็ต้องเห็นส่วนที่ 4-5 พร้อมเหตุผล ไม่ใช่หน้าหายไปเฉย ๆ */
function timeEmpty(r, pages){
  const played = L.some(l => cnt(r, 'ok', l.n) + cnt(r, 'bad', l.n) > 0);
  return '<div class="page"><div class="top"></div><h3 style="margin-top:3mm"><em>4</em>เวลาที่ใช้รายข้อ <small>' + E(r.name) + ' · ' + E(pack.title) + '</small></h3>' +
    '<div class="card"><p style="margin:0"><b>ยังไม่มีข้อมูลเวลารายข้อของคนนี้</b><br>เกมเริ่มจับเวลา 10 ธ.ค. 2569 ช่วงบ่าย และย้อนเก็บข้อที่ทำก่อนหน้านั้นไม่ได้</p></div>' +
    '<h3><em>5</em>สิ่งที่ควรดู</h3><div class="plan"><ol>' +
    '<li>ยังบอกไม่ได้ว่ามีสัญญาณน่าสงสัยหรือไม่ เพราะไม่มีข้อมูลเวลา</li>' +
    (played ? '' : '<li>ยังไม่มีผลถูก/ผิดตั้งแต่เริ่มเก็บ ' + STATS_FROM + ' ด้วย ' + triesAll(r).toLocaleString('th-TH') + ' ข้อที่เห็นในหน้า 1 จึงน่าจะทำไว้ก่อนหน้านั้น หรือทำบนหน้าเกมที่เปิดค้างไว้ตั้งแต่ก่อนอัปเดต</li>') +
    '<li>วันที่ “ฝึกล่าสุด” ขยับเมื่อเปิดหน้าเกมด้วย แม้ยังไม่ได้ตอบข้อใด</li>' +
    '<li>ให้นักเรียนโหลดหน้าเกมใหม่แล้วทำต่อ ส่วนที่ 4–5 จะขึ้นเองหลังตอบข้อที่คิดคะแนน</li></ol></div>' +
    '<div class="foot"><span>' + E(pack.title) + ' · KP Science</span><span>' + E(r.name) + ' · หน้า 3 / ' + pages + '</span></div></div>';
}
function timePage(r, t, pageNo, pages){
  const fl = tlFlags(t), med = median(t.map(a => a.sec));
  const left = t.filter(a => a.left).length, copy = t.filter(a => a.copy).length;
  const okLeft = t.filter(a => a.left && a.ok).length, okStay = t.filter(a => !a.left && a.ok).length;
  const accL = left ? Math.round(100 * okLeft / left) : null, accS = t.length - left ? Math.round(100 * okStay / (t.length - left)) : null;
  /* เทียบเพื่อน: เวลาแต่ละข้อหารด้วยค่ากลางของทุกคนในด่านนั้น แล้วเอาค่ากลาง */
  const rel = median(t.map(a => TLV[a.lv] && TLV[a.lv].length >= 5 ? a.sec / median(TLV[a.lv]) : null).filter(v => v != null));
  let o = '<div class="page"><div class="top"></div><h3 style="margin-top:3mm"><em>4</em>เวลาที่ใช้รายข้อ <small>' + E(r.name) + ' · ' + E(pack.title) + '</small></h3>';
  o += '<div class="card"><div class="srow" style="justify-content:center"><div style="display:flex">' +
    '<div class="box"><b>' + t.length + '</b><span>ข้อที่จับเวลา</span></div>' +
    '<div class="box"><b>' + fmtSec(med) + '</b><span>เวลากลางต่อข้อ</span></div>' +
    '<div class="box"><b>' + (rel ? (rel >= 1 ? '×' + rel.toFixed(1) : '×' + rel.toFixed(2)) : '—') + '</b><span>เทียบเพื่อนด่านเดียวกัน</span></div>' +
    '<div class="box"><b>' + left + '</b><span>ข้อที่ออกจากหน้า</span></div>' +
    '<div class="box"><b>' + copy + '</b><span>ข้อที่คัดลอกโจทย์</span></div></div></div></div>';
  o += timeChart(r, t, fl);
  const li = [];
  li.push('เวลากลาง ' + fmtSec(med) + ' ต่อข้อ' + (rel ? ' · ' + (rel < 0.8 ? 'เร็วกว่า' : rel > 1.25 ? 'ช้ากว่า' : 'ใกล้เคียง') + 'ค่ากลางของเพื่อนที่ทำด่านเดียวกัน (×' + rel.toFixed(2) + ')' : ''));
  if (left) li.push('ออกจากหน้าเกมระหว่างทำ ' + left + ' จาก ' + t.length + ' ข้อ (' + Math.round(100 * left / t.length) + '%) · ' +
    (accL != null && accS != null ? 'ข้อที่ออกจากหน้าตอบถูก ' + accL + '% · ข้อที่อยู่ในหน้าตลอดตอบถูก ' + accS + '%' + (accL - accS >= 20 && left >= 5 ? ' — <b>ถูกมากขึ้นชัดเจนเมื่อออกจากหน้า</b>' : '') : ''));
  else li.push('ไม่ได้ออกจากหน้าเกมระหว่างทำข้อใดเลย');
  if (copy) li.push('คัดลอกข้อความโจทย์ ' + copy + ' ข้อ — การคัดลอกโจทย์ไม่มีประโยชน์กับการทำในเกม <b>เป็นสัญญาณที่ควรถาม</b>');
  fl.forEach(f => li.push((f.why === 'left' ? 'ข้อที่ ' : 'ข้อที่ ') + (f.from + 1) + '–' + f.to + ' (ด่าน ' + t[f.from].lv + (t[f.to - 1].lv !== t[f.from].lv ? '–' + t[f.to - 1].lv : '') + ') ' +
    (f.why === 'left' ? 'ถูกติดกัน ' + (f.to - f.from) + ' ข้อ และออกจากหน้าทุกข้อ'
      : 'ถูกติดกัน ' + (f.to - f.from) + ' ข้อ ใช้เวลาใกล้กันมาก ครึ่งหนึ่งของข้ออยู่ระหว่าง ' + midHalf(t.slice(f.from, f.to).map(a => a.sec)) + ' ทั้งที่โจทย์ยากง่ายต่างกัน')));
  if (!fl.length && !copy && left <= t.length * 0.2) li.push('ไม่พบช่วงที่น่าสงสัย');
  o += '<h3><em>5</em>สิ่งที่ควรดู</h3><div class="plan"><ol>' + li.map(x => '<li>' + x + '</li>').join('') + '</ol></div>';
  o += '<p class="gnote">ทั้งหมดนี้เป็น<b>สัญญาณให้ครูไปคุยต่อ ไม่ใช่หลักฐาน</b> — ออกไปเปิดเครื่องคิดเลข ดูสูตรในชีท หรือมีคนทักแชตก็ขึ้นว่าออกจากหน้าเหมือนกัน และเด็กที่เก่งจริงก็ทำถูกติดกันด้วยเวลาใกล้กันได้ ' +
    'วิธีเช็กที่ตรงที่สุดคือให้ทำข้อคล้ายกันต่อหน้าครูแล้วอธิบายวิธีคิด · จับเวลาตั้งแต่ข้อขึ้นจอจนกดส่ง เฉพาะข้อที่คิดคะแนน ล่าสุด 150 ข้อ เริ่มเก็บ 10 ธ.ค. 2569</p>';
  o += '<div class="foot"><span>' + E(pack.title) + ' · KP Science</span><span>' + E(r.name) + ' · หน้า ' + pageNo + ' / ' + pages + '</span></div></div>';
  return o;
}

/* แบบโจทย์ที่นักเรียนคนนี้ผิดบ่อย (qa/qw ต่อรหัสแบบโจทย์ · เริ่มเก็บ 10 ธ.ค. 2569) */
function wrongTop(r){
  const qa = r.qa || {}, qw = r.qw || {}, T = pack.tpls || {};
  const rows = Object.keys(qw).filter(t => qw[t] > 0).map(t => ({t, w:qw[t], a:Math.max(qa[t] || 0, qw[t])}))
    .sort((x, y) => y.w - x.w || y.w / y.a - x.w / x.a).slice(0, 5);
  if (!rows.length) return '';
  return '<h3><em>!</em>แบบโจทย์ที่ผิดบ่อย <small>เรียงตามครั้งที่ผิด · ตัวเลขในโจทย์สุ่มใหม่ทุกครั้ง แทนด้วย …</small></h3>' +
    '<table class="it wq"><tr><th>ผิด / ทำ</th><th>ด่าน</th><th>แบบโจทย์</th></tr>' + rows.map(x => {
      const m = T[x.t];
      return '<tr><td><b style="color:#c0392b">' + x.w + '</b> / ' + x.a + '</td><td>' + (m && m.lv ? m.lv : '—') + '</td>' +
        '<td class="l"><span class="qq">' + E(m ? m.q : 'แบบ ' + x.t) + '</span></td></tr>';
    }).join('') + '</table>';
}

function gameOne(r){
  const s = skill(r), x = v => Math.max(0, Math.min(100, v));
  const t = STU ? [] : tlOf(r), pages = STU ? 2 : 3;   /* นักเรียนไม่มีส่วนที่ 4-5 · แอดมินมีทุกคนเสมอ (ครูสั่ง 12 ธ.ค. 2569) */
  let o = '<div class="page"><div class="top"></div>';
  o += '<div class="hd"><div class="brand"><b>KP Science</b><i>ฝึกทำโจทย์ ครูโกเมน</i><div class="ring">ฝึก<br>โจทย์</div>' +
    '<div class="yr">ปีการศึกษา ' + eduYear() + '</div></div><div class="ttl"><h1>รายงานผลการฝึกรายบุคคล</h1>' +
    '<h2>' + E(pack.title) + '</h2><div class="pill"><b>ชื่อ</b><span>' + E(r.name) + '</span></div>' +
    (STU ? '' : '<div class="pill"><b>บัญชี</b><span>' + E(r.email || '—') + '</span></div>') +
    '<div class="pills"><div class="pill"><b>ฝึกล่าสุด</b><span>' + thDate(r.ts) + '</span></div>' +
    '<div class="pill"><b>พิมพ์เมื่อ</b><span>' + thDate(Date.now()) + '</span></div></div></div></div>';
  /* คะแนนรวม + เทียบกลุ่ม */
  o += '<div class="card"><div class="srow"><div>ด่านที่อยู่ตอนนี้<br><span class="big">' + r.lv + '</span> / ' + L.length + ' ด่าน</div>' +
    '<div style="display:flex"><div class="box"><b>' + Math.round(s) + '%</b><span>ความชำนาญรวม</span></div>' +
    '<div class="box"><b>' + triesAll(r).toLocaleString('th-TH') + '</b><span>ข้อที่ทำ</span></div>' +
    '<div class="box"><b>' + (hasStats(r) ? accTxt(okAll(r), badAll(r)) : '—') + '</b><span>ตอบถูก</span></div>' +
    '<div class="box"><b>' + (hasStats(r) ? runBest(r) : '—') + '</b><span>ถูกติดกันสูงสุด</span></div>' +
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
  /* ใบของนักเรียนเทียบกลุ่มจากกระดานอันดับ (ชื่อ ด่าน แต้ม) เท่านั้น เหมือนปุ่มเช็คอันดับในเกม */
  if (STU && pack.peer && pack.peer.n >= 2)
    o += '<div class="leg"><span>อันดับแต้มของเรา <b>' + pack.peer.at + '</b> จาก ' + pack.peer.n + ' คนในเรื่องนี้</span>' +
      (pack.peer.lvMed ? '<span>ด่านกลาง ๆ ของเพื่อน ' + pack.peer.lvMed + '</span>' : '') + '</div>';
  o += '</div>';
  /* เส้นทางด่าน */
  o += '<h3><em>1</em>เส้นทางการฝึก <small>ด่านละ 100 ความชำนาญ และทำอย่างน้อย ' + MIN_TRIES + ' ข้อจึงผ่าน</small></h3><div class="steps g">' +
    L.map(l => '<div class="' + (passed(r, l.n) ? 'dn' : l.n === r.lv ? 'on' : '') + '" style="height:' + (50 + 50 * l.n / L.length) + '%"><b>' + l.n + '</b><small>' +
      (passed(r, l.n) ? 'ผ่าน' : l.n === r.lv ? mOf(r, l.n) + '%' : '') + '</small></div>').join('') + '</div>';
  /* ข้อสังเกต */
  o += '<h3><em>2</em>ข้อสังเกตและสิ่งที่ควรทำต่อ</h3><div class="plan"><ol>' + notes(r).map(t => '<li>' + t + '</li>').join('') + '</ol></div>';
  o += wrongTop(r);
  o += '<div class="foot"><span>' + E(pack.title) + ' · KP Science</span><span>' + E(r.name) + ' · หน้า 1 / ' + pages + '</span></div></div>';
  o += '<div class="page"><div class="top"></div><h3 style="margin-top:3mm"><em>3</em>ตอบถูก–ผิดรายด่าน <small>' + E(r.name) + ' · ' + E(pack.title) + '</small></h3>';
  /* ไดอะแกรมถูก/ผิดรายด่าน + ตารางรายด่าน */
  o += chart(r);
  o += '<table class="it gt"><tr><th>ด่าน</th><th>ชื่อด่าน</th><th>ความชำนาญ</th><th>สถานะ</th><th>ถูก</th><th>ผิด</th><th>% ถูก</th><th>ถูกติดกัน<br>สูงสุด</th><th>ข้อที่นับ<br>ขึ้นด่าน</th></tr>' +
    L.map(l => {
      const m = mOf(r, l.n), a = cnt(r, 'ok', l.n), b = cnt(r, 'bad', l.n), hs = hasStats(r);
      const st = passed(r, l.n) ? '<span class="st-ok">ผ่าน</span>' : l.n === r.lv ? '<span class="st-now">กำลังฝึก</span>' : '<span class="st-no">ยังไม่ถึง</span>';
      return '<tr' + (hs && a + b >= 5 && a < b ? ' class="weak"' : '') + '><td>' + l.n + '</td><td class="l"><span class="nm">' + E(l.t || 'ด่าน ' + l.n) + '</span></td>' +
        '<td class="l"><span class="mini"><i style="width:' + m + '%;background:' + (m >= PASS ? '#2e9e5b' : '#e8892b') + '"></i></span>' + m + '</td><td>' + st + '</td>' +
        '<td>' + (hs ? a : '—') + '</td><td>' + (hs ? b : '—') + '</td><td>' + (hs ? accTxt(a, b) : '—') + '</td><td>' + (hs ? cnt(r, 'run', l.n) : '—') + '</td>' +
        '<td>' + tOf(r, l.n) + (G.med[l.n] ? ' <small>(' + Math.round(G.med[l.n]) + ')</small>' : '') + '</td></tr>';
    }).join('') + '</table>';
  o += '<p class="gnote">ความชำนาญ = หลอด EXP ของด่าน (ครบ 100 และทำอย่างน้อย ' + MIN_TRIES + ' ข้อจึงผ่าน) · ถูก/ผิด นับตามด่านของโจทย์แต่ละข้อ รวมข้อที่กลับไปเล่นด่านเก่า ไม่นับข้อฝึกซ้ำหลังดูเฉลยและข้อปรับพื้น · ' +
    (STU ? '“ข้อที่นับขึ้นด่าน” = ข้อที่ทำในด่านประจำเลเวล · '
         : '“ข้อที่นับขึ้นด่าน (y)” = ข้อที่ทำในด่านประจำเลเวล เทียบค่ากลางของคนที่ผ่านด่านนั้น · ') +
    'แถวสีชมพู = ตอบผิดมากกว่าถูก · ข้อมูลถูก/ผิดเริ่มเก็บ ' + STATS_FROM +
    /* gen = จำนวนครั้งที่กดล้าง + layoutGen (1000 ต่อการจัดด่านใหม่หนึ่งครั้ง) จึงนับเฉพาะเศษ 1000 */
    ((r.gen || 0) % 1000 ? ' · ' + (STU ? 'เคย' : 'นักเรียนเคย') + 'กดเริ่มใหม่ ' + (r.gen % 1000) + ' ครั้ง' : '') + '</p>';
  o += '<div class="foot"><span>' + E(pack.title) + ' · KP Science</span><span>' + E(r.name) + ' · หน้า 2 / ' + pages + '</span></div></div>';
  if (!STU) o += t.length ? timePage(r, t, 3, pages) : timeEmpty(r, pages);
  return o;
}

people(rows, r => 'ด่าน ' + r.lv + ' · ' + r.name);
const draw = () => {
  const list = pick(rows);
  $('out').innerHTML = list.map(gameOne).join('');
  /* หน้า 1 ข้อสังเกตยาวไม่เท่ากัน ถ้าตารางแบบโจทย์ที่ผิดบ่อยดันจนชนท้ายหน้า ตัดแถวท้ายออกทีละแถว */
  document.querySelectorAll('.page').forEach(pg => {
    const t = pg.querySelector('table.wq'), f = pg.querySelector('.foot');
    if (!t || !f) return;
    while (t.rows.length > 2 && t.getBoundingClientRect().bottom > f.getBoundingClientRect().top - 4) t.deleteRow(t.rows.length - 1);
    if (t.getBoundingClientRect().bottom > f.getBoundingClientRect().top - 4){ t.previousElementSibling.remove(); t.remove(); }
  });
  $('info').textContent = STU
    ? 'ด่านที่อยู่ ' + rows[0].lv + ' / ' + L.length + ' · ความชำนาญรวม ' + Math.round(skill(rows[0])) + '%'
    : 'ผู้ฝึก ' + n + ' คน · ความชำนาญเฉลี่ย ' + Math.round(mean) + '% · แสดง ' + list.length + ' คน';
};
$('who').onchange = draw;
draw();
})();
