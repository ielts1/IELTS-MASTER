(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LS={get:function(k,d){try{var v=localStorage.getItem('im_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem('im_'+k,JSON.stringify(v))}catch(e){}}};
var ORDER=['home','learn','practice','progress','history','settings'];
var NOTAB=['reading','listening','speaking'];
var cur='home',stack=[];
function toast(m){var t=document.createElement('div');t.textContent=m;t.style.cssText='position:fixed;left:50%;bottom:100px;transform:translateX(-50%);background:#0F172A;color:#fff;padding:10px 16px;border-radius:12px;font:600 13px sans-serif;z-index:50;max-width:80%;text-align:center';document.body.appendChild(t);setTimeout(function(){t.remove()},2400)}
function show(id,push){
 if(push!==false&&cur!==id)stack.push(cur);
 $$('.scr').forEach(function(s){s.hidden=s.id!=='s-'+id});
 cur=id;var i=ORDER.indexOf(id);
 $$('nav .tab').forEach(function(t,k){t.classList.toggle('on',k===i)});
 $('nav').style.display=NOTAB.indexOf(id)>=0?'none':'';
 window.scrollTo(0,0);render(id);
}
function back(){show(stack.length?stack.pop():'home',false)}
$$('nav .tab').forEach(function(t,k){t.onclick=function(){stack=[];show(ORDER[k],false)}});

/* ---------- history / stats ---------- */
function hist(){return LS.get('hist',[])}
function addHist(h){var a=hist();a.unshift(h);LS.set('hist',a.slice(0,300));var d=LS.get('days',[]),t=new Date().toISOString().slice(0,10);if(d.indexOf(t)<0){d.push(t);LS.set('days',d)}}
function fdate(ts){return new Date(ts).toLocaleDateString('bn-BD',{day:'numeric',month:'short'})}
function avg(m){var a=hist().filter(function(h){return h.band&&(!m||h.mod===m)}).map(function(h){return h.band});return a.length?Math.round(a.reduce(function(x,y){return x+y},0)/a.length*2)/2:null}
function streak(){var d=LS.get('days',[]),n=0,x=new Date();for(;;){var s=x.toISOString().slice(0,10);if(d.indexOf(s)>=0){n++;x.setDate(x.getDate()-1)}else if(n===0){x.setDate(x.getDate()-1);if(d.indexOf(x.toISOString().slice(0,10))<0)break}else break}return n}
function histRow(h){return '<div class="rr"><div class="ct"><b>'+h.title+'</b><span>'+fdate(h.ts)+' · '+h.sub+'</span></div>'+(h.band?'<div class="bd">'+h.band.toFixed(1)+'</div>':'')+'</div>'}
function fill(el,rows){el.innerHTML=rows.length?rows.map(histRow).join(''):'<div class="empty">এখনও কোনো রেকর্ড নেই। একটা টেস্ট শুরু করুন।</div>'}

/* ---------- renderers ---------- */
function render(id){
 var f={home:rHome,progress:rProgress,history:rHistory,settings:rSettings,reading:rReading,listening:rListening,writing:rWriting,speaking:rSpeaking,learn:rLearn,practice:function(){}}[id];if(f)f()}
function rHome(){
 var s=$('#s-home'),b=$$('.band .bx b',s),tg=LS.get('target',7);b[0].textContent=tg.toFixed(1);var o=avg();b[1].textContent=o?o.toFixed(1):'—';
 var h=$('.hint',s);if(h)h.style.display='none';
 var g=LS.get('goal',90),sm=$$('.two .sm',s);$('b',sm[0]).textContent='0 / '+g+' মি.';$('.pb i',sm[0]).style.width='0';
 var st=streak();$('b',sm[1]).textContent=st+' দিন';$('.pb i',sm[1]).style.width=Math.min(100,st*14)+'%';
 var last=hist()[0],cc=$$('.cd',s).filter(function(c){return $('.cont',c)})[0];
 if(last){$('.ct b',cc).textContent='Continue · '+last.title;$('.ct span',cc).textContent=last.sub}else{$('.ct b',cc).textContent='শুরু করুন';$('.ct span',cc).textContent='Practice থেকে একটা টেস্ট বেছে নিন'}
 $('.btn',cc).onclick=function(){show('practice')};
 var mods=['Listening','Reading','Writing','Speaking'];
 $$('.mod .mr',s).forEach(function(r,i){var a=avg(mods[i]);$('.sc b',r).textContent=a?a.toFixed(1):'—';$('.sc span',r).textContent=a?Math.round(a/9*100)+'%':'';$('.pb i',r).style.width=a?(a/9*100)+'%':'0';r.onclick=function(){goMod(mods[i])}});
 $('.mock .btn',s).onclick=function(){show('practice')};
 var rl=$('.rl',s);fill(rl,hist().slice(0,3));
 $$('.sec a',s).forEach(function(a){a.onclick=function(e){e.preventDefault();show(/History/.test(a.textContent)?'history':'learn')}});
 $$('.rec .cd',s).forEach(function(c){c.onclick=function(){show('learn')}});
}
function goMod(m){show({Listening:'listening',Reading:'reading',Writing:'writing',Speaking:'speaking'}[m])}
function rLearn(){
 var s=$('#s-learn');
 $$('.tile,.hero .btn',s).forEach(function(t){t.onclick=function(){toast('এই অংশের কনটেন্ট শীঘ্রই যোগ হবে')}});
}
function rPractice(){}
(function(){var s=$('#s-practice');$$('.mod .mr',s).forEach(function(r,i){r.onclick=function(){goMod(['Listening','Reading','Writing','Speaking'][i])}});$('.mock .btn',s).onclick=function(){toast('Full Mock Test শীঘ্রই আসছে – আপাতত চারটি মডিউল আলাদা দিন')};
 var cd=$$('.cd',s).filter(function(c){return /AI পার্টনার/.test(c.textContent)})[0];if(cd)cd.onclick=function(){show('speaking')};
 var ct=$$('.cd',s).filter(function(c){return /Full Test 11/.test(c.textContent)})[0];if(ct){var b=$('.btn',ct);if(b)b.onclick=function(){openTest('full',11)}}
 $$('.chip',s).forEach(function(c){c.onclick=function(){$$('.chip',s).forEach(function(x){x.classList.remove('on')});c.classList.add('on')}})})();

/* ---------- Reading (real tests from ielts-rep) ---------- */
var rtab='full';
function openTest(kind,n){
 var nn=('0'+n).slice(-2),url='reading/'+(kind==='full'?'full-test-':'test-')+nn+'.html',title=(kind==='full'?'Full Test ':'Single Test ')+n;
 $('#vtitle').textContent=title;$('#vf').src=url;$('#viewer').hidden=false;
 addHist({mod:'Reading',title:title,sub:'Reading · শুরু করা হয়েছে',ts:Date.now()});
}
$('#vback').onclick=function(){$('#viewer').hidden=true;$('#vf').src='about:blank'};
function rReading(){
 var s=$('#s-reading'),F=window.FULL_TESTS||[],S=window.SINGLE_TESTS||[];
 var list=(rtab==='full'?F.slice().reverse():S.slice()).map(function(t){var k=rtab;return '<div class="mr" data-k="'+k+'" data-n="'+t.n+'"><div class="ic" style="background:var(--rb);color:var(--rc);font-weight:800">'+t.n+'</div><div class="ct"><b>'+(k==='full'?'Full Test '+t.n:(t.t||'Test '+t.n))+'</b><span>'+(k==='full'?'3 passage · 40 প্রশ্ন · ':'')+t.d+'</span></div><div class="sc"><span>›</span></div></div>'}).join('');
 s.innerHTML='<div class="in"><div class="top"><button class="ib" id="rb" type="button" aria-label="পেছনে"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="wl"><b>Reading</b><small>Single '+S.length+' · Full '+F.length+'</small></div></div><div class="chips"><div class="chip'+(rtab==='full'?' on':'')+'" data-t="full">Full Test</div><div class="chip'+(rtab==='single'?' on':'')+'" data-t="single">Single Test</div></div><div class="cd mod">'+list+'</div></div>';
 $('#rb',s).onclick=back;
 $$('.chip',s).forEach(function(c){c.onclick=function(){rtab=c.dataset.t;rReading()}});
 $$('.mr',s).forEach(function(r){r.onclick=function(){openTest(r.dataset.k,+r.dataset.n)}});
}

/* ---------- Listening (pack system) ---------- */
function rListening(){
 var s=$('#s-listening'),packs=window.LISTENING_TESTS||[];
 var body=packs.length?packs.map(function(p){return '<div class="mr" data-u="'+p.url+'" data-t="'+p.title+'"><div class="ic" style="background:var(--lb);color:var(--lc)"><svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/></svg></div><div class="ct"><b>'+p.title+'</b><span>'+(p.sub||'')+'</span></div><div class="sc"><span>›</span></div></div>'}).join(''):'<div class="empty"><b>এখনও কোনো Listening টেস্ট যোগ করা হয়নি।</b><br>অডিও ও প্রশ্ন যোগ করলে (listening/ ফোল্ডার, README দেখুন) এখানে নিজে থেকে দেখা যাবে।</div>';
 s.innerHTML='<div class="in"><div class="top"><button class="ib" id="lb" type="button" aria-label="পেছনে"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="wl"><b>Listening</b><small>Practice ও Full Test</small></div></div><div class="cd mod">'+body+'</div></div>';
 $('#lb',s).onclick=back;
 $$('.mr[data-u]',s).forEach(function(r){r.onclick=function(){$('#vtitle').textContent=r.dataset.t;$('#vf').src=r.dataset.u;$('#viewer').hidden=false;addHist({mod:'Listening',title:r.dataset.t,sub:'Listening · শুরু করা হয়েছে',ts:Date.now()})}});
}

/* ---------- Gemini ---------- */
function gem(prompt){
 var k=LS.get('key','');if(!k)return Promise.reject(new Error('Settings এ Gemini API Key দিন'));
 var m=LS.get('model','gemini-2.5-flash');
 return fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent?key='+encodeURIComponent(k),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})}).then(function(r){return r.json()}).then(function(j){if(j.error)throw new Error(j.error.message);return j.candidates[0].content.parts.map(function(p){return p.text}).join('')});
}
function jparse(t){var m=t.match(/\{[\s\S]*\}/);return JSON.parse(m[0])}
function esc(s){return String(s).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}

/* ---------- Writing ---------- */
var WQ='Some people believe that online learning is better than classroom study. To what extent do you agree or disagree?';
function rWriting(){
 var s=$('#s-writing'),draft=LS.get('wdraft','');
 s.innerHTML='<div class="in"><div class="top"><button class="ib" id="wb" type="button" aria-label="পেছনে"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="wl"><b>Writing Task 2</b><small>৪০ মি.</small></div></div><div class="cd"><b style="font-size:14px">প্রশ্ন</b><div class="note" style="margin-top:6px"><input class="ki" id="wq" value="'+esc(LS.get('wq',WQ))+'"></div></div><textarea class="ed" id="wt" placeholder="এখানে লিখুন…">'+esc(draft)+'</textarea><div class="cont" style="justify-content:space-between"><span class="note">Words: <b id="wc">0</b> / ২৫০+</span><button class="btn" id="wgo" type="button">AI ফিডব্যাক নিন</button></div><div id="wfb"></div><div class="note">এটি AI-এর অনুমান, অফিসিয়াল IELTS স্কোর নয়। আপনার Gemini API key দিয়ে কাজ করে।</div></div>';
 var t=$('#wt',s),wc=function(){var n=(t.value.trim().match(/\S+/g)||[]).length;$('#wc',s).textContent=n;LS.set('wdraft',t.value)};t.oninput=wc;wc();
 $('#wq',s).onchange=function(){LS.set('wq',this.value)};$('#wb',s).onclick=back;
 $('#wgo',s).onclick=function(){
  var b=this;if((t.value.match(/\S+/g)||[]).length<30)return toast('আগে কমপক্ষে ৩০ শব্দ লিখুন');
  b.disabled=true;b.textContent='বিশ্লেষণ হচ্ছে…';
  gem('You are an IELTS Writing Task 2 examiner. Question: "'+$('#wq',s).value+'". Essay:\n"""\n'+t.value+'\n"""\nReturn ONLY JSON: {"overall":number,"criteria":[{"name":"Task Response","band":number,"note":"..."},{"name":"Coherence & Cohesion","band":number,"note":"..."},{"name":"Lexical Resource","band":number,"note":"..."},{"name":"Grammatical Range & Accuracy","band":number,"note":"..."}]}. Notes: 1-2 short sentences in simple Bengali with English terms kept.').then(function(r){
   var j=jparse(r);addHist({mod:'Writing',title:'Writing Task 2',sub:'AI ফিডব্যাক',band:j.overall,ts:Date.now()});
   $('#wfb',s).innerHTML='<div class="sec">AI Feedback</div><div class="cd" style="display:flex;flex-direction:column;gap:14px"><div class="bx t"><small>Estimated Band</small><b>'+j.overall.toFixed(1)+'</b></div>'+j.criteria.map(function(c){return '<div class="crit"><div class="r"><span>'+esc(c.name)+'</span><span>'+Number(c.band).toFixed(1)+'</span></div><div class="pb"><i style="width:'+(c.band/9*100)+'%;background:var(--wc)"></i></div><p>'+esc(c.note)+'</p></div>'}).join('')+'</div>';
  }).catch(function(e){toast(e.message)}).then(function(){b.disabled=false;b.textContent='AI ফিডব্যাক নিন'});
 };
}

/* ---------- Speaking ---------- */
var SQ=['Let\'s talk about your hometown. Where are you from?','Do you like living there? Why?','Describe a book you recently read. You should say what it was, why you chose it, and what you learned.','Do you usually read in the morning or at night?'];
function rSpeaking(){
 var s=$('#s-speaking'),SR=window.SpeechRecognition||window.webkitSpeechRecognition,log=[],qi=0,rec=null;
 s.innerHTML='<div class="tb"><b>Speaking · AI examiner</b><div class="tm" id="spx" style="cursor:pointer">শেষ</div></div><div class="in" style="padding-top:16px;padding-bottom:210px"><div id="sl" style="display:flex;flex-direction:column;gap:14px"></div><div id="sfb"></div></div><div class="bot" style="flex-direction:column;align-items:center;gap:8px"><div class="rec2" id="smic" style="cursor:pointer"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg></div><div class="note" id="sst">'+(SR?'মাইকে ট্যাপ করে বলুন':'এই ডিভাইসে ভয়েস নেই – নিচে টাইপ করুন')+'</div><div style="display:flex;gap:8px;width:100%"><input class="ki" id="sti" placeholder="অথবা টাইপ করুন…"><button class="btn" id="ssd" type="button">পাঠান</button></div></div>';
 var L=$('#sl',s);
 function add(c,t){L.insertAdjacentHTML('beforeend','<div class="msg '+c+'">'+esc(t)+'</div>');window.scrollTo(0,document.body.scrollHeight)}
 function ask(){if(qi<SQ.length)add('a',SQ[qi++]);else add('a','That is the end of the test. "শেষ" চাপুন ফিডব্যাকের জন্য।')}
 ask();
 function ans(t){if(!t.trim())return;log.push({q:SQ[Math.min(qi,SQ.length)-1],a:t});add('u',t);setTimeout(ask,500)}
 $('#ssd',s).onclick=function(){var i=$('#sti',s);ans(i.value);i.value=''};
 $('#smic',s).onclick=function(){
  if(!SR)return toast('এই ডিভাইসে ভয়েস রেকর্ড নেই, টাইপ করুন');
  if(rec){rec.stop();return}
  rec=new SR();rec.lang='en-US';$('#sst',s).textContent='রেকর্ড হচ্ছে… থামাতে ট্যাপ করুন';
  rec.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;rec.t=t};
  rec.onend=function(){var t=rec.t||'';rec=null;$('#sst',s).textContent='মাইকে ট্যাপ করে বলুন';ans(t)};
  rec.onerror=function(){toast('মাইক্রোফোন পাওয়া যায়নি – টাইপ করুন')};rec.start()};
 $('#spx',s).onclick=function(){
  if(!log.length)return toast('আগে অন্তত একটা উত্তর দিন');
  $('#sfb',s).innerHTML='<div class="empty">বিশ্লেষণ হচ্ছে…</div>';
  gem('You are an IELTS Speaking examiner. Transcript:\n'+log.map(function(x){return 'Q: '+x.q+'\nA: '+x.a}).join('\n')+'\nReturn ONLY JSON: {"overall":number,"fluency":number,"vocabulary":number,"grammar":number,"pronunciation_estimate":number,"tip":"short Bengali tip with English terms"}').then(function(r){var j=jparse(r);addHist({mod:'Speaking',title:'Speaking Test',sub:'AI examiner',band:j.overall,ts:Date.now()});
   $('#sfb',s).innerHTML='<div class="cd"><b style="font-size:14px">ফিডব্যাক · Band '+j.overall.toFixed(1)+'</b><div class="note" style="margin-top:6px">Fluency '+j.fluency+' · Vocabulary '+j.vocabulary+' · Grammar '+j.grammar+' · Pronunciation '+j.pronunciation_estimate+'<br>'+esc(j.tip)+'<br><i>AI অনুমান, অফিসিয়াল স্কোর নয়।</i></div></div>'}).catch(function(e){$('#sfb',s).innerHTML='';toast(e.message)});
 };
}

/* ---------- Progress / History ---------- */
function rProgress(){
 var s=$('#s-progress'),mods=['Listening','Reading','Writing','Speaking'],h=hist();
 $$('.mod .mr',s).forEach(function(r,i){var a=avg(mods[i]);$('.sc span',r).textContent=a?a.toFixed(1):'—'});
 var k=$$('.kp .cd b',s);k[0].textContent=h.length?'চালু':'০';k[1].textContent=h.length;
 var pl=$('polyline',s);if(pl){var b=h.filter(function(x){return x.band}).reverse().slice(-8);if(b.length>1){pl.setAttribute('points',b.map(function(x,i){return (10+i*(302/(b.length-1)))+','+(130-x.band/9*120)}).join(' '));pl.style.display=''}else pl.style.display='none'}
 var g=$$('.grid2 .tile span',s);if(!h.length){g[0].textContent='ডেটা জমলে দেখাবে';g[1].textContent='ডেটা জমলে দেখাবে'}
 var n=$$('.note',s);n[n.length-1].textContent='শুধু আপনার সেভ করা রেকর্ড থেকে হিসাব হয়।';
 var sub=$('.sub',s);sub.textContent='আপনার সব চেষ্টা থেকে';
}
var hf='All';
function rHistory(){
 var s=$('#s-history'),f=hist().filter(function(h){return hf==='All'||h.mod===hf});
 $$('.chip',s).forEach(function(c){if(/তারিখ/.test(c.textContent))return;c.classList.toggle('on',c.textContent.trim()===hf);c.onclick=function(){hf=c.textContent.trim()==='Mock'?'Mock':c.textContent.trim();rHistory()}});
 fill($('.rl',s),f);
}
function rSettings(){
 var s=$('#s-settings'),rows=$$('.st',s);
 function setv(r,v){var sp=$('span',r);if(sp)sp.textContent=v}
 rows.forEach(function(r){var n=$('b',r).textContent.trim();
  if(n==='নাম'){setv(r,LS.get('name','আপনার নাম'));r.onclick=function(){var v=prompt('আপনার নাম',LS.get('name',''));if(v!==null){LS.set('name',v);rSettings()}}}
  if(n==='Target Band'){setv(r,LS.get('target',7).toFixed(1));r.onclick=function(){var v=parseFloat(prompt('Target Band (যেমন 7.0)',LS.get('target',7)));if(v>=4&&v<=9){LS.set('target',v);rSettings()}}}
  if(n==='Daily Goal'){setv(r,LS.get('goal',90)+' মি.');r.onclick=function(){var v=parseInt(prompt('দিনে কত মিনিট?',LS.get('goal',90)));if(v>0){LS.set('goal',v);rSettings()}}}
  if(n==='Theme'){setv(r,{light:'Light',dark:'Dark',auto:'Auto'}[LS.get('theme','auto')]);r.onclick=function(){var o=['light','dark','auto'],t=o[(o.indexOf(LS.get('theme','auto'))+1)%3];LS.set('theme',t);theme();rSettings()}}
  if(n==='Gemini API Key'){setv(r,LS.get('key','')?'••••'+LS.get('key','').slice(-4):'যোগ করুন');r.onclick=function(){var v=prompt('Gemini API Key',LS.get('key',''));if(v!==null){LS.set('key',v.trim());rSettings()}}}
  if(n==='Backup'){r.onclick=function(){var d={};Object.keys(localStorage).forEach(function(k){if(k.indexOf('im_')===0)d[k]=localStorage[k]});var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='ielts-master-backup.json';a.click()}}
  if(n==='Restore'){r.onclick=function(){var i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=function(){var fr=new FileReader();fr.onload=function(){try{var d=JSON.parse(fr.result);Object.keys(d).forEach(function(k){if(k.indexOf('im_')===0)localStorage[k]=d[k]});toast('Restore হয়েছে');theme();rSettings()}catch(e){toast('ফাইলটি ঠিক নেই')}};fr.readAsText(i.files[0])};i.click()}}
  if(n==='Privacy'){r.onclick=function(){toast('আপনার ডেটা শুধু এই ডিভাইসে থাকে। শুধু AI ফিডব্যাকের সময় লেখা/উত্তর Gemini-তে যায়।')}}
  if(n==='ভাষা'||n==='Audio'||n==='Exam Type'||n==='About'){r.onclick=function(){toast('শীঘ্রই')}}
  if(/AI ফিডব্যাক চালু/.test(n)){var tg=$('.tg',r);tg.classList.toggle('off',!LS.get('ai',true));r.onclick=function(){LS.set('ai',!LS.get('ai',true));rSettings()}}
 });
 var nm=$('#s-home .wl b');
}
function theme(){var t=LS.get('theme','auto'),d=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);$('#app').classList.toggle('dk',d);document.body.classList.toggle('dk',d);var m=$('meta[name=theme-color]');if(m)m.content=d?'#0B1220':'#2563EB'}
theme();
var oh=rHome;rHome=function(){oh();var n=LS.get('name','');$('#s-home .wl b').textContent=n||'আপনার নাম';$('#s-home .av').textContent=(n||'স').charAt(0)};
if(history.pushState){document.addEventListener('keydown',function(e){if(e.key==='Escape')back()})}
document.addEventListener('backbutton',function(){if(!$('#viewer').hidden)$('#vback').click();else back()});
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){});
show('home',false);
})();
