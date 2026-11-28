var N="cf-v1",A=["./","index.html","manifest.json","config.js","cloud.js","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(N).then(function(c){return c.addAll(A)}));self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!=N}).map(function(x){return caches.delete(x)}))}));self.clients.claim()});
self.addEventListener("fetch",function(e){var u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;
e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(N).then(function(x){x.put(e.request,c)});return r}).catch(function(){return caches.match(e.request)}))});
