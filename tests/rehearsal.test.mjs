import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{terminal}from'../desk-views.mjs';import{createHash}from'node:crypto';
const f=n=>readFileSync(n,'utf8'),hash=n=>createHash('sha256').update(readFileSync(n)).digest('hex');
test('Rehearsal scene retains real paper terminal form, current symbol and safety language',()=>{
 const s={positions:[],ledger:[],cash:1000000,step:0};const v=terminal(s,'AAPL',{side:'BUY',qty:'1',stop:'1'},false,0);
 assert.match(v,/The Rehearsal\./);assert.match(v,/Synthetic quotes and simulated orders only/);assert.match(v,/No broker connection/);
 for(const name of ['symbol','order-form','side','qty','stop','reset-ticket','chart','analyze'])assert.match(v,new RegExp('id="'+name+'"'));
 assert.match(v,/No leverage, no actual orders/);assert.doesNotMatch(v,/live order|broker login/i);
});
test('The ornamental scene is local, signed and persistent across desk render, no real data signal',()=>{
 const c=f('desk.css'),a=f('app.mjs'),svg=f('rehearsal-fold.svg'),build=f('scripts/build.mjs');
 assert.match(c,/#desk\[data-route=terminal\]::before\{/);assert.match(c,/pointer-events:none/);assert.match(c,/#desk\[data-scene-paused=true\]::before\{animation-play-state:paused\}/);assert.match(a,/document.hidden\|\|box.top\+220<0/);assert.match(build,/'rehearsal-fold.svg'/);
 assert.doesNotMatch(svg,/<script|<image|href=|<foreignObject/i);assert.match(c,/min-height:44px/);
});
test('Only first party decorative year removed, attribution and paper terms retained',()=>{
 const h=f('index.html'),a=f('app.mjs');assert.doesNotMatch(h,/© 2026/);assert.doesNotMatch(a,/© 2026/);assert.match(h,/© <a[^>]+github.com\/codesmash77/);assert.match(a,/© codesmash77\./);assert.match(a,/not financial advice/);
});
