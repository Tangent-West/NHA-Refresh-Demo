let id=siteID,rank=i=>distances[i].map((d,j)=>j).sort((a,b)=>distances[i][a]-distances[i][b]),closest=i=>rank(i)[0],port=closest(id),zoom=false
$('site').innerHTML=options;$('port').innerHTML=ports.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')
$('secondSite').insertAdjacentHTML('beforeend',options)
$('secondSite').onchange=()=>{$('chart').clearViewport?.();draw();calc()}
if(args.has('compare')&&args.get('compare')!==String(id))$('secondSite').value=args.get('compare')
function pair(ok,tons,d){
 const el=$('secondSite'),output=$('pairCost')
 for(const opt of el.options)opt.disabled=opt.value!==''&&+opt.value===id
 if(el.value!==''&&+el.value===id)el.value=''
 output.replaceChildren()
 if(el.value==='')return
 const j=+el.value,miles=distances[j][port]
 const line=(tag,msg)=>{const p=document.createElement(tag);p.textContent=msg;output.append(p)}
 line('strong','To '+ports[port][0])
 for(const n of [id,j]){
  const distance=distances[n][port]
  line('p',sites[n].t+' · '+fmt(distance)+' mi'+(ok?' · '+money(cost(distance)/tons)+'/ton':''))
 }
 if(ok){
  const delta=(cost(miles)-cost(d))/tons
  line('b',Math.abs(delta)<0.005?'Same estimated cost per ton.':sites[delta<0?j:id].t+' costs '+money(Math.abs(delta))+' less per ton.')
 }else line('b','Enter a payload and rates to compare costs.')
 line('small','Same load and rates to the port gate. Second site · '+labels[sites[j].a]+'.')
}
function chooseSite(i){id=i;setPort(closest(i))}
function setPort(j){port=j;$('rail').value='';draw();calc()}
function draw(){
let s=sites[id],p=ports[port],actual=port===closest(id),[a,b]=s.xy,[x,y]=p[1]
$('site').value=id;$('port').value=port
$('status').textContent=labels[s.a]+' · '+kinds[s.k]+'. Confirm the dispatch point.'
$('portlink').innerHTML=link(p[2],'Port / terminal information')
$('lane').textContent=s.t+' → '+p[0];$('distance').textContent=fmt(distances[id][port])+' mi'
$('mode').textContent=actual?'Solid blue · simplified road route':'Dashed line · indicative only. Mileage follows roads.'
const second=val('secondSite')!==''?+val('secondSite'):-1
const alt=second!==id&&sites[second], [ax,ay]=alt?alt.xy:[a,b]
const startX=Math.min(a,x,ax),endX=Math.max(a,x,ax),startY=Math.min(b,y,ay),endY=Math.max(b,y,ay)
let w=zoom?Math.max(240,(endX-startX)*1.45,(endY-startY)*2.15):1230,h=w*790/1230,k=w/1230
if(alt)$('mode').textContent='Blue · origin   /   Orange · comparison   /   Dashed lines show endpoints only.'
$('chart').setAttribute('viewBox',zoom?[(startX+endX-w)/2,(startY+endY-h)/2,w,h].join(' '):'0 0 1230 790')
if($('chart').mapViewport)k=$('chart').mapViewport(k)
let map=states.map(([abbr,d])=>'<path fill="#faf9ef" stroke="#c4cebf" stroke-width="'+k+'" d="'+d+'"/>').join('')
map+='<path fill="none" stroke="#145ee1" stroke-width="'+5*k+'" '+(actual?'':'stroke-dasharray="'+9*k+' '+8*k+'"')+' d="'+(actual?shapes[id]:'M'+s.xy+'L'+p[1])+'"/>'
if(alt)map+='<path fill="none" stroke="#cf5a13" stroke-width="'+4.6*k+'" '+(port===closest(second)?'':'stroke-dasharray="'+9*k+' '+8*k+'"')+' d="'+(port===closest(second)?shapes[second]:'M'+alt.xy+'L'+p[1])+'"/>'
function pin(pos,name,action,c,active,square=false){
 let [u,v]=pos
 return '<g transform="translate('+u+' '+v+') scale('+k+')" class="mapchoice" onclick="'+action+'"><title>'+name+'</title>'+(active?'<circle r="16" fill="#fff" stroke="#145ee1" stroke-width="3"/>':'')+(square?'<rect x="-8" y="-8" width="16" height="16" rx="2"':'<circle r="8"')+' stroke="white" stroke-width="1.7" fill="'+c+'"/></g>'}
for(let [i,v] of sites.entries())if(i!==id&&i!==second&&v.k!=='X')map+=pin(v.xy,v.n,'chooseSite('+i+')','#337f68',false)
for(let [j,v] of ports.entries())if(j!==port)map+=pin(v[1],v[0],'setPort('+j+')','#a2572b',false,true)
if(alt)map+=pin(alt.xy,alt.n,'chooseSite('+second+')','#cf5a13',true).replace('#145ee1','#cf5a13')
map+=pin(s.xy,s.n,'chooseSite('+id+')','#075741',true)+pin(p[1],p[0],'setPort('+port+')','#a2572b',true,true)
for(let [u,v,n,dy] of [[a,b,s.t,b>y?35:-23],[x,y,p[0],y>=b?35:-23],...(alt&&Math.hypot(a-ax,b-ay)>70*k&&Math.hypot(x-ax,y-ay)>70*k?[[ax,ay,alt.t,ay>y?35:-23]]:[])])map+='<text pointer-events="none" text-anchor="'+(zoom?'middle':u>1040?'end':u<180?'start':'middle')+'" transform="translate('+u+' '+v+') scale('+k+')" y="'+dy+'">'+n+'</text>'
$('chart').innerHTML=map
}
function settings(){return ['load','rate','min','handling'].every(s=>val(s)!==''&&$(s).validity.valid)}
const cost=d=>Math.max(+val('min'),d*+val('rate'))+(+val('handling'))
function calc(){
let ok=settings(),tons=+val('load'),d=distances[id][port],total=cost(d),unit=d=>ok?money(cost(d)/tons):'—'
pair(ok,tons,d)
$('result').innerHTML=ok?'<small>Illustrative through port gate</small><div class=kpi>'+unit(d)+' / ton</div>'+money(total)+' per load · '+fmt(d)+' mi':'Enter a valid payload and rates to see estimates.'
$('railResult').textContent=ok&&val('rail')&&$('rail').validity.valid?'Rail option '+money(+val('rail')/tons)+'/ton. Difference versus truck '+money((+val('rail')-total)/tons)+'/ton.':'No route-specific quote applied.'
$('lanes').innerHTML=rank(id).map(j=>{let d=distances[id][j];return '<tr class="'+(j===port?'active':'')+'"><td><button onclick="setPort('+j+')">'+ports[j][0]+'</button></td><td>'+fmt(d)+'</td><td>'+(ok?money(cost(d)):'—')+'</td><td>'+unit(d)+'</td></tr>'}).join('')
$('national').innerHTML=sites.map((s,i)=>{if(s.k==='X')return '';let j=closest(i),d=distances[i][j];return '<tr><td><button onclick="chooseSite('+i+');window.scrollTo(0,0)">'+s.n+' · '+s.t+'</button></td><td>'+labels[s.a]+'</td><td>'+ports[j][0]+'</td><td>'+fmt(d)+'</td><td>'+unit(d)+'</td></tr>'}).join('')
}
$('download').onclick=()=>{let rows=[['Reference town','Operator','Evidence','Port area','OSRM driving miles','Material','Net US tons','USD/mile','Minimum','Handling','Illustrative USD/load','Illustrative USD/ton','Model date']];for(let [i,r] of sites.entries())if(r.k!=='X')for(let j of rank(i)){let d=distances[i][j];rows.push([r.t,r.n,labels[r.a],ports[j][0],d,val('cargo'),val('load'),val('rate'),val('min'),val('handling'),settings()?cost(d).toFixed(2):'',settings()?(cost(d)/val('load')).toFixed(2):'','2026-12-15'])}saveText('NHA-port-lanes.csv',csv(rows))}
$('quote').onclick=()=>location.href='match.html?site='+id+'&mode=freight&port='+port+'&load='+(settings()?val('load'):'')+'&material='+$('cargo').selectedIndex
$('site').onchange=()=>chooseSite(+$('site').value);$('port').onchange=()=>setPort(+$('port').value)
$('zoom').onclick=()=>{$('chart').clearViewport?.();zoom=!zoom;$('zoom').textContent=zoom?'National view':'Fit route';draw()}
$('closest').onclick=()=>setPort(closest(id))
for(let key of ['load','rate','min','handling','rail'])$(key).oninput=()=>{if(key==='load')$('rail').value='';calc()}
$('cargo').onchange=()=>{$('load').value=$('cargo').selectedIndex?'':'7.58';$('rail').value='';calc()}
draw();calc()
