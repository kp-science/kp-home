// kpfig.js — ชุดวาดภาพนิ่งประกอบโจทย์ สไตล์กระดานของคลิป KP Science
// ส่วนที่ 1 ย่อมาจาก engine.js + kit ของคลิป (ชื่อฟังก์ชัน สี ฟอนต์ ขนาดเส้น เหมือนต้นฉบับ ตัดเส้นเวลาและแอนิเมชันออก)
// พิกัดแบบจอ: x ไปขวา, y ลงล่าง · มุมของ b8F/angArc เป็นองศา วัดทวนเข็มจากแกน +x
const PAPER = '#FAF6EC', INK = '#22201C', RED = '#B91C1C', OR = '#D9480F', TE = '#0F766E', BL = '#1D4E89', GOLD = '#B7791F', MUTE = '#8A8173';
const FM = '"Mali","Sarabun",sans-serif', FS = '"Sarabun","Mali",sans-serif', D2R = Math.PI / 180;
let cv, ctx;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function font(sz, wt = 400, f = FM) { ctx.font = `${wt} ${sz}px ${f}`; }
function W(str, x, y, o = {}) {
  const sz = o.size || 44; font(sz, o.wt || 400, o.f || FM);
  const w = ctx.measureText(str).width, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.save(); ctx.globalAlpha *= (o.a == null ? 1 : o.a); ctx.fillStyle = o.c || INK; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillText(str, x0, y); ctx.restore(); return w;
}
function ln(x1, y1, x2, y2, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.a == null ? 1 : o.a); ctx.strokeStyle = o.c || INK; ctx.lineWidth = o.w || 5; ctx.lineCap = 'round';
  if (o.dash) ctx.setLineDash(o.dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function arrow(x1, y1, x2, y2, o = {}) {
  ln(x1, y1, x2, y2, o); const a = Math.atan2(y2 - y1, x2 - x1), L = o.head || 22;
  ctx.save(); ctx.globalAlpha *= (o.a == null ? 1 : o.a); ctx.fillStyle = o.c || INK; ctx.beginPath(); ctx.moveTo(x2 + 4 * Math.cos(a), y2 + 4 * Math.sin(a));
  ctx.lineTo(x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)); ctx.lineTo(x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill(); ctx.restore();
}
function path(pts, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.a == null ? 1 : o.a); ctx.strokeStyle = o.c || INK; ctx.lineWidth = o.w || 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore();
}
function fade(a, fn) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); }
function arcAng(x, y, r, a0, a1, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, a0, a1, a1 < a0); ctx.stroke(); ctx.restore(); }
function angArc(x, y, r, a0, a1, c, lab) {
  const A0 = -a0 * D2R, A1 = -a1 * D2R; ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, A0, A1, A1 < A0); ctx.stroke(); ctx.restore();
  if (lab) { const m = -(a0 + a1) / 2 * D2R; W(lab, x + (r + 26) * Math.cos(m), y + (r + 26) * Math.sin(m) + 10, { align: 'center', size: 26, wt: 700, c }); }
}
// พื้นเอียง: มุมแหลมอยู่ที่ (x0,y0) ฐานยาว L ไปทางขวา ด้านสูงอยู่ขวา · th = มุมเอียง (องศา) · คืนความสูง
function incline(x0, y0, L, th, a = 1, lab = true) {
  const H = L * Math.tan(th * D2R);
  fade(a, () => { ctx.save(); ctx.fillStyle = '#EFE6D2'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + L, y0); ctx.lineTo(x0 + L, y0 - H); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    if (lab) { arcAng(x0, y0, 90, -th * D2R, 0, INK); W(th + '°', x0 + 105, y0 - 14, { size: 34, wt: 700 }); } });
  return H;
}
function onInc(x0, y0, th, s) { return [x0 + s * Math.cos(th * D2R), y0 - s * Math.sin(th * D2R)]; }
// กล่องบนพื้นเอียง: s = ระยะตามผิวเอียงจากมุมแหลมถึงกึ่งกลางฐานกล่อง · หมุนเท่ามุมเอียงและฐานแนบผิวเสมอ · คืนจุดกึ่งกลางกล่อง
function incBlock(x0, y0, th, s, w, h, c = '#CFE0F0', a = 1) {
  const [px, py] = onInc(x0, y0, th, s);
  fade(a, () => { ctx.save(); ctx.translate(px, py); ctx.rotate(-th * D2R); ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(-w / 2, -h, w, h); ctx.strokeRect(-w / 2, -h, w, h); ctx.restore(); });
  return [px - Math.sin(th * D2R) * h / 2, py - Math.cos(th * D2R) * h / 2];
}
function blk(x, y, w, h, c = '#E6DECB', lab = '', a = 1) { fade(a, () => { ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.strokeRect(x - w / 2, y - h / 2, w, h); ctx.restore(); if (lab) W(lab, x, y + 14, { align: 'center', size: 38, wt: 700 }); }); }
function floorL(x1, x2, y, a = 1) { fade(a, () => { ln(x1, y, x2, y, { c: INK, w: 4 }); for (let x = x1; x < x2; x += 26) ln(x, y + 2, x - 14, y + 18, { c: MUTE, w: 2 }); }); }
// ลูกศรแรง: เริ่มที่จุดกระทำ (x,y) ยาว (dx,dy) · ป้ายอยู่ที่ปลายลูกศร + (lx,ly)
function farrow(x, y, dx, dy, c, lab, p = 1, lx = 12, ly = -10, w = 7) { arrow(x, y, x + dx, y + dy, { c, w, head: 24 }); if (lab) W(lab, x + dx + lx, y + dy + ly, { size: 38, wt: 700, c }); }
function b8F(x, y, deg, L, c, lab, p = 1, lx = 10, ly = -10, w = 6) { const r = deg * D2R; farrow(x, y, L * Math.cos(r), -L * Math.sin(r), c, lab, p, lx, ly, w); }
function dimV(x, yTop, yBot, lab, sub, c = BL, a = 1, side = 1) {
  fade(a, () => { ln(x - 10, yTop, x + 10, yTop, { c, w: 2 }); ln(x - 10, yBot, x + 10, yBot, { c, w: 2 }); arrow(x, (yTop + yBot) / 2, x, yTop, { c, w: 2.5, head: 10 }); arrow(x, (yTop + yBot) / 2, x, yBot, { c, w: 2.5, head: 10 });
    const tx = side > 0 ? x + 16 : x - 16; W(lab, tx, (yTop + yBot) / 2 + 4, { size: 30, wt: 700, c, align: side > 0 ? 'left' : 'right' }); if (sub) W(sub, tx, (yTop + yBot) / 2 + 36, { size: 22, wt: 700, c: MUTE, align: side > 0 ? 'left' : 'right' }); });
}

