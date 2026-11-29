/* การ์ดเล็กของคอร์ส: เติมราคาสดจากเว็บคอร์ส และซ่อนคอร์สที่ไม่ได้เผยแพร่แล้ว
   ต่อเน็ตไม่ได้ = การ์ดยังลิงก์ไปได้ แค่ไม่มีราคา */
(function () {
  var els = document.querySelectorAll('[data-course]');
  if (!els.length || !window.fetch) return;
  /* ค่าเดียวกับใน auth.js — ไม่ใช่ความลับ */
  fetch('https://firestore.googleapis.com/v1/projects/kp-course/databases/(default)/documents:runQuery?key=AIzaSyA1j8oFaZR33GIxaGccBzd1j65GrhnbrcY', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: {
      select: { fields: [{ fieldPath: 'title' }, { fieldPath: 'price' }] },
      from: [{ collectionId: 'courses' }],
      where: { fieldFilter: { field: { fieldPath: 'published' }, op: 'EQUAL', value: { booleanValue: true } } } } })
  }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (rows) {
    var open = {};
    rows.forEach(function (r) {
      if (r.document) open[r.document.name.split('/').pop()] = r.document.fields || {};
    });
    els.forEach(function (a) {
      var f = open[a.dataset.course];
      if (!f) { a.remove(); return; }
      var v = f.price || {}, p = Number(v.integerValue || v.doubleValue || 0);
      a.querySelector('em').textContent = p > 0 ? p.toLocaleString('th-TH') + ' บาท' : 'ฟรี';
      if (f.title && f.title.stringValue) a.querySelector('b').textContent = f.title.stringValue;
    });
  }).catch(function () {});
})();
