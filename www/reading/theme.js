/* IELTS Master - Reading test layout (Passage/Questions tabs + question palette). Visual layer only. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var split=$('#readingSplit'),tv=$('#testView');if(!split||!tv)return;
var tabs=document.createElement('div');tabs.className='im-tabs';tabs.id='imTabs';
tabs.innerHTML='<button type="button" data-t="p" class="on"><i>📖</i>Passage</button><button type="button" data-t="q"><i>✏️</i>Questions <b id="imCnt"></b></button>';
split.parentNode.insertBefore(tabs,split);
var pal=document.createElement('div');pal.className='im-pal';pal.id='imPal';pal.innerHTML='<div class="im-pal-in"></div>';document.body.appendChild(pal);
var items=[];
function setTab(t){document.body.classList.toggle('im-q',t==='q');$$('button',tabs).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-t')===t)});window.scrollTo(0,0)}
tabs.onclick=function(e){var b=e.target.closest('button');if(b)setTab(b.getAttribute('data-t'))};
function answered(el,n){
 var ins=$$('input,select,textarea',el);if(!ins.length)return false;
 return ins.some(function(i){if(i.type==='radio'||i.type==='checkbox')return i.checked;return (i.value||'').trim()!==''&&i.type!=='button'})}
var build=function(){
 var seen={};items=[];
 $$('#questionsPane [data-q]').forEach(function(el){var n=el.getAttribute('data-q');if(seen[n])return;seen[n]=1;items.push({n:n,el:el})});
 var box=$('.im-pal-in',pal);box.innerHTML=items.map(function(it,i){return '<button type="button" data-i="'+i+'">'+it.n+'</button>'}).join('');
 upd()}
function upd(){
 var done=0;items.forEach(function(it,i){var a=answered(it.el,it.n);if(a)done++;var b=$('[data-i="'+i+'"]',pal);if(b)b.classList.toggle('ok',a)});
 var c=$('#imCnt');if(c)c.textContent=items.length?done+'/'+items.length:'';
 document.body.style.setProperty('--prog',items.length?done/items.length*100:0);
 var vis=!tv.classList.contains('hidden')&&tv.offsetParent!==null&&!!items.length;pal.style.display=vis?'':'none';tabs.style.display=vis?'':'none'}
pal.onclick=function(e){var b=e.target.closest('button');if(!b)return;var it=items[+b.getAttribute('data-i')];if(!it)return;
 if(window.innerWidth<980)setTab('q');setTimeout(function(){it.el.scrollIntoView({behavior:'smooth',block:'center'})},60)};
['input','change','click'].forEach(function(ev){document.addEventListener(ev,function(){setTimeout(upd,30)},true)});
var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){build()},120)}).observe($('#questionsPane'),{childList:true,subtree:true});
var io=null;function watch(){if(io)io.disconnect();if(!('IntersectionObserver' in window))return;io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=items.findIndex(function(x){return x.el===e.target});$$('.im-pal-in button',pal).forEach(function(b,k){b.classList.toggle('cur',k===i)});var cb=$('.im-pal-in button.cur',pal);if(cb&&cb.scrollIntoView)try{cb.scrollIntoView({inline:'center',block:'nearest'})}catch(_){}}})},{rootMargin:'-28% 0px -42% 0px'});items.forEach(function(it){io.observe(it.el)})}
var _b=build;build=function(){_b();watch()};
setInterval(upd,1500);build();
})();
