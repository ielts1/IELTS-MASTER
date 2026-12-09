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
var css=document.createElement('style');css.textContent='#imx{position:fixed;inset:0;z-index:5000;background:var(--bg,#F4F6FB);color:var(--tx,#0F172A);overflow:auto;font-family:system-ui,-apple-system,Roboto,Arial,sans-serif}#imx .xi{max-width:560px;margin:0 auto;padding:16px 16px 40px}#imx .xh{display:flex;align-items:center;gap:10px;margin-bottom:14px}#imx .xh b{font-size:19px}#imx .xh button{width:40px;height:40px;border-radius:12px;border:1.5px solid #D5DBE8;background:#fff;font-size:18px}#imx .xc{background:#fff;border:1px solid #E2E8F2;border-radius:16px;padding:14px;margin-bottom:12px;font-size:14px;line-height:1.6}#imx textarea,#imx input,#imx select{width:100%;box-sizing:border-box;border:1.5px solid #D5DBE8;border-radius:12px;padding:12px;font:inherit;font-size:15px;margin:6px 0;background:#fff;color:#0F172A}#imx .xb{width:100%;height:50px;border:0;border-radius:13px;background:#2563EB;color:#fff;font-size:16px;font-weight:700;margin-top:8px}#imx .xg{display:inline-block;font-size:11px;font-weight:800;border-radius:6px;padding:2px 7px}#imx .xg.k{background:#DCFCE7;color:#166534}#imx .xg.r{background:#FEF3C7;color:#92400E}#imx .xg.x{background:#FEE2E2;color:#B91C1C}'+
'#imann{position:fixed;left:10px;right:10px;top:10px;z-index:4000;background:#1D4ED8;color:#fff;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.5;display:flex;gap:10px;align-items:flex-start;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:560px;margin:0 auto}#imann button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:8px;width:28px;height:28px;flex:none}'+
'@media(prefers-color-scheme:dark){#imx{background:#0B1220;color:#E5E7EB}#imx .xc,#imx textarea,#imx input,#imx select,#imx .xh button{background:#131C2E;border-color:#25324A;color:#E5E7EB}}';
document.head.appendChild(css);
function panel(title,html){var o=document.createElement('div');o.id='imx';o.innerHTML='<div class="xi"><div class="xh"><button type="button" id="xx">✕</button><b>'+title+'</b></div>'+html+'</div>';document.body.appendChild(o);$('#xx',o).onclick=function(){o.remove()};return o}

/* ---- banned ---- */
function checkBan(){if(window.IMUser&&IMUser.banned&&!$('#imban')){var o=document.createElement('div');o.id='imban';o.style.cssText='position:fixed;inset:0;z-index:9000;background:#0B1220;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:inherit';o.innerHTML='<div><div style="font-size:54px">🚫</div><h2>Your account has been suspended</h2><p style="opacity:.75;line-height:1.6">If you think this is a mistake, contact the admin:<br>ieltsmasterhelprep@gmail.com</p><button id="imbo" style="margin-top:16px;border:0;border-radius:12px;padding:12px 22px;font-weight:700">Log out</button></div>';document.body.appendChild(o);$('#imbo',o).onclick=function(){IMAuth.logout()}}}
window.addEventListener('imsynced',checkBan);

/* ---- announcement ---- */
function ann(){var a=(window.IMCfg||{}).announcement,old=$('#imann');if(old)old.remove();
 if(!a||!a.on||!a.text||g('im_annx')===String(a.ts))return;
 var o=document.createElement('div');o.id='imann';o.innerHTML='<span style="flex:1">📣 '+esc(a.text)+'</span><button type="button">✕</button>';document.body.appendChild(o);$('button',o).onclick=function(){s('im_annx',String(a.ts));o.remove()}}
window.addEventListener('imcfg',function(){ann();gate()});

