/* ใบรายงานผลของนักเรียนเอง — หน้า /drill/my/#<รหัสเรื่อง>  (ครูสั่ง 11 ธ.ค. 2569)

   เห็นได้แค่ของบัญชีที่ล็อกอินอยู่ ข้อมูลอ่านจากเอกสารของตัวเองใบเดียว (KPAUTH.pull)
   ซึ่งกฎ Firestore ยอมให้เจ้าของกับครูอ่านอยู่แล้ว ไม่ได้แตะเอกสารของเพื่อนเลย

   แสดงเฉพาะส่วนที่ 1-3 ของใบเดียวกับที่ครูใช้
     1 เส้นทางการฝึก · 2 ข้อสังเกตและสิ่งที่ควรทำต่อ · 3 ตอบถูก-ผิดรายด่าน (+ แบบโจทย์ที่ผิดบ่อย)
   ส่วนที่ 4 เวลาที่ใช้รายข้อ และ 5 สิ่งที่ควรดู เป็นของแอดมินเท่านั้น หน้านี้ไม่ส่ง tl ให้ sheet.js
   จึงไม่มีทางวาดสองส่วนนั้นออกมาได้ แม้แก้ฝั่งเบราว์เซอร์

   เทียบกลุ่ม: ใช้กระดานอันดับ (drill_rank) ที่มีแค่ชื่อ ด่าน แต้ม — ชุดเดียวกับปุ่มเช็คอันดับในเกม
   ไม่เทียบความชำนาญหรือจำนวนข้อรายด่าน เพราะต้องอ่านผลเต็มของเพื่อนซึ่งอ่านไม่ได้และไม่ควรอ่าน */
(function(){
"use strict";
const $ = id => document.getElementById(id);
const E = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const GAME = /^[a-z0-9-]+\.[a-z0-9-]+$/;          /* เกมเท่านั้น เช่น m-ton.astronomy */
const topic = decodeURIComponent(location.hash.slice(1)).split('/')[0];

function say(html){ $('out').innerHTML = '<div class="empty">' + html + '</div>'; $('print').hidden = true; }

if (!GAME.test(topic)){
  say(topic.indexOf('exam-') === 0
    ? 'ใบรายงานของแบบทดสอบก่อนสอบอยู่ที่หน้า <b>รายงานและเฉลยของฉัน</b> ของชุดนั้นเอง'
    : 'เปิดหน้านี้จากปุ่ม <b>ใบรายงานผลของฉัน</b> ที่ท้ายหน้าเกมฝึกทำโจทย์');
  return;
}
const dir = '../' + topic.replace('.', '/') + '/';

/* ข้อความโจทย์ของแต่ละแบบ อ่านจาก topic.js เป็นข้อความเท่านั้น ไม่รันโค้ด (วิธีเดียวกับหน้าแอดมิน) */
function tplsOf(){
  return fetch(dir + 'topic.js').then(r => r.ok ? r.text() : '').then(js => {
    const out = {};
    js.split(/\{id:\s*'/).slice(1).forEach(ch => {
      const k = ch.slice(0, ch.indexOf("'"));
      const q = ch.match(/\bq:\s*'((?:\\.|[^'\\])*)'/);
      if (!k || !q) return;
      const lv = ch.match(/\blv:\s*(\d+)/);
      out[k] = {lv: lv ? +lv[1] : 0, q: q[1].replace(/\\(.)/g, '$1').replace(/<[^>]+>/g, '')
        .replace(/\{[^}]*\}/g, '…').replace(/\s+/g, ' ').trim()};
    });
    return Object.keys(out).length ? out : null;
  }).catch(() => null);
}

/* อันดับแต้มของเรา และด่านกลาง ๆ ของเพื่อน จากกระดานอันดับ */
function peerOf(list, uid){
  if (!list || list.length < 2) return null;
  const s = list.slice().sort((a, b) => (+b.points || 0) - (+a.points || 0));
  const at = s.findIndex(r => r.uid === uid);
  const lvs = s.map(r => Math.max(1, Math.round(+r.lv || 1))).sort((a, b) => a - b);
  const k = lvs.length >> 1;
  return {n:s.length, at: at >= 0 ? at + 1 : null,
    lvMed: lvs.length % 2 ? lvs[k] : Math.round((lvs[k - 1] + lvs[k]) / 2)};
}

let drawn = false, turn = 0;
async function show(u){
  if (drawn){ location.reload(); return; }        /* sheet.js วาดครั้งเดียว เปลี่ยนบัญชีแล้วโหลดใหม่ */
  const my = ++turn;
  if (!u){ say('กดปุ่ม <b>เข้าสู่ระบบ</b> ที่มุมขวาบน ด้วยบัญชีเดียวกับที่ใช้เล่นเกม'); return; }
  say('กำลังโหลดผลการฝึกของคุณ');

  const [got, meta, tpls, rank] = await Promise.all([
    KPAUTH.pull(topic),
    KPAUTH.topicMeta([topic], '../').catch(() => null),
    tplsOf(),
    KPAUTH.rankList(topic).catch(() => null),
  ]);
  if (my !== turn) return;
  if (!got.ok){ say('อ่านผลของคุณไม่ได้ ตรวจอินเทอร์เน็ตแล้วโหลดหน้านี้ใหม่'); return; }
  const d = got.data;
  if (!d || !d.lv){ say('ยังไม่พบผลการฝึกของบัญชีนี้ในเรื่องนี้ <a href="' + E(dir) + '">ไปเล่นเกม</a>'); return; }

  const M = (meta && meta[topic]) || {};
  const ts = d.updatedAt && d.updatedAt.toDate ? d.updatedAt.toDate().getTime() : Date.now();
  /* ส่งขึ้นไปเฉพาะช่องที่ส่วนที่ 1-3 ใช้ · ไม่มี tl (เวลารายข้อ) และไม่มีอีเมล */
  const row = {uid:got.uid, name:(d.name || KPAUTH.name() || 'นักเรียน'), email:'',
    lv:d.lv || 1, m:d.m || {}, tries:d.tries || {}, points:d.points || 0, downs:d.downs || 0,
    gen:d.gen || 0, ts:ts, ok:d.ok || {}, bad:d.bad || {}, run:d.run || {},
    qa:d.qa || {}, qw:d.qw || {}, tl:[]};

  window.KP_SHEET_PACK = {kind:'game', scope:'student', title:(M.name || topic),
    levels:(M.levels && M.levels.length ? M.levels : null), rows:[row], tpls:tpls,
    peer:peerOf(rank, got.uid)};

  $('out').innerHTML = '';
  $('print').hidden = false;
  const s = document.createElement('script');
  s.src = '../assets/sheet.js?v=sheet12';
  s.onerror = () => say('โหลดแบบฟอร์มใบรายงานไม่ได้ ลองโหลดหน้านี้ใหม่');
  document.body.appendChild(s);
  drawn = true;
}

$('print').onclick = () => window.print();
KPAUTH.mount($('acct'));
KPAUTH.onChange(show);
})();
