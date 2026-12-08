/* IELTS Master - user side of admin features: ban screen, announcement, inbox, help box, Prime. Needs sync.js */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function fd(ts){var d=new Date(ts);return d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()}
function db(){return IMSync.db()}
function prime(){return !!(window.IMUser&&IMUser.prime&&IMUser.prime.until>Date.now())}
var css=document.createElement('style');css.textContent='#imx{position:fixed;inset:0;z-index:5000;background:var(--bg,#F4F6FB);color:var(--tx,#0F172A);overflow:auto;font-family:inherit}#imx .xi{max-width:560px;margin:0 auto;padding:16px 16px 40px}#imx .xh{display:flex;align-items:center;gap:10px;margin-bottom:14px}#imx .xh b{font-size:19px}#imx .xh button{width:40px;height:40px;border-radius:12px;border:1.5px solid #D5DBE8;background:#fff;font-size:18px}#imx .xc{background:#fff;border:1px solid #E2E8F2;border-radius:16px;padding:14px;margin-bottom:12px;font-size:14px;line-height:1.6}#imx textarea,#imx input,#imx select{width:100%;box-sizing:border-box;border:1.5px solid #D5DBE8;border-radius:12px;padding:12px;font:inherit;font-size:15px;margin:6px 0;background:#fff;color:#0F172A}#imx .xb{width:100%;height:50px;border:0;border-radius:13px;background:#2563EB;color:#fff;font-size:16px;font-weight:700;margin-top:8px}#imx .xg{display:inline-block;font-size:11px;font-weight:800;border-radius:6px;padding:2px 7px}#imx .xg.k{background:#DCFCE7;color:#166534}#imx .xg.r{background:#FEF3C7;color:#92400E}#imx .xg.x{background:#FEE2E2;color:#B91C1C}'+
'#imann{position:fixed;left:10px;right:10px;top:10px;z-index:4000;background:#1D4ED8;color:#fff;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.5;display:flex;gap:10px;align-items:flex-start;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:560px;margin:0 auto}#imann button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:8px;width:28px;height:28px;flex:none}'+
'@media(prefers-color-scheme:dark){#imx{background:#0B1220;color:#E5E7EB}#imx .xc,#imx textarea,#imx input,#imx select,#imx .xh button{background:#131C2E;border-color:#25324A;color:#E5E7EB}}';
document.head.appendChild(css);
function panel(title,html){var o=document.createElement('div');o.id='imx';o.innerHTML='<div class="xi"><div class="xh"><button type="button" id="xx">✕</button><b>'+title+'</b></div>'+html+'</div>';document.body.appendChild(o);$('#xx',o).onclick=function(){o.remove()};return o}

/* ---- banned ---- */
function checkBan(){if(window.IMUser&&IMUser.banned&&!$('#imban')){var o=document.createElement('div');o.id='imban';o.style.cssText='position:fixed;inset:0;z-index:9000;background:#0B1220;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:inherit';o.innerHTML='<div><div style="font-size:54px">🚫</div><h2>আপনার আইডি বন্ধ করা হয়েছে</h2><p style="opacity:.75;line-height:1.6">কোনো সমস্যা মনে হলে অ্যাডমিনের সাথে যোগাযোগ করুন:<br>ieltsmasterhelprep@gmail.com</p><button id="imbo" style="margin-top:16px;border:0;border-radius:12px;padding:12px 22px;font-weight:700">লগ আউট</button></div>';document.body.appendChild(o);$('#imbo',o).onclick=function(){IMAuth.logout()}}}
window.addEventListener('imsynced',checkBan);

/* ---- announcement ---- */
function ann(){var a=(window.IMCfg||{}).announcement,old=$('#imann');if(old)old.remove();
 if(!a||!a.on||!a.text||g('im_annx')===String(a.ts))return;
 var o=document.createElement('div');o.id='imann';o.innerHTML='<span style="flex:1">📣 '+esc(a.text)+'</span><button type="button">✕</button>';document.body.appendChild(o);$('button',o).onclick=function(){s('im_annx',String(a.ts));o.remove()}}
window.addEventListener('imcfg',function(){ann();gate()});

/* ---- inbox ---- */
window.addEventListener('iminbox',function(){var m=(window.IMInbox||[]).filter(function(x){return !x.read});if(!m.length)return;
 var o=panel('📩 অ্যাডমিনের মেসেজ',m.map(function(x){return '<div class="xc">'+esc(x.text)+'<div style="opacity:.6;font-size:12px;margin-top:6px">'+fd(x.ts)+'</div></div>'}).join(''));
 m.forEach(function(x){db().collection('users').doc(IMSync.uid()).collection('inbox').doc(x.id).set({read:true},{merge:true}).catch(function(){})})});

