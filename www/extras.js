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

/* ---- popup notices (centered card) ---- */
var NT={offer:['🎁','SPECIAL OFFER','#7C3AED','#C026D3','#EDE9FE'],mock:['🎓','NEW MOCK TEST','#2563EB','#06B6D4','#BAE6FD'],exam:['📝','NEW RECENT EXAM','#059669','#10B981','#A7F3D0'],update:['🚀','NEW UPDATE','#EA580C','#F59E0B','#FED7AA'],general:['📣','NOTICE','#4F46E5','#7C3AED','#C7D2FE']};
var ncss=document.createElement('style');ncss.textContent='#imnt{position:fixed;inset:0;z-index:8000;background:rgba(15,23,42,.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,Roboto,Arial,sans-serif;animation:ntf .2s}@keyframes ntf{from{opacity:0}}@keyframes ntp{from{transform:scale(.9) translateY(12px);opacity:0}}'+
'#imnt .nc{position:relative;width:100%;max-width:380px;max-height:92vh;overflow:auto;background:linear-gradient(180deg,var(--c3) 0%,#fff 38%);border-radius:26px;padding:26px 22px 20px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);animation:ntp .28s;color:#0F172A}'+
'#imnt .nx{position:absolute;right:14px;top:12px;border:0;background:none;font-size:24px;color:#64748B;width:36px;height:36px;line-height:1}'+
'#imnt .nb{position:relative;width:104px;height:104px;margin:4px auto 20px;border-radius:50%;background:linear-gradient(135deg,var(--c1),var(--c2));display:flex;align-items:center;justify-content:center;font-size:50px;box-shadow:0 0 0 7px rgba(255,255,255,.65),0 10px 24px rgba(0,0,0,.22)}#imnt .nb:before,#imnt .nb:after{content:"✦";position:absolute;color:var(--c1);font-size:18px;top:-6px;right:-14px}#imnt .nb:after{font-size:12px;left:-12px;top:12px;right:auto}'+
'#imnt .nr{position:absolute;left:50%;bottom:-12px;transform:translateX(-50%) rotate(-3deg);background:linear-gradient(90deg,#F59E0B,#FBBF24);color:#fff;font-weight:900;font-size:10.5px;letter-spacing:.06em;padding:4px 12px;border-radius:6px;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,.2)}'+
'#imnt .ns{margin:16px 0 4px;font-size:15px;color:#475569}#imnt h2{margin:0 0 8px;font-size:24px;line-height:1.25;font-weight:900}#imnt .nd{font-size:14.5px;line-height:1.6;color:#475569;white-space:pre-wrap;margin-bottom:14px}'+
'#imnt .ng{display:inline-block;background:#FEF3C7;border:1px solid #FCD34D;color:#92400E;font-weight:700;font-size:13px;border-radius:999px;padding:7px 14px;margin-bottom:16px}'+
'#imnt .ny{display:block;width:100%;border:0;border-radius:14px;padding:15px;font-size:16px;font-weight:800;color:#fff;background:linear-gradient(90deg,#2563EB,#7C3AED);box-shadow:0 8px 18px rgba(79,70,229,.35)}#imnt .nl{display:block;width:100%;border:0;background:none;padding:14px 0 2px;font-size:15px;font-weight:800;color:#1D4ED8}'+
'@media(prefers-color-scheme:dark){#imnt .nc{background:linear-gradient(180deg,#2a2150 0%,#131C2E 40%);color:#E5E7EB}#imnt .ns,#imnt .nd{color:#CBD5E1}#imnt .nl{color:#93C5FD}}';document.head.appendChild(ncss);
var nShown={};
function nAct(n){var a=n.action||'none';
 try{if(a==='prime'&&window.IMExtras)IMExtras.prime();else if(a==='mocks'&&window.IMApp)IMApp.openMocks();else if(a==='recent'&&window.IMApp)IMApp.openRecent();else if(a==='link'&&n.url)window.open(/^https?:/.test(n.url)?n.url:'https://'+n.url,'_blank')}catch(e){}}
