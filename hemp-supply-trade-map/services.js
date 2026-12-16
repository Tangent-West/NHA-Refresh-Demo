const leads=[
['United States','Mobile biochar','Applied Carbon','Field equipment','U.S. crop residue projects. Confirm local scheduling and whether hemp stalks or fines qualify.','https://www.appliedcarbon.com/technology'],
['United States','Residue intake','Standard Biochar','Maine · feedstock inquiries','Invites crop residue proposals. Ask about collection, delivered condition, fees and biochar return. Hemp intake unconfirmed.','https://standardbiochar.com/partners'],
['United States','Mobile biorefining','Charm Industrial','Biomass to bio-oil','Mobile pyrolysis described in a 2023 company report. Check current deployments, capacity and eligible material. No hemp purchasing or custom hire assumed.','https://charmindustrial.com/','https://charmindustrial.com/economic-impacts-of-charm-investments-final-report-08-25-23.pdf#page=6'],
['North America','Mobile hemp','Hemp Enterprises','Reported service · verify territory','Describes mobile and regional seed and fiber processing in North America. Confirm active units, current operator, state or province and reference jobs before relying on this lead.','https://hempent.com/'],
['Canada','Mobile hemp','Natural Fibre Technologies','Edmonton, Alberta · historical lead','Agricultural fiber processor. Ask whether mobile hemp decortication is still offered and whether its equipment can cross the border.','https://naturalfibretech.com/contact'],
['Canada','Mobile biochar','EraGrow','Farm trials','Reports mobile crop-residue trials. Its 2026 materials include barley straw and corn stover. Ask separately about hemp.','https://www.eragrow.ca/product'],
['Other countries','Mobile biochar','Bio Carbon Wales','United Kingdom · equipment','Advertises mobile pyrolysis equipment for purchase. Confirm availability, permitted feedstocks and operator arrangements.','https://www.biocarbonwales.com/pyrolysisunit']]
const el=id=>document.getElementById(id)
function render(){
let r=el('region').value,k=el('kind').value
el('providers').innerHTML=leads.filter(([g,t])=>(r==='Worldwide'||r===g||g==='North America'&&r!=='Other countries')&&(!k||t===k)).map(([g,t,n,role,note,u,ref])=>'<article><small>'+g+' · '+t+'</small><h2>'+n+'</h2><b>'+role+'</b><p>'+note+'</p><a href="'+u+'" target="_blank" rel="noopener">Company information ↗</a>'+(ref?' · <a href="'+ref+'">Company report ↗</a>':'')+'</article>').join('')||'<p>No screened lead in this selection. Try Worldwide.</p>'
}
function cost(){
let [tons,setup,rate,fixed,haul,payload]=['tons','setup','rate','fixed','haul','payload'].map(k=>el(k).valueAsNumber)
if(![tons,setup,rate,fixed,haul,payload].every(v=>Number.isFinite(v)&&v>=0)||!tons||!payload){el('cost').textContent='Complete all six fields. Tonnage and payload must be positive.';return}
let loads=Math.ceil(tons/payload),m=setup/tons+rate,f=fixed+loads*haul/tons
el('cost').textContent='Mobile $'+m.toFixed(2)+'/ton · Fixed site $'+f.toFixed(2)+'/ton with '+loads+' loads. '+(Math.abs(m-f)<.005?'Similar cost.':(m<f?'Mobile':'Fixed site')+' saves $'+Math.abs(m-f).toFixed(2)+'/ton.')+' Excludes resale value and shipment of finished goods.'
}
el('region').onchange=el('kind').onchange=render
document.querySelectorAll('input').forEach(i=>i.oninput=cost);cost();render()