// ส่วนที่ 2 ชิ้นส่วนเพิ่ม + ตัวตรวจ (ไม่มีในคลิป)
var FIG = { solids: [], labels: [], segs: [], errs: [] };

// ---------- บันทึกสิ่งที่วาด เพื่อให้ figCheck ตรวจได้ ----------
var _W0 = W, _ln0 = ln, _incBlock0 = incBlock, _incline0 = incline, _blk0 = blk, _farrow0 = farrow;
W = function (str, x, y, o) {
  o = o || {}; var sz = o.size || 44; font(sz, o.wt || 400, o.f || FM);
  var w = ctx.measureText(String(str).replace(/[_^{}]/g, '')).width, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  if (!o.free) FIG.labels.push({ s: String(str), b: [x0, y - sz * 0.82, x0 + w, y + sz * 0.22] });
  return _W0(str, x, y, o);
};
ln = function (x1, y1, x2, y2, o) { FIG.segs.push([x1, y1, x2, y2]); return _ln0(x1, y1, x2, y2, o); };
incline = function (x0, y0, L, th, a, lab) {
  FIG.solids.push({ name: 'พื้นเอียง', poly: [[x0, y0], [x0 + L, y0], [x0 + L, y0 - L * Math.tan(th * D2R)]] });
  return _incline0(x0, y0, L, th, a == null ? 1 : a, lab == null ? true : lab);
};
incBlock = function (x0, y0, th, s, w, h, c, a) {
  var p = onInc(x0, y0, th, s), ux = Math.cos(th * D2R), uy = -Math.sin(th * D2R), nx = -Math.sin(th * D2R), ny = -Math.cos(th * D2R);
  FIG.solids.push({ name: 'กล่อง', poly: [[p[0] - ux * w / 2, p[1] - uy * w / 2], [p[0] + ux * w / 2, p[1] + uy * w / 2], [p[0] + ux * w / 2 + nx * h, p[1] + uy * w / 2 + ny * h], [p[0] - ux * w / 2 + nx * h, p[1] - uy * w / 2 + ny * h]] });
  FIG.lastInc = { x0: x0, y0: y0, th: th, s: s, w: w };
  return _incBlock0(x0, y0, th, s, w, h, c || '#CFE0F0', a == null ? 1 : a);
};
blk = function (x, y, w, h, c, lab, a) {
  FIG.solids.push({ name: lab || 'กล่อง', poly: [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]] });
  var n = FIG.labels.length, r = _blk0(x, y, w, h, c || '#E6DECB', lab || '', a == null ? 1 : a);
  FIG.labels.length = n; return r;                       // ป้ายในกล่องตั้งใจทับกล่อง ไม่ต้องตรวจ
};
farrow = function (x, y, dx, dy, c, lab, p, lx, ly, w) {
  FIG.solids.forEach(function (s) { if (!_in(s, [x, y]) && !_near(s, [x, y], 6) && (_in(s, [x + dx, y + dy]) || _in(s, [x + dx / 2, y + dy / 2]))) FIG.errs.push('ลูกศรแรง "' + (lab || '') + '" ทับ ' + s.name); });
  return _farrow0(x, y, dx, dy, c, lab, p == null ? 1 : p, lx == null ? 12 : lx, ly == null ? -10 : ly, w || 7);
};
function _in(s, q) {
  if (s.c) return Math.hypot(q[0] - s.c[0], q[1] - s.c[1]) < s.r - 1;
  var P = s.poly, inside = false;
  for (var i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > q[1]) !== (P[j][1] > q[1]) && q[0] < (P[j][0] - P[i][0]) * (q[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) inside = !inside;
  return inside;
}
function _near(s, q, d) { for (var a = 0; a < 6.3; a += 0.4) if (_in(s, [q[0] + d * Math.cos(a), q[1] + d * Math.sin(a)])) return true; return false; }

// ---------- ชิ้นส่วนที่ kit ของคลิปยังไม่มี ----------
// เพดาน/ผนังยึด
function ceilL(x1, x2, y) { ln(x1, y, x2, y, { c: INK, w: 4 }); for (var x = x1 + 8; x < x2; x += 26) ln(x, y - 2, x + 14, y - 18, { c: MUTE, w: 2 }); }
// รอก: คืน {c:[x,y], r}
function pulley(cx, cy, r, c) {
  ctx.save(); ctx.fillStyle = c || '#E6DECB'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 6.2832); ctx.fill(); ctx.restore();
  var P = { name: 'รอก', c: [cx, cy], r: r }; FIG.solids.push(P); return P;
}
function _tan(P, pul, via) {            // จุดสัมผัสของเส้นจาก P ไปแตะรอก (via: 'top' | 'bottom' ในพิกัดจอ)
  var C = pul.c, r = pul.r, d = Math.hypot(P[0] - C[0], P[1] - C[1]);
  if (d < r) { FIG.errs.push('ปลายเชือกอยู่ในรอก'); return P; }
  var phi = Math.atan2(P[1] - C[1], P[0] - C[0]), a = Math.acos(r / d);
  var A = [C[0] + r * Math.cos(phi + a), C[1] + r * Math.sin(phi + a)], B = [C[0] + r * Math.cos(phi - a), C[1] + r * Math.sin(phi - a)];
  return via === 'top' ? (A[1] < B[1] ? A : B) : (A[1] > B[1] ? A : B);
}
// เชือกจาก P1 คล้องรอก (ผ่านด้านบนหรือด้านล่าง) ไป P2 — จุดสัมผัสและส่วนโค้งคำนวณให้
function ropeOver(pul, P1, P2, via, o) {
  o = o || {}; var C = pul.c, r = pul.r, T1 = _tan(P1, pul, via), T2 = _tan(P2, pul, via);
  var a1 = Math.atan2(T1[1] - C[1], T1[0] - C[0]), a2 = Math.atan2(T2[1] - C[1], T2[0] - C[0]), tg = via === 'top' ? -Math.PI / 2 : Math.PI / 2;
  var sw = ((a2 - a1) % 6.2832 + 6.2832) % 6.2832; if (Math.cos(a1 + sw / 2 - tg) <= 0) sw -= 6.2832;
  ctx.save(); ctx.strokeStyle = o.c || INK; ctx.lineWidth = o.w || 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(P1[0], P1[1]); ctx.lineTo(T1[0], T1[1]);
  for (var i = 1; i <= 24; i++) ctx.lineTo(C[0] + r * Math.cos(a1 + sw * i / 24), C[1] + r * Math.sin(a1 + sw * i / 24));
  ctx.lineTo(P2[0], P2[1]); ctx.stroke(); ctx.restore();
  FIG.segs.push([P1[0], P1[1], T1[0], T1[1]], [T2[0], T2[1], P2[0], P2[1]]);
  [[P1, T1], [P2, T2]].forEach(function (q) { var L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); if (L < 1) return; var vx = (q[1][0] - q[0][0]) / L, vy = (q[1][1] - q[0][1]) / L, dist = Math.abs(vx * (C[1] - q[0][1]) - vy * (C[0] - q[0][0])); if (Math.abs(dist - r) > 1) FIG.errs.push('เชือกไม่สัมผัสขอบรอก'); });
  return [T1, T2];
}
// เส้นบอกขนาดขนานกับ P→Q เลื่อนออก off (บวก = ซ้ายมือของทิศ P→Q บนจอ) ป้ายอยู่ด้านนอก
function dimAlong(P, Q, lab, off, c) {
  c = c || BL; var L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), ux = (Q[0] - P[0]) / L, uy = (Q[1] - P[1]) / L, nx = uy, ny = -ux;
  var A = [P[0] + nx * off, P[1] + ny * off], B = [Q[0] + nx * off, Q[1] + ny * off], Mx = (A[0] + B[0]) / 2, My = (A[1] + B[1]) / 2;
  ln(A[0] - nx * 10, A[1] - ny * 10, A[0] + nx * 10, A[1] + ny * 10, { c: c, w: 2 }); ln(B[0] - nx * 10, B[1] - ny * 10, B[0] + nx * 10, B[1] + ny * 10, { c: c, w: 2 });
  arrow(Mx, My, A[0], A[1], { c: c, w: 2.5, head: 10 }); arrow(Mx, My, B[0], B[1], { c: c, w: 2.5, head: 10 }); FIG.segs.push([A[0], A[1], B[0], B[1]]);
  font(34, 700, FM); var s = off > 0 ? 1 : -1, d = 16 + ctx.measureText(lab).width / 2 * Math.abs(nx) + 20 * Math.abs(ny);
  W(lab, Mx + nx * s * d, My + ny * s * d + 12, { size: 34, wt: 700, c: c, align: 'center' });
}

