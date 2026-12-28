import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync as r} from 'node:fs';
const css=r('desk.css','utf8'),view=r('desk-views.mjs','utf8'),app=r('app.mjs','utf8');
const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const x=[lum(a),lum(b)].sort((a,b)=>a-b);return (x[1]+.05)/(x[0]+.05)};
test('Paper Chamber original non-data art stays hidden from accessibility and pauses offscreen document',()=>{
 assert.match(view,/class="paper-chamber" aria-hidden="true"/);assert.match(view,/DESK OBJECT \/ ART ONLY/);assert.match(css,/data-decorative-paused=true.*animation-play-state:paused/);assert.match(app,/document.body.dataset.decorativePaused=String\(document.hidden\)/);
});
test('paper palette text and control boundaries over the actual paper surfaces',()=>{
 for(const matcher of [/:root\{([^}]+)\}/g,/html\[data-theme=light\]\{([^}]+)\}/g]){
  const s=[...css.matchAll(matcher)].filter(x=>x[1].includes('--ink:')).at(-1)[1];
  const t=Object.fromEntries([...s.matchAll(/--([\w-]+):(#\w+)/g)].map(x=>[x[1],x[2]]));
  for(const f of ['ink','muted','green','orange','red','control-edge'])for(const b of ['panel','rail','bg'])assert(ratio(t[f],t[b])>=(f==='control-edge'?3:4.5),f+'/'+b);
 }
});
test('original art is responsive, local content-addressed, signed by build and offscreen guarded',()=>{
 const files=['art/bot-480-1b9f018156b1.webp','art/bot-960-3b02bc86e7ed.webp'],build=r('scripts/build.mjs','utf8');
 for(const file of files){assert(view.includes(file));assert(build.includes(file));assert(r(file).length<65000);}
 assert.match(view,/title==='Understand the mechanics\.'/);assert.match(app,/artObserver\?\.disconnect\(\)/);assert.match(css,/paper-exhibit\[data-art-visible=false\]/);
});
