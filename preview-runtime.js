/* Anonymous hosted preview only: simulate bid tracking in this browser, never a staff account.
   The build supplies NHAPreviewConfig before this classic script. */
(() => {
  'use strict';
  const config = window.NHAPreviewConfig;
  const originalFetch = window.fetch;
  const pageURL = new URL(window.location.href);
  const origin = pageURL.origin;
  const apiPath = 'hemp-supply-trade-map/api/';
  // A project Pages site lives below its repository path. Resolve the simulated
  // API beside this runtime script, rather than assuming the origin's root.
  const prefix = (() => {
    try {
      const src = typeof document!=='undefined' ? document.currentScript?.src : null;
      if (typeof src==='string' && src.trim()) {
        const scriptURL = new URL(src,pageURL);
        if (scriptURL.origin===origin) return new URL(apiPath,new URL('.',scriptURL)).pathname;
      }
    } catch {}
    // Optional build fallback for inline/otherwise unidentifiable scripts. A
    // foreign origin or an unrelated API path never expands this bridge's scope.
    try {
      if (typeof config?.apiBase==='string') {
        const apiURL = new URL(config.apiBase,pageURL);
        if (apiURL.origin===origin && !apiURL.search && !apiURL.hash && apiURL.pathname.endsWith('/'+apiPath)) return apiURL.pathname;
      }
    } catch {}
    return '/'+apiPath;
  })();
  const endpoints = new Set(['me','bids','report']);
  const storageKey = config?.storageKey;
  const operators = config?.operators;
  const ready = typeof storageKey === 'string' && /^nha:hosted-preview:bids:v\d+$/.test(storageKey) && Array.isArray(operators) && operators.every(op=>op && typeof op.n==='string' && op.n.length<=200 && typeof op.t==='string' && op.t.length<=160 && typeof op.k==='string');
  const rowKeys = ['id','site','kind','crop','demo','status','created','sent','closed','updated'];
  const bodyKeys = ['site','kind','crop','demo','status','id','nonce'];
  const crops = new Set(['Fiber stalks','Hemp grain','Fiber and grain']);
  const kinds = new Set(['farmer','processing']);
  const stages = new Set(['prepared','sent','won','lost']);
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const idPattern = /^[0-9a-f]{32}$/;
  let queue = Promise.resolve(), resetVersion = 0;
  class Problem extends Error { constructor(message,status=400) {super(message);this.status=status;} }
  const json = (value,status=200,method='GET') => new Response(method==='HEAD'?null:JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'}});
  const fail = (message,status) => {throw new Problem(message,status);};
  const storageUnavailable = () => new Problem('This browser cannot access demo storage. Enable browser storage to use simulated bids; nothing was saved.',503);
  const corrupt = () => new Problem('This browser’s demo bid data is damaged or unsupported. Reset demo bids to start again; nothing was changed.',503);
  const ownKeys = (value,allowed) => value && typeof value==='object' && !Array.isArray(value) && Object.keys(value).every(key=>allowed.includes(key));
  const validSite = site => Number.isInteger(site) && site>=0 && operators[site] && ['F','B','G'].includes(operators[site].k);
  const instant = value => {
    if(typeof value!=='string' || value.length!==24)return false;
    try{return new Date(value).toISOString()===value;}catch{return false;}
  };
  function validRow(row) {
    if(!ownKeys(row,rowKeys)||Object.keys(row).length!==rowKeys.length||typeof row.id!=='string'||!idPattern.test(row.id)||!validSite(row.site)||!kinds.has(row.kind)||!crops.has(row.crop)||row.demo!==true||!stages.has(row.status)||!instant(row.created)||!instant(row.updated)||row.updated<row.created)return false;
    if(row.status==='prepared')return row.sent===null&&row.closed===null;
    if(!instant(row.sent)||row.sent<row.created||row.sent>row.updated)return false;
    return row.status==='sent'?row.closed===null:instant(row.closed)&&row.closed>=row.sent&&row.closed<=row.updated;
  }
  function readStore() {
    if(!ready)fail('Hosted preview configuration is unavailable. Simulated tracking is disabled.',503);
    let raw;
    try{raw=window.localStorage.getItem(storageKey);}catch{throw storageUnavailable();}
    if(raw===null)return {version:1,bids:[]};
    if(typeof raw!=='string'||raw.length>524288)throw corrupt();
    let data;try{data=JSON.parse(raw);}catch{throw corrupt();}
    if(!ownKeys(data,['version','bids'])||Object.keys(data).length!==2||data.version!==1||!Array.isArray(data.bids)||data.bids.length>500||!data.bids.every(validRow)||new Set(data.bids.map(row=>row.id)).size!==data.bids.length)throw corrupt();
    return data;
  }
  function writeStore(data) {
    try{window.localStorage.setItem(storageKey,JSON.stringify(data));}catch{throw new Problem('This browser could not save demo bids. Storage may be blocked or full; the update was not saved.',503);}
  }
  function serial(work) {
    const result=queue.then(()=>{
      const locks=window.navigator?.locks;
      return locks?.request?locks.request(storageKey,{mode:'exclusive'},work):work();
    });
    queue=result.catch(()=>{});return result;
  }
  function view(row) {
    const op=operators[row.site];
    return {...row,facility:op.n,state:op.t.slice(-2),demo:true,reference:'DEMO-'+row.id.slice(0,8).toUpperCase()};
  }
  function summary(rows) {
    const groups=new Map();
    for(const row of rows){
      const record=view(row),month=row.created.slice(0,7);
      const key=JSON.stringify([month,record.state,record.facility,row.kind,row.crop,row.status]);
      if(!groups.has(key))groups.set(key,{month,state:record.state,facility:record.facility,kind:row.kind,crop:row.crop,demo:1,status:row.status,total:0});
      groups.get(key).total++;
    }
    return [...groups.values()].sort((a,b)=>b.month.localeCompare(a.month)||a.state.localeCompare(b.state)||a.facility.localeCompare(b.facility)||a.status.localeCompare(b.status));
  }
  function update(data,body) {
    if(!ownKeys(body,bodyKeys)||typeof body.status!=='string'||body.status.length>12||(body.demo!==undefined&&typeof body.demo!=='boolean')||(body.nonce!==undefined&&(typeof body.nonce!=='string'||!uuid.test(body.nonce))))fail('Invalid simulated bid fields. Use a listed processor, crop and request type.');
    const now=new Date().toISOString();
    if(body.id===undefined||body.id===null||body.id===''){
      if(!validSite(body.site)||!kinds.has(body.kind)||!crops.has(body.crop)||typeof body.demo!=='boolean'||!['prepared','sent'].includes(body.status)||!uuid.test(body.nonce||''))fail('Choose a listed processor, crop and bid type.');
      // The nonce deterministically identifies this browser-only demo. Repeated/racing
      // preparations cannot create multiple references for the same operation.
      const id=body.nonce.toLowerCase().replaceAll('-','');
      const existing=data.bids.find(row=>row.id===id);
      if(existing){
        if(existing.site!==body.site||existing.kind!==body.kind||existing.crop!==body.crop)fail('This demo reference already belongs to another selection.',409);
        return {result:view(existing),changed:false};
      }
      if(data.bids.length>=500)fail('This browser has reached the 500-demo-bid limit. Discard unsent demos or reset demo bids.',429);
      const cutoff=new Date(Date.now()-3600000).toISOString();
      if(data.bids.filter(row=>row.created>=cutoff).length>=60)fail('The hourly demo tracking limit was reached. Try again later or reset demo bids.',429);
      const row={id,site:body.site,kind:body.kind,crop:body.crop,demo:true,status:body.status,created:now,sent:body.status==='sent'?now:null,closed:null,updated:now};
      data.bids.push(row);return {result:view(row),changed:true};
    }
    if(typeof body.id!=='string'||!idPattern.test(body.id))fail('Invalid demo reference.');
    const row=data.bids.find(item=>item.id===body.id);
    if(!row)fail('Demo bid not found in this browser.',404);
    for(const field of ['site','kind','crop'])if(body[field]!==undefined&&body[field]!==row[field])fail('Start a new demo for this selection.',409);
    if(row.status===body.status||body.status==='prepared')return {result:view(row),changed:false};
    const allowed={prepared:['sent','discard'],sent:['won','lost'],won:['reopen'],lost:['reopen']};
    if(!allowed[row.status].includes(body.status))fail('This demo bid changed. Refresh it before trying again.',409);
    if(body.status==='discard'){data.bids=data.bids.filter(item=>item!==row);return {result:{removed:true},changed:true};}
    row.status=body.status==='reopen'?'sent':body.status;row.updated=now;row.sent=row.sent||now;row.closed=row.status==='sent'?null:now;
    return {result:view(row),changed:true};
  }
  async function respond(input,options,url) {
    let request,method='GET';const version=resetVersion;
    try {
      request=input instanceof Request?new Request(input,options):new Request(url.href,options);
      method=request.method;
      if(request.signal.aborted)throw request.signal.reason||new DOMException('The operation was aborted.','AbortError');
      const route=url.pathname.slice(prefix.length);
      if(!ready)fail('Hosted preview configuration is unavailable. Simulated tracking is disabled.',503);
      if(route==='me'){
        if(!['GET','HEAD'].includes(method))fail('Use GET for preview information.',405);
        return json({admin:false,preview:true},200,method);
      }
      if(route==='report'){
        if(!['GET','HEAD'].includes(method))fail('Use GET for this browser’s demo summary.',405);
        return await serial(()=>json({summary:summary(readStore().bids),preview:true,scope:'this-browser'},200,method));
      }
      if(['GET','HEAD'].includes(method))return await serial(()=>json({admin:false,bids:readStore().bids.map(view).sort((a,b)=>b.updated.localeCompare(a.updated)),preview:true},200,method));
      if(method!=='POST')fail('Use GET or POST for simulated bids.',405);
      if(!request.headers.get('content-type')?.startsWith('application/json')||request.headers.get('x-map-action')!=='update')fail('Reopen the demo page before updating this simulated bid.',403);
      if(Number(request.headers.get('content-length')||0)>1024)fail('Demo update is too large.',413);
      const raw=await request.text();
      if(request.signal.aborted)throw request.signal.reason||new DOMException('The operation was aborted.','AbortError');
      if(new TextEncoder().encode(raw).length>1024)fail('Demo update is too large.',413);
      let body;try{body=JSON.parse(raw);}catch{fail('Invalid demo update.');}
      return await serial(()=>{
        if(request.signal.aborted)throw request.signal.reason||new DOMException('The operation was aborted.','AbortError');
        if(version!==resetVersion)fail('Demo bids were reset. Reopen this page before recording another simulated bid.',409);
        const data=readStore(),result=update(data,body);
        if(result.changed)writeStore(data);
        return json(result.result,200,method);
      });
    }catch(error){
      if(request?.signal.aborted)throw request.signal.reason||error;
      return json({message:error instanceof Problem?error.message:'Browser-only demo tracking is unavailable. Nothing was saved.'},error instanceof Problem?error.status:503,method);
    }
  }
  window.fetch=function previewFetch(input,options) {
    let url;
    try{url=new URL(input instanceof Request?input.url:input,window.location.href);}catch{return Reflect.apply(originalFetch,this,arguments);}
    if(url.origin!==origin||!url.pathname.startsWith(prefix)||!endpoints.has(url.pathname.slice(prefix.length)))return Reflect.apply(originalFetch,this,arguments);
    return respond(input,options,url);
  };
  window.NHAPreview=Object.freeze({hosted:true,async reset(){
    if(!ready||!window.confirm('Clear only this browser’s hosted-preview demo bids? Other local drafts and live-site data stay unchanged.'))return false;
    ++resetVersion;
    try{
      await serial(()=>{try{window.localStorage.removeItem(storageKey);}catch{throw storageUnavailable();}});
      window.location.reload();return true;
    }catch{window.alert?.('This browser could not reset demo storage. No other site data was changed.');return false;}
  }});
})();
