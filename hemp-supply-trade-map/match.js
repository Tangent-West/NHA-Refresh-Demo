document.body.classList.add('request')
const crops=['Fiber stalks','Hemp grain','Fiber and grain'],products=['Hemp hurd','Bast fiber','Hemp grain','Other hemp material']
const makeOpts=arr=>arr.map(v=>'<option>'+v+'</option>').join('')
$('site').innerHTML='<option value="">Choose a facility</option>'+options
$('port').innerHTML=makeOpts(ports.map(p=>p[0]))
let last='',mode='',point=null
const miles=(z,r)=>{let rad=Math.PI/180;return 7917.6*Math.asin(Math.sqrt(Math.sin((z[1]-r.lat)*rad/2)**2+Math.cos(z[1]*rad)*Math.cos(r.lat*rad)*Math.sin((z[0]-r.lon)*rad/2)**2))}
function matches(){
 point=null
 if(mode!=='farmer')return
 const zip=val('zip'),rad=+val('radius'),pref=val('offer'),crop=$('material').selectedIndex
 point=/^\d{5}$/.test(zip)?zipDB[zip]:null
 $('zipnote').textContent=point?point[2]+', '+point[3]+' · Straight-line distances from ZIP center.':zip?'Enter a valid U.S. ZIP.':rad?'Add a ZIP to use this radius.':'Add a ZIP to sort by distance.'
 let m=sites.map((s,i)=>({s,i,d:point?miles(point,s):null})).filter(({s,d})=>
  (!zip&&!rad||point&&(!rad||d<=rad))&&(!val('owned')||s.owner)&&
  (s.k==='B'||s.k===['F','G','B'][crop])&&
  (pref==='all'||('RL'.includes(s.a)&&(!pref?!/[to]/.test(s.tags):pref==='processing'?true:pref==='g'?/[cgs]/.test(s.tags):s.tags.includes(pref))))&&
  !(s.n==='Hemp Acres'&&crop!==1&&pref&&pref!=='all'))
  .sort((a,b)=>point?a.d-b.d:a.s.n.localeCompare(b.s.n))
 $('matches').innerHTML=m.map(({s,i,d})=>'<button type="button" onclick="pick('+i+')" aria-pressed="'+(val('site')===String(i))+'"><span class="matchName"><strong>'+s.n+'</strong>'+openTag(i)+'<span>'+s.t+' · '+(s.n==='Hemp Acres'&&crop!==1?'Confirm fiber intake':labels[s.a])+'</span></span><b>'+(d!==null?fmt(d)+' mi':val('site')===String(i)?'Selected':'Select')+'</b></button>').join('')||'<p>No matches. Widen the search or choose another program.</p>'
 $('summary').textContent='Find processors ('+m.length+')'
 $('fitNotice').hidden=!val('site')||m.some(x=>x.i===+val('site'))
 $('fitNotice').textContent='Your selection is outside these filters.'
}
function pick(i){
 $('site').value=i
 update('site')
 $('site').focus({preventScroll:true})
 $('site').scrollIntoView({block:'nearest'})
}
function facilityLink(r,processing){
 const suitable=u=>u&&/^https?:\/\//.test(u)&&!(/\.pdf(?:[?#]|$)|\/post\/|\/product\/|\/hello-world\//i.test(u))
 const urls=[r.contact,...r.links].filter(suitable)
 if(processing){
  const general=urls.find(u=>/contact|lets-talk-hemp|sales-inquiries/i.test(u))
  if(general)return general
 }
 return urls[0]||''
}
const records=new Map()
function bidContext(){
 if(mode!=='farmer'||val('site')==='')return null
 const site=+val('site'),r=sites[site]
 if(!r||!'FBG'.includes(r.k))return null
 const kind=['t','processing'].includes(val('offer'))||r.tags==='t'?'processing':'farmer'
 const data={site,kind,crop:val('material'),demo:true}
 const key=JSON.stringify(data)
 if(!records.has(key))records.set(key,{data,id:null,reference:'',status:'',busy:false,failed:false})
 return records.get(key)
}
function showRecord(){
 const rec=bidContext()
 $('simulateSend').hidden=!rec?.data.demo||!!rec.status||rec.busy||rec.failed
 $('bidRecord').hidden=!rec
 $('trackRow').hidden=!rec||(!rec.status&&!rec.failed&&!rec.busy)
 $('eventHint').hidden=true
 $('reportOutcome').hidden=true
 $('markSent').hidden=true
 if(!rec)return
 const sent=['sent','won','lost'].includes(rec.status)
 $('trackState').textContent=rec.busy?'Saving status…':rec.failed?'Couldn’t save status.':(sent?'Simulated sent':'Prepared demo')+(rec.reference?' · '+rec.reference:'')
 if(rec.busy)return
 if(rec.failed){
  $('eventHint').hidden=false
  $('eventHint').textContent='Check My bids before retrying. You can still share the request directly.'
  $('markSent').innerHTML=rec.status?'Retry sent update':'Retry saving'
  $('markSent').hidden=false
  return
 }
 if(!rec.status)return
 if(sent){
  $('reportOutcome').hidden=false
  $('eventHint').hidden=false
  $('eventHint').textContent=rec.data.demo?'Demo bid recorded. Report a sample outcome in My bids.':'You marked this bid as sent. Start over to record another bid to this processor.'
 }else{
  $('markSent').hidden=false
  $('markSent').innerHTML=sentButton
  $('eventHint').hidden=false
  $('eventHint').textContent=rec.data.demo?'Demo only. Mark sent to simulate a bid without contacting the processor.':'Mark sent only after you submit the request yourself.'
 }
}
const sentButton=$('markSent').innerHTML
async function record(status,rec=bidContext()){
 if(!rec||rec.busy||rec.status==='sent'||(status==='prepared'&&rec.status))return
 rec.busy=true
 rec.failed=false
 showRecord()
 try{
  const result=await window.recordBid({...rec.data,id:rec.id,status})
  if(!result?.id)throw new Error('Missing reference')
  rec.id=result.id
  rec.reference=result.reference
  rec.status=result.status||status
 }catch{
  rec.failed=true
 }finally{
  rec.busy=false
  showRecord()
 }
}
$('simulateSend').onclick=()=>{
 const rec=bidContext()
 if(rec?.data.demo&&!rec.status&&!rec.busy)record('sent',rec)
}
$('markSent').onclick=()=>{
 const rec=bidContext()
 if(!rec||rec.busy||rec.status==='sent')return
 if(!rec.status){record('prepared',rec);return}
 if(confirm(rec.data.demo?'Simulate a sent bid for the demo? Nothing will be sent.':'Have you sent this request to '+sites[rec.data.site].n+'? This updates the status only.'))record('sent',rec)
}
function update(key){
 if(key==='offer')$('role').value=['processing','t'].includes(val('offer'))?'processing':'farmer'
 if(key==='role')$('offer').value=val('role')==='processing'?'processing':''
 mode=val('role')==='processing'?'farmer':val('role')
 let freight=mode==='freight',proc=mode==='processor',verify=mode==='check'
 if(last!==mode){
  if(last&&['town','tons','price','delivery','spec','extra','window','acres','buyer'].some(k=>val(k))&&!confirm('Switching request types clears crop and delivery details. Continue?')){
   mode=last
   $('role').value=lastRequest
   $('offer').value=lastOffer
   return
  }
  $('material').innerHTML=makeOpts(freight?products:crops)
  if(last){
   for(let k of ['town','tons','price','delivery','spec','extra','window','acres','buyer'])$(k).value=''
   $('seed').selectedIndex=0
   if(proc||last==='processor')$('site').value=''
  }
  last=mode
 }
 lastRequest=val('role')
 lastOffer=val('offer')
 $('notice').textContent=''
 let r=val('site')===''?null:sites[+val('site')]
 if(key==='site'&&r&&!freight&&r.k!=='B')$('material').selectedIndex=r.k==='G'?1:0
 if(key==='site')$('findOptions').open=!r
 $('gate').hidden=!freight
 $('search').hidden=mode!=='farmer'
 $('acrebox').hidden=$('seedbox').hidden=$('varbox').hidden=freight
 $('seedbox').hidden=freight||verify
 $('buyerbox').hidden=!proc
 $('who').textContent=freight?'Dispatch facility (optional)':proc?'Your facility (optional)':'Processor'
 $('site').options[0].textContent=freight||proc?'Other location':'Choose a processor'
 $('firstStep').textContent=freight?'Plan a shipment':proc?'Invite growers':verify?'Check a facility':'Choose a processor'
 $('locationLabel').textContent=freight?'Pickup area':proc?'Receiving area':'Growing area'
 matches()
 const mismatch=r&&!freight&&(!'FBG'.includes(r.k)||r.k!=='B'&&r.k!==['F','G','B'][$('material').selectedIndex])
 $('program').hidden=!r
 $('program').innerHTML=r?(openTag(val('site'))||'')+'<div class="programMeta"><span>'+labels[r.a]+' · '+kinds[r.k]+'</span><a href="ports.html?site='+val('site')+'" target="_blank" rel="noopener">Port routes</a></div>'+(mismatch?'<p class="warning">Crop differs from the listed activity. Confirm fit with the facility.</p>':'')+'<details><summary>Facility details</summary><p>'+(r.program||r.note||'')+'</p>'+(r.owner?'<p>'+r.owner+'</p>':'')+(r.proof&&r.proof!==r.contact&&r.proof!==r.links[0]?link(r.proof,'Program information'):'')+'</details>':''
 const processing=val('role')==='processing'||r?.tags==='t'&&mode==='farmer'
 const u=r&&!freight&&!proc?facilityLink(r,processing||verify):''
 $('recipient').textContent=freight?'Your freight provider':proc?'Your grower contacts':r?r.n:'General inquiry'
 $('openSite').hidden=!u
 if(u){
  $('openSite').href=u
  $('goLabel').textContent='Open '+new URL(u).hostname.replace(/^www\./,'')
 }else $('openSite').removeAttribute('href')
 $('how').textContent=freight?'Copy the draft and send it to the carriers you choose.':proc?'Share your invitation directly with prospective growers.':!r?'Pick a processor to find its website, or share a general draft.':!u?'No contact page on file. Share the draft using a business contact you trust.':'Copy your draft, then use the processor’s website to contact them directly.'
 const demoListing=mode==='farmer'&&val('site')!==''
 $('review').classList.toggle('isDemo',demoListing)
 if(demoListing)$('how').textContent='Try a sample bid without contacting the processor. The website link opens the processor’s real site.'
 showRecord()
let material=val('material'),year=val('year')||'upcoming season',who=r?.n||'',origin=val('town')||(point&&!freight?point[2]+', '+point[3]+' '+val('zip'):freight?r?.t:'')
let title=freight?'Freight quote request':verify?'Processor verification request':proc?'Request for grower offers':processing&&val('offer')!=='t'?'Processing contract inquiry':val('offer')==='t'||r?.tags==='t'?'Toll processing inquiry':'Grower request for a purchase bid'
let a=[title+' | '+material+' | '+year,'',freight?'Hello freight team,':proc?'Hello growers,':r?'Hello '+who+' team,':'Hello,','']
if(freight)a.push('Please quote transport of '+material.toLowerCase()+' from '+(origin||'[origin]')+' to '+val('port')+'. Confirm the dispatch address, terminal gate and commodity acceptance before pricing. Please separate truck and rail options where available.')
else if(proc)a.push((val('buyer')||who||'[Processor]')+' invites growers to submit availability and pricing for '+material.toLowerCase()+'. Please include your location, acreage, expected net tons, harvest timing, storage and delivery capabilities.')
else if(verify)a.push('Could you verify your hemp operations for the '+year+' season? Please confirm your receiving town, most recent run, products, annual intake and remaining capacity. Do you buy outside crops, offer toll processing, provide seed or issue grower contracts? Please identify a public business contact and specify what, if anything, may be listed publicly. Omit confidential figures or give ranges.')
else if(processing&&val('offer')!=='t')a.push('Are you accepting new processing contracts for '+material.toLowerCase()+'? Please confirm specifications, minimum volume, timing, fees, and who retains the processed materials.')
else a.push(title.startsWith('Toll')?'Please quote processing my crop for a fee. Include minimum batch, expected recovery, ownership of outputs, packing and collection terms.':'I am looking for a buyer for '+material.toLowerCase()+'. Are you accepting outside growers for '+year+'? If so, please provide a written bid and your grower agreement before planting. If you only offer toll processing, please identify that separately.')
a.push('')
for(let [label,v] of [['Growing or receiving area',!freight&&origin],['Acres',!freight&&val('acres')],['Net short tons',val('tons')],['Timing',val('window')],['Variety to confirm',!freight&&val('cultivar')],['Seed arrangement to confirm',!freight&&!verify&&val('seed')],['Product specifications',val('spec')],['Logistics',val('delivery')],['Pricing basis',val('price')]])if(v)a.push(label+' — '+v)
if(freight)a.push('Please itemize linehaul, fuel, minimums, chassis, drayage, lifts, handling, waiting time and empty returns. State payload limits, quote validity, transit time and exclusions. Separate any ocean charges.')
else if(!verify&&!processing)a.push('','Please confirm quality requirements, testing, delivery terms and payment timing.')
if(val('extra'))a.push('',val('extra'))
a.push('','This is a nonbinding inquiry. Please confirm terms in writing.'+(val('due')?' Please reply by '+val('due')+'.':''),'','Thank you,',val('name')||'[Name / business]',val('reply')||'[Reply email or phone]')

$('draft').textContent=a.join('\n')
$('notice').textContent=demoListing?'':(!val('name')||!val('reply')?'Include your name and reply details before sending. ':'')+(mode==='farmer'&&r&&['H','V','P'].includes(r.a)?'Verify this location before relying on a bid.':'')
}
let lastRequest='',lastOffer=''
$('role').value=['freight','check','processor'].includes(args.get('mode'))?args.get('mode'):'farmer'
$('site').value=/^\d+$/.test(args.get('site')||'')&&sites[+args.get('site')]&&sites[+args.get('site')].k!=='X'?siteID:''
$('cultivar').value=(args.get('variety')||'').slice(0,120).replace(/[\r\n]/g,' ');if(args.get('request')==='processing'){
 $('role').value=$('offer').value='processing'
 if(!args.has('site'))$('extra').value='Could you provide mobile processing or accept crop residue? Please confirm territory and material requirements.'
}
update('site')
if(mode==='freight'){$('port').selectedIndex=ports[+args.get('port')]?+args.get('port'):0;$('material').selectedIndex=products[+args.get('material')]?+args.get('material'):0;$('tons').value=args.get('load')||'';update()}
document.querySelectorAll('main input, main select, main textarea').forEach(e=>e.addEventListener(e.tagName==='SELECT'?'change':'input',()=>update(e.id)))
$('copy').onclick=async()=>{
 const rec=bidContext(),text=$('draft').textContent
 try{
  await navigator.clipboard.writeText(text)
  if(text===$('draft').textContent)$('notice').textContent='Draft copied. You decide when to send it.'
  record('prepared',rec)
 }catch{$('notice').textContent='Select the draft below to copy, or download it.';$('message').open=true}
}
$('save').onclick=()=>{
 saveText('Hemp-'+mode+'-request.txt',$('draft').textContent)
 record('prepared')
}
$('openSite').onclick=()=>record('prepared')
$('bidPDF').onclick=()=>{if(bidContext()){record('prepared');$('review').scrollIntoView({block:'start'})}}
$('clear').onclick=()=>{if(confirm('Clear the draft and start a new request?'))location.replace('match.html')}
let restoreDraft=false
window.addEventListener('beforeprint',()=>{
 restoreDraft=!$('message').open
 $('message').open=true
})
window.addEventListener('afterprint',()=>{
 if(restoreDraft)$('message').open=false
})