/* ---- help / complaints ---- */
function help(){
 var o=panel('💬 Help','<div class="xc">Write your problem or question here. The admin will reply.<textarea id="xt" rows="4" placeholder="Write your message..."></textarea><button class="xb" id="xs" type="button">Send</button></div><div id="xl"></div>');
 function list(){db().collection('tickets').where('uid','==',IMSync.uid()).get().then(function(q){var T=q.docs.map(function(d){return d.data()}).sort(function(a,b){return b.ts-a.ts});$('#xl',o).innerHTML=T.map(function(t){return '<div class="xc">'+esc(t.text)+'<div style="opacity:.6;font-size:12px;margin-top:4px">'+fd(t.ts)+'</div>'+(t.reply?'<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#DCFCE7;color:#166534">↳ Admin: '+esc(t.reply)+'</div>':'<div style="margin-top:6px"><span class="xg r">Awaiting reply</span></div>')+'</div>'}).join('')}).catch(function(){})}
 list();
 $('#xs',o).onclick=function(){var t=$('#xt',o).value.trim();if(!t)return;var u=IMAuth.user();this.disabled=true;db().collection('tickets').add({uid:IMSync.uid(),email:IMAuth.email(),name:(u&&u.displayName)||'',text:t,ts:Date.now(),status:'open'}).then(function(){$('#xt',o).value='';$('#xs',o).disabled=false;list()}).catch(function(){$('#xs',o).disabled=false;alert('Could not send. Check your internet.')})}}

/* ---- Prime ---- */
function primePage(){
 var C=window.IMCfg||{},p=C.pay||{},days=C.primeDays||30,on=prime();
 var o=panel('⭐ Prime',(on?'<div class="xc" style="background:#FEF3C7;border-color:#FCD34D">✅ Your Prime is active.<br>Expires: <b>'+fd(IMUser.prime.until)+'</b></div>':'')+
 '<div class="xc"><b>What you get with Prime</b><br>• Unlock all Prime tests and features<br>• No daily limit on AI feedback<br><br><b>'+esc(p.price||'Price set by admin')+' · '+days+' days</b></div>'+
 '<div class="xc"><b>How to get it</b><br>'+(p.bkash?'bKash: <b>'+esc(p.bkash)+'</b><br>':'')+(p.nagad?'Nagad: <b>'+esc(p.nagad)+'</b><br>':'')+esc(p.note||'Send money, then enter the TrxID below.')+
 '<select id="xm"><option>bKash</option><option>Nagad</option></select><input id="xr" placeholder="TrxID (transaction number)"><input id="xa" placeholder="Amount sent"><button class="xb" id="xs" type="button">Send request</button></div><div id="xl"></div>');
 function list(){db().collection('payments').where('uid','==',IMSync.uid()).get().then(function(q){var Y=q.docs.map(function(d){return d.data()}).sort(function(a,b){return b.ts-a.ts});$('#xl',o).innerHTML=Y.map(function(y){return '<div class="xc">'+esc(y.method)+' · '+esc(y.trx)+' <span class="xg '+(y.status==='approved'?'k':y.status==='rejected'?'x':'r')+'">'+(y.status==='approved'?'Approved':y.status==='rejected'?'Rejected':'Pending')+'</span><div style="opacity:.6;font-size:12px;margin-top:4px">'+fd(y.ts)+'</div></div>'}).join('')}).catch(function(){})}
 list();
 $('#xs',o).onclick=function(){var t=$('#xr',o).value.trim();if(t.length<4){alert('Enter the TrxID');return}var u=IMAuth.user();this.disabled=true;db().collection('payments').add({uid:IMSync.uid(),email:IMAuth.email(),name:(u&&u.displayName)||'',method:$('#xm',o).value,trx:t,amount:$('#xa',o).value.trim(),ts:Date.now(),status:'pending'}).then(function(){$('#xr',o).value='';$('#xs',o).disabled=false;list();alert('Request sent. The admin will verify and activate Prime.')}).catch(function(){$('#xs',o).disabled=false;alert('Could not send')})}}
