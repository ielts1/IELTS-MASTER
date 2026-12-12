/* IELTS Master – Full Mock Test engine (loaded on demand by app.js).
   Flow: intro (name + passport) → Listening 32m → Reading 60m → Writing 60m → 15m break → Speaking → AI grading → certificate. */
(function(){
'use strict';
var A=window.IMApp,$=A.$,esc=A.esc;
var M={ready:false};window.IMMock=M;
var S=null,timers=[],modOff=null;
function db(){try{return window.IMSync&&IMSync.db()}catch(e){return null}}
function uid(){try{return (window.IMSync&&IMSync.uid&&IMSync.uid())||localStorage.getItem('im_auth_uid')||''}catch(e){return ''}}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=function(){rej(new Error('Could not load '+src))};document.head.appendChild(s)})}
M.load=function(){
 if(M.ready)return Promise.resolve();
 return Promise.all([window.MOCKS?0:loadScript('mock/mocks.js?v=1')]).then(function(){M.ready=true})};

/* ---------- css ---------- */
var css=document.createElement('style');css.textContent=
'#mkx{position:fixed;inset:0;z-index:7000;background:var(--bg,#F4F6FB);color:var(--tx,#0F172A);display:flex;flex-direction:column;font-family:system-ui,-apple-system,"Noto Sans Bengali",sans-serif}'+
'#mkx [hidden]{display:none!important}#mkx *{box-sizing:border-box}#mkx .mkbar{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0F172A;color:#fff;flex:0 0 auto}#mkx .mkbar b{font-size:15px;flex:1}#mkx .mkbar .tm{font-variant-numeric:tabular-nums;font-weight:800;background:#1E293B;border-radius:10px;padding:6px 10px}#mkx .mkbar .tm.red{background:#B91C1C}'+
'#mkx .mkbd{flex:1;position:relative;overflow:auto;-webkit-overflow-scrolling:touch}#mkx iframe.mkf{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}'+
'#mkx .mkc{max-width:720px;margin:0 auto;padding:18px 16px 60px;display:flex;flex-direction:column;gap:14px}#mkx .mkcd{background:var(--card,#fff);border:1px solid var(--bd,#E2E8F0);border-radius:18px;padding:16px}'+
'#mkx .mkb{border:0;border-radius:14px;padding:13px 18px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;background:var(--pr,#2563EB);color:#fff}#mkx .mkb.o{background:transparent;color:var(--pr,#2563EB);border:1.5px solid var(--pr,#2563EB)}#mkx .mkb:disabled{opacity:.5}'+
'#mkx input.mki,#mkx textarea.mkt{width:100%;border:1.5px solid var(--bd,#CBD5E1);border-radius:12px;padding:12px;font:inherit;font-size:16px;background:var(--card,#fff);color:inherit}#mkx textarea.mkt{min-height:300px;resize:vertical;line-height:1.6}'+
'#mkx h2{margin:0;font-size:22px}#mkx .mkn{font-size:13.5px;color:var(--mut,#64748B);line-height:1.6}#mkx .mkwarn{background:#FEF3C7;border:1px solid #F59E0B;color:#78350F;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.6;font-weight:600}'+
'#mkx .mktabs{display:flex;gap:6px}#mkx .mktabs button{flex:1;border:0;background:#1E293B;color:#CBD5E1;border-radius:10px;padding:8px 6px;font:inherit;font-weight:700;font-size:13.5px}#mkx .mktabs button.on{background:#fff;color:#0F172A}'+
'#mkx .mkw{display:grid;grid-template-columns:1fr;gap:14px;max-width:1100px;margin:0 auto;padding:14px 14px 60px}@media(min-width:900px){#mkx .mkw{grid-template-columns:1fr 1fr}}#mkx .mkw img{max-width:100%;border-radius:12px;border:1px solid var(--bd,#E2E8F0);background:#fff;cursor:zoom-in}'+
'#mkx .mkbig{font-size:52px;font-weight:900;font-variant-numeric:tabular-nums;text-align:center;margin:10px 0}#mkx .mkspin{width:26px;height:26px;border-radius:50%;border:3px solid #CBD5E1;border-top-color:var(--pr,#2563EB);animation:mks 1s linear infinite;flex:0 0 auto}@keyframes mks{to{transform:rotate(360deg)}}'+
'#mkx .mkst{display:flex;align-items:center;gap:12px;padding:10px 0;font-size:15px;font-weight:600}#mkx .mkst i{font-style:normal;width:26px;text-align:center;font-size:20px}'+
/* certificate */
'.mkcert{background:#fff;color:#0F172A;border-radius:6px;border:3px double #B91C1C;padding:22px 18px 18px;position:relative;box-shadow:0 8px 30px rgba(15,23,42,.15);overflow:hidden}.mkcert:before{content:"MOCK TEST";position:absolute;left:50%;top:52%;transform:translate(-50%,-50%) rotate(-24deg);font-size:76px;font-weight:900;letter-spacing:8px;color:rgba(185,28,28,.06);white-space:nowrap;pointer-events:none}'+
'.mkcert .ch{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #0F172A;padding-bottom:10px;margin-bottom:12px}.mkcert .ch b{font-size:20px;letter-spacing:.5px}.mkcert .ch span{font-size:11px;font-weight:800;color:#fff;background:#B91C1C;padding:4px 9px;border-radius:4px;letter-spacing:1.5px}'+
'.mkcert h3{margin:0 0 2px;font-size:13px;letter-spacing:2px;color:#475569}.mkcert .cn{font-size:26px;font-weight:900;margin:0 0 10px;word-break:break-word}.mkcert .cr{display:flex;gap:18px;flex-wrap:wrap;font-size:13px;color:#334155;margin-bottom:14px}.mkcert .cr b{display:block;color:#0F172A;font-size:14.5px}'+
'.mkcert .cg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.mkcert .cg div{border:1.5px solid #CBD5E1;border-radius:8px;text-align:center;padding:10px 4px}.mkcert .cg small{display:block;font-size:11px;font-weight:800;color:#475569;letter-spacing:.5px}.mkcert .cg b{font-size:25px}'+
'.mkcert .co{margin-top:12px;background:#0F172A;color:#fff;border-radius:8px;display:flex;align-items:center;justify-content:space-between;padding:12px 16px}.mkcert .co b{font-size:34px}.mkcert .cf{margin-top:10px;font-size:11px;color:#64748B;text-align:center;line-height:1.5}'+
'#mkx .mkrow{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--bd,#E2E8F0);font-size:14px;line-height:1.5}#mkx .mkrow:last-child{border:0}#mkx .mkq{flex:0 0 34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px}#mkx .ok{background:rgba(22,163,74,.15);color:#16A34A}#mkx .no{background:rgba(220,38,38,.12);color:#DC2626}'+
'#mkx .mksec{font-weight:800;font-size:16px;margin:6px 2px 0}';
document.head.appendChild(css);