// ---------- สกรู (เครื่องกลอย่างง่าย) ----------
// แม่แรงสกรู: ฐาน + แกนเกลียวตั้ง + แท่นรับของ · เส้นเกลียวทุกเส้นห่างกันเท่ากับ pitch และยกขึ้น pitch/2 ต่อครึ่งรอบที่มองเห็น
// o = {x, yFloor, pitch, rodW, rodH, baseW, baseH, platW, platH} · คืน {x, yRodTop, yPlatTop, left, right, crestR:[y...], pitch}
function screwJack(o) {
  var x = o.x, p = o.pitch, rw = o.rodW || 70, rh = o.rodH || 330, bw = o.baseW || 300, bh = o.baseH || 70, pw = o.platW || 220, ph = o.platH || 26;
  var yb = o.yFloor - bh, yt = yb - rh, n = Math.floor((rh - 8) / p), crest = [];
  function fillPoly(P, c, name) { ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); P.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); FIG.solids.push({ name: name, poly: P }); }
  fillPoly([[x - bw / 2, o.yFloor], [x + bw / 2, o.yFloor], [x + bw * 0.3, yb], [x - bw * 0.3, yb]], '#EFE6D2', 'ฐาน');
  fillPoly([[x - rw / 2, yb], [x + rw / 2, yb], [x + rw / 2, yt], [x - rw / 2, yt]], '#E6DECB', 'แกนเกลียว');
  ctx.save(); ctx.beginPath(); ctx.rect(x - rw / 2, yt, rw, rh); ctx.clip();
  for (var i = 0; i <= n; i++) { var y = yb - i * p; _ln0(x - rw / 2, y, x + rw / 2, y - p / 2, { c: INK, w: 3 }); if (y - p / 2 > yt + 2) crest.push(y - p / 2); }
  ctx.restore();
  fillPoly([[x - pw / 2, yt], [x + pw / 2, yt], [x + pw / 2, yt - ph], [x - pw / 2, yt - ph]], '#E6DECB', 'แท่นรับของ');
  if (crest.length > 1 && Math.abs((crest[0] - crest[1]) - p) > 0.01) FIG.errs.push('ระยะเกลียวในภาพไม่เท่ากับ pitch');
  return { x: x, yBase: yb, yRodTop: yt, yPlatTop: yt - ph, left: x - rw / 2, right: x + rw / 2, crestR: crest, pitch: p };
}
// ด้ามหมุนของสกรู มองเฉียง: ปลายด้ามอยู่บนวงรี (รัศมี R, แบน ry) ที่มุม deg · แรงสัมผัสวงรี (ตั้งฉากกับด้ามในโลกจริง)
// คืน {end:[x,y], tan:[ux,uy], pts: จุดบนวงรี}
function screwHandle(x, y, R, ry, deg, o) {
  o = o || {}; var a = deg * D2R, pts = [], E = [x + R * Math.cos(a), y + ry * Math.sin(a)];
  for (var i = 0; i <= 72; i++) pts.push([x + R * Math.cos(i / 72 * 6.2832), y + ry * Math.sin(i / 72 * 6.2832)]);
  path(pts, { c: MUTE, w: 2.5, dash: [10, 9] });
  for (var j = 0; j < 72; j += 3) FIG.segs.push([pts[j][0], pts[j][1], pts[j + 3][0], pts[j + 3][1]]);
  ctx.save(); ctx.fillStyle = '#CFE0F0'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.fillRect(x - 48, y - 20, 96, 40); ctx.strokeRect(x - 48, y - 20, 96, 40); ctx.restore();
  FIG.solids.push({ name: 'ปลอกด้ามหมุน', poly: [[x - 48, y - 20], [x + 48, y - 20], [x + 48, y + 20], [x - 48, y + 20]] });
  var L = Math.hypot(E[0] - x, E[1] - y), ux = (E[0] - x) / L, uy = (E[1] - y) / L;
  ln(x + ux * 48, y + uy * 48, E[0], E[1], { c: INK, w: 9 });
  ctx.save(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(E[0], E[1], 9, 0, 6.2832); ctx.fill(); ctx.restore();
  var tx = R * Math.sin(a), ty = -ry * Math.cos(a), tl = Math.hypot(tx, ty), s = o.cw ? -1 : 1;
  return { end: E, tan: [s * tx / tl, s * ty / tl], mid: [(x + E[0]) / 2, (y + E[1]) / 2], pts: pts };
}

// ---------- แสง: หักเหผ่านตัวกลางเป็นชั้น ----------
// ชั้นตัวกลางแนวนอน: ys = ขอบบนของแต่ละชั้น + ขอบล่างสุด, cols = สีพื้น (null = ไม่ระบาย) · วาดเส้นรอยต่อระหว่างชั้น
function mediaLayers(x1, x2, ys, cols) {
  for (var i = 0; i < ys.length - 1; i++) if (cols[i]) { ctx.save(); ctx.fillStyle = cols[i]; ctx.fillRect(x1, ys[i], x2 - x1, ys[i + 1] - ys[i]); ctx.restore(); }
  for (var j = 1; j < ys.length - 1; j++) _ln0(x1, ys[j], x2, ys[j], { c: INK, w: 4 });
}
// มุมหักเหตามกฎของสเนลล์ n1 sin θ1 = n2 sin θ2 (องศา) · คืน null ถ้าเกิดการสะท้อนกลับหมด
function snell(n1, n2, deg) { var q = n1 * Math.sin(deg * D2R) / n2; if (Math.abs(q) > 1) return null; return Math.asin(q) / D2R; }
// รังสีเดินลงผ่านรอยต่อ yi (เรียงจากบนลงล่าง) · ns ยาวกว่า yi อยู่ 1 · มุมทุกมุมคำนวณจาก snell ห้ามพิมพ์เอง
// (x0,y0) = จุดตกกระทบบนรอยต่อแรก · th1 = มุมตกกระทบ (องศา วัดจากเส้นแนวฉาก) · lenIn = ความยาวรังสีตกกระทบ · yEnd = จุดสิ้นสุดในชั้นล่างสุด
// คืน {hits:[[x,y]...], th:[θ ในแต่ละชั้น], start, end}
function refractRay(x0, y0, th1, yi, ns, lenIn, yEnd, o) {
  o = o || {}; var c = o.c || RED, th = [th1], hits = [[x0, y0]], x = x0;
  for (var i = 0; i < yi.length; i++) {
    var t2 = snell(ns[i], ns[i + 1], th[i]);
    if (t2 == null) { FIG.errs.push('รอยต่อที่ ' + (i + 1) + ': เกิดการสะท้อนกลับหมด ไม่มีรังสีหักเห'); break; }
    th.push(t2); var yNext = i + 1 < yi.length ? yi[i + 1] : yEnd; x += (yNext - yi[i]) * Math.tan(t2 * D2R); hits.push([x, yNext]);
  }
  var S = [x0 - lenIn * Math.sin(th1 * D2R), y0 - lenIn * Math.cos(th1 * D2R)], P = [S].concat(hits);
  for (var k = 0; k < P.length - 1; k++) {
    _ln0(P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], { c: c, w: 5 }); FIG.segs.push([P[k][0], P[k][1], P[k + 1][0], P[k + 1][1]]);
    var mx = P[k][0] * 0.38 + P[k + 1][0] * 0.62, my = P[k][1] * 0.38 + P[k + 1][1] * 0.62, a = Math.atan2(P[k + 1][1] - P[k][1], P[k + 1][0] - P[k][0]);
    ctx.save(); ctx.fillStyle = c; ctx.translate(mx, my); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -11); ctx.lineTo(-10, 11); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  for (var m = 0; m < yi.length && m + 1 < th.length; m++) {          // ตรวจซ้ำจากพิกัดที่วาดจริง
    var A = P[m], B = P[m + 1], C2 = P[m + 2], s1 = Math.abs(B[0] - A[0]) / Math.hypot(B[0] - A[0], B[1] - A[1]), s2 = Math.abs(C2[0] - B[0]) / Math.hypot(C2[0] - B[0], C2[1] - B[1]);
    if (Math.abs(ns[m] * s1 - ns[m + 1] * s2) > 1e-6) FIG.errs.push('รังสีที่รอยต่อ ' + (m + 1) + ' ไม่เป็นไปตามกฎของสเนลล์');
  }
  return { hits: hits, th: th, start: S, end: hits[hits.length - 1] };
}
// เส้นแนวฉาก (เส้นประ) ที่จุด (x,y) ยาวขึ้น up ลง down
function normalLine(x, y, up, down) { _ln0(x, y - up, x, y + down, { c: MUTE, w: 2.5, dash: [10, 9] }); FIG.segs.push([x, y - up, x, y + down]); }
// มุมระหว่างรังสีกับเส้นแนวฉาก: side 'in' = ด้านบนรอยต่อ (รังสีขาเข้า) · 'out' = ด้านล่าง (รังสีขาออก)
function rayAngle(x, y, deg, side, lab, r, c) {            // ป้ายวางอีกฝั่งของเส้นแนวฉาก เพื่อไม่ทับรังสี
  r = r || 70; c = c || INK;
  if (side === 'in') { angArc(x, y, r, 90, 90 + deg, c, null, 1); if (lab) W(lab, x + 16, y - r + 6, { size: 28, wt: 700, c: c }); }
  else { angArc(x, y, r, -90, -90 + deg, c, null, 1); if (lab) W(lab, x - 16, y + r + 14, { size: 28, wt: 700, c: c, align: 'right' }); }
}
function degLab(sym, deg) { return sym + ' = ' + (Math.round(deg * 10) / 10) + '°'; }