function showNotice(n,preview){var old=$('#imnt');if(old)old.remove();var t=NT[n.type]||NT.general;
 var o=document.createElement('div');o.id='imnt';
 o.innerHTML='<div class="nc" style="--c1:'+t[2]+';--c2:'+t[3]+';--c3:'+t[4]+'"><button class="nx" type="button" aria-label="Close">✕</button><div class="nb">'+t[0]+'<span class="nr">'+esc(n.ribbon||t[1])+'</span></div>'+(n.sub?'<div class="ns">'+esc(n.sub)+'</div>':'')+'<h2>'+esc(n.title||'')+'</h2>'+(n.body?'<div class="nd">'+esc(n.body)+'</div>':'')+(n.badge?'<div class="ng">⏱ '+esc(n.badge)+'</div>':'')+((n.action&&n.action!=='none')?'<button class="ny" type="button">'+esc(n.btn||'Open')+'</button>':'')+'<button class="nl" type="button">'+esc(n.later||'Later')+'</button></div>';
 document.body.appendChild(o);
 function close(){o.remove();if(!preview){nShown[n.id]=1;if(!n.repeat)s('im_ntx_'+n.id,String(n.ts||1));setTimeout(notices,300)}}
 $('.nx',o).onclick=close;$('.nl',o).onclick=close;o.onclick=function(e){if(e.target===o)close()};
 var y=$('.ny',o);if(y)y.onclick=function(){o.remove();if(!preview){nShown[n.id]=1;if(!n.repeat)s('im_ntx_'+n.id,String(n.ts||1))}nAct(n)}}
function notices(){if($('#imnt')||$('#imban')||!window.IMAuth||!IMAuth.user||!IMAuth.user())return;
 var L=(window.IMCfg||{}).notices;if(!Array.isArray(L))return;
 for(var i=0;i<L.length;i++){var n=L[i];if(!n||!n.on||!n.title||nShown[n.id])continue;if(!n.repeat&&g('im_ntx_'+n.id)===String(n.ts||1))continue;
  if(n.until&&Date.now()>n.until)continue;showNotice(n);return}}
window.addEventListener('imcfg',function(){setTimeout(notices,1200)});window.addEventListener('imsynced',function(){setTimeout(notices,1500)});
window.IMNotice={show:showNotice,types:NT};

/* ---- help / complaints ---- */
function help(){
 var o=panel('💬 Help','<div class="xc">Write your problem or question here. The admin will reply.<textarea id="xt" rows="4" placeholder="Write your message..."></textarea><button class="xb" id="xs" type="button">Send</button></div><div id="xl"></div>');
 function list(){db().collection('tickets').where('uid','==',IMSync.uid()).get().then(function(q){var T=q.docs.map(function(d){return d.data()}).sort(function(a,b){return b.ts-a.ts});$('#xl',o).innerHTML=T.map(function(t){return '<div class="xc">'+esc(t.text)+'<div style="opacity:.6;font-size:12px;margin-top:4px">'+fd(t.ts)+'</div>'+(t.reply?'<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#DCFCE7;color:#166534">↳ Admin: '+esc(t.reply)+'</div>':'<div style="margin-top:6px"><span class="xg r">Awaiting reply</span></div>')+'</div>'}).join('')}).catch(function(){})}
 list();
 $('#xs',o).onclick=function(){var t=$('#xt',o).value.trim();if(!t)return;var u=IMAuth.user();this.disabled=true;db().collection('tickets').add({uid:IMSync.uid(),email:IMAuth.email(),name:(u&&u.displayName)||'',text:t,ts:Date.now(),status:'open'}).then(function(){$('#xt',o).value='';$('#xs',o).disabled=false;list()}).catch(function(){$('#xs',o).disabled=false;alert('Could not send. Check your internet.')})}}

