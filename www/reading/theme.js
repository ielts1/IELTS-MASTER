/* IELTS Master - Reading test UI layer (bottom bar, start card, result report). Test logic untouched. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var G=function(c){try{return (0,eval)(c)}catch(e){return null}};
var tv=$('#testView'),qp=$('#questionsPane');if(!tv||!qp)return;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* ---------- test name ---------- */
var m=location.pathname.match(/(full-)?test-0*(\d+)/);
var TN=m?((m[1]?'Full Test ':'Test ')+m[2]):'Reading Test';
var isFull=!!(m&&m[1]);
var ta=$('.top-actions');if(ta){var nm=document.createElement('span');nm.className='im-name';nm.textContent=TN;ta.appendChild(nm)}
/* ---------- bottom bar ---------- */
var pal=document.createElement('div');pal.className='im-pal';pal.id='imPal';pal.innerHTML='<div class="im-pal-parts"></div><div class="im-pal-in"></div><div class="im-pal-act"></div>';document.body.appendChild(pal);
var sub=$('.submit-top');if(sub){sub.textContent='Submit';$('.im-pal-act',pal).appendChild(sub)}
var items=[],parts=null,answeredMap={};
function curId(){return G('current&&current.id')}
function loadStore(){var id=curId();if(!id)return {};try{return JSON.parse(localStorage.getItem('ielts_answers_'+id)||'{}')||{}}catch(e){return {}}}
function groupOf(n){var r=null;$$('#questions .qgroup').forEach(function(g){var h=$('h2',g);var m=h&&h.textContent.match(/(\d+)\D+(\d+)/);if(m&&n>=+m[1]&&n<=+m[2])r={el:g,s:+m[1],e:+m[2]}});return r}
function domAnswered(n){
 var els=$$('#questionsPane [data-q="'+n+'"]');var found=false;
 if(!els.length&&!$$('input[name="q-'+n+'"]').length){var g=groupOf(n);if(!g)return false;var c=0;$$('input,select,textarea',g.el).forEach(function(i){if(i.type==='radio'||i.type==='checkbox'){if(i.checked)c++}else if((i.value||'').trim()!=='')c++});return c>(n-g.s)}
 els.forEach(function(el){var ins=el.matches('input,select,textarea')?[el]:$$('input,select,textarea',el);ins.forEach(function(i){if(i.type==='radio'||i.type==='checkbox'){if(i.checked)found=true}else if((i.value||'').trim()!=='')found=true})});
 $$('input[name="q-'+n+'"]').forEach(function(i){if(i.checked)found=true});
 return found}
function build(){
 var qs=G('current&&current.questions&&current.questions.map(function(q){return q.number})')||[];
 parts=G('current&&current.parts&&current.parts.map(function(p){return [p.start,p.end]})');
 items=qs;
 $('.im-pal-in',pal).innerHTML=qs.map(function(n){return '<button type="button" data-n="'+n+'">'+n+'</button>'}).join('');
 var pp=$('.im-pal-parts',pal);
 pp.innerHTML=parts?parts.map(function(p,i){return '<button type="button" data-p="'+i+'">P'+(i+1)+'</button>'}).join(''):'';
 pp.style.display=parts?'':'none';
 upd()}
function upd(){
 if(!items.length)return;
 var store=loadStore(),ap=G('typeof activePart!=="undefined"?activePart:0')||0,done=0;
 items.forEach(function(n){var a=false;var inPart=!parts||(parts[ap]&&n>=parts[ap][0]&&n<=parts[ap][1]);
  a=inPart?domAnswered(n):!!String(store[n]==null?'':store[n]).trim();
  if(a)done++;var b=$('.im-pal-in [data-n="'+n+'"]',pal);if(b)b.classList.toggle('ok',a)});
 $$('.im-pal-parts button',pal).forEach(function(b){b.classList.toggle('on',+b.getAttribute('data-p')===ap)});
 document.body.style.setProperty('--prog',done/items.length*100);
 var vis=!tv.classList.contains('hidden');pal.style.display=vis?'':'none';document.body.classList.toggle('im-test',vis);
 var rv=$('#resultView');document.body.classList.toggle('im-res',!!rv&&!rv.classList.contains('hidden'))}
function goN(n){
 var pi=-1;if(parts)parts.forEach(function(p,i){if(n>=p[0]&&n<=p[1])pi=i});
 var ap=G('typeof activePart!=="undefined"?activePart:0')||0,delay=0;
 if(parts&&pi>=0&&pi!==ap){var tb=$('.part-tab[data-part="'+pi+'"]');if(tb)tb.click();delay=200}
 setTimeout(function(){var el=$('#questionsPane [data-q="'+n+'"]')||$('input[name="q-'+n+'"]');if(el){var q=el.closest('.question')||el;q.scrollIntoView({behavior:'smooth',block:'start'})}else{var g=groupOf(n);if(g)g.el.scrollIntoView({behavior:'smooth',block:'start'})}},delay)}
