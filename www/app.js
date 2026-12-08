(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LS={get:function(k,d){try{var v=localStorage.getItem('im_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem('im_'+k,JSON.stringify(v))}catch(e){}try{window.IMSync&&IMSync.dirty(k)}catch(e){}}};
function getKey(){try{return localStorage.getItem('ielts_gkey')||''}catch(e){return ''}}
function setKey(v){try{localStorage.setItem('ielts_gkey',v)}catch(e){}}
var MODEL_DEF='gemini-3.8-flash';
var ORDER=['home','learn','practice','progress','history','settings'];
var NOTAB=['speaking'];
var cur={id:'home',fn:null,tab:0},stack=[];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function md(s){return esc(s).replace(/\*\*([\s\S]+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
function toast(m){var t=document.createElement('div');t.textContent=m;t.style.cssText='position:fixed;left:50%;bottom:100px;transform:translateX(-50%);background:#0F172A;color:#fff;padding:10px 16px;border-radius:12px;font:600 13px sans-serif;z-index:60;max-width:80%;text-align:center';document.body.appendChild(t);setTimeout(function(){t.remove()},2600)}
var loaded={};
function applyC(n,D){var c=(window.IMContent||{})[n],key={w1:'n',w2:'n',vocab:'w'}[n];if(!D||!c||!key)return D;var o=window['D0_'+n]=window['D0_'+n]||D.slice();var hide=c.hide||[];var r=o.filter(function(x){return hide.indexOf(x[key])<0}).concat(c.add||[]);window['D_'+n]=r;return r}
function loadJS(n){return new Promise(function(res,rej){if(loaded[n])return res(applyC(n,window['D_'+n]));var s=document.createElement('script');s.src='data/'+n+'.js';s.onload=function(){loaded[n]=1;res(applyC(n,window['D_'+n]))};s.onerror=function(){rej(new Error('ডেটা লোড হয়নি'))};document.head.appendChild(s)})}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var BN='০১২৩৪৫৬৭৮৯';function bn(n){return String(n).replace(/\d/g,function(d){return BN[d]})}
function fdate(ts){return new Date(ts).toLocaleDateString('bn-BD',{day:'numeric',month:'short',year:'numeric'})}
function ftime(ts){return new Date(ts).toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})}
var BACKSVG='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
function head(t,s){return '<div class="top"><button class="ib" data-back type="button" aria-label="পেছনে">'+BACKSVG+'</button><div class="wl"><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</div></div>'}
function wireBack(r){$$('[data-back]',r).forEach(function(b){b.onclick=back})}

/* ---------- navigation ---------- */
function show(id,push,fn,tab){
 if(push!==false&&(cur.id!==id||cur.fn!==fn))stack.push(cur);
 var ti=tab!=null?tab:(ORDER.indexOf(id)>=0?ORDER.indexOf(id):cur.tab);
 cur={id:id,fn:fn||null,tab:ti};
 $$('.scr').forEach(function(s){s.hidden=s.id!=='s-'+id});
 $$('nav .tab').forEach(function(t,k){t.classList.toggle('on',k===ti)});
 $('nav').style.display=NOTAB.indexOf(id)>=0?'none':'';
 window.scrollTo(0,0);
 if(fn)fn();else render(id);
}
function back(){var p=stack.pop();if(!p)p={id:'home',fn:null,tab:0};show(p.id,false,p.fn,p.tab)}
function sub(fn,tab){show('sub',true,fn,tab)}
$$('nav .tab').forEach(function(t){if(/History/.test(t.textContent))t.lastChild.textContent='My Results'});
$$('nav .tab').forEach(function(t,k){t.onclick=function(){stack=[];show(ORDER[k],false)}});
function render(id){var f={home:rHome,learn:rLearn,progress:rProgress,history:rHistory,settings:rSettings,practice:rPractice}[id];if(f)f()}

/* ---------- history ---------- */
function hist(){return LS.get('hist',[]).filter(function(h){return h.ts&&!/শুরু করা হয়েছে/.test(h.sub||'')})}
function addHist(h){h.id=Date.now()+'_'+Math.floor(Math.random()*1000);var a=LS.get('hist',[]);a.unshift(h);LS.set('hist',a.slice(0,300));var d=LS.get('days',[]),t=today();if(d.indexOf(t)<0){d.push(t);LS.set('days',d)}}
function avg(m){var a=hist().filter(function(h){return h.band&&(!m||h.mod===m)}).map(function(h){return h.band});return a.length?Math.round(a.reduce(function(x,y){return x+y},0)/a.length*2)/2:null}
function streak(){var d=LS.get('days',[]),n=0,x=new Date();function s(){return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)}
 if(d.indexOf(s())<0)x.setDate(x.getDate()-1);while(d.indexOf(s())>=0){n++;x.setDate(x.getDate()-1)}return n}
setInterval(function(){if(document.hidden)return;var m=LS.get('study',{}),t=today();m[t]=(m[t]||0)+0.5;LS.set('study',m);var d=LS.get('days',[]);if(d.indexOf(t)<0&&m[t]>=2){d.push(t);LS.set('days',d)}},30000);
function studyToday(){return Math.floor((LS.get('study',{})[today()]||0))}
function hm(m){m=Math.round(m);var h=Math.floor(m/60),r=m%60;return h?(bn(h)+' ঘ. '+(r?bn(r)+' মি.':'')):bn(r)+' মি.'}
function histRow(h){return '<div class="rr" data-h="'+h.id+'" style="cursor:pointer"><div class="ct"><b>'+esc(h.title)+'</b><span>'+fdate(h.ts)+' · '+esc(h.sub||'')+'</span></div>'+(h.band?'<div class="bd">'+h.band.toFixed(1)+'</div>':'')+'</div>'}
function wireHist(r){$$('[data-h]',r).forEach(function(e){e.onclick=function(){var id=e.dataset.h;sub(function(){rDetail(id)},4)}})}
function fill(el,rows){el.innerHTML=rows.length?rows.map(histRow).join(''):'<div class="empty">এখনও কোনো রেকর্ড নেই। একটা টেস্ট শেষ করলে এখানে দেখা যাবে।</div>';wireHist(el)}

/* ---------- dialogs ---------- */
function dlg(html,onok,okText){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:40;display:flex;align-items:flex-end;justify-content:center';
 o.innerHTML='<div class="cd" style="width:100%;max-width:520px;border-radius:24px 24px 0 0;padding:20px;display:flex;flex-direction:column;gap:12px">'+html+'<div style="display:flex;gap:10px"><button class="btn o" type="button" data-x>বাতিল</button><button class="btn" type="button" data-ok style="flex:1">'+(okText||'সেভ')+'</button></div></div>';
 $('#app').appendChild(o);function close(){o.remove()}
 $('[data-x]',o).onclick=close;o.onclick=function(e){if(e.target===o)close()};$('[data-ok]',o).onclick=function(){if(onok(o)!==false)close()};return o}

/* ---------- home ---------- */
function examInfo(){var d=LS.get('exam','');if(!d)return null;var left=Math.ceil((new Date(d+'T00:00:00')-new Date(new Date().toDateString()))/864e5);return {date:d,left:left}}

/* ---------- AI setup wizard ---------- */
function aiWizard(done){
 var o=dlg('<b style="font-size:17px">AI সেটআপ</b><div class="note" style="font-size:13px;line-height:1.7">ফিডব্যাকের জন্য আপনার নিজের ফ্রি Google AI চাবি (key) লাগবে। এটা ১ মিনিটের কাজ:<br><b>১.</b> নিচের বাটনে চাপুন। Google AI Studio খুলবে। Gmail দিয়ে ঢুকুন।<br><b>২.</b> <b>Create API key</b> চাপুন, তারপর যে কোড আসবে তা <b>Copy</b> করুন।<br><b>৩.</b> এখানে ফিরে এসে নিচের ঘরে পেস্ট করে <b>সেটআপ করুন</b> চাপুন।</div><button class="btn o" type="button" id="aio">Google AI Studio খুলুন ↗</button><input class="ki" id="ain" placeholder="AI-এর নাম (যেমন: আমার IELTS AI)" maxlength="30"><input class="ki" id="aik" placeholder="কপি করা key এখানে পেস্ট করুন (AIza…)" autocomplete="off"><div class="note" id="aie" style="color:#DC2626;min-height:16px"></div>',function(o){
  var k=$('#aik',o).value.trim(),nm=$('#ain',o).value.trim()||'আমার IELTS AI',er=$('#aie',o);
  if(!/^AIza[\w-]{20,}$/.test(k)){er.textContent='key ঠিক মনে হচ্ছে না। AIza দিয়ে শুরু হওয়া পুরো কোডটা পেস্ট করুন।';return false}
  var b=$('[data-ok]',o);b.disabled=true;er.style.color='';er.textContent='যাচাই হচ্ছে…';
  fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=5',{headers:{'x-goog-api-key':k}}).then(function(r){
   if(r.ok){setKey(k);LS.set('aiName',nm);_cand=null;o.remove();toast('AI সেটআপ হয়ে গেছে ✓');if(done)done()}
   else{b.disabled=false;er.style.color='#DC2626';er.textContent='এই key কাজ করছে না। আবার কপি করে চেষ্টা করুন।'}
  },function(){b.disabled=false;er.style.color='#DC2626';er.textContent='ইন্টারনেট সংযোগ দেখুন।'});
  return false},'সেটআপ করুন');
 $('#aio',o).onclick=function(){window.open('https://aistudio.google.com/apikey','_blank')};
}
function rHome(){
 var s=$('#s-home'),b=$$('.band .bx b',s),tg=LS.get('target',7);b[0].textContent=tg.toFixed(1);var o=avg();b[1].textContent=o?o.toFixed(1):'—';
 var h=$('.hint',s);if(h)h.style.display='none';
 var g=LS.get('goal',90),sm=$$('.two .sm',s),st=studyToday();$('b',sm[0]).textContent=hm(st)+' / '+hm(g);$('.pb i',sm[0]).style.width=Math.min(100,st/g*100)+'%';
 var sk=streak();$('b',sm[1]).textContent=bn(sk)+' দিন';$('.pb i',sm[1]).style.width=Math.min(100,sk*14)+'%';
 var ex=$('#exc');if(!ex){ex=document.createElement('div');ex.id='exc';ex.className='cd';ex.style.cursor='pointer';$('.band',s).parentNode.after(ex)}
 var sc=$('#aisu');if(!sc){sc=document.createElement('div');sc.id='aisu';sc.className='cd';sc.style.cursor='pointer';ex.after(sc)}
 if(IMAI.on()||getKey()){sc.style.display='none'}else{sc.style.display='';sc.innerHTML='<div class="cont"><div class="ct"><b>ফিডব্যাকের জন্য AI সেটআপ করুন</b><span>Writing ও Speaking ফিডব্যাক পেতে ১ মিনিটে সেটআপ করুন</span></div></div>';sc.onclick=function(){aiWizard(rHome)}}
 var e=examInfo();ex.innerHTML=e?'<div class="cont"><div class="ct"><b>পরীক্ষার তারিখ: '+fdate(e.date)+'</b><span>'+(e.left>0?bn(e.left)+' দিন বাকি · লক্ষ্য Band '+tg.toFixed(1):(e.left===0?'আজই পরীক্ষা! শুভকামনা।':'পরীক্ষার তারিখ পেরিয়ে গেছে'))+'</span></div></div>':'<div class="cont"><div class="ct"><b>পরীক্ষার তারিখ সেট করুন</b><span>Settings → Exam Date, তাহলে প্ল্যান দেখাবে</span></div></div>';
 ex.onclick=function(){show('settings',false)};
 var last=hist()[0],cc=$$('.cd',s).filter(function(c){return $('.cont',c)&&!c.id})[0];
 if(last){$('.ct b',cc).textContent='সর্বশেষ · '+last.title;$('.ct span',cc).textContent=last.sub+(last.band?' · Band '+last.band.toFixed(1):'')}else{$('.ct b',cc).textContent='শুরু করুন';$('.ct span',cc).textContent='Practice থেকে একটা টেস্ট বেছে নিন'}
 var bt=$('.btn',cc);bt.textContent=last?'দেখুন':'শুরু';bt.onclick=function(){last?sub(function(){rDetail(last.id)},0):show('practice')};
 var mods=['Listening','Reading','Writing','Speaking'];
 $$('.mod .mr',s).forEach(function(r,i){var a=avg(mods[i]);$('.sc b',r).textContent=a?a.toFixed(1):'—';$('.sc span',r).textContent=a?bn(Math.round(a/9*100))+'%':'';$('.pb i',r).style.width=a?(a/9*100)+'%':'0';r.onclick=function(){goMod(mods[i])}});
 $('.mock .btn',s).onclick=function(){show('practice')};
 fill($('.rl',s),hist().slice(0,3));
 $$('.sec a',s).forEach(function(a){a.onclick=function(e){e.preventDefault();show(/History/.test(a.textContent)?'history':'learn')}});
 $$('.rec .cd',s).forEach(function(c,i){c.onclick=function(){i?openHub():sub(function(){rLessons('para')},1)}});
 var n=LS.get('name','');$('.wl b',s).textContent=n||'আপনার নাম';paintAv($('.av',s),n);
}
function goMod(m){if(m==='Reading')sub(rReading,2);else if(m==='Listening')sub(rListening,2);else if(m==='Writing')sub(rWritingHome,2);else show('speaking',true,rSpeaking,2)}

/* ---------- practice ---------- */
(function(){var s=$('#s-practice');$$('.mod .mr',s).forEach(function(r,i){r.onclick=function(){goMod(['Listening','Reading','Writing','Speaking'][i])}});
 $('.mock .btn',s).onclick=function(){toast('Full Mock Test শীঘ্রই আসছে – আপাতত চারটি মডিউল আলাদা দিন')};
 var cd=$$('.cd',s).filter(function(c){return /AI পার্টনার/.test(c.textContent)})[0];if(cd)cd.onclick=function(){show('speaking',true,rSpeaking,2)};
 $$('.chip',s).forEach(function(c){c.onclick=function(){$$('.chip',s).forEach(function(x){x.classList.remove('on')});c.classList.add('on')}})})();
function rPractice(){
 var s=$('#s-practice'),last=hist().filter(function(h){return h.mod==='Reading'&&h.file})[0],cd=$$('.cd',s).filter(function(c){return /Full Test 11/.test(c.textContent)||c.dataset.cont})[0];
 if(cd){cd.dataset.cont=1;$('.ct b',cd).textContent=last?last.title:'Full Test 11';$('.ct span',cd).textContent=last?'আবার চেষ্টা করুন':'Reading · Full Test';var b=$('.btn',cd);if(b)b.onclick=function(){openTest(last?last.file:'full-test-11.html',last?last.title:'Full Test 11')}}
}

/* ---------- viewer (iframe overlay) ---------- */
function openViewer(url,title){$('#viewer').classList.toggle('nb',/^reading\//.test(url));$('#vtitle').textContent=title;$('#vf').src=url;$('#viewer').hidden=false}
function closeViewer(){$('#viewer').hidden=true;$('#vf').src='about:blank'}
$('#vback').onclick=closeViewer;
function openHub(){openViewer('data/hub.html','Learn Speaking')}
function openTest(file,title){openViewer('reading/'+file,title)}
window.addEventListener('message',function(e){var d=e.data;if(!d||!d.imaster)return;
 if(d.imaster==='home'){closeViewer();stack=[];show('home',false)}
 else if(d.imaster==='result'){addHist({mod:'Reading',title:d.title,sub:'Reading',band:Number(d.band)||null,correct:d.correct,total:d.total,wrong:d.total-d.correct,file:d.file,items:d.items||null,ts:Date.now()});toast('রেজাল্ট সেভ হয়েছে: Band '+(Number(d.band)||0).toFixed(1))}
 else if(d.imaster==='speaking'){addHist({mod:'Speaking',title:'Speaking · '+({p1:'Part 1',p2:'Part 2',p3:'Part 3',full:'Full Test',coach:'Coach'}[d.mode]||'Practice'),sub:'AI examiner',band:d.band||null,transcript:d.transcript,text:d.text,ts:Date.now()});toast('ফিডব্যাক হিস্টোরিতে সেভ হয়েছে')}});

/* ---------- Reading ---------- */
var rtab='full';
function rReading(){
 var s=$('#s-sub'),F=window.FULL_TESTS||[],S=window.SINGLE_TESTS||[],H=hist().filter(function(h){return h.mod==='Reading'});
 function bestOf(file){var b=H.filter(function(h){return h.file===file&&h.band}).map(function(h){return h.band});return b.length?Math.max.apply(0,b):null}
 var full=rtab==='full';
 var G=window.IMGate||{hidden:function(){return false},locked:function(){return false}};
 var cards=(full?F.slice().reverse():S.slice()).filter(function(t){return !G.hidden((full?'full-test-':'test-')+('0'+t.n).slice(-2)+'.html')}).map(function(t){var nn=('0'+t.n).slice(-2),f=(full?'full-test-':'test-')+nn+'.html',bb=bestOf(f),lk=G.locked(f),img='reading/cards/'+(full?'full/full-test-':'single/test-')+nn+'.jpg';
  return '<div class="rcard" data-f="'+f+'" data-t="'+(full?'Full Test '+t.n:'Single Test '+t.n)+'"><div class="rimg" style="background-image:url('+img+')"><span class="rbd">'+((t.free===false||lk)?'🔒 PRIME':'FREE')+'</span>'+(bb?'<span class="rbb">Band '+bb.toFixed(1)+'</span>':'')+'</div><div class="rbody"><h3>'+(full?'Full Test ':'Test ')+nn+'</h3>'+(full?'<span class="rhot">🔥 RECENT EXAM TEST</span><div class="rtm">📖 Academic · Reading · 3 Passages<br>⏱ 60 min · 📅 '+esc(t.d)+'</div>':'<div class="rtt">'+esc(t.t||'')+'</div><div class="rtm">📖 Academic · Reading<br>📅 '+esc(t.d)+'</div>')+'<button class="btn f" type="button">'+(full?'Start Full Test →':'Start Test →')+'</button></div></div>'}).join('');
 s.innerHTML='<div class="in wide">'+head('Reading',(full?'🏆 Recent Exam Full Tests':'🔥 Recent Exam Passages')+' · '+bn(full?F.length:S.length))+'<div class="chips"><div class="chip'+(full?' on':'')+'" data-t="full">Full Test '+bn(F.length)+'</div><div class="chip'+(!full?' on':'')+'" data-t="single">Single Test '+bn(S.length)+'</div></div><div class="rgrid">'+cards+'</div></div>';
 wireBack(s);$$('.chip',s).forEach(function(c){c.onclick=function(){rtab=c.dataset.t;rReading()}});
 $$('.rcard',s).forEach(function(r){r.onclick=function(){if(window.IMGate&&IMGate.locked(r.dataset.f)){toast('এটা Prime ইউজারদের জন্য');IMExtras.prime();return}openTest(r.dataset.f,r.dataset.t)}});
}

/* ---------- Listening ---------- */
function rListening(){
 var s=$('#s-sub'),packs=window.LISTENING_TESTS||[];
 var body=packs.length?packs.map(function(p){return '<div class="mr" data-u="'+esc(p.url)+'" data-t="'+esc(p.title)+'"><div class="ic" style="background:var(--lb);color:var(--lc)"><svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/></svg></div><div class="ct"><b>'+esc(p.title)+'</b><span>'+esc(p.sub||'')+'</span></div><div class="sc"><span>›</span></div></div>'}).join(''):'<div class="empty"><b>এখনও কোনো Listening টেস্ট যোগ করা হয়নি।</b><br>টেস্ট পেলে যোগ করা হবে, তখন এখানে নিজে থেকে দেখা যাবে।</div>';
 s.innerHTML='<div class="in">'+head('Listening','Practice ও Full Test')+'<div class="cd mod">'+body+'</div></div>';wireBack(s);
 $$('.mr[data-u]',s).forEach(function(r){r.onclick=function(){openViewer(r.dataset.u,r.dataset.t)}});
}

/* ---------- Gemini ---------- */
var _cand=null;
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function friendly(e){var m=String(e&&e.message||e);if(/high demand|overload|UNAVAILABLE|503|busy/i.test(m))return 'Gemini সার্ভারে এখন চাপ বেশি (সাময়িক)। ১–২ মিনিট পর আবার চেষ্টা করুন।';if(/API key|invalid|PERMISSION|403|401/i.test(m))return 'API key ঠিক নেই বা অনুমতি নেই: '+m.slice(0,120);if(/quota|429|RESOURCE/i.test(m))return 'ব্যবহারের সীমা শেষ (quota)। কিছুক্ষণ পর চেষ্টা করুন।';if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'ইন্টারনেট সংযোগ দেখুন';return m.slice(0,200)}
function candidates(k){
 if(_cand)return Promise.resolve(_cand);
 return IMAI.fetch('models?pageSize=200',{}).then(function(r){return r.json().then(function(j){
  if(r.status===400||r.status===401||r.status===403){var e=new Error((j.error&&j.error.message)||('HTTP '+r.status));e.fatal=true;throw e}
  var c=(j.models||[]).filter(function(m){return (m.supportedGenerationMethods||[]).indexOf('generateContent')>=0&&/gemini-[\d.]+-flash/.test(m.name)&&!/image|tts|live|audio|embed|robot|computer|thinking|exp|vision/.test(m.name)}).map(function(m){return {n:m.name.replace('models/',''),v:parseFloat((m.name.match(/gemini-([\d.]+)/)||[0,0])[1]),lite:/lite/.test(m.name)?1:0,pre:/preview/.test(m.name)?1:0}});
  c.sort(function(x,y){return (y.v-x.v)||(y.lite-x.lite)||(x.pre-y.pre)});
  var lite=c.filter(function(x){return x.lite})[0],top=c[0],first=(lite&&top&&lite.v>=top.v-0.5)?lite:top,out=[];
  if(first)out.push(first.n);c.forEach(function(x){if(out.indexOf(x.n)<0)out.push(x.n)});
  if(!out.length)out=[MODEL_DEF];_cand=out.slice(0,5);return _cand})}).catch(function(e){if(e.fatal)throw e;_cand=[MODEL_DEF,'gemini-2.5-flash'];return _cand});
}
function gem(prompt,img){
 var k=getKey();if(!IMAI.on()&&!k)return Promise.reject(new Error('আগে Settings এ গিয়ে Gemini API key দিন।'));
 return candidates(k).catch(function(e){throw new Error(friendly(e))}).then(function(list){
  var pm=LS.get('model','');if(pm&&list.indexOf(pm)<0)list=[pm].concat(list);
  var parts=img?[{inline_data:{mime_type:img.mimeType,data:img.data}},{text:prompt}]:[{text:prompt}],last=null;
  function getT(j){return ((j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).filter(function(p){return !p.thought}).map(function(p){return p.text||''}).join('')}
  function attempt(mi,lvs,li,at){
   if(mi>=list.length)return Promise.reject(new Error(friendly(last||new Error('অজানা সমস্যা'))));
   var lv=lvs[li],gc={maxOutputTokens:7000};if(lv)gc.thinkingConfig={thinkingLevel:lv};
   return IMAI.fetch('models/'+list[mi]+':generateContent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:parts}],generationConfig:gc})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){
    if(r.ok){var t=getT(j);if(t)return t;last=new Error('খালি উত্তর');return attempt(mi+1,lvs,0,0)}
    var msg=(j.error&&j.error.message)||('HTTP '+r.status);last=new Error(msg);
    if(r.status===400&&/think|level/i.test(msg)&&lv)return attempt(mi,lvs,li+1,0);
    if(r.status===401&&IMAI.on())return Promise.reject(new Error('লগ ইন করুন, তারপর আবার চেষ্টা করুন।'));if(r.status===401||r.status===403||/API key not valid|API_KEY_INVALID/i.test(msg))return Promise.reject(new Error(friendly(last)));
    if((/high demand|overload|unavailable|try again/i.test(msg)||r.status===503||r.status===429)&&at===0)return sleep(2500).then(function(){return attempt(mi,lvs,li,1)});
    return attempt(mi+1,lvs,0,0)})},function(e){last=e;return attempt(mi+1,lvs,0,0)});
  }
  return attempt(0,['low',null],0,0);
 });
}
function jparse(t){var m=t.match(/\{[\s\S]*\}/);return JSON.parse(m[0])}
function imgData(url){return fetch(url).then(function(r){return r.blob()}).then(function(b){return new Promise(function(res){var f=new FileReader();f.onload=function(){res({mimeType:b.type||'image/png',data:String(f.result).split(',')[1]})};f.readAsDataURL(b)})}).catch(function(){return null})}

/* ---------- Writing ---------- */
function rWritingHome(){
 var s=$('#s-sub');
 s.innerHTML='<div class="in">'+head('Writing','Task বেছে নিন')+'<div class="cd mod"><div class="mr" data-k="1"><div class="ic" style="background:var(--wb);color:var(--wc);font-weight:800">1</div><div class="ct"><b>Task 1</b><span>Chart, Graph, Table, Map, Process · ৪৮টি</span></div><div class="sc"><span>›</span></div></div><div class="mr" data-k="2"><div class="ic" style="background:var(--wb);color:var(--wc);font-weight:800">2</div><div class="ct"><b>Task 2</b><span>Essay · ৪৮টি প্রশ্ন</span></div><div class="sc"><span>›</span></div></div></div></div>';
 wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){var k=r.dataset.k;sub(function(){rWritingList(k)},2)}});
}
var wf='All';
function rWritingList(k){
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Writing Task '+k,'')+SKH+'</div>';wireBack(s);
 loadJS(k==='1'?'w1':'w2').then(function(D){
  var types=['All'].concat(D.map(function(x){return x.ty}).filter(function(v,i,a){return a.indexOf(v)===i}));
  if(types.indexOf(wf)<0)wf='All';
  var H=hist().filter(function(h){return h.mod==='Writing'});
  var items=D.map(function(x,i){return {x:x,i:i}}).filter(function(o){return wf==='All'||o.x.ty===wf});
  s.innerHTML='<div class="in">'+head('Writing Task '+k,bn(D.length)+'টি প্রশ্ন')+'<div class="chips">'+types.map(function(t){return '<div class="chip'+(t===wf?' on':'')+'" data-t="'+esc(t)+'">'+esc(t)+'</div>'}).join('')+'</div><div class="cd mod">'+items.map(function(o){var b=H.filter(function(h){return h.wid===k+'_'+o.i&&h.band}).map(function(h){return h.band});return '<div class="mr" data-i="'+o.i+'"><div class="ct"><b>'+esc(o.x.ti)+'</b><span>'+esc(o.x.n)+' · '+esc(o.x.ty)+'</span></div><div class="sc">'+(b.length?'<b>'+Math.max.apply(0,b).toFixed(1)+'</b>':'<span>›</span>')+'</div></div>'}).join('')+'</div></div>';
  wireBack(s);$$('.chip',s).forEach(function(c){c.onclick=function(){wf=c.dataset.t;rWritingList(k)}});
  $$('.mr',s).forEach(function(r){r.onclick=function(){var i=+r.dataset.i;sub(function(){rWritingEdit(k,i)},2)}});
 }).catch(function(e){toast(e.message)});
}
var wtimer=null;
function rWritingEdit(k,i){
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Writing Task '+k,'')+SKH+'</div>';wireBack(s);
 loadJS(k==='1'?'w1':'w2').then(function(D){
  var x=D[i],mins=k==='1'?20:40,min=k==='1'?150:250,draftKey='wd_'+k+'_'+i;
  s.innerHTML='<div class="in">'+head('Task '+k+' · '+esc(x.ty),esc(x.n))+'<div class="cd sel"><b style="font-size:15px">'+esc(x.ti)+'</b><div class="note" style="margin-top:8px;font-size:14px;color:var(--tx)">'+esc(x.q)+'</div>'+(x.img?'<img src="'+x.img+'" alt="chart" style="width:100%;margin-top:12px;border-radius:12px;background:#fff">':'')+'</div><div class="cont" style="justify-content:space-between"><span class="note">Words: <b id="wc">0</b> / '+min+'+</span><button class="btn o" id="wtm" type="button" style="height:38px">⏱ '+mins+':00</button></div><textarea class="ed" id="wt" placeholder="এখানে লিখুন…" style="min-height:260px">'+esc(LS.get(draftKey,''))+'</textarea><button class="btn f" id="wgo" type="button">AI ফিডব্যাক নিন</button><div id="wfb"></div><div class="note">AI-এর অনুমান, অফিসিয়াল IELTS স্কোর নয়। Settings-এর Gemini key দিয়ে কাজ করে।</div></div>';
  wireBack(s);
  var t=$('#wt',s),wc=function(){var n=(t.value.trim().match(/\S+/g)||[]).length;$('#wc',s).textContent=n;LS.set(draftKey,t.value)};t.oninput=wc;wc();
  var sec=mins*60;clearInterval(wtimer);var tb=$('#wtm',s),run=false;tb.onclick=function(){if(run)return;run=true;wtimer=setInterval(function(){sec--;if(!$('#wtm')){clearInterval(wtimer);return}tb.textContent='⏱ '+Math.floor(sec/60)+':'+('0'+sec%60).slice(-2);if(sec<=0){clearInterval(wtimer);toast('সময় শেষ!')}},1000)};
  $('#wgo',s).onclick=function(){
   var b=this;if((t.value.match(/\S+/g)||[]).length<30)return toast('আগে কমপক্ষে ৩০ শব্দ লিখুন');
   b.disabled=true;b.textContent='বিশ্লেষণ হচ্ছে…';
   var crit1=k==='1'?'Task Achievement':'Task Response';
   (x.img?imgData(x.img):Promise.resolve(null)).then(function(img){
    return gem('You are a strict IELTS Writing Task '+k+' examiner. Question: "'+x.q+'"'+(img?' (the chart/diagram image is attached)':'')+'. Candidate answer:\n"""\n'+t.value+'\n"""\nReturn ONLY JSON: {"overall":number,"criteria":[{"name":"'+crit1+'","band":number,"note":"..."},{"name":"Coherence & Cohesion","band":number,"note":"..."},{"name":"Lexical Resource","band":number,"note":"..."},{"name":"Grammatical Range & Accuracy","band":number,"note":"..."}],"mistakes":[{"type":"Grammar|Spelling|Vocabulary|Punctuation|Cohesion","wrong":"exact words copied from the candidate answer","correct":"the corrected words","why":"one short Bengali sentence explaining the error"}],"strengths":["short Bengali point"],"weaknesses":["short Bengali point"],"model_answer":"a complete Band 8 model answer in English for this same question (about '+(k==='1'?'170':'270')+' words)"}. List the 6 to 12 most important mistakes (all spelling errors first), each "wrong" text must be copied exactly from the candidate answer. Notes and why: 1-2 short sentences in simple Bengali with English terms kept. Bands in 0.5 steps.',img)}).then(function(r){
    var j=jparse(r);addHist({mod:'Writing',title:'Writing Task '+k+' · '+x.ti,sub:'Writing Task '+k,band:j.overall,wid:k+'_'+i,q:x.q,essay:t.value,fb:j,ts:Date.now()});
    $('#wfb',s).innerHTML=fbHTML(j,t.value);toast('ফিডব্যাক হিস্টোরিতে সেভ হয়েছে');
   }).catch(function(e){toast(e.message)}).then(function(){b.disabled=false;b.textContent='AI ফিডব্যাক নিন'});
  };
 }).catch(function(e){toast(e.message)});
}
function fbHTML(j,essay){
 var TC={Grammar:'#DC2626',Spelling:'#EA580C',Vocabulary:'#7C3AED',Punctuation:'#0891B2',Cohesion:'#2563EB'};
 var h='<div class="sec">AI Feedback</div><div class="cd" style="display:flex;flex-direction:column;gap:14px"><div class="bx t"><small>Estimated Band</small><b>'+Number(j.overall).toFixed(1)+'</b></div>'+j.criteria.map(function(c){return '<div class="crit"><div class="r"><span>'+esc(c.name)+'</span><span>'+Number(c.band).toFixed(1)+'</span></div><div class="pb"><i style="width:'+(c.band/9*100)+'%;background:var(--wc)"></i></div><p>'+esc(c.note)+'</p></div>'}).join('')+'</div>';
 var ms=(j.mistakes||[]).filter(function(m){return m&&m.wrong});
 if(j.strengths&&j.strengths.length||j.weaknesses&&j.weaknesses.length)h+='<div class="cd sel" style="margin-top:12px;display:flex;flex-direction:column;gap:10px"><b>সারসংক্ষেপ</b>'+(j.strengths||[]).map(function(x){return '<div style="font-size:13.5px;line-height:1.6"><span style="color:#16A34A;font-weight:800">✓ ভালো:</span> '+esc(x)+'</div>'}).join('')+(j.weaknesses||[]).map(function(x){return '<div style="font-size:13.5px;line-height:1.6"><span style="color:#DC2626;font-weight:800">✗ উন্নতি দরকার:</span> '+esc(x)+'</div>'}).join('')+'</div>';
 if(ms.length){
  h+='<div class="sec" style="margin-top:16px">কোথায় ভুল হয়েছে ('+ms.length+')</div><div class="cd sel" style="display:flex;flex-direction:column;gap:12px">'+ms.map(function(m,i){var c=TC[m.type]||'#DC2626';return '<div style="border-left:4px solid '+c+';padding:2px 0 2px 11px"><div style="font-size:11px;font-weight:900;letter-spacing:.06em;color:'+c+';text-transform:uppercase">'+bn(i+1)+'. '+esc(m.type||'Mistake')+'</div><div style="margin-top:4px;font-size:14.5px;line-height:1.6"><span style="color:#DC2626;text-decoration:line-through">'+esc(m.wrong)+'</span> <span style="opacity:.5">→</span> <b style="color:#16A34A">'+esc(m.correct||'')+'</b></div>'+(m.why?'<div class="note" style="font-size:13px;margin-top:3px;line-height:1.55">'+esc(m.why)+'</div>':'')+'</div>'}).join('')+'</div>';
  if(essay){var e=esc(essay);ms.forEach(function(m){var w=esc(m.wrong);var k=e.indexOf(w);if(k>=0&&w.length>1&&e.indexOf('<mark',k-5)<0)e=e.slice(0,k)+'<mark style="background:#FEE2E2;color:#B42318;border-radius:4px;padding:0 2px">'+w+'</mark>'+e.slice(k+w.length)});
   h+='<div class="sec" style="margin-top:16px">আপনার লেখা (ভুল চিহ্নিত)</div><div class="cd sel" style="font-size:14.5px;line-height:1.8;white-space:pre-wrap">'+e+'</div>'}
 }
 if(j.model_answer)h+='<div class="sec" style="margin-top:16px">Model Answer (Band 8)</div><div class="cd sel" style="font-size:14.5px;line-height:1.8;white-space:pre-wrap">'+esc(j.model_answer)+'</div>';
 if(j.improved&&!j.model_answer)h+='<div class="cd" style="margin-top:12px"><div class="crit"><div class="r"><span>উন্নত সংস্করণ</span></div><p>'+esc(j.improved)+'</p></div></div>';
 return h}

