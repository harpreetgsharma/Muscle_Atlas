/* Muscle Atlas: same-origin static tools and immutable exercise video assets only. */
'use strict';
const PREFIX='muscle-atlas-pwa-';
const CACHE=PREFIX+'v6';
const base=new URL('./',self.registration.scope);
const clipIds=['squat','push_up','crunch','jumping_jack','side_bend','chin_up','pike_push_up','handstand_push_up','goblet_squat','leg_press','leg_extension','seated_leg_curl','romanian_deadlift','hip_thrust','hip_abduction','standing_calf_raise','step_up','reverse_lunge','barbell_back_squat','barbell_front_squat','split_squat','bulgarian_split_squat','forward_lunge','lateral_lunge','lateral_step_up','conventional_deadlift','sumo_deadlift','single_leg_rdl','lying_leg_curl','seated_calf_raise','hip_adduction','cable_glute_kickback','floor_glute_bridge','tibialis_raise'];
const mediaFiles=[...clipIds.flatMap(id=>['ma-video-'+id+'-v1.jpg','ma-video-'+id+'-v1.mp4']),'ma-video-squat-human-v1.jpg','ma-video-squat-human-v1.mp4','ma-video-goblet_squat-human-v1.jpg','ma-video-goblet_squat-human-v1.mp4','ma-video-standing_calf_raise-human-v1.jpg','ma-video-standing_calf_raise-human-v1.mp4','ma-video-leg_extension-human-v1.jpg','ma-video-leg_extension-human-v1.mp4','ma-video-romanian_deadlift-human-v1.jpg','ma-video-romanian_deadlift-human-v1.mp4','ma-video-hip_thrust-human-v1.jpg','ma-video-hip_thrust-human-v1.mp4','ma-video-floor_glute_bridge-human-v1.jpg','ma-video-floor_glute_bridge-human-v1.mp4','ma-video-reverse_lunge-human-v1.jpg','ma-video-reverse_lunge-human-v1.mp4','ma-video-hip_adduction-human-v1.jpg','ma-video-hip_adduction-human-v1.mp4','ma-video-barbell_back_squat-human-v1.jpg','ma-video-barbell_back_squat-human-v1.mp4','ma-video-hip_abduction-human-v1.jpg','ma-video-hip_abduction-human-v1.mp4','ma-video-lateral_step_up-human-v1.jpg','ma-video-lateral_step_up-human-v1.mp4','ma-video-leg_press-human-v1.jpg','ma-video-leg_press-human-v1.mp4','ma-video-forward_lunge-human-v1.jpg','ma-video-forward_lunge-human-v1.mp4','ma-video-conventional_deadlift-human-v1.jpg','ma-video-conventional_deadlift-human-v1.mp4','ma-video-split_squat-human-v1.jpg','ma-video-split_squat-human-v1.mp4','ma-video-sumo_deadlift-human-v1.jpg','ma-video-sumo_deadlift-human-v1.mp4','ma-video-step_up-human-v1.jpg','ma-video-step_up-human-v1.mp4','ma-video-lying_leg_curl-human-v1.jpg','ma-video-lying_leg_curl-human-v1.mp4','ma-video-seated_leg_curl-human-v1.jpg','ma-video-seated_leg_curl-human-v1.mp4','ma-video-barbell_front_squat-human-v1.jpg','ma-video-barbell_front_squat-human-v1.mp4','ma-video-cable_glute_kickback-human-v1.jpg','ma-video-cable_glute_kickback-human-v1.mp4','ma-video-bulgarian_split_squat-human-v1.jpg','ma-video-bulgarian_split_squat-human-v1.mp4','ma-video-tibialis_raise-human-v1.jpg','ma-video-tibialis_raise-human-v1.mp4','ma-video-lateral_lunge-human-v1.jpg','ma-video-lateral_lunge-human-v1.mp4','ma-video-single_leg_rdl-human-v1.jpg','ma-video-single_leg_rdl-human-v1.mp4','ma-video-seated_calf_raise-human-v1.jpg','ma-video-seated_calf_raise-human-v1.mp4'];
const core=['muscle-atlas-home.html','muscle-atlas-planner.html','muscle-atlas-timer.html','muscle-atlas-tracker.html','muscle-atlas-mobility.html','muscle-atlas-videos.html','muscle-atlas.webmanifest','muscle-atlas-icon-180.png','muscle-atlas-icon-192.png','muscle-atlas-icon-512.png',...mediaFiles];
const coreURLs=new Set(core.map(name=>new URL(name,base).href));
const mediaURLs=new Set(mediaFiles.map(name=>new URL(name,base).href));
const onlinePages=new Set(['muscle-atlas-3d.html','muscle-atlas-exercises.html','muscle-atlas-motion.html'].map(name=>new URL(name,base).href));
function canonical(url){const u=new URL(url);u.search='';u.hash='';return u.href}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  // Ensure every complete video file and its poster is downloaded before activation.
  await cache.addAll(core.map(name=>new Request(new URL(name,base),{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
 })());
});
function offlineViewer(){
 return new Response('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Muscle Atlas · Offline</title><style>body{font:17px/1.5 system-ui;margin:28px;background:#f3f7f3;color:#193c34}a{color:#176b59;font-weight:700}</style></head><body><h1>Internet connection needed</h1><p>Interactive 3D tools use online viewer libraries. You can watch downloaded videos without a connection.</p><p><a href="./muscle-atlas-videos.html">Open Video Library</a></p><p><a href="./muscle-atlas-home.html">Return to Muscle Atlas</a></p></body></html>',{status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
}
async function networkFirst(request,key){
 const cache=await caches.open(CACHE);
 try{
  const response=await fetch(request,{cache:'no-store'});
  if(response.ok&&response.type==='basic'&&canonical(response.url)===key){
   try{await cache.put(key,response.clone())}catch{}
  }
  if(response.status>=500){const fallback=await cache.match(key);if(fallback)return fallback}
  return response;
 }catch{
  const fallback=await cache.match(key);if(fallback)return fallback;
  return new Response('Offline. Reconnect to download this Muscle Atlas page.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
 }
}
// Safari and other media players request byte ranges. Serve those ranges from
// the complete downloaded MP4, rather than returning an incorrect full response.
async function cachedRange(full,range){
 const buffer=await full.arrayBuffer(),size=buffer.byteLength;
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim());
 const bad=()=>new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
 if(!m||(!m[1]&&!m[2])||!size)return bad();
 let start,end;
 if(!m[1]){const suffix=Number(m[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return bad();start=Math.max(0,size-suffix);end=size-1}
 else{start=Number(m[1]);end=m[2]?Number(m[2]):size-1;if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return bad();end=Math.min(size-1,end)}
 return new Response(buffer.slice(start,end+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes'}});
}
async function media(request,key){
 const cache=await caches.open(CACHE),cached=await cache.match(key);
 if(cached){const range=request.headers.get('Range');if(range&&key.endsWith('.mp4'))return cachedRange(cached,range);return cached}
 try{const result=await fetch(request);
  if(result.status===200&&result.type==='basic'&&canonical(result.url)===key){try{await cache.put(key,result.clone())}catch{}}
  return result;
 }catch{return new Response(null,{status:503})}
}
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const key=canonical(url.href);
 if(mediaURLs.has(key))event.respondWith(media(event.request,key));
 else if(coreURLs.has(key))event.respondWith(networkFirst(event.request,key));
 else if(onlinePages.has(key)&&event.request.mode==='navigate')event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>offlineViewer()));
});