window.IMExtras={help:help,prime:primePage,isPrime:prime};

/* ---- gating helper for tests ---- */
window.IMGate={isPrimeOnly:function(f){return ((window.IMCfg||{}).primeOnly||[]).indexOf(f)>=0},hidden:function(f){return ((window.IMCfg||{}).hidden||[]).indexOf(f)>=0},locked:function(f){return ((window.IMCfg||{}).primeOnly||[]).indexOf(f)>=0&&!prime()}};
function gate(){}

/* ---- notification bell (Home header) ---- */
var seenR=function(){try{return JSON.parse(g('im_seenrep')||'[]')}catch(x){return []}};
window.IMNotes=[];
function notes(){var out=[];(window.IMInbox||[]).forEach(function(m){out.push({t:m.ts,k:'msg',id:m.id,text:m.text,unread:!m.read})});
 var sr=seenR();(window.IMReplies||[]).forEach(function(t){out.push({t:t.replyTs||t.ts,k:'rep',id:'r'+t.ts,text:t.reply,q:t.text,unread:sr.indexOf('r'+t.ts)<0})});
 return out.sort(function(a,b){return b.t-a.t})}
function badge(){var n=notes().filter(function(x){return x.unread}).length;var b=$('#imbell');if(b){var d=$('.imbd',b);d.textContent=n>9?'9+':n;d.style.display=n?'flex':'none'}}
function loadReplies(){if(!window.IMSync||!IMSync.uid())return;db().collection('tickets').where('uid','==',IMSync.uid()).get().then(function(q){window.IMReplies=q.docs.map(function(d){return d.data()}).filter(function(t){return t.reply});badge()}).catch(function(){})}
window.addEventListener('imsynced',loadReplies);window.addEventListener('iminbox',badge);
function bellPanel(){
 var N=notes();
 var o=panel('🔔 Notifications',(N.length?N.map(function(n){return '<div class="xc" style="'+(n.unread?'border-left:4px solid #2563EB':'')+'"><div style="font-weight:700;font-size:12.5px;margin-bottom:4px;opacity:.7">'+(n.k==='msg'?'📩 Message from Admin':'↳ Reply to your question')+' · '+fd(n.t)+'</div>'+(n.q?'<div style="opacity:.6;font-size:12.5px;margin-bottom:4px">You asked: '+esc(n.q)+'</div>':'')+esc(n.text)+'</div>'}).join(''):'<div class="xc" style="text-align:center;opacity:.7">No notifications yet</div>')+'<button class="xb" id="xhelp" type="button">💬 Help — contact the admin</button>');
 $('#xhelp',o).onclick=function(){o.remove();help()};
 var sr=seenR();N.forEach(function(n){if(n.k==='rep'&&sr.indexOf(n.id)<0)sr.push(n.id)});s('im_seenrep',JSON.stringify(sr));
 (window.IMInbox||[]).forEach(function(m){if(!m.read){m.read=true;db().collection('users').doc(IMSync.uid()).collection('inbox').doc(m.id).set({read:true},{merge:true}).catch(function(){})}});
 badge()}
function ensureBell(){var t=$('#s-home .top');if(!t||$('#imbell',t))return;var sb=$('.ib',t);var b=document.createElement('button');b.type='button';b.className='ib';b.id='imbell';b.setAttribute('aria-label','Notifications');b.style.position='relative';b.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 004 0"/></svg><span class="imbd" style="position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#DC2626;color:#fff;font-size:11px;font-weight:800;display:none;align-items:center;justify-content:center;padding:0 4px"></span>';b.onclick=bellPanel;if(sb)sb.replaceWith(b);else t.appendChild(b);badge()}
new MutationObserver(ensureBell).observe(document.body,{childList:true,subtree:true});ensureBell();
})();
