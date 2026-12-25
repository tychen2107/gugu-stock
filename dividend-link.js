const prefix='gugu-confirmed-dividends-v1:', enable='gugu-confirmed-dividends-enabled-v1:';
const source='gugu-confirmed-dividends-approved-v1:';
export function dividendIdentity(user){
  const id=user?.providerData?.find(p=>p.providerId==='google.com')?.uid;
  return typeof user?.uid==='string'&&typeof id==='string'&&/^[0-9]{1,80}$/.test(id)?id:null;
}
function iso(roc){
  if(typeof roc!=='string')return null;
  const p=/^(\d{3})\/(\d{2})\/(\d{2})$/.exec(roc);
  if(!p||p[1]==='000')return null;
  const y=Number(p[1])+1911,m=Number(p[2]),d=Number(p[3]);
  const when=new Date(Date.UTC(y,m-1,d));
  return when.getUTCFullYear()===y&&when.getUTCMonth()===m-1&&when.getUTCDate()===d?y+'-'+p[2]+'-'+p[3]:null;
}
export function confirmedDividends(trades,today){
  if(!Array.isArray(trades)||!iso(today))return null;
  const rows=new Map();
  for(const t of trades){
    if(t?.type!=='div'||typeof t.id!=='string'||t.id.length===0||t.id.length>128||typeof t.amount!=='number'||!Number.isFinite(t.amount)||t.amount<=0||t.amount>Number.MAX_SAFE_INTEGER/100)continue;
    const cents=Math.round(t.amount*100);
    if(Math.abs(t.amount*100-cents)>1e-6)continue;
    const date=iso(t.date);
    if(date===null||t.date>today)continue;
    const label=typeof t.code==='string'&&/^[A-Z0-9]{1,12}$/i.test(t.code)?('股息・'+t.code):'股息';
    rows.set(t.id,{id:t.id,date,netTwd:cents/100,label});
  }
  return [...rows.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
export function publishDividends({user,trades,today,revision},storage){
  const id=dividendIdentity(user);
  if(!id||!Number.isSafeInteger(revision)||revision<0)return false;
  try{
    if(storage.getItem(enable+id)!=='1'||storage.getItem(source+id)!=='1')return false;
    const rows=confirmedDividends(trades,today);
    if(!rows)return false;
    const key=prefix+id,old=storage.getItem(key);
    let prior;try{prior=old&&JSON.parse(old);}catch{}
    // A paused tab with a superseded server revision must not roll projection back.
    if(prior?.version===1&&prior.revision>revision)return false;
    const next=JSON.stringify({version:1,revision,rows});
    if(old!==next)storage.setItem(key,next);
    return true;
  }catch{return false;}
}
export function isDividendLinkSetting(event,user){
  const id=dividendIdentity(user);
  return !!id&&(event.key===null||event.key===enable+id||event.key===source+id);
}
export function dividendApproval(user,storage,approved){
  const id=dividendIdentity(user);
  if(!id)return false;
  if(approved===true)storage.setItem(source+id,'1');
  if(approved===false){storage.removeItem(source+id);clearDividends(user,storage);}
  return storage.getItem(source+id)==='1';
}
export function clearDividends(user,storage){
  const id=dividendIdentity(user);
  if(id)storage.removeItem(prefix+id);
}

// Separate opt-in, aggregates only; day-level sharing requires new opt-in on both sides. No transaction IDs, tickers, accounts or positions.
const tradePrefix='gugu-trade-summary-v1:', tradeEnable='gugu-trade-summary-enabled-v1:', tradeSource='gugu-trade-summary-approved-v1:';
const tradeDailyEnable='gugu-trade-daily-enabled-v1:',tradeDailySource='gugu-trade-daily-approved-v1:';
function tradeTotals(trades,today,field){
  if(!Array.isArray(trades)||!iso(today))return [];
  const totals=new Map();
  for(const t of trades){
    if(!t||!['buy','sell'].includes(t.type)||!iso(t.date)||t.date>today)continue;
    const raw=t.settlement??(t.type==='sell'?t.amount-t.fee-t.tax:t.amount+t.fee);
    if(typeof raw!=='number'||!Number.isFinite(raw)||raw<0||raw>Number.MAX_SAFE_INTEGER/100)continue;
    const period=field==='day'?iso(t.date):iso(t.date).slice(0,7),row=totals.get(period)??{[field]:period,buyCents:0,sellCents:0};
    const key=t.type==='buy'?'buyCents':'sellCents';
    row[key]+=Math.round(raw*100);
    if(!Number.isSafeInteger(row[key]))throw Error('交易總額超過安全計算範圍。');
    totals.set(period,row);
  }
  return [...totals.values()].sort((a,b)=>a[field].localeCompare(b[field]));
}
export function monthlyTradeTotals(trades,today){return tradeTotals(trades,today,'month')}
export function dailyTradeTotals(trades,today){return tradeTotals(trades,today,'day')}
export function tradeSummaryApproval(user,storage,approved){
 const id=dividendIdentity(user);if(!id)return false;
 if(approved===true)storage.setItem(tradeSource+id,'1');
 if(approved===false){storage.removeItem(tradeSource+id);storage.removeItem(tradeDailySource+id);clearTradeSummary(user,storage);}
 return storage.getItem(tradeSource+id)==='1';
}
export function tradeDailyApproval(user,storage,approved){
 const id=dividendIdentity(user);if(!id)return false;
 if(approved===true&&storage.getItem(tradeSource+id)==='1')storage.setItem(tradeDailySource+id,'1');
 if(approved===false)storage.removeItem(tradeDailySource+id);
 return storage.getItem(tradeSource+id)==='1'&&storage.getItem(tradeDailySource+id)==='1';
}
export function clearTradeSummary(user,storage){const id=dividendIdentity(user);if(id)storage.removeItem(tradePrefix+id);}
export function isTradeSummarySetting(event,user){const id=dividendIdentity(user);return !!id&&(event.key===null||event.key===tradeEnable+id||event.key===tradeSource+id||event.key===tradeDailyEnable+id||event.key===tradeDailySource+id);}
export function publishTradeSummary({user,trades,today,revision},storage){
 const id=dividendIdentity(user);if(!id||!Number.isSafeInteger(revision)||revision<0)return false;
 try{
  if(storage.getItem(tradeEnable+id)!=='1'||storage.getItem(tradeSource+id)!=='1'){clearTradeSummary(user,storage);return false;}
  const key=tradePrefix+id,old=storage.getItem(key);let prior;try{prior=JSON.parse(old);}catch{}
  if(prior?.version===1&&prior.revision>revision)return false;
  const shareDays=storage.getItem(tradeDailyEnable+id)==='1'&&tradeDailyApproval(user,storage);
  const next=JSON.stringify({version:1,revision,months:monthlyTradeTotals(trades,today),...(shareDays?{days:dailyTradeTotals(trades,today)}:{})});
  if(old!==next)storage.setItem(key,next);return true;
 }catch{return false;}
}
