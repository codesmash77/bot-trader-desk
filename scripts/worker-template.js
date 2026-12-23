const BUILD=__BUILD__,FILES=__FILES__,C='paper-desk-shell-'+BUILD,R='paper-desk-registry-v1',P='/__paper_pin/',M='/__paper_active',PRIOR='/__paper_install_prior',FORCED='/__paper_force_marker',MAX_SHELLS=24;
const valid=v=>typeof v==='string'&&/^[a-f0-9]{20}$/.test(v),validId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,160}$/.test(v),pins=new Map();
const hash=async r=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');
async function pin(id,build){if(validId(id)&&valid(build))await(await caches.open(R)).put(P+id,new Response(build))}
async function unpin(id){if(validId(id))await(await caches.open(R)).delete(P+id)}
async function ledger(){try{const r=await(await caches.open(R)).match(M);return r?await r.json():{active:null,retired:[]}}catch{return null}}
async function verify(){const cache=await caches.open(C);for(const [path,sha] of FILES){const r=await cache.match(path);if(!r||await hash(r)!==sha)return false}return true}
self.addEventListener('install',e=>e.waitUntil((async()=>{const earlier=(await caches.keys()).filter(k=>/^paper-desk-shell-[a-f0-9]{20}$/.test(k)&&k!==C);const c=await caches.open(C);try{for(const [path,sha]of FILES){const r=await fetch(path,{cache:'no-store',credentials:'omit',redirect:'error'});if(!r.ok||await hash(r.clone())!==sha)throw Error('Integrity');await c.put(path,r)}await c.put(PRIOR,new Response(JSON.stringify(earlier)))}catch(x){await caches.delete(C);throw x}})()));
let invalid=false,verificationPromise=null;
const verifiedCurrent=()=>verificationPromise??=(async()=>{try{if(!await verify())invalid=true}catch{invalid=true}return !invalid})();
async function lookupClient(id){if(!validId(id))return null;const direct=pins.get(id);if(direct)return direct;const saved=await(await caches.open(R)).match(P+'client-'+id);const value=saved?await saved.text():null;return valid(value)?value:null}
async function durablePins(){const c=await caches.open(R),keys=(await c.keys()).filter(k=>new URL(k.url).pathname.startsWith(P)),retained=new Set();for(const k of keys){const r=await c.match(k);if(!r)return null;const b=await r.text();if(!valid(b))return null;retained.add(b)}return retained}
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 if(!await verify()){invalid=true;return}
 const old=await ledger();if(old){const retired=[...new Set([...(old.retired||[]),...(valid(old.active)&&old.active!==BUILD?[old.active]:[])])].filter(x=>valid(x)&&x!==BUILD);await(await caches.open(R)).put(M,new Response(JSON.stringify({active:BUILD,retired})))}
 // Explicit activation never deletes prior data: older controlled documents or
 // BFCache may still need those bytes. Browser-native activation is the only
 // collection opportunity, and durable unresolved pins still veto deletion.
 const cache=await caches.open(C);if(await cache.match(FORCED)||self.registration?.installing||self.registration?.waiting)return;
 const record=await cache.match(PRIOR);if(!record)return;
 let earlier;try{earlier=await record.json()}catch{return}
 if(!Array.isArray(earlier)||earlier.length>MAX_SHELLS||earlier.some(k=>!/^paper-desk-shell-[a-f0-9]{20}$/.test(k)||k===C))return;
 const retained=await durablePins();if(!retained)return;
 for(const name of earlier){if(self.registration?.installing||self.registration?.waiting)break;if(!retained.has(name.slice('paper-desk-shell-'.length)))await caches.delete(name)}
 // No claim: an initial network document obtains control only by an exact
 // verified new navigation, with resultingClientId classified before HTML.
})()));
self.addEventListener('message',e=>{const d=e.data;if(d?.type==='VERSION'){e.waitUntil((async()=>e.ports[0]?.postMessage({build:await verifiedCurrent()?BUILD:null}))());return}if(d?.type==='ACTIVATE'&&d.build===BUILD&&e.source?.type==='window')e.waitUntil((async()=>{if(!await verify())return;const keys=(await caches.keys()).filter(k=>/^paper-desk-shell-[a-f0-9]{20}$/.test(k));if(keys.length>MAX_SHELLS)return;await(await caches.open(C)).put(FORCED,new Response(BUILD));await self.skipWaiting()})());if(d?.type==='HELLO'&&valid(d.build)&&validId(d.id)&&e.source?.id){pins.set(e.source.id,d.build);e.waitUntil((async()=>{await pin(d.id,d.build);await pin('client-'+e.source.id,d.build);await unpin('nav-'+e.source.id);if(validId(d.replaces)&&d.replaces!==d.id)await unpin(d.replaces)})())}if(d?.type==='RELEASE'&&e.source?.id)e.waitUntil(Promise.all([unpin(d.id),unpin('client-'+e.source.id)]))});
const unavailable=()=>new Response('This exact simulation package is unavailable. Saved sample data was not changed.',{status:503});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname==='/release.json'||u.pathname==='/sw.js')return;const path=r.mode==='navigate'?'/offline-shell.txt':u.pathname;if(!FILES.some(([p])=>p===path))return;e.respondWith((async()=>{if(!await verifiedCurrent())return unavailable();if(r.mode==='navigate'){if(!e.resultingClientId)return unavailable();if(e.resultingClientId){pins.set(e.resultingClientId,BUILD);await pin('nav-'+e.resultingClientId,BUILD);await pin('client-'+e.resultingClientId,BUILD)}const cache=await caches.open(C),file=await cache.match(path);return file?new Response(await file.arrayBuffer(),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}}):unavailable()}const build=await lookupClient(e.clientId);if(!build)return unavailable();if(build!==BUILD){if(!await caches.has('paper-desk-shell-'+build))return unavailable();const p=await(await caches.open('paper-desk-shell-'+build)).match(path);return p||unavailable()}return await(await caches.open(C)).match(path)||unavailable()})())});
