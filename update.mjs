const build=document.querySelector('meta[name=desk-build]')?.content,valid=v=>typeof v==='string'&&/^[a-f0-9]{20}$/.test(v);
const promiseTimeout=(p,ms)=>Promise.race([p,new Promise(resolve=>setTimeout(()=>resolve(null),ms))]);
const message=(w,data,ms=3000)=>new Promise(resolve=>{if(!w)return resolve(null);const ch=new MessageChannel(),t=setTimeout(()=>{ch.port1.close();resolve(null)},ms);ch.port1.onmessage=e=>{clearTimeout(t);ch.port1.close();resolve(e.data??null)};try{w.postMessage(data,[ch.port2])}catch{clearTimeout(t);resolve(null)}});
const ask=async w=>{const r=await message(w,{type:'VERSION'});return valid(r?.build)?r.build:null};
// A descriptor is a tiny discovery hint, never authority to adopt a worker.
// Its schema is exact; the existing verified preflight, saved-state and
// single-window handoff remain the only reload path.
export function createPaperReleaseHint({fetcher=fetch,now=Date.now,visible,focused,timeout=6500}){
 const validDescriptor=d=>d&&Object.getPrototypeOf(d)===Object.prototype&&Object.keys(d).length===3&&valid(d.build)&&valid(d.previous)&&d.build!==d.previous&&d.schema===1;
 let cached=null,etag=null,current=null,controller=null,pending=null,due=0,failures=0,epoch=0;
 const cadence=()=>focused()?2000:6000;
 const validator=value=>typeof value==='string'&&value.length<=160&&/^(?:W\/)?"[^"\x00-\x1f\x7f]+"$/.test(value)?value:null;
 const wake=()=>{due=0;};
 const pause=()=>{epoch++;controller?.abort();due=0;current=null;};
 const delay=()=>Math.max(250,due-now());
 async function body(response){
  const length=response.headers.get('content-length');
  if(length!==null&&(!/^\d+$/.test(length)||Number(length)>512))throw Error('Oversize release hint');
  const reader=response.body?.getReader();
  if(!reader){const raw=await response.text();if(new TextEncoder().encode(raw).length>512)throw Error('Oversize release hint');return raw;}
  let size=0;const chunks=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>512)throw Error('Oversize release hint');chunks.push(value);}}
  catch(e){void reader.cancel().catch(()=>{});throw e}finally{reader.releaseLock()}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 }
 function probe({force=false}={}){
  if(!visible())return Promise.resolve(null);
  if(pending)return pending;
  if(!force&&now()<due)return Promise.resolve(current);
  const started=now(),generation=epoch,abort=new AbortController();controller=abort;
  const timer=setTimeout(()=>abort.abort(),timeout);
  pending=(async()=>{
   try{
    const headers=etag&&cached?{'If-None-Match':etag}:{};
    const r=await Promise.resolve().then(()=>fetcher('/release.json',{cache:'no-store',redirect:'error',credentials:'omit',headers,signal:abort.signal}));
    let next,newETag;
    if(r.status===304){if(!etag||!cached)throw Error('Unvalidated release hint');next=cached;newETag=etag;}
    else{
     if(r.status!==200||!/^application\/json(?:\s*;|$)/i.test(r.headers.get('content-type')||''))throw Error('Invalid release hint response');
     next=JSON.parse(await body(r));if(!validDescriptor(next))throw Error('Invalid release hint descriptor');newETag=validator(r.headers.get('etag'));
    }
    if(abort.signal.aborted||generation!==epoch||!visible())return null;
    cached=current=Object.freeze({build:next.build,previous:next.previous,schema:next.schema});etag=newETag;failures=0;due=Math.max(started+cadence(),now()+250);return current;
   }catch{
    if(generation===epoch&&visible()){current=null;failures=Math.min(failures+1,5);due=now()+Math.min(30000,2000*2**(failures-1));}return null;
   }finally{clearTimeout(timer);if(controller===abort)controller=null;pending=null;}
  })();return pending;
 }
 return {probe,wake,pause,delay};
}
// The browser worker request stays in-flight until it really settles, even
// after the UI has resumed checking. Same descriptor never causes a hot loop.
export function createPaperWorkerDiscovery({update,now=Date.now,currentBuild}){
 let pending=null,lastTarget=null,lastAt=-Infinity;
 return {request(target,{manual=false}={}){
  if(pending)return pending;
  if(!manual&&(!valid(target)||target===currentBuild||target===lastTarget&&now()-lastAt<30000))return null;
  lastTarget=target;lastAt=now();pending=Promise.resolve().then(update).catch(()=>null).finally(()=>{pending=null});return pending;
 }};
}

