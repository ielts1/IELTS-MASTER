/* IELTS Master - cloud save (Firestore) + admin data. Needs auth.js (firebase) first. */
(function(){
'use strict';
var ADMIN='ieltsmasterhelprep@gmail.com';
var db=null,uid=null,timers={},synced={},ready=false;
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function jp(s,d){try{return s==null?d:JSON.parse(s)}catch(e){return d}}
function hist(){return jp(g('im_hist'),[])}
var SKIP=/^im_(hist|avatar|auth_|profile)/;
function prefs(){var o={};Object.keys(localStorage).forEach(function(k){if(k.indexOf('im_')===0&&!SKIP.test(k)){var v=g(k);if(v&&v.length<20000)o[k]=v}});return o}
function stats(){var h=hist(),b=h.map(function(x){return x.band}).filter(function(x){return typeof x==='number'});var m={};h.forEach(function(x){m[x.mod]=(m[x.mod]||0)+1});return{tests:h.length,avgBand:b.length?Math.round(b.reduce(function(a,c){return a+c},0)/b.length*10)/10:null,byMod:m,lastTs:h[0]?h[0].ts:null}}
function today(){return new Date().toISOString().slice(0,10)}
function aiN(k){var d=jp(g('im_aiuse'),{});return k==='t'?(d.t||0):(d.d===today()?(d.n||0):0)}
function later(n,f,ms){clearTimeout(timers[n]);timers[n]=setTimeout(f,ms)}
function pushPrefs(){if(!ready)return;var u=firebase.auth().currentUser;if(!u)return;db.collection('users').doc(uid).set({name:jp(g('im_name'),'')||u.displayName||'',email:u.email||'',lastSeen:Date.now(),stats:stats(),prefs:prefs(),aiTotal:aiN('t'),aiToday:{d:today(),n:aiN('d')},photo:jp(g('im_avatar'),'')||'',photoTs:+g('im_avatar_ts')||0,profile:jp(g('im_profile'),{})},{merge:true}).catch(function(){})}
function pushHist(){if(!ready)return;var h=hist(),ids={};
 h.forEach(function(x){ids[x.id]=1;if(!synced[x.id]){synced[x.id]=1;db.collection('users').doc(uid).collection('hist').doc(String(x.id)).set(JSON.parse(JSON.stringify(x))).catch(function(){delete synced[x.id]})}});
 Object.keys(synced).forEach(function(id){if(!ids[id]){delete synced[id];db.collection('users').doc(uid).collection('hist').doc(String(id)).delete().catch(function(){})}});
 later('p',pushPrefs,1500)}
window.IMSync={
 dirty:function(k){if(!ready)return;if(k==='hist')later('h',pushHist,1500);else later('p',pushPrefs,4000)},
 admin:function(){var u=window.IMAuth&&IMAuth.email();return !!u&&u.toLowerCase()===ADMIN},
 viewer:function(){var u=(window.IMAuth&&IMAuth.email()||'').toLowerCase();return u===ADMIN||((window.IMCfg&&IMCfg.admins)||[]).indexOf(u)>=0},
 db:function(){return db},uid:function(){return uid},
 flush:function(){later('p',pushPrefs,300)},
 aiUse:function(){var d=jp(g('im_aiuse'),{});if(d.d!==today()){d.d=today();d.n=0}d.n=(d.n||0)+1;d.t=(d.t||0)+1;try{localStorage.setItem('im_aiuse',JSON.stringify(d))}catch(e){}later('p',pushPrefs,3000)},
 aiToday:function(){return aiN('d')},
 users:function(){return db.collection('users').get().then(function(q){return q.docs.map(function(d){var x=d.data();x.uid=d.id;return x})})},
 userHist:function(id){return db.collection('users').doc(id).collection('hist').get().then(function(q){return q.docs.map(function(d){return d.data()}).sort(function(a,b){return (b.ts||0)-(a.ts||0)})})}
};
function merge(cd,hs){
 /* prefs */
 var cp=(cd&&cd.prefs)||{};
 Object.keys(cp).forEach(function(k){var lv=g(k),cv=cp[k];
  if(lv==null){try{localStorage.setItem(k,cv)}catch(e){}return}
  var a=jp(lv),b=jp(cv);
  if(Array.isArray(a)&&Array.isArray(b)){var u=a.slice();b.forEach(function(x){if(u.indexOf(x)<0)u.push(x)});try{localStorage.setItem(k,JSON.stringify(u))}catch(e){}}
  else if(a&&b&&typeof a==='object'&&typeof b==='object'){Object.keys(b).forEach(function(z){if(typeof b[z]==='number'&&typeof a[z]==='number')a[z]=Math.max(a[z],b[z]);else if(!(z in a))a[z]=b[z]});try{localStorage.setItem(k,JSON.stringify(a))}catch(e){}}
 });
 /* photo + profile: newest wins */
 try{
  if(cd&&cd.photo&&(+cd.photoTs||0)>(+g('im_avatar_ts')||0)){localStorage.setItem('im_avatar',JSON.stringify(cd.photo));localStorage.setItem('im_avatar_ts',String(cd.photoTs||1))}
  var lp=jp(g('im_profile'),{}),cpf=(cd&&cd.profile)||{};
  if(cpf&&(+cpf.ts||0)>(+lp.ts||0)){localStorage.setItem('im_profile',JSON.stringify(cpf));if(cpf.name)localStorage.setItem('im_name',JSON.stringify(cpf.name))}
 }catch(e){}
 /* history */
 var local=hist(),seen={};local.forEach(function(x){seen[x.id]=1});
 hs.forEach(function(x){if(!seen[x.id]){local.push(x);seen[x.id]=1}else if(x.teacher){local.forEach(function(l){if(l.id===x.id)l.teacher=x.teacher})}});
 local.sort(function(a,b){return (b.ts||0)-(a.ts||0)});
 try{localStorage.setItem('im_hist',JSON.stringify(local.slice(0,300)))}catch(e){}
 hs.forEach(function(x){synced[x.id]=1})
}
window.addEventListener('imauth',function(){
 try{db=firebase.firestore();uid=firebase.auth().currentUser.uid}catch(e){return}
 var ud=db.collection('users').doc(uid);
 Promise.all([ud.get(),ud.collection('hist').get()]).then(function(r){
  merge(r[0].exists?r[0].data():null,r[1].docs.map(function(d){return d.data()}));
  var ud0=r[0].exists?r[0].data():{};window.IMUser={banned:!!ud0.banned,prime:ud0.prime||null,createdAt:ud0.createdAt};
  if(!ud0.createdAt)ud.set({createdAt:Date.now()},{merge:true}).catch(function(){});
  ready=true;pushHist();window.dispatchEvent(new Event('imsynced'));loadCfg()
 }).catch(function(e){console.log('SYNCERR',e&&e.code||e)})
});
try{window.IMCfg=Object.assign(JSON.parse(localStorage.getItem('im_cfg_cache')||'{}'),window.IMCfg||{})}catch(e){}
function loadCfg(){
 db.collection('config').doc('app').get().then(function(d){window.IMCfg=Object.assign(window.IMCfg||{},d.exists?d.data():{});return db.collection('config').doc('admins').get()}).then(function(d){window.IMCfg=window.IMCfg||{};window.IMCfg.admins=((d.exists&&d.data().list)||[]).map(function(x){return String(x).toLowerCase()});try{localStorage.setItem('im_cfg_cache',JSON.stringify(window.IMCfg))}catch(e){}window.dispatchEvent(new Event('imcfg'))}).catch(function(){window.dispatchEvent(new Event('imcfg'))});
 ud_inbox();['w1','w2','vocab'].forEach(function(k){db.collection('content').doc(k).get().then(function(d){window.IMContent=window.IMContent||{};if(d.exists)window.IMContent[k]=d.data()}).catch(function(){})})}
function ud_inbox(){db.collection('users').doc(uid).collection('inbox').get().then(function(q){var m=q.docs.map(function(d){var x=d.data();x.id=d.id;return x}).sort(function(a,b){return (b.ts||0)-(a.ts||0)});window.IMInbox=m;window.dispatchEvent(new Event('iminbox'))}).catch(function(){})}
window.IMSync.inbox=ud_inbox;
document.addEventListener('visibilitychange',function(){if(document.hidden&&ready){pushHist();pushPrefs()}});
})();
