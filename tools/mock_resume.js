/* mock resume: progress reporting + restore */
setInterval(function(){try{if(window.__subm)return;var au=document.getElementById('audio');updateAnswered();parent.postMessage({imaster:'mockprog',mod:'listening',ans:JSON.parse(JSON.stringify(userAns)),left:timeLeft,at:au&&au.currentTime||0},'*')}catch(e){}},3000);
window.addEventListener('message',function(e){var d=e.data;if(!d||d.imaster!=='mockrestore'||window.__restored)return;window.__restored=1;
 try{var ans=d.ans||{};var esc=function(x){return String(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')};
 var clickBy=function(k,v){var re=new RegExp("\\(\\s*(?:this\\s*,\\s*)?['\"]?"+esc(k)+"['\"]?\\s*,\\s*['\"]"+esc(v)+"['\"]");var hit=false;document.querySelectorAll('[onclick]').forEach(function(el){if(!hit&&re.test(el.getAttribute('onclick'))){el.click();hit=true}});return hit};
 Object.keys(ans).forEach(function(k){var v=ans[k];
  var b=document.querySelector('.blank[data-q="'+k+'"]');
  if(b){b.value=v;b.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(Array.isArray(v)){v.forEach(function(x){clickBy(k,x)});return}
  var lb=document.querySelector('.letter-opts[data-q="'+k+'"] .letter-btn[data-val="'+v+'"]');
  if(lb){lb.click();return}
  if(clickBy(k,v))return;
  var chip=document.querySelector('.opt-chip[data-val="'+v+'"]');var zone=document.querySelector('.drop-zone[data-q="'+k+'"]');
  if(chip&&zone){chip.click();zone.click()}});
 updateAnswered();
 if(typeof d.left==='number')timeLeft=d.left;
 var au=document.getElementById('audio');var at=d.at||0;
 if(au&&at>0){var setAt=function(){try{au.currentTime=at}catch(x){}};if(au.readyState>=1)setAt();else au.addEventListener('loadedmetadata',setAt,{once:true})}
 }catch(x){}});
