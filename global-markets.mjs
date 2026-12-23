// Curated identifiers, illustrative regular hours only; no licensed prices or source calls.
export const VENUES=Object.freeze({
 NSE:['India','INR','Asia/Kolkata','09:15–15:30','National Stock Exchange'],
 BSE:['India','INR','Asia/Kolkata','09:15–15:30','BSE'],
 KRX:['South Korea','KRW','Asia/Seoul','09:00–15:30','Korea Exchange · KOSPI'],
 KOSDAQ:['South Korea','KRW','Asia/Seoul','09:00–15:30','Korea Exchange · KOSDAQ'],
 NASDAQ:['United States','USD','America/New_York','09:30–16:00','Nasdaq'],
 NYSE:['United States','USD','America/New_York','09:30–16:00','NYSE'],
 NYSEARCA:['United States','USD','America/New_York','09:30–16:00','NYSE Arca'],
 INDEXUS:['United States','USD','America/New_York','Underlying hours vary','US benchmarks'],
 DFM:['United Arab Emirates','AED','Asia/Dubai','10:00–15:00','Dubai Financial Market'],
 ADX:['United Arab Emirates','AED','Asia/Dubai','10:00–15:00','Abu Dhabi Securities Exchange'],
 TSE:['Japan','JPY','Asia/Tokyo','09:00–11:30 / 12:30–15:30','Tokyo Stock Exchange'],
 HKEX:['Hong Kong','HKD','Asia/Hong_Kong','09:30–12:00 / 13:00–16:00','Hong Kong Exchange'],
 LSE:['United Kingdom','GBP','Europe/London','08:00–16:30','London Stock Exchange'],
 XETRA:['Germany','EUR','Europe/Berlin','09:00–17:30','Xetra'],
 EURONEXT:['France','EUR','Europe/Paris','09:00–17:30','Euronext Paris'],
 CRYPTO:['Global','USD','UTC','24h indicative','Crypto reference pairs']
});
const rows=[
 ['BSE','SENSEX','BSE Sensex','Benchmark','index',10000],['NSE','NIFTY50','Nifty 50','Benchmark','index',10000],['NSE','NIFTYBANK','Nifty Bank','Benchmark','index',10000],
 ['NSE','RELIANCE','Reliance Industries','Energy','equity',950],['NSE','TCS','Tata Consultancy Services','Technology','equity',450],['NSE','INFY','Infosys','Technology','equity',650],['NSE','HDFCBANK','HDFC Bank','Financials','equity',1100],['NSE','ICICIBANK','ICICI Bank','Financials','equity',590],['NSE','SBIN','State Bank of India','Financials','equity',370],['NSE','ITC','ITC','Consumer','equity',280],['NSE','BHARTIARTL','Bharti Airtel','Telecom','equity',910],
 ['BSE','500325','Reliance Industries','Energy','equity',950,'RELIANCE'],['BSE','532540','Tata Consultancy Services','Technology','equity',450,'TCS'],['BSE','500209','Infosys','Technology','equity',650,'INFY'],['BSE','500180','HDFC Bank','Financials','equity',1100,'HDFCBANK'],
 ['KRX','KOSPI','KOSPI Composite','Benchmark','index',1000],['KRX','KOSPI200','KOSPI 200','Benchmark','index',100],['KOSDAQ','KOSDAQ','KOSDAQ Composite','Benchmark','index',1000],['KRX','005930','Samsung Electronics','Technology','equity',35000],['KRX','000660','SK Hynix','Semiconductors','equity',58000],['KRX','005380','Hyundai Motor','Automotive','equity',90000],['KRX','035420','NAVER','Technology','equity',75000],['KOSDAQ','247540','EcoPro BM','Materials','equity',30000],['KOSDAQ','086520','EcoPro','Materials','equity',25000],
 ['INDEXUS','SP500','S&P 500','Benchmark','index',1000,'SPX'],['INDEXUS','NDX','Nasdaq 100','Benchmark','index',1000],['INDEXUS','DJIA','Dow Jones Industrial Average','Benchmark','index',10000],
 ['NASDAQ','NVDA','NVIDIA','Semiconductors','equity',100],['NASDAQ','AAPL','Apple','Technology','equity',100],['NASDAQ','MSFT','Microsoft','Software','equity',100],['NASDAQ','AMD','AMD','Semiconductors','equity',100],['NASDAQ','TSLA','Tesla','Automotive','equity',100],['NYSE','JPM','JPMorgan Chase','Financials','equity',100],['NYSE','XOM','Exxon Mobil','Energy','equity',100],['NYSEARCA','SPY','SPDR S&P 500 ETF','ETF','etf',100],['NASDAQ','QQQ','Invesco QQQ','ETF','etf',100],
 ['DFM','DFMGI','DFM General Index','Benchmark','index',1000],['DFM','EMAAR','Emaar Properties','Real estate','equity',5],['DFM','DIB','Dubai Islamic Bank','Financials','equity',5],['DFM','DEWA','Dubai Electricity and Water Authority','Utilities','equity',5],['ADX','FTSEADX','FTSE ADX General Index','Benchmark','index',1000],['ADX','FAB','First Abu Dhabi Bank','Financials','equity',5],['ADX','ALDAR','Aldar Properties','Real estate','equity',5],
 ['TSE','NIKKEI225','Nikkei 225','Benchmark','index',10000],['TSE','TOPIX','TOPIX','Benchmark','index',1000],['TSE','7203','Toyota Motor','Automotive','equity',1000],['TSE','6758','Sony Group','Technology','equity',1000],['TSE','9984','SoftBank Group','Technology','equity',1000],
 ['HKEX','HSI','Hang Seng Index','Benchmark','index',10000],['HKEX','0700','Tencent','Technology','equity',100],['HKEX','9988','Alibaba Group','Consumer','equity',100],['HKEX','0005','HSBC Holdings','Financials','equity',100],
 ['LSE','FTSE100','FTSE 100','Benchmark','index',1000],['LSE','SHEL','Shell','Energy','equity',10],['LSE','AZN','AstraZeneca','Healthcare','equity',10],['LSE','HSBA','HSBC Holdings','Financials','equity',10],
 ['XETRA','DAX','DAX','Benchmark','index',1000],['XETRA','SAP','SAP','Software','equity',100],['XETRA','SIE','Siemens','Industrials','equity',100],['EURONEXT','CAC40','CAC 40','Benchmark','index',1000],['EURONEXT','MC','LVMH','Consumer','equity',100],['EURONEXT','AIR','Airbus','Industrials','equity',100],
 ['CRYPTO','BTC-USD','Bitcoin / USD','Digital assets','crypto',1000],['CRYPTO','ETH-USD','Ether / USD','Digital assets','crypto',100],['CRYPTO','SOL-USD','Solana / USD','Digital assets','crypto',10]
];
export const INSTRUMENTS=Object.freeze(rows.map(([venue,symbol,name,sector,kind,base,alias=''])=>{const [country,currency,timezone,session,venueName]=VENUES[venue];return Object.freeze({id:venue+':'+symbol,venue,symbol,name,sector,kind,base,alias,country,currency,timezone,session,venueName,priceUnit:kind==='index'?'pts':currency,execution:false})}));
export const BY_ID=new Map(INSTRUMENTS.map(i=>[i.id,i]));
export const WATCH_KEY='paper-desk-global-watch-v1';
export const DEFAULT_WATCH=['BSE:SENSEX','NSE:NIFTY50','KRX:KOSPI','KOSDAQ:KOSDAQ','INDEXUS:SP500','DFM:DFMGI'];
export function searchRegistry(query='',country='',kind='',watchOnly=false,watch=[]){const q=String(query).trim().toLowerCase().split(/\s+/).filter(Boolean);return INSTRUMENTS.filter(i=>(!country||i.country===country)&&(!kind||i.kind===kind)&&(!watchOnly||watch.includes(i.id))&&q.every(k=>[i.id,i.name,i.alias,i.country,i.sector,i.kind,i.venueName,i.currency].join(' ').toLowerCase().includes(k)))}
export const validWatch=value=>Array.isArray(value)&&value.length<=INSTRUMENTS.length&&new Set(value).size===value.length&&value.every(id=>BY_ID.has(id));
export function readWatch(storage=localStorage){try{const raw=storage.getItem(WATCH_KEY);if(raw===null)return [...DEFAULT_WATCH];const list=JSON.parse(raw);if(!validWatch(list))throw Error('Invalid watchlist');return list}catch{return null}}
export async function toggleWatch(id,storage=localStorage,locks=navigator.locks){if(!BY_ID.has(id)||!locks)throw Error('Watchlist storage unavailable');return locks.request(WATCH_KEY,()=>{const latest=readWatch(storage);if(!latest)throw Error('Stored watchlist is invalid; original retained');const list=latest.includes(id)?latest.filter(i=>i!==id):[...latest,id];storage.setItem(WATCH_KEY,JSON.stringify(list));return list})}
// Provider contract: public only supports deterministic fixtures. No automatic fallback from live to synthetic.
export const fixtureProvider=Object.freeze({id:'fixture-v1',mode:'synthetic demo',quote(id,bar=47){const i=BY_ID.get(id);if(!i||!Number.isInteger(bar)||bar<0||bar>=96)throw Error('Unknown instrument or sample bar');const n=INSTRUMENTS.indexOf(i),base=i.base,change=Math.sin((bar+n)/8)*.035+Math.cos(bar*1.4+n)*.008+bar*.0001;return Object.freeze({instrumentId:id,mode:'synthetic demo',provider:'fixture-v1',value:base*(1+change),changePct:100*change,unit:i.priceUnit,asOf:new Date(Date.UTC(2000,0,1,0,bar)).toISOString(),bar})}});
export function formatQuote(q){const i=BY_ID.get(q.instrumentId);if(!i||q.mode!=='synthetic demo'||q.provider!=='fixture-v1'||q.unit!==i.priceUnit||!Number.isFinite(q.value))throw Error('Unverified quote');return q.unit==='pts'?new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(q.value)+' pts':new Intl.NumberFormat('en-US',{style:'currency',currency:q.unit,currencyDisplay:'code'}).format(q.value)}
export function comparisonSeries(id){return Array.from({length:48},(_,bar)=>fixtureProvider.quote(id,bar).value).map((v,_,vs)=>(v/vs[0])*100)}
