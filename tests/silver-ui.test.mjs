import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const css=readFileSync('desk.css','utf8');
const tokens=Object.fromEntries([...css.matchAll(/html\[data-theme=light\]\{([^}]+)\}/g)].flatMap(m=>[...m[1].matchAll(/(--[\w-]+):#([0-9a-f]{6})(?![0-9a-f])/gi)].map(v=>[v[1],v[2]])));
const lum=(x)=>x.match(/../g).map(a=>parseInt(a,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test('Silver theme final effective surface tokens have text and control edge contrast',()=>{for(const bg of ['--bg','--panel','--card']){for(const fg of ['--ink','--muted','--green','--orange','--red'])assert.ok(contrast(tokens[fg],tokens[bg])>=4.5,fg+' '+bg);assert.ok(contrast(tokens['--control-edge'],tokens[bg])>=3,bg)}});
test('UI-only chrome uses new local radius, responsive compact headings and retains touch contract',()=>{assert.match(css,/:where\(\.stat,\.panel\)\{border-radius:14px\}/);assert.match(css,/button\{[^}]+min-height:44px/);assert.match(css,/@media\(max-width:420px\)\{\.hero\{/);assert.match(css,/font-variant-numeric:tabular-nums/)});
