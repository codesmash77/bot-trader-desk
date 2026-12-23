const build=document.querySelector('meta[name=desk-build]')?.content,valid=v=>typeof v==='string'&&/^[a-f0-9]{20}$/.test(v);
const promiseTimeout=(p,ms)=>Promise.race([p,new Promise(resolve=>setTimeout(()=>resolve(null),ms))]);
const ask=(w)=>new Promise(resolve=>{if(!w)return resolve(null);const ch=new MessageChannel(),t=setTimeout(()=>{ch.port1.close();resolve(null)},3000);ch.port1.onmessage=e=>{clearTimeout(t);ch.port1.close();resolve(valid(e.data?.build)?e.data.build:null)};try{w.postMessage({type:'VERSION'},[ch.port2])}catch{clearTimeout(t);resolve(null)}});
export function initUpdate({safe,save,status}){
 if(!('serviceWorker'in navigator)||!valid(build)){status('Offline support unavailable');return}
 const id=crypto.randomUUID();let prior=null;try{prior=JSON.parse(sessionStorage.getItem('paper-desk-handoff')||'null');sessionStorage.removeItem('paper-desk-handoff')}catch{}
 let reg,busy=false,reloading=false,activity=Date.now()-3000,installPrompt=null;
 const visible=()=>!document.hidden&&navigator.onLine;
 const eligible=()=>visible()&&safe()&&Date.now()-activity>1800;
 const hello=()=>navigator.serviceWorker.controller?.postMessage({type:'HELLO',build,id,replaces:prior?.id});
 async function check(){if(busy||reloading||!reg||!visible()){if(!navigator.onLine)status('Offline · simulation available');return}busy=true;
  try{await promiseTimeout(reg.update().catch(()=>null),8000);if(!visible())return;const res=await fetch('/release.json',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(6500)});if(!res.ok)throw Error();const raw=await res.text();if(raw.length>512)throw Error();const published=JSON.parse(raw).build;if(!valid(published))throw Error();hello();const controller=navigator.serviceWorker.controller;const active=await ask(controller||reg.active);
   if(!controller&&reg.active?.state==='activated'&&active===published&&active===build&&!reg.waiting&&!reg.installing){status('Verified offline package · attaching when idle');if(!eligible())return;save();if(!eligible())return;const k='paper-desk-acquire',now=Date.now();try{const p=JSON.parse(sessionStorage.getItem(k)||'null');if(p?.build===build&&(p.count>=3||now-p.at<5000))return;sessionStorage.setItem(k,JSON.stringify({build,count:p?.build===build?p.count+1:1,at:now}))}catch{return}reloading=true;location.reload();return}
   if(reg.waiting&&await ask(reg.waiting)===published){status('Verified update ready · refresh when idle');if(eligible())reg.waiting?.postMessage({type:'ACTIVATE',build:published});return}
   if(active===published&&active!==build){status('New build ready · finish current simulation');if(!eligible())return;save();if(!eligible())return;try{sessionStorage.setItem('paper-desk-handoff',JSON.stringify({id,build}))}catch{return}reloading=true;location.reload();return}
   status(active===build&&published===build?'Up to date · offline ready':'Verifying offline package…');
  }catch{status('Update check deferred · retrying automatically')}finally{busy=false}
 }
 document.querySelector('#check-update')?.addEventListener('click',()=>void check());
 navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(r=>{reg=r;hello();check();void navigator.serviceWorker.ready.then(()=>{check();setTimeout(check,2500)});r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',check));setInterval(check,15000)}).catch(()=>status('Offline installation unavailable'));
 navigator.serviceWorker.addEventListener('controllerchange',()=>{hello();check()});
 for(const e of ['online','focus','pageshow'])addEventListener(e,check);
 document.addEventListener('visibilitychange',()=>{if(visible()){hello();check()}});
 for(const e of ['pointerdown','keydown','input'])document.addEventListener(e,()=>activity=Date.now(),{passive:true});
 addEventListener('offline',()=>status('Offline · simulation available'));
 addEventListener('pagehide',e=>{if(!e.persisted)navigator.serviceWorker.controller?.postMessage({type:'RELEASE',id})});
 const install=document.querySelector('#install');addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;install.hidden=false});install?.addEventListener('click',async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;install.hidden=true});
}
