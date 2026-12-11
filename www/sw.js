var C='im-v18';
var PRE=['data/hub.html','data/wr.js','data/speaking.html','data/w1.js','data/w2.js','data/vocab.js'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return Promise.all(PRE.map(function(u){return c.add(u).catch(function(){})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
 if(u.origin===location.origin&&/\/data\//.test(u.pathname)){
  /* big data files: show cached copy instantly, refresh in background */
  e.respondWith(caches.open(C).then(function(c){return c.match(r).then(function(m){var n=fetch(r).then(function(x){if(x&&x.ok)c.put(r,x.clone());return x}).catch(function(){return m});return m||n})}));return}
 e.respondWith(fetch(r,{cache:'no-store'}).then(function(x){var c=x.clone();caches.open(C).then(function(y){y.put(r,c)});return x}).catch(function(){return caches.match(r)}))});
/* deploy retrigger */
