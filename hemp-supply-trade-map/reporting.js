(()=>{
 const $=s=>document.getElementById(s),api=window.atlasApi
 const msg=e=>{$('problem').textContent=e.message||'Please try again later.'}
 const types={farmer:'Grower bid',processing:'Processing'}
 const stages={prepared:'Prepared',sent:'Awaiting outcome',won:'Contract signed',lost:'Closed without contract'}
 const date=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
 const item=(tag,text,cl='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cl;return e}
 if($('my-bids')){
 let list=[]
 function render(){
 const rows=list.filter(r=>!$('stage').value||r.status===$('stage').value)
 $('bids').replaceChildren()
 $('live').textContent=rows.length?rows.length+' tracked '+(rows.length===1?'bid':'bids'):list.length?'No bids at this stage.':'Your tracked requests will appear here after you prepare a bid for a named processor.'
 for(const r of rows){
 const e=item('article','', 'entry')
 const info=item('div','')
 info.append(item('small',(r.demo?'DEMO   /   ':'')+r.reference+'   ·   '+date(r.created)),item('h2',r.facility+' · '+r.state),item('p',types[r.kind]+' · '+r.crop),item('span',stages[r.status],'stage '+r.status))
 if(r.sent)info.append(item('p','Simulated sent '+date(r.sent)+(r.closed?'   ·   Closed '+date(r.closed):'')))
 const actions=item('div','','act')
 function button(label,status,question){
 const b=item('button',label)
 b.onclick=async()=>{
 if(!confirm(r.demo?"Demo only. Record this change for the sample bid?":question))return
 actions.querySelectorAll('button').forEach(k=>k.disabled=true)
 try{await api('bids',{id:r.id,status});await load()}catch(err){msg(err)}finally{actions.querySelectorAll('button').forEach(k=>k.disabled=false)}
 }
 actions.append(b)
 }
 if(r.status==='prepared'){button('Simulate sent','sent','Have you already sent this bid to '+r.facility+'? This records the send only.');button('Discard','discard','Remove this unsent reference from your tracker?')}
 else if(r.status==='sent'){button('Contract signed','won','Confirm a signed contract resulted from this bid?');button('No contract','lost','Close this bid without a signed contract?')}
 else button('Reopen','reopen','Change this outcome back to pending?')
 e.append(info,actions);$('bids').append(e)
 }
 }
 async function load(){$('problem').textContent='';const data=await api('bids');$('admin').hidden=!data.admin;list=data.bids;render()}
 $('stage').onchange=render;load().catch(msg)
 window.addEventListener('pageshow',e=>{if(e.persisted)load().catch(msg)})
 return
 }
 // Synthetic rows for a board walk-through. No sample is ever submitted or saved.
 const exampleRows=[
  ['Example A','MT','farmer',[2,4,3,1]],['Example B','IA','processing',[1,3,2,1]],['Example C','ND','farmer',[1,2,1,2]]
 ].flatMap(([facility,state,kind,counts])=>counts.map((total,i)=>({month:'2026-12',facility,state,kind,total,status:['prepared','sent','won','lost'][i]})))
 let rows=[],exportRows=[],loaded
 function summarize(arr){
 const sum=st=>arr.reduce((a,r)=>a+(!st||r.status===st?r.total:0),0)
 const prepared=sum('prepared'),pending=sum('sent'),signed=sum('won'),lost=sum('lost')
 return [prepared,pending+signed+lost,pending,signed,lost]
 }
 function report(){
 if(!loaded)return
 const demo=$('series').value==='demo',example=$('series').value==='example'
 const filter=(example?exampleRows:rows.filter(r=>!!r.demo===demo)).filter(r=>['month','region','kind'].every(k=>!$(k).value||$(k).value===r[k==='region'?'state':k]))
 const [prep,sent,pending,won,lost]=summarize(filter),total=prep+sent
 const rate=sent?(100*won/sent).toFixed(1)+'%':'—'
 $('asOf').textContent=(example?'ILLUSTRATIVE SAMPLE ONLY · Fictional bids':demo?'DEMO ONLY · Simulated activity':'Regular tracking is not enabled in this preview')+' · '+['month','region','kind'].map(k=>$(k).selectedOptions[0].textContent).join(' · ')+(example?'':' · Updated '+loaded)
 $('stats').replaceChildren()
 for(const [name,num] of [['Tracked bids',total],['Marked sent',sent],['Signed contracts',won],['Signing rate',rate]]){
 const c=item('div','');c.append(item('span',name),item('strong',num));$('stats').append(c)
 }
 $('summary').textContent=total?prep+' prepared only  ·  '+pending+' awaiting outcome  ·  '+lost+' closed without a contract':'No tracked bids match this view.'
 $('chartR').replaceChildren()
 for(const [name,num] of [['All tracked',total],['Sent',sent],['Signed',won]]){
 const bar=item('div','','bar'),track=item('div',''),fill=item('span','')
 fill.style.width=(total?100*num/total:0)+'%';track.append(fill);bar.append(item('b',name),track,item('b',num));$('chartR').append(bar)
 }
 const groups=new Map()
 for(const r of filter){const key=r.facility+' · '+r.state;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}
 $('facilities').replaceChildren()
 exportRows=[['Activity','Prepared in (UTC)','Processor state filter','Request type','Processor','State','Prepared only','Sent including closed','Pending','Signed','No contract','Snapshot UTC']]
 for(const grp of [...groups.values()].sort((a,b)=>summarize(b)[1]-summarize(a)[1])){
 const fields=[grp[0].facility,grp[0].state,...summarize(grp)]
 const tr=item('tr','');fields.forEach(v=>tr.append(item('td',v)));$('facilities').append(tr)
 exportRows.push([example?'FICTIONAL SAMPLE':demo?'DEMO':'Regular',...['month','region','kind'].map(k=>$(k).selectedOptions[0].textContent),...fields,loaded])
 }
 $('csv').disabled=!total;$('printReport').disabled=false
 }
 async function load(){
 $('problem').textContent='';$('refresh').disabled=true
 try{
 const data=await api('report')
 rows=data.summary
 loaded=new Date().toISOString().slice(0,16).replace('T',' ')+' UTC'
 filters()
 report()
 }finally{$('refresh').disabled=false}
 }
 function filters(){
 const active=$('series').value==='example'?exampleRows:rows.filter(r=>!!r.demo===($('series').value==='demo'))
 for(const [k,f] of [['month','month'],['region','state']]){
 const el=$(k),old=el.value;el.options.length=1
 const values=[...new Set(active.map(r=>r[f]))].sort()
 for(const v of (k==='month'?values.reverse():values))el.add(new Option(v,v))
 if(values.includes(old))el.value=old
 }
 }
 $('csv').onclick=()=>{
 const content=exportRows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/csv;charset=utf-8'}));a.download='NHA-'+$('series').value+'-bid-report-'+loaded.slice(0,10)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 $('printReport').onclick=()=>window.print()
 $('refresh').onclick=()=>load().catch(msg)
 $('series').value='demo'
 if(location.search.includes('demo=1'))$('series').value='demo'
 if(new URLSearchParams(location.search).get('sample')==='1')$('series').value='example'
 for(const sel of document.querySelectorAll('#filtersR select'))sel.onchange=()=>{
 if(sel.id==='series'){$('region').value=$('month').value=$('kind').value='';filters()}
 report()
 }
 load().catch(msg)
})()
