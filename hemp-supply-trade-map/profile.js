const $=k=>document.getElementById(k),val=k=>$(k).value.trim(), put=(k,x)=>$(k).textContent=x
let url='',domain='',current=''
const choices=['Accepting new grower contracts','Accepting new processing contracts','Purchasing harvested crops','Providing seed or agronomy support','Offering toll processing','Seeking manufacturing or offtake agreements','Open to export inquiries']
const sample={n:'Prairie Example Mill',t:'Illustrative facility',k:'F',links:['https://example.org']}
$('facility').add(new Option('Try an example facility','demo'))
sites.map((s,i)=>[s,i]).sort(([a],[b])=>a.n.localeCompare(b.n)).forEach(([s,i])=>$('facility').add(new Option(s.n+' · '+s.t,i)))
const q=new URLSearchParams(location.search).get('site')
$('facility').value=sites[q]&&/^\d+$/.test(q)?q:'demo'
function show(){
const checked=Array.from($('choices').querySelectorAll(':checked')).map(e=>'• '+e.value)
put('name',(sites[current]||sample).n)
const demoListing=shownOpen(current)
$('name').closest('aside').querySelector('small').textContent=demoListing?'Profile preview · Demo':'Profile preview · Unverified'
if(demoListing)$('name').insertAdjacentHTML('beforeend',openTag(current,checked.some(t=>t.includes('contracts'))))
else if(checked.length)$('name').insertAdjacentHTML('beforeend','<span class="openTag">Open <span>Demo</span></span>')
put('offers',checked.length?[...checked,val('windowText')].filter(Boolean).join('\n'):'')
put('view',[val('about'),val('varieties')?'Seed varieties — '+val('varieties'):'',...['material','area','spec'].map((k,i)=>val(k)?['Intake','Service area','Requirements'][i]+' — '+val(k):'')].filter(Boolean).join('\n\n'))
const invalid=['annual','available'].some(k=>!$(k).validity.valid)||val('annual')&&val('available')&&+val('annual')<+val('available')
const needBasis=(val('annual')||val('available'))&&!val('basis')
put('warning',invalid?'Check figures. Remaining intake cannot exceed annual capacity.':needBasis?'Add the reporting year and material to display these figures.':'')
const out=[]
if($('show').checked&&!invalid&&!needBasis){
 for(let k of ['annual','available'])if(val(k))out.push((k==='annual'?'Annual input capacity':'Remaining intake')+' — '+Number(val(k)).toLocaleString('en-US')+' '+val('units'))
 if(out.length)out.unshift(val('basis'))
 if(val('output'))out.push('Output — '+val('output'))
}
put('capacity',out.length?'Company-reported figures\n'+out.join('\n'):'')
$('capacity').style.whiteSpace='pre-line'
put('contact',val('publicEmail')&&$('publicEmail').validity.valid?'Direct processor inquiries':'')
}
function init(){
current=val('facility')
const s=sites[current]||sample
domain=s.links.length?new URL(s.links[0]).hostname.replace(/^www\./,''):''
put('domain',domain?'Website on file — '+domain:'No direct website on file. Independent review available.')
put('name',s.n);put('town',s.t);put('route','')
$('work').placeholder=current==='demo'?'Try owner@example.org':'Your business email'
$('choices').replaceChildren()
const list=s.k==='X'?['Cannabinoid ingredient inquiries','Extraction services']:['D','P'].includes(s.k)?['Research partnerships','Business inquiries']:choices
for(let label of list){const box=document.createElement('input'),wrapper=document.createElement('label');box.type='checkbox';box.value=label;wrapper.append(box,' '+label);$('choices').append(wrapper)}
if(url)URL.revokeObjectURL(url);url='';$('logoView').hidden=true;$('logoView').removeAttribute('src');put('error','')
$('logoView').classList.remove('indOriginal')
$('website').replaceChildren();put('sampleNote','')
if(indSite(current)){
 $('logoView').classList.add('indOriginal');$('logoView').src='ind-hemp.svg';$('logoView').hidden=false
 $('website').innerHTML='<a href="https://indhemp.com/" target="_blank" rel="noopener">indhemp.com ↗</a>'
 if(shownOpen(current)){
  put('sampleNote','Demo only. Claim and contract availability are unconfirmed.')
  $('about').value=s.k==='F'?'Industrial hemp fiber processing · 1500 27th Street, Fort Benton, MT':'Hemp grain and oilseed processing · 1288 MT Highway 80, Fort Benton, MT'
  $('publicEmail').value=''
  for(let c of $('choices').querySelectorAll('input'))c.checked=/Accepting new|agronomy|export/.test(c.value)
 }
}
show()
}
$('facility').onchange=()=>{
const next=val('facility')
if([...$('editor').querySelectorAll('input,textarea')].some(x=>x.type==='checkbox'?x.checked:x.value)&&!confirm('Switch locations and clear this draft?')){$('facility').value=current;return}
$('editor').reset();$('facility').value=next;init()
}
$('path').onclick=()=>{
if(!val('work')||!$('work').validity.valid){put('route','Enter a valid email address to see the proposed path.');return}
const matched=domain&&val('work').split('@').pop().toLowerCase()===domain.toLowerCase()
put('route',(matched?'Company domain matches.':'Independent review needed. This address may still qualify.')+'\n1. Confirm your inbox using a single-use link.\n2. '+(matched?'A previously approved company contact confirms your role for this facility. If none exists, NHA checks through a published business contact.':'NHA confirms your role using an independently sourced business number or an existing authorized contact.')+'\n3. Once approved, manage this location. Only approved contacts can change where inquiries go.\n\nPreview only. No email was sent.')
$('route').style.whiteSpace='pre-line'
}
$('work').oninput=()=>put('route','')
$('logo').onchange=()=>{
const f=$('logo').files[0],img=$('logoView');img.hidden=true;img.classList.remove('indOriginal');put('error','')
if(url)URL.revokeObjectURL(url);url=''
if(!f)return
if(!['image/jpeg','image/png'].includes(f.type)||f.size>2097152){put('error','Choose a PNG or JPEG of 2 MB or less.');return}
img.onload=()=>img.hidden=false;img.onerror=()=>put('error','This image could not be displayed.');img.src=url=URL.createObjectURL(f)
}
$('editor').onsubmit=e=>e.preventDefault()
$('editor').oninput=e=>{if(e.target.id!=='facility')show()}
init()