/* ---------- Speaking (AI examiner, old app engine) ---------- */
function rSpeaking(){
 var s=$('#s-speaking');
 s.innerHTML='<div class="tb"><button class="ib" data-back type="button" aria-label="পেছনে" style="width:38px;height:38px">'+BACKSVG+'</button><b>Speaking · AI examiner</b></div><iframe id="spf" src="data/speaking.html" allow="microphone; autoplay" style="display:block;width:100%;max-width:520px;margin:0 auto;border:0;height:calc(100dvh - 74px)"></iframe>';
 wireBack(s);
}

/* ---------- Learn ---------- */
var LEARN=[['Vocabulary Builder',function(){sub(rVocab,1)}],['Spelling Master',function(){sub(rSpelling,1)}],['Paraphrasing',function(){sub(function(){rLessons('para')},1)}],['Sentence Structures',function(){sub(rStructHome,1)}]];
function rLearn(){
 var s=$('#s-learn');
 $$('.hero .btn',s).forEach(function(b){b.onclick=openHub});$('.hero',s).onclick=openHub;
 $$('.tile',s).forEach(function(t){var n=$('b',t).textContent.trim(),f=LEARN.filter(function(l){return l[0]===n})[0];
  var sp=$('span',t);if(n==='Vocabulary Builder')sp.textContent='শব্দ · উচ্চারণ · অর্থ · উদাহরণ';if(n==='Spelling Master')sp.textContent='১০৬১টি শব্দ · শিখুন ও কুইজ';if(n==='Paraphrasing')sp.textContent='৬২টি পাঠ · শিখুন ও প্র্যাকটিস';if(n==='Sentence Structures')sp.textContent='১৬৬টি structure · শিখুন ও প্র্যাকটিস';
  t.onclick=function(){f?f[1]():toast('এই অংশের কনটেন্ট দিলে যোগ করা হবে')}});
}

