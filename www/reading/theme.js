/* IELTS Master - Reading test: question palette bar (answered = green) + compact controls. Visual layer only. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var tv=$('#testView'),qp=$('#questionsPane');if(!tv||!qp)return;
var pal=document.createElement('div');pal.className='im-pal';pal.id='imPal';pal.innerHTML='<div class="im-pal-in"></div><div class="im-pal-act"></div>';document.body.appendChild(pal);
var sub=$('.submit-top');if(sub){sub.textContent='Submit';$('.im-pal-act',pal).appendChild(sub)}
var rb=$('#reviewBtn');if(rb)rb.textContent='📝 Detailed Report';
var items=[];
function answered(el){var ins=$$('input,select,textarea',el);if(!ins.length)return false;return ins.some(function(i){if(i.type==='radio'||i.type==='checkbox')return i.checked;return (i.value||'').trim()!==''&&i.type!=='button'})}
var build=function(){
 var seen={};items=[];
 $$('#questionsPane [data-q]').forEach(function(el){var n=el.getAttribute('data-q');if(seen[n])return;seen[n]=1;items.push({n:n,el:el})});
 $('.im-pal-in',pal).innerHTML=items.map(function(it,i){return '<button type="button" data-i="'+i+'">'+it.n+'</button>'}).join('');
 upd();watch()};
function upd(){
 var done=0;items.forEach(function(it,i){var a=answered(it.el);if(a)done++;var b=$('[data-i="'+i+'"]',pal);if(b)b.classList.toggle('ok',a)});
 document.body.style.setProperty('--prog',items.length?done/items.length*100:0);
 var vis=!tv.classList.contains('hidden')&&tv.offsetParent!==null&&!!items.length;pal.style.display=vis?'':'none';document.body.classList.toggle('im-test',vis)}
pal.onclick=function(e){var b=e.target.closest('.im-pal-in button');if(!b)return;var it=items[+b.getAttribute('data-i')];if(it)it.el.scrollIntoView({behavior:'smooth',block:'start'})};
['input','change','click'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(upd,30)},true)});
var io=null;function watch(){if(io)io.disconnect();if(!('IntersectionObserver' in window))return;io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=items.findIndex(function(x){return x.el===e.target});var bs=$$('.im-pal-in button',pal);bs.forEach(function(b,k){b.classList.toggle('cur',k===i)});var cb=bs[i];if(cb)try{cb.scrollIntoView({inline:'center',block:'nearest'})}catch(_){}}})},{root:qp,rootMargin:'0px 0px -60% 0px'});items.forEach(function(it){io.observe(it.el)})}
var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(build,120)}).observe(qp,{childList:true,subtree:true});
setInterval(upd,1500);build();
})();
