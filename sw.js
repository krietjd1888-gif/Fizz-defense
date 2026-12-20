/* Network-first for the game files (updates show up as soon as you're online),
   cached copy when offline. Google Fonts are cached after the first online visit. */
var V='fizz-v1',FONTS='fizz-fonts';
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png']);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V&&k!==FONTS;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(function(res){
      if(res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp);});}
      return res;
    }).catch(function(){return caches.match(r).then(function(m){return m||caches.match('index.html');});}));
  }else if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(function(c){return c.match(r).then(function(m){
      var f=fetch(r).then(function(res){c.put(r,res.clone());return res;}).catch(function(){return m;});
      return m||f;
    });}));
  }
});
