/* Muscle Atlas: same-origin static tools only. Never reads or deletes user data. */
'use strict';
const PREFIX='muscle-atlas-pwa-';
const CACHE=PREFIX+'v1';
const base=new URL('./',self.registration.scope);
const core=['muscle-atlas-home.html','muscle-atlas-planner.html','muscle-atlas-timer.html','muscle-atlas-tracker.html','muscle-atlas-mobility.html','muscle-atlas.webmanifest','muscle-atlas-icon-180.png','muscle-atlas-icon-192.png','muscle-atlas-icon-512.png'];
const coreURLs=new Set(core.map(name=>new URL(name,base).href));
const onlinePages=new Set(['muscle-atlas-3d.html','muscle-atlas-exercises.html','muscle-atlas-motion.html'].map(name=>new URL(name,base).href));
function canonical(url){const u=new URL(url);u.search='';u.hash='';return u.href}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Prefetch the complete local-only toolkit while online.
  await cache.addAll(core.map(name=>new Request(new URL(name,base),{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  }
  await self.clients.claim();
 })());
});
function offlineViewer(){
 return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Muscle Atlas · Offline</title><style>body{font:17px/1.5 system-ui;margin:28px;background:#f3f7f3;color:#193c34}a{color:#176b59;font-weight:700}</style></head><body><h1>Internet connection needed</h1><p>The 3D tools depend on online viewer libraries. Reconnect to open this section.</p><p><a href="./muscle-atlas-home.html">Return to Muscle Atlas</a></p></body></html>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
}
async function networkFirst(request,key){
 const cache=await caches.open(CACHE);
 try{
  const response=await fetch(request,{cache:'no-store'});
  if(response.ok&&response.type==='basic'&&canonical(response.url)===key){
   try{await cache.put(key,response.clone())}catch{}
  }
  // An actual 404/410 is not a network failure: don't resurrect a removed page.
  if(response.status>=500){const fallback=await cache.match(key);if(fallback)return fallback}
  return response;
 }catch(e){
  const fallback=await cache.match(key);
  if(fallback)return fallback;
  return new Response('Offline. Reconnect to download this Muscle Atlas page.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
 }
}
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const key=canonical(url.href);
 if(coreURLs.has(key)){
  event.respondWith(networkFirst(event.request,key));
 }else if(onlinePages.has(key)&&event.request.mode==='navigate'){
  event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>offlineViewer()));
 }
 // External 3D libraries, models, other sites, and user records are untouched.
});