/* ---------- helpers ---------- */
function roundBand(x){return Math.round(x*2)/2}
function bandTxt(b){return (b==null||isNaN(b))?'—':Number(b).toFixed(1)}
function root(){var o=$('#mkx');if(!o){o=document.createElement('div');o.id='mkx';document.body.appendChild(o)}return o}
function setView(barHTML,bodyHTML){var o=root();o.innerHTML=(barHTML?'<div class="mkbar">'+barHTML+'</div>':'')+'<div class="mkbd" id="mkbd">'+(bodyHTML||'')+'</div>';return o}
function closeAll(){if(S&&S.n)try{saveRun()}catch(e){}stopRunWatch();timers.forEach(clearInterval);timers=[];window.__mockRun=false;window.removeEventListener('message',onmsg);var o=$('#mkx');if(o)o.remove();modOff=null}
function fmt(sec){sec=Math.max(0,sec);return ('0'+Math.floor(sec/60)).slice(-2)+':'+('0'+sec%60).slice(-2)}
function countdown(sec,onTick,onEnd){var left=sec,t=setInterval(function(){left--;if(S)S.left=left;onTick(left);if(left<=0){clearInterval(t);onEnd()}},1000);timers.push(t);onTick(left);return {stop:function(){clearInterval(t)},left:function(){return left}}}
function stopTimers(){timers.forEach(clearInterval);timers=[]}

/* ---------- lock (one attempt) ---------- */
function usedLocal(n){try{return (JSON.parse(localStorage.getItem('im_mock_used_'+uid())||'{}'))[n]}catch(e){return false}}
function setUsedLocal(n){try{var k='im_mock_used_'+uid(),o=JSON.parse(localStorage.getItem(k)||'{}');o[n]=Date.now();localStorage.setItem(k,JSON.stringify(o))}catch(e){}}
M.localLocks=function(){var loc={};for(var i=1;i<=10;i++)if(usedLocal(i))loc[i]=true;return loc};
M.cachedBuys=function(){try{return JSON.parse(localStorage.getItem('im_mock_buys_'+uid())||'{}')}catch(e){return {}}};
M.locks=function(){
 var d=db(),u=uid(),loc=M.localLocks();
 if(!d||!u)return Promise.resolve(loc);
 return d.collection('users').doc(u).collection('mocklock').get().then(function(q){var o={};q.docs.forEach(function(x){o[x.id]=true});
  // admin unlock removes the server doc -> also forget the local flag
  var k='im_mock_used_'+u,l={};try{l=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){}
  Object.keys(l).forEach(function(n){if(!o[n]&&l[n]&&l[n]<Date.now()-1000*60*3){delete l[n]}});try{localStorage.setItem(k,JSON.stringify(l))}catch(e){}
  Object.keys(l).forEach(function(n){o[n]=true});return o}).catch(function(){return loc})};
function takeLock(n,name){
 setUsedLocal(n);var d=db(),u=uid();
 if(!d||!u)return Promise.resolve();
 return d.collection('users').doc(u).collection('mocklock').doc(String(n)).set({n:n,ts:Date.now(),name:name||''}).catch(function(){})}

/* ---------- purchases ---------- */
function isPaid(n){var C=window.IMCfg||{};var p=C.mockPaid||[2,3,4,5,6,7,8,9,10];return p.indexOf(n)>=0}
function mprice(n){var C=window.IMCfg||{},p=C.mockPrice||{};return p[n]!=null?p[n]:200}
M.buys=function(){var d=db(),u=uid();if(!d||!u)return Promise.resolve({});return d.collection('users').doc(u).collection('mockbuy').get().then(function(q){var o={};q.docs.forEach(function(x){o[x.id]=true});try{localStorage.setItem('im_mock_buys_'+u,JSON.stringify(o))}catch(e){}return o}).catch(function(){return M.cachedBuys()})};
/* ---------- list screen ---------- */
function pendKey(){return 'im_mock_pend_'+uid()}
function getPend(){try{return JSON.parse(localStorage.getItem(pendKey())||'null')}catch(e){return null}}
function setPend(o){try{if(o)localStorage.setItem(pendKey(),JSON.stringify(o));else localStorage.removeItem(pendKey())}catch(e){}}
M.list=function(s){
 var H=A.hist().filter(function(h){return h.mod==='Mock'});
 var pend=getPend();
 var render=function(r){var locks=r[0],buys=r[1];
  var cards=window.MOCKS.filter(function(m){return !A.ghide('mock:'+m.n)}).map(function(m){
   var dn=H.filter(function(h){return h.mockN===m.n}).sort(function(a,b){return (b.ts||0)-(a.ts||0)}),done=dn[0],used=locks[m.n],lk=isPaid(m.n)&&!buys[m.n],ready=!!m.lis,isP=pend&&pend.n===m.n&&!(done&&done.ts>=pend.ts);
   var st=isP?'⏳ Result is being prepared':(M.hasRun(m.n)?'⏸ In progress — you can continue':used?(done?'✅ Completed · Band '+bandTxt(done.band)+' · 🔒 locked':'🔒 Already used (one attempt)'):!ready?'🎧 Listening coming soon':(done?'Last result: Band '+bandTxt(done.band)+' · new attempt allowed':'One attempt only'));
   var cont=M.hasRun(m.n)&&!isP;var btn=isP?'Get my result':cont?'▶ Continue Mock Test':used?(done?'View Report':'Locked'):!ready?'Coming soon':lk?'Buy · ৳'+mprice(m.n):(done?'Start new attempt':'Start');
   var col=['#2563EB','#0F766E','#B45309','#BE185D','#7C3AED','#0891B2','#DC2626','#4F46E5','#15803D','#C2410C'][m.n-1];
   return '<div class="rcard" data-n="'+m.n+'" style="cursor:pointer"><div class="rimg" style="background:linear-gradient(135deg,'+col+',#0F172A);display:flex;align-items:center;justify-content:center"><span style="color:#fff;font-size:34px;font-weight:900;letter-spacing:1px">MOCK '+('0'+m.n).slice(-2)+'</span><span class="rbd">'+(isPaid(m.n)?(buys[m.n]?'✓ PURCHASED':'৳'+mprice(m.n)):'FREE')+'</span></div><div class="rbody"><h3>Full Mock Test '+('0'+m.n).slice(-2)+'</h3><div class="rtm">🎧 Listening · 📖 Reading · ✍️ Writing · 🎤 Speaking<br>⏱ about 3 hours · '+esc(st)+'</div><button class="btn f'+((lk&&!used&&ready)?' pmb':'')+'" type="button"'+((!isP&&!cont&&(!done&&used||!ready))?' disabled':'')+'>'+btn+'</button></div></div>'}).join('');
  s.innerHTML='<div class="in wide">'+A.head('Full Mock Tests','10 tests · exam conditions · AI result certificate')+'<div class="cd" style="font-size:13.5px;line-height:1.6">Each mock test has <b>Listening 32 min → Reading 60 min → Writing 60 min → 15 min break → Speaking</b>. Results appear only at the end, as a certificate. <b>Every mock test can be taken only once.</b></div><div class="rgrid">'+cards+'</div></div>';
  A.wireBack(s);
  A.$$('.rcard',s).forEach(function(c){c.onclick=function(){
   var n=+c.dataset.n,m=window.MOCKS[n-1],done=H.filter(function(h){return h.mockN===n}).sort(function(a,b){return (b.ts||0)-(a.ts||0)})[0];
   if(M.hasRun(n)&&!(pend&&pend.n===n)){M.continueRun();return}
   if(pend&&pend.n===n&&!(done&&done.ts>=pend.ts)){M.resume();return}
   if(done&&locks[n]){M.report(done);return}
   if(locks[n]){A.toast('This mock test is already used. Ask the admin to unlock it.');return}
   if(!m.lis){A.toast('Listening for this mock test will be added soon');return}
   if(isPaid(n)&&!buys[n]){window.IMExtras&&IMExtras.buyMock(n,mprice(n));return}
   M.start(n)}})
 };
 render([M.localLocks(),M.cachedBuys()]);
 Promise.all([M.locks(),M.buys()]).then(render).catch(function(){})};

