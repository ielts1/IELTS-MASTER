/* IELTS Master - login gate (Firebase Authentication). Email+password, username, Google. */
(function(){
'use strict';
var CFG={apiKey:"AIzaSyC8gIuDmFcTJrm7R8bJmR6_ZlndkuO9LR0",authDomain:"ielts-master-858b2.firebaseapp.com",projectId:"ielts-master-858b2",storageBucket:"ielts-master-858b2.firebasestorage.app",messagingSenderId:"113605510164",appId:"1:113605510164:web:bd41e1ebfd221f52385301",measurementId:"G-CVB9WDFTVP"};
var V='10.12.2',BASE='https://www.gstatic.com/firebasejs/'+V+'/';
var native=!!(window.Capacitor&&(Capacitor.isNativePlatform?Capacitor.isNativePlatform():Capacitor.getPlatform&&Capacitor.getPlatform()!=='web'));
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
var auth=null,gate=null;
window.IM_AI_PROXY='https://ielts-ai.sagarpaulsagar07.workers.dev';/* paste the Cloudflare Worker URL here (see worker/README-bn.md) */
window.IMAI={on:function(){return !!window.IM_AI_PROXY},
 fetch:function(path,init){init=init||{};init.headers=init.headers||{};
  if(window.IM_AI_PROXY){var a=window.IMAuth&&IMAuth.token?IMAuth.token():Promise.resolve(null);
   return a.then(function(tk){if(!tk)return new Response(JSON.stringify({error:{message:'লগ ইন করুন (unauthorized)'}}),{status:401});init.headers.authorization='Bearer '+tk;return fetch(window.IM_AI_PROXY.replace(/\/$/,'')+'/v1beta/'+path,init)})}
  var k=g('ielts_gkey')||'';init.headers['x-goog-api-key']=k;return fetch('https://generativelanguage.googleapis.com/v1beta/'+path,init)}};
window.IMAuth={token:function(){var u=auth&&auth.currentUser;return u?u.getIdToken():Promise.resolve(null)},user:function(){return auth&&auth.currentUser||null},email:function(){return g('im_auth_email')||''},logout:function(){var d=function(){s('im_auth_uid',null);s('im_auth_email',null);location.reload()};if(auth)auth.signOut().then(d,d);else d()}};

var css=document.createElement('style');css.textContent='#authgate{position:fixed;inset:0;z-index:999;overflow:auto;background:#F4F6FB;color:#0F172A;font-family:inherit;display:flex;justify-content:center;-webkit-tap-highlight-color:transparent}'+
'@media(prefers-color-scheme:dark){#authgate{background:#0B1220;color:#E5E7EB}#authgate .ac{background:#131C2E!important;border-color:#25324A!important}#authgate input{background:#0B1220!important;color:#E5E7EB!important;border-color:#25324A!important}#authgate .gb{background:#131C2E!important;color:#E5E7EB!important;border-color:#25324A!important}}'+
'#authgate .ac{width:100%;max-width:420px;margin:auto;padding:26px 20px;box-sizing:border-box}#authgate .box{background:#fff;border:1px solid #E5E9F2;border-radius:20px;padding:22px 18px}'+
'#authgate h1{font-size:24px;margin:8px 0 4px;text-align:center}#authgate p.s{font-size:13.5px;opacity:.7;text-align:center;margin:0 0 16px;line-height:1.5}'+
'#authgate input{width:100%;box-sizing:border-box;padding:13px 14px;font-size:16px;border:1.5px solid #D5DBE8;border-radius:12px;margin:6px 0;background:#fff;color:#0F172A;outline:none}#authgate input:focus{border-color:#2563EB}'+
'#authgate .pb{width:100%;padding:14px;border:0;border-radius:12px;background:#2563EB;color:#fff;font-size:16px;font-weight:700;margin-top:10px}#authgate .pb:disabled{opacity:.6}'+
'#authgate .gb{width:100%;padding:13px;border:1.5px solid #D5DBE8;border-radius:12px;background:#fff;color:#0F172A;font-size:15px;font-weight:600;margin-top:10px}'+
'#authgate .er{color:#DC2626;font-size:13.5px;margin:8px 0 0;min-height:18px;line-height:1.5}#authgate .lk{background:none;border:0;color:#2563EB;font-size:14px;font-weight:600;padding:8px;margin-top:6px;width:100%}#authgate .or{text-align:center;font-size:12.5px;opacity:.6;margin:12px 0 0}'+
'#authgate .logo{width:64px;height:64px;border-radius:18px;margin:0 auto;display:block}';
document.head.appendChild(css);

var mode='in';
function msg(e){var c=(e&&e.code)||'';var m={'auth/invalid-email':'ইমেইলটি সঠিক নয়।','auth/user-not-found':'এই ইমেইলে কোনো আইডি নেই। আগে আইডি খুলুন।','auth/wrong-password':'পাসওয়ার্ড ভুল।','auth/invalid-credential':'ইমেইল বা পাসওয়ার্ড ভুল।','auth/invalid-login-credentials':'ইমেইল বা পাসওয়ার্ড ভুল।','auth/email-already-in-use':'এই ইমেইলে আগেই আইডি খোলা আছে। লগ ইন করুন।','auth/weak-password':'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।','auth/network-request-failed':'ইন্টারনেট নেই বা দুর্বল। নেট দেখে আবার চেষ্টা করুন।','auth/too-many-requests':'অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।','auth/popup-closed-by-user':'Google লগইন বন্ধ করা হয়েছে।','auth/cancelled-popup-request':'Google লগইন বন্ধ করা হয়েছে।','auth/unauthorized-domain':'এই ওয়েবসাইটের ঠিকানা Firebase-এ অনুমোদিত নয়।','auth/operation-not-allowed':'এই লগইন পদ্ধতি Firebase-এ চালু করা নেই।','auth/popup-blocked':'ব্রাউজার পপআপ আটকে দিয়েছে। পপআপ অনুমতি দিন।'}[c];return m||('সমস্যা হয়েছে ('+(c||(e&&e.message)||'unknown')+')')}

function render(){
 if(!gate){gate=document.createElement('div');gate.id='authgate';document.body.appendChild(gate)}
 var up=mode==='up',rs=mode==='reset';
 gate.innerHTML='<div class="ac"><img class="logo" src="icons/icon-192.png" alt="" onerror="this.remove()"><h1>IELTS Master</h1><p class="s">'+(rs?'ইমেইল দিন, পাসওয়ার্ড বদলানোর লিংক পাঠানো হবে।':up?'নতুন আইডি খুলুন':'আপনার আইডিতে লগ ইন করুন')+'</p><form class="box" id="af" novalidate>'+
 (up?'<input id="au" placeholder="ইউজার নেম" autocomplete="username" maxlength="30">':'')+
 '<input id="ae" type="email" placeholder="Gmail / ইমেইল" autocomplete="email">'+
 (rs?'':'<input id="ap" type="password" placeholder="পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)" autocomplete="'+(up?'new-password':'current-password')+'">')+
 '<div class="er" id="aer"></div><button class="pb" id="ab" type="submit">'+(rs?'রিসেট লিংক পাঠান':up?'আইডি খুলুন':'লগ ইন')+'</button>'+
 (rs?'':(native?'':'<div class="or">অথবা</div><button type="button" class="gb" id="ag">Google দিয়ে চালিয়ে যান</button>'))+
 (rs?'<button type="button" class="lk" id="al">← লগ ইনে ফিরুন</button>':'<button type="button" class="lk" id="al">'+(up?'আগে থেকে আইডি আছে? লগ ইন':'নতুন? আইডি খুলুন')+'</button>'+(up?'':'<button type="button" class="lk" id="ar" style="font-weight:500">পাসওয়ার্ড ভুলে গেছেন?</button>'))+
 '</form><p class="s" style="font-size:12px;margin-top:12px">আইডি খুললে আপনার টেস্টের ফলাফল ও অগ্রগতি ক্লাউডে সেভ হবে এবং অ্যাডমিন দেখতে পারবেন।</p></div>';
 var er=function(t,ok){var e=gate.querySelector('#aer');e.textContent=t;e.style.color=ok?'#16A34A':'#DC2626'};
 var busy=function(b){gate.querySelector('#ab').disabled=b};
 gate.querySelector('#al').onclick=function(){mode=(mode==='in')?'up':'in';render()};
 var ar=gate.querySelector('#ar');if(ar)ar.onclick=function(){mode='reset';render()};
 var ag=gate.querySelector('#ag');if(ag)ag.onclick=function(){er('');var p=new firebase.auth.GoogleAuthProvider();auth.signInWithPopup(p).catch(function(e){er(msg(e))})};
 gate.querySelector('#af').onsubmit=function(ev){ev.preventDefault();er('');
  var em=gate.querySelector('#ae').value.trim(),pw=(gate.querySelector('#ap')||{}).value||'',un=(gate.querySelector('#au')||{}).value;
  if(!em){er('ইমেইল লিখুন।');return}
  if(rs){busy(true);auth.sendPasswordResetEmail(em).then(function(){er('রিসেট লিংক পাঠানো হয়েছে। ইমেইল (স্প্যামসহ) দেখুন।',1);busy(false)},function(e){er(msg(e));busy(false)});return}
  if(up){un=(un||'').trim();if(un.length<3){er('ইউজার নেম কমপক্ষে ৩ অক্ষরের দিন।');return}}
  if(pw.length<6){er('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।');return}
  busy(true);
  var p=up?auth.createUserWithEmailAndPassword(em,pw).then(function(c){s('im_name',JSON.stringify(un));return c.user.updateProfile({displayName:un})}):auth.signInWithEmailAndPassword(em,pw);
  p.catch(function(e){er(msg(e));busy(false)})};
}

function enter(u){
 s('im_auth_uid',u.uid);s('im_auth_email',u.email||'');
 var last=g('im_auth_last');
 if(last&&last!==u.uid){/* different person on same device: start with clean local data */
  Object.keys(localStorage).forEach(function(k){if(k.indexOf('im_')===0&&k.indexOf('im_auth_')!==0)localStorage.removeItem(k)});}
 s('im_auth_last',u.uid);
 if(u.displayName)s('im_name',JSON.stringify(u.displayName));
 if(gate){gate.remove();gate=null}
 window.dispatchEvent(new Event('imauth'));
}
function loadSDK(){return new Promise(function(res,rej){var a=document.createElement('script');a.src=BASE+'firebase-app-compat.js';a.onload=function(){var b=document.createElement('script');b.src=BASE+'firebase-auth-compat.js';b.onload=function(){var c=document.createElement('script');c.src=BASE+'firebase-firestore-compat.js';c.onload=res;c.onerror=res;document.head.appendChild(c)};b.onerror=rej;document.head.appendChild(b)};a.onerror=rej;document.head.appendChild(a)})}

function start(){
 var known=g('im_auth_uid');
 if(!known)render();
 else{var t=document.createElement('div');t.id='authgate';t.style.cssText='display:flex;align-items:center;justify-content:center';t.innerHTML='<div style="opacity:.6">লোড হচ্ছে…</div>';document.body.appendChild(t);gate=t;gate.dataset.wait=1}
 loadSDK().then(function(){
  firebase.initializeApp(CFG);auth=firebase.auth();
  auth.onAuthStateChanged(function(u){
   if(u){enter(u)}
   else{s('im_auth_uid',null);if(!gate||gate.dataset.wait){if(gate){gate.remove();gate=null}}render()}
  });
 }).catch(function(e){try{console.log('AUTHERR',e&&e.message||e&&e.type||e)}catch(_){}
  if(known){if(gate){gate.remove();gate=null}}/* offline: let a previously logged-in user in */
  else{gate.innerHTML='<div class="ac"><div class="box" style="text-align:center"><p class="s">লগইন সিস্টেম লোড হয়নি। ইন্টারনেট চালু করে আবার চেষ্টা করুন।</p><button class="pb" onclick="location.reload()">আবার চেষ্টা</button></div></div>'}
 });
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
