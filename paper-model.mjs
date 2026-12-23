/** Deterministic educational simulation. No broker, keys, or market provider. */
export const SYMBOLS=[['NVDA','Semiconductors',14280],['AAPL','Consumer tech',23420],['MSFT','Software',42910],['AMD','Semiconductors',12850],['TSLA','Automotive',26870],['SPY','US market ETF',60050],['QQQ','Tech ETF',52130]];
export const START=10_000_000, KEY='bot-trader-demo-v1';
export const money=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function candles(symbol,step=47){const i=SYMBOLS.findIndex(s=>s[0]===symbol);if(i<0)throw Error('Unknown sample instrument');const base=SYMBOLS[i][2];let prev=base;return Array.from({length:Math.max(1,Math.min(96,step+1))},(_,n)=>{const drift=Math.round(base*(Math.sin((n+i*5)/7)*.012+Math.sin(n*1.7+i)*.004+n*.00012));const close=base+drift,open=prev,spread=20+((n*13+i*7)%76);prev=close;return{n,open,close,high:Math.max(open,close)+spread,low:Math.min(open,close)-spread,volume:1000+(n*379+i*841)%8000}})}
export function quote(symbol,step=47){const i=SYMBOLS.findIndex(s=>s[0]===symbol);if(i<0||!int(step,0,95))throw Error('Invalid sample instrument or bar');const base=SYMBOLS[i][2];return base+Math.round(base*(Math.sin((step+i*5)/7)*.012+Math.sin(step*1.7+i)*.004+step*.00012));}
export const allocate=(cost,qty,total)=>Number(BigInt(cost)*BigInt(qty)/BigInt(total));
export const fresh=()=>({schema:1,revision:0,cash:START,positions:[],ledger:[],step:47});
export function validate(s){
 if(!s||s.schema!==1||!int(s.revision,0,1e9)||!int(s.cash,0,1e13)||!int(s.step,0,95)||!Array.isArray(s.positions)||!Array.isArray(s.ledger)||s.positions.length>SYMBOLS.length||s.ledger.length>1000||s.revision<s.ledger.length)throw Error('Invalid local simulation data');
 const ids=new Set();for(const p of s.positions){if(!p||!SYMBOLS.some(x=>x[0]===p.symbol)||ids.has(p.symbol)||!int(p.qty,1,10000)||!int(p.cost,1,1e13))throw Error('Invalid simulated position');ids.add(p.symbol)}
 // Reconstruct deterministic historical cash and cost bases, not just shape.
 // A manually altered or impossible snapshot is not trusted for trading math.
 let cash=START;const positions=new Map();
 for(let i=s.ledger.length-1;i>=0;i--){
  const row=s.ledger[i];
  if(!row||!SYMBOLS.some(x=>x[0]===row.symbol)||!['BUY','SELL'].includes(row.side)||!int(row.qty,1,10000)||!int(row.price,1,1e8)||!int(row.pnl,-1e13,1e13)||!int(row.step,0,95)||row.price!==quote(row.symbol,row.step))throw Error('Invalid simulation record');
  const amount=row.price*row.qty,old=positions.get(row.symbol);
  if(row.side==='BUY'){
   if(row.pnl!==0||amount>cash||(old?.qty??0)+row.qty>10000)throw Error('Impossible simulated purchase');cash-=amount;
   positions.set(row.symbol,{symbol:row.symbol,qty:(old?.qty??0)+row.qty,cost:(old?.cost??0)+amount});
  }else{
   if(!old||row.qty>old.qty)throw Error('Impossible simulated sale');
   const allocated=row.qty===old.qty?old.cost:allocate(old.cost,row.qty,old.qty);
   if(row.pnl!==amount-allocated)throw Error('Simulation realized P/L does not reconcile');cash+=amount;
   if(row.qty===old.qty)positions.delete(row.symbol);else positions.set(row.symbol,{symbol:row.symbol,qty:old.qty-row.qty,cost:old.cost-allocated});
  }
  if(!int(cash,0,1e13))throw Error('Simulation cash out of bounds');
 }
 if(cash!==s.cash||positions.size!==s.positions.length||s.positions.some(p=>{const v=positions.get(p.symbol);return !v||v.qty!==p.qty||v.cost!==p.cost}))throw Error('Simulation snapshot does not reconcile with its ledger');
 return s;
}
export function equity(s){return s.cash+s.positions.reduce((sum,p)=>sum+p.qty*quote(p.symbol,s.step),0)}
export function order(s,{symbol,side,qty,stop}){validate(s);if(!SYMBOLS.some(x=>x[0]===symbol)||!['BUY','SELL'].includes(side)||!int(qty,1,10000))throw Error('Enter a whole quantity between 1 and 10,000');const price=quote(symbol,s.step),amount=price*qty;const old=s.positions.find(p=>p.symbol===symbol);let positions=s.positions.map(p=>({...p})),cash=s.cash,pnl=0;
 if(side==='BUY'){if(!int(stop,1,price-1))throw Error('For this long-only exercise, enter a simulated stop below the sample price');if((price-stop)*qty>Math.floor(equity(s)*.005))throw Error('Simulation risk rule: stop-distance loss exceeds 0.5% of sample equity');if(amount>cash)throw Error('Insufficient simulated cash');if((old?.qty||0)+qty>10000)throw Error('Simulation position limit reached');cash-=amount;if(old){const p=positions.find(x=>x.symbol===symbol);p.qty+=qty;p.cost+=amount}else positions.push({symbol,qty,cost:amount})}
 else{if(!old||qty>old.qty)throw Error('You can only sell shares held in this simulated long-only portfolio');const allocated=qty===old.qty?old.cost:allocate(old.cost,qty,old.qty);pnl=amount-allocated;cash+=amount;if(qty===old.qty)positions=positions.filter(x=>x.symbol!==symbol);else{const p=positions.find(x=>x.symbol===symbol);p.qty-=qty;p.cost-=allocated}}
 if(s.ledger.length>=1000)throw Error('Simulation history is full; export or start a new clearly labelled sample workspace');return validate({...s,revision:s.revision+1,cash,positions,ledger:[{symbol,side,qty,price,pnl,step:s.step},...s.ledger]})}