pal.onclick=function(e){var b=e.target.closest('button');if(!b||b.classList.contains('submit-top'))return;
 if(b.hasAttribute('data-n'))goN(+b.getAttribute('data-n'));
 else if(b.hasAttribute('data-p')){var tb=$('.part-tab[data-part="'+b.getAttribute('data-p')+'"]');if(tb)tb.click();setTimeout(function(){var pq=$('#passagePane');if(pq)pq.scrollTop=0},150)}};
var io=null;function watch(){if(io)io.disconnect();if(!('IntersectionObserver' in window))return;io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var n=e.target.getAttribute('data-q');$$('.im-pal-in button',pal).forEach(function(b){b.classList.toggle('cur',b.getAttribute('data-n')===n)});var cb=$('.im-pal-in [data-n="'+n+'"]',pal);if(cb)try{var bx=cb.parentNode;bx.scrollLeft=cb.offsetLeft-bx.clientWidth/2+cb.offsetWidth/2}catch(_){}}})},{root:qp,rootMargin:'0px 0px -65% 0px'});$$('#questionsPane [data-q]').forEach(function(el){if(el.matches('.question,[class*=question],input,select')||true)io.observe(el)})}
['input','change','click'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(upd,40)},true)});
var t0=null;new MutationObserver(function(){clearTimeout(t0);t0=setTimeout(function(){if(!items.length)build();watch();upd()},150)}).observe(qp,{childList:true,subtree:true});
setInterval(function(){if(!items.length&&G('typeof current!=="undefined"&&current&&current.questions'))build();upd()},1200);
/* ---------- start card ---------- */
var tm=$('#timeModal'),sel=null;
function nameOf(){try{var n=JSON.parse(localStorage.getItem('im_name')||'""');return n||''}catch(e){return ''}}
function initStart(){
 var box=$('.time-modal',tm);if(!box)return;
 if(!$('.im-hello',box)){
  var h=document.createElement('div');h.className='im-hello';box.insertBefore(h,box.firstChild);
  var lb=document.createElement('div');lb.className='im-lbl';lb.textContent='সময় বেছে নিন';var opts=$('.time-options',box);box.insertBefore(lb,opts);
  var go=document.createElement('button');go.type='button';go.className='im-go';go.textContent='Start Test →';box.insertBefore(go,opts.nextSibling);
  go.onclick=function(){if(!sel)return;window.__imGo=true;window.__imT0=Date.now();sel.click();window.__imGo=false}}
 var n=nameOf();$('.im-hello',box).innerHTML='<span class="im-av">'+esc((n||'S').charAt(0).toUpperCase())+'</span><div><small>'+(n?'Welcome, '+esc(n):'Welcome')+'</small><b>'+esc(TN)+'</b></div>';
 var vis=$$('.time-option',box).filter(function(b){return b.style.display!=='none'});
 sel=vis.filter(function(b){return b.dataset.minutes==='60'})[0]||vis.filter(function(b){return b.dataset.minutes==='20'})[0]||vis[0]||null;
 $$('.time-option',box).forEach(function(b){b.classList.toggle('pick',b===sel)})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.time-option');if(!b||window.__imGo)return;e.preventDefault();e.stopImmediatePropagation();sel=b;$$('.time-option').forEach(function(x){x.classList.toggle('pick',x===b)})},true);
if(tm)new MutationObserver(function(){if(!tm.classList.contains('hidden'))setTimeout(initStart,0)}).observe(tm,{attributes:true,attributeFilter:['class']});
if(tm&&!tm.classList.contains('hidden'))setTimeout(initStart,50);
/* ---------- result report ---------- */
var rv=$('#resultView'),building=false;
function pretty(t){return String(t||'').replace(/_/g,' ').replace(/\b\w/g,function(c){return c.toUpperCase()})}
function ring(b){var p=Math.max(0,Math.min(1,(b-1)/8)),C=2*Math.PI*44;return '<svg viewBox="0 0 100 100" width="104" height="104"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--rl)" stroke-width="7"/><circle cx="50" cy="50" r="44" fill="none" stroke="#2563EB" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+(C*p).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/></svg>'}
function buildResult(){
 if(building)return;building=true;
 try{
  var rev=$$('#review .review-item');if(!rev.length){building=false;return}
  var rows=rev.map(function(el){var d=$$(':scope>div',el);var st=d[0],ok=st.classList.contains('correct');var num=+(st.textContent.match(/(\d+)/)||[0,0])[1];
   var y=(d[1]?d[1].textContent.replace(/^\s*Your answer:\s*/i,''):'').trim(),c=(d[2]?d[2].textContent.replace(/^\s*Correct answer:\s*/i,''):'').trim();
   return {n:num,ok:ok,skip:/^not answered$/i.test(y),y:y,c:c}});
  var total=rows.length,corr=rows.filter(function(r){return r.ok}).length,skip=rows.filter(function(r){return r.skip}).length,wrong=total-corr-skip;
  var band=((($('#score')||{}).textContent||'').match(/([\d.]+)/)||[0,'—'])[1];
  var groups=G('current&&current.groups&&current.groups.map(function(g){return {s:g.start,e:g.end,t:g.title,q:g.questionType}})')||[{s:1,e:total,t:'Questions',q:''}];
  var pts=G('current&&current.parts&&current.parts.map(function(p){return {s:p.start,e:p.end}})');
  var el=window.__imT0?Math.max(1,Math.round((Date.now()-window.__imT0)/1000)):0;
  var tstr=el?(el>=120?Math.round(el/60)+' min':(el>=60?'1 min '+(el-60)+' sec':el+' sec')):'—';
  var weak=null,wv=0;groups.forEach(function(g){var w=rows.filter(function(r){return r.n>=g.s&&r.n<=g.e&&!r.ok}).length;if(w>wv){wv=w;weak=g}});
  var msg=!wv?'Excellent! Every answer was correct.':pretty(weak.q||weak.t)+' is where most marks slipped.';
  var byP='';if(pts)byP='<div class="im-h">By passage</div><div class="im-pass">'+pts.map(function(p,i){var t=0,c=0;rows.forEach(function(r){if(r.n>=p.s&&r.n<=p.e){t++;if(r.ok)c++}});var f=t?c/t:0;var col=f>=.7?'#16A34A':f>=.45?'#F59E0B':'#2563EB';return '<div class="im-pc"><div>Passage '+(i+1)+'</div><b>'+c+' / '+t+'</b><i><u style="width:'+(f*100)+'%;background:'+col+'"></u></i></div>'}).join('')+'</div>';
  var box=$('#imRes');if(!box){box=document.createElement('div');box.id='imRes';rv.insertBefore(box,rv.firstChild)}
  box.innerHTML='<div class="im-rh"><b>'+esc(TN)+' — Report</b></div>'+
  '<div class="im-hero"><div class="im-ring">'+ring(+band||1)+'<span><b>'+esc(band)+'</b><small>Band score</small></span></div><div class="im-ht"><div class="im-chips"><span class="c1">Reading</span><span>'+(isFull?'Practice · Full test':'Practice · Single test')+'</span></div><h2>Test complete</h2><p>'+esc(msg)+'</p></div></div>'+
  '<div class="im-stats"><div><small>Correct</small><b>'+corr+'<em> / '+total+'</em></b></div><div><small>Accuracy</small><b>'+Math.round(corr/total*100)+'%</b></div><div><small>Time</small><b>'+esc(tstr)+'</b></div></div>'+
  '<div class="im-act" id="imAct"></div>'+byP+
  '<div class="im-h">Answer review</div><div class="im-flt"><button data-f="all" class="on">All <em>'+total+'</em></button><button data-f="ok">Correct <em>'+corr+'</em></button><button data-f="bad">Wrong <em>'+wrong+'</em></button><button data-f="skip">Skipped <em>'+skip+'</em></button></div><div id="imList"></div>';
  var act=$('#imAct',box);var rb=$('#reviewBtn'),hb=$('#resultLibrary');if(rb){rb.textContent='📝 Detailed Report';act.appendChild(rb)}if(hb){act.appendChild(hb)}
  function paint(f){var h='';groups.forEach(function(g){var rs=rows.filter(function(r){return r.n>=g.s&&r.n<=g.e&&(f==='all'||(f==='ok'&&r.ok)||(f==='bad'&&!r.ok&&!r.skip)||(f==='skip'&&r.skip))});if(!rs.length)return;var gc=rows.filter(function(r){return r.n>=g.s&&r.n<=g.e&&r.ok}).length,gt=rows.filter(function(r){return r.n>=g.s&&r.n<=g.e}).length;
   h+='<div class="im-g"><div class="im-gh"><div><b>'+esc(g.t||'Questions')+'</b><small>'+esc(pretty(g.q))+'</small></div><span>'+gc+' of '+gt+'</span></div>'+rs.map(function(r){return '<div class="im-r '+(r.ok?'ok':r.skip?'sk':'bad')+'"><div class="im-rt"><b>'+r.n+'</b><span>'+(r.ok?'✓ Correct':r.skip?'Skipped':'✕ Wrong')+'</span></div><div class="im-rb"><div><small>YOUR ANSWER</small><p'+(r.ok?'':' class="x"')+'>'+esc(r.skip?'—':r.y)+'</p></div><div><small>CORRECT ANSWER</small><p>'+esc(r.c)+'</p></div></div></div>'}).join('')+'</div>'});
   $('#imList',box).innerHTML=h||'<div class="im-empty">কিছু নেই</div>'}
  paint('all');$$('.im-flt button',box).forEach(function(b){b.onclick=function(){$$('.im-flt button',box).forEach(function(x){x.classList.toggle('on',x===b)});paint(b.dataset.f)}});
 }catch(e){console.error('report',e)}
 building=false}
if(rv){new MutationObserver(function(){if(!rv.classList.contains('hidden'))setTimeout(buildResult,60);upd()}).observe(rv,{attributes:true,attributeFilter:['class']});
 new MutationObserver(function(){if(!rv.classList.contains('hidden')&&!building)setTimeout(buildResult,60)}).observe($('#review')||rv,{childList:true})}
build();
})();
