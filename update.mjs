const build=document.querySelector('meta[name=desk-build]')?.content,valid=v=>typeof v==='string'&&/^[a-f0-9]{20}$/.test(v);
const promiseTimeout=(p,ms)=>Promise.race([p,new Promise(resolve=>setTimeout(()=>resolve(null),ms))]);
const message=(w,data,ms=3000)=>new Promise(resolve=>{if(!w)return resolve(null);const ch=new MessageChannel(),t=setTimeout(()=>{ch.port1.close();resolve(null)},ms);ch.port1.onmessage=e=>{clearTimeout(t);ch.port1.close();resolve(e.data??null)};try{w.postMessage(data,[ch.port2])}catch{clearTimeout(t);resolve(null)}});
const ask=async w=>{const r=await message(w,{type:'VERSION'});return valid(r?.build)?r.build:null};
export function initUpdate({safe,save,status}){
 if(!('serviceWorker'in navigator)||!valid(build)){status('Offline support unavailable');return}
 const id=crypto.randomUUID();let prior=null;try{prior=JSON.parse(sessionStorage.getItem('paper-desk-handoff')||'null');sessionStorage.removeItem('paper-desk-handoff')}catch{}
 let reg,busy=false,reloading=false,activity=Date.now()-3000,installPrompt=null,timer=0,due=Infinity,lastCheck=0,descriptor=null;
 const visible=()=>!document.hidden&&navigator.onLine;
 const eligible=()=>visible()&&document.hasFocus()&&safe()&&Date.now()-activity>1800;
 const hello=()=>navigator.serviceWorker.controller?.postMessage({type:'HELLO',build,id,replaces:prior?.id});
 const schedule=(ms=0)=>{if(reloading||!visible()){clearTimeout(timer);timer=0;due=Infinity;return}const next=Date.now()+ms;if(timer&&due<=next)return;clearTimeout(timer);due=next;timer=setTimeout(()=>{timer=0;due=Infinity;void check()},ms)};
 const getDescriptor=async()=>{const r=await fetch('/release.json',{cache:'no-store',redirect:'error',credentials:'same-origin',signal:AbortSignal.timeout(6500)});if(!r.ok)return null;const raw=await r.text();if(raw.length>512)return null;const d=JSON.parse(raw);return valid(d.build)?d:null};
 async function natural(waiting,published){const scope='/paper-handoff/v1/',key='paper-natural-attempt-v1',mark='paper-natural-handoff-v1';if(!eligible()||descriptor?.schema!==1||descriptor.previous!==build||!['/','/index.html'].includes(location.pathname))return;
  const prior=JSON.parse(sessionStorage.getItem(key)||'null');if(prior?.target===published&&Number.isFinite(prior.at)&&Date.now()-prior.at<120000)return;
  const proof=await message(waiting,{type:'PAPER_NATURAL_PREFLIGHT',from:build,target:published,schema:1},12000);if(!proof?.ok||proof.build!==published||proof.schema!==1||proof.scope!==scope||!valid(proof.bridge)||!eligible())return;
  const bridge=await promiseTimeout(navigator.serviceWorker.register(scope+'sw.js',{scope,updateViaCache:'none'}),12000);if(!bridge||bridge.scope!==location.origin+scope)return;
  const limit=Date.now()+10000;while(!bridge.active&&Date.now()<limit){if(!eligible())return;await new Promise(r=>setTimeout(r,150))}const info=await message(bridge.active,{type:'PAPER_BRIDGE_VERSION'},5000);if(!info?.ok||info.id!==proof.bridge||info.scope!==scope||!eligible())return;
  const d=await getDescriptor();if(d?.build!==published||d.previous!==build||d.schema!==1||reg.waiting!==waiting||!eligible())return;
  const final=await message(waiting,{type:'PAPER_NATURAL_PREFLIGHT',from:build,target:published,schema:1},12000);if(!final?.ok||final.build!==published||final.schema!==1||reg.waiting!==waiting||!eligible())return;save();if(!eligible()||!sessionStorage.getItem('paper-desk-view'))return;
  const url=location.pathname+location.search+location.hash,at=Date.now();if(url.length>2048)return;sessionStorage.setItem(mark,JSON.stringify({from:build,target:published,url,at,schema:1}));sessionStorage.setItem(key,JSON.stringify({target:published,at,result:'entered'}));if(!eligible()||reg.waiting!==waiting){sessionStorage.removeItem(mark);return}reloading=true;location.replace(scope);
 }
 async function check(){if(reloading||!reg||!visible())return;if(busy){schedule(2500);return}busy=true;
  try{if(Date.now()-lastCheck>=8000){lastCheck=Date.now();await promiseTimeout(reg.update().catch(()=>null),8000);if(!visible())return;descriptor=await getDescriptor();}
   if(!visible()||!descriptor)return;const published=descriptor.build;hello();const controller=navigator.serviceWorker.controller,active=await ask(controller||reg.active);
   if(!controller&&reg.active?.state==='activated'&&active===published&&active===build&&!reg.waiting&&!reg.installing){status('Verified offline package · attaching when idle');if(!eligible())return;save();if(!eligible())return;const k='paper-desk-acquire',now=Date.now();try{const p=JSON.parse(sessionStorage.getItem(k)||'null');if(p?.build===build&&(p.count>=3||now-p.at<5000))return;sessionStorage.setItem(k,JSON.stringify({build,count:p?.build===build?p.count+1:1,at:now}))}catch{return}reloading=true;location.reload();return}
   if(reg.waiting&&await ask(reg.waiting)===published){status('Verified update ready · refresh when idle');if(eligible()&&active===build)await natural(reg.waiting,published);return}
   if(active===published&&active!==build){status('New build ready · finish current simulation');return}
   status(active===build&&published===build?'Up to date · offline ready':'Verifying offline package…');
  }catch{status('Update check deferred · retrying automatically')}finally{busy=false;if(visible())schedule(Math.min(2500,Math.max(0,8000-(Date.now()-lastCheck))))}
 }
 document.querySelector('#check-update')?.addEventListener('click',()=>{lastCheck=0;schedule()});
 navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(r=>{reg=r;hello();schedule(1000);void navigator.serviceWorker.ready.then(()=>schedule(1000));r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',()=>schedule()))}).catch(()=>status('Offline installation unavailable'));
 navigator.serviceWorker.addEventListener('controllerchange',()=>{hello();schedule()});
 for(const e of ['online','focus','pageshow'])addEventListener(e,()=>schedule());document.addEventListener('visibilitychange',()=>schedule());
 for(const e of ['pointerdown','keydown','input'])document.addEventListener(e,()=>activity=Date.now(),{passive:true});
 addEventListener('offline',()=>{schedule();status('Offline · simulation available')});
 addEventListener('pagehide',e=>{if(!e.persisted)navigator.serviceWorker.controller?.postMessage({type:'RELEASE',id})});
 const install=document.querySelector('#install');addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;install.hidden=false});install?.addEventListener('click',async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;install.hidden=true});
}