/* ---------- start (name + passport) ---------- */
M.start=function(n){
 var u=null;try{u=window.IMAuth&&IMAuth.user&&IMAuth.user()}catch(e){}
 var nm=(u&&u.displayName)||'';
 window.__mockRun=true;
 setView('<b>Full Mock Test '+('0'+n).slice(-2)+'</b><button class="mkb o" id="mkcl" type="button" style="padding:6px 12px;color:#fff;border-color:#fff">✕</button>',
 '<div class="mkc"><h2>Before you begin</h2><div class="mkcd" style="display:flex;flex-direction:column;gap:10px"><label class="mkn">Full name (as it will appear on your certificate)</label><input class="mki" id="mkn" placeholder="Your name" value="'+esc(nm)+'"><label class="mkn">Passport number (anything you want to write)</label><input class="mki" id="mkp" placeholder="Passport number"></div>'+
 '<div class="mkwarn">⚠️ You can take this mock test <b>only ONCE</b>. After you start, it will be locked and cannot be taken a second time. Only the admin can unlock it again.</div>'+
 '<div class="mkcd mkn"><b style="color:inherit">Order:</b> Listening (32 min) → Reading (60 min) → Writing (60 min) → 15 minute break → Speaking. No result is shown between the modules. Your Writing and Speaking are marked by AI at the end. Use headphones, a quiet place and allow the microphone. <b>Do not close the app during the test.</b></div>'+
 '<button class="mkb" id="mkgo" type="button">Start Mock Test</button></div>');
 $('#mkcl').onclick=function(){closeAll()};
 $('#mkgo').onclick=function(){
  var name=$('#mkn').value.trim(),pp=$('#mkp').value.trim();
  if(!name||!pp){A.toast('Please write your name and passport number');return}
  var b=this;b.disabled=true;b.textContent='Checking…';
  M.locks().then(function(l){
   if(l[n]){closeAll();A.toast('This mock test is already used');return}
   return takeLock(n,name).then(function(){begin(n,name,pp)})})};
};

/* ---------- run ---------- */
var ORDER=['lis','rd','wr','brk','sp','grade'];
/* ---------- run persistence (leave / offline -> continue later) ---------- */
function runKey(){return 'im_mock_run_'+uid()}
function getRun(){try{return JSON.parse(localStorage.getItem(runKey())||'null')}catch(e){return null}}
function setRun(o){try{if(o)localStorage.setItem(runKey(),JSON.stringify(o));else localStorage.removeItem(runKey())}catch(e){}}
function saveRun(){if(!S||!S.n||S.step>=5)return;
 if(modOff==='rd'&&S.rdFrame){try{var sec=S.rdFrame.contentWindow.eval('typeof seconds!=="undefined"?seconds:null');if(sec!=null)S.rdleft=sec}catch(e){}}
 var left=S.left;if(modOff==='lis'&&S.lisp)left=S.lisp.left;if(modOff==='rd'&&S.rdleft!=null)left=S.rdleft;
 setRun({n:S.n,name:S.name,passport:S.passport,ph:ORDER[S.step],lis:S.lis,rd:S.rd,w1:S.w1,w2:S.w2,q1:S.q1,q2:S.q2,img1:S.img1,t2title:S.t2title,left:left,lisp:S.lisp||null,ts:Date.now()})}
var runIv=null;
function onLeave(){saveRun()}
function onVis(){if(document.hidden)saveRun()}
function onOff(){if(!S)return;saveRun();A.toast('No internet. Your mock test keeps running — answers are saved on your phone.')}
function startRunWatch(){stopRunWatch();runIv=setInterval(saveRun,3000);window.addEventListener('pagehide',onLeave);document.addEventListener('visibilitychange',onVis);window.addEventListener('offline',onOff)}
function stopRunWatch(){if(runIv){clearInterval(runIv);runIv=null}window.removeEventListener('pagehide',onLeave);document.removeEventListener('visibilitychange',onVis);window.removeEventListener('offline',onOff)}
M.hasRun=function(n){var r=getRun();return !!(r&&r.n===n&&r.ph&&r.ph!=='grade')};
M.continueRun=function(){var r=getRun();if(!r)return;
 window.__mockRun=true;
 S={n:r.n,cfg:window.MOCKS[r.n-1],name:r.name,passport:r.passport,start:r.ts,lis:r.lis,rd:r.rd,w1:r.w1||'',w2:r.w2||'',q1:r.q1,q2:r.q2,img1:r.img1,t2title:r.t2title,sp:null,step:ORDER.indexOf(r.ph),resume:{left:r.left,lisp:r.lisp}};
 window.removeEventListener('message',onmsg);window.addEventListener('message',onmsg);startRunWatch();
 go(r.ph)};