/* ---- Prime ---- */
var pcss=document.createElement('style');pcss.textContent='#imx .pz{background:linear-gradient(135deg,#B45309,#F59E0B 60%,#FBBF24);color:#fff;border-radius:22px;padding:20px 18px;margin-bottom:14px;box-shadow:0 10px 26px rgba(217,119,6,.35)}#imx .pz h2{margin:0 0 4px;font-size:24px}#imx .pz p{margin:0 0 12px;font-size:14px;opacity:.95}#imx .pz .pr{display:inline-block;background:#fff;color:#92400E;border-radius:999px;padding:8px 16px;font-weight:800;font-size:17px}#imx .pz .pr small{font-weight:600;font-size:12px;opacity:.8}'+
'#imx .pbn{background:#fff;border:1px solid #E2E8F2;border-radius:18px;padding:6px 14px;margin-bottom:14px}#imx .pbn div{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #EEF2F7;font-size:14.5px}#imx .pbn div:last-child{border:0}#imx .pbn i{font-style:normal;width:26px;height:26px;border-radius:50%;background:#DCFCE7;color:#16A34A;display:flex;align-items:center;justify-content:center;font-weight:800;flex:none}'+
'#imx .ps{background:#fff;border:1px solid #E2E8F2;border-radius:18px;padding:14px;margin-bottom:12px}#imx .ps h4{margin:0 0 8px;font-size:15.5px;display:flex;gap:8px;align-items:center}#imx .ps h4 em{font-style:normal;width:26px;height:26px;border-radius:50%;background:#2563EB;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px}'+
'#imx .pt{display:flex;gap:8px;margin-bottom:10px}#imx .pt button{flex:1;height:44px;border-radius:12px;border:1.5px solid #D5DBE8;background:#fff;font-weight:800;font-size:15px;color:#334155}#imx .pt button.on{color:#fff;border-color:transparent}#imx .pt button.on[data-m=bKash]{background:#E2136E}#imx .pt button.on[data-m=Nagad]{background:#F26522}'+
'#imx .pn{display:flex;align-items:center;gap:10px;background:#F8FAFC;border:1.5px dashed #CBD5E1;border-radius:14px;padding:12px 14px;margin-bottom:8px}#imx .pn b{flex:1;font-size:22px;letter-spacing:.04em}#imx .pn button{border:0;background:#2563EB;color:#fff;border-radius:10px;padding:9px 14px;font-weight:700}#imx .pa{font-size:14px;color:#475569}#imx .pa b{color:#0F172A}'+
'#imx .pst2{display:inline-block;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:800}#imx .pst2.k{background:#DCFCE7;color:#166534}#imx .pst2.x{background:#FEE2E2;color:#991B1B}#imx .pst2.r{background:#FEF3C7;color:#92400E}'+
'@media(prefers-color-scheme:dark){#imx .pbn,#imx .ps{background:#131C2E;border-color:#25324A}#imx .pbn div{border-color:#25324A}#imx .pn{background:#0F1A2D;border-color:#334155}#imx .pt button{background:#131C2E;color:#E5E7EB;border-color:#25324A}#imx .pa b{color:#F1F5F9}}';
document.head.appendChild(pcss);
function primePage(opt){
 var MK=opt&&opt.mock,C=window.IMCfg||{},p=C.pay||{},days=C.primeDays||30,on=MK?false:prime(),meth=p.bkash?'bKash':(p.nagad?'Nagad':'bKash');
 var price=MK?('৳'+opt.price):(p.price||'Price set by admin');
 var o=panel(MK?'🎓 Mock Test '+('0'+MK).slice(-2):'⭐ Prime',
 (MK?'<div class="pz"><h2>🎓 Full Mock Test '+('0'+MK).slice(-2)+'</h2><p>Buy this mock test. You can take it one time.</p><span class="pr">'+esc(price)+' <small>/ one attempt</small></span></div><div class="pbn"><div><i>✓</i>Listening, Reading, Writing &amp; Speaking in one exam</div><div><i>✓</i>AI marking and certificate with band scores</div><div><i>✓</i>Full report with every answer</div><div><i>✓</i>Result emailed to you</div></div>':'<div class="pz"><h2>⭐ IELTS Master Prime</h2><p>'+(on?'Your Prime is active until <b>'+fd(IMUser.prime.until)+'</b>':'Unlock every Prime test, lesson and feature.')+'</p><span class="pr">'+esc(price)+' <small>/ '+days+' days</small></span></div>'+
 '<div class="pbn"><div><i>✓</i>All Prime Reading, Writing &amp; Recent Exam tests</div><div><i>✓</i>Prime Paraphrasing &amp; Structure lessons</div><div><i>✓</i>Speaking practice &amp; Learn Speaking (if Prime)</div><div><i>✓</i>No daily limit on AI feedback</div></div>')+
 '<div class="ps"><h4><em>1</em>Send money</h4><div class="pt"><button type="button" data-m="bKash"'+(meth==='bKash'?' class="on"':'')+'>bKash</button><button type="button" data-m="Nagad"'+(meth==='Nagad'?' class="on"':'')+'>Nagad</button></div><div class="pn"><b id="xn"></b><button type="button" id="xcp">Copy</button></div><div class="pa">Use <b>Send Money</b> and send <b>'+esc(price)+'</b> to this number.'+(p.note?'<br>'+esc(p.note):'')+'</div></div>'+
 '<div class="ps"><h4><em>2</em>Enter your TrxID</h4><input id="xr" placeholder="TrxID (e.g. 8N7A6D5EX3)" autocapitalize="characters"><input id="xa" placeholder="Amount you sent (৳)" inputmode="numeric"><button class="xb" id="xs" type="button">Submit payment</button><div class="pa" style="margin-top:8px">3. We check it and unlock '+(MK?'this mock test':'Prime')+' for you — usually within a few hours.</div></div><div id="xl"></div>');
 function paint(){$$m(o);var n=meth==='bKash'?p.bkash:p.nagad;$('#xn',o).textContent=n||'Number not set yet';$$a('[data-m]',o).forEach(function(b){b.classList.toggle('on',b.dataset.m===meth)})}
 function $$m(){}function $$a(q,r){return Array.prototype.slice.call((r||document).querySelectorAll(q))}
 $$a('[data-m]',o).forEach(function(b){b.onclick=function(){meth=b.dataset.m;paint()}});paint();
 $('#xcp',o).onclick=function(){var n=meth==='bKash'?p.bkash:p.nagad;if(!n)return;try{navigator.clipboard.writeText(n);this.textContent='Copied ✓';var b=this;setTimeout(function(){b.textContent='Copy'},1500)}catch(e){}};
 function list(){db().collection('payments').where('uid','==',IMSync.uid()).get().then(function(q){var Y=q.docs.map(function(d){return d.data()}).filter(function(y){return MK?y.mockN===MK:!y.mockN}).sort(function(a,b){return b.ts-a.ts});$('#xl',o).innerHTML=Y.length?'<div class="ps"><h4>Your payments</h4>'+Y.map(function(y){return '<div style="padding:8px 0;border-top:1px solid #EEF2F7;font-size:14px">'+esc(y.method)+' · '+esc(y.trx)+' <span class="pst2 '+(y.status==='approved'?'k':y.status==='rejected'?'x':'r')+'">'+(y.status==='approved'?'Approved ✓':y.status==='rejected'?'Rejected':'Checking…')+'</span><div style="opacity:.6;font-size:12px;margin-top:2px">'+fd(y.ts)+(y.amount?' · ৳'+esc(y.amount):'')+'</div></div>'}).join('')+'</div>':''}).catch(function(){})}
 list();
 $('#xs',o).onclick=function(){var t=$('#xr',o).value.trim().toUpperCase();if(t.length<6){alert('Enter the TrxID from your payment message');return}var u=IMAuth.user();this.disabled=true;var bt=this;db().collection('payments').add({uid:IMSync.uid(),email:IMAuth.email(),name:(u&&u.displayName)||'',method:meth,trx:t,amount:$('#xa',o).value.trim(),ts:Date.now(),status:'pending',kind:MK?'mock':'prime',mockN:MK||0}).then(function(){$('#xr',o).value='';bt.disabled=false;list();alert('Payment submitted. We will check and unlock it soon.')}).catch(function(){bt.disabled=false;alert('Could not send. Check your internet.')})}}
window.IMExtras={help:help,prime:function(){primePage()},buyMock:function(n,price){primePage({mock:n,price:price})},isPrime:prime};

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
function ensureBell(){var t=$('#gtop .gr');if(!t||$('#imbell',t))return;var sb=null;var b=document.createElement('button');b.type='button';b.className='ib';b.id='imbell';b.setAttribute('aria-label','Notifications');b.style.position='relative';b.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 004 0"/></svg><span class="imbd" style="position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#DC2626;color:#fff;font-size:11px;font-weight:800;display:none;align-items:center;justify-content:center;padding:0 4px"></span>';b.onclick=bellPanel;if(sb)sb.replaceWith(b);else t.appendChild(b);badge()}
new MutationObserver(ensureBell).observe(document.body,{childList:true,subtree:true});ensureBell();
})();
