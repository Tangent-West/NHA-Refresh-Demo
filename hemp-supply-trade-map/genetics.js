const sources=["https://hemp.ucdavis.edu/news/2025-multi-state-hemp-variety-trial-preliminary-report-northern-california-performance-fiber","https://www.uvm.edu/d10-files/documents/2025-03/2024-Grain-hemp-VT-report-final.pdf#page=2","https://hemp.ucdavis.edu/sites/g/files/dgvnsk12601/files/media/documents/2022%20Grain%20%26%20Fiber%20Hemp%20Variety%20Trials.pdf#page=1","https://www.ndsu.edu/agriculture/sites/default/files/2022-06/Industrial%20Hemp%20Variety%20Performance%20in%20North%20Dakota%202018.pdf#page=1"],records=[[0,"Earlina 8FC","Grain","Monoecious","",""],[0,"Henola","Grain","Monoecious","",""],[0,"Mona 16","Grain","Monoecious","",""],[0,"Ostara 9","Grain","Monoecious","",""],[0,"Białobrzeskie","Dual","Monoecious","",""],[0,"Fedora 17","Dual","Monoecious","",""],[0,"Futura 83","Dual","Monoecious","",""],[0,"Neo","Dual","Dioecious","",""],[1,"Białobrzeskie","Grain","Unspecified","International Hemp","42.3"],[1,"Carmenecta","Grain","Unspecified","International Hemp","0.00"],[1,"Futura 83","Grain","Unspecified","KonopiUS Seeds","50.7"],[1,"Ursa Grande","Grain","Unspecified","Cornell University","0.00"],[1,"Ursa Alta","Grain","Unspecified","Cornell University","0.00"],[1,"Henola","Grain","Unspecified","International Hemp","15.1"],[1,"IH Williams (SSBeta)","Grain","Unspecified","IND Hemp","0.00"],[1,"Jurassic","Grain","Unspecified","Verve Seeds","10.4"],[1,"Mona 16","Grain","Unspecified","KonopiUS Seeds","21.3"],[1,"Nashinoide 15","Grain","Unspecified","KonopiUS Seeds","14.1"],[1,"Ostara 9","Grain","Unspecified","KonopiUS Seeds","9.60"],[1,"X59","Grain","Unspecified","IND Hemp","0.00"],[2,"Białobrzeskie","Fiber","Monoecious","",""],[2,"Carmenecta","Fiber","Dioecious","",""],[2,"Enectarol","Fiber","Dioecious","",""],[2,"Fibror 79","Fiber","Monoecious","",""],[2,"Futura 75","Fiber","Monoecious","",""],[2,"Futura 83","Fiber","Monoecious","",""],[2,"Muka","Fiber","Monoecious","",""],[2,"Orion 33","Fiber","Monoecious","",""],[2,"Santhica 70","Fiber","Monoecious","",""],[2,"USO 31","Fiber","Monoecious","",""],[2,"Amaze Auto","Grain","Dioecious","",""],[2,"Białobrzeskie","Grain","Monoecious","",""],[2,"CFX-2","Grain","Dioecious","",""],[2,"Earlina 8FC","Grain","Monoecious","",""],[2,"Grandi","Grain","Dioecious","",""],[2,"Henola","Grain","Monoecious","",""],[2,"NWG 2463","Grain","Dioecious","",""],[2,"NWG 4000","Grain","Dioecious","",""],[2,"Orion 33","Grain","Monoecious","",""],[2,"T3H2006","Grain","Dioecious","",""],[2,"USO 31","Grain","Monoecious","",""],[2,"Vega","Grain","Monoecious","",""],[3,"CRS-1","Grain","Dioecious","HGI",""],[3,"CFX-1","Dual","Dioecious","HGI",""],[3,"CFX-2","Grain","Dioecious","HGI",""],[3,"Grandi","Grain","Dioecious","HGI",""],[3,"Katani","Grain","Dioecious","HGI",""],[3,"Picolo","Grain","Dioecious","HGI",""],[3,"Canda","Dual","Monoecious","PIHG",""],[3,"Delores","Dual","Monoecious","PIHG",""],[3,"Joey","Dual","Monoecious","PIHG",""],[3,"X-59","Grain","Dioecious","Terramax",""]]
const meta=[['CA',2025,'Northern California','UC Davis · Table 1'],['VT',2024,'Alburgh','University of Vermont · Grain trial'],['MI',2022,'Chatham','Michigan university trials · Tables 1 and 2'],['ND',2018,'Langdon','North Dakota State University · Table 1']]
sources.push('https://www.uvm.edu/d10-files/documents/2025-03/2024-Hemp-Fiber-VT-Report-Final.pdf#page=3')
meta.push(['VT',2024,'Alburgh','University of Vermont · Fiber trial, Table 2'])
for(let [s,names] of [['Cornell University',['Ursa Alta','Ursa Grande']],['King’s Agriseeds',['Białobrzeskie','Carmenecta','Henola']],['KonopiUS Seeds',['Fedora 17','Ferimon 12','Fibror 79','Futura 83','Kompolti','Mona 16','Nashinoide 15','Tiborszallasi']],['Verve Seeds',['Jurassic']]])for(let v of names)records.push([4,v,'Fiber','Unspecified',s,''])
const $=k=>document.getElementById(k),val=k=>$(k).value.trim(),put=(k,t)=>$(k).textContent=t
const codes='AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ')
function options(id,labels,empty){if(empty)$(id).add(new Option(empty,''));for(let l of labels)$(id).add(new Option(l,l))}
options('state',codes,'All states');options('where',codes,'Choose a state');options('year',[...new Set(meta.map(t=>t[1]))],'All years')
const uses=['Fiber','Grain','Dual'],types=['Monoecious','Dioecious','Unspecified']
options('use',uses,'All uses');options('sex',types,'All types');options('purpose',uses,'Select use');$('purpose').required=true;options('type',['Unknown',...types.slice(0,2),'Other / mixed'])
const norm=v=>v.toLowerCase().normalize('NFD').replace(/ł/g,'l').replace(/[^a-z0-9]/g,'')
function detail(r){
 if(!r){put('var','No matching trial');$('info').innerHTML='<p>This selection has no published records in the current collection. That does not imply no hemp was grown.</p><a href="#record">Prepare a report →</a>';return}
 let [i,v,u,t,s,o]=r,[st,y,town,lab]=meta[i];put('var',v)
 $('info').innerHTML='<p>'+town+', '+st+' · '+y+'</p><p>'+u+' · '+(t==='Unspecified'?'Variety type left unassigned':t)+'</p>'+(s?'<p>Company in the trial report — '+s+'</p>':'')+(o?'<p>'+o+'% of plants were recorded as monoecious in this trial. This is a field observation.</p>':'')+(v==='T3H2006'?'<p>The grain variety was evaluated in a later fiber replant. Read the trial limitations.</p>':'')+'<p><a href="'+sources[i]+'" target="_blank" rel="noopener">'+lab+' ↗</a></p><p><a href="match.html?variety='+encodeURIComponent(v+(t==='Unspecified'?'':' · '+t))+'">Ask a processor about this variety →</a></p><button id=compare>Find this variety in all trials</button>'
 $('info').insertAdjacentHTML('beforeend',supplierLinks(s,v))
 $('compare').onclick=()=>reset(v)
}
function render(){
 let rows=records.filter(([i,v,u,t,s])=>{const [st,yr]=meta[i];return(!val('state')||val('state')===st)&&(!val('year')||+val('year')===yr)&&(!val('use')||val('use')===u)&&(!val('sex')||val('sex')===t)&&norm(v+' '+s).includes(norm(val('query')))})
 let selected=new Set(rows.map(r=>meta[r[0]][0]))
 put('summary',rows.length+' records · '+selected.size+' states represented')
 $('map').innerHTML=states.filter(([s])=>s!=='DC').map(([s,d])=>'<path d="'+d+'" stroke="white" stroke-width="2" fill="'+(s===val('state')?'#f4bd53':selected.has(s)?'#074632':'#dae2df')+'" data-state="'+s+'"><title>'+s+' · '+rows.filter(r=>meta[r[0]][0]===s).length+' matching records</title></path>').join('')
 $('list').innerHTML=rows.map(([i,v,u,t,s],j)=>'<tr><td><button data-row="'+j+'">'+v+'</button></td><td>'+meta[i][2]+', '+meta[i][0]+'</td><td>'+meta[i][1]+'</td><td>'+u+'</td><td>'+t+'</td><td>'+(s||'—')+'</td></tr>').join('')||'<tr><td colspan="6">No matching records. Adjust the filters or reset.</td></tr>'
 $('list').onclick=e=>{if(e.target.dataset.row!==undefined){detail(rows[e.target.dataset.row]);$('report').scrollIntoView({block:'nearest'})}}
 detail(rows[0])
}
function reset(v=''){for(let k of ['state','year','use','sex'])$(k).value='';$('query').value=v;render()}
$('reset').onclick=()=>reset()
$('map').onclick=e=>{let s=e.target.dataset.state;if(s){$('state').value=s===val('state')?'':s;render()}}
for(let k of ['state','year','use','sex','query'])$(k).oninput=render
reset(new URLSearchParams(location.search).get('variety')||'')
$('form').oninput=()=>{$('field').hidden=$('kind').selectedIndex>1;put('which',['Growing state','Growing state','Planned state','Sales territory','Receiving state'][$('kind').selectedIndex]);$('save').hidden=true;put('draft','Prepare the draft to review your changes.')}
$('form').onsubmit=e=>{
 e.preventDefault();let planted=!$('field').hidden
 $('save').hidden=true
 if(planted&&((val('plant')&&val('plant').slice(0,4)!==val('when'))||(val('plant')&&val('bloom')&&val('bloom')<val('plant')))){put('draft','Check the planting year and flowering date.');return}
 let lines=['NHA · Unverified draft · '+val('kind'),val('vname')+' · '+val('purpose')+' · '+val('when'),$('which').textContent+' — '+val('where'),'Reported type — '+val('type')]
 for(let [k,label] of Object.entries({source:'Seed source',...(planted?{observed:'Observed pattern',plant:'Planted',bloom:'First flower',water:'Water',acres:'Acres',results:'Results'}:{}),proof:'Evidence'}))if(val(k))lines.push(label+' — '+val(k))
 put('draft',lines.join('\n'));$('save').hidden=false;$('draft').scrollIntoView({block:'nearest'})
}
$('save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('draft').textContent],{type:'text/plain'}));a.download='NHA-variety-draft.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