/* lessons: para / s100 / b50 / ws */
var LCFG={para:{title:'Paraphrasing',data:'para',prompt:'নিজের paraphrase লিখুন (পাঠের উদাহরণ দেখে):',sys:'Check this student\'s paraphrases against the original ideas. Say which are good and fix mistakes.'},
 s100:{title:'Sentence Structures (100)',data:'s100',prompt:'এই structure দিয়ে ২–৩টি বাক্য লিখুন:',sys:'The student is practising IELTS band 7-9 sentence structures. Check grammar and whether the structure is used correctly; give corrected versions.'},
 b50:{title:'Band 7–9 Structures',data:'b50',prompt:'এই formula দিয়ে ২–৩টি বাক্য লিখুন:',sys:'The student is practising IELTS Writing Task 2 sentence formulas. Check grammar and formula use; give corrected versions.'},
 ws:{title:'Writing Structures',data:'ws',prompt:'শেখা structure দিয়ে কিছু বাক্য লিখুন:',sys:'The student is practising English sentence structures. Check correctness and give improved versions.'}};
function rStructHome(){
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Sentence Structures','শিখুন ও প্র্যাকটিস করুন')+'<div class="cd mod">'+[['s100','Sentence Structures','১০০টি structure'],['b50','Band 7–9 Formulas','৪৮টি Writing Task 2 formula'],['ws','Writing Structures','১৮টি মূল পাঠ']].map(function(a){return '<div class="mr" data-k="'+a[0]+'"><div class="ic" style="background:var(--pl);color:var(--pr)"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h10M4 18h16"/></svg></div><div class="ct"><b>'+a[1]+'</b><span>'+a[2]+'</span></div><div class="sc"><span>›</span></div></div>'}).join('')+'</div></div>';
 wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){var k=r.dataset.k;sub(function(){rLessons(k)},1)}});
}
function ltitle(x,i){if(typeof x==='string'){var m=x.match(/\*\*([^*]+)\*\*/);return (i+1)+'. '+(m?m[1].replace(/^\d+\.\s*/,'').slice(0,70):'পাঠ')}return (x.n?x.n+'. ':'')+(x.t||'পাঠ '+(i+1))}
function rLessons(k){
 var c=LCFG[k],s=$('#s-sub');s.innerHTML='<div class="in">'+head(c.title,'')+SKH+'</div>';wireBack(s);
 loadJS(c.data).then(function(D){var done=LS.get('done_'+k,{});
  s.innerHTML='<div class="in">'+head(c.title,bn(D.length)+'টি পাঠ · '+bn(Object.keys(done).length)+'টি শেষ')+'<div class="cd mod">'+D.map(function(x,i){return '<div class="mr" data-i="'+i+'"><div class="ct"><b>'+esc(ltitle(x,i))+'</b></div><div class="sc"><span>'+(done[i]?'✓':'›')+'</span></div></div>'}).join('')+'</div></div>';
  wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){var i=+r.dataset.i;sub(function(){rLesson(k,i)},1)}});
 }).catch(function(e){toast(e.message)});
}
function rLesson(k,i){
 var c=LCFG[k],s=$('#s-sub');
 loadJS(c.data).then(function(D){var x=D[i],txt=typeof x==='string'?x:x.x,done=LS.get('done_'+k,{}),tab='learn';
  function paint(){
   s.innerHTML='<div class="in">'+head(esc(ltitle(x,i)),c.title+' · '+bn(i+1)+'/'+bn(D.length))+'<div class="chips"><div class="chip'+(tab==='learn'?' on':'')+'" data-t="learn">শিখুন</div><div class="chip'+(tab==='prac'?' on':'')+'" data-t="prac">প্র্যাকটিস</div></div>'+
   (tab==='learn'?'<div class="cd" style="font-size:14.5px;line-height:1.7">'+md(txt)+'</div>':'<div class="cd" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:14px">'+c.prompt+'</b><textarea class="ed" id="pt" style="min-height:140px" placeholder="এখানে লিখুন…"></textarea><button class="btn f" id="pgo" type="button">AI দিয়ে চেক করুন</button><div id="pfb" class="note" style="font-size:14px;color:var(--tx);line-height:1.6"></div></div>')+
   '<div style="display:flex;gap:10px"><button class="btn o" id="pv" type="button"'+(i?'':' disabled')+'>‹ আগে</button><button class="btn" id="dn" type="button" style="flex:1">'+(done[i]?'✓ শেষ করেছি':'শেষ করলাম')+'</button><button class="btn o" id="nx" type="button"'+(i<D.length-1?'':' disabled')+'>পরে ›</button></div></div>';
   wireBack(s);$$('.chip',s).forEach(function(ch){ch.onclick=function(){tab=ch.dataset.t;paint()}});
   $('#dn',s).onclick=function(){done[i]=!done[i];if(!done[i])delete done[i];LS.set('done_'+k,done);paint()};
   $('#pv',s).onclick=function(){show('sub',false,function(){rLesson(k,i-1)},1)};$('#nx',s).onclick=function(){show('sub',false,function(){rLesson(k,i+1)},1)};
   var g=$('#pgo',s);if(g)g.onclick=function(){var v=$('#pt',s).value.trim();if(!v)return;g.disabled=true;$('#pfb',s).textContent='⏳ ফিডব্যাক তৈরি হচ্ছে…';
    gem(c.sys+'\nLesson topic: '+ltitle(x,i)+'\nReply in simple Bengali with English examples. Plain text.\n\nStudent text:\n'+v).then(function(r){$('#pfb',s).innerHTML=md(r)}).catch(function(e){$('#pfb',s).textContent=e.message}).then(function(){g.disabled=false})};
  }paint();
 });
}

