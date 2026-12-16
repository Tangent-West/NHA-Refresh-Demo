const by=id=>document.getElementById(id), query=new URLSearchParams(location.search)
const where=by('where'), purpose=by('purpose'), codes=Object.keys(growFees)
for(const code of codes)where.add(new Option(growFees[code].name,code))
where.value=codes.find(k=>[k,growFees[k].name].includes(query.get('state')))||'MT'
if(query.get('type')==='private')purpose.value='private'
const link=(u,label)=>'<a href="'+u+'" target="_blank" rel="noopener">'+label+'</a>'
const phone=n=>'<a href="tel:+1'+n.replace(/\D/g,'')+'">'+n+'</a>'
const quote=(v,i)=>v==='?'?(i===1?'Collection fee unverified. Ask the program who collects and whether travel is extra.':'Analysis fee unverified. Confirm the per-lot price before booking.'):v
const labels=['Grower license','Sampling & inspection','THC analysis']
const names={AZ:['License','Fee table','Additional analysis','Harvest notice','State plan'],MI:['2026 registration','2026 testing'],SD:['2026 fees','2027 transition'],WA:['License','Collection','Testing'],IN:['State portal','Plan limits'],CO:['Registration','Sampling','Rule history']}
function render(){
 const c=where.value,row=growFees[c],priv=purpose.value==='private',route=labRoutes[c],program=row.usda?'USDA producer license':'State hemp program'
 const [,email,tel]=offices[row.name]
 if(location.protocol!=='file:')history.replaceState(null,'','?state='+c+(priv?'&type=private':''))
 by('usa').innerHTML=states.filter(([s])=>growFees[s]).map(([s,d])=>'<path data-code="'+s+'" d="'+d+'" fill="'+(s===c?'#e8a435':growFees[s].usda?'#a8c8ee':'#28745d')+'" stroke="white" stroke-width="1.8"><title>'+growFees[s].name+'</title></path>').join('')
 for(const button of by('islands').children)button.setAttribute('aria-pressed',button.dataset.code===c)
 by('contact').innerHTML='<b>'+row.name+' · '+program+'</b><br>'+phone(tel)+' &nbsp; <a href="mailto:'+email+'">'+email+'</a>'
 const fees=[row.license,row.sampling,row.analysis].map((v,i)=>'<div class="line"><b>'+labels[i]+'</b>'+quote(v,i)+'</div>').join('')
 const refs=row.refs.map((u,i)=>link(u,names[c]?.[i]|| (row.usda?['USDA licensing','Sampling guidance'][i]:new URL(u).hostname.replace('www.','')+(row.refs.length>1?' ('+(i+1)+')':'')))).join(' · ')
 by('price').innerHTML='<small>'+program+' · 2026</small><h2>'+row.name+'</h2>'+(priv?'<p>Use a private test to check biomass against a buyer’s specifications. Confirm the lab accepts your material and destination before shipping.</p><div class="line"><b>Ask for a written quote</b>List the crop year, lot, material, intended use, tests, reporting limits and deadline. Ask about shipping, sample size and the certificate of analysis.</div><div class="line"><b>Official sampling is separate</b>Check with the grower program before using a private result for compliance.</div><details><summary>View grower fees</summary>'+fees+'</details>':fees)+'<details><summary>Fee sources · '+row.review+'</summary>'+refs+'<p>Some schedules predate 2026. Confirm the applicable rates and exemptions. Unverified costs may still apply.</p></details>'
 const matches=labContacts.filter(r=>r[2].split(' ').includes(c))
 by('results').innerHTML=priv?'<h2>Private testing contacts</h2><p>U.S. providers to ask about biomass testing. Service in '+row.name+' and current pricing require confirmation. These are commercial service links.</p><div class="cardsN">'+privateLabs.map(([n,scope,u])=>'<article><h3>'+n+'</h3>'+scope+link(u,'View testing services')+'</article>').join('')+'</div>':
 '<h2>'+row.name+' · '+(route?.title||'Who can test my crop?')+'</h2><p>'+(route?.note||'Contact the licensing office above for the current sampler and lab list before arranging collection. No local roster has been verified here.')+'</p>'+
 (route?link(route.url,'View program guidance or roster'):'')+(c==='AZ'?' · '+link('https://agriculture.az.gov/about-us/divisions/agricultural-laboratory/laboratory-certification-approval/certified-laboratories','Arizona certification directory'):'')+
 (matches.length?'<div class="cardsN">'+matches.map(([n,p,reg,u])=>'<article><h3>'+n+'</h3>'+phone(p)+(u?link('https://'+u,'Lab website'):'')+'</article>').join('')+'</div><p class="fine">Selected contacts only. Confirm current authorization, service area and pricing before booking.</p>':'')
 by('correct').href='mailto:info@nationalhempassociation.org?subject='+encodeURIComponent(row.name+' hemp testing or fee update')+'&body='+encodeURIComponent('Please include the change, effective date and official source link.')
}
where.onchange=purpose.onchange=render
by('browse').onclick=()=>{by('all').open=true}
by('islands').onclick=by('usa').onclick=e=>{const c=e.target.dataset.code;if(c){where.value=c;render();if(innerWidth<=800)by('price').scrollIntoView()}}
function list(){
 const q=by('find').value.trim().toLowerCase()
 by('directory').innerHTML=labContacts.filter(([n,p,reg])=>q.length===2&&codes.includes(q.toUpperCase())?reg.split(' ').includes(q.toUpperCase()):n.toLowerCase().includes(q)).map(([n,p,reg])=>'<div class="labrow"><b>'+n+'</b>'+phone(p)+reg.split(' ').map(code=>'<button data-to="'+code+'" aria-label="See '+growFees[code].name+' program">'+code+'</button>').join('')+'</div>').join('')||'No match in this selection. Check the state program directly.'
}
by('directory').onclick=e=>{let c=e.target.dataset.to;if(!c)return;where.value=c;purpose.value='field';render();by('all').open=false;by('results').scrollIntoView()}
by('find').oninput=list
by('save').onclick=()=>{
 const table=[['State','Program',...labels,'Review date','Fee sources','Lab guidance','Lab source','Program phone'],...codes.map(k=>{let x=growFees[k],r=labRoutes[k];return [x.name,x.usda?'USDA':'State',x.license,quote(x.sampling,1),quote(x.analysis,2),x.review,x.refs.join(' | '),r?.note||'Contact licensing office',r?.url||'',offices[x.name][2]]})]
 const blob=new Blob(['\ufeff'+table.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='NHA-Hemp-Grower-Fees-2026.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
render();list()