export function scenario(s,step){validate(s);if(!int(step,0,95))throw Error('Invalid sample replay step');return {...s,step,revision:s.revision+1}}
export function analysis(symbol,step){const bars=candles(symbol,step),last=bars.at(-1),first=bars[Math.max(0,bars.length-12)],momentum=(last.close-first.close)/first.close,range=last.high-last.low;return [{name:'Price analyst',signal:momentum>0?'UPWARD SAMPLE':'DOWNWARD SAMPLE',detail:'The last '+Math.min(12,bars.length)+' synthetic bars moved '+(momentum*100).toFixed(2)+'%. This is a calculated observation, not a forecast.'},{name:'Research analyst',signal:'FIXTURE ONLY',detail:'The sector label is illustrative. No company filings, current prices, news or outside research are used.'},{name:'Risk arbiter',signal:'MANUAL REVIEW',detail:'Sample bar range '+money(range)+'. Orders are simulated manually and checked against cash, position size and the training risk rule.'}]}
export function readWorkspace(storage=localStorage){
 let raw;try{raw=storage.getItem(KEY)}catch{throw Error('Local simulation storage is unavailable. Nothing has been overwritten.')}
 try{return raw===null?{state:fresh(),raw:null}:{state:validate(JSON.parse(raw)),raw}}
 catch{const error=Error('Local simulation data did not validate. The original is preserved. Export the original record or explicitly create a fresh simulated workspace.');error.recoveryRaw=raw;throw error}
}
export async function recoverWorkspace(expectedRaw,storage=localStorage){
 if(typeof expectedRaw!=='string'||!navigator.locks)throw Error('Cannot safely recover unavailable storage');
 return navigator.locks.request(KEY,async()=>{
  if(storage.getItem(KEY)!==expectedRaw)throw Error('Local simulation changed in another tab; no reset performed.');
  const key=KEY+'-recovery-'+crypto.randomUUID();
  storage.setItem(key,expectedRaw);
  if(storage.getItem(key)!==expectedRaw)throw Error('Could not verify original recovery backup; no reset performed.');
  const state=fresh(),raw=JSON.stringify(state);storage.setItem(KEY,raw);
  return{state,raw,recoveryKey:key};
 });
}
export async function commit(previous,make,storage=localStorage){if(!navigator.locks)throw Error('Safe simulated writes require browser Web Locks');return navigator.locks.request(KEY,async()=>{const current=readWorkspace(storage);if(current.raw!==previous.raw)throw Error('Another tab changed this simulation. Reload before submitting.');const next=validate(make(current.state));const raw=JSON.stringify(next);storage.setItem(KEY,raw);return{state:next,raw}})}
