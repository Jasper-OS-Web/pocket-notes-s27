'use strict';
const ROOT=new URL('./',self.location.href);
const PREFIX='pocket-notes-s27-';
const BUILD=PREFIX+'2e51e208433c0';
const asset=(relative='')=>new URL(relative,ROOT).href;
const core=['','app-icon.png','app.webmanifest'];
const optional=['seoul-places.gz'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(BUILD);
 const put=async file=>{
  const url=asset(file);
  const r=await fetch(url,{cache:'reload',redirect:'error',credentials:'omit'});
  if(!r.ok)throw Error('Unavailable');
  if(file===''&&!(await r.clone().text()).includes('name="pocket-version" content="2e51e208433c0"'))throw Error('Update pending');
  if(file==='app.webmanifest'&&!(await r.clone().json()).start_url)throw Error('Missing manifest');
  if(file==='seoul-places.gz'&&!['[',String.fromCharCode(31)].includes(String.fromCharCode((new Uint8Array(await r.clone().arrayBuffer()))[0])))throw Error('Unexpected index');
  await c.put(url,r);
 };
 await Promise.all(core.map(put));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==BUILD)await caches.delete(k);
 await clients.claim();
})()));
self.addEventListener('fetch',evt=>{
 const u=new URL(evt.request.url);
 if(evt.request.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
 let path=u.pathname.slice(ROOT.pathname.length);
 if(path==='index.html')path='';
 if(path==='apple-touch-icon.png')path='app-icon.png';
 if(![...core,...optional].includes(path))return;
 evt.respondWith((async()=>{
   const cache=await caches.open(BUILD);
   const stored=await cache.match(asset(path));
   if(stored)return stored;
   const result=await fetch(evt.request);
   if(!result.redirected&&result.ok&&path==='seoul-places.gz'&&!String(result.headers.get('content-type')).includes('html')){
    await cache.put(asset(path),result.clone())
   }
   return result;
 })());
});