/* ---- help / complaints ---- */
function help(){
 var o=panel('💬 সাহায্য / অভিযোগ','<div class="xc">কোনো সমস্যা বা প্রশ্ন থাকলে এখানে লিখুন। অ্যাডমিন উত্তর দেবেন।<textarea id="xt" rows="4" placeholder="আপনার কথা লিখুন..."></textarea><button class="xb" id="xs" type="button">পাঠান</button></div><div id="xl"></div>');
 function list(){db().collection('tickets').where('uid','==',IMSync.uid()).get().then(function(q){var T=q.docs.map(function(d){return d.data()}).sort(function(a,b){return b.ts-a.ts});$('#xl',o).innerHTML=T.map(function(t){return '<div class="xc">'+esc(t.text)+'<div style="opacity:.6;font-size:12px;margin-top:4px">'+fd(t.ts)+'</div>'+(t.reply?'<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#DCFCE7;color:#166534">↳ অ্যাডমিন: '+esc(t.reply)+'</div>':'<div style="margin-top:6px"><span class="xg r">উত্তরের অপেক্ষায়</span></div>')+'</div>'}).join('')}).catch(function(){})}
 list();
 $('#xs',o).onclick=function(){var t=$('#xt',o).value.trim();if(!t)return;var u=IMAuth.user();this.disabled=true;db().collection('tickets').add({uid:IMSync.uid(),email:IMAuth.email(),name:(u&&u.displayName)||'',text:t,ts:Date.now(),status:'open'}).then(function(){$('#xt',o).value='';$('#xs',o).disabled=false;list()}).catch(function(){$('#xs',o).disabled=false;alert('পাঠানো যায়নি। ইন্টারনেট দেখুন।')})}}

/* ---- Prime ---- */
function primePage(){
 var C=window.IMCfg||{},p=C.pay||{},days=C.primeDays||30,on=prime();
 var o=panel('⭐ Prime',(on?'<div class="xc" style="background:#FEF3C7;border-color:#FCD34D">✅ আপনার Prime চালু আছে।<br>মেয়াদ শেষ: <b>'+fd(IMUser.prime.until)+'</b></div>':'')+
 '<div class="xc"><b>Prime-এ কী পাবেন</b><br>• Prime-ঠিক করা সব টেস্ট ও ফিচার খোলা<br>• AI ফিডব্যাকে দৈনিক সীমা নেই<br><br><b>'+esc(p.price||'দাম অ্যাডমিন ঠিক করবেন')+' · '+days+' দিন</b></div>'+
 '<div class="xc"><b>কীভাবে নেবেন</b><br>'+(p.bkash?'bKash: <b>'+esc(p.bkash)+'</b><br>':'')+(p.nagad?'Nagad: <b>'+esc(p.nagad)+'</b><br>':'')+esc(p.note||'Send Money করে নিচে TrxID দিন।')+
 '<select id="xm"><option>bKash</option><option>Nagad</option></select><input id="xr" placeholder="TrxID (লেনদেন নম্বর)"><input id="xa" placeholder="কত টাকা পাঠিয়েছেন"><button class="xb" id="xs" type="button">অনুরোধ পাঠান</button></div><div id="xl"></div>');
 function list(){db().collection('payments').where('uid','==',IMSync.uid()).get().then(function(q){var Y=q.docs.map(function(d){return d.data()}).sort(function(a,b){return b.ts-a.ts});$('#xl',o).innerHTML=Y.map(function(y){return '<div class="xc">'+esc(y.method)+' · '+esc(y.trx)+' <span class="xg '+(y.status==='approved'?'k':y.status==='rejected'?'x':'r')+'">'+(y.status==='approved'?'অনুমোদিত':y.status==='rejected'?'বাতিল':'অপেক্ষায়')+'</span><div style="opacity:.6;font-size:12px;margin-top:4px">'+fd(y.ts)+'</div></div>'}).join('')}).catch(function(){})}
 list();
 $('#xs',o).onclick=function(){var t=$('#xr',o).value.trim();if(t.length<4){alert('TrxID দিন');return}var u=IMAuth.user();this.disabled=true;db().collection('payments').add({uid:IMSync.uid(),email:IMAuth.email(),name:(u&&u.displayName)||'',method:$('#xm',o).value,trx:t,amount:$('#xa',o).value.trim(),ts:Date.now(),status:'pending'}).then(function(){$('#xr',o).value='';$('#xs',o).disabled=false;list();alert('অনুরোধ গেছে। অ্যাডমিন যাচাই করে Prime চালু করবেন।')}).catch(function(){$('#xs',o).disabled=false;alert('পাঠানো যায়নি')})}}
window.IMExtras={help:help,prime:primePage,isPrime:prime};

/* ---- gating helper for tests ---- */
window.IMGate={hidden:function(f){return ((window.IMCfg||{}).hidden||[]).indexOf(f)>=0},locked:function(f){return ((window.IMCfg||{}).primeOnly||[]).indexOf(f)>=0&&!prime()}};
function gate(){}

/* ---- Settings rows ---- */
function rows(){var st=$('#s-settings');if(!st||$('#imxrows'))return;var ac=$('#adrow')||$('.st',st);if(!ac)return;
 var mk=function(id,t,sub,fn){var r=document.createElement('div');r.className='st';r.id=id;r.innerHTML='<b>'+t+'</b><span>'+sub+'</span>';r.onclick=fn;return r};
 var wrap=document.createElement('div');wrap.id='imxrows';wrap.style.display='contents';
 wrap.appendChild(mk('imxp','⭐ Prime','আরও ফিচার',primePage));wrap.appendChild(mk('imxh','💬 সাহায্য / অভিযোগ','অ্যাডমিনকে জানান',help));
 ac.parentNode.insertBefore(wrap,ac.nextSibling)}
new MutationObserver(rows).observe(document.body,{childList:true,subtree:true});
})();
