'use strict';
// Cache only public application assets. Do not retain HTML, login responses, or personal data.
const CACHE='manar-static-v8';
const prefixes=['manar-static-'];
const permitted=url=>url.origin===self.location.origin&&(/^\/(assets|icons)\//.test(url.pathname)||['/nafl.js','/nafl.css','/favicon.svg','/manifest.webmanifest'].includes(url.pathname));
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(prefixes.some(x=>key.startsWith(x))&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',ev=>{
 const req=ev.request,url=new URL(req.url);
 if(req.method!=='GET'||!permitted(url))return;
 ev.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const res=await fetch(req);
   if(res.ok&&!res.redirected&&!res.headers.get('content-type')?.includes('text/html'))await cache.put(req,res.clone());
   return res;
  }catch{
   const previous=await cache.match(req);
   return previous??new Response('',{status:503});
  }
 })());
});