function begin(n,name,pp){
 var cfg=window.MOCKS[n-1];
 S={n:n,cfg:cfg,name:name,passport:pp,start:Date.now(),lis:null,rd:null,w1:'',w2:'',sp:null,step:0};
 window.removeEventListener('message',onmsg);window.addEventListener('message',onmsg);startRunWatch();
 go('lis')}
function go(ph){stopTimers();S.step=ORDER.indexOf(ph);if(!S.resume){S.left=null;S.lisp=null;S.rdleft=null;S.rdFrame=null}saveRun();({lis:phLis,rd:phRd,wr:phWr,brk:phBrk,sp:phSp,grade:phGrade})[ph]();S.resume=null}
function onmsg(e){var d=e.data;if(!d||!d.imaster||!S)return;
 if(d.imaster==='mockprog'&&modOff==='lis'){S.lisp={ans:d.ans,left:d.left,at:d.at};return}
 if(d.imaster==='mockmod'&&d.mod==='listening'&&modOff==='lis'){S.lis=d;go('rd')}
 else if(d.imaster==='result'&&modOff==='rd'){S.rd={band:Number(d.band)||0,correct:d.correct,total:d.total,items:d.items||{}};go('wr')}
 else if(d.imaster==='mockmod'&&d.mod==='speaking'&&modOff==='sp'){S.sp={transcript:d.transcript||[]};go('grade')}}
function frame(src,allow){var o=setView('','');var f=document.createElement('iframe');f.className='mkf';f.allow=allow||'autoplay';f.src=src;$('#mkbd').appendChild(f);return f}

/* Listening */
function phLis(){modOff='lis';try{fetch('reading/'+S.cfg.read).catch(function(){});if(!window.D_wr)loadScript('data/wr.js').catch(function(){})}catch(e){}var rs=S.resume&&S.resume.lisp;var f=frame(S.cfg.lis+'?a='+encodeURIComponent(S.cfg.audio)+'&v=1','autoplay');
 if(rs){S.lisp=rs;f.onload=function(){var n=0,iv=setInterval(function(){n++;try{f.contentWindow.postMessage({imaster:'mockrestore',ans:rs.ans,left:rs.left,at:rs.at},'*')}catch(e){}if(n>=3)clearInterval(iv)},700)}}}

/* Reading */
function phRd(){modOff='rd';
 var rsLeft=S.resume&&S.resume.left;var isRes=rsLeft!=null;
 if(!window.D_wr)loadScript('data/wr.js').catch(function(){});
 var f=frame('reading/'+S.cfg.read+'?mock=1','autoplay');S.rdFrame=f;f.style.visibility='hidden';var ld=document.createElement('div');ld.id='mkld';ld.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;font-weight:700;color:#475569';ld.innerHTML='<div class="mkspin"></div>Loading Reading…';$('#mkbd').appendChild(ld);
 f.onload=function(){
  var tries=0,started=false;
  var iv=setInterval(function(){tries++;
   try{var w=f.contentWindow,d=f.contentDocument;
    if(!started&&w.startTest&&w.eval('typeof TESTS!=="undefined"&&TESTS.length>0')){
     var st=d.createElement('style');st.textContent='#backBtn,#topHome,#navHome,#resultLibrary,.dash-sidebar,#timeModal{display:none!important}';d.head.appendChild(st);
     w.eval((isRes?"":"try{localStorage.removeItem('ielts_answers_'+TESTS[0].id);localStorage.removeItem('ielts_marks_'+TESTS[0].id)}catch(e){};")+"startTest(TESTS[0].id,"+(isRes?Math.max(1,Math.round(rsLeft))/60:60)+");");started=true}
    if(started){d.body.classList.add('im-started');var o=d.getElementById('imStart');if(o)o.remove();if(tries>2){f.style.visibility='';var l0=$('#mkld');if(l0)l0.remove()}if(tries>6)clearInterval(iv)}
   }catch(e){}
   if(tries>40){clearInterval(iv);f.style.visibility='';if(!started)A.toast('Reading could not start. Please reload the app.')}
  },250)}}

/* Writing */
function phWr(){if(!window.D_wr){setView('','<div class="mkc"><div class="mkcd" style="text-align:center">Loading Writing…</div></div>');loadScript('data/wr.js').then(phWr0).catch(function(){A.toast('Could not load Writing. Check internet.')});return}phWr0()}
function phWr0(){modOff='wr';
 var t1=window.MOCK_W1[S.cfg.t1],t2=window.D_wr.filter(function(x){return x.n===S.cfg.t2})[0];
 S.q1=t1.q;S.img1=t1.img;S.q2=t2.q;S.t2title=t2.t;
 var tab=1,cd;var wInit=(S.resume&&S.resume.left!=null)?Math.max(1,S.resume.left):3600;
 setView('<b>Writing</b><div class="mktabs" style="flex:2"><button data-t="1" class="on" type="button">Task 1</button><button data-t="2" type="button">Task 2</button></div><span class="tm" id="mktm">60:00</span><button class="mkb" id="mksub" type="button" style="padding:7px 12px;font-size:13.5px">Submit</button>',
 '<div class="mkw" id="mkw1"><div class="mkcd"><b>WRITING TASK 1</b><p class="mkn" style="color:inherit;font-size:14.5px">You should spend about 20 minutes on this task.</p><p style="line-height:1.65;font-size:15px">'+esc(t1.q)+'</p><img id="mkim" src="'+esc(t1.img)+'" alt="Task 1 chart"><p class="mkn">Write at least <b>150 words</b>. (Tap the picture to enlarge)</p></div><div class="mkcd"><textarea class="mkt" id="mkt1" placeholder="Write your Task 1 answer here…"></textarea><div class="mkn">Words: <b id="mkc1">0</b></div></div></div>'+
 '<div class="mkw" id="mkw2" hidden><div class="mkcd"><b>WRITING TASK 2</b><p class="mkn" style="color:inherit;font-size:14.5px">You should spend about 40 minutes on this task.</p><p style="line-height:1.7;font-size:15.5px">'+esc(t2.q)+'</p><p class="mkn">Write at least <b>250 words</b>.</p></div><div class="mkcd"><textarea class="mkt" id="mkt2" placeholder="Write your Task 2 answer here…"></textarea><div class="mkn">Words: <b id="mkc2">0</b></div></div></div>');
 var a1=$('#mkt1'),a2=$('#mkt2');a1.value=S.w1||'';a2.value=S.w2||'';
 function wc(t,c){var n=(t.value.trim().match(/\S+/g)||[]).length;$(c).textContent=n;S.w1=a1.value;S.w2=a2.value}
 a1.oninput=function(){wc(a1,'#mkc1')};a2.oninput=function(){wc(a2,'#mkc2')};
 document.querySelectorAll('#mkx .mktabs button').forEach(function(b){b.onclick=function(){tab=+b.dataset.t;document.querySelectorAll('#mkx .mktabs button').forEach(function(x){x.classList.toggle('on',x===b)});$('#mkw1').hidden=tab!==1;$('#mkw2').hidden=tab!==2;$('#mkbd').scrollTop=0}});
 $('#mkim').onclick=function(){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.92);overflow:auto;padding:10px';o.innerHTML='<img src="'+esc(t1.img)+'" style="width:200%;max-width:none;background:#fff">';o.onclick=function(){o.remove()};document.body.appendChild(o)};
 function finish(auto){cd&&cd.stop();S.w1=a1.value;S.w2=a2.value;if(auto)A.toast('Time is up! Writing submitted.');go('brk')}
 wc(a1,'#mkc1');wc(a2,'#mkc2');
 cd=countdown(wInit,function(l){var e=$('#mktm');if(!e)return;e.textContent=fmt(l);e.classList.toggle('red',l<=300)},function(){finish(true)});
 $('#mksub').onclick=function(){if(confirm('Submit Writing Task 1 and Task 2 now? You cannot come back.'))finish(false)}}