// ---------- ตรวจ + ส่งออก ----------
function figCheck(w, h) {
  var E = FIG.errs.slice();
  if (FIG.lastInc) { var q = FIG.lastInc, Ls = FIG.solids[0].poly; var Lmax = (Ls[1][0] - Ls[0][0]) / Math.cos(q.th * D2R); if (q.s - q.w / 2 < 0 || q.s + q.w / 2 > Lmax) E.push('กล่องยื่นพ้นผิวเอียง'); }
  FIG.labels.forEach(function (l, i) {
    var b = l.b; if (b[0] < 2 || b[1] < 2 || b[2] > w - 2 || b[3] > h - 2) E.push('ป้าย "' + l.s + '" ล้นขอบภาพ');
    var pts = [], nu = Math.max(4, Math.ceil((b[2] - b[0]) / 10)), nv = Math.max(2, Math.ceil((b[3] - b[1]) / 10)); for (var u = 0; u <= nu; u++) for (var v = 0; v <= nv; v++) pts.push([b[0] + (b[2] - b[0]) * u / nu, b[1] + (b[3] - b[1]) * v / nv]);
    FIG.solids.forEach(function (s) { if (pts.some(function (p) { return _in(s, p); })) E.push('ป้าย "' + l.s + '" ทับ ' + s.name); });
    if (FIG.segs.some(function (g) { for (var k = 0; k <= 40; k++) { var x = g[0] + (g[2] - g[0]) * k / 40, y = g[1] + (g[3] - g[1]) * k / 40; if (x > b[0] + 2 && x < b[2] - 2 && y > b[1] + 2 && y < b[3] - 2) return true; } return false; })) E.push('ป้าย "' + l.s + '" ทับเส้น');
    FIG.labels.slice(i + 1).forEach(function (m) { var c = m.b; if (b[0] < c[2] && c[0] < b[2] && b[1] < c[3] && c[1] < b[3]) E.push('ป้าย "' + l.s + '" ทับป้าย "' + m.s + '"'); });
  });
  return E;
}
// วาดภาพนิ่งขนาด w×h (หน่วยเดียวกับจอคลิป) ขยาย k เท่าเพื่อพิมพ์ · พื้นหลังโปร่งใส
function stillFig(w, h, k, fn) {
  cv = document.getElementById('c'); cv.width = w * k; cv.height = h * k; ctx = cv.getContext('2d');
  FIG = { solids: [], labels: [], segs: [], errs: [] }; ctx.save(); ctx.scale(k, k); fn(); ctx.restore();
  window.FIGERR = figCheck(w, h); window.READY = true;
}

