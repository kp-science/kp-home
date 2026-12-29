/* ปุ่มย้อนกลับและหน้าแรก ใช้ร่วมทุกหน้าในเว็บ · วางตรงตำแหน่งที่แท็ก script นี้อยู่ · แก้ที่นี่ที่เดียวเปลี่ยนทุกหน้า
   ย้อนกลับ = หน้าที่เพิ่งมาจากในเว็บนี้ ถ้าเปิดลิงก์เข้ามาตรง ๆ จะไปหน้าที่อยู่เหนือขึ้นไปแทน จะได้ไม่หลุดออกนอกเว็บ */
(function(){ 'use strict';
var me=document.currentScript,p=location.pathname.replace(/index\.html$/,''); if(!me||p==='/'||window.top!==window.self) return;
var up=/^\/apps\//.test(p)?'/#apps':/^\/drill\/exam\/[^/]+\/$/.test(p)?'/drill/':p.replace(/[^/]+\/?$/,'')||'/';
var css=document.createElement('style'); css.textContent='.kpnav{display:flex;flex:none;gap:8px;padding:10px 0;font-size:15px;line-height:1.3}body>.kpnav{padding:10px 16px}header .kpnav,.tool>.kpnav{padding:0;margin:0}header .kpnav~h1{margin-right:auto}body>.kpnav+.hero{min-height:calc(100vh - 64px)}.kpnav a>span{font:inherit;color:inherit;margin:0;padding:0}.kpnav a{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;height:44px;padding:0 14px 0 11px;border-radius:22px;background:rgba(128,128,128,.16);cursor:pointer;white-space:nowrap;font-weight:600;-webkit-tap-highlight-color:transparent}.kpnav a:hover{background:rgba(128,128,128,.3)}.kpnav a:focus-visible{outline:3px solid #0071e3;outline-offset:2px}.kpnav svg{display:block;flex:none;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}@media(max-width:700px){header .kpnav~nav a[href="/"]{display:none}header .brand{white-space:nowrap}header .kpnav span,.tool>.kpnav span{display:none}header .kpnav a,.tool>.kpnav a{padding:0;width:44px}}@media print{.kpnav{display:none!important}}'; document.head.appendChild(css);
function b(t,href,d){ var a=document.createElement('a'),s=document.createElement('span'); a.href=href; a.setAttribute('aria-label',t); a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'; s.textContent=t; a.appendChild(s); return a; }
var n=document.createElement('nav'); n.className='kpnav'; n.setAttribute('aria-label','ย้อนกลับและหน้าแรก');
var k=b('ย้อนกลับ',up,'M15 5l-7 7 7 7'); k.onclick=function(e){ if(e.metaKey||e.ctrlKey||e.shiftKey) return; e.preventDefault();
 /* ในบทเรียน: ทำเหมือนปุ่มกลับของหน้านั้นเอง (หน้าก่อนในบทเรียน กลับจากสรุปผล กลับจากหน้าแก้บท) อยู่หน้า 1 จึงออกจากบทเรียน */
 var own=n.parentNode.matches('body>header')&&(document.querySelector('#bb,#eb,#mb')||document.querySelector('body>footer #pv:not(:disabled)')); if(own) return own.click();
 var from=''; try{ from=new URL(document.referrer).origin; }catch(x){} if(from===location.origin&&history.length>1) history.back(); else location.replace(up); };
n.appendChild(k); n.appendChild(b('หน้าแรก','/','M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6')); me.parentNode.insertBefore(n,me);
/* บทเรียนวาดทั้งหน้าใหม่ทุกครั้งที่เปลี่ยนหน้า จึงใส่ปุ่มกลับเข้าแถบบน (หน้าปกไม่มีแถบ วางไว้บนสุด) */
if(me.parentNode===document.body) new MutationObserver(function(){ if(!n.isConnected){ var h=document.querySelector('body>header'); (h||document.body).prepend(n); } }).observe(document.body,{childList:true});
})();
