/* ห้องเรียน: เปิดบทเรียนที่เคยโหลดแล้วต่อได้ตอนเน็ตหลุด · ดึงของใหม่จากเน็ตก่อนเสมอ ช้าเกิน 5 วินาทีหรือไม่มีเน็ตจึงใช้ที่เก็บไว้ */
const C='kp-class-v1';
/* เก็บหน้าไว้ตั้งแต่เปิดครั้งแรก ไม่ต้องรอเปิดรอบสอง */
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>c.addAll(['/nav.js','/class/','/class/teacher/','/class/astro-m1/','/class/teacher/astro-m1/','/class/astro-m1/webb.jpg','/class/astro-m1/sun.jpg','/class/astro-m1/universe/lesson/','/class/astro-m1/stars/lesson/']))); });
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kp-class-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!(u.pathname.startsWith('/class/')||u.pathname==='/nav.js')) return;
  const key=u.origin+u.pathname, net=fetch(e.request).then(r=>{ if(r.ok&&!r.redirected){ const c=r.clone(); e.waitUntil(caches.open(C).then(q=>q.put(key,c))); } return r; });
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(key).then(old=>old?Promise.race([net.catch(()=>old.clone()),new Promise(f=>setTimeout(()=>f(old),5000))]):net));
});