/* ---------- ส่วนต่อสำหรับเว็บฝึกทำโจทย์ (ไม่มีในสกิล) ----------
   โจทย์ในเว็บสุ่มตัวเลขใหม่ทุกข้อ จะใช้ PNG นิ่งไม่ได้ ต้องวาดสดตอนแสดงผล
   ส่วนนี้แค่ชี้ cv/ctx ไปที่ canvas ของข้อนั้น แล้วเรียกฟังก์ชันวาดชุดเดียวกับสกิล
   ตัวตรวจ figCheck ยังทำงานเหมือนเดิม ผลลัพธ์เก็บไว้ให้เครื่องมือทดสอบอ่าน */
window.KPFIG = (function () {
  const pending = [];
  /* จำงานวาดไว้ด้วย เพราะรอบแรกฟอนต์ไทยอาจยังโหลดไม่เสร็จ ตัวอักษรจะถูกวัดความกว้างด้วย
     ฟอนต์สำรองซึ่งกว้างกว่า ข้อความยาว ๆ เลยล้นออกนอกกรอบ พอฟอนต์พร้อมจึงวาดซ้ำให้ครั้งหนึ่ง */
  const drawn = new Map();
  let seq = 0, fontHook = false;
  /* เรียกจากไฟล์หัวข้อ: คืน HTML ของ canvas แล้วจดงานวาดไว้ก่อน เพราะ element ยังไม่อยู่ในหน้า */
  function fig(w, h, fn) {
    const id = 'kpf' + (++seq);
    pending.push({ id, w, h, fn });
    return '<canvas class="kpfig" id="' + id + '" data-w="' + w + '" data-h="' + h +
           '" style="aspect-ratio:' + w + '/' + h + '"></canvas>';
  }
  /* เรียกหลังใส่ HTML ลงหน้าแล้ว — วาดทุกงานที่ค้างอยู่ */
  function flush(redo) {
    const out = [];
    const jobs = redo || pending;
    while (jobs.length) {
      const job = jobs.shift();
      const el = document.getElementById(job.id);
      if (!el) continue;
      if (!redo) drawn.set(job.id, job);
      const k = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * 1.5));
      cv = el; cv.width = job.w * k; cv.height = job.h * k; ctx = cv.getContext('2d');
      FIG = { solids: [], labels: [], segs: [], errs: [] };
      ctx.save(); ctx.scale(k, k);
      /* ระบายพื้นกระดาษไว้เอง เพราะเส้นเป็นหมึกเข้ม ถ้าปล่อยโปร่งใสแล้วเจอโหมดมืดจะมองไม่เห็นรูป */
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, job.w, job.h);
      try { job.fn(); } catch (e) { FIG.errs.push('วาดไม่สำเร็จ: ' + e.message); }
      ctx.restore();
      const errs = figCheck(job.w, job.h);
      if (errs.length) out.push({ id: job.id, errs });
    }
    window.KPFIG_ERRS = out;
    /* ต้องสั่งโหลดฟอนต์ตรง ๆ ก่อน เพราะเบราว์เซอร์จะโหลดเว็บฟอนต์ก็ต่อเมื่อมี DOM ใช้มันจริง
       ตัวหนังสือบน canvas ไม่นับ ถ้าไม่สั่ง ตัวอักษรจะถูกวาดด้วยฟอนต์สำรองที่กว้างกว่าและล้นกรอบ */
    if (!redo && !fontHook && document.fonts && document.fonts.load) {
      fontHook = true;
      Promise.all(['400 38px Mali', '700 38px Mali', '400 38px Sarabun']
        .map(function (f) { return document.fonts.load(f); }))
        .then(function () {
          const again = [];
          drawn.forEach(function (j, id) { if (document.getElementById(id)) again.push(j); });
          if (again.length) flush(again);
        }).catch(function () {});
    }
    return out;
  }
  /* รูปหลายเหลี่ยมทั่วไป (ลิ่ม ฯลฯ) — kit ของคลิปมีแต่สี่เหลี่ยมกับพื้นเอียง
     ลงทะเบียนเป็นก้อนทึบด้วย ตัวตรวจจึงจับป้ายที่ทับมันได้เหมือนชิ้นอื่น */
  function poly(pts, c, name) {
    ctx.save(); ctx.fillStyle = c || '#E6DECB'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    FIG.solids.push({ name: name || 'รูปหลายเหลี่ยม', poly: pts });
  }
  window.poly = poly;
  /* จุดหมุน/หัวคน — วงกลมทึบเล็ก ๆ ที่ kit ของคลิปไม่มี */
  function dot(x, y, r, c) {
    ctx.save(); ctx.fillStyle = c || INK; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    if (c) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.restore();
    FIG.solids.push({ name: 'จุด', c: [x, y], r: r });
  }
  window.dot = dot;
  /* หมุนทั้งกลุ่ม (เช่น คานที่เอียง) — ของที่จดไว้ให้ตัวตรวจเป็นพิกัดก่อนหมุน
     ใช้กับมุมเล็ก ๆ เท่านั้น ตัวตรวจจึงยังเชื่อถือได้ */
  function rotStart(deg, cx, cy) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(deg * D2R); ctx.translate(-cx, -cy); }
  function rotEnd() { ctx.restore(); }
  window.rotStart = rotStart; window.rotEnd = rotEnd;
  return { fig, flush, poly, dot, api: { W, ln, arrow, path, blk, floorL, ceilL, farrow, b8F, dimV, dimAlong,
    angArc, incline, onInc, incBlock, pulley, ropeOver, screwJack, screwHandle,
    INK, RED, OR, TE, BL, GOLD, MUTE, D2R } };
})();