/* ---------- Spelling Master (new design) ---------- */
var SPV={mode:'cards',i:0,filter:'all'};
function speak(t){
 try{if(window.IELTSNativeTTS){window.IELTSNativeTTS.speak({text:t,lang:'en-GB',rate:.85}).catch(function(){});return}}catch(e){}
 try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.85;speechSynthesis.speak(u)}catch(e){}
}
function rSpelling(){
 var s=$('#s-sub');
 loadJS('spell').then(function(W){
  var m=LS.get('spmast',{}),mc=Object.keys(m).length;
  var pool=W.map(function(w,i){return i}).filter(function(i){return SPV.filter==='all'||(SPV.filter==='todo'?!m[W[i]]:!!m[W[i]])});
  if(SPV.i>=pool.length)SPV.i=0;
  var wi=pool[SPV.i],w=W[wi];
  var top='<div class="in" style="gap:14px">'+head('Spelling Master',bn(mc)+' / '+bn(W.length)+' শব্দ মনে আছে')+'<div class="pb"><i style="width:'+(mc/W.length*100)+'%;background:#7C3AED"></i></div><div class="chips"><div class="chip'+(SPV.mode==='cards'?' on':'')+'" data-m="cards">কার্ড</div><div class="chip'+(SPV.mode==='quiz'?' on':'')+'" data-m="quiz">কুইজ</div><div class="chip'+(SPV.filter==='all'?' on':'')+'" data-f="all">সব</div><div class="chip'+(SPV.filter==='todo'?' on':'')+'" data-f="todo">বাকি</div><div class="chip'+(SPV.filter==='done'?' on':'')+'" data-f="done">মনে আছে</div></div>';
  if(!pool.length){s.innerHTML=top+'<div class="empty">এই ফিল্টারে কোনো শব্দ নেই।</div></div>'}
  else if(SPV.mode==='cards'){
   s.innerHTML=top+'<div class="cd" style="background:linear-gradient(160deg,#4C1D95,#7C3AED);color:#fff;border:0;border-radius:28px;padding:34px 20px;text-align:center;display:flex;flex-direction:column;gap:18px;align-items:center"><div style="font-size:13px;opacity:.8">'+bn(SPV.i+1)+' / '+bn(pool.length)+'</div><div style="font-size:40px;font-weight:800;letter-spacing:.02em;word-break:break-word">'+esc(w)+'</div><div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center">'+w.split('').map(function(ch){return '<span style="min-width:22px;padding:0 2px;height:32px;line-height:32px;border-radius:8px;font-size:15px;background:rgba(255,255,255,.18);font-weight:700">'+esc(ch.toUpperCase())+'</span>'}).join('')+'</div><button class="btn" id="sp" type="button" style="background:#fff;color:#6D28D9">🔊 উচ্চারণ শুনুন</button></div><div style="display:flex;gap:10px"><button class="btn o" id="pv" type="button">‹</button><button class="btn" id="mk" type="button" style="flex:1;background:'+(m[w]?'#16A34A':'var(--pr)')+'">'+(m[w]?'✓ মনে আছে':'মনে আছে ✓')+'</button><button class="btn o" id="nx" type="button">›</button></div></div>';
   $('#sp',s).onclick=function(){speak(w)};
   $('#mk',s).onclick=function(){if(m[w])delete m[w];else m[w]=1;LS.set('spmast',m);rSpelling()};
   $('#pv',s).onclick=function(){SPV.i=(SPV.i-1+pool.length)%pool.length;rSpelling()};$('#nx',s).onclick=function(){SPV.i=(SPV.i+1)%pool.length;rSpelling()};
  }else{
   var qi=SPV.q!=null&&SPV.q<W.length&&pool.indexOf(SPV.q)>=0?SPV.q:pool[Math.floor(Math.random()*pool.length)];SPV.q=qi;var qw=W[qi];
   s.innerHTML=top+'<div class="cd" style="text-align:center;display:flex;flex-direction:column;gap:14px;align-items:center;padding:26px 16px"><div class="note">শব্দটা শুনুন, তারপর বানান লিখুন</div><button class="btn" id="sp" type="button" style="background:#7C3AED">🔊 শুনুন</button><input class="ki" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="বানান লিখুন" style="text-align:center;font-size:20px;font-weight:700"><button class="btn f" id="ck" type="button">চেক করুন</button><div id="res" style="font-size:16px;font-weight:700;min-height:24px"></div></div></div>';
   speak(qw);$('#sp',s).onclick=function(){speak(qw)};
   var chk=false;$('#ck',s).onclick=function(){
    if(chk){SPV.q=null;rSpelling();return}
    var a=$('#ans',s).value.trim(),ok=a.toLowerCase()===qw.toLowerCase();
    if(ok){m[qw]=1;LS.set('spmast',m)}
    $('#res',s).innerHTML=ok?'<span style="color:#16A34A">✓ সঠিক!</span>':'<span style="color:#DC2626">✗ ভুল</span> · সঠিক বানান: <b>'+esc(qw)+'</b>';
    chk=true;$('#ck',s).textContent='পরের শব্দ ›'};
  }
  wireBack(s);
  $$('.chip[data-m]',s).forEach(function(c){c.onclick=function(){SPV.mode=c.dataset.m;SPV.q=null;rSpelling()}});
  $$('.chip[data-f]',s).forEach(function(c){c.onclick=function(){SPV.filter=c.dataset.f;SPV.i=0;SPV.q=null;rSpelling()}});
 });
}


