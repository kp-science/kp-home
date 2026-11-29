/* การ์ดสี่ประตู: หัวไม้ขีดลายมือแบบในคลิป KP · วาดสดบน canvas
   ท่าทางเดินทีละ 1/12 วินาที (วาดมือ on twos) เส้นสั่นเล็กน้อย ลูกบอลเป็นโพรเจกไทล์คำนวณจริง
   ลูกที่หล่นจากการ์ดซิมจะไปตกในมือเด็กที่การ์ดประถม */
(function () {
  const wrap = document.querySelector('.doors');
  if (!wrap) return;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches, T = 7.2;
  const INK = '#17130f', CREAM = '#f3e9d6', RED = '#e0481a', TEAL = '#0f7a6c', SUN = '#f2b632', NIGHT = '#15171c';
  let boil = 0, seed = 0;
  const rnd = () => { const v = Math.sin((++seed) * 12.9898 + boil * 78.233) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => k * k * (3 - 2 * k);
  // คีย์เฟรม: [[เวลา, [x, y]], …]
  const kf = (t, ks) => {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const k = ease((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])); return ks[i][1].map((v, j) => lerp(ks[i - 1][1][j], v, k)); }
    return ks[ks.length - 1][1];
  };
  const at = (t, ks) => kf(t, ks.map(([a, v]) => [a, [v]]))[0];

  /* เส้นมือ */
  function line(c, pts, w, col, j = .7) {
    const p = pts.map(([x, y]) => [x + rnd() * j, y + rnd() * j]);
    c.beginPath(); c.moveTo(p[0][0], p[0][1]);
    if (p.length === 2) c.quadraticCurveTo((p[0][0] + p[1][0]) / 2 + rnd() * j * 1.4, (p[0][1] + p[1][1]) / 2 + rnd() * j * 1.4, p[1][0], p[1][1]);
    else {
      for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
      c.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
    }
    c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke();
  }
  function blob(c, x, y, r, fill, stroke, w) {
    c.beginPath();
    const n = 9, q = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = r * (1 + rnd() * .035); q.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    c.moveTo(...m(q[n - 1], q[0]));
    for (let i = 0; i < n; i++) c.quadraticCurveTo(q[i][0], q[i][1], ...m(q[i], q[(i + 1) % n]));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.lineWidth = w; c.strokeStyle = stroke; c.stroke(); }
  }
  function ground(c, x0, x1, y, col, dash) {
    const pts = [];
    for (let x = x0; x < x1; x += 46) pts.push([x, y + Math.sin(x * .021) * 1.6]);
    pts.push([x1, y]);
    line(c, pts, 3, col, .5);
    if (dash) for (let x = x0 + 24; x < x1 - 24; x += 74) line(c, [[x, y + 13 + Math.sin(x) * 3], [x + 17, y + 13 + Math.sin(x) * 3]], 1.4, col, .4);
  }
  function arrow(c, x, y, dx, dy, col) {
    const L = Math.hypot(dx, dy); if (L < 9) return;
    const a = Math.atan2(dy, dx), ex = x + dx, ey = y + dy;
    line(c, [[x, y], [ex, ey]], 2.2, col, .4);
    line(c, [[ex - Math.cos(a - .5) * 8, ey - Math.sin(a - .5) * 8], [ex, ey], [ex - Math.cos(a + .5) * 8, ey - Math.sin(a + .5) * 8]], 2.2, col, .3);
  }
  // ข้อต่อสองท่อน
  function limb(c, ax, ay, tx, ty, l, bend, w, col) {
    let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || .01;
    const m = l * 2 * .995; if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    const h = Math.sqrt(Math.max(0, l * l - d * d / 4)) * bend;
    line(c, [[ax, ay], [ax + dx / 2 - dy / d * h, ay + dy / 2 + dx / d * h]], w, col, .5);
    line(c, [[ax + dx / 2 - dy / d * h, ay + dy / 2 + dx / d * h], [ax + dx, ay + dy]], w, col, .5);
    return [ax + dx, ay + dy];
  }
  /* หัวไม้ขีด: (x, y) = จุดกึ่งกลางเท้าบนพื้น · s = ขนาด (1 ≈ สูง 100) · hl hr = มือเทียบไหล่ · fl fr = เท้าเทียบพื้น */
  function man(c, x, y, s, p, col, bg, head = 11) {
    const w = 4.2 * Math.max(.75, Math.sqrt(s)), lean = p.lean || 0, up = p.up || 0;
    const hx = x + (p.hip || 0) * s, hy = y - (42 - (p.sq || 0)) * s - up, sx = hx + lean * s, sy = hy - 32 * s;
    const fl = p.fl || [-9, 0], fr = p.fr || [9, 0];
    limb(c, hx, hy, x + fl[0] * s, y + fl[1] * s - up, 21.5 * s, p.kl || -1, w, col);
    limb(c, hx, hy, x + fr[0] * s, y + fr[1] * s - up, 21.5 * s, p.kr || -1, w, col);
    line(c, [[hx, hy], [sx, sy]], w, col, .5);
    const L = limb(c, sx, sy + 3 * s, sx + p.hl[0] * s, sy + p.hl[1] * s, 17 * s, p.el || 1, w, col);
    const R = limb(c, sx, sy + 3 * s, sx + p.hr[0] * s, sy + p.hr[1] * s, 17 * s, p.er || -1, w, col);
    const ox = sx + (p.hx || 0) * s + lean * .3 * s, oy = sy - (head + 2) * s;
    blob(c, ox, oy, head * s, bg, col, w * .9);
    return { L, R, head: [ox, oy] };
  }
  const walk = (ph, k = 1) => ({ fl: [Math.cos(ph) * 14 * k, -Math.max(0, Math.sin(ph)) * 9 * k], fr: [-Math.cos(ph) * 14 * k, -Math.max(0, -Math.sin(ph)) * 9 * k], hl: [-Math.cos(ph) * 12, 24], hr: [Math.cos(ph) * 12, 24] });

  /* ── คอร์ส: ครูเขียนกระดาน นักเรียนยกมือ ── */
  const GLYPH = [[[6, 8], [6, 36]], [[6, 8], [23, 8]], [[6, 21], [18, 21]], [[33, 18], [46, 18]], [[33, 26], [46, 26]],
    [[56, 17], [56, 35]], [[56, 22], [60, 17], [65, 19], [65, 25], [65, 35]], [[65, 23], [69, 17], [74, 19], [74, 25], [74, 35]],
    [[94, 20], [88, 16], [82, 21], [82, 30], [87, 36], [92, 31], [95, 18]], [[95, 18], [94, 31], [98, 35]]];
  const LEN = GLYPH.map(g => g.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - g[i][0], q[1] - g[i][1]), 0)), SUM = LEN.reduce((a, b) => a + b, 0);
  function course(c, W, H, t) {
    const u = Math.min(W / 410, H / 560), gy = H - 74 * u, bw = 258 * u, bh = 146 * u, bx = W * .07, by = gy - 226 * u;
    ground(c, 0, W, gy, INK, false);
    line(c, [[bx + bw * .2, by + bh], [bx + bw * .1, gy]], 4 * u + 1, INK); line(c, [[bx + bw * .8, by + bh], [bx + bw * .9, gy]], 4 * u + 1, INK);
    c.fillStyle = '#123f3a'; c.fillRect(bx, by, bw, bh);
    line(c, [[bx, by], [bx + bw, by]], 5, INK, 1); line(c, [[bx + bw, by], [bx + bw, by + bh]], 5, INK, 1); line(c, [[bx + bw, by + bh], [bx, by + bh]], 5, INK, 1); line(c, [[bx, by + bh], [bx, by]], 5, INK, 1);
    const k = bw / 124, gx = bx + 11 * k, g0 = by + bh / 2 - 22 * k;
    const wr = clamp((t - .5) / 2.6, 0, 1), er = clamp((t - 6.2) / .8, 0, 1);
    let left = wr * SUM, pen = [gx, g0 + 8 * k];
    c.save();
    c.beginPath(); c.rect(bx + bw * er, by, bw, bh); c.clip();
    GLYPH.forEach((g, i) => {
      if (left <= 0) return;
      const part = [g[0]]; let l = Math.min(left, LEN[i]); left -= LEN[i];
      for (let j = 1; j < g.length && l > 0; j++) { const d = Math.hypot(g[j][0] - g[j - 1][0], g[j][1] - g[j - 1][1]), q = Math.min(1, l / d); part.push([lerp(g[j - 1][0], g[j][0], q), lerp(g[j - 1][1], g[j][1], q)]); l -= d; }
      const px = part.map(([a, b]) => [gx + a * k, g0 + b * k]);
      pen = px[px.length - 1];
      if (px.length > 1) line(c, px, 4.6 * u + .6, CREAM, .45);
    });
    c.restore();
    // ครู
    const writing = t < 3.1, erasing = t > 6, ts = 1.62 * u;
    const tx = writing ? pen[0] + 46 * u : erasing ? lerp(bx + 60 * u, bx + bw + 40 * u, er) : at(t, [[3.1, pen[0] + 46 * u], [3.7, W * .84], [5.5, W * .84], [6.1, bx + 60 * u]]);
    const moving = (t > 3.1 && t < 3.7) || (t > 5.5 && t < 6.1), step = moving || erasing ? walk(t * 15, .8) : {};
    const shY = gy - 74 * ts, pose = Object.assign({ hl: [-10, 22], hr: [10, 24] }, step);
    if (writing) { pose.hl = [(pen[0] - tx) / ts, (pen[1] - shY) / ts]; pose.hx = -2; pose.lean = -2; }
    else if (erasing) { pose.hl = [-22, -14 + Math.sin(t * 22) * 8]; }
    else if (t > 3.7 && t < 5.5) { pose.hl = kf(t, [[3.7, [-10, 22]], [4.1, [-30, 6]], [5.2, [-28, 4 + Math.sin(t * 9) * 2]], [5.5, [-10, 22]]]); pose.hx = -2; }
    man(c, tx, gy, ts, pose, INK, CREAM);
    // นักเรียนแถวหน้า (เห็นด้านหลัง)
    [[.2, 1], [.52, 1.12], [.8, .95]].forEach(([fx, fs], i) => {
      const x = W * fx, r = 25 * fs * u, bob = i === 1 ? -at(t, [[3.2, 0], [3.5, 9], [5.4, 9], [5.8, 0]]) * u : Math.round(Math.sin(t * 1.6 + i * 2)) * .8, y = H - 48 * u * fs + bob;
      if (i === 1) { const q = at(t, [[3.1, 0], [3.5, 1], [5.4, 1], [5.8, 0]]); if (q > .05) { const hx = x + (40 + Math.sin(t * 10) * 4) * u, hy = H - lerp(0, 138, q) * u; const arm = [[x + 36 * u, H + 6], [x + 48 * u, lerp(H, H - 66 * u, q)], [hx, hy]]; line(c, arm, 19 * u, INK, .4); line(c, arm, 11 * u, TEAL, .4); blob(c, hx, hy - 4 * u, 10 * u, CREAM, INK, 4); if (t > 3.7 && t < 5.4) { const b = x - 4 * u, e = y - r - 12 * u; line(c, [[b, e], [b + 1, e - 18 * u]], 5 * u, RED); blob(c, b, e + 8 * u, 2.6 * u, RED); } } }
      c.beginPath(); c.moveTo(x - 46 * u * fs, H + 8); c.quadraticCurveTo(x - 40 * u * fs, y + r * 1.1, x, y + r * .95); c.quadraticCurveTo(x + 40 * u * fs, y + r * 1.1, x + 46 * u * fs, H + 8);
      c.fillStyle = [RED, TEAL, SUN][i]; c.fill(); c.lineWidth = 4.4; c.strokeStyle = INK; c.stroke();
      blob(c, x, y, r, CREAM, INK, 4.4);
    });
  }

  /* ── ซิม: ขว้างลูกบอล ถ่ายภาพแบบสโตรบ พร้อมลูกศรความเร็ว ── */
  const shot = { path: null, te: null, xe: 0, vy: 0, n: -1 }, REL = 1;
  let aim = null;
  function launch(W, H) {
    const gy = H - 44, x0 = W * .31 + 26, y0 = gy - 96, rise = Math.min(124, H * .34), g = 620, vy0 = Math.sqrt(2 * g * rise), tf = vy0 / g + Math.sqrt(2 * (rise + 88) / g), vx0 = W * .28 / tf;
    let v = [vx0, -vy0];
    if (aim) { const a = clamp(Math.atan2(y0 - aim[1], aim[0] - x0), .12, 1.35), sp = Math.hypot(vx0, vy0); v = [Math.cos(a) * sp, -Math.sin(a) * sp]; }
    return { gy, x0, y0, g, v };
  }
  function fire(W, H) {
    const { gy, x0, y0, g, v } = launch(W, H), edge = W * .84, r = 10, path = [];
    let [vx, vy] = v, x = x0, y = y0, te = null;
    for (let i = 0; i < 60 * 5; i++) {
      path.push([x, y, vx, vy]);
      x += vx / 60; y += vy / 60 + g / 7200; vy += g / 60;
      if (y > gy - r && y < gy + 6 && x < edge && vy > 0) { y = gy - r; if (vy < 60) { vy = 0; vx *= .985; } else vy *= -.5; vx *= .95; }
      if (y > H + r) { te = i / 60; break; }
      if (x > W + 60) break;
    }
    Object.assign(shot, { path, te: te == null ? null : te + REL, xe: x, vy, W });
  }
  function ballAt(c, x, y, r, a, rim) { c.globalAlpha = a; blob(c, x, y, r, RED, rim || null, 2.4); c.globalAlpha = 1; }
  function sim(c, W, H, t, n) {
    const L = launch(W, H), gy = L.gy, edge = W * .84, tx = W * .31;
    if (t >= REL && shot.n !== n) { fire(W, H); shot.n = n; }
    ground(c, 0, edge, gy, CREAM, true);
    line(c, [[edge, gy], [edge + 3, gy + 20], [edge - 5, gy + 34], [edge + 1, H + 4]], 3, CREAM, .6);
    const p = { hl: [-12, 22], hr: kf(t, [[0, [12, -18]], [.3, [12, -18]], [.8, [-24, -10]], [REL, [17, -30]], [1.25, [28, 4]], [1.9, [10, 23]], [6.3, [10, 23]], [6.7, [12, -18]]]), lean: at(t, [[.3, 0], [.8, -8], [REL, 7], [1.3, 9], [2, 0]]), fl: kf(t, [[.3, [-9, 0]], [.8, [-16, 0]], [1.4, [-12, 0]], [2, [-9, 0]]]), fr: kf(t, [[.3, [9, 0]], [.7, [12, -9]], [REL, [20, 0]], [2, [9, 0]]]), er: 1 };
    if (t > 2.1 && t < 4.4) p.hl = kf(t, [[2.1, [-12, 22]], [2.4, [9, -12]], [4, [9, -12]], [4.4, [-12, 22]]]);
    const m = man(c, tx, gy, 1, p, CREAM, NIGHT);
    if (t < REL) {
      const d = Math.hypot(...L.v), k = aim ? 74 : 54;
      c.setLineDash([2, 9]); line(c, [[L.x0, L.y0], [L.x0 + L.v[0] / d * k, L.y0 + L.v[1] / d * k]], 2.4, SUN, .2); c.setLineDash([]);
      ballAt(c, m.R[0], m.R[1] - 8, 10, 1);
    } else if (shot.path && shot.n === n) {
      const f = (t - REL) * 60, end = shot.path.length - 1, fade = clamp((6 - t) / .8, 0, 1);
      for (let i = 0; i <= Math.min(f, end); i += 7) { c.globalAlpha = .34 * fade; blob(c, shot.path[i][0], shot.path[i][1], 9, null, CREAM, 1.5); }
      c.globalAlpha = 1;
      const q = shot.path[Math.min(Math.floor(f), end)];
      if (f < end || shot.te == null) {
        if (f < end) { arrow(c, q[0], q[1], q[2] * .2, 0, '#5ec9b8'); arrow(c, q[0], q[1], 0, q[3] * .16, SUN); }
        ballAt(c, q[0], q[1], 10, shot.te == null ? clamp((6.2 - t) / .5, 0, 1) : 1);
      }
    }
    if (t > 6.62) ballAt(c, m.R[0], lerp(-12, m.R[1] - 8, ((t - 6.62) / (T - 6.62)) ** 1.6), 10, 1);
  }

  /* ── ประถม: เด็กวิ่งไปรับลูกที่หล่นมาจากการ์ดซิม ── */
  function kid(c, W, H, t, n) {
    const strip = H < 180, s = strip ? .62 : .84, gy = H - (strip ? 18 : 34), hold = gy - 92 * s;
    const gl = strip ? Math.max(W * .4, 190) : 0;
    ground(c, gl, W, gy, INK, !strip);
    const got = shot.n === n && shot.te != null, sc = document.querySelector('.door.s'), me = document.querySelector('.door.k');
    let xb = W * .78;
    if (got && me.offsetTop > sc.offsetTop) { const v = sc.offsetLeft + shot.xe - me.offsetLeft; if (v > gl + 30 && v < W * .93) xb = v; }
    const home = strip ? Math.min(W * .88, xb + 190) : W * .3, vy = got ? shot.vy : 0, g = 620, dy = hold + 10;
    const tc = got ? shot.te + (-vy + Math.sqrt(vy * vy + 2 * g * dy)) / g : 99;
    const x = got ? at(t, [[0, home], [tc - 1.1, home], [tc - .12, xb], [6.4, xb], [T, home]]) : home;
    const run = got && ((t > tc - 1.1 && t < tc - .12) || t > 6.4);
    const p = run ? walk(t * 17, 1) : { hl: [-13, 20], hr: [13, 20] };
    if (!run && !got && t > 4) { p.hr = [20, -20 + Math.sin(t * 9) * 7]; }
    if (!run && !got && t < REL + 3) p.hx = 0;
    if (got && t > tc - .5 && t < 6.35) { p.hl = [-9, -31]; p.hr = [9, -31]; p.er = 1; p.el = -1; }
    if (got && t > tc && t < tc + .16) { p.sq = 8; }
    if (got && t > tc + .3 && t < Math.min(tc + 1.4, 5.85)) { const h = Math.abs(Math.sin((t - tc - .3) * 5.9)); p.up = h * 20 * s; p.fl = [-9 - h * 6, 0]; p.fr = [9 + h * 6, 0]; }
    const m = man(c, x, gy, s, p, INK, SUN, 14);
    if (got && t >= shot.te) {
      const d = t - shot.te;
      if (t < tc) ballAt(c, xb, -10 + vy * d + g * d * d / 2, 10, 1, INK);
      else if (t < 5.9) ballAt(c, x, Math.min(m.L[1], m.R[1]) - 7, 10, 1, INK);
      else { const b = t - 5.9; ballAt(c, x, hold - 900 * b, 10, 1, INK); }
      if (t > tc && t < tc + .5) [-.9, -.3, .3, .9].forEach(a => line(c, [[xb + Math.sin(a) * 19, hold - Math.cos(a) * 19 - 4], [xb + Math.sin(a) * 30, hold - Math.cos(a) * 30 - 4]], 2.6, RED));
    }
  }

  /* ── โจทย์: ไต่บันได พลาดหนึ่งครั้งแล้วลองใหม่จนถึงธง ── */
  function drill(c, W, H, t) {
    const gy = H - 24, x0 = W * .26, sw = (W * .94 - x0) / 4, sh = Math.min(27, H * .085), s = .72, top = i => gy - sh * i, cx = i => i === 0 ? x0 - sw * .5 : x0 + sw * (i - .5);
    ground(c, 0, x0, gy, CREAM, false);
    c.beginPath(); c.moveTo(x0, H + 4);
    for (let i = 1; i <= 4; i++) { c.lineTo(x0 + sw * (i - 1), top(i)); c.lineTo(x0 + sw * i, top(i)); }
    c.lineTo(x0 + sw * 4, H + 4); c.closePath(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fill();
    const pts = [];
    for (let i = 1; i <= 4; i++) { line(c, [[x0 + sw * (i - 1), top(i - 1)], [x0 + sw * (i - 1), top(i)]], 3.4, CREAM); line(c, [[x0 + sw * (i - 1), top(i)], [x0 + sw * i, top(i)]], 3.4, CREAM); }
    line(c, [[x0 + sw * 4, top(4)], [x0 + sw * 4, H + 4]], 3.4, CREAM);
    const hops = [[.6, 0, 1], [1.4, 1, 2], [2.2, 2, 3, 1], [3.9, 2, 3], [4.7, 3, 4]], D = .5;
    let x = cx(0), y = gy, p = { hl: [-10, 22], hr: [10, 22] };
    hops.forEach(([a, i, j, miss]) => {
      if (t < a) return;
      const k = clamp((t - a) / D, 0, 1), arc = Math.sin(k * Math.PI) * 24;
      if (miss) {
        if (k < .62) { x = lerp(cx(i), cx(j) - sw * .5, k / .62); y = lerp(top(i), top(j) + 4, k / .62) - arc * .7; }
        else { const q = ease(clamp((t - a - D * .62) / .3, 0, 1)); x = lerp(cx(j) - sw * .5, cx(i) - 2, q); y = lerp(top(j) + 4, top(i), q * q); if (t < a + 1.3) p = { hl: [-20, -6], hr: [20, -8], sq: 14 * q, lean: -7, fl: [-14, 0], fr: [12, 0] }; else p = { hl: [-10, 22], hr: kf(t, [[a + 1.3, [10, 22]], [a + 1.45, [9, -12]]]), er: 1 }; }
      } else { x = lerp(cx(i), cx(j), ease(k)); y = lerp(top(i), top(j), k) - arc; }
      if (k < .62 || (!miss && k < 1)) p = { hl: [-16, -14], hr: [18, -16], fl: [-13, -5], fr: [13, -2], lean: 3 };
    });
    if (t > 5.2 && t < 6.6) { const h = Math.abs(Math.sin((t - 5.2) * 6)); p = { hl: [-14, -30], hr: [15, -30], up: h * 12, el: -1, er: 1 }; }
    // ธง
    const fx = x0 + sw * 4 - 7, fy = top(4), up = at(t, [[0, 22], [5, 22], [5.5, 62], [6.6, 62], [T, 22]]);
    line(c, [[fx, fy], [fx, fy - 66]], 3, CREAM);
    c.beginPath(); c.moveTo(fx, fy - up); c.quadraticCurveTo(fx - 14, fy - up - 5 + rnd(), fx - 27, fy - up + 8); c.quadraticCurveTo(fx - 14, fy - up + 14 + rnd(), fx, fy - up + 18); c.closePath(); c.fillStyle = SUN; c.fill();
    const mark = (i, ok) => { const a = cx(i) - 1, b = top(i) + 15; if (ok) line(c, [[a - 8, b], [a - 2, b + 6], [a + 9, b - 7]], 3.4, SUN, .4); else { line(c, [[a - 7, b - 6], [a + 7, b + 7]], 3.4, '#ff8a5c', .4); line(c, [[a + 7, b - 6], [a - 7, b + 7]], 3.4, '#ff8a5c', .4); } };
    if (t < 6.8) { if (t > 1.1) mark(1, 1); if (t > 1.9) mark(2, 1); if (t > 2.6 && t < 4.2) mark(3, 0); if (t > 4.4) mark(3, 1); if (t > 5.2) mark(4, 1); }
    man(c, x, y, s, p, CREAM, TEAL);
  }

  /* ── เดินเรื่อง ── */
  let clock = 0, last = 0, acc = 0, on = false;
  const list = [['.c', course, 4.2], ['.s', sim, 2.2], ['.d', drill, 5.3], ['.k', kid, 4]].map(([q, draw, still]) => {
    const el = wrap.querySelector('.door' + q), cv = document.createElement('canvas');
    cv.className = 'door-cv'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv);
    const o = { el, cv, draw, still, c: cv.getContext('2d'), W: 0, H: 0 };
    new ResizeObserver(() => { o.W = el.clientWidth; o.H = el.clientHeight; const d = Math.min(devicePixelRatio || 1, 2); cv.width = o.W * d; cv.height = o.H * d; o.c.setTransform(d, 0, 0, d, 0, 0); paint(); }).observe(el);
    return o;
  });
  function paint() {
    const n = Math.floor(clock / T), t = clock % T, t12 = Math.floor(t * 12) / 12;
    boil = REDUCED ? 0 : Math.floor(clock * 7) % 4;
    list.forEach(o => {
      if (!o.W) return;
      seed = 0; o.c.clearRect(0, 0, o.W, o.H);
      o.draw(o.c, o.W, o.H, REDUCED ? o.still : o.draw === sim || o.draw === kid ? t : t12, REDUCED ? 0 : n);
    });
  }
  function frame(now) {
    if (!on) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now; acc += dt;
    if (acc >= 1 / 30) { clock += acc; acc = 0; paint(); }
    requestAnimationFrame(frame);
  }
  const simEl = list[1].el;
  simEl.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = simEl.getBoundingClientRect(); aim = [e.clientX - r.left, e.clientY - r.top]; } });
  simEl.addEventListener('pointerleave', () => { aim = null; });
  if (REDUCED) return;
  const set = v => { if (v === on) return; on = v; if (on) { last = performance.now(); requestAnimationFrame(frame); } };
  let seen = false;
  new IntersectionObserver(es => { seen = es[0].isIntersecting; set(seen && !document.hidden); }).observe(wrap);
  document.addEventListener('visibilitychange', () => set(seen && !document.hidden));
  window.kpDoors = { seek(s) { clock = s; paint(); } };
})();
