(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LS={get:function(k,d){try{var v=localStorage.getItem('im_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem('im_'+k,JSON.stringify(v))}catch(e){}try{window.IMSync&&IMSync.dirty(k)}catch(e){}}};
function getKey(){try{return localStorage.getItem('ielts_gkey')||''}catch(e){return ''}}
function setKey(v){try{localStorage.setItem('ielts_gkey',v)}catch(e){}}
var MODEL_DEF='gemini-3.8-flash';
var ORDER=['home','learn','practice','progress','history','settings'];
var NOTAB=[];
var cur={id:'home',fn:null,tab:0},stack=[];
(function(){if(document.getElementById('gtop'))return;var g=document.createElement('div');g.id='gtop';g.innerHTML='<div class="gl"><img src="icons/logo-mark.png" alt=""><span>IELTS Master</span></div><div class="gr"></div>';document.body.appendChild(g)})();
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function md(s){return esc(s).replace(/\*\*([\s\S]+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
function toast(m){var t=document.createElement('div');t.textContent=m;t.style.cssText='position:fixed;left:50%;bottom:100px;transform:translateX(-50%);background:#0F172A;color:#fff;padding:10px 16px;border-radius:12px;font:600 13px sans-serif;z-index:60;max-width:80%;text-align:center';document.body.appendChild(t);setTimeout(function(){t.remove()},2600)}
var loaded={};
function applyC(n,D){var c=(window.IMContent||{})[n],key={w1:'n',w2:'n',vocab:'w'}[n];if(!D||!c||!key)return D;var o=window['D0_'+n]=window['D0_'+n]||D.slice();var hide=c.hide||[];var r=o.filter(function(x){return hide.indexOf(x[key])<0}).concat(c.add||[]);window['D_'+n]=r;return r}
var loading={};
function loadJS(n){if(loaded[n])return Promise.resolve(applyC(n,window['D_'+n]));if(loading[n])return loading[n];
 function one(bust){return new Promise(function(res,rej){var s=document.createElement('script');s.src='data/'+n+'.js'+(bust?'?r='+Date.now():'');s.onload=function(){loaded[n]=1;res(applyC(n,window['D_'+n]))};s.onerror=function(){s.remove();rej(new Error('Data failed to load'))};document.head.appendChild(s)})}
 loading[n]=one(0).catch(function(){return new Promise(function(r){setTimeout(r,800)}).then(function(){return one(1)})}).catch(function(e){delete loading[n];throw e});return loading[n]}
setTimeout(function(){['wr','w1','w2'].forEach(function(n){loadJS(n).catch(function(){})})},2500);
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
var BN='0123456789';function bn(n){return String(n)}
function fdate(ts){return new Date(ts).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
function ftime(ts){return new Date(ts).toLocaleTimeString('en-GB',{hour:'numeric',minute:'2-digit'})}
var BACKSVG='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
function head(t,s){return '<div class="top"><button class="ib" data-back type="button" aria-label="Back">'+BACKSVG+'</button><div class="wl"><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</div></div>'}
function wireBack(r){$$('[data-back]',r).forEach(function(b){b.onclick=back})}

/* ---------- navigation ---------- */
function show(id,push,fn,tab,keep){
 if(push!==false&&(cur.id!==id||cur.fn!==fn))stack.push(cur);
 var ti=tab!=null?tab:(ORDER.indexOf(id)>=0?ORDER.indexOf(id):cur.tab);
 cur={id:id,fn:fn||null,tab:ti};
 $$('.scr').forEach(function(s){s.hidden=s.id!=='s-'+id});
 $$('nav .tab').forEach(function(t,k){t.classList.toggle('on',k===ti)});
 $('nav').style.display=NOTAB.indexOf(id)>=0?'none':'';var gt=$('#gtop');if(gt)gt.style.display=(NOTAB.indexOf(id)>=0||ORDER.indexOf(id)<0)?'none':'';
 var y=keep?window.scrollY:0;
 if(!keep)window.scrollTo(0,0);
 window.__blk=0;if(fn)fn();else render(id);
 if(window.__blk){window.__blk=0;back();return}try{hideFeats()}catch(e){}
 if(keep){window.scrollTo(0,y);requestAnimationFrame(function(){window.scrollTo(0,y)})}
}
function back(){var p=stack.pop();if(!p)p={id:'home',fn:null,tab:0};show(p.id,false,p.fn,p.tab)}
function sub(fn,tab){show('sub',true,fn,tab)}
/* guest + Prime/hidden gating */
function need(){if(window.IMGuest){window.IMAuth&&IMAuth.login&&IMAuth.login();return true}return false}
function feat(k){var G=window.IMGate;if(!G)return false;if(G.hidden(k)){toast('Not available right now');return true}if(G.locked(k)){toast('This is for Prime users');window.IMExtras&&IMExtras.prime&&IMExtras.prime();return true}return false}
function gl(keys){if(need()){window.__blk=1;return true}for(var i=0;i<(keys||[]).length;i++)if(feat(keys[i])){window.__blk=1;return true}return false}
function gf(k){if(feat(k)){window.__blk=1;return true}return false}
function ghide(k){return !!(window.IMGate&&IMGate.hidden(k))}
function glock(k){return !!(window.IMGate&&IMGate.locked(k))}
function lockUI(){function pm(e,k,on,off){if(e)e.textContent=glock(k)?'🔒 PRIME':off}
 var pb=$('#s-practice .mod .mr:nth-child(4) .pst');if(pb){pb.textContent=glock('f:speaking')?'🔒 PRIME':'Start';pb.classList.toggle('pmb',glock('f:speaking'))}
 var lb=$('#s-learn .lhero button');if(lb){lb.textContent=glock('f:learnspeaking')?'🔒 PRIME':'Get started';lb.classList.toggle('pmb',glock('f:learnspeaking'))}
 var M={'Paraphrasing':'f:para','Sentence Structures':'f:struct','Writing Idea Generation':'f:idea'};$$('#s-learn .lcard').forEach(function(c){var k=M[c.dataset.n];if(!k)return;var b=$('.lbd b',c),m=$('.pm',c);if(glock(k)&&!m){var e=document.createElement('em');e.className='pm';e.textContent='🔒 PRIME';b.appendChild(e)}if(!glock(k)&&m)m.remove()});
 pm($('#hxrc em'),'f:recent','›');pm($('#rcb em'),'f:recent','›')}
function hideFeats(){lockUI();var T=[['#hxrc','f:recent'],['#rcb','f:recent'],['#s-practice .mod .mr:nth-child(4)','f:speaking']];T.forEach(function(x){var e=$(x[0]);if(e)e.style.display=ghide(x[1])?'none':''});
 var M={'Paraphrasing':'f:para','Sentence Structures':'f:struct','Writing Idea Generation':'f:idea'};$$('#s-learn .lcard').forEach(function(c){var k=M[c.dataset.n];if(k)c.style.display=ghide(k)?'none':''});
 var lh=$('#s-learn .lhero');if(lh)lh.style.display=ghide('f:learnspeaking')?'none':'';
 var Q={'Structures':'f:struct','Paraphrasing':'f:para'};$$('#s-home .hxt').forEach(function(c){var k=Q[(c.textContent||'').trim().replace(/^\S+\s*/,'')]||Q[(c.textContent||'').trim()];if(k)c.style.display=ghide(k)?'none':''});
 $$('#s-home .rec>*').forEach(function(c){if(/Learn Speaking/.test(c.textContent))c.style.display=ghide('f:learnspeaking')?'none':''})}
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
function hm(m){m=Math.round(m);var h=Math.floor(m/60),r=m%60;return h?(bn(h)+' h '+(r?bn(r)+' min':'')):bn(r)+' min'}
function histRow(h){return '<div class="rr" data-h="'+h.id+'" style="cursor:pointer"><div class="ct"><b>'+esc(h.title)+'</b><span>'+fdate(h.ts)+' · '+esc(h.sub||'')+'</span></div>'+(h.band?'<div class="bd">'+h.band.toFixed(1)+'</div>':'')+'</div>'}
function wireHist(r){$$('[data-h]',r).forEach(function(e){e.onclick=function(){var id=e.dataset.h;sub(function(){rDetail(id)},4)}})}
function fill(el,rows){el.innerHTML=rows.length?rows.map(histRow).join(''):'<div class="empty">No records yet. Finish a test and it will show up here.</div>';wireHist(el)}

/* ---------- dialogs ---------- */
function dlg(html,onok,okText){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:40;display:flex;align-items:flex-end;justify-content:center';
 o.innerHTML='<div class="cd" style="width:100%;max-width:520px;border-radius:24px 24px 0 0;padding:20px;display:flex;flex-direction:column;gap:12px">'+html+'<div style="display:flex;gap:10px"><button class="btn o" type="button" data-x>Cancel</button><button class="btn" type="button" data-ok style="flex:1">'+(okText||'Save')+'</button></div></div>';
 $('#app').appendChild(o);function close(){o.remove()}
 $('[data-x]',o).onclick=close;o.onclick=function(e){if(e.target===o)close()};$('[data-ok]',o).onclick=function(){if(onok(o)!==false)close()};return o}

/* ---------- home ---------- */
function examInfo(){var d=LS.get('exam','');if(!d)return null;var left=Math.ceil((new Date(d+'T00:00:00')-new Date(new Date().toDateString()))/864e5);return {date:d,left:left}}

/* ---------- AI setup wizard ---------- */
function aiWizard(done){
 var o=dlg('<b style="font-size:17px">AI Setup</b><div class="note" style="font-size:13px;line-height:1.7">You need your own free Google AI key for feedback. It takes 1 minute:<br><b>1.</b> Tap the button below. Google AI Studio will open. Sign in with Gmail.<br><b>2.</b> Tap <b>Create API key</b>, then <b>Copy</b> the code that appears.<br><b>3.</b> Come back, paste it in the box below and tap <b>Set up</b>.</div><button class="btn o" type="button" id="aio">Open Google AI Studio ↗</button><input class="ki" id="ain" placeholder="Name your AI (e.g. My IELTS AI)" maxlength="30"><input class="ki" id="aik" placeholder="Paste the copied key here (AIza…)" autocomplete="off"><div class="note" id="aie" style="color:#DC2626;min-height:16px"></div>',function(o){
  var k=$('#aik',o).value.trim(),nm=$('#ain',o).value.trim()||'My IELTS AI',er=$('#aie',o);
  if(!/^AIza[\w-]{20,}$/.test(k)){er.textContent='That does not look like a valid key. Paste the full code that starts with AIza.';return false}
  var b=$('[data-ok]',o);b.disabled=true;er.style.color='';er.textContent='Verifying…';
  fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=5',{headers:{'x-goog-api-key':k}}).then(function(r){
   if(r.ok){setKey(k);LS.set('aiName',nm);_cand=null;o.remove();toast('AI setup complete ✓');if(done)done()}
   else{b.disabled=false;er.style.color='#DC2626';er.textContent='This key is not working. Copy it again and retry.'}
  },function(){b.disabled=false;er.style.color='#DC2626';er.textContent='Check your internet connection.'});
  return false},'Set up');
 $('#aio',o).onclick=function(){window.open('https://aistudio.google.com/apikey','_blank')};
}
function rHome(){
 var s0=$('#s-home'),in0=$('.in',s0);var ob=$('.brand',s0);if(ob)ob.remove();
 var gb=$('#gbn',s0);if(window.IMGuest){if(!gb){gb=document.createElement('div');gb.id='gbn';gb.innerHTML='<b>Sign in first to use IELTS Master</b><span>You can look around everything. To take tests, practise Writing &amp; Speaking and save your results, please sign in or create a free account.</span><button class="btn" type="button">Sign in / Sign up</button>';in0.insertBefore(gb,in0.firstChild);$('button',gb).onclick=function(){IMAuth.login()}}}else if(gb)gb.remove();
 var pb=$('#pfbn',s0);if(!window.IMGuest&&!(LS.get('profile',{})||{}).ts){if(!pb){pb=document.createElement('div');pb.id='pfbn';pb.className='cd';pb.style.cssText='cursor:pointer;border:1.5px solid #2563EB;background:linear-gradient(135deg,#EEF4FF,#fff)';pb.innerHTML='<div class="cont"><div class="ct"><b>👤 Complete your profile</b><span>Add your name, photo and details — tap here</span></div></div>';pb.onclick=function(){sub(editProfile,3)};in0.insertBefore(pb,in0.firstChild)}}else if(pb)pb.remove();
 var s=$('#s-home'),b=$$('.band .bx b',s),tg=LS.get('target',7);b[0].textContent=tg.toFixed(1);var o=avg();b[1].textContent=o?o.toFixed(1):'—';
 var h=$('.hint',s);if(h)h.style.display='none';
 var g=LS.get('goal',90),sm=$$('.two .sm',s),st=studyToday();$('b',sm[0]).textContent=hm(st)+' / '+hm(g);$('.pb i',sm[0]).style.width=Math.min(100,st/g*100)+'%';
 var sk=streak();$('b',sm[1]).textContent=bn(sk)+' days';$('.pb i',sm[1]).style.width=Math.min(100,sk*14)+'%';
 var ex=$('#exc');if(!ex){ex=document.createElement('div');ex.id='exc';ex.className='cd';ex.style.cursor='pointer';$('.band',s).parentNode.after(ex)}
 var sc=$('#aisu');if(!sc){sc=document.createElement('div');sc.id='aisu';sc.className='cd';sc.style.cursor='pointer';ex.after(sc)}
 if(IMAI.on()||getKey()){sc.style.display='none'}else{sc.style.display='';sc.innerHTML='<div class="cont"><div class="ct"><b>Set up AI for feedback</b><span>Set up in 1 minute to get Writing and Speaking feedback</span></div></div>';sc.onclick=function(){aiWizard(rHome)}}
 var e=examInfo();ex.innerHTML=e?'<div class="cont"><div class="ct"><b>Exam date: '+fdate(e.date)+'</b><span>'+(e.left>0?bn(e.left)+' days left · Target Band '+tg.toFixed(1):(e.left===0?'Exam today! Good luck.':'Exam date has passed'))+'</span></div></div>':'<div class="cont"><div class="ct"><b>Set your exam date</b><span>Settings → Exam Date to see your plan</span></div></div>';
 ex.onclick=function(){show('settings',false)};
 var last=hist()[0],cc=$$('.cd',s).filter(function(c){return $('.cont',c)&&!c.id})[0];
 if(last){$('.ct b',cc).textContent='Latest · '+last.title;$('.ct span',cc).textContent=last.sub+(last.band?' · Band '+last.band.toFixed(1):'')}else{$('.ct b',cc).textContent='Get started';$('.ct span',cc).textContent='Pick a test from Practice'}
 var bt=$('.btn',cc);bt.textContent=last?'View':'Start';bt.onclick=function(){last?sub(function(){rDetail(last.id)},0):show('practice')};
 var mods=['Listening','Reading','Writing','Speaking'],MI=[['🎧','#0F766E','#CCFBF1'],['📖','#2563EB','#DBEAFE'],['✍️','#B45309','#FEF3C7'],['🎤','#BE185D','#FCE7F3']],mb=$('.mod,.mcs',s);
 mb.className='mcs';mb.innerHTML=mods.map(function(m,i){var a=avg(m),pc=a?Math.round(a/9*100):0;return '<div class="mcc" data-m="'+m+'" style="--c:'+MI[i][1]+';--bg:'+MI[i][2]+'"><div class="mci">'+MI[i][0]+'</div><b>'+m+'</b><div class="mcb">'+(a?a.toFixed(1):'—')+'<small>Band</small></div><div class="mcp"><i style="width:'+pc+'%"></i></div><span>'+(a?pc+'% of Band 9':'Not started')+'</span></div>'}).join('');
 $$('.mcc',mb).forEach(function(c){c.onclick=function(){goMod(c.dataset.m)}});
 $('.mock .btn',s).onclick=function(){openMocks()};
 fill($('.rl',s),hist().slice(0,3));
 $$('.sec a',s).forEach(function(a){a.onclick=function(e){e.preventDefault();show(/History/.test(a.textContent)?'history':'learn')}});
 var rc=$('.rec',s);rc.className='rec hxr';rc.innerHTML='<div class="hxc2" id="rcs" style="background:linear-gradient(135deg,#BE185D,#F472B6)"><em>🎤</em><b>Learn Speaking</b><span>Part 1, 2, 3 and Full Test</span></div><div class="hxc2" id="rcv" style="background:linear-gradient(135deg,#0F766E,#2DD4BF)"><em>📘</em><b>Vocabulary</b><span>Words, meaning and quiz</span></div>';
 $('#rcs',rc).onclick=openHub;$('#rcv',rc).onclick=function(){sub(rVocab,1)};
 var n=LS.get('name','');$('.wl b',s).textContent=n||'Your name';paintAv($('.av',s),n);
 var hr=new Date().getHours();$('.wl small',s).textContent=(hr<12?'Good morning':hr<18?'Good afternoon':'Good evening')+' 👋';
 homeExtra(s,tg,o);
}
var TIPS=['Read the question first, then scan the passage for keywords - do not read every word.','In Writing Task 2, spend 5 minutes planning. A clear plan lifts Coherence score.','Listen for paraphrases: the audio rarely uses the exact words of the question.','In Speaking, extend every answer: give a reason and a short example.','Always check spelling and singular/plural in Listening answers.','Do not leave any answer blank: there is no negative marking.','Learn 5 new words every day and use each one in a sentence.','Keep 20 minutes for Writing Task 1 and 40 minutes for Task 2.'];
function homeExtra(s,tg,o){
 var a=$('#hxa'),b=$('#hxb'),m=$('.mock',s);
 if(!a){a=document.createElement('div');a.id='hxa';m.after(a);b=document.createElement('div');b.id='hxb';$('.in',s).appendChild(b)}
 if(!$('#hxrc',a)){}
 var Q=[['Structures','🧩','var(--lb)',function(){sub(rStructHome,1)}],['Spelling','✏️','var(--wb)',function(){sub(rSpelling,1)}],['Paraphrasing','🔁','var(--rb)',function(){sub(function(){rLessons('para')},1)}],['Writing','📝','var(--sb)',function(){goMod('Writing')}]];
 a.innerHTML='<div class="sec">Quick Practice</div><div class="hxq">'+Q.map(function(q,i){return '<button type="button" class="hxt" data-i="'+i+'"><i style="background:'+q[2]+'">'+q[1]+'</i><b>'+q[0]+'</b></button>'}).join('')+'</div>';
 $$('.hxt',a).forEach(function(x){x.onclick=Q[x.dataset.i][3]});
 a.innerHTML+='<div class="hxrcard" id="hxrc"><i>📝</i><div><b>Recent Exam Writing</b><span>100 real exam questions · model answers · vocabulary</span></div><em>›</em></div>';
 $$('.hxt',a).forEach(function(x){x.onclick=Q[x.dataset.i][3]});$('#hxrc',a).onclick=function(){sub(rRecentList,2)};
 var rcx=$('.rec',s),hd=rcx&&rcx.previousElementSibling;if(rcx){if(hd&&hd.classList.contains('sec'))hd.style.display='none';rcx.style.marginTop='0';a.after(rcx)}
 var st=LS.get('study',{}),days=[],i,tot=0;for(i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var k=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2),v=Math.round(st[k]||0);tot+=v;days.push([d.toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2),v,i===0])}
 var mx=Math.max.apply(0,days.map(function(x){return x[1]}).concat([30])),H=hist(),cnt=H.length,dl=o&&tg>o?(tg-o).toFixed(1):0;
 var tip=TIPS[Math.floor(Date.now()/864e5)%TIPS.length];
 b.innerHTML='<div class="hxs"><div><b>'+cnt+'</b><span>Tests done</span></div><div><b>'+hm(tot)+'</b><span>This week</span></div><div><b>'+(o?(o>=tg?'✓':dl):'—')+'</b><span>'+(o&&o>=tg?'Target reached':'Band to target')+'</span></div></div>'+
 '<div class="sec">This Week</div><div class="cd"><div class="hxc">'+days.map(function(x){return '<div><small>'+(x[1]?x[1]:'')+'</small><i style="height:'+Math.max(4,x[1]/mx*70)+'px'+(x[2]?';background:var(--pr)':'')+'"></i><em>'+x[0]+'</em></div>'}).join('')+'</div></div>';;
 var ab=$('#hxab');if(!ab){ab=document.createElement('div');ab.id='hxab';b.appendChild(ab)}
 ab.innerHTML='<div class="sec">What you get</div><div class="hxf">'+[['🤖','AI feedback','Writing and Speaking marked with a band score and tips'],['📚','102 Reading tests','Full tests and single passages, recent exam style'],['🔤','1,000+ spelling words','Learn, listen and quiz yourself'],['🔁','62 paraphrase lessons','Rewrite sentences like a Band 8 student'],['🧩','166 sentence structures','From simple to complex, with practice'],['☁️','Saved in the cloud','Your results and photo follow you to any device']].map(function(f){return '<div class="cd hxfi"><i>'+f[0]+'</i><div><b>'+f[1]+'</b><span>'+f[2]+'</span></div></div>'}).join('')+'</div>'+
 '<div class="sec">IELTS at a glance</div><div class="cd"><div class="hxg">'+[['🎧','Listening','30 min · 40 Qs'],['📖','Reading','60 min · 40 Qs'],['✍️','Writing','60 min · 2 tasks'],['🎤','Speaking','11-14 min · 3 parts']].map(function(g){return '<div><i>'+g[0]+'</i><b>'+g[1]+'</b><span>'+g[2]+'</span></div>'}).join('')+'</div></div>'+
 '<div class="cd hxh" id="hxhelp"><i>💬</i><div><b>Need help?</b><span>Contact the admin from here</span></div><em>›</em></div>'+
 '<div class="hxab"><b>About IELTS Master</b><span>IELTS Master helps you practise all four IELTS modules in one place: real-style Reading tests, AI-marked Writing and Speaking, and daily vocabulary and spelling practice. Study a little every day and watch your Band grow.</span></div>';
 $('#hxhelp',ab).onclick=function(){if(window.IMExtras&&IMExtras.help)IMExtras.help();else toast('Help is not available right now')};
}
function goMod(m){if(m==='Reading')sub(rReading,2);else if(m==='Listening')sub(rListening,2);else if(m==='Writing')sub(rWritingHome,2);else show('speaking',true,rSpeaking,2)}

/* ---------- practice ---------- */
(function(){var s=$('#s-practice');$$('.mod .mr',s).forEach(function(r,i){if(!$('.pst',r)){var b=document.createElement('button');b.type='button';b.className='btn f pst';b.textContent='Start';r.appendChild(b)}r.onclick=function(){goMod(['Listening','Reading','Writing','Speaking'][i])}});
 $('.mock .btn',s).onclick=function(){openMocks()};$('.mock .btn',s).textContent='View Full Mock Tests';
 var cd=$$('.cd',s).filter(function(c){return /AI partner/.test(c.textContent)})[0];if(cd)cd.onclick=function(){show('speaking',true,rSpeaking,2)};
 $$('.chip',s).forEach(function(c){c.onclick=function(){$$('.chip',s).forEach(function(x){x.classList.remove('on')});c.classList.add('on')}})})();
function rPractice(){
 var s=$('#s-practice'),last=hist().filter(function(h){return h.mod==='Reading'&&h.file})[0],cd=$$('.cd',s).filter(function(c){return /Full Test 11/.test(c.textContent)||c.dataset.cont})[0];
 if(cd){cd.dataset.cont=1;$('.ct b',cd).textContent=last?last.title:'Full Test 11';$('.ct span',cd).textContent=last?'Try again':'Reading · Full Test';var b=$('.btn',cd);if(b)b.onclick=function(){openTest(last?last.file:'full-test-11.html',last?last.title:'Full Test 11')}}
}

/* ---------- viewer (iframe overlay) ---------- */
function openViewer(url,title){if(need())return;$('#viewer').classList.toggle('nb',/^reading\//.test(url));$('#vtitle').textContent=title;$('#vf').src=url;$('#viewer').hidden=false}
function closeViewer(){$('#viewer').hidden=true;$('#vf').src='about:blank'}
$('#vback').onclick=closeViewer;
function openHub(){sub(rHubScreen,1)}
function rHubScreen(){if(gl(['f:learnspeaking']))return;var s=$('#s-sub');s.innerHTML='<div class="in hubw">'+head('Learn Speaking','')+'<div class="hubf"><div class="sk" style="height:100%;margin:0"></div><iframe src="data/hub.html" title="Learn Speaking"></iframe></div></div>';wireBack(s);var f=$('iframe',s);f.onload=function(){var k=$('.sk',s);if(k)k.remove()}}
setTimeout(function(){try{fetch('data/hub.html',{cache:'force-cache'})}catch(e){}},4000);
function openTest(file,title){openViewer('reading/'+file,title)}
window.addEventListener('message',function(e){var d=e.data;if(!d||!d.imaster)return;if(window.__mockRun)return;
 if(d.imaster==='home'){closeViewer();stack=[];show('home',false)}
 else if(d.imaster==='result'){addHist({mod:'Reading',title:d.title,sub:'Reading',band:Number(d.band)||null,correct:d.correct,total:d.total,wrong:d.total-d.correct,file:d.file,items:d.items||null,ts:Date.now()});toast('Result saved: Band '+(Number(d.band)||0).toFixed(1))}
 else if(d.imaster==='speaking'){addHist({mod:'Speaking',title:'Speaking · '+({p1:'Part 1',p2:'Part 2',p3:'Part 3',full:'Full Test',coach:'Coach'}[d.mode]||'Practice'),sub:'AI examiner',band:d.band||null,transcript:d.transcript,text:d.text,ts:Date.now()});toast('Feedback saved to My Results')}});

/* ---------- Mock tests (engine lives in mock.js, loaded on demand) ---------- */
function withMock(cb){if(window.IMMock&&IMMock.ready)return cb();var sc=document.createElement('script');sc.src='mock.js?v=4';sc.onload=function(){IMMock.load().then(cb).catch(function(e){toast('Mock test failed to load: '+e.message)})};sc.onerror=function(){toast('Could not load Mock Tests. Check your internet.')};document.head.appendChild(sc)}
function openMocks(){if(need())return;sub(function(){var s=$('#s-sub');s.innerHTML='<div class="in wide">'+head('Full Mock Tests','')+SKH+'</div>';wireBack(s);withMock(function(){IMMock.list(s)})},2)}
setTimeout(function(){try{fetch('mock.js?v=4');fetch('mock/mocks.js?v=1')}catch(e){}},5000);
window.IMApp={openAdmin:function(){if(window.IMAdmin&&IMAdmin.goTab)IMAdmin.goTab('inbox');sub(rAdmin,5)},openMocks:openMocks,openRecent:function(){if(need())return;sub(rRecentList,2)},gem:gem,$:$,$$:$$,esc:esc,md:md,bn:bn,head:head,wireBack:wireBack,sub:sub,show:show,toast:toast,LS:LS,addHist:addHist,hist:hist,fbHTML:fbHTML,imgData:imgData,jparse:jparse,SKH:SKH,glock:glock,ghide:ghide,need:need,fdate:fdate,back:back};
/* ---------- Reading ---------- */
var rtab='full';
function rReading(){
 var s=$('#s-sub'),F=window.FULL_TESTS||[],S=window.SINGLE_TESTS||[],H=hist().filter(function(h){return h.mod==='Reading'});
 function bestOf(file){var b=H.filter(function(h){return h.file===file&&h.band}).map(function(h){return h.band});return b.length?Math.max.apply(0,b):null}
 var full=rtab==='full';
 var G=window.IMGate||{hidden:function(){return false},locked:function(){return false},isPrimeOnly:function(){return false}};
 var cards=(full?F.slice().sort(function(a,b){return a.n-b.n}):S.slice().sort(function(a,b){return a.n-b.n})).filter(function(t){return !G.hidden((full?'full-test-':'test-')+String(t.n).padStart(2,'0')+'.html')}).map(function(t){var nn=String(t.n).padStart(2,'0'),f=(full?'full-test-':'test-')+nn+'.html',bb=bestOf(f),lk=G.locked(f),img='reading/cards/'+(full?'full/full-test-':'single/test-')+nn+'.jpg';
  return '<div class="rcard" data-f="'+f+'" data-t="'+(full?'Full Test '+t.n:'Single Test '+t.n)+'"><div class="rimg" style="background-image:url('+img+')"><span class="rbd">'+(G.isPrimeOnly&&G.isPrimeOnly(f)?(lk?'🔒 PRIME':'⭐ PRIME · Unlocked'):'FREE')+'</span>'+(bb?'<span class="rbb">Band '+bb.toFixed(1)+'</span>':'')+'</div><div class="rbody"><h3>'+(full?'Full Test ':'Test ')+nn+'</h3>'+(full?'<span class="rhot">🔥 RECENT EXAM TEST</span><div class="rtm">📖 Academic · Reading · 3 Passages<br>⏱ 60 min · 📅 '+esc(t.d)+'</div>':'<div class="rtt">'+esc(t.t||'')+'</div><div class="rtm">📖 Academic · Reading<br>📅 '+esc(t.d)+'</div>')+'<button class="btn f'+(lk?' pmb':'')+'" type="button">'+(lk?'🔒 PRIME':full?'Start Full Test →':'Start Test →')+'</button></div></div>'}).join('');
 s.innerHTML='<div class="in wide">'+head('Reading',(full?'🏆 Recent Exam Full Tests':'🔥 Recent Exam Passages')+' · '+bn(full?F.length:S.length))+'<div class="chips"><div class="chip'+(full?' on':'')+'" data-t="full">Full Test '+bn(F.length)+'</div><div class="chip'+(!full?' on':'')+'" data-t="single">Single Test '+bn(S.length)+'</div></div><div class="rgrid">'+cards+'</div></div>';
 wireBack(s);$$('.chip',s).forEach(function(c){c.onclick=function(){rtab=c.dataset.t;rReading()}});
 $$('.rcard',s).forEach(function(r){r.onclick=function(){if(window.IMGate&&IMGate.locked(r.dataset.f)){toast('This is for Prime users');IMExtras.prime();return}openTest(r.dataset.f,r.dataset.t)}});
}

/* ---------- Listening ---------- */
function rListening(){
 var s=$('#s-sub'),packs=window.LISTENING_TESTS||[];
 var body=packs.length?packs.map(function(p){return '<div class="mr" data-u="'+esc(p.url)+'" data-t="'+esc(p.title)+'"><div class="ic" style="background:var(--lb);color:var(--lc)"><svg viewBox="0 0 24 24"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/></svg></div><div class="ct"><b>'+esc(p.title)+'</b><span>'+esc(p.sub||'')+'</span></div><div class="sc"><span>›</span></div></div>'}).join(''):'<div class="empty"><b>No Listening tests have been added yet.</b><br>They will appear here automatically once added.</div>';
 s.innerHTML='<div class="in">'+head('Listening','Practice and Full Test')+'<div class="cd mod">'+body+'</div></div>';wireBack(s);
 $$('.mr[data-u]',s).forEach(function(r){r.onclick=function(){openViewer(r.dataset.u,r.dataset.t)}});
}

/* ---------- Gemini ---------- */
var _cand=null;
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function friendly(e){var m=String(e&&e.message||e);if(/high demand|overload|UNAVAILABLE|503|busy/i.test(m))return 'The Gemini server is busy right now (temporary). Try again in 1–2 minutes.';if(/API key|invalid|PERMISSION|403|401/i.test(m))return 'API key is invalid or not permitted: '+m.slice(0,120);if(/quota|429|RESOURCE/i.test(m))return 'Usage limit reached (quota). Try again in a while.';if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'Check your internet connection';return m.slice(0,200)}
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
 var k=getKey();if(!IMAI.on()&&!k)return Promise.reject(new Error('First add your Gemini API key in Settings.'));
 return candidates(k).catch(function(e){throw new Error(friendly(e))}).then(function(list){
  var pm=LS.get('model','');if(pm&&list.indexOf(pm)<0)list=[pm].concat(list);
  var parts=img?[{inline_data:{mime_type:img.mimeType,data:img.data}},{text:prompt}]:[{text:prompt}],last=null;
  function getT(j){return ((j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).filter(function(p){return !p.thought}).map(function(p){return p.text||''}).join('')}
  function attempt(mi,lvs,li,at){
   if(mi>=list.length)return Promise.reject(new Error(friendly(last||new Error('Unknown problem'))));
   var lv=lvs[li],gc={maxOutputTokens:7000};if(lv)gc.thinkingConfig={thinkingLevel:lv};
   return IMAI.fetch('models/'+list[mi]+':generateContent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts:parts}],generationConfig:gc})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){
    if(r.ok){var t=getT(j);if(t)return t;last=new Error('Empty response');return attempt(mi+1,lvs,0,0)}
    var msg=(j.error&&j.error.message)||('HTTP '+r.status);last=new Error(msg);
    if(r.status===400&&/think|level/i.test(msg)&&lv)return attempt(mi,lvs,li+1,0);
    if(r.status===401&&IMAI.on())return Promise.reject(new Error('Log in, then try again.'));if(r.status===401||r.status===403||/API key not valid|API_KEY_INVALID/i.test(msg))return Promise.reject(new Error(friendly(last)));
    if((/high demand|overload|unavailable|try again/i.test(msg)||r.status===503||r.status===429)&&at===0)return sleep(2500).then(function(){return attempt(mi,lvs,li,1)});
    return attempt(mi+1,lvs,0,0)})},function(e){last=e;return attempt(mi+1,lvs,0,0)});
  }
  return attempt(0,['low',null],0,0);
 });
}
function jparse(t){var m=t.match(/\{[\s\S]*\}/);return JSON.parse(m[0])}
function imgData(url){return fetch(url).then(function(r){return r.blob()}).then(function(b){return new Promise(function(res){var f=new FileReader();f.onload=function(){res({mimeType:b.type||'image/png',data:String(f.result).split(',')[1]})};f.readAsDataURL(b)})}).catch(function(){return null})}

/* ---------- Writing ---------- */
var wmode='both',wcat='All',wtimer=null;
function wMerge(w1,w2){var M={};w1.forEach(function(x,i){(M[x.n]=M[x.n]||{n:x.n}).a=x;M[x.n].i1=i});w2.forEach(function(x,i){(M[x.n]=M[x.n]||{n:x.n}).b=x;M[x.n].i2=i});
 return Object.keys(M).map(function(k){return M[k]}).sort(function(p,q){var f=function(s){var m=s.match(/(\d+)\D+(\d+)/);return m?(+m[1])*100+(+m[2]):0};return f(p.n)-f(q.n)})}
function rWritingHome(){
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Writing','')+SKH+'</div>';wireBack(s);
 Promise.all([loadJS('w1'),loadJS('w2')]).then(function(R){
  var M=wMerge(R[0],R[1]).filter(function(m){return !ghide('wt:'+m.n)}),H=hist().filter(function(h){return h.mod==='Writing'});
  var T1=[],T2=[];R[0].forEach(function(x){if(T1.indexOf(x.ty)<0)T1.push(x.ty)});R[1].forEach(function(x){if(T2.indexOf(x.ty)<0)T2.push(x.ty)});
  var cats=['All'].concat(wmode==='1'?T1:wmode==='2'?T2:T1.concat(T2));if(cats.indexOf(wcat)<0)wcat='All';
  var L=M.filter(function(m){if(wmode==='1'&&!m.a||wmode==='2'&&!m.b)return false;if(wcat==='All')return true;return wmode==='1'?m.a.ty===wcat:wmode==='2'?m.b.ty===wcat:((m.a&&m.a.ty===wcat)||(m.b&&m.b.ty===wcat))});
  function band(m){var r=H.filter(function(h){return h.band&&(h.wid==='1_'+m.i1||h.wid==='2_'+m.i2)}).map(function(h){return h.band});return r.length?Math.max.apply(0,r):0}
  s.innerHTML='<div class="in">'+head('Writing',bn(L.length)+' tests')+'<div class="rcb" id="rcb"><i>📝</i><div><b>Recent Exam Writing</b><span>100 real exam questions with model answers and vocabulary</span></div><em>›</em></div><div class="chips wseg">'+[['both','Task 1 + Task 2'],['1','Task 1'],['2','Task 2']].map(function(c){return '<div class="chip'+(wmode===c[0]?' on':'')+'" data-m="'+c[0]+'">'+c[1]+'</div>'}).join('')+'</div><div class="chips wcat">'+cats.map(function(c){return '<div class="chip'+(c===wcat?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</div>'}).join('')+'</div><div class="wgrid">'+L.map(function(m){var bd=band(m),nm=m.n.replace('Cambridge ','Cam ').replace(' Test ',' · Test ');var tg=(wmode!=='2'&&m.a?'T1 '+m.a.ty:'')+(wmode==='both'?' · ':'')+(wmode!=='1'&&m.b?'T2 '+m.b.ty:'');return '<div class="wcd" data-n="'+esc(m.n)+'"><i>✍️</i><div><b>'+esc(nm)+'</b><span>'+esc(tg)+'</span></div>'+(bd?'<em>'+bd.toFixed(1)+'</em>':glock('wt:'+m.n)?'<em class="pm">🔒 PRIME</em>':'')+'</div>'}).join('')+'</div></div>';
  wireBack(s);$('#rcb',s).onclick=function(){sub(rRecentList,2)};try{hideFeats()}catch(e){}
  $$('.wseg .chip',s).forEach(function(c){c.onclick=function(){wmode=c.dataset.m;wcat='All';rWritingHome()}});
  $$('.wcat .chip',s).forEach(function(c){c.onclick=function(){wcat=c.dataset.c;rWritingHome()}});
  $$('.wcd',s).forEach(function(c){c.onclick=function(){var n=c.dataset.n;sub(function(){rWritingEdit(n,wmode)},2)}});
 }).catch(function(e){toast(e.message)});
}
function rWritingEdit(name,mode,act){
 if(gl(['wt:'+name]))return;
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Writing','')+SKH+'</div>';wireBack(s);
 Promise.all([loadJS('w1'),loadJS('w2')]).then(function(R){
  var m=wMerge(R[0],R[1]).filter(function(z){return z.n===name})[0];if(!m)return toast('Test not found');
  var ks=mode==='both'?['1','2'].filter(function(k){return k==='1'?m.a:m.b}):[mode];act=act||ks[0];
  var mins=mode==='both'?60:(mode==='1'?20:40),sec=mins*60,run=false;clearInterval(wtimer);
  s.innerHTML='<div class="in wr"><div class="wtop"><button class="ib" data-back type="button" aria-label="Back" style="width:38px;height:38px">'+BACKSVG+'</button><div class="wtn"><b>'+esc(name)+'</b>'+(ks.length>1?'':'<small>Task '+ks[0]+'</small>')+'</div><button class="btn o" id="wtm" type="button">⏱ '+mins+':00</button></div>'+(ks.length>1?'<div class="wtabs">'+ks.map(function(k){return '<span data-k="'+k+'" class="'+(k===act?'on':'')+'">Task '+k+'</span>'}).join('')+'</div>':'')+'<div id="wbody"></div></div>';
  wireBack(s);
  var tb=$('#wtm',s),cur=null;
  function tick(){sec--;if(!$('#wtm')){clearInterval(wtimer);return}tb.textContent='⏱ '+Math.floor(sec/60)+':'+('0'+sec%60).slice(-2);if(sec<=60)tb.classList.add('red');if(sec<=0){clearInterval(wtimer);toast('Time is up! Submitting…');if(cur)cur.submit(true)}}
  function start(){if(run)return;run=true;tb.classList.add('on');wtimer=setInterval(tick,1000)}
  tb.onclick=start;
  function paint(k){
   var D=k==='1'?m.a:m.b,i=k==='1'?m.i1:m.i2,x=D,min=k==='1'?150:250,dk='wd_'+k+'_'+i;
   $('#wbody',s).innerHTML='<div class="wsplit"><div class="cd sel wq"><div class="note" style="font-size:14px;color:var(--tx)">'+esc(x.q)+'</div>'+(x.img?'<img src="'+x.img+'" alt="chart">':'')+'</div><div class="wed"><textarea class="ed" id="wt" placeholder="Write here…">'+esc(LS.get(dk,''))+'</textarea><div class="note wwc">Words: <b id="wc">0</b> / '+min+'+</div><button class="btn f" id="wgo" type="button">Get AI feedback</button><div id="wfb"></div><div class="note">AI estimate, not an official IELTS score.</div></div></div>';
   var tx=$('#wt',s),wc=function(){var n=(tx.value.trim().match(/\S+/g)||[]).length;$('#wc',s).textContent=n;LS.set(dk,tx.value)};tx.oninput=function(){wc();start()};wc();
   var go=$('#wgo',s);
   function submit(auto){
    var b=go;if((tx.value.match(/\S+/g)||[]).length<30){if(!auto)toast('Write at least 30 words first');return}
    if(b.disabled)return;b.disabled=true;b.textContent='Analysing…';var t=tx;
   var crit1=k==='1'?'Task Achievement':'Task Response';
   (x.img?imgData(x.img):Promise.resolve(null)).then(function(img){
    return gem('You are a strict IELTS Writing Task '+k+' examiner. Question: "'+x.q+'"'+(img?' (the chart/diagram image is attached)':'')+'. Candidate answer:\n"""\n'+t.value+'\n"""\nReturn ONLY JSON: {"overall":number,"criteria":[{"name":"'+crit1+'","band":number,"note":"..."},{"name":"Coherence & Cohesion","band":number,"note":"..."},{"name":"Lexical Resource","band":number,"note":"..."},{"name":"Grammatical Range & Accuracy","band":number,"note":"..."}],"mistakes":[{"type":"Grammar|Spelling|Vocabulary|Punctuation|Cohesion","wrong":"exact words copied from the candidate answer","correct":"the corrected words","why":"one short Bengali sentence explaining the error"}],"strengths":["short Bengali point"],"weaknesses":["short Bengali point"],"model_answer":"a complete Band 8 model answer in English for this same question (about '+(k==='1'?'170':'270')+' words)"}. List the 6 to 12 most important mistakes (all spelling errors first), each "wrong" text must be copied exactly from the candidate answer. Notes and why: 1-2 short sentences in simple Bengali with English terms kept. Bands in 0.5 steps.',img)}).then(function(r){
    var j=jparse(r);addHist({mod:'Writing',title:'Writing Task '+k+' · '+x.ti,sub:'Writing Task '+k,band:j.overall,wid:k+'_'+i,q:x.q,essay:t.value,fb:j,ts:Date.now()});
    $('#wfb',s).innerHTML=fbHTML(j,t.value);toast('Feedback saved to My Results');
   }).catch(function(e){toast(e.message)}).then(function(){b.disabled=false;b.textContent='Get AI feedback'});

    }
    go.onclick=function(){submit(false)};cur={submit:submit};
   }
  paint(act);
  $$('.wtabs span',s).forEach(function(sp){sp.onclick=function(){act=sp.dataset.k;$$('.wtabs span',s).forEach(function(z){z.classList.toggle('on',z===sp)});paint(act)}});
 }).catch(function(e){toast(e.message)});
}
var rcat='All';
function rcType(q){q=q.toLowerCase();if(/both views|discuss both/.test(q))return 'Discuss both views';if(/advantages|benefits|drawbacks|disadvantages/.test(q))return 'Advantages / Disadvantages';if(/problem|solution|causes|solve/.test(q))return 'Problem / Solution';if(/agree|extent/.test(q))return 'Agree / Disagree';if(/positive or negative|positive development|negative development/.test(q))return 'Positive / Negative';return 'Two-part / Other'}
function rRecentList(){
 if(gf('f:recent'))return;
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Recent Exam Writing','')+SKH+'</div>';wireBack(s);
 loadJS('wr').then(function(D){
  var H=hist().filter(function(h){return h.mod==='Writing'&&/^R_/.test(h.wid||'')});
  var types=['All'];D.forEach(function(x){var ty=rcType(x.q);if(types.indexOf(ty)<0)types.push(ty)});if(types.indexOf(rcat)<0)rcat='All';
  var L=D.filter(function(x){return !ghide('rw:'+x.n)&&(rcat==='All'||rcType(x.q)===rcat)});
  s.innerHTML='<div class="in">'+head('Recent Exam Writing',bn(L.length)+' real exam questions')+'<div class="chips wcat">'+types.map(function(c){return '<div class="chip'+(c===rcat?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</div>'}).join('')+'</div><div class="wgrid rgrid">'+L.map(function(x){var b=H.filter(function(h){return h.wid==='R_'+x.n&&h.band}).map(function(h){return h.band});var bd=b.length?Math.max.apply(0,b):0;return '<div class="wcd" data-n="'+x.n+'"><i>'+x.n+'</i><div><b>'+esc(x.t)+'</b><span>'+esc(rcType(x.q))+'</span></div>'+(bd?'<em>'+bd.toFixed(1)+'</em>':glock('rw:'+x.n)?'<em class="pm">🔒 PRIME</em>':'')+'</div>'}).join('')+'</div></div>';
  wireBack(s);
  $$('.wcat .chip',s).forEach(function(c){c.onclick=function(){rcat=c.dataset.c;rRecentList()}});
  $$('.wcd',s).forEach(function(c){c.onclick=function(){var n=+c.dataset.n;sub(function(){rRecentEdit(n)},2)}});
 }).catch(function(e){toast(e.message)});
}
function rRecentEdit(n){
 if(gl(['f:recent','rw:'+n]))return;
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Recent Exam Writing','')+SKH+'</div>';wireBack(s);
 loadJS('wr').then(function(D){
  var e=D.filter(function(z){return z.n===n})[0];if(!e)return toast('Not found');
  var k='2',x={n:e.n,ti:e.t,q:e.q,ty:rcType(e.q)},min=250,dk='wd_R_'+n,mins=40,sec=mins*60,run=false;clearInterval(wtimer);
  s.innerHTML='<div class="in wr"><div class="wtop"><button class="ib" data-back type="button" aria-label="Back" style="width:38px;height:38px">'+BACKSVG+'</button><div class="wtn"><b>'+n+'. '+esc(e.t)+'</b><small>Task 2 · Recent exam</small></div><button class="btn o" id="wtm" type="button">⏱ '+mins+':00</button></div><div class="wsplit"><div class="cd sel wq"><div class="note" style="font-size:14.5px;color:var(--tx);line-height:1.6">'+esc(e.q)+'</div></div><div class="wed"><textarea class="ed" id="wt" placeholder="Write here…">'+esc(LS.get(dk,''))+'</textarea><div class="note wwc">Words: <b id="wc">0</b> / '+min+'+</div><button class="btn f" id="wgo" type="button">Get AI feedback</button><div id="wfb"></div><button class="btn o" id="wma" type="button" style="width:100%">Show Model Answer</button><div id="wmb" style="display:none"></div><div class="note">AI estimate, not an official IELTS score.</div></div></div></div>';
  wireBack(s);
  var tb=$('#wtm',s),tx=$('#wt',s),go=$('#wgo',s);
  var wc=function(){var c=(tx.value.trim().match(/\S+/g)||[]).length;$('#wc',s).textContent=c;LS.set(dk,tx.value)};
  function start(){if(run)return;run=true;tb.classList.add('on');wtimer=setInterval(function(){sec--;if(!$('#wtm')){clearInterval(wtimer);return}tb.textContent='⏱ '+Math.floor(sec/60)+':'+('0'+sec%60).slice(-2);if(sec<=60)tb.classList.add('red');if(sec<=0){clearInterval(wtimer);toast('Time is up! Submitting…');submit(true)}},1000)}
  tb.onclick=start;tx.oninput=function(){wc();start()};wc();
  function submit(auto){
   var b=go,t=tx;if((tx.value.match(/\S+/g)||[]).length<30){if(!auto)toast('Write at least 30 words first');return}
   if(b.disabled)return;b.disabled=true;b.textContent='Analysing…';
   var crit1=k==='1'?'Task Achievement':'Task Response';
   (x.img?imgData(x.img):Promise.resolve(null)).then(function(img){
    return gem('You are a strict IELTS Writing Task '+k+' examiner. Question: "'+x.q+'"'+(img?' (the chart/diagram image is attached)':'')+'. Candidate answer:\n"""\n'+t.value+'\n"""\nReturn ONLY JSON: {"overall":number,"criteria":[{"name":"'+crit1+'","band":number,"note":"..."},{"name":"Coherence & Cohesion","band":number,"note":"..."},{"name":"Lexical Resource","band":number,"note":"..."},{"name":"Grammatical Range & Accuracy","band":number,"note":"..."}],"mistakes":[{"type":"Grammar|Spelling|Vocabulary|Punctuation|Cohesion","wrong":"exact words copied from the candidate answer","correct":"the corrected words","why":"one short Bengali sentence explaining the error"}],"strengths":["short Bengali point"],"weaknesses":["short Bengali point"],"model_answer":"a complete Band 8 model answer in English for this same question (about '+(k==='1'?'170':'270')+' words)"}. List the 6 to 12 most important mistakes (all spelling errors first), each "wrong" text must be copied exactly from the candidate answer. Notes and why: 1-2 short sentences in simple Bengali with English terms kept. Bands in 0.5 steps.',img)}).then(function(r){
    var j=jparse(r);addHist({mod:'Writing',title:'Writing Task '+k+' · '+x.ti,sub:'Writing Task '+k,band:j.overall,wid:'R_'+x.n,q:x.q,essay:t.value,fb:j,ts:Date.now()});
    $('#wfb',s).innerHTML=fbHTML(j,t.value);toast('Feedback saved to My Results');
   }).catch(function(e){toast(e.message)}).then(function(){b.disabled=false;b.textContent='Get AI feedback'});
  }
  go.onclick=function(){submit(false)};
  $('#wma',s).onclick=function(){
   var box=$('#wmb',s);if(box.style.display==='none'){
    box.innerHTML='<div class="sec" style="margin-top:12px">Model Answer</div><div class="cd sel" style="font-size:14.5px;line-height:1.8">'+e.p.map(function(p){return '<p style="margin:0 0 12px">'+esc(p)+'</p>'}).join('')+'</div><div class="sec" style="margin-top:14px">Vocabulary ('+e.k.length+')</div><div class="cd sel">'+e.k.map(function(v){return '<div style="padding:7px 0;border-bottom:1px solid #EEF2F7;font-size:14px"><b>'+esc(v[0])+'</b> <span style="opacity:.5">—</span> '+esc(v[1])+(v[2]?'<div class="note" style="font-size:12px">'+esc(v[2])+'</div>':'')+'</div>'}).join('')+'</div>';
    box.style.display='';this.textContent='Hide Model Answer'}else{box.style.display='none';this.textContent='Show Model Answer'}
  };
 }).catch(function(er){toast(er.message)});
}
function fbHTML(j,essay){
 var TC={Grammar:'#DC2626',Spelling:'#EA580C',Vocabulary:'#7C3AED',Punctuation:'#0891B2',Cohesion:'#2563EB'};
 var h='<div class="sec">AI Feedback</div><div class="cd" style="display:flex;flex-direction:column;gap:14px"><div class="bx t"><small>Estimated Band</small><b>'+Number(j.overall).toFixed(1)+'</b></div>'+j.criteria.map(function(c){return '<div class="crit"><div class="r"><span>'+esc(c.name)+'</span><span>'+Number(c.band).toFixed(1)+'</span></div><div class="pb"><i style="width:'+(c.band/9*100)+'%;background:var(--wc)"></i></div><p>'+esc(c.note)+'</p></div>'}).join('')+'</div>';
 var ms=(j.mistakes||[]).filter(function(m){return m&&m.wrong});
 if(j.strengths&&j.strengths.length||j.weaknesses&&j.weaknesses.length)h+='<div class="cd sel" style="margin-top:12px;display:flex;flex-direction:column;gap:10px"><b>Summary</b>'+(j.strengths||[]).map(function(x){return '<div style="font-size:13.5px;line-height:1.6"><span style="color:#16A34A;font-weight:800">✓ Good:</span> '+esc(x)+'</div>'}).join('')+(j.weaknesses||[]).map(function(x){return '<div style="font-size:13.5px;line-height:1.6"><span style="color:#DC2626;font-weight:800">✗ Needs improvement:</span> '+esc(x)+'</div>'}).join('')+'</div>';
 if(ms.length){
  h+='<div class="sec" style="margin-top:16px">Where the mistakes are ('+ms.length+')</div><div class="cd sel" style="display:flex;flex-direction:column;gap:12px">'+ms.map(function(m,i){var c=TC[m.type]||'#DC2626';return '<div style="border-left:4px solid '+c+';padding:2px 0 2px 11px"><div style="font-size:11px;font-weight:900;letter-spacing:.06em;color:'+c+';text-transform:uppercase">'+bn(i+1)+'. '+esc(m.type||'Mistake')+'</div><div style="margin-top:4px;font-size:14.5px;line-height:1.6"><span style="color:#DC2626;text-decoration:line-through">'+esc(m.wrong)+'</span> <span style="opacity:.5">→</span> <b style="color:#16A34A">'+esc(m.correct||'')+'</b></div>'+(m.why?'<div class="note" style="font-size:13px;margin-top:3px;line-height:1.55">'+esc(m.why)+'</div>':'')+'</div>'}).join('')+'</div>';
  if(essay){var e=esc(essay);ms.forEach(function(m){var w=esc(m.wrong);var k=e.indexOf(w);if(k>=0&&w.length>1&&e.indexOf('<mark',k-5)<0)e=e.slice(0,k)+'<mark style="background:#FEE2E2;color:#B42318;border-radius:4px;padding:0 2px">'+w+'</mark>'+e.slice(k+w.length)});
   h+='<div class="sec" style="margin-top:16px">Your writing (mistakes marked)</div><div class="cd sel" style="font-size:14.5px;line-height:1.8;white-space:pre-wrap">'+e+'</div>'}
 }
 if(j.model_answer)h+='<div class="sec" style="margin-top:16px">Model Answer (Band 8)</div><div class="cd sel" style="font-size:14.5px;line-height:1.8;white-space:pre-wrap">'+esc(j.model_answer)+'</div>';
 if(j.improved&&!j.model_answer)h+='<div class="cd" style="margin-top:12px"><div class="crit"><div class="r"><span>Improved version</span></div><p>'+esc(j.improved)+'</p></div></div>';
 return h}

/* ---------- Speaking (AI examiner, old app engine) ---------- */
function rSpeaking(){
 if(gl(['f:speaking']))return;
 var s=$('#s-speaking');
 s.innerHTML='<div class="tb"><button class="ib" data-back type="button" aria-label="Back" style="width:38px;height:38px">'+BACKSVG+'</button><b>Speaking · AI examiner</b></div><iframe id="spf" src="data/speaking.html" allow="microphone; autoplay" style="display:block;width:100%;max-width:520px;margin:0 auto;border:0;height:calc(100dvh/var(--z,1) - 150px)"></iframe>';
 wireBack(s);
}

/* ---------- Learn ---------- */
var LEARN=[['Vocabulary Builder',function(){sub(rVocab,1)}],['Spelling Master',function(){sub(rSpelling,1)}],['Paraphrasing',function(){sub(function(){rLessons('para')},1)}],['Sentence Structures',function(){sub(rStructHome,1)}],['Writing Idea Generation',function(){sub(rIG,1)}]];
function rLearn(){
 var s=$('#s-learn');
 var C=[['Vocabulary Builder','📘','linear-gradient(135deg,#0F766E,#2DD4BF)','Words · pronunciation · meaning · examples'],['Spelling Master','🔠','linear-gradient(135deg,#B45309,#FBBF24)','1061 words · Learn & quiz'],['Paraphrasing','🔁','linear-gradient(135deg,#2563EB,#60A5FA)','62 lessons · Learn & practice'],['Sentence Structures','🧩','linear-gradient(135deg,#7C3AED,#A78BFA)','166 structures · Learn & practice'],['Grammar Academy','📐','linear-gradient(135deg,#475569,#94A3B8)','Step-by-step grammar'],['Writing Idea Generation','💡','linear-gradient(135deg,#EA580C,#FDBA74)','8 lenses · idea bank · topic vocabulary'],['Reading Skills','🔍','linear-gradient(135deg,#1D4ED8,#93C5FD)','Skimming, Scanning, T/F/NG'],['Listening Skills','🎧','linear-gradient(135deg,#0E7490,#67E8F9)','Map, MCQ, Note completion']];
 var hero=$('.hero,.lhero',s);hero.className='lhero';hero.style.cssText='';hero.innerHTML='<em>🎤</em><b>Learn Speaking</b><span>Answer building, Part 1-3 preparation, learn pronunciation by listening.</span><button class="btn f" type="button">Get started</button>';hero.onclick=openHub;
 var g=$('.grid2,.lgrid',s);g.className='lgrid';g.innerHTML=C.map(function(c){return '<div class="lcard" data-n="'+c[0]+'"><div class="lim" style="background:'+c[2]+'"><em>'+c[1]+'</em></div><div class="lbd"><b>'+c[0]+'</b><span>'+c[3]+'</span></div></div>'}).join('');
 $$('.lcard',g).forEach(function(t){var f=LEARN.filter(function(l){return l[0]===t.dataset.n})[0];t.onclick=function(){f?f[1]():toast('Content for this section will be added')}});
}


/* ================= Writing Idea Generation ================= */
(function(){if(document.getElementById('igcss'))return;var st=document.createElement('style');st.id='igcss';st.textContent='.igh{font-weight:800;font-size:15px;margin:14px 0 6px;color:var(--tx)}.igi{background:var(--pl);border-radius:12px;padding:10px 12px;margin:6px 0 6px 10px;font-size:14px;line-height:1.65;font-weight:600}.igp{font-size:14.5px;line-height:1.75;margin:6px 0}.igb{font-size:14.5px;line-height:1.7;margin:4px 0 4px 6px;padding-left:2px}.igq{background:linear-gradient(135deg,#FFF7ED,#FFEDD5);border-radius:12px;padding:10px 12px;margin:8px 0;font-size:14.5px;line-height:1.65}@media(prefers-color-scheme:dark){.igq{background:#3a2a1a}}';document.head.appendChild(st)})();
function igSt(){return loadJS('ig').then(function(D){return (D&&D.stages)||D})}
function igIx(S){var o=[];S.forEach(function(s,i){if(!ghide('ig:'+i))o.push(i)});return o}
function rIG(){
 if(gf('f:idea'))return;
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Writing Idea Generation','')+SKH+'</div>';wireBack(s);
 igSt().then(function(S){var done=LS.get('done_ig',{}),ix=igIx(S),nd=Object.keys(done).length;
  s.innerHTML='<div class="in">'+head('Writing Idea Generation',bn(ix.length)+' stages · '+bn(nd)+' parts done')+'<div class="cd mod">'+ix.map(function(i,j){var st=S[i],dn=st.p.filter(function(p,pi){return done[i+'_'+pi]}).length;return '<div class="mr" data-i="'+i+'"><div class="ic" style="background:var(--pl);color:var(--pr);font-weight:800;font-size:14px">'+bn(j+1)+'</div><div class="ct"><b>'+esc(st.t)+'</b><span>'+esc(st.d)+' · '+bn(st.p.length)+' parts'+(dn?' · '+bn(dn)+' done':'')+'</span></div><div class="sc"><span>'+(glock('ig:'+i)?'<em class="pm">🔒 PRIME</em>':'›')+'</span></div></div>'}).join('')+'</div></div>';
  wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){var i=+r.dataset.i;sub(function(){rIGStage(i)},1)}});
 }).catch(function(e){toast(e.message)});
}
function rIGStage(i){
 if(gl(['f:idea','ig:'+i]))return;
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Idea Generation','')+SKH+'</div>';wireBack(s);
 igSt().then(function(S){var st=S[i],done=LS.get('done_ig',{});
  s.innerHTML='<div class="in">'+head(esc(st.t),bn(st.p.length)+' parts')+'<div class="cd mod">'+st.p.map(function(p,j){if(ghide('ig:'+i+':'+j))return '';return '<div class="mr" data-j="'+j+'"><div class="ic" style="background:var(--pl);color:var(--pr);font-weight:800;font-size:14px">'+bn(j+1)+'</div><div class="ct"><b>Part '+bn(j+1)+'</b><span>'+esc(p.t)+'</span></div><div class="sc"><span>'+(glock('ig:'+i+':'+j)?'<em class="pm">🔒 PRIME</em>':done[i+'_'+j]?'✓':'›')+'</span></div></div>'}).join('')+'</div></div>';
  wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){var j=+r.dataset.j;sub(function(){rIGPart(i,j)},1)}});
 }).catch(function(e){toast(e.message)});
}
function igHTML(B){return B.map(function(b){var k=b[0],l=b[1],t=esc(b[2]);
 if(k==='b'&&l===0)return '<div class="igh">'+t+'</div>';
 if(k==='b')return '<div class="igi">'+t.replace(/^([^:→]{2,60}?)(\s*[:→])/,'<span style="color:var(--pr)">$1</span>$2')+'</div>';
 if(/^•/.test(b[2]))return '<div class="igb">'+t+'</div>';
 if(/^(Example|Weak Approach|Better Approach|Remember|Source reference|Question type|Topic)\b/.test(b[2]))return '<div class="igq">'+t+'</div>';
 return '<div class="igp">'+t+'</div>'}).join('')}
function rIGPart(i,j){
 if(gl(['f:idea','ig:'+i,'ig:'+i+':'+j]))return;
 var s=$('#s-sub');
 igSt().then(function(S){var st=S[i],p=st.p[j],done=LS.get('done_ig',{}),key=i+'_'+j;
  var pv=j>0?[i,j-1]:null,nx=j<st.p.length-1?[i,j+1]:null;
  s.innerHTML='<div class="in">'+head(esc(p.t),esc(st.t)+' · '+bn(j+1)+'/'+bn(st.p.length))+'<div class="cd">'+igHTML(p.b)+'</div>'+
  '<div style="display:flex;gap:10px"><button class="btn o" id="pv" type="button"'+(pv?'':' disabled')+'>‹ Prev</button><button class="btn" id="dn" type="button" style="flex:1">'+(done[key]?'✓ Done':'Mark as done')+'</button><button class="btn o" id="nx" type="button"'+(nx?'':' disabled')+'>Next ›</button></div></div>';
  wireBack(s);
  $('#dn',s).onclick=function(){done[key]=!done[key];if(!done[key])delete done[key];LS.set('done_ig',done);this.textContent=done[key]?'✓ Done':'Mark as done'};
  $('#pv',s).onclick=function(){show('sub',false,function(){rIGPart(pv[0],pv[1])},1)};
  $('#nx',s).onclick=function(){show('sub',false,function(){rIGPart(nx[0],nx[1])},1)};
 }).catch(function(e){toast(e.message)});
}

/* lessons: para / s100 / b50 / ws */
var LCFG={para:{title:'Paraphrasing',data:'para',prompt:'নিজের paraphrase লিখুন (পাঠের উদাহরণ দেখে):',sys:'Check this student\'s paraphrases against the original ideas. Say which are good and fix mistakes.'},
 s100:{title:'Sentence Structures (100)',data:'s100',prompt:'এই structure দিয়ে ২–৩টি বাক্য লিখুন:',sys:'The student is practising IELTS band 7-9 sentence structures. Check grammar and whether the structure is used correctly; give corrected versions.'},
 b50:{title:'Band 7–9 Structures',data:'b50',prompt:'এই formula দিয়ে ২–৩টি বাক্য লিখুন:',sys:'The student is practising IELTS Writing Task 2 sentence formulas. Check grammar and formula use; give corrected versions.'},
 ws:{title:'Writing Structures',data:'ws',prompt:'শেখা structure দিয়ে কিছু বাক্য লিখুন:',sys:'The student is practising English sentence structures. Check correctness and give improved versions.'}};
function rStructHome(){
 if(gf('f:struct'))return;
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Sentence Structures','Learn & practice')+'<div class="cd mod">'+[['s100','Sentence Structures','100 structures'],['b50','Band 7–9 Formulas','48 Writing Task 2 formulas'],['ws','Writing Structures','18 main lessons']].map(function(a){return '<div class="mr" data-k="'+a[0]+'"><div class="ic" style="background:var(--pl);color:var(--pr)"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h10M4 18h16"/></svg></div><div class="ct"><b>'+a[1]+'</b><span>'+a[2]+'</span></div><div class="sc"><span>›</span></div></div>'}).join('')+'</div></div>';
 wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){var k=r.dataset.k;sub(function(){rLessons(k)},1)}});
}
function ltitle(x,i){if(typeof x==='string'){var m=x.match(/\*\*([^*]+)\*\*/);return (i+1)+'. '+(m?m[1].replace(/^\d+\.\s*/,'').slice(0,70):'Lesson')}return (x.n?x.n+'. ':'')+(x.t||'Lesson '+(i+1))}
function pgroup(D){var G={},intro=[];D.forEach(function(x,i){if(ghide('para:'+i))return;var m=/^Step (\d) · /.exec(x.t||'');if(m){(G[m[1]]=G[m[1]]||[]).push(i)}else intro.push(i)});return {G:G,intro:intro}}
var STC=['#2563EB','#0F766E','#B45309','#BE185D','#7C3AED','#0891B2','#DC2626','#4F46E5'];
function rLessons(k){
 if(k==='para'&&gf('f:para'))return;
 var c=LCFG[k],s=$('#s-sub');s.innerHTML='<div class="in">'+head(c.title,'')+SKH+'</div>';wireBack(s);
 loadJS(c.data).then(function(D){var done=LS.get('done_'+k,{});
  if(k==='para'){var g=pgroup(D),nd=Object.keys(done).length;
   var rows=g.intro.map(function(i,j){return {n:j+1,t:D[i].t,sub:'',i:i}}).concat(Object.keys(g.G).sort().map(function(n,j){var ix=g.G[n],dn=ix.filter(function(i){return done[i]}).length;return {n:j+3,t:'Step '+n,sub:D[ix[0]].t.replace(/^Step \d · /,'')+' · '+ix.length+' parts'+(dn?' · '+dn+' done':''),g:n}}));
   s.innerHTML='<div class="in">'+head(c.title,'10 lessons · '+bn(nd)+' done')+'<div class="cd mod">'+rows.map(function(r){return '<div class="mr" '+(r.g?'data-g="'+r.g+'"':'data-i="'+r.i+'"')+'><div class="ic" style="background:var(--pl);color:var(--pr);font-weight:800;font-size:14px">'+bn(r.n)+'</div><div class="ct"><b>'+esc(r.t)+'</b>'+(r.sub?'<span>'+esc(r.sub)+'</span>':'')+'</div><div class="sc"><span>'+(r.i!=null&&done[r.i]?'✓':'›')+'</span></div></div>'}).join('')+'</div></div>';
   wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){if(r.dataset.g){var n=r.dataset.g;sub(function(){rParaStep(n)},1)}else{var i=+r.dataset.i;sub(function(){rLesson(k,i)},1)}}});return}
  s.innerHTML='<div class="in">'+head(c.title,bn(D.length)+' lessons · '+bn(Object.keys(done).length)+' done')+'<div class="cd mod">'+D.map(function(x,i){if(ghide(k+':'+i))return '';return '<div class="mr" data-i="'+i+'"><div class="ct"><b>'+esc(ltitle(x,i))+'</b></div><div class="sc"><span>'+(glock(k+':'+i)?'<em class="pm">🔒 PRIME</em>':done[i]?'✓':'›')+'</span></div></div>'}).join('')+'</div></div>';
  wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){var i=+r.dataset.i;sub(function(){rLesson(k,i)},1)}});
 }).catch(function(e){toast(e.message)});
}
function rParaStep(n){
 if(gf('f:para'))return;
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Step '+n,'')+SKH+'</div>';wireBack(s);
 loadJS('para').then(function(D){var done=LS.get('done_para',{}),ix=pgroup(D).G[n]||[],nm=D[ix[0]].t.replace(/^Step \d · /,'');
  s.innerHTML='<div class="in">'+head('Step '+n+' · '+esc(nm),bn(ix.length)+' parts')+'<div class="cd mod">'+ix.map(function(i,j){var tt=D[i].t.replace(/^Step \d · /,'');if(j===0)tt='Overview – '+tt;if(glock('para:'+i))tt='🔒 PRIME · '+tt;return '<div class="mr" data-i="'+i+'"><div class="ic" style="background:var(--pl);color:var(--pr);font-weight:800;font-size:14px">'+bn(j+1)+'</div><div class="ct"><b>Part '+bn(j+1)+'</b><span>'+esc(tt)+'</span></div><div class="sc"><span>'+(done[i]?'✓':'›')+'</span></div></div>'}).join('')+'</div></div>';
  wireBack(s);$$('.mr',s).forEach(function(r){r.onclick=function(){var i=+r.dataset.i;sub(function(){rLesson('para',i)},1)}});
 }).catch(function(e){toast(e.message)});
}
function rLesson(k,i){
 if(gl(k==='para'?['f:para','para:'+i]:['f:struct',k+':'+i]))return;
 var c=LCFG[k],s=$('#s-sub');
 loadJS(c.data).then(function(D){var x=D[i],txt=typeof x==='string'?x:x.x,done=LS.get('done_'+k,{}),tab='learn';
  function paint(){
   s.innerHTML='<div class="in">'+head(esc(ltitle(x,i)),c.title+' · '+bn(i+1)+'/'+bn(D.length))+'<div class="chips"><div class="chip'+(tab==='learn'?' on':'')+'" data-t="learn">Learn</div><div class="chip'+(tab==='prac'?' on':'')+'" data-t="prac">Practice</div></div>'+
   (tab==='learn'?'<div class="cd" style="font-size:14.5px;line-height:1.7">'+md(txt)+'</div>':'<div class="cd" style="display:flex;flex-direction:column;gap:10px"><b style="font-size:14px">'+c.prompt+'</b><textarea class="ed" id="pt" style="min-height:140px" placeholder="Write here…"></textarea><button class="btn f" id="pgo" type="button">Check with AI</button><div id="pfb" class="note" style="font-size:14px;color:var(--tx);line-height:1.6"></div></div>')+
   '<div style="display:flex;gap:10px"><button class="btn o" id="pv" type="button"'+(i?'':' disabled')+'>‹ Prev</button><button class="btn" id="dn" type="button" style="flex:1">'+(done[i]?'✓ Mark as done':'Marked done')+'</button><button class="btn o" id="nx" type="button"'+(i<D.length-1?'':' disabled')+'>Next ›</button></div></div>';
   wireBack(s);$$('.chip',s).forEach(function(ch){ch.onclick=function(){tab=ch.dataset.t;paint()}});
   $('#dn',s).onclick=function(){done[i]=!done[i];if(!done[i])delete done[i];LS.set('done_'+k,done);paint()};
   $('#pv',s).onclick=function(){show('sub',false,function(){rLesson(k,i-1)},1)};$('#nx',s).onclick=function(){show('sub',false,function(){rLesson(k,i+1)},1)};
   var g=$('#pgo',s);if(g)g.onclick=function(){var v=$('#pt',s).value.trim();if(!v)return;g.disabled=true;$('#pfb',s).textContent='⏳ Generating feedback…';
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
 if(gl([]))return;
 var s=$('#s-sub');
 loadJS('spell').then(function(W){
  var m=LS.get('spmast',{}),mc=Object.keys(m).length;
  var pool=W.map(function(w,i){return i}).filter(function(i){return SPV.filter==='all'||(SPV.filter==='todo'?!m[W[i]]:!!m[W[i]])});
  if(SPV.i>=pool.length)SPV.i=0;
  var wi=pool[SPV.i],w=W[wi];
  var top='<div class="in" style="gap:14px">'+head('Spelling Master',bn(mc)+' / '+bn(W.length)+' words remembered')+'<div class="pb"><i style="width:'+(mc/W.length*100)+'%;background:#7C3AED"></i></div><div class="chips"><div class="chip'+(SPV.mode==='cards'?' on':'')+'" data-m="cards">Cards</div><div class="chip'+(SPV.mode==='quiz'?' on':'')+'" data-m="quiz">Quiz</div><div class="chip'+(SPV.filter==='all'?' on':'')+'" data-f="all">All</div><div class="chip'+(SPV.filter==='todo'?' on':'')+'" data-f="todo">To do</div><div class="chip'+(SPV.filter==='done'?' on':'')+'" data-f="done">Known</div></div>';
  if(!pool.length){s.innerHTML=top+'<div class="empty">No words in this filter.</div></div>'}
  else if(SPV.mode==='cards'){
   s.innerHTML=top+'<div class="cd" style="background:linear-gradient(160deg,#4C1D95,#7C3AED);color:#fff;border:0;border-radius:28px;padding:34px 20px;text-align:center;display:flex;flex-direction:column;gap:18px;align-items:center"><div style="font-size:13px;opacity:.8">'+bn(SPV.i+1)+' / '+bn(pool.length)+'</div><div style="font-size:40px;font-weight:800;letter-spacing:.02em;word-break:break-word">'+esc(w)+'</div><div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center">'+w.split('').map(function(ch){return '<span style="min-width:22px;padding:0 2px;height:32px;line-height:32px;border-radius:8px;font-size:15px;background:rgba(255,255,255,.18);font-weight:700">'+esc(ch.toUpperCase())+'</span>'}).join('')+'</div><button class="btn" id="sp" type="button" style="background:#fff;color:#6D28D9">🔊 Listen</button></div><div style="display:flex;gap:10px"><button class="btn o" id="pv" type="button">‹</button><button class="btn" id="mk" type="button" style="flex:1;background:'+(m[w]?'#16A34A':'var(--pr)')+'">'+(m[w]?'✓ Known':'Known ✓')+'</button><button class="btn o" id="nx" type="button">›</button></div></div>';
   $('#sp',s).onclick=function(){speak(w)};
   $('#mk',s).onclick=function(){if(m[w])delete m[w];else m[w]=1;LS.set('spmast',m);rSpelling()};
   $('#pv',s).onclick=function(){SPV.i=(SPV.i-1+pool.length)%pool.length;rSpelling()};$('#nx',s).onclick=function(){SPV.i=(SPV.i+1)%pool.length;rSpelling()};
  }else{
   var qi=SPV.q!=null&&SPV.q<W.length&&pool.indexOf(SPV.q)>=0?SPV.q:pool[Math.floor(Math.random()*pool.length)];SPV.q=qi;var qw=W[qi];
   s.innerHTML=top+'<div class="cd" style="text-align:center;display:flex;flex-direction:column;gap:14px;align-items:center;padding:26px 16px"><div class="note">Listen to the word, then type the spelling</div><button class="btn" id="sp" type="button" style="background:#7C3AED">🔊 Listen</button><input class="ki" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the spelling" style="text-align:center;font-size:20px;font-weight:700"><button class="btn f" id="ck" type="button">Check</button><div id="res" style="font-size:16px;font-weight:700;min-height:24px"></div></div></div>';
   speak(qw);$('#sp',s).onclick=function(){speak(qw)};
   var chk=false;$('#ck',s).onclick=function(){
    if(chk){SPV.q=null;rSpelling();return}
    var a=$('#ans',s).value.trim(),ok=a.toLowerCase()===qw.toLowerCase();
    if(ok){m[qw]=1;LS.set('spmast',m)}
    $('#res',s).innerHTML=ok?'<span style="color:#16A34A">✓ Correct!</span>':'<span style="color:#DC2626">✗ Wrong</span> · Correct spelling: <b>'+esc(qw)+'</b>';
    chk=true;$('#ck',s).textContent='Next word ›'};
  }
  wireBack(s);
  $$('.chip[data-m]',s).forEach(function(c){c.onclick=function(){SPV.mode=c.dataset.m;SPV.q=null;rSpelling()}});
  $$('.chip[data-f]',s).forEach(function(c){c.onclick=function(){SPV.filter=c.dataset.f;SPV.i=0;SPV.q=null;rSpelling()}});
 });
}


/* ---------- Vocabulary Builder (design 1: card list, flashcard, quiz) ---------- */
var VF={f:'all',q:'',n:40};
var SPSVG='<svg viewBox="0 0 24 24" style="width:%spx;height:%spx;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
function spkb(sz,solid,attr){return '<button class="ib" type="button" '+attr+' aria-label="Listen" style="width:'+sz+'px;height:'+sz+'px;border-radius:50%;border:0;flex:none;'+(solid?'background:var(--pr);color:var(--pt)':'background:var(--pl);color:var(--pr)')+'">'+SPSVG.replace(/%s/g,Math.round(sz*.5))+'</button>'}
function hlw(e,w){var i=e.toLowerCase().indexOf(w.toLowerCase());if(i<0)return esc(e);return esc(e.slice(0,i))+'<b style="color:var(--pr)">'+esc(e.slice(i,i+w.length))+'</b>'+esc(e.slice(i+w.length))}
function vpool(D){var m=LS.get('vmast',{}),h=LS.get('vhard',{});return D.filter(function(x){return VF.f==='all'||(VF.f==='new'&&!m[x.w])||(VF.f==='done'&&m[x.w])||(VF.f==='hard'&&h[x.w])}).filter(function(x){var q=VF.q.trim().toLowerCase();return !q||x.w.toLowerCase().indexOf(q)>=0||(x.m||'').indexOf(q)>=0})}
function rVocab(){
 if(gl([]))return;
 var s=$('#s-sub');s.innerHTML='<div class="in">'+head('Vocabulary','')+SKH+'</div>';wireBack(s);
 loadJS('vocab').then(function(D){
  var m=LS.get('vmast',{}),h=LS.get('vhard',{}),mc=D.filter(function(x){return m[x.w]}).length,P=vpool(D),shown=P.slice(0,VF.n);
  var chips=[['all','All'],['new','New'],['done','Learned ✓'],['hard','Hard ★']];
  s.innerHTML='<div class="in">'+head('Vocabulary',window.D_vocab_sample?'Sample words · real words from your PDF':bn(mc)+' / '+bn(D.length)+' learned')+'<div class="pb"><i style="width:'+(D.length?mc/D.length*100:0)+'%;background:var(--lc)"></i></div>'+
  '<div class="cd" style="display:flex;gap:10px;align-items:center;padding:8px 14px"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="var(--mu)" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input class="ki" id="vq" placeholder="শব্দ বা বাংলা অর্থ খুঁজুন" value="'+esc(VF.q)+'" style="border:0;background:transparent;padding:6px 0"></div>'+
  '<div class="chips">'+chips.map(function(c){return '<div class="chip'+(VF.f===c[0]?' on':'')+'" data-f="'+c[0]+'">'+c[1]+'</div>'}).join('')+'</div>'+
  '<div style="display:flex;gap:10px"><button class="btn" id="vfc" type="button" style="flex:1">Flashcards</button><button class="btn o" id="vqz" type="button" style="flex:1">Quiz</button></div>'+
  (shown.length?shown.map(function(x){return '<div class="cd" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:center;gap:10px"><div style="flex:1;font-size:22px;font-weight:800;word-break:break-word">'+esc(x.w)+'</div>'+(m[x.w]?'<span style="color:var(--lc);font-weight:800">✓</span>':'')+'<button class="ib" type="button" data-star="'+esc(x.w)+'" aria-label="Hard" style="width:38px;height:38px;border-radius:50%;color:'+(h[x.w]?'#F59E0B':'var(--mu)')+'">'+(h[x.w]?'★':'☆')+'</button>'+spkb(42,false,'data-s="'+esc(x.w)+'"')+'</div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="background:var(--pl);color:var(--pr);border-radius:99px;padding:4px 12px;font-weight:700;font-size:14px">'+esc(x.p)+'</span><span style="font-size:16px;font-weight:700">'+esc(x.m)+'</span></div><div style="font-size:14px;line-height:1.5;color:var(--mu);border-left:3px solid var(--ln);padding-left:10px;display:flex;gap:8px;align-items:flex-start"><span style="flex:1">'+hlw(x.e,x.w)+'</span>'+spkb(32,false,'data-e="'+esc(x.w)+'"')+'</div></div>'}).join(''):'<div class="empty">No words found.</div>')+
  (P.length>shown.length?'<button class="btn o" id="vmore" type="button">Show more ('+bn(P.length-shown.length)+')</button>':'')+'</div>';
  wireBack(s);
  var byw={};D.forEach(function(x){byw[x.w]=x});
  $$('[data-s]',s).forEach(function(b){b.onclick=function(){speak(b.dataset.s)}});
  $$('[data-e]',s).forEach(function(b){b.onclick=function(){speak(byw[b.dataset.e].e)}});
  $$('[data-star]',s).forEach(function(b){b.onclick=function(){var w=b.dataset.star;if(h[w])delete h[w];else h[w]=1;LS.set('vhard',h);rVocab()}});
  $$('.chip',s).forEach(function(c){c.onclick=function(){VF.f=c.dataset.f;VF.n=40;rVocab()}});
  var q=$('#vq',s);q.oninput=function(){VF.q=q.value;VF.n=40;clearTimeout(q.t);q.t=setTimeout(function(){rVocab();var n=$('#vq');n.focus();n.setSelectionRange(n.value.length,n.value.length)},350)};
  var mo=$('#vmore',s);if(mo)mo.onclick=function(){VF.n+=40;rVocab()};
  $('#vfc',s).onclick=function(){if(!P.length)return toast('No words');sub(function(){rVCard(0)},1)};
  $('#vqz',s).onclick=function(){if(D.length<4)return toast('At least 4 words are needed for the quiz');sub(function(){rVQuiz(null)},1)};
 }).catch(function(e){toast(e.message)});
}
function rVCard(i){
 var s=$('#s-sub');loadJS('vocab').then(function(D){
  var P=vpool(D);if(!P.length){back();return}if(i>=P.length)i=0;if(i<0)i=P.length-1;var x=P[i],m=LS.get('vmast',{}),h=LS.get('vhard',{});
  s.innerHTML='<div class="in">'+head('Flashcard',bn(i+1)+' / '+bn(P.length))+'<div class="pb"><i style="width:'+((i+1)/P.length*100)+'%"></i></div>'+
  '<div class="cd" style="border-radius:28px;padding:26px 20px;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center"><div style="font-size:42px;font-weight:800;word-break:break-word">'+esc(x.w)+'</div>'+spkb(64,true,'id="s1"')+'<div style="background:var(--pl);color:var(--pr);border-radius:99px;padding:6px 16px;font-weight:700;font-size:16px">উচ্চারণ: '+esc(x.p)+'</div><div style="height:1px;background:var(--ln);align-self:stretch"></div><div><div class="note" style="font-weight:700">বাংলা অর্থ</div><div style="font-size:22px;font-weight:800;margin-top:4px">'+esc(x.m)+'</div></div><div style="height:1px;background:var(--ln);align-self:stretch"></div><div style="text-align:left;align-self:stretch"><div class="note" style="font-weight:700;display:flex;align-items:center;justify-content:space-between">English Example '+spkb(34,false,'id="s2"')+'</div><div style="font-size:16.5px;line-height:1.55;margin-top:6px">'+hlw(x.e,x.w)+'</div></div></div>'+
  '<div style="display:flex;gap:10px"><button class="btn o" id="hd" type="button" style="flex:1">'+(h[x.w]?'★ Hard':'Review again')+'</button><button class="btn" id="kn" type="button" style="flex:1;background:'+(m[x.w]?'#16A34A':'var(--pr)')+'">'+(m[x.w]?'✓ I know':'Known ✓')+'</button></div><div style="display:flex;gap:10px"><button class="btn o" id="pv" type="button" style="flex:1">‹ Previous</button><button class="btn o" id="nx" type="button" style="flex:1">Next ›</button></div></div>';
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
  if(VQ.n>=VQ.total){s.innerHTML='<div class="in">'+head('Quiz complete','')+'<div class="cd" style="text-align:center;padding:30px"><div class="note">Your score</div><div style="font-size:44px;font-weight:800;color:var(--pr)">'+bn(VQ.ok)+' / '+bn(VQ.total)+'</div></div><button class="btn f" id="ag" type="button">Play again</button></div>';wireBack(s);$('#ag',s).onclick=function(){show('sub',false,function(){rVQuiz(null)},1)};addHist({mod:'Vocabulary',title:'Vocabulary Quiz',sub:'Vocabulary · '+VQ.ok+'/'+VQ.total,correct:VQ.ok,total:VQ.total,wrong:VQ.total-VQ.ok,qa:VQ.log.slice(),ts:Date.now()});return}
  var x=D[Math.floor(Math.random()*D.length)],opts=[x];while(opts.length<4){var y=D[Math.floor(Math.random()*D.length)];if(opts.indexOf(y)<0)opts.push(y)}
  opts.sort(function(){return Math.random()-.5});var L=VQ.t==='listen';
  s.innerHTML='<div class="in">'+head('Quiz','Listen, then choose · '+bn(VQ.n+1)+' / '+bn(VQ.total))+'<div class="chips"><div class="chip'+(L?' on':'')+'" data-t="listen">Listen & pick meaning</div><div class="chip'+(L?'':' on')+'" data-t="word">Meaning to word</div></div>'+
  '<div class="cd" style="display:flex;flex-direction:column;align-items:center;gap:12px;padding:24px"><div class="note">'+(L?'Listen to the word':'Which word has this meaning?')+'</div>'+(L?spkb(76,true,'id="qs"'):'<div style="font-size:24px;font-weight:800;text-align:center">'+esc(x.m)+'</div>')+'</div>'+
  '<div style="display:flex;flex-direction:column;gap:10px">'+opts.map(function(o,k){return '<div class="opt" data-k="'+k+'"><u></u>'+esc(L?o.m:o.w)+'</div>'}).join('')+'</div><div id="qr"></div></div>';
  wireBack(s);$$('.chip',s).forEach(function(c){c.onclick=function(){VQ.t=c.dataset.t;VQ.n=0;VQ.ok=0;VQ.log=[];rVQuiz()}});
  if(L){$('#qs',s).onclick=function(){speak(x.w)};setTimeout(function(){speak(x.w)},250)}
  var done=false;$$('.opt',s).forEach(function(o){o.onclick=function(){if(done)return;done=true;var ok=opts[+o.dataset.k]===x;if(ok)VQ.ok++;VQ.log.push({w:x.w,m:x.m,ok:ok,c:VQ.t==='listen'?opts[+o.dataset.k].m:opts[+o.dataset.k].w});
   $$('.opt',s).forEach(function(e){if(opts[+e.dataset.k]===x){e.style.cssText='border-color:#16A34A;background:rgba(22,163,74,.12)';e.insertAdjacentHTML('beforeend','<b style="margin-left:auto;color:#16A34A">✓</b>')}});
   if(!ok)o.style.cssText='border-color:#DC2626;background:rgba(220,38,38,.1)';
   $('#qr',s).innerHTML='<div class="cd"><b style="color:'+(ok?'#16A34A':'#DC2626')+'">'+(ok?'✓ Correct!':'✗ Wrong')+'</b><div class="note" style="margin-top:6px;font-size:13.5px;color:var(--tx)"><b>'+esc(x.w)+'</b> · উচ্চারণ: '+esc(x.p)+' · '+esc(x.m)+'<br>'+hlw(x.e,x.w)+'</div></div><button class="btn f" id="nq" type="button" style="margin-top:10px">Next question ›</button>';
   $('#nq',s).onclick=function(){VQ.n++;rVQuiz()};$('#nq',s).scrollIntoView({block:'nearest'})}});
 });
}

/* ---------- History ---------- */
var SKH='<div class="sk"></div><div class="sk"></div><div class="sk s2"></div>';
var hf='All',hq='',hfrom='',hto='';
function ago(ts){var d=Math.floor((Date.now()-ts)/864e5);return d<=0?'Today':d===1?'Yesterday':bn(d)+' days ago'}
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
 $('#hfl',s).onclick=function(){if(hfrom||hto){hfrom=hto='';rHistory();return}dlg('<b>Pick dates</b><label class="note">From</label><input class="ki" type="date" id="df"><label class="note">To</label><input class="ki" type="date" id="dt">',function(o){hfrom=$('#df',o).value;hto=$('#dt',o).value;rHistory()},'View')};
 var box=$('#mrl',s);
 if(!f.length){box.innerHTML='<div class="empty">No results.</div>';return}
 box.innerHTML=f.map(function(h){var sub=h.total?bn(h.correct)+'/'+bn(h.total)+' correct':(h.sub||h.mod);
  return '<div class="cd mra"><div class="mri">'+(MIC[h.mod]||'📝')+'</div><div class="mrt"><b>'+esc(h.title)+'</b><span>'+esc(h.mod)+' · '+esc(sub)+'</span><span>'+fdate(h.ts)+' · '+ago(h.ts)+'</span></div><div class="mrb">'+(h.band?'<b>'+h.band.toFixed(1)+'</b><i>/9.0</i>':'<i>—</i>')+'</div><div class="mrx"><button class="btn f" data-r="'+h.id+'" type="button">'+(h.mod==='Mock'?'Report Details':'Report')+'</button>'+(h.mod==='Mock'?'':'<button class="btn o" data-t="'+h.id+'" type="button">Retake</button>')+'</div></div>'}).join('');
 $$('[data-r]',box).forEach(function(b){b.onclick=function(){var id=b.dataset.r;var hh=all.filter(function(x){return x.id===id})[0];if(hh&&hh.mod==='Mock'){withMock(function(){IMMock.report(hh)});return}sub(function(){rDetail(id)},4)}});
 $$('[data-t]',box).forEach(function(b){b.onclick=function(){var h=all.filter(function(x){return x.id===b.dataset.t})[0];if(!h)return;
  if(h.mod==='Reading'&&h.file)openTest(h.file,h.title);
  else if(h.mod==='Writing'&&h.wid){var p=h.wid.split('_');if(p[0]==='R'){sub(function(){rRecentEdit(+p[1])},2);return}loadJS(p[0]==='1'?'w1':'w2').then(function(D){var nm=D[+p[1]]&&D[+p[1]].n;if(nm)sub(function(){rWritingEdit(nm,p[0])},2)})}
  else if(h.mod==='Speaking')show('practice');else show('learn')}});
}
function rDetail(id,rec,adm){
 var s=$('#s-sub'),h=rec||LS.get('hist',[]).filter(function(x){return x.id===id})[0];
 if(h&&h.mod==='Mock'){withMock(function(){IMMock.report(h,adm)});return}
 if(!h){s.innerHTML='<div class="in">'+head('Record','')+'<div class="empty">Record not found.</div></div>';wireBack(s);return}
 var body='<div class="cd"><div class="band"><div class="bx t"><small>Band</small><b>'+(h.band?h.band.toFixed(1):'—')+'</b></div>'+(h.total?'<div class="bx"><small>Correct / Wrong</small><b style="font-size:28px"><span style="color:#16A34A">'+bn(h.correct)+'</span> / <span style="color:#DC2626">'+bn(h.wrong)+'</span></b><span>Total '+bn(h.total)+' questions</span></div>':'<div class="bx"><small>Module</small><b style="font-size:24px">'+esc(h.mod)+'</b></div>')+'</div></div><div class="cd" style="font-size:13.5px;color:var(--mu)">'+esc(h.title)+'<br>Date: '+fdate(h.ts)+' · Time: '+ftime(h.ts)+'</div>';
 if(!adm&&h.mod==='Reading'&&h.file)body+='<button class="btn f" id="again" type="button">Retake this test</button>';
 if(h.items){var ks=Object.keys(h.items).sort(function(a,b){return a-b}),ct=ks.filter(function(k){return h.items[k].ok}).length;body+='<div class="sec">Question-wise results</div><div class="chips"><div class="chip on" data-q="all">All ('+bn(ks.length)+')</div><div class="chip" data-q="bad">Wrong ('+bn(ks.length-ct)+')</div><div class="chip" data-q="ok">Correct ('+bn(ct)+')</div></div><div class="cd rl" id="qlist">'+ks.map(function(k){var it=h.items[k];return '<div class="rr" data-ok="'+(it.ok?1:0)+'" style="align-items:flex-start"><div class="ic" style="width:36px;height:36px;border-radius:10px;background:'+(it.ok?'rgba(22,163,74,.15)':'rgba(220,38,38,.12)')+';color:'+(it.ok?'#16A34A':'#DC2626')+';font-weight:800;font-size:15px">'+(it.ok?'✓':'✗')+'</div><div class="ct"><b>Q'+k+'</b><span style="display:block;margin-top:2px">Your answer: <b style="color:'+(it.ok?'#16A34A':'#DC2626')+'">'+esc(it.yours||'(not answered)')+'</b></span>'+(it.ok?'':'<span style="display:block">Correct answer: <b style="color:#16A34A">'+esc(it.show)+'</b></span>')+'</div></div>'}).join('')+'</div>'}else if(h.mod==='Reading')body+='<div class="note">This older record has no question-wise details. They will show for new tests.</div>';
 if(h.qa){body+='<div class="sec">Question-wise results</div><div class="cd rl">'+h.qa.map(function(it,i){return '<div class="rr" style="align-items:flex-start"><div class="ic" style="width:36px;height:36px;border-radius:10px;background:'+(it.ok?'rgba(22,163,74,.15)':'rgba(220,38,38,.12)')+';color:'+(it.ok?'#16A34A':'#DC2626')+';font-weight:800">'+(it.ok?'✓':'✗')+'</div><div class="ct"><b>'+esc(it.w)+'</b><span style="display:block">Correct: '+esc(it.m)+'</span>'+(it.ok?'':'<span style="display:block">Your answer: <b style="color:#DC2626">'+esc(it.c)+'</b></span>')+'</div></div>'}).join('')+'</div>'}
 if(h.teacher)body+='<div class="cd" style="border-left:4px solid #16A34A"><b style="font-size:14px">✍️ Teacher comment'+(h.teacher.band?' · Band '+Number(h.teacher.band).toFixed(1):'')+'</b><div class="note" style="margin-top:6px;color:var(--tx);font-size:14px;line-height:1.6">'+md(h.teacher.comment||'')+'</div></div>';
 if(h.mod==='Writing'){body+='<div class="cd"><b style="font-size:14px">Question</b><div class="note" style="margin-top:6px;color:var(--tx);font-size:14px">'+esc(h.q||'')+'</div></div><div class="cd"><b style="font-size:14px">Your answer</b><div class="note" style="margin-top:6px;color:var(--tx);font-size:14px;line-height:1.6">'+md(h.essay||'')+'</div></div>'+(h.fb?fbHTML(h.fb,h.essay):'')}
 if(h.mod==='Speaking'){body+='<div class="cd"><b style="font-size:14px">Feedback</b><div class="note" style="margin-top:6px;color:var(--tx);font-size:14px;line-height:1.6">'+md(h.text||'')+'</div></div><div class="cd"><b style="font-size:14px">What you said (transcript)</b><div class="note" style="margin-top:6px;line-height:1.6">'+md((h.transcript||[]).join('\n'))+'</div></div>'}
 if(!adm)body+='<button class="btn o" id="del" type="button" style="color:#DC2626;border-color:#DC2626">Delete record</button>';
 s.innerHTML='<div class="in">'+head('Record details',esc(h.mod))+body+'</div>';wireBack(s);
 var a=$('#again',s);if(a)a.onclick=function(){openTest(h.file,h.title)};
 $$('[data-q]',s).forEach(function(c){c.onclick=function(){$$('[data-q]',s).forEach(function(x){x.classList.remove('on')});c.classList.add('on');$$('#qlist .rr',s).forEach(function(r){r.style.display=(c.dataset.q==='all'||(c.dataset.q==='ok')===(r.dataset.ok==='1'))?'':'none'})}});
 if($('#del',s))$('#del',s).onclick=function(){if(confirm('Delete this record?')){LS.set('hist',LS.get('hist',[]).filter(function(x){return x.id!==id}));back()}};
}

/* ---------- Progress ---------- */
function rProgress(){
 var s=$('#s-progress'),mods=['Listening','Reading','Writing','Speaking'],h=hist();
 $$('.mod .mr',s).forEach(function(r,i){var a=avg(mods[i]),n=h.filter(function(x){return x.mod===mods[i]}).length;$('.sc span',r).textContent=a?a.toFixed(1):'—';var c=$('.ct',r);c.innerHTML='<b>'+mods[i]+'</b><span>'+bn(n)+' tests</span>'});
 var m=LS.get('study',{}),tot=0;Object.keys(m).forEach(function(k){tot+=m[k]});
 var k=$$('.kp .cd',s);$('small',k[0]).textContent='Total study time';$('b',k[0]).textContent=hm(tot);$('small',k[1]).textContent='Tests done';$('b',k[1]).textContent=bn(h.length);
 var pl=$('polyline',s),b=h.filter(function(x){return x.band}).reverse().slice(-10);
 if(pl){if(b.length>1){pl.setAttribute('points',b.map(function(x,i){return (10+i*(302/(b.length-1)))+','+(125-x.band/9*115)}).join(' '));pl.style.display=''}else pl.style.display='none'}
 var bm=mods.map(function(x){return [x,avg(x)]}).filter(function(x){return x[1]}).sort(function(a,b){return b[1]-a[1]});
 var g=$$('.grid2 .tile span',s);g[0].textContent=bm.length?bm[0][0]+' · '+bm[0][1].toFixed(1):'Shows once data builds up';g[1].textContent=bm.length>1?bm[bm.length-1][0]+' · '+bm[bm.length-1][1].toFixed(1):'Shows once data builds up';
 // last 7 days + exam plan
 var box=$('#pxtra');if(!box){box=document.createElement('div');box.id='pxtra';box.style.cssText='display:flex;flex-direction:column;gap:16px';$('.grid2',s).after(box)}
 var days=[],i;for(i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var key=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);days.push([d.toLocaleDateString('en-GB',{weekday:'short'}),Math.round(m[key]||0)])}
 var mx=Math.max.apply(0,days.map(function(x){return x[1]}).concat([30])),best=h.filter(function(x){return x.band}).map(function(x){return x.band}),ex=examInfo(),tg=LS.get('target',7),cu=avg(),plan='';
 plan=(ex&&ex.left>0)?('Until the exam: <b>'+bn(ex.left)+' days</b> left. '+(cu?(cu>=tg?'You are at your target Band, keep it up!':'Current average '+cu.toFixed(1)+', target '+tg.toFixed(1)+' → about '+(((tg-cu)/(ex.left/30))).toFixed(1)+' Band to gain per month.'):'Take a few tests to see your plan.')):'Set an Exam Date in Settings to see your plan here.';
 box.innerHTML='<div class="cd"><b style="font-size:15px">Study time, last 7 days</b><div style="display:flex;align-items:flex-end;gap:8px;height:110px;margin-top:12px">'+days.map(function(x){return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;justify-content:flex-end;height:100%"><div style="font-size:10px;color:var(--mu)">'+(x[1]?bn(x[1]):'')+'</div><div style="width:100%;border-radius:6px;background:var(--pr);height:'+Math.max(3,x[1]/mx*80)+'px"></div><div style="font-size:10.5px;color:var(--mu)">'+x[0]+'</div></div>'}).join('')+'</div></div><div class="kp"><div class="cd"><small>Best Band</small><b>'+(best.length?Math.max.apply(0,best).toFixed(1):'—')+'</b></div><div class="cd"><small>Average Band</small><b>'+(cu?cu.toFixed(1):'—')+'</b></div></div><div class="cd"><b style="font-size:15px">Exam plan</b><div class="note" style="margin-top:6px;font-size:13.5px;line-height:1.6">'+plan+'</div></div>';
 var nn=$$('.note',s);nn[nn.length-1].style.display='none';var sb=$('.sub',s);sb.textContent='From all your records';
}


/* ---------- profile picture ---------- */
function avatar(){return LS.get('avatar','')}
function paintAv(el,name){var a=avatar();if(a){el.textContent='';el.style.backgroundImage='url('+a+')';el.style.backgroundSize='cover';el.style.backgroundPosition='center'}else{el.style.backgroundImage='';el.textContent=(name||'S').charAt(0)}}
function pickAvatar(){
 var inp=document.createElement('input');inp.type='file';inp.accept='image/*';
 inp.onchange=function(){var f=inp.files[0];if(!f)return;var fr=new FileReader();fr.onload=function(){var img=new Image();img.onload=function(){cropDlg(img)};img.onerror=function(){toast('Could not open the image')};img.src=fr.result};fr.readAsDataURL(f)};inp.click();
}
function cropDlg(img){
 var S=260,z=1,ox=0,oy=0,base=Math.max(S/img.width,S/img.height);
 var o=dlg('<b>Set profile photo</b><div class="note">Drag the photo with your finger and zoom with the slider</div><div style="display:flex;justify-content:center"><canvas id="cv" width="'+S+'" height="'+S+'" style="width:'+S+'px;height:'+S+'px;border-radius:50%;background:#ddd;touch-action:none;cursor:grab"></canvas></div><input type="range" id="zm" min="1" max="3" step="0.01" value="1" style="width:100%">',function(o){
  var out=document.createElement('canvas');out.width=out.height=256;draw(out.getContext('2d'),256/S);LS.set('avatar_ts',Date.now());LS.set('avatar',out.toDataURL('image/jpeg',.8));if(window.IMSync&&IMSync.flush)IMSync.flush();(window.__afterAv||rSettings)();toast('Profile photo saved')},'Save');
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
function rAdmin(){var s=$('#s-sub');if(window.IMAdmin)IMAdmin.open({s:s,head:head,wireBack:wireBack,esc:esc,fdate:fdate,ftime:ftime,bn:bn,toast:toast,dlg:dlg,detail:rDetail,sub:sub,back:back});else s.innerHTML='<div class="in">'+head('Admin','')+'<div class="cd note">Failed to load</div></div>'}
function rAdminUser(u){
 show('sub',true,function(){var s=$('#s-sub');s.innerHTML='<div class="in">'+head(esc(u.name||u.email),esc(u.email||''))+'<div id="ad">'+SKH+'</div></div>';wireBack(s);
  IMSync.userHist(u.uid).then(function(a){
   $('#ad',s).outerHTML=a.length?a.map(function(h,i){return '<div class="cd" data-i="'+i+'" style="cursor:pointer"><b>'+esc(h.title||h.mod)+'</b><div class="note" style="font-size:13px;margin-top:4px">'+fdate(h.ts)+' · '+ftime(h.ts)+(h.band?' · Band '+Number(h.band).toFixed(1):'')+(h.total!=null?' · Correct '+bn(h.correct)+'/'+bn(h.total):'')+' · <span style="color:var(--pr,#2563EB);font-weight:700">View report ›</span></div></div>'}).join(''):'<div class="cd note">No records</div>';$$('[data-i]',s).forEach(function(c){c.onclick=function(){var h=a[+c.dataset.i];sub(function(){rDetail(h.id,h,true)},5)}})}).catch(function(e){$('#ad',s).textContent='Failed to load: '+((e&&e.code)||e)})},1)}
function rSettings0(){
 var s=$('#s-settings'),rows=$$('.st',s).filter(function(r){return !r.closest('#sx')});
 function setv(r,v){var sp=$('span',r);if(sp)sp.textContent=v}
 rows.forEach(function(r){var n=$('b',r).textContent.trim();
  if(n==='Exam Type'){r.style.display='none'}
  if(n==='Name'){setv(r,LS.get('name','Your name'));r.onclick=function(){dlg('<b>Your name</b><input class="ki" id="v" value="'+esc(LS.get('name',''))+'">',function(o){LS.set('name',$('#v',o).value.trim());rSettings()})}}
  if(n==='Target Band'){setv(r,LS.get('target',7).toFixed(1));r.onclick=function(){dlg('<b>Target Band</b><select class="ki" id="v">'+[5,5.5,6,6.5,7,7.5,8,8.5,9].map(function(x){return '<option'+(x===LS.get('target',7)?' selected':'')+'>'+x.toFixed(1)+'</option>'}).join('')+'</select>',function(o){LS.set('target',parseFloat($('#v',o).value));rSettings()})}}
  if(n==='Daily Goal'){setv(r,hm(LS.get('goal',90)));r.onclick=function(){var g=LS.get('goal',90);dlg('<b>Daily study goal</b><div style="display:flex;gap:10px;align-items:center"><input class="ki" id="gh" type="number" min="0" max="16" value="'+Math.floor(g/60)+'"><span>hours</span><input class="ki" id="gm" type="number" min="0" max="59" value="'+(g%60)+'"><span>minutes</span></div>',function(o){var v=(+$('#gh',o).value||0)*60+(+$('#gm',o).value||0);if(v<5){toast('Enter at least 5 minutes');return false}LS.set('goal',v);rSettings()})}}
  if(n==='Theme'){setv(r,{light:'Light',dark:'Dark',auto:'Auto'}[LS.get('theme','auto')]);r.onclick=function(){var o=['light','dark','auto'],t=o[(o.indexOf(LS.get('theme','auto'))+1)%3];LS.set('theme',t);theme();rSettings()}}
  if((n==='Gemini API Key'||n==='AI Setup')&&IMAI.on()){r.style.display='none'}
  if((n==='Gemini API Key'||n==='AI Setup')&&!IMAI.on()){$('b',r).textContent='AI Setup';setv(r,getKey()?'✓ On'+(LS.get('aiName','')?' · '+LS.get('aiName',''):''):'Set up');r.onclick=function(){if(!getKey()){aiWizard(rSettings);return}dlg('<b>Gemini API Key</b><input class="ki" id="v" value="'+esc(getKey())+'" placeholder="AIza…"><div class="note">Get it from aistudio.google.com. Stored only on this device.</div>',function(o){setKey($('#v',o).value.trim());rSettings()})}}
  if(n==='Backup'){r.onclick=function(){var d={};Object.keys(localStorage).forEach(function(k){if(k.indexOf('im_')===0||k==='ielts_gkey')d[k]=localStorage[k]});var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='ielts-master-backup.json';a.click()}}
  if(n==='Restore'){r.onclick=function(){var i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=function(){var fr=new FileReader();fr.onload=function(){try{var d=JSON.parse(fr.result);Object.keys(d).forEach(function(k){if(k.indexOf('im_')===0||k==='ielts_gkey')localStorage[k]=d[k]});toast('Restored');theme();rSettings()}catch(e){toast('Invalid file')}};fr.readAsText(i.files[0])};i.click()}}
  if(n==='Privacy'){r.onclick=function(){toast('Your test results are saved to the cloud under your ID and the admin can view them. During AI feedback your writing/answers are sent to Gemini.')}}
  if(n==='Language'||n==='Audio'||n==='About'){r.onclick=function(){toast('Soon')}}
  if(/AI feedback on/.test(n)){var tg=$('.tg',r);tg.classList.toggle('off',!LS.get('ai',true));r.onclick=function(){LS.set('ai',!LS.get('ai',true));rSettings()}}
 });
 var pr=$('#avrow');if(!pr){var nr=rows.filter(function(r){return $('b',r).textContent.trim()==='Name'})[0];pr=document.createElement('div');pr.id='avrow';pr.className='st';pr.innerHTML='<div class="av" style="width:44px;height:44px;font-size:17px"></div><b>Profile photo</b><span></span>';nr.before(pr)}
 paintAv($('.av',pr),LS.get('name','')||'S');$('span',pr).textContent=avatar()?'Change':'Upload';pr.onclick=function(){if(avatar()){dlg('<b>Profile photo</b>',function(){pickAvatar()},'New photo');var o=$$('#app > div').pop();var b=document.createElement('button');b.className='btn o';b.type='button';b.textContent='Remove photo';b.style.cssText='color:#DC2626;border-color:#DC2626';b.onclick=function(){LS.set('avatar_ts',Date.now());LS.set('avatar','');o.remove();rSettings()};$('.cd',o).insertBefore(b,$('.cd>div:last-child',o))}else pickAvatar()};
 var ac=$('#acrow');if(!ac){ac=document.createElement('div');ac.id='acrow';ac.className='st';ac.innerHTML='<b>Account</b><span></span>';pr.parentNode.insertBefore(ac,pr)}
 $('span',ac).textContent=(window.IMAuth&&IMAuth.email())||'Logged in';ac.onclick=function(){dlg('<b>Log out?</b><div class="note" style="margin:8px 0">'+esc((window.IMAuth&&IMAuth.email())||'')+'</div>',function(){if(window.IMAuth)IMAuth.logout()},'Log out')};
 var ar=$('#adrow');if(window.IMSync&&IMSync.viewer()){if(!ar){ar=document.createElement('div');ar.id='adrow';ar.className='st';ar.innerHTML='<b>Admin Panel</b><span>Manage users and content</span>';ac.parentNode.insertBefore(ar,ac.nextSibling)}ar.onclick=function(){sub(rAdmin,5)}}
 // Exam date row (after Target Band)
 var er=$('#exrow');if(!er){var tr=rows.filter(function(r){return $('b',r).textContent.trim()==='Target Band'})[0];er=document.createElement('div');er.id='exrow';er.className='st';er.innerHTML='<b>Exam Date</b><span></span>';tr.after(er)}
 var e=examInfo();$('span',er).textContent=e?fdate(e.date)+' · '+(e.left>0?bn(e.left)+' days left':'Passed'):'Set';
 er.onclick=function(){dlg('<b>Exam date</b><input class="ki" type="date" id="v" value="'+esc(LS.get('exam',''))+'">',function(o){LS.set('exam',$('#v',o).value);rSettings()})};
 var pc=$('#explan');if(!pc){pc=document.createElement('div');pc.id='explan';pc.className='cd';er.parentNode.after(pc)}
 var cu=avg(),tg=LS.get('target',7);
 pc.innerHTML=e&&e.left>0?'<b style="font-size:15px">Exam plan</b><div class="note" style="margin-top:6px;font-size:13.5px;line-height:1.65">From today <b>'+bn(e.left)+' days</b> left (about '+bn(Math.ceil(e.left/7))+' weeks).<br>Target Band: <b>'+tg.toFixed(1)+'</b> · Current average: <b>'+(cu?cu.toFixed(1):'—')+'</b><br>'+(cu&&cu<tg?'About <b>'+((tg-cu)/Math.max(1,e.left/7)).toFixed(2)+'</b> Band to gain per week. Daily study of '+hm(LS.get('goal',90))+' is recommended.':' Daily '+hm(LS.get('goal',90))+' of study — keep going.')+'</div>':'<div class="note">Set an Exam Date to see your plan here.</div>';
}

function rSettings(){
 rSettings0();
 var s=$('#s-settings'),inn=$('.in',s);
 var old=$('#sx');var pc0=$('#explan');if(old)old.remove();
 Array.prototype.forEach.call(inn.children,function(c){if(c.id!=='explan')c.style.display='none'});
 var rows=$$('.st',inn);
 function R(n){return rows.filter(function(r){return $('b',r)&&$('b',r).textContent.trim()===n})[0]}
 function V(r){var sp=r&&$('span',r),t=sp?sp.textContent:'';return t==='›'?'':t}
 var x=document.createElement('div');x.id='sx';
 var email=(window.IMAuth&&IMAuth.email())||'',nm=LS.get('name','')||'';
 var prime=window.IMExtras&&IMExtras.isPrime&&IMExtras.isPrime();
 var h='<h1 class="h1">Settings</h1>';
 h+='<div class="sxp"><div class="av sxav" id="sxav"></div><div class="sxn"><b>'+esc(nm||'Your name')+'</b><span>'+esc(email||'Not signed in')+'</span></div><button type="button" class="sxe" data-r="Name">Edit</button></div>';
 if(window.IMSync&&IMSync.viewer()&&$('#adrow'))h+='<div class="sxa" data-r="#adrow"><div class="sxai">🛡️</div><div class="sxat"><b>Admin Panel</b><span>Users · tests · messages · Prime · AI</span></div><i>›</i></div>';
 h+='<div class="sxg" data-r="#refer" style="background:linear-gradient(135deg,#7C3AED,#2563EB)"><div class="sxai">🎁</div><div class="sxat"><b>Refer &amp; Earn</b><span>Invite friends · earn coins · unlock mock tests</span></div><i>›</i></div>';
 h+='<div class="sxg" data-r="#prime"><div class="sxai">⭐</div><div class="sxat"><b>'+(prime?'Prime is active':'Go Prime')+'</b><span>'+(prime?'Thank you for supporting IELTS Master':'Unlock all tests and unlimited AI feedback')+'</span></div><i>›</i></div>';
 function grp(t,items){var b='';items.forEach(function(it){var r=typeof it[2]==='string'&&it[2].charAt(0)==='#'?$(it[2],inn):R(it[2]);if(!r||r.style.display==='none')return;
   var tg=$('.tg',r);b+='<div class="sxr" data-r="'+it[2]+'"><div class="sxi" style="background:'+it[3]+'">'+it[0]+'</div><div class="sxt">'+it[1]+'</div>'+(tg?'<div class="sxs'+(tg.classList.contains('off')?'':' on')+'"></div>':'<span class="sxv">'+esc(V(r))+'</span><i>›</i>')+'</div>'});
  return b?'<div class="sxw"><div class="sxl">'+t+'</div><div class="sxc">'+b+'</div></div>':''}
 h+=grp('Study',[['🎯','Target Band','Target Band','#E3EDFF'],['📅','Exam Date','#exrow','#FDF0D5'],['⏱️','Daily Goal','Daily Goal','#DDF5F1']]);
 h+='<div id="sxplan"></div>';
 h+=grp('App',[['🌓','Theme','Theme','#EDE9FE'],['🌐','Language','Language','#E3EDFF'],['🔊','Audio','Audio','#FCE4F0']]);
 h+=grp('AI',[['🤖','AI Setup','AI Setup','#E3EDFF'],['✨','AI feedback','AI feedback on','#FDF0D5']]);
 h+=grp('Data & privacy',[['💾','Backup','Backup','#DDF5F1'],['♻️','Restore','Restore','#FDF0D5'],['🔒','Privacy','Privacy','#EDE9FE'],['ℹ️','About','About','#F1F5F9']]);
 h+='<button type="button" class="sxo" data-r="#acrow">Log out</button>';
 x.innerHTML=h;inn.appendChild(x);
 var pe=$('#explan');if(pe){$('#sxplan',x).appendChild(pe);pe.style.display=''}
 paintAv($('#sxav',x),nm||'S');
 $$('[data-r]',x).forEach(function(e){e.onclick=function(){var k=e.dataset.r;if(k==='#prime'){if(window.IMExtras)IMExtras.prime();return}if(k==='#refer'){if(window.IMExtras)IMExtras.refer();return}var r=k.charAt(0)==='#'?$(k,inn):R(k);if(r&&r.onclick)r.onclick()}});
 var ap=$('#sxav',x);ap.onclick=function(ev){ev.stopPropagation()};var eb=$('.sxe',x);eb.onclick=function(ev){ev.stopPropagation();sub(editProfile,3)};
}
function editProfile(){
 var s=$('#s-sub'),P=LS.get('profile',{}),em=(window.IMAuth&&IMAuth.email())||'';
 var nm=(LS.get('name','')||'').split(' ');var fn=P.first!=null?P.first:nm[0]||'',ln=P.last!=null?P.last:nm.slice(1).join(' ');
 function f(id,lab,val,type,ph){return '<label class="pfl">'+lab+'<input class="ki" id="pf_'+id+'" type="'+(type||'text')+'" value="'+esc(val||'')+'" placeholder="'+(ph||'')+'"></label>'}
 function sel(id,lab,val,opts){return '<label class="pfl">'+lab+'<select class="ki" id="pf_'+id+'"><option value="">Select</option>'+opts.map(function(o){return '<option'+(o===val?' selected':'')+'>'+o+'</option>'}).join('')+'</select></label>'}
 s.innerHTML='<div class="in">'+head('Edit Profile','')+
 '<div class="pfa"><div style="position:relative;width:96px;height:96px"><div class="av" id="pfav" style="width:96px;height:96px;font-size:36px"></div><button type="button" id="pfcam" aria-label="Choose photo" style="position:absolute;right:-4px;bottom:-4px;width:34px;height:34px;border-radius:50%;border:2px solid #fff;background:#2563EB;color:#fff;font-size:16px;line-height:1;cursor:pointer;padding:0">📷</button></div><div class="pfb"><button type="button" class="btn" id="pfch">Change photo</button><button type="button" class="btn o" id="pfrm">Remove</button></div></div>'+
 '<div class="cd pfc">'+f('first','First name',fn,'text','First name')+f('last','Last name',ln,'text','Last name')+
 '<label class="pfl">Email<input class="ki" value="'+esc(em)+'" disabled></label>'+
 f('phone','Phone number',P.phone,'tel','+880 1XXXXXXXXX')+f('dob','Date of birth',P.dob,'date')+
 sel('gender','Gender',P.gender,['Male','Female','Other','Prefer not to say'])+
 f('country','Country',P.country,'text','Bangladesh')+f('city','City',P.city,'text','City')+
 f('inst','School / University / Workplace',P.inst,'text','')+
 sel('purpose','Why are you taking IELTS?',P.purpose,['Study abroad','Work','Migration','Other'])+
 sel('type','Test type',P.type,['Academic','General Training'])+
 f('bio','About me (optional)',P.bio,'text','')+'</div>'+
 '<button type="button" class="btn" id="pfsave" style="width:100%">Save changes</button></div>';
 wireBack(s);
 function av(){paintAv($('#pfav',s),(fn||LS.get('name','')||'S'))}av();
 window.__afterAv=function(){window.__afterAv=null;av()};
 $('#pfch',s).onclick=function(){window.__afterAv=function(){window.__afterAv=null;av()};pickAvatar()};
 $('#pfcam',s).onclick=function(){$('#pfch',s).onclick()};
 $('#pfrm',s).onclick=function(){LS.set('avatar_ts',Date.now());LS.set('avatar','');if(window.IMSync&&IMSync.flush)IMSync.flush();av();toast('Photo removed')};
 $('#pfsave',s).onclick=function(){
  function v(i){return $('#pf_'+i,s).value.trim()}
  var o={first:v('first'),last:v('last'),phone:v('phone'),dob:v('dob'),gender:v('gender'),country:v('country'),city:v('city'),inst:v('inst'),purpose:v('purpose'),type:v('type'),bio:v('bio'),ts:Date.now()};
  if(!o.first){toast('Please enter your first name');return}
  o.name=(o.first+' '+o.last).trim();
  LS.set('profile',o);LS.set('name',o.name);if(window.IMSync&&IMSync.flush)IMSync.flush();
  toast('Profile saved');var pb=$('#pfbn');if(pb)pb.remove();back();
 };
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
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(r){try{r.update()}catch(e){}}).catch(function(){});
if('serviceWorker' in navigator&&navigator.serviceWorker.controller){var _rl=0;navigator.serviceWorker.addEventListener('controllerchange',function(){if(_rl)return;_rl=1;location.reload()})}
show('home',false);
window.addEventListener('imauth',function(){show('home',false);});window.addEventListener('imsynced',function(){if(cur.id!=='sub'&&!inEdit())show(cur.id,false,cur.fn,cur.tab,true)});window.addEventListener('imcfg',function(){if(cur.fn===rReading||cur.id==='home')show(cur.id,false,cur.fn,cur.tab,true)});
function inEdit(){var a=document.activeElement;return a&&/TEXTAREA|INPUT/.test(a.tagName)}
})();
