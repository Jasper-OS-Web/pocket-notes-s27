'use strict';
const ROOT=new URL('./',self.location.href);
const PREFIX='pocket-notes-s27-';
const BUILD=PREFIX+'2354975844c1d';
const asset=(relative='')=>new URL(relative,ROOT).href;
const core=['','app-icon.png','app.webmanifest'];
const optional=['seoul-places.gz'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(BUILD);
 async function put(file){
  const url=asset(file),r=await fetch(url,{cache:'reload',redirect:'error',credentials:'omit'});
  if(!r.ok)throw Error('Unavailable');
  if(file===''&&!(await r.clone().text()).includes('name="pocket-version" content="2354975844c1d"'))throw Error('Update pending');
  if(file==='app.webmanifest'&&!(await r.clone().json()).start_url)throw Error('Missing manifest');
  await c.put(url,r)
 }
 await Promise.all(core.map(put));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==BUILD);
 const controlled=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 const c=await caches.open(BUILD);
 for(const k of old){
  const previous=await caches.open(k);
  for (const name of ['seoul-places.gz','app.webmanifest']){
   const r=await previous.match(asset(name)); if(!r)continue;
   if(name==='app.webmanifest'){
    try{
     const u=new URL((await r.clone().json()).start_url,ROOT);
     if(u.origin!==ROOT.origin||u.pathname!==ROOT.pathname||!u.hash.startsWith('#s='))continue;
    }catch{continue}
   }
   await c.put(asset(name),r).catch(()=>{})
  }
 }
 await self.clients.claim();
 for(const k of old)await caches.delete(k);
 if(old.length){
   for(const w of controlled){
    const u=new URL(w.url);
    if(u.origin!==ROOT.origin||![ROOT.pathname,ROOT.pathname+'index.html'].includes(u.pathname))continue;
    if(w.visibilityState!=='hidden'&&typeof w.navigate==='function'){
      u.searchParams.set('updated',BUILD.slice(PREFIX.length));try{w.navigate(u.href).catch(()=>{})}catch{}
    }
   }
 }
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
 let path=u.pathname.slice(ROOT.pathname.length);
 if(path==='index.html')path='';
 if(path==='apple-touch-icon.png')path='app-icon.png';
 if(![...core,...optional].includes(path))return;
 e.respondWith((async()=>{
   const cache=await caches.open(BUILD);
   const stored=await cache.match(asset(path));if(stored)return stored;
   const result=await fetch(e.request);
   if(!result.redirected&&result.ok&&path==='seoul-places.gz'&&!String(result.headers.get('content-type')).includes('html')){
    await cache.put(asset(path),result.clone()).catch(()=>{})
   }
   return result;
 })())
});

