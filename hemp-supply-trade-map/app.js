const $=id=>document.getElementById(id),money=n=>'$'+Math.round(n).toLocaleString('en-US')
const lanes=[
{code:'mt',name:'IND HEMP',city:'Fort Benton',port:'Tacoma',hub:'Shelby',rr:'BNSF',road:['Falls','Missoula','Spokane','Ellensburg'],rail:['Whitefish','Spokane','Wenatchee','Everett'],miles:700,local:120,line:1400,info:'Shelby appears in Montana’s freight plan as a truck and BNSF bulk transfer site. Tacoma’s North Intermodal Yard lists BNSF and UP. A bulk transfer site may lack container lifts.',ask:'Ask Shelby and BNSF about export box availability, minimum volume, lifting equipment and a Tacoma booking. Also check direct rail loading near Fort Benton.'},
{code:'ks',name:'South Bend Industrial Hemp',city:'Great Bend',port:'Houston',hub:'Hutchinson',rr:'BNSF or UP',road:['Wichita','OKC','Dallas'],rail:['Wichita','OKC','Worth','Temple'],miles:680,local:65,line:1250,info:'Kansas & Oklahoma Railroad connects Great Bend with the regional network. Watco lists BNSF and Union Pacific interchanges at Hutchinson. Both serve Barbours Cut. The model trucks to Hutchinson.',ask:'Ask Watco about loading near Great Bend versus trucking to Hutchinson. Confirm container handling, rail interchange and final terminal delivery to Barbours Cut.'},
{code:'il',name:'Tiger Fiber',city:'Sauget',port:'New Orleans',hub:'Dupo',rr:'Union Pacific',road:['Memphis','Jackson'],rail:['Bluff','Rock','Alexandria','BR'],miles:690,local:10,line:1200,info:'Tiger Fiber reported continued operation in November 2026 during restructuring. Confirm the Sauget shipping address and current terms. Union Pacific lists a nearby terminal in Dupo. Port NOLA has on-dock rail.',ask:'Verify the active plant and ask UP about Dupo export acceptance, connecting service and any local switching needed for Napoleon Avenue.'}]
let i=0,rail=false,all=false,zoom=1,dx=0,dy=0,A,L
const defaults={density:100,fill:90,limit:20,single:false,rate:3,min:300,transfer:250,port:350,extra:'',distance:50,bales:10,budget:25}
const labels={density:'Packed density · kg/m³',fill:'Volume used · %',limit:'Cargo cap · short tons',single:'Dedicated one-ton shipment',rate:'Truck · $/mile',min:'Truck minimum · $',transfer:'Rail transfer · $',port:'Port allowance · $',extra:'Additional vessel costs · $/box',distance:'Farm miles · one way',bales:'Stalk tons per truck',budget:'Haul budget · $/stalk ton',miles:'Direct road miles',local:'Road miles to rail',line:'Rail linehaul · $/box'}
function fields(id,keys){$(id).innerHTML=keys.split(' ').map(k=>{let v=k in A?A[k]:L[i][k];return '<label class=row>'+labels[k]+'<input id="'+k+'" '+(k==='single'?'type=checkbox '+(v?'checked':''):'type=number step=any min="'+(['density','fill','limit','bales','rate'].includes(k)?0.01:0)+'" max="'+(k==='fill'?100:10000000)+'" value="'+v+'"')+'></label>'}).join('')
for(let el of $(id).querySelectorAll('input')){el.oninput=()=>{let k=el.id;if(k!=='single'&&(!el.validity.valid||(!el.value&&k!=='extra')))return;(k in A?A:L[i])[k]=k==='single'?el.checked:el.value===''?'':+el.value;calc()};el.onblur=()=>{if(!el.validity.valid||el.value===''&&el.id!=='extra')el.value=el.id in A?A[el.id]:L[i][el.id]}}}
function inputs(){fields('packing','density fill limit single');fields('rates','miles local rate min line transfer port');fields('sea','extra');fields('farm','distance bales budget')}
function calc(){
let cap=Math.min(A.limit,76.4*A.fill/100*A.density/907.185),tons=A.single?1:cap,valid=tons<=cap
const trip=m=>Math.max(A.min,m*A.rate),parts=(l,r)=>r?[trip(l.local),l.line,A.transfer,A.port]:[trip(l.miles),0,0,A.port],sum=a=>a.reduce((a,b)=>a+b,0),unit=n=>valid?money(n/tons):'Over capacity'
let l=L[i],costs=parts(l,rail),total=sum(costs)
$('price').textContent=valid?unit(total):'—';$('loadtext').textContent=valid?money(total)+' per box · '+tons.toFixed(2)+' short tons':'One ton exceeds box capacity'
$('costtitle').textContent='Illustrative port cost · '+(A.single?'dedicated':'full load')
let colors=['#09836c','#175de4','#e29830','#728599']
$('breakdown').innerHTML='<small>Per box · '+(rail?l.local+' mi + rail':l.miles+' road mi')+'</small><div class=bar>'+costs.map((n,j)=>'<div style="background:'+colors[j]+';flex:'+n+'"></div>').join('')+'</div>'+costs.map((n,j)=>!rail&&(j===1||j===2)?'':'<div class=row><span><i style="background:'+colors[j]+'"></i>'+[rail?'Truck to rail':'Trucking','Rail linehaul','Transfer','Port allowance'][j]+'</span><b>'+money(n)+'</b></div>').join('')
$('capacity').textContent='40 ft high cube · '+cap.toFixed(2)+' tons at full load ('+(cap/A.limit*100).toFixed(0)+'% of weight allowance). '+(cap<A.limit?'Space runs out first.':'Weight limits the load.')
$('extended').textContent=A.extra===''?'No offshore cost entered. Ask for a vessel booking to a named destination or an explicit allocation to an agreed offshore point.':unit(total+A.extra)+' per short ton including the entered vessel amount. Check for duplicate port charges.'
$('rows').innerHTML=L.map((x,j)=>'<tr class="'+(i===j?'active':'')+'"><td><button onclick="selectLane('+j+')">'+x.name+'</button><br>'+x.city+', '+x.code.toUpperCase()+'</td><td>'+x.port+'</td><td>'+x.miles+'</td><td>'+x.hub+'</td><td>'+unit(sum(parts(x,false)))+'</td><td>'+unit(sum(parts(x,true)))+'</td></tr>').join('')
$('impact').textContent=money(trip(A.distance)/A.bales)+' per raw ton at '+A.distance+' miles. '+(A.budget*A.bales<A.min?'The truck minimum exceeds the haul budget.':'The budget covers up to '+Math.floor(A.budget*A.bales/A.rate)+' loaded miles.')+' Uses the same truck rate and minimum. Separate from hurd costs.'
}
const layers=['Processors','Truck','Rail','Ports','Checkpoints']
$('layers').innerHTML=layers.map((s,j)=>'<label><input type=checkbox checked id=c'+j+'>'+s+'</label>').join('')
$('layers').onchange=draw
function draw(){
let box=$('atlas'),w=box.clientWidth,h=box.clientHeight;if(!w)return
let on=layers.map((_,j)=>$('c'+j).checked),l=L[i],list=all?L:[l],coords=list.flatMap(x=>[x.code,x.port,x.hub,...x.rail,...x.road].map(k=>pt[k])),bounds=d=>[Math.min(...coords.map(p=>p[d])),Math.max(...coords.map(p=>p[d]))], [x,X]=bounds(0),[y,Y]=bounds(1),s=zoom*Math.min((w-Math.min(235,w*.4))/(X-x),(h-165)/(Y-y)),u=w/2-(X+x)*s/2+dx,v=h/2-(Y+y)*s/2+dy-4
let html='<g transform="translate('+u+' '+v+') scale('+s+')">'+neighbors.map(d=>'<path fill="#e4eae4" d="'+d+'"/>').join('')+states.map(([k,d])=>'<path d="'+d+'" stroke="#bdccbf" stroke-width="1.2" vector-effect="non-scaling-stroke" fill="'+(k===l.code.toUpperCase()?'#e1efdd':'#f7f7ee')+'"/>').join('')+'</g>'
function loc(k){return [u+s*pt[k][0],v+s*pt[k][1]]}
let labelsPlaced=[]
function label(k,t,a,b,size=13,anchor='start'){let [m,n]=loc(k);m+=a;n+=b;let len=t.length*size*.56;m=Math.max(7+ (anchor==='end'?len:0),Math.min(w-7-(anchor==='end'?0:len),m));if(Math.abs(m-loc(k)[0])>len+20)return;labelsPlaced.push([m-(anchor==='end'?len:0),n,len]);html+='<text x="'+m+'" y="'+n+'" font-size="'+size+'" text-anchor="'+anchor+'">'+t+'</text>'}
function path(keys,color,dash,width){let str=keys.map(k=>loc(k).join(',')).join(' ');html+='<polyline fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'" points="'+str+'"/>'}
for(let r of list){
let road=[r.code,...r.road,r.port],train=[r.hub,...r.rail,r.port]
if(on[1])path(road,'#07816a','7 6',rail?2.6:4)
if(on[2]){path(train,'#195add','none',rail?5:3);path(train,'white','1 8',1.5);if(on[1])path([r.code,r.hub],'#07816a','3 4',3)}
}
for(let r of list){
let left=r.code==='mt',j=L.indexOf(r)
function mark(k,body){let [a,b]=loc(k);html+='<g class="mark" onclick="selectLane('+j+')" transform="translate('+a+' '+b+')"><title>'+r.name+' · '+k+'</title>'+body+'</g>'}
if(on[4]){mark(r.hub,'<path d="M0 -8L8 0L0 8L-8 0Z" fill="#f3a62e" stroke="white" stroke-width="2"/>');label(r.hub,r.hub,left?9:14,left&&w<540?-30:left?-8:24,12)}
if(on[3]){mark(r.port,'<rect x="-10" y="-10" width="20" height="20" rx="4" fill="#143446" stroke="white" stroke-width="2"/><path d="M0 -6V6M-6 0Q0 11 6 0M-3 -3H3" stroke="white" stroke-width="1.7" fill="none"/>');label(r.port,r.port,0,29,14,r.code==='ks'?'end':'start')}
if(on[0]){mark(r.code,'<circle r="16" fill="#047251" opacity=".15"/><circle r="8" fill="#057450" stroke="white" stroke-width="3"/>');label(r.code,r.city,r.code==='il'?12:-1,r.code==='il'?-13:-16,w<500?12:15,r.code==='ks'?'end':'start')}
if(!all&&left&&w>540){if(on[2]){label('Whitefish','Whitefish',-20,-13,12);label('Spokane','Spokane',-24,-13,12)}if(on[1])label('Missoula','Missoula',-20,22,12)}
}
for(let [k,d,[a,b]] of states){a=a*s+u;b=b*s+v+(k==='WA'?26:0);if(s>.64&&a>15&&a<w-15&&b>25&&b<h-25&&!labelsPlaced.some(([m,n,len])=>a>m-22&&a<m+len+22&&Math.abs(n-b)<24))html+='<text style="fill:#82968e;stroke:none;letter-spacing:2px" x="'+a+'" y="'+b+'" font-size="11" text-anchor="middle">'+k+'</text>'}
box.innerHTML=html;$('key').innerHTML=[on[1]?'<b style="color:#067960">┅ Truck</b>':'',on[2]?'<b style="color:#195add">━ Rail</b>':'',on[4]?'<b style="color:#a46105">◆ Handoff</b>':''].join('')+'<br>Schematic · town locations'
$('overview').textContent=all?'Selected route':'All corridors'
}
function fit(){zoom=1;dx=dy=0;draw()}
function display(){let l=L[i];$('origin').value=i;$('rail').className=rail?'sel':'';$('truck').className=rail?'':'sel';$('carrier').textContent=l.name+' · Rail candidate · '+l.rr;$('route').textContent=[l.city,...(rail?[l.hub]:[]),l.port].join(' → ');$('desc').textContent=l.info;$('ask').textContent=l.ask;$('checks').textContent=rail?'Verify pickup → transfer → rail booking → port gate.':'Verify pickup → truck appointment → port gate.';calc();draw()}
function selectLane(j){i=j;all=false;inputs();fit();display()}
$('origin').innerHTML=lanes.map((r,j)=>'<option value="'+j+'">'+r.city+', '+r.code.toUpperCase()+' → '+r.port+'</option>').join('')
$('origin').onchange=e=>selectLane(+e.target.value)
$('truck').onclick=()=>{rail=false;display()};$('rail').onclick=()=>{rail=true;display()}
$('overview').onclick=()=>{all=!all;fit()};$('home').onclick=fit
function scale(f){let z=Math.min(8,Math.max(.4,zoom*f));dx*=z/zoom;dy*=z/zoom;zoom=z;draw()}
$('plus').onclick=()=>scale(1.4);$('minus').onclick=()=>scale(1/1.4)
let start,svg=$('atlas')
svg.onpointerdown=e=>{start=[e.clientX-dx,e.clientY-dy]}
svg.onpointermove=e=>{if(start&&e.buttons){if(Math.abs(e.clientX-start[0]-dx)+Math.abs(e.clientY-start[1]-dy)<3)return;svg.setPointerCapture(e.pointerId);dx=e.clientX-start[0];dy=e.clientY-start[1];draw()}}
window.onpointerup=()=>start=null
$('reset').onclick=()=>{A={...defaults};L=lanes.map(l=>({...l}));rail=false;selectLane(i)}
$('reset').click();new ResizeObserver(draw).observe(svg)
