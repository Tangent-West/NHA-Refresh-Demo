const $=s=>document.getElementById(s),demo=sites.length, plants=sites.map(x=>x.n).concat('Example only')
const refs={0:['','','Retrofitted gin with documented hemp processing. Confirm ownership, next run and whether outside deliveries are accepted.'],1:['IND HEMP','https://indhemp.com/technical-fiber/','Up to 4 tons/hour for hemp or flax. Confirm units, moisture and time allocated to hemp.'],3:['Dakota Hemp','','Reports 1.5 tons/hour. Confirm ton basis, moisture and sustained rate.'],7:['Panda Biotech','https://www.pandabiotech.com/post/panda-biotech-announces-commercial-operations-have-begun-at-its-flagship-panda-hemp-gin','Reports 10 metric tons/hour, about 11.02 short tons/hour before moisture adjustment.']}
const keys=['Plan year','Dry stalk tons / running hour','Scheduled hemp hours / year','Uptime (%)','Receiving limit (t/year)','Planned purchases (t/year)','','Delivered dry tons / acre','Saleable bast (%)','Saleable hurd (%)','Prior year stalks (t)','Prior year bast (t)','Prior year hurd (t)']
if(indPreview){
 document.body.classList.add('indView')
 $('previewBar').hidden=false
 $('filters').hidden=true
 $('showFilters').onclick=()=>{$('filters').hidden=!$('filters').hidden;$('showFilters').setAttribute('aria-expanded',String(!$('filters').hidden))}
 $('note').textContent='Lime ring marks the IND HEMP fiber demo. Nearby markers are offset to show separate facilities.'
}
let selected=indPreview?(new URLSearchParams(location.search).get('site')==='29'?29:1):4,data=plants.map(()=>[]),save=true
try{let prev=JSON.parse(localStorage.getItem('nha-directory-2026'));let old=JSON.parse(localStorage.getItem('nha-plants-v1'));sites.forEach((r,i)=>data[i]=prev?.[r.n]??(i<11?old?.[i]:null)??[])}catch{save=false}
const fmt=n=>n==null?'—':n.toLocaleString('en-US',{maximumFractionDigits:1})
function estimate(a){
let [year,r,h,u,rec,buy,,y,f,g]=a,has=(...v)=>v.every(n=>n!=null)
let line=has(r,h,u)?r*h*u/100:null,input=has(line,rec,buy)?Math.min(line,rec,buy):null,unused=has(line,input)?line-input:null,ok=(f||0)+(g||0)<=100
return [input,ok&&has(input,f)?input*f/100:null,ok&&has(input,g)?input*g/100:null,unused,has(input,y)&&y>0?input/y:null,line,!ok?'Recovery exceeds 100%.':has(a[10])&&(a[11]||0)+(a[12]||0)>a[10]?'Prior output exceeds input. Check inventory.':'']}
const activity={X:'Cannabinoid extraction',F:'Stalks & fiber',G:'Grain & seed',B:'Fiber & grain',D:'Related / research',P:'Proposed fiber'},ev={V:'Unverified lead',R:'2026 activity reported',L:'Listed capability',H:'Historical or limited',P:'Proposed'},color={V:'#637783',R:'#00734f',L:'#2257a5',H:'#a85313',P:'#7b5895'}
let filtered=[],zoomed=false
const isFiber=r=>r&&r.a!=='V'&&'FB'.includes(r.k),acre=r=>r.amt===null?'—':fmt(Math.round(r.amt/1000)*1000)+(r.partial?'*':''),dot=r=>'<i style="background:'+color[r.a]+'"></i>',url=(u,txt)=>'<a target="_blank" rel="noopener" href="'+u+'">'+txt+'</a>',primary=r=>r.links.find(u=>new URL(u).pathname==='/')||r.links[0],links=r=>primary(r)?url(primary(r),new URL(primary(r)).hostname.replace(/^www\./,'')):''
function listingInfo(r,ref,i){
 const key=u=>u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'')
 const seen=new Set(),out=[]
 if(indSite(i))seen.add('indhemp.com')
 else if(primary(r))seen.add(key(primary(r)))
 function add(u,l){
  if(!u||seen.has(key(u)))return
  seen.add(key(u));out.push(url(u,l))
 }
 if(!shownOpen(i))add(r.proof,'Program details')
 add(r.contact,'Contact the facility')
 add(r.ownership,'Ownership information')
 if(ref)add(ref[1],'Processing capacity')
 for(const [j,u] of r.links.entries())add(u,r.k==='X'?'Processing methods':/contact|inquiries|talk-hemp/.test(u)?'Contact page':j===0?'Company update':'Operator information')
 $('source').innerHTML=[r.note,ref?.[2],r.program,r.owner].filter(Boolean).map(t=>'<p>'+t+'</p>').join('')
 $('moreLinks').innerHTML=out.join('')
}
$('moreFilters').onclick=()=>{
 const open=$('filters').classList.toggle('more')
 $('moreFilters').setAttribute('aria-expanded',String(open))
 $('moreFilters').textContent=open?'Fewer filters':'More filters'
}
function jumpSource(){
 if(['#methods','#leads'].includes(location.hash)){
  const el=document.querySelector(location.hash)
  el.querySelector('details').open=true
  el.scrollIntoView({block:'start'})
 }
}
addEventListener('hashchange',jumpSource);addEventListener('load',jumpSource)
document.querySelectorAll('a[href="#methods"]').forEach(a=>a.onclick=()=>$('methods').querySelector('details').open=true)
const statenames='AL Alabama|AR Arkansas|CA California|CO Colorado|ID Idaho|IA Iowa|IL Illinois|KS Kansas|KY Kentucky|MN Minnesota|MO Missouri|MT Montana|NC North Carolina|ND North Dakota|NE Nebraska|NY New York|OK Oklahoma|PA Pennsylvania|SD South Dakota|TX Texas|VA Virginia|VT Vermont|WI Wisconsin|WY Wyoming'.split('|')
const stateOf=r=>r.t.slice(-2),full=r=>statenames.find(x=>x.startsWith(stateOf(r)))||stateOf(r)
const codes=[...new Set(sites.map(stateOf))].sort()
$('state').innerHTML='<option value="">All states</option>'+codes.map(x=>'<option value="'+x+'">'+full({t:x})+'</option>').join('')
$('legend').innerHTML=Object.keys(ev).map(a=>'<span>'+dot({a})+ev[a]+'</span>').join('')
$('todo').innerHTML=pending.map(r=>'<p><b>'+r.n+' · '+r.t+'</b> — '+r.note+' '+links(r)+'</p>').join('')
$('leadtitle').textContent='Verification queue · '+pending.length+' leads and groups'
function calc(){
let a=data[selected],v=estimate(a)
$('results').innerHTML='<small>'+(selected===demo?'Hypothetical example':'Annual scenario · user inputs')+'</small>'+['Planned stalk intake','Saleable bast','Saleable hurd','Unused line capacity','Acres for planned intake','Effective line capacity'].map((k,j)=>'<div class=row>'+k+'<b>'+fmt(v[j])+(v[j]==null||j===4?'':' t')+'</b></div>').join('')
$('test').textContent=v[6]+(!save?' Browser storage unavailable.':'')
$('capList').innerHTML=filtered.filter(i=>isFiber(sites[i])).map(i=>'<tr><td><button onclick="jump('+i+')">'+plants[i]+'</button>'+openTag(i)+'</td><td>'+(data[i][0]??'—')+'</td>'+estimate(data[i]).slice(0,5).map(n=>'<td>'+fmt(n)+'</td>').join('')+'</tr>').join('')
}
function store(){try{localStorage.setItem('nha-directory-2026',JSON.stringify(Object.fromEntries(sites.map((r,i)=>[r.n,data[i]]))))}catch{save=false}calc()}
function draw(){
let r=sites[selected],s=zoomed&&r?0.38:1,w=1230*s,h=790*s
$('map').setAttribute('viewBox',s===1?'0 0 1230 790':[r.xy[0]-w/2,r.xy[1]-h/2,w,h].join(' '))
$('zoom').textContent=s===1?'Zoom to selection':'National view'
$('zoom').disabled=!r
if($('map').mapViewport)s=$('map').mapViewport(s)
let halo='',highlight='',placed=[],markers='',label='',openPin=''
for(let j of filtered.slice().sort((a,b)=>indPreview?Number(!shownOpen(a))-Number(!shownOpen(b)):Number(a===selected)-Number(b===selected))){
let v=sites[j],[x,y]=v.xy,X=x,Y=y,c=0
while(placed.some(([a,b])=>Math.hypot(a-X,b-Y)<(indPreview&&a===sites[1].xy[0]&&b===sites[1].xy[1]?52:21)*s)&&c<80){c++;X=x+Math.cos(2.4*c)*(19+2*c)*s;Y=y+Math.sin(2.4*c)*(19+2*c)*s}
placed.push([X,Y])
if(shownOpen(j)){
 const size=s*($('map').closest('dialog')?1:Math.min(1.8,Math.max(1,775/($('map').clientWidth||775))))
 const transform='translate('+X+' '+Y+') scale('+size+')'
 halo='<g pointer-events="none" transform="'+transform+'"><circle r="18" fill="#063f32" stroke="#063f32" stroke-width="11"/><circle r="18" fill="none" style="stroke:#ccff28;stroke-width:7"/></g>'
 openPin='<g transform="'+transform+'" aria-hidden="true" onclick="focusInd()"><path d="M0 -19V-29" stroke="#063f32" stroke-width="3"/><rect x="-64" y="-61" width="128" height="34" rx="7" fill="#063f32"/><text x="-6" y="-38" text-anchor="middle" fill="#fff" style="font:750 18px Inter,Arial;fill:white;stroke:none!important;letter-spacing:0">IND HEMP</text><path d="M43 -45l3 3 6 -7" stroke="#d0fa49" stroke-width="2.5" fill="none"/></g>'
}
let symbol='<g onclick="pickMarker('+j+')" tabindex="0" role="button" aria-label="'+v.n+(shownOpen(j)?' · Demo, claimed and open for contracts':'')+'" onkeydown="if(event.key===\'Enter\')pickMarker('+j+')"><title>'+v.n+' · '+v.t+'</title>'+(c?'<path stroke="#57767b" stroke-width="'+s*1.5+'" d="M'+x+','+y+'L'+X+','+Y+'"/>':'')+(j===selected&&!shownOpen(j)?'<circle cx="'+X+'" cy="'+Y+'" r="'+15*s+'" fill="none" stroke="#125cdc" stroke-width="'+3*s+'"/>':'')+'<circle cx="'+X+'" cy="'+Y+'" r="'+10*s+'" fill="'+color[v.a]+'" stroke="white" stroke-width="'+2*s+'"/></g>'
if(shownOpen(j))highlight=symbol;else markers+=symbol
if(j===selected&&!shownOpen(j))label='<text pointer-events="none" transform="translate('+X+' '+Y+') scale('+s+')" y="-22" text-anchor="'+(s!==1?'middle':X<155?'start':X>1050?'end':'middle')+'">'+v.t+'</text>'
}
$('map').innerHTML=states.map(([k,d])=>'<path d="'+d+'" fill="'+(r&&stateOf(r)===k?'#d6eddb':'#faf9f1')+'" stroke="#b8ccc2" stroke-width="'+1.6*s+'"/>').join('')+markers+halo+highlight+label+openPin
}
function focusInd(){pickMarker(1)}
function pickMarker(j){choose(j);if(indPreview&&innerWidth<=980&&!$('map').closest('dialog'))$('detail').scrollIntoView({block:'start'})}
function jump(j){choose(j);$('detail').scrollIntoView({block:'start'})}
function choose(i){
$('claim').hidden=!sites[i];$('claim').style.display=sites[i]?'block':'none';$('claim').href='profile.html?site='+i;selected=i;let r=sites[i],example=i===demo,valid=isFiber(r)||example
$('plant').value=i;draw();$('town').textContent=r?.t||'';$('company').textContent=r?.n||(example?'Hypothetical plant':'No matching records')
$('demoJump').hidden=!shownOpen(i)
$('detail').classList.toggle('sampleDetail',shownOpen(i))
$('company').insertAdjacentHTML('beforeend',openTag(i))
$('opportunities').innerHTML=indPanel(i)
if(shownOpen(i)){$('claim').href+='&preview=ind'}
$('claim').textContent=shownOpen(i)?'Preview profile editor':'Manage this listing'
$('label').innerHTML=r?'<span class=badge>'+dot(r)+ev[r.a]+'</span> '+activity[r.k]:''
let ref=refs[i]
$('evidence').open=false
$('evidence').hidden=!r
$('moreLinks').innerHTML=''
if(r)listingInfo(r,ref,i)
$('links').innerHTML=r?(indSite(i)?'':links(r)):example?'Illustrative figures only.':'Try another search or clear the filters.'
const verify=r&&(['P','V','H'].includes(r.a)||r.k==='D')
$('program').innerHTML=r?.k==='X'?'<p>Ingredient supplier only. No stalk or grain buyer match.</p>':r?'<div class="toplinks"><a href="match.html?site='+i+'">'+(verify?'Check availability':'Request a bid')+'</a><a href="ports.html?site='+i+'">Port routes</a></div>':''
if(shownOpen(i)){
$('program').innerHTML='<div class="toplinks"><a href="match.html?site='+i+'&preview=ind">Grower bid</a><a href="match.html?site='+i+'&preview=ind&request=processing">Processing request</a><a href="ports.html?site='+i+'">Port routes</a></div>'
$('links').innerHTML='<a href="https://indhemp.com/agronomy/" target="_blank" rel="noopener">Seed and agronomy</a>'
}
$('area').hidden=!isFiber(r);$('near').textContent=isFiber(r)?acre(r)+' nearby harvested acres':''
$('read').textContent='Estimated 50 road miles. '+(r?.partial?'Some county data omitted. ':'')
$('plan').hidden=$('results').hidden=!valid;$('plan').open=example
$('fields').innerHTML=''
if(i<0){$('capList').innerHTML='';return}
$('fields').innerHTML=keys.map((k,j)=>({0:'Line schedule',4:'Intake and yield',8:'Recovery by dry weight',10:'Prior year actuals'}[j]?'<small>'+({0:'Line schedule',4:'Intake and yield',8:'Recovery by dry weight',10:'Prior year actuals'}[j])+'</small>':'')+'<label class=row '+(j===6?'hidden style="display:none"':'')+'>'+k+'<input type=number step="'+(j?'any':'1')+'" min="'+(j===0?1900:j===7?.001:0)+'" max="'+(j===0?2200:[3,8,9].includes(j)?100:j===2?8784:1e9)+'" value="'+(data[i][j]??'')+'"></label>').join('')
$('fields').querySelectorAll('input').forEach((e,j)=>e.oninput=()=>{data[i][j]=e.validity.valid&&e.value!==''?Number(e.value):null;store()});calc()
}
function filter(){
let ch=$('channel').value;let q=$('q').value.toLowerCase().trim(),k=$('type').value,a=$('status').value,st=$('state').value
filtered=sites.map((_,i)=>i).filter(i=>{let r=sites[i];return (!$('onlyOpen').checked||shownOpen(i))&&(!ch||(ch==='owner'?r.owner:ch==='g'?/[cgs]/.test(r.tags):r.tags.includes(ch)))&&((!k&&'FBG'.includes(r.k))||k===r.k||r.k==='B'&&'FG'.includes(k))&&(!a||a===r.a)&&(!st||stateOf(r)===st)&&[r.n,r.t,full(r),({0:'Western Fibers',5:'Nebraska Industrial Hemp Processing',10:'Bast Fibre Technologies',14:'Pure Shenandoah',29:'IH Oilseeds'}[i]||'')].join(' ').toLowerCase().includes(q)}).sort((i,j)=>plants[i].localeCompare(plants[j]))
$('plant').innerHTML=filtered.map(i=>'<option value="'+i+'">'+plants[i]+' · '+sites[i].t+'</option>').join('')+'<option value="'+demo+'">Example only</option>'
let summary=filtered.length+' '+(k?activity[k]:'fiber & grain')+' records · '+new Set(filtered.map(i=>stateOf(sites[i]))).size+' states'
$('count').textContent=summary;$('totals').textContent=summary+' · '+filtered.filter(i=>sites[i].a==='R').length+' with activity reported in 2026. Select a location to review the evidence.'
$('list').innerHTML=filtered.map(i=>{let r=sites[i];return '<tr><td><button onclick="jump('+i+')">'+r.n+'</button>'+openTag(i)+'</td><td>'+r.t+'</td><td>'+activity[r.k]+'</td><td>'+dot(r)+ev[r.a]+'</td><td>'+acre(r)+'</td><td>'+(r.links.length?url(primary(r),'Website'):'—')+'</td></tr>'}).join('')
$('map').clearViewport?.();zoomed=false;choose(filtered.includes(selected)?selected:filtered[0]??-1)
}
$('export').onclick=()=>{
let rows=[['Operator','Reference town','Activity','Evidence as of 2026-12-15','Estimated harvested acres near town (50 road miles)','Omissions','Notes','Ownership or founding','Program','Grower/contact link','Sources'],...filtered.map(i=>{let r=sites[i];return [r.n,r.t,activity[r.k],ev[r.a],r.amt==null?'':Math.round(r.amt/1000)*1000,r.partial?'County data incomplete':'',r.note,r.owner,r.program,r.contact,[...r.links,r.ownership,r.proof].filter(Boolean).join(' | ')]})]
let a=document.createElement('a');a.download='NHA-processors-2026-12-15.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('plant').onchange=e=>choose(+e.target.value)
$('demo').onclick=()=>{data[demo]=[2027,2,2000,75,3500,2800,1600,3,25,60];choose(demo)}
$('clear').onclick=()=>{if(confirm('Clear inputs for '+plants[selected]+'?')){data[selected]=[];choose(selected);store()}}
$('zoom').onclick=()=>{$('map').clearViewport?.();zoomed=!zoomed;draw()}
$('onlyOpen').onchange=filter;$('q').oninput=filter
for(let id of ['type','status','state','channel'])$(id).onchange=filter
$('reset').onclick=()=>{for(let id of ['type','status','state','channel','q'])$(id).value='';$('onlyOpen').checked=false;selected=indPreview?1:4;filter()}
filter()

if(indPreview)window.addEventListener('resize',draw)