/* ---------- Vocabulary Builder (design 1: card list, flashcard, quiz) ---------- */
var VF={f:'all',q:'',n:40};
var SPSVG='<svg viewBox="0 0 24 24" style="width:%spx;height:%spx;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
function spkb(sz,solid,attr){return '<button class="ib" type="button" '+attr+' aria-label="উচ্চারণ শুনুন" style="width:'+sz+'px;height:'+sz+'px;border-radius:50%;border:0;flex:none;'+(solid?'background:var(--pr);color:var(--pt)':'background:var(--pl);color:var(--pr)')+'">'+SPSVG.replace(/%s/g,Math.round(sz*.5))+'</button>'}
function hlw(e,w){var i=e.toLowerCase().indexOf(w.toLowerCase());if(i<0)return esc(e);return esc(e.slice(0,i))+'<b style="color:var(--pr)">'+esc(e.slice(i,i+w.length))+'</b>'+esc(e.slice(i+w.length))}
function vpool(D){var m=LS.get('vmast',{}),h=LS.get('vhard',{});return D.filter(function(x){return VF.f==='all'||(VF.f==='new'&&!m[x.w])||(VF.f==='done'&&m[x.w])||(VF.f==='hard'&&h[x.w])}).filter(function(x){var q=VF.q.trim().toLowerCase();return !q||x.w.toLowerCase().indexOf(q)>=0||(x.m||'').indexOf(q)>=0})}
function rVocab(){
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Vocabulary','')+SKH+'</div>';wireBack(s);
 loadJS('vocab').then(function(D){
  var m=LS.get('vmast',{}),h=LS.get('vhard',{}),mc=D.filter(function(x){return m[x.w]}).length,P=vpool(D),shown=P.slice(0,VF.n);
  var chips=[['all','সব'],['new','নতুন'],['done','শেখা ✓'],['hard','কঠিন ★']];
  s.innerHTML='<div class="in">'+head('Vocabulary',window.D_vocab_sample?'নমুনা শব্দ · আসল শব্দ আপনার PDF থেকে':bn(mc)+' / '+bn(D.length)+' শেখা হয়েছে')+'<div class="pb"><i style="width:'+(D.length?mc/D.length*100:0)+'%;background:var(--lc)"></i></div>'+
  '<div class="cd" style="display:flex;gap:10px;align-items:center;padding:8px 14px"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="var(--mu)" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input class="ki" id="vq" placeholder="শব্দ বা বাংলা অর্থ খুঁজুন" value="'+esc(VF.q)+'" style="border:0;background:transparent;padding:6px 0"></div>'+
  '<div class="chips">'+chips.map(function(c){return '<div class="chip'+(VF.f===c[0]?' on':'')+'" data-f="'+c[0]+'">'+c[1]+'</div>'}).join('')+'</div>'+
  '<div style="display:flex;gap:10px"><button class="btn" id="vfc" type="button" style="flex:1">ফ্ল্যাশকার্ড</button><button class="btn o" id="vqz" type="button" style="flex:1">কুইজ</button></div>'+
  (shown.length?shown.map(function(x){return '<div class="cd" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:center;gap:10px"><div style="flex:1;font-size:22px;font-weight:800;word-break:break-word">'+esc(x.w)+'</div>'+(m[x.w]?'<span style="color:var(--lc);font-weight:800">✓</span>':'')+'<button class="ib" type="button" data-star="'+esc(x.w)+'" aria-label="কঠিন" style="width:38px;height:38px;border-radius:50%;color:'+(h[x.w]?'#F59E0B':'var(--mu)')+'">'+(h[x.w]?'★':'☆')+'</button>'+spkb(42,false,'data-s="'+esc(x.w)+'"')+'</div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="background:var(--pl);color:var(--pr);border-radius:99px;padding:4px 12px;font-weight:700;font-size:14px">'+esc(x.p)+'</span><span style="font-size:16px;font-weight:700">'+esc(x.m)+'</span></div><div style="font-size:14px;line-height:1.5;color:var(--mu);border-left:3px solid var(--ln);padding-left:10px;display:flex;gap:8px;align-items:flex-start"><span style="flex:1">'+hlw(x.e,x.w)+'</span>'+spkb(32,false,'data-e="'+esc(x.w)+'"')+'</div></div>'}).join(''):'<div class="empty">কোনো শব্দ পাওয়া যায়নি।</div>')+
  (P.length>shown.length?'<button class="btn o" id="vmore" type="button">আরও দেখুন ('+bn(P.length-shown.length)+')</button>':'')+'</div>';
  wireBack(s);
  var byw={};D.forEach(function(x){byw[x.w]=x});
  $$('[data-s]',s).forEach(function(b){b.onclick=function(){speak(b.dataset.s)}});
  $$('[data-e]',s).forEach(function(b){b.onclick=function(){speak(byw[b.dataset.e].e)}});
  $$('[data-star]',s).forEach(function(b){b.onclick=function(){var w=b.dataset.star;if(h[w])delete h[w];else h[w]=1;LS.set('vhard',h);rVocab()}});
  $$('.chip',s).forEach(function(c){c.onclick=function(){VF.f=c.dataset.f;VF.n=40;rVocab()}});
  var q=$('#vq',s);q.oninput=function(){VF.q=q.value;VF.n=40;clearTimeout(q.t);q.t=setTimeout(function(){rVocab();var n=$('#vq');n.focus();n.setSelectionRange(n.value.length,n.value.length)},350)};
  var mo=$('#vmore',s);if(mo)mo.onclick=function(){VF.n+=40;rVocab()};
  $('#vfc',s).onclick=function(){if(!P.length)return toast('কোনো শব্দ নেই');sub(function(){rVCard(0)},1)};
  $('#vqz',s).onclick=function(){if(D.length<4)return toast('কুইজের জন্য কমপক্ষে ৪টা শব্দ লাগবে');sub(function(){rVQuiz(null)},1)};
 }).catch(function(e){toast(e.message)});
}
function rVCard(i){
 var s=$('#s-sub');loadJS('vocab').then(function(D){
  var P=vpool(D);if(!P.length){back();return}if(i>=P.length)i=0;if(i<0)i=P.length-1;var x=P[i],m=LS.get('vmast',{}),h=LS.get('vhard',{});
  s.innerHTML='<div class="in">'+head('Flashcard',bn(i+1)+' / '+bn(P.length))+'<div class="pb"><i style="width:'+((i+1)/P.length*100)+'%"></i></div>'+
  '<div class="cd" style="border-radius:28px;padding:26px 20px;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center"><div style="font-size:42px;font-weight:800;word-break:break-word">'+esc(x.w)+'</div>'+spkb(64,true,'id="s1"')+'<div style="background:var(--pl);color:var(--pr);border-radius:99px;padding:6px 16px;font-weight:700;font-size:16px">উচ্চারণ: '+esc(x.p)+'</div><div style="height:1px;background:var(--ln);align-self:stretch"></div><div><div class="note" style="font-weight:700">বাংলা অর্থ</div><div style="font-size:22px;font-weight:800;margin-top:4px">'+esc(x.m)+'</div></div><div style="height:1px;background:var(--ln);align-self:stretch"></div><div style="text-align:left;align-self:stretch"><div class="note" style="font-weight:700;display:flex;align-items:center;justify-content:space-between">English Example '+spkb(34,false,'id="s2"')+'</div><div style="font-size:16.5px;line-height:1.55;margin-top:6px">'+hlw(x.e,x.w)+'</div></div></div>'+
  '<div style="display:flex;gap:10px"><button class="btn o" id="hd" type="button" style="flex:1">'+(h[x.w]?'★ কঠিন':'আবার দেখব')+'</button><button class="btn" id="kn" type="button" style="flex:1;background:'+(m[x.w]?'#16A34A':'var(--pr)')+'">'+(m[x.w]?'✓ জানি':'জানি ✓')+'</button></div><div style="display:flex;gap:10px"><button class="btn o" id="pv" type="button" style="flex:1">‹ আগের</button><button class="btn o" id="nx" type="button" style="flex:1">পরের ›</button></div></div>';
  wireBack(s);function go(k){show('sub',false,function(){rVCard(k)},1)}
  $('#s1',s).onclick=function(){speak(x.w)};$('#s2',s).onclick=function(){speak(x.e)};
  $('#kn',s).onclick=function(){if(m[x.w])delete m[x.w];else{m[x.w]=1;delete h[x.w];LS.set('vhard',h)}LS.set('vmast',m);go(i+1<P.length?i+1:0)};
  $('#hd',s).onclick=function(){h[x.w]=1;delete m[x.w];LS.set('vhard',h);LS.set('vmast',m);go(i+1<P.length?i+1:0)};
  $('#pv',s).onclick=function(){go(i-1)};$('#nx',s).onclick=function(){go(i+1)};
  setTimeout(function(){speak(x.w)},250);
 });
}
var VQ={t:'listen',n:0,ok:0,total:10,log:[]};
function rVQuiz(reset){
 var s=$('#s-sub');if(reset===null){VQ.n=0;VQ.ok=0;VQ.log=[]}
 loadJS('vocab').then(function(D){
  if(VQ.n>=VQ.total){s.innerHTML='<div class="in">'+head('কুইজ শেষ','')+'<div class="cd" style="text-align:center;padding:30px"><div class="note">আপনার স্কোর</div><div style="font-size:44px;font-weight:800;color:var(--pr)">'+bn(VQ.ok)+' / '+bn(VQ.total)+'</div></div><button class="btn f" id="ag" type="button">আবার খেলুন</button></div>';wireBack(s);$('#ag',s).onclick=function(){show('sub',false,function(){rVQuiz(null)},1)};addHist({mod:'Vocabulary',title:'Vocabulary কুইজ',sub:'Vocabulary · '+VQ.ok+'/'+VQ.total,correct:VQ.ok,total:VQ.total,wrong:VQ.total-VQ.ok,qa:VQ.log.slice(),ts:Date.now()});return}
  var x=D[Math.floor(Math.random()*D.length)],opts=[x];while(opts.length<4){var y=D[Math.floor(Math.random()*D.length)];if(opts.indexOf(y)<0)opts.push(y)}
  opts.sort(function(){return Math.random()-.5});var L=VQ.t==='listen';
  s.innerHTML='<div class="in">'+head('কুইজ','শুনুন, তারপর বাছুন · '+bn(VQ.n+1)+' / '+bn(VQ.total))+'<div class="chips"><div class="chip'+(L?' on':'')+'" data-t="listen">শুনে অর্থ</div><div class="chip'+(L?'':' on')+'" data-t="word">অর্থ দেখে শব্দ</div></div>'+
  '<div class="cd" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:24px"><div class="note">'+(L?'শব্দটা শুনুন':'এই অর্থের শব্দ কোনটা?')+'</div>'+(L?spkb(76,true,'id="qs"'):'<div style="font-size:24px;font-weight:800;text-align:center">'+esc(x.m)+'</div>')+'</div>'+
  '<div style="display:flex;flex-direction:column;gap:10px">'+opts.map(function(o,k){return '<div class="opt" data-k="'+k+'"><u></u>'+esc(L?o.m:o.w)+'</div>'}).join('')+'</div><div id="qr"></div></div>';
  wireBack(s);$$('.chip',s).forEach(function(c){c.onclick=function(){VQ.t=c.dataset.t;VQ.n=0;VQ.ok=0;VQ.log=[];rVQuiz()}});
  if(L){$('#qs',s).onclick=function(){speak(x.w)};setTimeout(function(){speak(x.w)},250)}
  var done=false;$$('.opt',s).forEach(function(o){o.onclick=function(){if(done)return;done=true;var ok=opts[+o.dataset.k]===x;if(ok)VQ.ok++;VQ.log.push({w:x.w,m:x.m,ok:ok,c:VQ.t==='listen'?opts[+o.dataset.k].m:opts[+o.dataset.k].w});
   $$('.opt',s).forEach(function(e){if(opts[+e.dataset.k]===x){e.style.cssText='border-color:#16A34A;background:rgba(22,163,74,.12)';e.insertAdjacentHTML('beforeend','<b style="margin-left:auto;color:#16A34A">✓</b>')}});
   if(!ok)o.style.cssText='border-color:#DC2626;background:rgba(220,38,38,.1)';
   $('#qr',s).innerHTML='<div class="cd"><b style="color:'+(ok?'#16A34A':'#DC2626')+'">'+(ok?'✓ সঠিক!':'✗ ভুল')+'</b><div class="note" style="margin-top:6px;font-size:13.5px;color:var(--tx)"><b>'+esc(x.w)+'</b> · উচ্চারণ: '+esc(x.p)+' · '+esc(x.m)+'<br>'+hlw(x.e,x.w)+'</div></div><button class="btn f" id="nq" type="button" style="margin-top:10px">পরের প্রশ্ন ›</button>';
   $('#nq',s).onclick=function(){VQ.n++;rVQuiz()};$('#nq',s).scrollIntoView({block:'nearest'})}});
 });
}

