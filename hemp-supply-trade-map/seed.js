const seedEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const el=id=>document.getElementById(id),norm=s=>s.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[^a-z0-9]/g,'')
const region=r=>r[1]==='Canada'?'Canada':r[1]==='Other'||r[1].split(' ')[0].length===2?'United States':'Other countries'
const pos={Germany:[10,51],Finland:[26,64],Italy:[12,42],'United Kingdom':[-3,55],'New Zealand':[171,-42],Canada:[-105,57],Poland:[19,52],France:[2,46],Czechia:[15,49],Australia:[134,-25],'United States':[-98,38]}
const original=el('legendN').textContent
const usaStory=el('story').innerHTML
const areas=r=>region(r)==='United States'?r[1].split(' '):[r[1]]
const isSupplier=r=>!['Breeder · licensing','Seed program','Breeding program','Grower cooperative'].includes(r[3])
function places(){
 el('place').options.length=1
 for(let k of [...new Set(suppliers.filter(s=>el('scope').value==='Worldwide'||region(s)===el('scope').value).flatMap(areas))].sort())el('place').add(new Option(k==='Other'?'State unconfirmed':stateNames[k]||k,k))
}
function draw(){
let f=el('kind').value,a=el('place').value,q=norm(el('search').value)
let pool=suppliers.filter(r=>(region(r)===el("scope").value||el("scope").value==="Worldwide")&&(!el('sellers').checked||isSupplier(r))&&(!f||r[2].includes(f))&&norm(r.slice(0,5).join(' ')+' '+(r[1]==='Other'?'':areas(r).map(k=>stateNames[k]||k).join(' '))).includes(q)),rows=pool.filter(r=>!a||areas(r).includes(a))
rows.sort((a,b)=>a[0].localeCompare(b[0]))
el('matches').textContent='View '+rows.length+(rows.length===1?' result':' results')
el('seedOverview').hidden=!!q
const local=el('scope').value==='United States'
el('storyToggle').textContent=local?'Follow Ursa Alta from trial to supplier':'Compare international seed sources'
el('story').innerHTML=local?usaStory:'<small>International seed sourcing</small><h2>'+(el('scope').value==='Canada'?'Canadian seed contacts':'Compare seed origins')+'</h2><p>Ask the supplier which varieties have been tested near your latitude. Request the trial year, location, crop use and results.</p><p>Confirm the country where the seed lot was produced and who can distribute it in your state. A company may operate in several countries.</p><a href="imports.html?product=seed">Review U.S. entry steps →</a>'
el('legendN').textContent=local?original:'Country markers show contact markets only. Use the region list for individual listings. Cross-border delivery is unverified.'
el('seedmap').setAttribute('viewBox',local?'0 0 1230 790':globeView.join(' '))
el('seedmap').setAttribute('aria-label',local?'Seed contact states':'Seed contact countries')
if(!local){
 const countries=[...new Set(pool.map(r=>region(r)==='United States'?'United States':r[1]))]
 el('seedmap').innerHTML='<g fill="#d7e5de" stroke="white" stroke-width=".38">'+land+'</g>'+countries.map(name=>'<circle data-region="'+name+'" cx="'+worldPoint(pos[name][0],-pos[name][1])[0]+'" cy="'+worldPoint(pos[name][0],-pos[name][1])[1]+'" r="3.4" stroke="white" fill="'+(name===a?'#c46b13':'#074632')+'" style="cursor:pointer"><title>'+name+'</title></circle>').join('')
}else el('seedmap').innerHTML=states.filter(([s])=>s!=='DC').map(([s,d])=>{let count=pool.filter(r=>r[1].split(' ').includes(s)).length
return '<path d="'+d+'" fill="'+(s===a?'#f4bd53':count?'#074632':'#dbe5df')+'" stroke="#fff" stroke-width="2" '+(count?'data-region="'+s+'" style="cursor:pointer"':'')+'><title>'+s+' · '+count+' listings</title></path>'}).join('')
el('total').textContent=rows.length+(rows.length===1?' matching listing':' matching listings')
el('cards').innerHTML=rows.map(row=>{
 const [n,l,k,t,v,txt,u,r]=row
 const location=l==='Other'?'United States · State unconfirmed':region(row)==='United States'?areas(row).map(code=>stateNames[code]||code).join(', ')+' · United States':l
 const visit=n==='Cornell University'?'Licensing office':u===r?'Visit supplier':'Contact or catalog'
 return '<details class="seed-result"><summary><span class="seed-result-name">'+seedEscape(n)+'</span><span class="seed-result-location">'+seedEscape(location)+'</span><span class="seed-result-type">'+seedEscape(k)+'<small>'+seedEscape(t)+'</small></span><span class="seed-result-toggle">Details <span aria-hidden="true"></span></span></summary><div class="seed-result-details"><p class="seed-result-varieties">'+seedEscape(v)+'</p><p>'+seedEscape(txt)+'</p><div class="seed-result-links"><a href="'+seedEscape(u)+'" target="_blank" rel="noopener noreferrer">'+visit+' <span aria-hidden="true">↗</span></a>'+(r!==u?'<a target="_blank" rel="noopener noreferrer" href="'+seedEscape(r)+'">Source details <span aria-hidden="true">↗</span></a>':'')+'</div></div></details>'
}).join('')||'<p>No exact directory match. Try a supplier name or reset the search. Some trial sources are historical.</p>'
}
el('seedmap').onclick=e=>{let s=e.target.dataset.region;if(s==='United States'){el('scope').value=s;places();draw();return}if(s){el('place').value=el('place').value===s?'':s;draw()}}
el('search').value=new URLSearchParams(location.search).get('find')||''
if(el('search').value)el('scope').value='Worldwide'
const stateNames={CA:'California',CO:'Colorado',DE:'Delaware',NY:'New York',NC:'North Carolina',SC:'South Carolina',TN:'Tennessee',AZ:'Arizona',MT:'Montana',SD:'South Dakota',MN:'Minnesota',WI:'Wisconsin',OR:'Oregon',PA:'Pennsylvania'}
el('storyToggle').onclick=e=>e.currentTarget.setAttribute('aria-expanded',String(e.currentTarget.getAttribute('aria-expanded')!=='true'))
el('search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();el('total').focus()}}
el('editFilters').onclick=()=>{el('search').focus();el('seedFilters').scrollIntoView()}
places()
el('scope').onchange=()=>{places();draw()}
for(let id of ['kind','search','place','sellers'])el(id).oninput=draw
el('reset').onclick=()=>{el('sellers').checked=false;el('scope').selectedIndex=0;places();for(let id of ['kind','search','place','sellers'])el(id).value='';draw()};draw()