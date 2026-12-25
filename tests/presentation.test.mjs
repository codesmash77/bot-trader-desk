import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {globalView} from '../global-view.mjs';
import {INSTRUMENTS} from '../global-markets.mjs';
import {updateIndicator} from '../update-presentation.mjs';
const css=readFileSync('desk.css','utf8'),html=readFileSync('index.html','utf8'),app=readFileSync('app.mjs','utf8');
const luminance=c=>c.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
test('light comparison graphics and essential control edges use readable theme-local colors',()=>{
 for(const edge of ['607566','087148','6843b5','945919']){
  assert(css.includes('#'+edge));
  for(const bg of ['fafcff','edf1f7','e1e9f5','e7edf7'])assert(ratio(edge,bg)>=3,edge+' / '+bg);
 }
 for(const [bg,fg] of [['fafcff','43536b'],['fafcff','047852'],['fafcff','af2946'],['e1e9f5','182547']])assert(ratio(bg,fg)>=4.5,bg+'/'+fg);
 const state={q:'',country:'',kind:'',watchOnly:false,compare:INSTRUMENTS.slice(0,3).map(i=>i.id)};
 const view=globalView(state,[]);
 for(const n of [0,1,2]){
  assert.match(view,new RegExp('class="series-'+n+'" fill="none" stroke="#[a-f0-9]+"'));
  assert.match(css,new RegExp('html\\[data-theme=light\\] \\.global-compare \\.series-'+n+'\\{stroke:var\\(--comparison-'+n+'\\)\\}'));
  assert.match(css,new RegExp('html\\[data-theme=light\\] \\.global-legend \\.legend-'+n+'\\{background:var\\(--comparison-'+n+'\\)\\}'));
 }
 assert.match(view,/fabricated educational value/);
});
test('responsive navigation keeps all six links, minimum hit target, explicit 3-column mobile layout',()=>{
 const nav=html.match(/<nav id="nav"[^>]*>(.*?)<\/nav>/s)[1];
 assert.equal([...nav.matchAll(/<a href="#(.*?)"/g)].length,6);
 assert.match(css,/\.top nav a\{min-width:44px\}/);
 assert.match(css,/\.top nav\{display:grid;grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/);
 assert.match(css,/\.top nav\{grid-template-columns:repeat\(3,minmax\(0,1fr\)\)\}\.top nav a\{font-size:\.78rem;min-height:44px;min-width:44px\}/);
});
test('compact update disclosure is initially closed; honest status labels and existing manual check retained',()=>{
 assert.match(html,/<details class="update-control"><summary>Updates <span id="update-indicator" role="status" aria-live="polite">Preparing<\/span>/);
 assert.match(html,/<p id="update">Preparing offline workspace…<\/p><button id="check-update" type="button">Check updates<\/button>/);
 assert.deepEqual(updateIndicator('Up to date · offline ready'),{label:'Current',tone:'ready'});
 assert.equal(updateIndicator('New build ready · finish current simulation').label,'Pending');
 assert.equal(updateIndicator('Verified update ready · refresh when idle').label,'Pending');
 assert.equal(updateIndicator('Offline · simulation available').label,'Offline');
 assert.equal(updateIndicator('Update check deferred · retrying automatically').label,'Deferred');
 assert.equal(updateIndicator('Unknown').label,'Checking');
 assert.match(app,/initUpdate\(\{safe:\(\)=>!busy&&!readError&&!draftDirty&&!playing&&!dialog.open/);
});
test('logo full on first mount independent of OS, gentle/pause explicitly selected, restart defaults full',()=>{
 assert.match(app,/let explicitLogoPause=false,gentleLogo=false/);
 assert.match(app,/dataset.logoMode=gentleLogo\?'gentle':'full'/);
 assert.match(app,/if\(showFeedback\)gentleLogo=false/);
 assert.match(app,/gentleToggle.addEventListener\('click',\(\)=>\{gentleLogo=!gentleLogo;restartLogo\(false\)\}\)/);
 assert.match(css,/\.brand\[data-logo-mode=gentle\] \.rank-mark\{animation:rank-frame-gentle/);
 assert.doesNotMatch(css,/@media\(prefers-reduced-motion:reduce\)\{\.brand \.rank-mark/);
 assert.match(css,/\.brand\[data-logo-paused=true\] \.rank-mark/);
 assert.match(html,/<button id="gentle-logo-motion" type="button" aria-pressed="false">Gentle logo motion<\/button>/);
});