/* Break */
function phBrk(){modOff='brk';
 setView('<b>Break</b>','<div class="mkc" style="text-align:center;padding-top:50px"><h2>15 minutes break</h2><p class="mkn">Take a short rest. The Speaking test will start after the break.</p><div class="mkbig" id="mkbt">15:00</div><button class="mkb" id="mkskip" type="button">Skip break · Start Speaking</button></div>');
 var bInit=(S.resume&&S.resume.left!=null)?Math.max(1,S.resume.left):900;
 var cd=countdown(bInit,function(l){var e=$('#mkbt');if(e)e.textContent=fmt(l)},function(){go('sp')});
 $('#mkskip').onclick=function(){cd.stop();go('sp')}}

/* Speaking */
function phSp(){modOff='sp';
 setView('<b>Speaking · Mock Test</b><span class="mkn" style="color:#CBD5E1">Part 1 → 2 → 3</span>','');
 var f=document.createElement('iframe');f.className='mkf';f.allow='microphone; autoplay';f.style.cssText='position:absolute;inset:0;width:100%;max-width:560px;left:50%;transform:translateX(-50%);height:100%;border:0';f.src='data/speaking.html?mock='+S.cfg.cue;$('#mkbd').appendChild(f)}

/* ---------- grading ---------- */
function aiJSON(prompt,img,tries){
 tries=tries||4;var n=0;
 function one(){n++;return A.gem(prompt,img).then(function(r){return A.jparse(r)}).catch(function(e){if(n>=tries)throw e;return sleep(1500*n).then(one)})}
 return one()}
function wrPrompt(k,q,essay,hasImg){
 var c1=k===1?'Task Achievement':'Task Response';
 return 'You are a strict, accurate IELTS Writing Task '+k+' examiner. Question: "'+q+'"'+(hasImg?' (the chart/diagram image is attached; check the facts against it)':'')+'. Candidate answer:\n"""\n'+essay+'\n"""\nIf the answer is empty or under 20 words give band 0 to 1. Penalise under-length answers (Task 1 under 150 words, Task 2 under 250 words). Return ONLY JSON: {"overall":number,"criteria":[{"name":"'+c1+'","band":number,"note":"..."},{"name":"Coherence & Cohesion","band":number,"note":"..."},{"name":"Lexical Resource","band":number,"note":"..."},{"name":"Grammatical Range & Accuracy","band":number,"note":"..."}],"mistakes":[{"type":"Grammar|Spelling|Vocabulary|Punctuation|Cohesion","wrong":"exact words copied from the candidate answer","correct":"the corrected words","why":"one short Bengali sentence"}],"strengths":["short Bengali point"],"weaknesses":["short Bengali point"]}. List the 6 to 12 most important mistakes. Notes: 1-2 short sentences in simple Bengali with English terms kept. Bands in 0.5 steps; overall is the average of the four criteria rounded to the nearest 0.5.'}
function spPrompt(tr){
 return 'You are a strict, accurate IELTS Speaking examiner. Below is the transcript of a full Speaking test (Part 1, Part 2, Part 3) produced by speech-to-text, so judge pronunciation only roughly from word choice/clarity and say so in the note. If the candidate said almost nothing give very low bands. Return ONLY JSON: {"overall":number,"criteria":[{"name":"Fluency & Coherence","band":number,"note":"..."},{"name":"Lexical Resource","band":number,"note":"..."},{"name":"Grammatical Range & Accuracy","band":number,"note":"..."},{"name":"Pronunciation","band":number,"note":"..."}],"mistakes":[{"type":"Grammar|Vocabulary|Cohesion","wrong":"exact words copied from the candidate","correct":"corrected words","why":"one short Bengali sentence"}],"strengths":["short Bengali point"],"weaknesses":["short Bengali point"]}. Notes in 1-2 short simple Bengali sentences. Bands in 0.5 steps; overall = average of the four rounded to nearest 0.5.\n\nTRANSCRIPT:\n'+tr.join('\n')}
function words(t){return (String(t||'').trim().match(/\S+/g)||[]).length}
function empty(fbBand){return {overall:fbBand,criteria:[],mistakes:[],strengths:[],weaknesses:['Not enough text was written to be marked.']}}

function phGrade(){modOff='grade';stopRunWatch();setRun(null);
 setPend({n:S.n,name:S.name,passport:S.passport,lis:S.lis,rd:S.rd,w1:S.w1,w2:S.w2,q1:S.q1,q2:S.q2,img1:S.img1,t2title:S.t2title,sp:S.sp,cue:S.cfg.cue,ts:Date.now()});
 runGrade()}
