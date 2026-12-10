/* IELTS Master - login gate (Firebase Authentication). Email+password, username, Google. */
(function(){
'use strict';
var CFG={apiKey:"AIzaSyC8gIuDmFcTJrm7R8bJmR6_ZlndkuO9LR0",authDomain:"ielts-master-858b2.firebaseapp.com",projectId:"ielts-master-858b2",storageBucket:"ielts-master-858b2.firebasestorage.app",messagingSenderId:"113605510164",appId:"1:113605510164:web:bd41e1ebfd221f52385301",measurementId:"G-CVB9WDFTVP"};
var V='10.12.2',BASE='https://www.gstatic.com/firebasejs/'+V+'/';
var native=!!(window.Capacitor&&(Capacitor.isNativePlatform?Capacitor.isNativePlatform():Capacitor.getPlatform&&Capacitor.getPlatform()!=='web'));
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
var auth=null,gate=null;
var BRIDGE='https://ieltsmaster.github.io/google-bridge.html';
window.IM_AI_PROXY='https://ielts-ai.sagarpaulsagar07.workers.dev';/* paste the Cloudflare Worker URL here (see worker/README-bn.md) */
window.IMAI={on:function(){return !!window.IM_AI_PROXY},
 fetch:function(path,init){init=init||{};init.headers=init.headers||{};
  var C=window.IMCfg||{};if(C.aiOn===false)return Promise.resolve(new Response(JSON.stringify({error:{message:'AI is switched off right now. Try again later.'}}),{status:503}));
  if(!/tts/.test(path)&&C.aiLimit>0&&!window.__mockRun&&!(window.IMSync&&IMSync.viewer&&IMSync.viewer())&&window.IMSync&&IMSync.aiToday&&IMSync.aiToday()>=C.aiLimit&&!(window.IMUser&&IMUser.prime&&IMUser.prime.until>Date.now()))return Promise.resolve(new Response(JSON.stringify({error:{message:'The daily AI usage limit ('+C.aiLimit+' uses) is over. Try again tomorrow or get Prime.'}}),{status:429}));
  if(/generateContent/.test(path)&&!/tts/.test(path)&&window.IMSync&&IMSync.aiUse)IMSync.aiUse();
  var C=window.IMCfg||{};if(C.aiOn===false)return Promise.resolve(new Response(JSON.stringify({error:{message:'AI is switched off right now. Try again later.'}}),{status:503}));
  if(C.aiLimit>0&&!window.__mockRun&&window.IMSync&&IMSync.aiToday&&IMSync.aiToday()>=C.aiLimit&&!(window.IMUser&&IMUser.prime&&IMUser.prime.until>Date.now()))return Promise.resolve(new Response(JSON.stringify({error:{message:'The daily AI usage limit ('+C.aiLimit+' uses) is over. Try again tomorrow or get Prime.'}}),{status:429}));
  if(/generateContent/.test(path)&&window.IMSync&&IMSync.aiUse)IMSync.aiUse();
  if(window.IM_AI_PROXY){var a=window.IMAuth&&IMAuth.token?IMAuth.token():Promise.resolve(null);
   return a.then(function(tk){if(!tk)return new Response(JSON.stringify({error:{message:'Please log in (unauthorized)'}}),{status:401});init.headers.authorization='Bearer '+tk;return fetch(window.IM_AI_PROXY.replace(/\/$/,'')+'/v1beta/'+path,init)})}
  var k=g('ielts_gkey')||'';init.headers['x-goog-api-key']=k;return fetch('https://generativelanguage.googleapis.com/v1beta/'+path,init)}};
window.IMAuth={login:function(){mode='in';render()},token:function(){var u=auth&&auth.currentUser;return u?u.getIdToken():Promise.resolve(null)},user:function(){return auth&&auth.currentUser||null},email:function(){return g('im_auth_email')||''},logout:function(){var d=function(){s('im_auth_uid',null);s('im_auth_email',null);location.reload()};if(auth)auth.signOut().then(d,d);else d()}};

var css=document.createElement('style');css.textContent='#authgate{position:fixed;inset:0;z-index:999;overflow:auto;background:linear-gradient(180deg,#E9F0FF 0%,#F5F8FE 38%,#F6F9FF 100%);color:#0F172A;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;justify-content:center;-webkit-tap-highlight-color:transparent}'+
'#authgate:before{content:"";position:fixed;right:-90px;top:-60px;width:300px;height:300px;border-radius:50%;background:rgba(37,99,235,.07)}'+
'#authgate .ac{position:relative;width:100%;max-width:440px;margin:auto;padding:30px 18px 24px;box-sizing:border-box;text-align:center}'+
'#authgate .logo{width:96px;height:96px;border-radius:26px;margin:0 auto;display:block;box-shadow:0 10px 26px rgba(37,99,235,.22);background:#F3F7FB}'+
'#authgate h1{font-size:32px;font-weight:800;margin:16px 0 6px;letter-spacing:-.01em;color:#0F172A}#authgate p.s{font-size:15px;color:#64748B;text-align:center;margin:0 0 22px;line-height:1.5}'+
'#authgate .box{background:#fff;border:1px solid #E2E8F2;border-radius:22px;padding:22px 18px 20px;text-align:left;box-shadow:0 10px 30px rgba(15,23,42,.06)}'+
'#authgate label{display:block;font-size:15px;font-weight:700;margin:12px 0 7px;color:#0F172A}#authgate label:first-child{margin-top:0}'+
'#authgate .fi{display:flex;align-items:center;gap:10px;border:1.5px solid #D5DBE8;border-radius:13px;background:#fff;padding:0 14px;height:52px;color:#94A3B8}#authgate .fi:focus-within{border-color:#2563EB;box-shadow:0 0 0 3px rgba(37,99,235,.14)}'+
'#authgate .fi input{flex:1;min-width:0;border:0;outline:0;font-size:16px;background:transparent;color:#0F172A;height:100%;padding:0}#authgate .fi button{border:0;background:none;color:#94A3B8;padding:4px;display:flex}'+
'#authgate .fg{text-align:right;margin:10px 0 0}#authgate .lk{background:none;border:0;color:#2563EB;font-size:15px;font-weight:700;padding:4px 0}'+
'#authgate .pb{width:100%;height:54px;border:0;border-radius:13px;background:linear-gradient(180deg,#3B82F6,#2563EB);color:#fff;font-size:17px;font-weight:700;margin-top:16px;box-shadow:0 8px 18px rgba(37,99,235,.28);display:flex;align-items:center;justify-content:center;gap:8px}#authgate .pb:disabled{opacity:.6}'+
'#authgate .or{display:flex;align-items:center;gap:12px;color:#94A3B8;font-size:14px;margin:18px 0 14px}#authgate .or:before,#authgate .or:after{content:"";flex:1;height:1px;background:#E2E8F0}'+
'#authgate .gb{width:100%;height:52px;border:1.5px solid #E2E8F0;border-radius:13px;background:#fff;color:#0F172A;font-size:17px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:10px}'+
'#authgate #axc{position:absolute;right:14px;top:14px;width:40px;height:40px;border-radius:50%;border:0;background:#fff;box-shadow:0 2px 8px rgba(15,23,42,.15);font-size:18px;color:#334155}'+
'#gsi{display:block;position:fixed;right:14px;top:max(12px,env(safe-area-inset-top));z-index:60;background:#2563EB;color:#fff;border:0;border-radius:999px;padding:9px 18px;font-weight:800;font-size:14px;box-shadow:0 4px 12px rgba(37,99,235,.35);font-family:inherit}html.guest #imbell,html.guest .av{display:none!important}'+
'#authgate .er{color:#DC2626;font-size:13.5px;margin:10px 0 0;min-height:4px;line-height:1.5}'+
'#authgate .sw{margin:22px 0 0;font-size:15.5px;color:#475569}#authgate .sw button{background:none;border:0;color:#2563EB;font-weight:800;font-size:15.5px;padding:0 0 0 4px}'+
'#authgate .ft{margin:30px 0 0;font-size:13px;color:#64748B;line-height:1.6}'+
'@media(prefers-color-scheme:dark){#authgate{background:linear-gradient(180deg,#0B1428,#0B1220);color:#E5E7EB}#authgate h1,#authgate label{color:#F1F5F9}#authgate .box{background:#131C2E;border-color:#25324A}#authgate .fi,#authgate .gb{background:#0B1220;border-color:#25324A;color:#E5E7EB}#authgate .fi input{color:#E5E7EB}#authgate .or:before,#authgate .or:after{background:#25324A}}';
document.head.appendChild(css);

var mode='in';
function msg(e){var c=(e&&e.code)||'';var m={'auth/invalid-email':'The email is not valid.','auth/user-not-found':'No account with this email. Sign up first.','auth/wrong-password':'Wrong password.','auth/invalid-credential':'Wrong email or password.','auth/invalid-login-credentials':'Wrong email or password.','auth/email-already-in-use':'An account with this email already exists. Sign in.','auth/weak-password':'Password must be at least 6 characters.','auth/network-request-failed':'No or weak internet. Check and try again.','auth/too-many-requests':'Too many attempts. Try again in a while.','auth/popup-closed-by-user':'Google sign-in was cancelled.','auth/cancelled-popup-request':'Google sign-in was cancelled.','auth/unauthorized-domain':'This website address is not authorized in Firebase.','auth/operation-not-allowed':'This sign-in method is not enabled in Firebase.','auth/popup-blocked':'The browser blocked the popup. Allow popups.'}[c];return m||('Something went wrong ('+(c||(e&&e.message)||'unknown')+')')}

function render(){
 if(!gate){gate=document.createElement('div');gate.id='authgate';document.body.appendChild(gate)}
 var up=mode==='up',rs=mode==='reset';
 var MAIL='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',LOCK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',USR='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',EYE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',GG='<svg width="22" height="22" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
 gate.innerHTML='<div class="ac"><img class="logo" src="icons/login-logo.png" alt=""><h1>IELTS Master</h1><p class="s">'+(rs?'Enter your email and we will send a password reset link':up?'Create your account to start your practice':'Sign in to your account to continue your practice')+'</p><form class="box" id="af" novalidate>'+
 (up?'<label for="au">Username</label><div class="fi">'+USR+'<input id="au" placeholder="Your name" autocomplete="username" maxlength="30"></div>':'')+
 '<label for="ae">Email Address</label><div class="fi">'+MAIL+'<input id="ae" type="email" placeholder="example@gmail.com" autocomplete="email"></div>'+
 (rs?'':'<label for="ap">Password</label><div class="fi">'+LOCK+'<input id="ap" type="password" placeholder="At least 6 characters" autocomplete="'+(up?'new-password':'current-password')+'"><button type="button" id="ay" aria-label="Show password">'+EYE+'</button></div>')+
 (rs||up?'':'<div class="fg"><button type="button" class="lk" id="ar">Forgot password?</button></div>')+
 '<div class="er" id="aer"></div><button class="pb" id="ab" type="submit">'+(rs?'Send Reset Link':up?'Create Account':'Sign In')+' <span>→</span></button>'+
 (rs?'':'<div class="or">or continue with</div><button type="button" class="gb" id="ag">'+GG+' Continue with Google</button>')+
 '</form>'+(rs?'<p class="sw"><button type="button" id="al">← Back to Sign In</button></p>':'<p class="sw">'+(up?'Already have an account?':"Don't have an account?")+'<button type="button" id="al">'+(up?'Sign In':'Sign Up')+'</button></p>')+
 '<p class="ft">Signing in saves your test scores &amp; progress to the cloud.<br>Official IELTS Practice Platform • IELTS Master</p></div>';
 if(window.IMGuest&&!gate.querySelector('#axc')){var xb=document.createElement('button');xb.type='button';xb.id='axc';xb.textContent='✕';xb.setAttribute('aria-label','Close');xb.onclick=function(){gate.remove();gate=null};gate.querySelector('.ac').appendChild(xb)}
 var er=function(t,ok){var e=gate.querySelector('#aer');e.textContent=t;e.style.color=ok?'#16A34A':'#DC2626'};
 var busy=function(b){gate.querySelector('#ab').disabled=b};
 gate.querySelector('#al').onclick=function(){mode=(mode==='in')?'up':'in';render()};
 var ar=gate.querySelector('#ar');if(ar)ar.onclick=function(){mode='reset';render()};
 var ay=gate.querySelector('#ay');if(ay)ay.onclick=function(){var i=gate.querySelector('#ap');i.type=i.type==='password'?'text':'password'};
 var ag=gate.querySelector('#ag');if(ag)ag.onclick=function(){er('');
  if(native){var B=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Browser;if(!B){er('Google sign-in is not in this APK. Build and install a new APK.');return}er('Opening Google… you will return to the app after signing in.',1);B.open({url:BRIDGE+'?app=1'});return}
  var p=new firebase.auth.GoogleAuthProvider();auth.signInWithPopup(p).catch(function(e){er(msg(e))})};
 gate.querySelector('#af').onsubmit=function(ev){ev.preventDefault();er('');
  var em=gate.querySelector('#ae').value.trim(),pw=(gate.querySelector('#ap')||{}).value||'',un=(gate.querySelector('#au')||{}).value;
  if(!em){er('Enter your email.');return}
  if(rs){busy(true);auth.sendPasswordResetEmail(em).then(function(){er('Reset link sent. Check your email (including spam).',1);busy(false)},function(e){er(msg(e));busy(false)});return}
  if(up){un=(un||'').trim();if(un.length<3){er('Username must be at least 3 characters.');return}}
  if(pw.length<6){er('Password must be at least 6 characters.');return}
  busy(true);
  var p=up?auth.createUserWithEmailAndPassword(em,pw).then(function(c){s('im_name',JSON.stringify(un));return c.user.updateProfile({displayName:un})}):auth.signInWithEmailAndPassword(em,pw);
  p.catch(function(e){er(msg(e));busy(false)})};
}

function guestOn(){window.IMGuest=true;document.documentElement.classList.add('guest');if(!document.getElementById('gsi')){var b=document.createElement('button');b.id='gsi';b.type='button';b.textContent='Sign in';b.onclick=function(){window.IMAuth.login()};document.body.appendChild(b)}}
function enter(u){window.IMGuest=false;document.documentElement.classList.remove('guest');var gs=document.getElementById('gsi');if(gs)gs.remove();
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

window.addEventListener('imdeeplink',function(ev){try{var q=new URL(ev.detail).searchParams,t=q.get('idToken');var B=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Browser;if(B&&B.close)B.close().catch(function(){});if(!t||!auth)return;auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(t)).catch(function(e){var x=gate&&gate.querySelector('#aer');if(x){x.textContent=msg(e)}})}catch(e){}});
function start(){
 var known=g('im_auth_uid');
 if(!known){guestOn()}

 loadSDK().then(function(){
  firebase.initializeApp(CFG);auth=firebase.auth();
  auth.onAuthStateChanged(function(u){
   if(u){enter(u)}
   else{s('im_auth_uid',null);guestOn()}
  });
 }).catch(function(e){try{console.log('AUTHERR',e&&e.message||e&&e.type||e)}catch(_){}
  if(known){if(gate){gate.remove();gate=null}}/* offline: let a previously logged-in user in */
  else if(gate){gate.innerHTML='<div class="ac"><div class="box" style="text-align:center"><p class="s">Sign-in system failed to load. Turn on internet and retry.</p><button class="pb" onclick="location.reload()">Retry</button></div></div>'}
 });
}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