/* ---------- History ---------- */
var SKH='<div class="sk"></div><div class="sk"></div><div class="sk s2"></div>';
var hf='All',hq='',hfrom='',hto='';
function ago(ts){var d=Math.floor((Date.now()-ts)/864e5);return d<=0?'আজ':d===1?'গতকাল':bn(d)+' দিন আগে'}
var MIC={Reading:'📖',Listening:'🎧',Writing:'✍️',Speaking:'🎤',Mock:'🏆'};
function rHistory(){
 var s=$('#s-history'),all=hist();
 var bs=all.filter(function(h){return h.band}).map(function(h){return h.band});
 var avg1=bs.length?bs.reduce(function(a,b){return a+b},0)/bs.length:0,best=bs.length?Math.max.apply(0,bs):0;
 var f=all.filter(function(h){if(hf!=='All'&&h.mod!==hf)return false;if(hq&&(h.title+' '+(h.sub||'')).toLowerCase().indexOf(hq.toLowerCase())<0)return false;var d=new Date(h.ts).toISOString().slice(0,10);return (!hfrom||d>=hfrom)&&(!hto||d<=hto)});
 var pills=['All','Mock','Listening','Reading','Writing','Speaking'];
 s.innerHTML='<div class="in"><div><h1 class="h1">My Results</h1><div class="sub">Every attempt you have made, with scores and feedback</div></div>'
 +'<div class="mrs"><div class="cd"><small>Total attempts</small><b>'+all.length+'</b></div><div class="cd"><small>Average band</small><b>'+(avg1?avg1.toFixed(1):'—')+'<i>/9.0</i></b></div><div class="cd"><small>Best band</small><b>'+(best?best.toFixed(1):'—')+'<i>/9.0</i></b></div><div class="cd"><small>Reports ready</small><b>'+bs.length+'<i>/'+all.length+'</i></b></div></div>'
 +'<div class="chips">'+pills.map(function(p){return '<div class="chip'+(p===hf?' on':'')+'" data-p="'+p+'">'+p+'</div>'}).join('')+'</div>'
 +'<div class="mrq"><input class="ki" id="hq" placeholder="🔍 Search by test name" value="'+esc(hq)+'"><button class="btn o" id="hfl" type="button">'+((hfrom||hto)?'📅 ✕':'Filters')+'</button></div>'
 +'<div class="note" style="margin:2px 2px 8px">Showing '+f.length+' of '+all.length+' attempts</div><div id="mrl"></div></div>';
 $$('[data-p]',s).forEach(function(c){c.onclick=function(){hf=c.dataset.p;rHistory()}});
 var q=$('#hq',s);q.oninput=function(){hq=q.value;var pos=q.selectionStart;rHistory();var n=$('#hq',s);n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}};
 $('#hfl',s).onclick=function(){if(hfrom||hto){hfrom=hto='';rHistory();return}dlg('<b>তারিখ বেছে নিন</b><label class="note">থেকে</label><input class="ki" type="date" id="df"><label class="note">পর্যন্ত</label><input class="ki" type="date" id="dt">',function(o){hfrom=$('#df',o).value;hto=$('#dt',o).value;rHistory()},'দেখুন')};
 var box=$('#mrl',s);
 if(!f.length){box.innerHTML='<div class="empty">কোনো ফলাফল নেই।</div>';return}
 box.innerHTML=f.map(function(h){var sub=h.total?bn(h.correct)+'/'+bn(h.total)+' correct':(h.sub||h.mod);
  return '<div class="cd mra"><div class="mri">'+(MIC[h.mod]||'📝')+'</div><div class="mrt"><b>'+esc(h.title)+'</b><span>'+esc(h.mod)+' · '+esc(sub)+'</span><span>'+fdate(h.ts)+' · '+ago(h.ts)+'</span></div><div class="mrb">'+(h.band?'<b>'+h.band.toFixed(1)+'</b><i>/9.0</i>':'<i>—</i>')+'</div><div class="mrx"><button class="btn f" data-r="'+h.id+'" type="button">Report</button><button class="btn o" data-t="'+h.id+'" type="button">Retake</button></div></div>'}).join('');
 $$('[data-r]',box).forEach(function(b){b.onclick=function(){var id=b.dataset.r;sub(function(){rDetail(id)},4)}});
 $$('[data-t]',box).forEach(function(b){b.onclick=function(){var h=all.filter(function(x){return x.id===b.dataset.t})[0];if(!h)return;
  if(h.mod==='Reading'&&h.file)openTest(h.file,h.title);
  else if(h.mod==='Writing'&&h.wid){var p=h.wid.split('_');sub(function(){rWritingEdit(p[0],+p[1])},2)}
  else if(h.mod==='Speaking')show('practice');else show('learn')}});
}
function rDetail(id,rec,adm){
 var s=$('#s-sub'),h=rec||LS.get('hist',[]).filter(function(x){return x.id===id})[0];
 if(!h){s.innerHTML='<div class="in">'+head('রেকর্ড','')+'<div class="empty">রেকর্ড পাওয়া যায়নি।</div></div>';wireBack(s);return}
 var body='<div class="cd"><div class="band"><div class="bx t"><small>Band</small><b>'+(h.band?h.band.toFixed(1):'—')+'</b></div>'+(h.total?'<div class="bx"><small>সঠিক / ভুল</small><b style="font-size:28px"><span style="color:#16A34A">'+bn(h.correct)+'</span> / <span style="color:#DC2626">'+bn(h.wrong)+'</span></b><span>মোট '+bn(h.total)+'টি প্রশ্ন</span></div>':'<div class="bx"><small>মডিউল</small><b style="font-size:24px">'+esc(h.mod)+'</b></div>')+'</div></div><div class="cd" style="font-size:13.5px;color:var(--mu)">'+esc(h.title)+'<br>তারিখ: '+fdate(h.ts)+' · সময়: '+ftime(h.ts)+'</div>';
 if(!adm&&h.mod==='Reading'&&h.file)body+='<button class="btn f" id="again" type="button">টেস্টটা আবার দিন</button>';
 if(h.items){var ks=Object.keys(h.items).sort(function(a,b){return a-b}),ct=ks.filter(function(k){return h.items[k].ok}).length;body+='<div class="sec">প্রশ্ন অনুযায়ী ফলাফল</div><div class="chips"><div class="chip on" data-q="all">সব ('+bn(ks.length)+')</div><div class="chip" data-q="bad">ভুল ('+bn(ks.length-ct)+')</div><div class="chip" data-q="ok">সঠিক ('+bn(ct)+')</div></div><div class="cd rl" id="qlist">'+ks.map(function(k){var it=h.items[k];return '<div class="rr" data-ok="'+(it.ok?1:0)+'" style="align-items:flex-start"><div class="ic" style="width:36px;height:36px;border-radius:10px;background:'+(it.ok?'rgba(22,163,74,.15)':'rgba(220,38,38,.12)')+';color:'+(it.ok?'#16A34A':'#DC2626')+';font-weight:800;font-size:15px">'+(it.ok?'✓':'✗')+'</div><div class="ct"><b>Q'+k+'</b><span style="display:block;margin-top:2px">আপনার উত্তর: <b style="color:'+(it.ok?'#16A34A':'#DC2626')+'">'+esc(it.yours||'(উত্তর দেননি)')+'</b></span>'+(it.ok?'':'<span style="display:block">সঠিক উত্তর: <b style="color:#16A34A">'+esc(it.show)+'</b></span>')+'</div></div>'}).join('')+'</div>'}else if(h.mod==='Reading')body+='<div class="note">এই পুরনো রেকর্ডে প্রশ্নভিত্তিক বিবরণ সেভ করা নেই। নতুন টেস্ট দিলে দেখা যাবে।</div>';
 if(h.qa){body+='<div class="sec">প্রশ্ন অনুযায়ী ফলাফল</div><div class="cd rl">'+h.qa.map(function(it,i){return '<div class="rr" style="align-items:flex-start"><div class="ic" style="width:36px;height:36px;border-radius:10px;background:'+(it.ok?'rgba(22,163,74,.15)':'rgba(220,38,38,.12)')+';color:'+(it.ok?'#16A34A':'#DC2626')+';font-weight:800">'+(it.ok?'✓':'✗')+'</div><div class="ct"><b>'+esc(it.w)+'</b><span style="display:block">সঠিক: '+esc(it.m)+'</span>'+(it.ok?'':'<span style="display:block">আপনার উত্তর: <b style="color:#DC2626">'+esc(it.c)+'</b></span>')+'</div></div>'}).join('')+'</div>'}
 if(h.teacher)body+='<div class="cd" style="border-left:4px solid #16A34A"><b style="font-size:14px">✍️ শিক্ষকের মন্তব্য'+(h.teacher.band?' · Band '+Number(h.teacher.band).toFixed(1):'')+'</b><div class="note" style="margin-top:6px;color:var(--tx);font-size:14px;line-height:1.6">'+md(h.teacher.comment||'')+'</div></div>';
 if(h.mod==='Writing'){body+='<div class="cd"><b style="font-size:14px">প্রশ্ন</b><div class="note" style="margin-top:6px;color:var(--tx);font-size:14px">'+esc(h.q||'')+'</div></div><div class="cd"><b style="font-size:14px">আপনার উত্তর</b><div class="note" style="margin-top:6px;color:var(--tx);font-size:14px;line-height:1.6">'+md(h.essay||'')+'</div></div>'+(h.fb?fbHTML(h.fb,h.essay):'')}
 if(h.mod==='Speaking'){body+='<div class="cd"><b style="font-size:14px">ফিডব্যাক</b><div class="note" style="margin-top:6px;color:var(--tx);font-size:14px;line-height:1.6">'+md(h.text||'')+'</div></div><div class="cd"><b style="font-size:14px">আপনার কথা (ট্রান্সক্রিপ্ট)</b><div class="note" style="margin-top:6px;line-height:1.6">'+md((h.transcript||[]).join('\n'))+'</div></div>'}
 if(!adm)body+='<button class="btn o" id="del" type="button" style="color:#DC2626;border-color:#DC2626">রেকর্ড মুছুন</button>';
 s.innerHTML='<div class="in">'+head('রেকর্ডের বিস্তারিত',esc(h.mod))+body+'</div>';wireBack(s);
 var a=$('#again',s);if(a)a.onclick=function(){openTest(h.file,h.title)};
 $$('[data-q]',s).forEach(function(c){c.onclick=function(){$$('[data-q]',s).forEach(function(x){x.classList.remove('on')});c.classList.add('on');$$('#qlist .rr',s).forEach(function(r){r.style.display=(c.dataset.q==='all'||(c.dataset.q==='ok')===(r.dataset.ok==='1'))?'':'none'})}});
 if($('#del',s))$('#del',s).onclick=function(){if(confirm('এই রেকর্ড মুছবেন?')){LS.set('hist',LS.get('hist',[]).filter(function(x){return x.id!==id}));back()}};
}