M.resume=function(){var p=getPend();if(!p)return;window.__mockRun=true;S={n:p.n,cfg:window.MOCKS[p.n-1],name:p.name,passport:p.passport,lis:p.lis,rd:p.rd,w1:p.w1,w2:p.w2,q1:p.q1,q2:p.q2,img1:p.img1,t2title:p.t2title,sp:p.sp,start:p.ts};modOff='grade';runGrade()};
function runGrade(){
 var st={w1:0,w2:0,sp:0},res={};
 function paint(err){
  function row(k,t){var s=st[k];return '<div class="mkst"><i>'+(s===2?'✅':s===-1?'⚠️':'')+'</i>'+(s===0||s===1?'<div class="mkspin"></div>':'')+'<span>'+t+'</span></div>'}
  setView('<b>Preparing your result</b>','<div class="mkc" style="padding-top:40px"><h2>Your result is being prepared…</h2><p class="mkn">Our AI examiner is marking your Writing and Speaking. This can take 1–2 minutes. Please do not close the app.</p><div class="mkcd"><div class="mkst"><i>✅</i><span>Listening and Reading checked</span></div>'+row('w1','Marking Writing Task 1')+row('w2','Marking Writing Task 2')+row('sp','Marking Speaking')+'</div>'+(err?'<div class="mkwarn">'+esc(err)+'</div><button class="mkb" id="mkre" type="button">Try again</button>':'')+'</div>');
  var b=$('#mkre');if(b)b.onclick=function(){runGrade()}}
 paint();
 function job(k,fn,fallback){
  if(res[k])return Promise.resolve();
  st[k]=1;paint();
  return fn().then(function(j){res[k]=j;st[k]=2;paint()}).catch(function(e){st[k]=-1;paint();throw e})}
 var wc1=words(S.w1),wc2=words(S.w2),trans=(S.sp&&S.sp.transcript)||[],spOK=trans.filter(function(x){return /^Candidate:/.test(x)}).length>0;
 function sequence(){
  return A.imgData(S.img1).catch(function(){return null}).then(function(img){
   return job('w1',function(){return wc1<20?Promise.resolve(empty(0)):aiJSON(wrPrompt(1,S.q1,S.w1,!!img),img)})
   .then(function(){return job('w2',function(){return wc2<20?Promise.resolve(empty(0)):aiJSON(wrPrompt(2,S.q2,S.w2,false))})})
   .then(function(){return job('sp',function(){return !spOK?Promise.resolve(empty(0)):aiJSON(spPrompt(trans))})})})}
 sequence().then(function(){finishResult(res)}).catch(function(e){var again=function(){window.removeEventListener('online',again);if(modOff==='grade')runGrade()};window.addEventListener('online',again);paint('The AI is busy right now ('+(e&&e.message||'error')+'). Your answers are saved. It will retry automatically when the internet is back, or press "Try again".')})}

function critAvg(j){var c=(j.criteria||[]).map(function(x){return Number(x.band)}).filter(function(x){return !isNaN(x)});return c.length?roundBand(c.reduce(function(a,b){return a+b},0)/c.length):Number(j.overall)||0}
function finishResult(res){
 var l=S.lis||{total:0,band:0,detail:{},byPart:{}},r=S.rd||{band:0,correct:0,total:40,items:{}};
 var b1=critAvg(res.w1),b2=critAvg(res.w2),bs=critAvg(res.sp);
 var bw=roundBand((b1+2*b2)/3),bl=Number(l.band)||0,br=Number(r.band)||0;
 var overall=roundBand((bl+br+bw+bs)/4);
 var date=Date.now();
 var rec={mod:'Mock',title:'Mock Test '+('0'+S.n).slice(-2),sub:'Full Mock Test',band:overall,mockN:S.n,ts:date,
  mock:{name:S.name,passport:S.passport,date:date,bands:{l:bl,r:br,w:bw,s:bs,o:overall},
   lis:{total:l.total,wrong:l.wrong,skip:l.skip,byPart:l.byPart,detail:l.detail,band:bl},
   rd:{correct:r.correct,total:r.total,items:r.items,band:br},
   w1:{q:S.q1,img:S.img1,essay:S.w1,fb:res.w1,band:b1},w2:{q:S.q2,title:S.t2title,essay:S.w2,fb:res.w2,band:b2},
   sp:{transcript:(S.sp&&S.sp.transcript)||[],fb:res.sp,band:bs}}};
 A.addHist(rec);setPend(null);
 var saved=A.hist().filter(function(h){return h.mod==='Mock'&&h.mockN===S.n})[0]||rec;
 sendMail(saved).then(function(r){saved.mock.email=r;});
 window.__mockRun=false;modOff=null;
 M.report(saved,false,true)}

/* ---------- certificate + report ---------- */
function certHTML(h){var m=h.mock,b=m.bands,d=new Date(m.date);
 return '<div class="mkcert"><div class="ch"><div><b>IELTS MASTER</b><div style="font-size:11.5px;color:#64748B;font-weight:700;letter-spacing:.3px">ieltsmaster.github.io</div></div><span>MOCK TEST</span></div><h3>TEST REPORT FORM</h3><div class="cn">'+esc(m.name)+'</div><div class="cr"><div>Passport / ID<b>'+esc(m.passport)+'</b></div><div>Test date<b>'+d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+'</b></div><div>Test<b>Full Mock Test '+('0'+h.mockN).slice(-2)+'</b></div></div>'+
 '<div class="cg"><div><small>LISTENING</small><b>'+bandTxt(b.l)+'</b></div><div><small>READING</small><b>'+bandTxt(b.r)+'</b></div><div><small>WRITING</small><b>'+bandTxt(b.w)+'</b></div><div><small>SPEAKING</small><b>'+bandTxt(b.s)+'</b></div></div>'+
 '<div class="co"><span style="font-weight:800;letter-spacing:1px">OVERALL BAND SCORE</span><b>'+bandTxt(b.o)+'</b></div><div class="cf">This is a practice mock test result generated by IELTS Master with AI marking. It is not an official IELTS certificate.</div></div>'}
function qrows(items,kind){
 return Object.keys(items).sort(function(a,b){return a-b}).map(function(k){var it=items[k],ok=kind==='l'?it.correct:it.ok,yours=kind==='l'?(Array.isArray(it.user)?it.user.join(', '):it.user):it.yours,ans=kind==='l'?(Array.isArray(it.key)?it.key.join(' / '):it.key):(it.show||it.ans);
  return '<div class="mkrow"><div class="mkq '+(ok?'ok':'no')+'">'+k+'</div><div><div>Your answer: <b>'+esc(yours||'— (no answer)')+'</b></div>'+(ok?'<div style="color:#16A34A;font-weight:700">Correct ✓</div>':'<div>Correct answer: <b style="color:#16A34A">'+esc(ans)+'</b></div>')+'</div></div>'}).join('')}
