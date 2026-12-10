/* ล็อกอินและซิงค์ความคืบหน้า — ใช้บัญชีเดียวกับเว็บคอร์ส (Firebase โปรเจกต์ kp-course)
   เด็กที่มีบัญชีคอร์สอยู่แล้วจึงไม่ต้องสมัครใหม่ และครูเห็นผลได้โดยไม่ต้องให้เด็กส่งรหัส

   หลักที่ยึดไว้: เว็บต้องเล่นได้เหมือนเดิมทุกอย่างแม้ไม่ล็อกอินหรือเน็ตล่ม
   ล็อกอินเป็นของแถม ไม่ใช่เงื่อนไข — ถ้าโหลด Firebase ไม่ได้ หน้าเกมต้องไม่พัง */
window.KPAUTH = (function(){
"use strict";

/* ค่าเชื่อมต่อชุดเดียวกับ course.kpscience.com — ไม่ใช่ความลับ ความปลอดภัยอยู่ที่ firestore.rules */
const CFG = {
  apiKey: "AIzaSyA1j8oFaZR33GIxaGccBzd1j65GrhnbrcY",
  authDomain: "kp-course.firebaseapp.com",
  projectId: "kp-course",
  storageBucket: "kp-course.firebasestorage.app",
  messagingSenderId: "744510272844",
  appId: "1:744510272844:web:89bdf91d7c97fa59048be9"
};
const SDK = 'https://www.gstatic.com/firebasejs/9.23.0/';
const COL = 'drill_scores';
/* กระดานอันดับแยกคนละที่กับผลเต็ม เพราะเพื่อนร่วมชั้นต้องอ่านได้
   จึงใส่เฉพาะชื่อที่ตั้งเอง ระดับ และแต้ม ไม่มีอีเมล ไม่มีเลือด ไม่มีจำนวนครั้งที่ตก */
const RANKCOL = 'drill_rank';

let fb=null, auth=null, db=null, user=null, ready=false, failed=false;

/* หน้ารวมและหน้าระดับชั้นไม่โหลดไฟล์นี้ แต่ต้องรู้ว่าตอนนี้เป็นบัญชีไหน
   จึงจดบัญชีล่าสุดไว้ในเครื่อง และลบทิ้งทันทีที่ออกจากระบบ */
const UIDKEY = 'kp-drill:uid';
function rememberUid(u){
  try{ u ? localStorage.setItem(UIDKEY, u.uid) : localStorage.removeItem(UIDKEY); }catch(e){}
}
const subs=[];
const notify=()=>subs.forEach(f=>{try{f(user);}catch(e){}});

function load(src){
  return new Promise((ok,bad)=>{
    const s=document.createElement('script');
    s.src=src; s.async=false; s.onload=ok; s.onerror=()=>bad(new Error('โหลดไม่ได้ '+src));
    document.head.appendChild(s);
  });
}

/* โหลด SDK ตอนเปิดหน้า แต่ไม่บล็อกอะไรเลย ถ้าโหลดไม่ได้ก็แค่ไม่มีปุ่มล็อกอิน */
let booting=null;
function boot(){
  if(booting) return booting;
  booting = (async () => {
    try{
      if(!window.firebase) {
        await load(SDK+'firebase-app-compat.js');
        await load(SDK+'firebase-auth-compat.js');
        await load(SDK+'firebase-firestore-compat.js');
      }
      fb = window.firebase;
      const app = fb.apps && fb.apps.length ? fb.app() : fb.initializeApp(CFG);
      auth = fb.auth(app); db = fb.firestore(app);
      await auth.setPersistence(fb.auth.Auth.Persistence.LOCAL).catch(()=>{});
      auth.onAuthStateChanged(u=>{ user=u||null; ready=true; rememberUid(user); notify(); });
      return true;
    }catch(e){
      failed=true; ready=true; notify();
      console.warn('ล็อกอินใช้ไม่ได้ในตอนนี้', e);
      return false;
    }
  })();
  return booting;
}

const nameOf = u => u ? (u.displayName || (u.email||'').split('@')[0] || 'นักเรียน') : '';
const msg = e => {
  const c = (e && e.code) || '';
  if(c.indexOf('wrong-password')>=0 || c.indexOf('invalid-credential')>=0) return 'อีเมลหรือรหัสผ่านไม่ถูก';
  if(c.indexOf('user-not-found')>=0) return 'ยังไม่มีบัญชีนี้ สมัครที่เว็บคอร์สก่อน';
  if(c.indexOf('too-many-requests')>=0) return 'ลองผิดหลายครั้ง รอสักครู่แล้วลองใหม่';
  if(c.indexOf('popup-blocked')>=0) return 'เบราว์เซอร์บล็อกหน้าต่างล็อกอิน อนุญาตป๊อปอัปของเว็บนี้ก่อน';
  if(c.indexOf('popup-closed')>=0) return 'ปิดหน้าต่างล็อกอินไปก่อนจะเสร็จ';
  if(c.indexOf('unauthorized-domain')>=0) return 'โดเมนนี้ยังไม่ได้อนุญาตใน Firebase (ครูต้องเพิ่ม www.kpscience.com ใน Authorized domains)';
  return (e && e.message) || 'ล็อกอินไม่สำเร็จ';
};

async function loginGoogle(){
  await boot(); if(!auth) throw new Error('ระบบล็อกอินยังไม่พร้อม');
  try{ await auth.signInWithPopup(new fb.auth.GoogleAuthProvider()); }
  catch(e){ throw new Error(msg(e)); }
}
async function loginEmail(email, pass){
  await boot(); if(!auth) throw new Error('ระบบล็อกอินยังไม่พร้อม');
  try{ await auth.signInWithEmailAndPassword(String(email).trim(), pass); }
  catch(e){ throw new Error(msg(e)); }
}
async function logout(){ if(auth) await auth.signOut(); }

/* ---------- ความคืบหน้าบนคลาวด์ ----------
   หนึ่งหัวข้อหนึ่งเอกสาร ใช้ uid_topicId เป็นชื่อ เพื่อให้กฎความปลอดภัยตรวจเจ้าของได้ตรง ๆ */
const idOf = (topic, uid) => (uid || 'x') + '_' + topic;
const intMap = (o,max)=>{ const r={}; let n=0;
  for(const k in (o||{})){ if(n++>=max) break; const v=Math.round(Number(o[k])||0); if(v>0) r[k]=v; }
  return r; };

/* คืน {ok, uid, data} — ok=false คือ "อ่านไม่ได้" ซึ่งต่างจาก data=null ที่หมายถึง
   "อ่านสำเร็จ แต่ยังไม่มีเอกสาร" ก่อนหน้านี้คืน null ทั้งสองกรณี ทำให้เครื่องที่เน็ตสะดุด
   เขียนค่าเริ่มต้นทับความคืบหน้าจริงบนคลาวด์ได้ · uid ติดมาด้วยเพื่อให้ผู้เรียกเทียบได้ว่า
   ระหว่างรออ่าน มีการสลับบัญชีไปแล้วหรือยัง */
async function pull(topic){
  await boot();
  if(!db || !user) return {ok:false, off:true, uid:null, data:null};
  const uid = user.uid;
  try{
    const s = await db.collection(COL).doc(idOf(topic, uid)).get();
    return {ok:true, off:false, uid, data: s.exists ? s.data() : null};
  }catch(e){
    console.warn('อ่านความคืบหน้าจากคลาวด์ไม่ได้', e);
    return {ok:false, off:false, uid, data:null};
  }
}

async function push(topic, S, forUid){
  await boot(); if(!db || !user) return false;
  const uid = forUid || user.uid;
  if(user.uid !== uid){ console.warn('ไม่ส่งผลขึ้นคลาวด์ เพราะสลับบัญชีไปแล้ว'); return false; }
  const data = {
    uid,
    email: (user.email||'').toLowerCase(),
    name: nameOf(user).slice(0,200),
    topicId: String(topic).slice(0,60),
    lv: Math.max(0, Math.min(50, Math.round(S.lv||1))),
    m: intMap(S.m, 40),
    tries: intMap(S.tries, 40),
    points: Math.max(0, Math.min(1000000, Math.round(S.score||0))),
    hp: Math.max(0, Math.min(1000, Math.round(S.hp||0))),
    downs: Math.max(0, Math.min(10000, Math.round(S.downs||0))),
    /* รุ่นของความคืบหน้า เพิ่มขึ้นทุกครั้งที่เด็กกดล้าง ทำให้การล้างถาวรข้ามเครื่อง
       เครื่องที่ถือรุ่นเก่ากว่าจะยอมรับของรุ่นใหม่แทนการดันค่าเดิมกลับขึ้นมา */
    gen: Math.max(0, Math.min(100000, Math.round(S.gen||0))),
    updatedAt: fb.firestore.FieldValue.serverTimestamp(),
  };
  /* สถิติรายด่านสำหรับครู: ok/bad = ตอบถูก/ผิด · run = ถูกติดกันสูงสุด (ครูสั่ง 10 ธ.ค. 2569) */
  const stats = {ok: intMap(S.ok, 40), bad: intMap(S.bad, 40), run: intMap(S.run, 40),
    /* qa/qw = ทำ/ผิด รายแบบโจทย์ (tpl.id) ไว้หาแบบโจทย์ที่ผิดบ่อย · หัวข้อหนึ่งมีไม่เกิน ~160 แบบ */
    qa: intMap(S.qa, 200), qw: intMap(S.qw, 200)};
  /* tl = เวลาและสัญญาณรายข้อ ล่าสุด 150 ข้อ (ครูสั่ง 10 ธ.ค. 2569 · รูปแบบดู QTIME ใน drill.js) แยกชั้นจาก stats
     กฎที่ยังไม่รับ tl จะได้ไม่ลากถูก/ผิดหายไปด้วย */
  const tl = (Array.isArray(S.tl) ? S.tl : []).slice(-150).map(v => Math.round(Number(v) || 0)).filter(v => v > 0 && v < 1e8);
  if(tl.length) stats.tl = tl;
  return setDone(db.collection(COL).doc(idOf(topic, uid)), data, S, 'บันทึกขึ้นคลาวด์ไม่ได้', stats);
}

/* doneAt = เวลาที่ทำถูกครบทุกแบบโจทย์ (มิลลิวินาที) ใช้ตัดสินอันดับเมื่อระดับและแต้มเท่ากัน (ครูสั่ง 8 ธ.ค. 2569)
   กฎ Firestore รุ่นก่อนรับเฉพาะช่องเดิม ถ้าเขียนพร้อม doneAt ไม่ผ่าน ให้เขียนซ้ำแบบไม่มี doneAt
   ผลจึงไม่หายแม้กฎยังไม่ได้อัปเดต */
async function setDone(ref, data, S, msg, stats){
  const da = Math.round(Number(S && S.doneAt) || 0);
  const tries = [];
  /* ลองแบบครบก่อน แล้วถอยทีละขั้นถ้ากฎยังไม่รับ (กฎรุ่นก่อนไม่รับ ok/bad/run หรือ doneAt)
     กฎไม่รับ stats ครั้งหนึ่งแล้ว รอบต่อไปในหน้านี้ข้ามไปเลย ไม่ยิงเขียนที่รู้ว่าไม่ผ่านซ้ำ */
  if(stats && stats.tl && !noTl) tries.push(Object.assign({}, data, da > 0 ? {doneAt: da} : {}, stats));
  const noTlStats = stats && Object.assign({}, stats); if(noTlStats) delete noTlStats.tl;
  if(stats && !noStats) tries.push(Object.assign({}, data, da > 0 ? {doneAt: da} : {}, noTlStats));
  if(da > 0) tries.push(Object.assign({}, data, {doneAt: da}));
  tries.push(data);
  for(let i = 0; i < tries.length; i++){
    try{ await ref.set(tries[i]); return true; }
    catch(e){
      const denied = e && e.code === 'permission-denied';
      if(denied && tries[i].tl) noTl = true;
      else if(denied && tries[i].ok && !noStats) noStats = true;
      if(i === tries.length - 1){ console.warn(msg, e); return false; }
    }
  }
  return false;
}
let noStats = false, noTl = false;

/* ---------- กระดานอันดับ ---------- */
async function pushRank(topic, S, forUid){
  await boot(); if(!db || !user) return false;
  const uid = forUid || user.uid;
  if(user.uid !== uid){ console.warn('ไม่ส่งอันดับ เพราะสลับบัญชีไปแล้ว'); return false; }
  const data = {
    uid,
    name: nameOf(user).slice(0,60),
    topicId: String(topic).slice(0,60),
    lv: Math.max(0, Math.min(50, Math.round(S.lv||1))),
    points: Math.max(0, Math.min(1000000, Math.round(S.score||0))),
    updatedAt: fb.firestore.FieldValue.serverTimestamp(),
  };
  return setDone(db.collection(RANKCOL).doc(idOf(topic, uid)), data, S, 'ส่งอันดับไม่ได้');
}

/* รายชื่อทั้งหัวข้อ เรียงระดับก่อน แล้วค่อยแต้ม ตามที่ครูเลือกไว้ */
async function rankList(topic){
  await boot(); if(!db || !user) return null;
  try{
    const s = await db.collection(RANKCOL).where('topicId','==',topic).get();
    const list = s.docs.map(d=>d.data()).filter(d=>d && d.name);
    /* ระดับก่อน แล้วแต้ม ถ้าเท่ากัน คนที่ทำครบทุกข้อก่อนได้อันดับดีกว่า คนที่ยังไม่ครบอยู่ท้าย */
    const fin = d => (d.doneAt > 0 ? d.doneAt : Infinity);
    list.sort((a,b)=> (b.lv||0)-(a.lv||0) || (b.points||0)-(a.points||0)
                      || (fin(a)-fin(b) || 0)
                      || String(a.name).localeCompare(String(b.name),'th'));
    return list;
  }catch(e){ console.warn('อ่านกระดานอันดับไม่ได้', e); return null; }
}

/* ส่งขึ้นคลาวด์แบบหน่วงไว้ ไม่ให้ยิงทุกครั้งที่กดส่งคำตอบ
   แต่ละรายการจดไว้ว่าเป็นของบัญชีไหน และเก็บสำเนาของ S ตอนเข้าคิว
   ถ้าสลับบัญชีระหว่างรอ push() จะไม่เขียน เพราะเจ้าของคิวไม่ใช่คนที่ล็อกอินอยู่แล้ว
   ก่อนกดออกจากระบบจึง await flush() เพื่อให้ผลของคนเดิมขึ้นให้ทันก่อน */
const snap = S => { try{ return JSON.parse(JSON.stringify(S)); }catch(e){ return S; } };
let timer=null;
const queue=new Map();
function pushLater(topic, S, ms){
  if(!user) return;                       /* ไม่ล็อกอิน ไม่มีเอกสารจะส่งขึ้น */
  queue.set(user.uid + '\u0000' + topic, {uid:user.uid, topic, S:snap(S)});
  if(timer) return;
  timer=setTimeout(()=>{ timer=null; sendQueue(); }, ms||6000);
}
function sendQueue(){
  const items=[...queue.values()]; queue.clear();
  return Promise.all(items.map(async p=>{
    await push(p.topic, p.S, p.uid);
    await pushRank(p.topic, p.S, p.uid);
  })).catch(e=>{ console.warn('ส่งคิวไม่สำเร็จ', e); });
}
/* คืน Promise เพื่อให้ปุ่มออกจากระบบรอให้ส่งเสร็จก่อนได้ */
function flush(){ if(timer){ clearTimeout(timer); timer=null; } return sendQueue(); }

/* ---------- สำหรับหน้าครู ---------- */
async function classList(topic){
  await boot(); if(!db || !user) return null;
  try{
    let q = db.collection(COL);
    if(topic) q = q.where('topicId','==',topic);
    const s = await q.get();
    return s.docs.map(d=>d.data());
  }catch(e){ console.warn('ดึงผลนักเรียนไม่ได้', e); return null; }
}

/* บัญชีนี้เป็นครูหรือแอดมินหรือไม่ — ถามจากฐานข้อมูลตรง ๆ ด้วยการลองอ่านผลนักเรียนหนึ่งรายการ
   กฎความปลอดภัยยอมให้เฉพาะครูกับแอดมิน จึงไม่ต้องเก็บรายชื่อครูไว้ในหน้าเว็บ
   บังคับอ่านจากเซิร์ฟเวอร์ ไม่งั้นตอนออฟไลน์จะได้รายการว่างจากแคชแล้วเข้าใจผิดว่ามีสิทธิ์ */
async function canTeach(){
  await boot(); if(!db || !user) return false;
  try{ await db.collection(COL).limit(1).get({source:'server'}); return true; }
  catch(e){ return false; }
}

/* ---------- ชื่อหัวข้อและชื่อด่าน อ่านจากไฟล์ของหัวข้อเอง ----------
   หน้ามอนิเตอร์และหน้าสรุปผลครูเห็นหัวข้อใหม่ได้เองโดยไม่ต้องแก้รายชื่อในหน้า
   topicId 'm-ton.astronomy' อยู่ที่ /drill/m-ton/astronomy/
   ชื่อ = <title> ของหน้าหัวข้อ (ตัด " · KP Science") · ด่าน = รายการที่ window.TOPIC.levels ชี้ใน topic.js
   อ่านเป็นข้อความเท่านั้น ไม่รันโค้ดของหัวข้อ · อ่านไม่ได้ก็ใช้ค่าที่ฝังในหน้าไปก่อน */
const metaSeen = {};
function parseLevels(js){
  const ref = /\blevels:\s*([A-Za-z_$][\w$]*)/.exec(js);
  if(!ref) return null;
  const at = js.indexOf('const ' + ref[1] + ' = [');
  if(at < 0) return null;
  const blk = js.slice(at, js.indexOf('\n];', at)).replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [], re = /\{\s*n:\s*(\d+)\s*,\s*t:\s*(['"])((?:\\.|(?!\2).)*)\2\s*\}/g;
  let m; while((m = re.exec(blk))) out.push({n: +m[1], t: m[3].replace(/\\(.)/g, '$1')});
  return out.length && out.every((x,i)=>x.n === i+1) ? out : null;
}
async function topicMeta(ids, base){
  base = base || '/drill/';
  const meta = window.TOPICMETA = window.TOPICMETA || {};
  /* เกม 'm-ton.astronomy' → /drill/m-ton/astronomy/ · พรีเทส 'exam-moment-m3-pre' → /drill/exam/moment-m3-pre/ (มีแค่ชื่อ ไม่มีด่าน) */
  const dirOf = id => /^[a-z0-9-]+\.[a-z0-9-]+$/.test(id) ? id.replace('.', '/')
                    : /^exam-[a-z0-9-]+$/.test(id) ? 'exam/' + id.slice(5) : null;
  const todo = [...new Set(ids || [])].filter(id => dirOf(id) && !metaSeen[id]);
  await Promise.all(todo.map(async id => {
    metaSeen[id] = true;
    const dir = base + dirOf(id) + '/', exam = id.indexOf('exam-') === 0;
    try{
      const [html, js] = await Promise.all([
        fetch(dir + 'index.html').then(r => r.ok ? r.text() : ''),
        exam ? '' : fetch(dir + 'topic.js').then(r => r.ok ? r.text() : ''),
      ]);
      const t = /<title>([^<]*)<\/title>/.exec(html);
      const name = t ? t[1].replace(/\s*·\s*KP Science\s*$/, '').trim() : '';
      const levels = parseLevels(js);
      if(!name && !levels) return;
      const cur = meta[id] || (meta[id] = {name: id, levels: []});
      if(name) cur.name = name;
      if(levels) cur.levels = levels;
    }catch(e){ console.warn('อ่านข้อมูลหัวข้อไม่ได้', id, e); }
  }));
  return meta;
}

function onChange(cb){ subs.push(cb); if(ready) cb(user); boot(); return ()=>{const i=subs.indexOf(cb); if(i>=0) subs.splice(i,1);}; }

/* ---------- ปุ่มล็อกอินและกล่องกรอก ----------
   วางไว้มุมหัวเรื่อง เล็ก ๆ ไม่แย่งที่โจทย์ ตอนยังไม่ล็อกอินเป็นแค่ปุ่มเดียว */
function esc(x){ return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }

function mount(box){
  if(!box) return;
  let open=false, busy=false, err='';

  function draw(){
    if(failed){ box.innerHTML='<span class="acct-off" title="เชื่อมต่อระบบล็อกอินไม่ได้ ตอนนี้ความคืบหน้าเก็บในเครื่องอย่างเดียว">ออฟไลน์</span>'; return; }
    if(user){
      box.innerHTML='<div class="acct-in"><span class="acct-nm" title="'+esc(user.email||'')+'">'+esc(nameOf(user))+'</span>'+
        '<button type="button" class="acct-out">ออกจากระบบ</button></div>';
      const out=box.querySelector('.acct-out');
      out.onclick=async()=>{
        out.disabled=true; out.textContent='กำลังบันทึก…';
        try{ await flush(); }catch(e){}     /* ผลที่ยังค้างในคิวต้องขึ้นก่อนเปลี่ยนบัญชี */
        await logout();
      };
      return;
    }
    box.innerHTML='<button type="button" class="acct-btn">เข้าสู่ระบบ</button>'+
      (open ? '<div class="acct-pop">'+
        '<div class="acct-h">ใช้บัญชีเดียวกับเว็บคอร์ส</div>'+
        '<button type="button" class="acct-g">เข้าด้วยบัญชี Google</button>'+
        '<div class="acct-or">หรือใช้อีเมล</div>'+
        '<input type="email" class="acct-e" placeholder="อีเมล" autocomplete="username">'+
        '<input type="password" class="acct-p" placeholder="รหัสผ่าน" autocomplete="current-password">'+
        '<button type="button" class="acct-go">เข้าสู่ระบบ</button>'+
        (err?'<div class="acct-err">'+esc(err)+'</div>':'')+
        '<div class="acct-note">ล็อกอินแล้วความคืบหน้าจะตามไปทุกเครื่อง และครูเห็นผลได้เลยโดยไม่ต้องส่งรหัส · ยังไม่มีบัญชี สมัครที่เว็บคอร์ส</div>'+
      '</div>' : '');
    box.querySelector('.acct-btn').onclick=()=>{ open=!open; err=''; draw(); };
    if(!open) return;
    const stop=b=>{ busy=b; const g=box.querySelector('.acct-g'), go=box.querySelector('.acct-go');
      if(g) g.disabled=b; if(go) go.disabled=b; };
    const run=async fn=>{ if(busy) return; stop(true); err='';
      try{ await fn(); open=false; }catch(e){ err=e.message||String(e); }
      stop(false); draw(); };
    box.querySelector('.acct-g').onclick=()=>run(()=>loginGoogle());
    box.querySelector('.acct-go').onclick=()=>run(()=>loginEmail(
      box.querySelector('.acct-e').value, box.querySelector('.acct-p').value));
    box.querySelector('.acct-p').onkeydown=e=>{ if(e.key==='Enter') box.querySelector('.acct-go').click(); };
  }

  onChange(()=>{ open=false; err=''; draw(); });
  draw();
}

return {
  boot, onChange, mount, loginGoogle, loginEmail, logout,
  pull, push, pushLater, flush, classList, canTeach, topicMeta, pushRank, rankList,
  user: ()=>user, name: ()=>nameOf(user), ready: ()=>ready, failed: ()=>failed,
  uid: ()=>user?user.uid:null,
};
})();
