window.KPREP=(function(){
"use strict";
const D={"topic": "exam-ray-optics-pre", "title": "แบบทดสอบก่อนสอบกลางภาค เรื่อง แสงเชิงรังสี", "grade": "ฟิสิกส์ ม.5", "items": [{"s": "R", "k": "C", "t": "การสะท้อนสองครั้ง"}, {"s": "R", "k": "A", "t": "กระจกที่เห็นเต็มตัว"}, {"s": "R", "k": "A", "t": "ขนาดกระจกกับภาพของวัตถุไกล"}, {"s": "R", "k": "C", "t": "ภาพจากกระจกขนานสองบาน"}, {"s": "R", "k": "U", "t": "อัตราเร็วของภาพ"}, {"s": "R", "k": "C", "t": "การหมุนกระจกกับจุดแสงบนฉาก"}, {"s": "M", "k": "C", "t": "ระยะระหว่างวัตถุกับภาพ"}, {"s": "M", "k": "C", "t": "หารัศมีความโค้งของกระจกนูน"}, {"s": "M", "k": "C", "t": "สองตำแหน่งที่ให้ภาพขนาดเท่ากัน"}, {"s": "M", "k": "A", "t": "กราฟ 1/s′ กับ 1/s"}, {"s": "M", "k": "C", "t": "ภาพเลื่อนเมื่อวัตถุเลื่อน"}, {"s": "M", "k": "A", "t": "กระจกนูนกับกระจกเงาราบ"}, {"s": "F", "k": "C", "t": "แสงผ่านตัวกลางหลายชั้น"}, {"s": "F", "k": "C", "t": "เวลาที่แสงผ่านตัวกลาง"}, {"s": "F", "k": "C", "t": "มุมวิกฤตระหว่างตัวกลางสองชนิด"}, {"s": "F", "k": "U", "t": "ปริซึมสะท้อนกลับหมด"}, {"s": "F", "k": "C", "t": "ความลึกปรากฏผ่านของเหลวสองชั้น"}, {"s": "F", "k": "A", "t": "แผ่นทึบบังแสงจากใต้น้ำ"}, {"s": "L", "k": "A", "t": "เลื่อนเลนส์หาภาพชัดสองตำแหน่ง"}, {"s": "L", "k": "C", "t": "ขนาดภาพจากเลนส์เว้า"}, {"s": "L", "k": "C", "t": "ระบบเลนส์สองชิ้น"}, {"s": "L", "k": "C", "t": "ระยะน้อยที่สุดระหว่างวัตถุกับฉาก"}, {"s": "L", "k": "A", "t": "แว่นขยาย"}, {"s": "L", "k": "A", "t": "เลนส์นูนกับกระจกเงาราบ"}, {"s": "C", "k": "U", "t": "แผ่นกรองแสงสองแผ่น"}, {"s": "C", "k": "U", "t": "สีของวัตถุใต้แสงสี"}, {"s": "C", "k": "C", "t": "การกระจายของแสงในแก้ว"}, {"s": "C", "k": "U", "t": "รุ้งปฐมภูมิ"}, {"s": "C", "k": "U", "t": "การกระเจิงของแสง"}, {"s": "C", "k": "C", "t": "อัตราเร็วของแสงสีในแก้ว"}], "strands": {"R": ["การสะท้อนและกระจกเงาราบ", "กระจกเงาราบ", "#2e9e5b"], "M": ["กระจกโค้ง", "กระจกโค้ง", "#e8892b"], "F": ["การหักเห มุมวิกฤต และความลึกปรากฏ", "การหักเห", "#2f7fd6"], "L": ["เลนส์บาง", "เลนส์บาง", "#7a55c7"], "C": ["แสงสีและปรากฏการณ์ธรรมชาติ", "แสงสี", "#d6477f"]}, "skills": {"U": ["ความเข้าใจมโนทัศน์", "ความเข้าใจ", "#d9a514"], "C": ["การคำนวณแก้โจทย์", "การคำนวณ", "#1fa48a"], "A": ["การวิเคราะห์สถานการณ์", "การวิเคราะห์", "#3a86e0"]}, "levels": [[0, "เติมพื้นฐาน", "เริ่มจากนิยาม กฎ และลักษณะของภาพ", "ทบทวนกฎการสะท้อน กฎการหักเห และลักษณะของภาพจากกระจกและเลนส์ทีละหัวข้อ วาดแผนภาพรังสีด้วยตนเอง แล้วทำข้อที่ผิดในรายงานนี้ซ้ำโดยดูเฉลยประกอบ"], [30, "เสริมความเข้าใจ", "อธิบายเหตุผลของคำตอบให้ได้", "เลือกหัวข้อที่ได้คะแนนน้อยที่สุดก่อน ฝึกบอกเหตุผลว่าทำไมภาพจึงเป็นภาพจริงหรือภาพเสมือน ใหญ่ขึ้นหรือเล็กลง เปิดโปรแกรมเสมือนจริงตรวจคำทายของตนเอง"], [50, "ฝึกคำนวณให้แม่น", "เขียนค่าพร้อมเครื่องหมายทุกครั้ง", "มีพื้นฐานแล้ว ให้ฝึกโจทย์คำนวณเป็นขั้น เขียนค่า s s′ f พร้อมเครื่องหมาย เลือกสมการ แทนค่า แล้วอ่านเครื่องหมายของคำตอบ จับเวลาข้อละไม่เกิน 2 นาที"], [70, "พร้อมสอบ", "เก็บข้อที่ยังพลาดและฝึกโจทย์สถานการณ์", "ทบทวนเฉพาะข้อที่ผิด แล้วฝึกโจทย์ประยุกต์ที่ต้องแปลงสถานการณ์เป็นปริมาณทางแสงก่อนคำนวณ ตรวจคำตอบด้วยแผนภาพรังสี"], [85, "ท้าทายต่อยอด", "ลองโจทย์หลายขั้นและโจทย์แนวสอบเข้า", "ทำได้ดีมาก ลองโจทย์ระบบสองอุปกรณ์ โจทย์กราฟ 1/s′ กับ 1/s และโจทย์แนวสอบเข้ามหาวิทยาลัย และช่วยอธิบายให้เพื่อนฟังเพื่อทวนความเข้าใจ"]], "tips": {"U": "ฝึกอธิบายเหตุผลด้วยแผนภาพรังสี ทายผลก่อน แล้วตรวจด้วยโปรแกรมเสมือนจริง", "C": "เขียนค่าพร้อมเครื่องหมาย เลือกสมการ แทนค่า แล้วอ่านเครื่องหมายของคำตอบทุกข้อ", "A": "ฝึกโจทย์สถานการณ์ วาดรูป ระบุว่าเป็นกระจกหรือเลนส์ชนิดใด แล้วจึงคำนวณ"}}, IT=D.items, N=IT.length, SK=Object.keys(D.strands), KK=Object.keys(D.skills);
const $=id=>document.getElementById(id);
const E=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const pct=(a,b)=> b ? 100*a/b : 0;
const f0=v=>v.toFixed(0), f1=v=>v.toFixed(1), f2=v=>v.toFixed(2);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;

function compute(rows, key){
  rows.forEach(r=>{
    r.ok=r.a.map((v,i)=> v===key[i] ? 1 : 0);
    r.score=r.ok.reduce((s,v)=>s+v,0);
    r.bs={}; SK.forEach(k=>{ r.bs[k]=r.ok.reduce((s,v,i)=>s+(IT[i].s===k?v:0),0); });
    r.bk={}; KK.forEach(k=>{ r.bk[k]=r.ok.reduce((s,v,i)=>s+(IT[i].k===k?v:0),0); });
  });
  const sc=rows.map(r=>r.score), m=mean(sc);
  const cnt={}; sc.forEach(v=>{ cnt[v]=(cnt[v]||0)+1; });
  const top=Math.max(...Object.values(cnt));
  const st={n:rows.length, mean:m, sd:Math.sqrt(mean(sc.map(v=>(v-m)*(v-m)))), lo:Math.min(...sc), hi:Math.max(...sc),
    mode:Math.min(...Object.keys(cnt).filter(k=>cnt[k]===top).map(Number)),
    item:IT.map((_,i)=>100*rows.reduce((s,r)=>s+r.ok[i],0)/rows.length), strand:{}, skill:{}, full:{}};
  SK.forEach(k=>{ st.strand[k]=mean(rows.map(r=>r.bs[k])); });
  KK.forEach(k=>{ st.skill[k]=mean(rows.map(r=>r.bk[k])); st.full[k]=IT.filter(t=>t.k===k).length; });
  rows.forEach(r=>{
    r.rankAll=1+rows.filter(x=>x.score>r.score).length;
    const same=rows.filter(x=>x.room===r.room);
    r.rankRoom=1+same.filter(x=>x.score>r.score).length; r.nRoom=same.length;
    r.pct=Math.round(100*rows.filter(x=>x.score<=r.score).length/rows.length);
    const p=100*r.score/N; r.level=1; D.levels.forEach((L,i)=>{ if(p>=L[0]) r.level=i+1; });
  });
  return st;
}

function badge(v,m){
  if(v>m+1e-9) return '<span class="bd up">▲ สูงกว่าค่าเฉลี่ย</span>';
  if(v<m-1e-9) return '<span class="bd dn">▼ ต่ำกว่าค่าเฉลี่ย</span>';
  return '<span class="bd eq">เท่ากับค่าเฉลี่ย</span>';
}
function barRows(defs, mine, avg, full){
  let o='<div class="axis"><span></span><div><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div><span></span></div>';
  Object.keys(defs).forEach(k=>{
    const col=defs[k][2], p=pct(mine[k],full[k]), pm=pct(avg[k],full[k]);
    o+='<div class="br"><div><span class="chip" style="background:'+col+'">'+k+'</span>'+E(defs[k][0])+'</div>'+
      '<div><div class="tr"><i style="width:'+f1(p)+'%;background:'+col+'"></i><u style="left:'+f1(Math.min(p,90))+'%;color:'+col+'">'+f0(p)+'%</u></div>'+
      '<div class="tr"><i style="width:'+f1(pm)+'%;background:#b8c0c5"></i><u style="left:'+f1(Math.min(pm,90))+'%;color:#6b7b73">'+f0(pm)+'%</u></div></div>'+
      '<div class="rt">ได้ <b>'+mine[k]+'</b> / '+full[k]+'<br>เฉลี่ย '+f1(avg[k])+'</div></div>';
  });
  return o;
}
const roomLab=r=> r.room==='ไม่ระบุ' ? 'ไม่ระบุห้อง' : 'ห้อง '+r.room;
function headSmall(r,title,num,note){
  return '<div class="top"></div><div class="srow" style="margin-top:1mm"><div><b style="color:#14532d;font-size:17pt">KP Science</b>'+
    ' &nbsp;|&nbsp; <b>แสงเชิงรังสี · '+E(D.grade)+'</b></div><div class="pill" style="margin:0"><span>'+E(r.name)+' · '+E(roomLab(r))+(r.no?' เลขที่ '+r.no:'')+'</span></div></div>'+
    '<h3><em>'+num+'</em>'+E(title)+(note?'<small>'+E(note)+'</small>':'')+'</h3>';
}
const foot=pg=>'<div class="foot"><span>'+E(D.title)+' · ปีการศึกษา 2569 · KP Science</span><span>หน้า '+pg+' / 4</span></div>';

function one(r, st, date, key){
  const x=v=>100*v/N, s=r.score; let o='';
  // หน้า 1
  o+='<div class="page"><div class="top"></div>';
  o+='<div class="hd"><div class="brand"><b>KP Science</b><i>ฟิสิกส์ ครูโกเมน</i><div class="ring">แสง<br>เชิงรังสี</div>'+
    '<div class="yr">ปีการศึกษา 2569</div></div><div class="ttl"><h1>รายงานผลการประเมินรายบุคคล</h1>'+
    '<h2>'+E(D.title)+' · '+E(D.grade)+'</h2><div class="pill"><b>ชื่อ - นามสกุล</b><span>'+E(r.name)+'</span></div>'+
    '<div class="pills"><div class="pill"><b>ห้อง</b><span>'+(r.room==='ไม่ระบุ'?'ไม่ระบุ':'ม.'+E(r.room))+'</span></div><div class="pill"><b>เลขที่</b><span>'+(r.no||'ไม่ระบุ')+'</span></div></div>'+
    '<div class="pill"><b>วันที่สอบ</b><span>'+E(date)+'</span></div></div></div>';
  const lo=Math.max(0,st.mean-st.sd), hi=Math.min(N,st.mean+st.sd);
  let ticks=''; for(let t=0;t<=N;t+=5) ticks+='<span class="tick" style="left:'+f1(x(t))+'%">'+t+'</span>';
  o+='<div class="card"><div class="srow"><div>คะแนนที่ได้<br><span class="big">'+s+'</span> / '+N+' คะแนน</div>'+
    '<div style="display:flex"><div class="box"><b>'+f0(pct(s,N))+'%</b><span>ร้อยละของคะแนน</span></div>'+
    '<div class="box"><b>'+s+'/'+N+'</b><span>ข้อที่ตอบถูก</span></div></div></div>'+
    '<div class="scale"><div class="ln"></div><div class="band" style="left:'+f1(x(lo))+'%;width:'+f1(x(hi-lo))+'%"></div>'+ticks+
    '<span class="dot" style="left:'+f1(x(st.lo))+'%"></span><span class="dot" style="left:'+f1(x(st.hi))+'%"></span>'+
    '<span class="dia" style="left:'+f1(x(st.mode))+'%"></span><div class="mean" style="left:'+f1(x(st.mean))+'%"></div>'+
    '<span class="lab" style="left:'+f1(Math.min(Math.max(x(st.mean),8),92))+'%;top:16mm;color:#44524b">เฉลี่ย '+f2(st.mean)+'</span>'+
    '<span class="me" style="left:'+f1(x(s))+'%"></span>'+
    '<span class="lab" style="left:'+f1(Math.min(Math.max(x(s),10),90))+'%;top:0;font-weight:bold;color:#14532d">คะแนนของฉัน '+s+'</span></div>'+
    '<div class="leg"><span>● คะแนนของฉัน</span><span>┊ ค่าเฉลี่ยระดับชั้น</span><span style="color:#7a55c7">◆ ฐานนิยม '+st.mode+'</span>'+
    '<span>● ต่ำสุด '+st.lo+' / สูงสุด '+st.hi+'</span><span style="color:#2e9e5b">▬ เฉลี่ย ± S.D. ('+f0(lo)+'–'+f0(hi)+' คะแนน)</span></div>';
  o+='<div class="pc"><div class="box" style="margin:0"><b>'+r.pct+'</b><span>เปอร์เซ็นไทล์</span></div><div style="font-size:13.5pt">'+
    '<b>เปอร์เซ็นไทล์ที่ '+r.pct+'</b> หมายความว่าคะแนนของนักเรียนสูงกว่าหรือเท่ากับผู้เข้าสอบประมาณ '+r.pct+'%<br>'+
    'และมีผู้เข้าสอบที่ได้คะแนนสูงกว่านักเรียนประมาณ '+(100-r.pct)+'% (ผู้เข้าสอบทั้งระดับชั้น '+st.n+' คน)</div></div></div>';
  o+='<h3><em>1</em>อันดับของฉัน</h3><div class="g2"><div class="rk"><b>'+E(roomLab(r)).replace('ห้อง ','ห้อง ม.')+'</b><span>'+(r.nRoom?'อันดับที่<strong>'+r.rankRoom+'</strong>จาก '+r.nRoom+' คน':'ไม่มีข้อมูลห้อง')+'</span></div>'+
    '<div class="rk"><b>ระดับชั้น</b><span>อันดับที่<strong>'+r.rankAll+'</strong>จาก '+st.n+' คน</span></div></div>';
  const full6={}; SK.forEach(k=>{ full6[k]=IT.filter(t=>t.s===k).length; });
  o+='<h3><em>2</em>ผลวิเคราะห์ตามหัวข้อ<small>เปรียบเทียบร้อยละของคะแนนกับค่าเฉลี่ยระดับชั้น</small></h3>'+
    '<div class="bars">'+barRows(D.strands, r.bs, st.strand, full6)+'</div>'+foot(1)+'</div>';
  // หน้า 2
  o+='<div class="page">'+headSmall(r,'การตีความตามหัวข้อ',2);
  SK.forEach(k=>{
    const col=D.strands[k][2], F=full6[k];
    const wrong=IT.map((t,i)=>({t,i})).filter(z=>z.t.s===k && !r.ok[z.i]);
    const txt = wrong.length ? 'ควรทบทวนเรื่อง '+wrong.map(z=>E(z.t.t)+' (ข้อ '+(z.i+1)+')').join(' · ')
      : 'ตอบถูกครบทุกข้อของหัวข้อนี้ รักษาความแม่นยำไว้และลองโจทย์ที่ซับซ้อนขึ้น';
    o+='<div class="ic"><div class="h" style="color:'+col+'"><span class="chip" style="background:'+col+'">'+k+'</span>'+E(D.strands[k][0])+'</div>'+
      '<div class="s" style="background:'+col+'22"><span>คะแนนที่ได้ <b>'+r.bs[k]+'</b>/'+F+' ('+f0(pct(r.bs[k],F))+'%) &nbsp;|&nbsp; เฉลี่ย '+f1(st.strand[k])+' ('+f0(pct(st.strand[k],F))+'%)</span>'+badge(r.bs[k],st.strand[k])+'</div>'+
      '<p>'+txt+'</p></div>';
  });
  const todo=SK.slice().sort((a,b)=>r.bs[a]-r.bs[b]).filter(k=>r.bs[k]<full6[k]).slice(0,3);
  if(todo.length) o+='<div class="plan"><b>ลำดับการทบทวนก่อนสอบกลางภาคของฉัน</b><ol>'+todo.map(k=>'<li>'+E(D.strands[k][0])+' (ได้ '+r.bs[k]+'/'+full6[k]+')</li>').join('')+'</ol></div>';
  o+=foot(2)+'</div>';
  // หน้า 3
  o+='<div class="page">'+headSmall(r,'ผลวิเคราะห์ตามทักษะ',3,'เปรียบเทียบกับค่าเฉลี่ยระดับชั้น');
  o+='<div class="bars">'+barRows(D.skills, r.bk, st.skill, st.full)+'</div><div class="g2">';
  KK.forEach(k=>{
    const col=D.skills[k][2], F=st.full[k];
    o+='<div class="ic" style="margin:0"><div class="h" style="color:'+col+'">'+E(D.skills[k][0])+'</div>'+
      '<div class="s" style="background:'+col+'22"><span>ได้ <b>'+r.bk[k]+'</b>/'+F+' ('+f0(pct(r.bk[k],F))+'%) | เฉลี่ย '+f1(st.skill[k])+'</span>'+badge(r.bk[k],st.skill[k])+'</div><p>'+E(D.tips[k])+'</p></div>';
  });
  o+='</div><h3><em>4</em>ระดับความสามารถและแนวทางพัฒนา</h3><div class="steps">';
  D.levels.forEach((L,i)=>{ const n=i+1;
    o+='<div class="'+(n===r.level?'on':(n<r.level?'dn':''))+'" style="height:'+(50+10*n)+'%"><b>'+n+'</b>'+E(L[1])+'</div>'; });
  o+='</div>';
  const greens=['#9bd8b3','#63c08a','#35a568','#1d7f4c','#14532d'];
  D.levels.forEach((L,i)=>{ const n=i+1, hiP = n<D.levels.length ? D.levels[n][0]-1 : 100;
    o+='<div class="lv'+(n===r.level?' me':'')+'"><div class="a" style="background:'+greens[i]+'"><small>ระดับ '+n+' · '+L[0]+'–'+hiP+'%</small>'+E(L[1])+'</div>'+
      '<div class="b"><b>'+E(L[2])+'</b>'+E(L[3])+'</div></div>'; });
  o+=foot(3)+'</div>';
  // หน้า 4
  o+='<div class="page">'+headSmall(r,'การวิเคราะห์รายข้อ',5);
  o+='<table class="it"><tr><th>ข้อ</th><th>หัวข้อ</th><th>ทักษะ</th><th>เนื้อหาที่ประเมิน</th><th>เฉลย</th><th>คำตอบของฉัน</th><th>ถูก/ผิด</th><th>% ผู้ตอบถูกทั้งระดับชั้น</th></tr>';
  let cur=null;
  IT.forEach((t,i)=>{
    if(t.s!==cur){ cur=t.s; const ns=IT.map((q,j)=>q.s===cur?j+1:0).filter(Boolean);
      o+='<tr class="sec"><td colspan="8">'+E(D.strands[cur][0])+' · ข้อ '+ns[0]+'–'+ns[ns.length-1]+' · ได้ '+r.bs[cur]+'/'+ns.length+' คะแนน</td></tr>'; }
    const ok=r.ok[i];
    o+='<tr><td>'+(i+1)+'</td><td><span class="chip" style="background:'+D.strands[t.s][2]+';margin:0">'+t.s+'</span></td>'+
      '<td><span class="chip" style="background:'+D.skills[t.k][2]+';margin:0">'+t.k+'</span></td><td class="l">'+E(t.t)+'</td><td>'+key[i]+'</td><td>'+(r.a[i]||'–')+'</td>'+
      '<td><span class="okc" style="background:'+(ok?'#2e9e5b':'#d9534f')+'">'+(ok?'✓':'✕')+'</span></td><td><span class="mini"><i style="width:'+f0(st.item[i])+'%"></i></span>'+f0(st.item[i])+'%</td></tr>';
  });
  o+='</table><div class="leg" style="margin-top:2mm">ทักษะ: '+KK.map(k=>'<span><span class="chip" style="background:'+D.skills[k][2]+'">'+k+'</span>'+E(D.skills[k][0])+'</span>').join(' ')+'</div>';
  return o+foot(4)+'</div>';
}

/* ---------- ผลรวมทั้งระดับชั้นสำหรับเผยแพร่ให้นักเรียน: มีเฉลยและค่าสถิติรวม ไม่มีข้อมูลรายคน ---------- */
function makeRelease(rows, key, date){
  const st=compute(rows, key), hist=new Array(N+1).fill(0), roomHist={};
  rows.forEach(r=>{ hist[r.score]++; (roomHist[r.room]=roomHist[r.room]||new Array(N+1).fill(0))[r.score]++; });
  const r1=v=>Math.round(v*1000)/1000;
  return {topic:D.topic, date:date||'', made:new Date().toISOString(), n:st.n, key:key.join(''), hist, roomHist,
    item:st.item.map(r1), strand:Object.fromEntries(SK.map(k=>[k,r1(st.strand[k])])), skill:Object.fromEntries(KK.map(k=>[k,r1(st.skill[k])]))};
}
/* คืน {r, st, key} ของนักเรียนหนึ่งคนจากไฟล์เผยแพร่ */
function fromRelease(rel, me){
  const key=rel.key.split('').map(Number), h=rel.hist, n=h.reduce((s,v)=>s+v,0);
  const sum=(a,f)=>a.reduce((s,v,i)=>s+f(v,i),0);
  const m=sum(h,(v,i)=>v*i)/n, top=Math.max(...h);
  const st={n, mean:m, sd:Math.sqrt(sum(h,(v,i)=>v*(i-m)*(i-m))/n), lo:h.findIndex(v=>v>0), hi:N-h.slice().reverse().findIndex(v=>v>0),
    mode:h.indexOf(top), item:rel.item, strand:rel.strand, skill:rel.skill, full:{}};
  KK.forEach(k=>{ st.full[k]=IT.filter(t=>t.k===k).length; });
  const r={room:me.room||'ไม่ระบุ', no:+me.no||0, name:me.name||'ไม่ระบุชื่อ', a:me.a.map(Number)};
  r.ok=r.a.map((v,i)=> v===key[i] ? 1 : 0); r.score=r.ok.reduce((s,v)=>s+v,0);
  r.bs={}; SK.forEach(k=>{ r.bs[k]=r.ok.reduce((s,v,i)=>s+(IT[i].s===k?v:0),0); });
  r.bk={}; KK.forEach(k=>{ r.bk[k]=r.ok.reduce((s,v,i)=>s+(IT[i].k===k?v:0),0); });
  const above=a=>a.slice(r.score+1).reduce((s,v)=>s+v,0);
  r.rankAll=1+above(h); r.pct=Math.round(100*h.slice(0,r.score+1).reduce((s,v)=>s+v,0)/n);
  const rh=(rel.roomHist||{})[r.room];
  r.nRoom=rh?rh.reduce((s,v)=>s+v,0):0; r.rankRoom=rh?1+above(rh):0;
  const p=100*r.score/N; r.level=1; D.levels.forEach((L,i)=>{ if(p>=L[0]) r.level=i+1; });
  return {r, st, key};
}
/* จอแคบกว่ากระดาษ A4 ให้ย่อทั้งหน้าลงพอดีจอ (เฉพาะหน้ารายงาน ไม่ใช่หน้าครู) ตอนพิมพ์ใช้ขนาดจริง */
function fit(){ const o=document.getElementById('out'); if(o && document.querySelector('.tool')) o.style.zoom=Math.min(1,(window.innerWidth-8)/794); }
window.addEventListener('resize',fit); window.addEventListener('DOMContentLoaded',fit);
return {D, N, E, f2, compute, one, makeRelease, fromRelease};
})();