export function initUpdate({safe,save,status}){
 if(!('serviceWorker'in navigator)||!valid(build)){status('Offline support unavailable');return}
 const id=crypto.randomUUID();let prior=null;try{prior=JSON.parse(sessionStorage.getItem('paper-desk-handoff')||'null');sessionStorage.removeItem('paper-desk-handoff')}catch{}
 let reg,busy=false,reloading=false,activity=Date.now()-3000,installPrompt=null,timer=0,due=Infinity,descriptor=null,manualCheck=false,suspended=false;
 const visible=()=>!suspended&&!document.hidden&&navigator.onLine;
 const eligible=()=>visible()&&document.hasFocus()&&safe()&&Date.now()-activity>1800;
 const hints=createPaperReleaseHint({visible,focused:()=>document.hasFocus()});
 const discovery=createPaperWorkerDiscovery({currentBuild:build,update:()=>visible()?reg.update():null});
 const hello=()=>navigator.serviceWorker.controller?.postMessage({type:'HELLO',build,id,replaces:prior?.id});
 const schedule=(ms=0)=>{if(reloading||!visible()){clearTimeout(timer);timer=0;due=Infinity;return}const next=Date.now()+ms;if(timer&&due<=next)return;clearTimeout(timer);due=next;timer=setTimeout(()=>{timer=0;due=Infinity;void check()},ms)};
 const getDescriptor=()=>hints.probe({force:true});
 async function natural(waiting,published){const scope='/paper-handoff/v1/',key='paper-natural-attempt-v1',mark='paper-natural-handoff-v1';if(!eligible()||descriptor?.schema!==1||descriptor.previous!==build||!['/','/index.html'].includes(location.pathname))return;
  const prior=JSON.parse(sessionStorage.getItem(key)||'null');if(prior?.target===published&&Number.isFinite(prior.at)&&Date.now()-prior.at<120000)return;
  const proof=await message(waiting,{type:'PAPER_NATURAL_PREFLIGHT',from:build,target:published,schema:1},12000);if(!proof?.ok||proof.build!==published||proof.schema!==1||proof.scope!==scope||!valid(proof.bridge)||!eligible())return;
  const bridge=await promiseTimeout(navigator.serviceWorker.register(scope+'sw.js',{scope,updateViaCache:'none'}),12000);if(!bridge||bridge.scope!==location.origin+scope)return;
  const limit=Date.now()+10000;while(!bridge.active&&Date.now()<limit){if(!eligible())return;await new Promise(r=>setTimeout(r,150))}const info=await message(bridge.active,{type:'PAPER_BRIDGE_VERSION'},5000);if(!info?.ok||info.id!==proof.bridge||info.scope!==scope||!eligible())return;
  const d=await getDescriptor();if(d?.build!==published||d.previous!==build||d.schema!==1||reg.waiting!==waiting||!eligible())return;
  const final=await message(waiting,{type:'PAPER_NATURAL_PREFLIGHT',from:build,target:published,schema:1},12000);if(!final?.ok||final.build!==published||final.schema!==1||reg.waiting!==waiting||!eligible())return;save();if(!eligible()||!sessionStorage.getItem('paper-desk-view'))return;
  const url=location.pathname+location.search+location.hash,at=Date.now();if(url.length>2048)return;sessionStorage.setItem(mark,JSON.stringify({from:build,target:published,url,at,schema:1}));sessionStorage.setItem(key,JSON.stringify({target:published,at,result:'entered'}));if(!eligible()||reg.waiting!==waiting){sessionStorage.removeItem(mark);return}reloading=true;location.replace(scope);
 }
 async function check(){if(reloading||!reg||!visible())return;if(busy)return;busy=true;
  try{const force=manualCheck;manualCheck=false;descriptor=await hints.probe({force});
   if(!visible())return;
   if(force)void discovery.request(descriptor?.build,{manual:true});
   if(!descriptor){status('Update check deferred · retrying automatically');return}
   const published=descriptor.build,waiting=reg.waiting,waitingBuild=waiting?await ask(waiting):null;
   if(!visible())return;
   if(!force&&published!==build&&!reg.installing&&waitingBuild!==published)void discovery.request(published);
   hello();const controller=navigator.serviceWorker.controller,active=await ask(controller||reg.active);
   if(!controller&&reg.active?.state==='activated'&&active===published&&active===build&&!reg.waiting&&!reg.installing){status('Verified offline package · attaching when idle');if(!eligible())return;save();if(!eligible())return;const k='paper-desk-acquire',now=Date.now();try{const p=JSON.parse(sessionStorage.getItem(k)||'null');if(p?.build===build&&(p.count>=3||now-p.at<5000))return;sessionStorage.setItem(k,JSON.stringify({build,count:p?.build===build?p.count+1:1,at:now}))}catch{return}reloading=true;location.reload();return}
   if(waiting&&reg.waiting===waiting&&waitingBuild===published){status('Verified update ready · refresh when idle');if(eligible()&&active===build)await natural(waiting,published);return}
   if(active===published&&active!==build){status('New build ready · finish current simulation');return}
   status(active===build&&published===build?'Up to date · offline ready':'Verifying offline package…');
  }catch{status('Update check deferred · retrying automatically')}finally{busy=false;if(visible())schedule(hints.delay())}
 }
 const wake=()=>{hints.wake();schedule()};
 const visibilityChanged=()=>{if(!visible()){hints.pause();descriptor=null;}else hints.wake();schedule()};
 document.querySelector('#check-update')?.addEventListener('click',()=>{manualCheck=true;wake()});
 navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(r=>{reg=r;hello();wake();void navigator.serviceWorker.ready.then(()=>schedule());r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',()=>schedule()))}).catch(()=>status('Offline installation unavailable'));
 navigator.serviceWorker.addEventListener('controllerchange',()=>{hello();schedule()});
 for(const e of ['online','focus'])addEventListener(e,wake);addEventListener('pageshow',()=>{suspended=false;wake()});document.addEventListener('visibilitychange',visibilityChanged);
 for(const e of ['pointerdown','keydown','input'])document.addEventListener(e,()=>activity=Date.now(),{passive:true});
 addEventListener('offline',()=>{visibilityChanged();status('Offline · simulation available')});
 addEventListener('pagehide',e=>{suspended=true;visibilityChanged();if(!e.persisted)navigator.serviceWorker.controller?.postMessage({type:'RELEASE',id})});
 const install=document.querySelector('#install');addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;install.hidden=false});install?.addEventListener('click',async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;install.hidden=true});
}