function lisItems(d){var o={};for(var q=1;q<=40;q++)if(d[q])o[q]=d[q];return o}
M.report=function(h,adm,fresh){
 var m=h.mock;if(!m){A.toast('Report not available');return}
 window.__mockRun=false;
 var tabs=[['s','Summary'],['l','Listening'],['r','Reading'],['w1','Writing 1'],['w2','Writing 2'],['sp','Speaking']],cur='s';
 function body(){
  var x='';
  if(cur==='s'){
   x=certHTML(h)+'<div class="mkcd"><b>About this mock test</b><p class="mkn" style="color:inherit;line-height:1.7;margin:6px 0 0">Listening: '+m.lis.total+'/40 · Reading: '+m.rd.correct+'/'+m.rd.total+' · Writing Task 1 band '+bandTxt(m.w1.band)+' · Task 2 band '+bandTxt(m.w2.band)+' · Speaking band '+bandTxt(m.sp.band)+'. Writing counts Task 2 twice as much as Task 1. Overall is the average of the four modules.</p></div>'+'<button class="mkb" id="mkdl" type="button">⬇ Download certificate (image)</button>'+(m.email?'<div class="mkn">📧 '+esc(m.email)+'</div>':'')+(fresh?'<div class="mkn" style="text-align:center">This result is saved in My Results. Tap “Report Details” tabs above to see every answer.</div>':'')}
  if(cur==='l')x='<div class="mkcd"><b>Listening · '+m.lis.total+' / 40 · Band '+bandTxt(m.lis.band)+'</b><div class="mkn">Part 1: '+(m.lis.byPart[1]||0)+'/10 · Part 2: '+(m.lis.byPart[2]||0)+'/10 · Part 3: '+(m.lis.byPart[3]||0)+'/10 · Part 4: '+(m.lis.byPart[4]||0)+'/10</div></div><div class="mkcd">'+qrows(lisItems(m.lis.detail||{}),'l')+'</div>';
  if(cur==='r')x='<div class="mkcd"><b>Reading · '+m.rd.correct+' / '+m.rd.total+' · Band '+bandTxt(m.rd.band)+'</b></div><div class="mkcd">'+qrows(m.rd.items||{},'r')+'</div>';
  if(cur==='w1'||cur==='w2'){var w=m[cur];x='<div class="mkcd"><b>Writing Task '+cur.slice(1)+' · Band '+bandTxt(w.band)+'</b><p class="mkn" style="color:inherit;line-height:1.6">'+esc(w.q)+'</p>'+(w.img?'<img src="'+esc(w.img)+'" style="max-width:100%;border-radius:10px">':'')+'</div><div class="mkcd"><b>Your answer</b><div style="white-space:pre-wrap;line-height:1.7;font-size:14.5px;margin-top:6px">'+esc(w.essay||'(no answer)')+'</div></div>'+(w.fb&&w.fb.criteria&&w.fb.criteria.length?A.fbHTML(w.fb,w.essay):'<div class="mkcd mkn">No detailed feedback (answer was too short).</div>')}
  if(cur==='sp'){var s=m.sp;x='<div class="mkcd"><b>Speaking · Band '+bandTxt(s.band)+'</b></div>'+(s.fb&&s.fb.criteria&&s.fb.criteria.length?A.fbHTML(s.fb,(s.transcript||[]).filter(function(t){return /^Candidate:/.test(t)}).map(function(t){return t.replace(/^Candidate:\s*/,'')}).join('\n')):'<div class="mkcd mkn">No detailed feedback (nothing was recorded).</div>')+'<div class="mkcd"><b>Full transcript</b><div style="white-space:pre-wrap;line-height:1.7;font-size:14px;margin-top:6px">'+esc((s.transcript||[]).join('\n\n'))+'</div></div>'}
  return x}
 function draw(){
  setView('<b>'+esc(h.title)+' · Result</b><button class="mkb o" id="mkcl" type="button" style="padding:6px 14px;color:#fff;border-color:#fff">Close</button>','<div class="mkc"><div class="mktabs" style="position:sticky;top:0;z-index:2;background:var(--bg,#F4F6FB);padding:4px 0;overflow:auto">'+tabs.map(function(t){return '<button type="button" data-t="'+t[0]+'" class="'+(t[0]===cur?'on':'')+'" style="'+(t[0]===cur?'background:#0F172A;color:#fff':'background:#E2E8F0;color:#334155')+';white-space:nowrap;padding:9px 12px">'+t[1]+'</button>'}).join('')+'</div>'+body()+'</div>');
  $('#mkcl').onclick=function(){closeAll();if(fresh){A.show('history',false)}};
  var dl=$('#mkdl');if(dl)dl.onclick=function(){downloadCert(h)};
  document.querySelectorAll('#mkx .mktabs button').forEach(function(b){b.onclick=function(){cur=b.dataset.t;draw()}})}
 draw()};


