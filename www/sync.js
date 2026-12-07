/* IELTS Master - cloud save (Firestore) + admin data. Needs auth.js (firebase) first. */
(function(){
'use strict';
var ADMIN='ieltsmasterhelprep@gmail.com';
var db=null,uid=null,timers={},synced={},ready=false;
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function jp(s,d){try{return s==null?d:JSON.parse(s)}catch(e){return d}}
function hist(){return jp(g('im_hist'),[])}
var SKIP=/^im_(hist|avatar|auth_)/;
function prefs(){var o={};Object.keys(localStorage).forEach(function(k){if(k.indexOf('im_')===0&&!SKIP.test(k)){var v=g(k);if(v&&v.length<20000)o[k]=v}});return o}
function stats(){var h=hist(),b=h.map(function(x){return x.band}).filter(function(x){return typeof x==='number'});var m={};h.forEach(function(x){m[x.mod]=(m[x.mod]||0)+1});return{tests:h.length,avgBand:b.length?Math.round(b.reduce(function(a,c){return a+c},0)/b.length*10)/10:null,byMod:m,lastTs:h[0]?h[0].ts:null}}
function later(n,f,ms){clearTimeout(timers[n]);timers[n]=setTimeout(f,ms)}
function pushPrefs(){if(!ready)return;var u=firebase.auth().currentUser;if(!u)return;db.collection('users').doc(uid).set({name:jp(g('im_name'),'')||u.displayName||'',email:u.email||'',lastSeen:Date.now(),stats:stats(),prefs:prefs()},{merge:true}).catch(function(){})}
function pushHist(){if(!ready)return;var h=hist(),ids={};
 h.forEach(function(x){ids[x.id]=1;if(!synced[x.id]){synced[x.id]=1;db.collection('users').doc(uid).collection('hist').doc(String(x.id)).set(JSON.parse(JSON.stringify(x))).catch(function(){delete synced[x.id]})}});
 Object.keys(synced).forEach(function(id){if(!ids[id]){delete synced[id];db.collection('users').doc(uid).collection('hist').doc(String(id)).delete().catch(function(){})}});
 later('p',pushPrefs,1500)}
window.IMSync={
 dirty:function(k){if(!ready)return;if(k==='hist')later('h',pushHist,1500);else later('p',pushPrefs,4000)},
 admin:function(){var u=window.IMAuth&&IMAuth.email();return !!u&&u.toLowerCase()===ADMIN},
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
 /* history */
 var local=hist(),seen={};local.forEach(function(x){seen[x.id]=1});
 hs.forEach(function(x){if(!seen[x.id]){local.push(x);seen[x.id]=1}});
 local.sort(function(a,b){return (b.ts||0)-(a.ts||0)});
 try{localStorage.setItem('im_hist',JSON.stringify(local.slice(0,300)))}catch(e){}
 hs.forEach(function(x){synced[x.id]=1})
}
window.addEventListener('imauth',function(){
 try{db=firebase.firestore();uid=firebase.auth().currentUser.uid}catch(e){return}
 var ud=db.collection('users').doc(uid);
 Promise.all([ud.get(),ud.collection('hist').get()]).then(function(r){
  merge(r[0].exists?r[0].data():null,r[1].docs.map(function(d){return d.data()}));
  ready=true;pushHist();window.dispatchEvent(new Event('imsynced'))
 }).catch(function(e){console.log('SYNCERR',e&&e.code||e)})
});
document.addEventListener('visibilitychange',function(){if(document.hidden&&ready){pushHist();pushPrefs()}});
})();