/* ---------- Progress ---------- */
function rProgress(){
 var s=$('#s-progress'),mods=['Listening','Reading','Writing','Speaking'],h=hist();
 $$('.mod .mr',s).forEach(function(r,i){var a=avg(mods[i]),n=h.filter(function(x){return x.mod===mods[i]}).length;$('.sc span',r).textContent=a?a.toFixed(1):'—';var c=$('.ct',r);c.innerHTML='<b>'+mods[i]+'</b><span>'+bn(n)+'টি টেস্ট</span>'});
 var m=LS.get('study',{}),tot=0;Object.keys(m).forEach(function(k){tot+=m[k]});
 var k=$$('.kp .cd',s);$('small',k[0]).textContent='মোট পড়ার সময়';$('b',k[0]).textContent=hm(tot);$('small',k[1]).textContent='টেস্ট শেষ';$('b',k[1]).textContent=bn(h.length);
 var pl=$('polyline',s),b=h.filter(function(x){return x.band}).reverse().slice(-10);
 if(pl){if(b.length>1){pl.setAttribute('points',b.map(function(x,i){return (10+i*(302/(b.length-1)))+','+(125-x.band/9*115)}).join(' '));pl.style.display=''}else pl.style.display='none'}
 var bm=mods.map(function(x){return [x,avg(x)]}).filter(function(x){return x[1]}).sort(function(a,b){return b[1]-a[1]});
 var g=$$('.grid2 .tile span',s);g[0].textContent=bm.length?bm[0][0]+' · '+bm[0][1].toFixed(1):'ডেটা জমলে দেখাবে';g[1].textContent=bm.length>1?bm[bm.length-1][0]+' · '+bm[bm.length-1][1].toFixed(1):'ডেটা জমলে দেখাবে';
 // last 7 days + exam plan
 var box=$('#pxtra');if(!box){box=document.createElement('div');box.id='pxtra';box.style.cssText='display:flex;flex-direction:column;gap:16px';$('.grid2',s).after(box)}
 var days=[],i;for(i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var key=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);days.push([d.toLocaleDateString('bn-BD',{weekday:'short'}),Math.round(m[key]||0)])}
 var mx=Math.max.apply(0,days.map(function(x){return x[1]}).concat([30])),best=h.filter(function(x){return x.band}).map(function(x){return x.band}),ex=examInfo(),tg=LS.get('target',7),cu=avg(),plan='';
 plan=(ex&&ex.left>0)?('পরীক্ষা পর্যন্ত <b>'+bn(ex.left)+' দিন</b> বাকি। '+(cu?(cu>=tg?'আপনি লক্ষ্য Band-এ আছেন, ধরে রাখুন!':'এখন গড় '+cu.toFixed(1)+', লক্ষ্য '+tg.toFixed(1)+' → মাসে প্রায় '+(((tg-cu)/(ex.left/30))).toFixed(1)+' Band বাড়াতে হবে।'):'কয়েকটা টেস্ট দিলে প্ল্যান দেখাবে।')):'Settings-এ Exam Date দিলে পরীক্ষার প্ল্যান এখানে দেখাবে।';
 box.innerHTML='<div class="cd"><b style="font-size:15px">শেষ ৭ দিনের পড়ার সময়</b><div style="display:flex;align-items:flex-end;gap:8px;height:110px;margin-top:12px">'+days.map(function(x){return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;justify-content:flex-end;height:100%"><div style="font-size:10px;color:var(--mu)">'+(x[1]?bn(x[1]):'')+'</div><div style="width:100%;border-radius:6px;background:var(--pr);height:'+Math.max(3,x[1]/mx*80)+'px"></div><div style="font-size:10.5px;color:var(--mu)">'+x[0]+'</div></div>'}).join('')+'</div></div><div class="kp"><div class="cd"><small>সেরা Band</small><b>'+(best.length?Math.max.apply(0,best).toFixed(1):'—')+'</b></div><div class="cd"><small>গড় Band</small><b>'+(cu?cu.toFixed(1):'—')+'</b></div></div><div class="cd"><b style="font-size:15px">পরীক্ষার প্ল্যান</b><div class="note" style="margin-top:6px;font-size:13.5px;line-height:1.6">'+plan+'</div></div>';
 var nn=$$('.note',s);nn[nn.length-1].style.display='none';var sb=$('.sub',s);sb.textContent='আপনার সব রেকর্ড থেকে';
}


/* ---------- profile picture ---------- */
function avatar(){return LS.get('avatar','')}
function paintAv(el,name){var a=avatar();if(a){el.textContent='';el.style.backgroundImage='url('+a+')';el.style.backgroundSize='cover';el.style.backgroundPosition='center'}else{el.style.backgroundImage='';el.textContent=(name||'স').charAt(0)}}
function pickAvatar(){
 var inp=document.createElement('input');inp.type='file';inp.accept='image/*';
 inp.onchange=function(){var f=inp.files[0];if(!f)return;var fr=new FileReader();fr.onload=function(){var img=new Image();img.onload=function(){cropDlg(img)};img.onerror=function(){toast('ছবিটা খোলা যায়নি')};img.src=fr.result};fr.readAsDataURL(f)};inp.click();
}
function cropDlg(img){
 var S=260,z=1,ox=0,oy=0,base=Math.max(S/img.width,S/img.height);
 var o=dlg('<b>প্রোফাইল ছবি সেট করুন</b><div class="note">আঙুল দিয়ে ছবি সরান, নিচের স্লাইডার দিয়ে ছোট-বড় করুন</div><div style="display:flex;justify-content:center"><canvas id="cv" width="'+S+'" height="'+S+'" style="width:'+S+'px;height:'+S+'px;border-radius:50%;background:#ddd;touch-action:none;cursor:grab"></canvas></div><input type="range" id="zm" min="1" max="3" step="0.01" value="1" style="width:100%">',function(o){
  var out=document.createElement('canvas');out.width=out.height=256;draw(out.getContext('2d'),256/S);LS.set('avatar',out.toDataURL('image/jpeg',.85));rSettings();toast('প্রোফাইল ছবি সেভ হয়েছে')},'সেভ করুন');
 var cv=$('#cv',o),cx=cv.getContext('2d');
 function lim(){var w=img.width*base*z,h=img.height*base*z;ox=Math.max(-(w-S)/2,Math.min((w-S)/2,ox));oy=Math.max(-(h-S)/2,Math.min((h-S)/2,oy))}
 function draw(c,k){var w=img.width*base*z*k,h=img.height*base*z*k;c.fillStyle='#fff';c.fillRect(0,0,S*k,S*k);c.drawImage(img,(S*k-w)/2+ox*k,(S*k-h)/2+oy*k,w,h)}
 function paint(){lim();draw(cx,1)}paint();
 $('#zm',o).oninput=function(){z=+this.value;paint()};
 var dr=null;cv.onpointerdown=function(e){dr={x:e.clientX,y:e.clientY,ox:ox,oy:oy};cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=function(e){if(!dr)return;ox=dr.ox+(e.clientX-dr.x);oy=dr.oy+(e.clientY-dr.y);paint()};
 cv.onpointerup=function(){dr=null};
}

/* ---------- Settings ---------- */

/* ---------- admin ---------- */
function rAdmin(){var s=$('#s-sub');if(window.IMAdmin)IMAdmin.open({s:s,head:head,wireBack:wireBack,esc:esc,fdate:fdate,ftime:ftime,bn:bn,toast:toast,dlg:dlg,detail:rDetail,sub:sub,back:back});else s.innerHTML='<div class="in">'+head('অ্যাডমিন','')+'<div class="cd note">লোড হয়নি</div></div>'}
function rAdminUser(u){
 show('sub',true,function(){var s=$('#s-sub');s.innerHTML='<div class="in">'+head(esc(u.name||u.email),esc(u.email||''))+'<div id="ad">'+SKH+'</div></div>';wireBack(s);
  IMSync.userHist(u.uid).then(function(a){
   $('#ad',s).outerHTML=a.length?a.map(function(h,i){return '<div class="cd" data-i="'+i+'" style="cursor:pointer"><b>'+esc(h.title||h.mod)+'</b><div class="note" style="font-size:13px;margin-top:4px">'+fdate(h.ts)+' · '+ftime(h.ts)+(h.band?' · Band '+Number(h.band).toFixed(1):'')+(h.total!=null?' · সঠিক '+bn(h.correct)+'/'+bn(h.total):'')+' · <span style="color:var(--pr,#2563EB);font-weight:700">রিপোর্ট দেখুন ›</span></div></div>'}).join(''):'<div class="cd note">কোনো রেকর্ড নেই</div>';$$('[data-i]',s).forEach(function(c){c.onclick=function(){var h=a[+c.dataset.i];sub(function(){rDetail(h.id,h,true)},5)}})}).catch(function(e){$('#ad',s).textContent='লোড হয়নি: '+((e&&e.code)||e)})},1)}
function rSettings(){
 var s=$('#s-settings'),rows=$$('.st',s);
 function setv(r,v){var sp=$('span',r);if(sp)sp.textContent=v}
 rows.forEach(function(r){var n=$('b',r).textContent.trim();
  if(n==='Exam Type'){r.style.display='none'}
  if(n==='নাম'){setv(r,LS.get('name','আপনার নাম'));r.onclick=function(){dlg('<b>আপনার নাম</b><input class="ki" id="v" value="'+esc(LS.get('name',''))+'">',function(o){LS.set('name',$('#v',o).value.trim());rSettings()})}}
  if(n==='Target Band'){setv(r,LS.get('target',7).toFixed(1));r.onclick=function(){dlg('<b>Target Band</b><select class="ki" id="v">'+[5,5.5,6,6.5,7,7.5,8,8.5,9].map(function(x){return '<option'+(x===LS.get('target',7)?' selected':'')+'>'+x.toFixed(1)+'</option>'}).join('')+'</select>',function(o){LS.set('target',parseFloat($('#v',o).value));rSettings()})}}
  if(n==='Daily Goal'){setv(r,hm(LS.get('goal',90)));r.onclick=function(){var g=LS.get('goal',90);dlg('<b>দিনে কতক্ষণ পড়বেন?</b><div style="display:flex;gap:10px;align-items:center"><input class="ki" id="gh" type="number" min="0" max="16" value="'+Math.floor(g/60)+'"><span>ঘণ্টা</span><input class="ki" id="gm" type="number" min="0" max="59" value="'+(g%60)+'"><span>মিনিট</span></div>',function(o){var v=(+$('#gh',o).value||0)*60+(+$('#gm',o).value||0);if(v<5){toast('কমপক্ষে ৫ মিনিট দিন');return false}LS.set('goal',v);rSettings()})}}
  if(n==='Theme'){setv(r,{light:'Light',dark:'Dark',auto:'Auto'}[LS.get('theme','auto')]);r.onclick=function(){var o=['light','dark','auto'],t=o[(o.indexOf(LS.get('theme','auto'))+1)%3];LS.set('theme',t);theme();rSettings()}}
  if((n==='Gemini API Key'||n==='AI সেটআপ')&&IMAI.on()){r.style.display='none'}
  if((n==='Gemini API Key'||n==='AI সেটআপ')&&!IMAI.on()){$('b',r).textContent='AI সেটআপ';setv(r,getKey()?'✓ চালু'+(LS.get('aiName','')?' · '+LS.get('aiName',''):''):'সেটআপ করুন');r.onclick=function(){if(!getKey()){aiWizard(rSettings);return}dlg('<b>Gemini API Key</b><input class="ki" id="v" value="'+esc(getKey())+'" placeholder="AIza…"><div class="note">aistudio.google.com থেকে নিন। শুধু এই ডিভাইসে থাকে।</div>',function(o){setKey($('#v',o).value.trim());rSettings()})}}
  if(n==='Backup'){r.onclick=function(){var d={};Object.keys(localStorage).forEach(function(k){if(k.indexOf('im_')===0||k==='ielts_gkey')d[k]=localStorage[k]});var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='ielts-master-backup.json';a.click()}}
  if(n==='Restore'){r.onclick=function(){var i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=function(){var fr=new FileReader();fr.onload=function(){try{var d=JSON.parse(fr.result);Object.keys(d).forEach(function(k){if(k.indexOf('im_')===0||k==='ielts_gkey')localStorage[k]=d[k]});toast('Restore হয়েছে');theme();rSettings()}catch(e){toast('ফাইলটি ঠিক নেই')}};fr.readAsText(i.files[0])};i.click()}}
  if(n==='Privacy'){r.onclick=function(){toast('আপনার টেস্টের ফলাফল আপনার আইডিতে ক্লাউডে সেভ হয় ও অ্যাডমিন দেখতে পারেন। AI ফিডব্যাকের সময় লেখা/উত্তর Gemini-তে যায়।')}}
  if(n==='ভাষা'||n==='Audio'||n==='About'){r.onclick=function(){toast('শীঘ্রই')}}
  if(/AI ফিডব্যাক চালু/.test(n)){var tg=$('.tg',r);tg.classList.toggle('off',!LS.get('ai',true));r.onclick=function(){LS.set('ai',!LS.get('ai',true));rSettings()}}
 });
 var pr=$('#avrow');if(!pr){var nr=rows.filter(function(r){return $('b',r).textContent.trim()==='নাম'})[0];pr=document.createElement('div');pr.id='avrow';pr.className='st';pr.innerHTML='<div class="av" style="width:44px;height:44px;font-size:17px"></div><b>প্রোফাইল ছবি</b><span></span>';nr.before(pr)}
 paintAv($('.av',pr),LS.get('name','')||'স');$('span',pr).textContent=avatar()?'বদলান':'আপলোড করুন';pr.onclick=function(){if(avatar()){dlg('<b>প্রোফাইল ছবি</b>',function(){pickAvatar()},'নতুন ছবি');var o=$$('#app > div').pop();var b=document.createElement('button');b.className='btn o';b.type='button';b.textContent='ছবি সরান';b.style.cssText='color:#DC2626;border-color:#DC2626';b.onclick=function(){LS.set('avatar','');o.remove();rSettings()};$('.cd',o).insertBefore(b,$('.cd>div:last-child',o))}else pickAvatar()};
 var ac=$('#acrow');if(!ac){ac=document.createElement('div');ac.id='acrow';ac.className='st';ac.innerHTML='<b>অ্যাকাউন্ট</b><span></span>';pr.parentNode.insertBefore(ac,pr)}
 $('span',ac).textContent=(window.IMAuth&&IMAuth.email())||'লগ ইন করা';ac.onclick=function(){dlg('<b>লগ আউট করবেন?</b><div class="note" style="margin:8px 0">'+esc((window.IMAuth&&IMAuth.email())||'')+'</div>',function(){if(window.IMAuth)IMAuth.logout()},'লগ আউট')};
 var ar=$('#adrow');if(window.IMSync&&IMSync.viewer()){if(!ar){ar=document.createElement('div');ar.id='adrow';ar.className='st';ar.innerHTML='<b>অ্যাডমিন প্যানেল</b><span>ইউজারদের কাজ দেখুন</span>';ac.parentNode.insertBefore(ar,ac.nextSibling)}ar.onclick=function(){sub(rAdmin,5)}}
 // Exam date row (after Target Band)
 var er=$('#exrow');if(!er){var tr=rows.filter(function(r){return $('b',r).textContent.trim()==='Target Band'})[0];er=document.createElement('div');er.id='exrow';er.className='st';er.innerHTML='<b>Exam Date</b><span></span>';tr.after(er)}
 var e=examInfo();$('span',er).textContent=e?fdate(e.date)+' · '+(e.left>0?bn(e.left)+' দিন বাকি':'পেরিয়ে গেছে'):'সেট করুন';
 er.onclick=function(){dlg('<b>পরীক্ষার তারিখ</b><input class="ki" type="date" id="v" value="'+esc(LS.get('exam',''))+'">',function(o){LS.set('exam',$('#v',o).value);rSettings()})};
 var pc=$('#explan');if(!pc){pc=document.createElement('div');pc.id='explan';pc.className='cd';er.parentNode.after(pc)}
 var cu=avg(),tg=LS.get('target',7);
 pc.innerHTML=e&&e.left>0?'<b style="font-size:15px">পরীক্ষার প্ল্যান</b><div class="note" style="margin-top:6px;font-size:13.5px;line-height:1.65">আজ থেকে <b>'+bn(e.left)+' দিন</b> বাকি (প্রায় '+bn(Math.ceil(e.left/7))+' সপ্তাহ)।<br>লক্ষ্য Band: <b>'+tg.toFixed(1)+'</b> · এখনকার গড়: <b>'+(cu?cu.toFixed(1):'—')+'</b><br>'+(cu&&cu<tg?'প্রতি সপ্তাহে প্রায় <b>'+((tg-cu)/Math.max(1,e.left/7)).toFixed(2)+'</b> Band বাড়াতে হবে। প্রতিদিন '+hm(LS.get('goal',90))+' পড়লে ভালো।':'প্রতিদিন '+hm(LS.get('goal',90))+' পড়া চালিয়ে যান।')+'</div>':'<div class="note">Exam Date দিলে এখানে পরীক্ষার প্ল্যান দেখাবে।</div>';
}
function theme(){var t=LS.get('theme','auto'),d=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);$('#app').classList.toggle('dk',d);document.body.classList.toggle('dk',d);var m=$('meta[name=theme-color]');if(m)m.content=d?'#0B1220':'#2563EB'}
theme();
function goBack(){
 if(!$('#viewer').hidden){closeViewer();return true}
 if($('[data-ok]')&&document.querySelector('#app > div[style*="z-index:40"]')){document.querySelector('#app > div[style*="z-index:40"]').remove();return true}
 if(stack.length){back();return true}
 if(cur.id!=='home'){show('home',false);return true}
 return false}
try{history.pushState({im:1},'')}catch(e){}
window.addEventListener('popstate',function(){if(goBack()){try{history.pushState({im:1},'')}catch(e){}}});
document.addEventListener('keydown',function(e){if(e.key==='Escape')goBack()});
document.addEventListener('backbutton',function(){if(!goBack()){if(window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App)Capacitor.Plugins.App.exitApp()}});
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){});
show('home',false);
window.addEventListener('imauth',function(){show('home',false);});window.addEventListener('imsynced',function(){show(cur.id,false,cur.fn,cur.tab)});
})();