function downloadCert(h){
 var m=h.mock,b=m.bands,W=1080,H=1380,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
 var F='system-ui,-apple-system,"Segoe UI","Noto Sans Bengali",Arial,sans-serif';
 x.fillStyle='#fff';x.fillRect(0,0,W,H);
 x.strokeStyle='#B91C1C';x.lineWidth=4;x.strokeRect(30,30,W-60,H-60);x.lineWidth=2;x.strokeRect(42,42,W-84,H-84);
 x.fillStyle='rgba(185,28,28,.06)';x.save();x.translate(W/2,H/2);x.rotate(-0.42);x.font='900 190px '+F;x.textAlign='center';x.fillText('MOCK TEST',0,60);x.restore();
 x.textAlign='left';x.fillStyle='#0F172A';x.font='900 66px '+F;x.fillText('IELTS MASTER',90,150);
 x.fillStyle='#64748B';x.font='700 30px '+F;x.fillText('ieltsmaster.github.io',90,196);
 x.fillStyle='#B91C1C';rr(x,W-340,105,250,64,10);x.fill();x.fillStyle='#fff';x.font='800 28px '+F;x.textAlign='center';x.fillText('MOCK TEST',W-215,148);
 x.fillStyle='#0F172A';x.fillRect(90,225,W-180,5);
 x.textAlign='left';x.fillStyle='#475569';x.font='800 30px '+F;x.fillText('TEST REPORT FORM',90,300);
 x.fillStyle='#0F172A';var nm=m.name;x.font='900 80px '+F;while(x.measureText(nm).width>W-180&&nm.length>3){x.font='900 '+(parseInt(x.font.match(/\d+/)[0])-4)+'px '+F}x.fillText(nm,90,400);
 x.fillStyle='#475569';x.font='600 30px '+F;x.fillText('Passport / ID',90,480);x.fillText('Test date',400,480);x.fillText('Test',740,480);
 x.fillStyle='#0F172A';x.font='800 38px '+F;x.font='800 34px '+F;x.fillText(m.passport,90,530);x.fillText(new Date(m.date).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),400,530);x.fillText('Mock Test '+('0'+h.mockN).slice(-2),740,530);
 var items=[['LISTENING',b.l],['READING',b.r],['WRITING',b.w],['SPEAKING',b.s]],bw=(W-180-3*20)/4;
 items.forEach(function(it,i){var bx=90+i*(bw+20);x.strokeStyle='#CBD5E1';x.lineWidth=3;rr(x,bx,640,bw,230,18);x.stroke();x.textAlign='center';x.fillStyle='#475569';x.font='800 26px '+F;x.fillText(it[0],bx+bw/2,700);x.fillStyle='#0F172A';x.font='900 100px '+F;x.fillText(bandTxt(it[1]),bx+bw/2,825)});
 x.fillStyle='#0F172A';rr(x,90,910,W-180,200,20);x.fill();x.textAlign='left';x.fillStyle='#fff';x.font='800 40px '+F;x.fillText('OVERALL BAND SCORE',130,1025);x.textAlign='right';x.font='900 130px '+F;x.fillText(bandTxt(b.o),W-130,1050);
 x.textAlign='center';x.fillStyle='#64748B';x.font='500 26px '+F;x.fillText('Practice mock test result generated by IELTS Master with AI marking.',W/2,1200);x.fillText('Not an official IELTS certificate.',W/2,1240);
 x.fillStyle='#0F172A';x.font='800 30px '+F;x.fillText('ieltsmaster.github.io',W/2,1300);
 c.toBlob(function(bl){var a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='IELTS-Master-Mock-'+h.mockN+'-Certificate.png';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},2000)},'image/png')}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
/* ---------- email (EmailJS, free plan) ---------- */
function sendMail(h){
 var C=window.IMCfg||{},E=C.emailjs||{},m=h.mock,to='';
 try{to=(window.IMAuth&&IMAuth.email&&IMAuth.email())||''}catch(e){}
 if(!E.pub||!E.service||!E.template)return Promise.resolve('Email is not set up yet (admin must add EmailJS keys).');
 if(!to)return Promise.resolve('No email address on this account.');
 var b=m.bands,dt=new Date(m.date).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
 function bx(l,v){return '<td style="width:25%;padding:4px"><div style="border:2px solid #CBD5E1;border-radius:10px;text-align:center;padding:12px 2px"><div style="font-size:11px;font-weight:800;color:#475569;letter-spacing:.5px">'+l+'</div><div style="font-size:30px;font-weight:900;color:#0F172A">'+v+'</div></div></td>'}
 var html='<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;background:#fff;border:4px double #B91C1C;border-radius:6px;padding:22px 18px;color:#0F172A"><table style="width:100%;border-bottom:3px solid #0F172A;margin-bottom:14px"><tr><td style="padding-bottom:10px"><div style="font-size:24px;font-weight:900">IELTS MASTER</div><div style="font-size:12px;font-weight:700;color:#64748B">ieltsmaster.github.io</div></td><td style="text-align:right;vertical-align:top"><span style="background:#B91C1C;color:#fff;font-size:11px;font-weight:800;letter-spacing:1.5px;padding:5px 10px;border-radius:4px">MOCK TEST</span></td></tr></table>'+
 '<div style="font-size:13px;font-weight:700;letter-spacing:2px;color:#475569">TEST REPORT FORM</div><div style="font-size:28px;font-weight:900;margin:2px 0 12px">'+esc(m.name)+'</div><table style="width:100%;font-size:13px;color:#334155;margin-bottom:14px"><tr><td>Passport / ID<br><b style="font-size:15px;color:#0F172A">'+esc(m.passport)+'</b></td><td>Test date<br><b style="font-size:15px;color:#0F172A">'+dt+'</b></td><td>Test<br><b style="font-size:15px;color:#0F172A">Full Mock Test '+('0'+h.mockN).slice(-2)+'</b></td></tr></table>'+
 '<table style="width:100%;border-collapse:collapse"><tr>'+bx('LISTENING',bandTxt(b.l))+bx('READING',bandTxt(b.r))+bx('WRITING',bandTxt(b.w))+bx('SPEAKING',bandTxt(b.s))+'</tr></table>'+
 '<table style="width:100%;background:#0F172A;border-radius:8px;margin-top:12px"><tr><td style="color:#fff;font-weight:800;letter-spacing:1px;padding:14px 16px;font-size:15px">OVERALL BAND SCORE</td><td style="color:#fff;font-weight:900;font-size:38px;text-align:right;padding:8px 16px">'+bandTxt(b.o)+'</td></tr></table>'+
 '<p style="font-size:14px;color:#334155;line-height:1.6;margin:16px 0 4px">Dear '+esc(m.name)+', congratulations on completing <b>Full Mock Test '+('0'+h.mockN).slice(-2)+'</b>! You finished Listening, Reading, Writing and Speaking under exam conditions. Listening: '+m.lis.total+'/40 · Reading: '+m.rd.correct+'/'+m.rd.total+' · Writing Task 1: '+bandTxt(m.w1.band)+' · Task 2: '+bandTxt(m.w2.band)+'.</p><p style="font-size:13.5px;color:#334155;line-height:1.6;margin:4px 0">Open the app → My Results → Report Details to see every answer, mistake and AI feedback. In the app you can also download this certificate as an image.</p><p style="font-size:11px;color:#64748B;text-align:center;margin:12px 0 0">Practice result with AI marking — not an official IELTS certificate.<br><a href="https://ieltsmaster.github.io" style="color:#2563EB">ieltsmaster.github.io</a></p></div>';
 return fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({service_id:E.service,template_id:E.template,user_id:E.pub,template_params:{to_email:to,to_name:m.name,subject:'Your IELTS Master Mock Test '+('0'+h.mockN).slice(-2)+' result – Overall Band '+bandTxt(b.o),message_html:html,overall:bandTxt(b.o),listening:bandTxt(b.l),reading:bandTxt(b.r),writing:bandTxt(b.w),speaking:bandTxt(b.s)}})}).then(function(r){return r.ok?'Result emailed to '+to:'Email could not be sent ('+r.status+').'}).catch(function(){return 'Email could not be sent (network).'})}
})();
