const $=id=>document.getElementById(id),val=id=>$(id).value.trim(),money=v=>v.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}),fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:1}),args=new URLSearchParams(location.search),siteID=args.has('site')&&sites[+args.get('site')]&&sites[+args.get('site')].k!=='X'?+args.get('site'):4
const labels={R:'2026 activity reported',H:'Historical / limited',L:'Listed capability',D:'Related',V:'Unverified lead',P:'Proposed'},kinds={F:'Stalks',G:'Grain',B:'Fiber and grain',D:'Related / research',P:'Project'}
const options=sites.map((s,i)=>[s,i]).filter(([s])=>s.k!=='X').sort(([a],[b])=>a.n.localeCompare(b.n)).map(([r,i])=>'<option value="'+i+'">'+r.n+' · '+r.t+'</option>').join('')
function saveText(name,text){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:name.endsWith('.csv')?'text/csv':'text/plain'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function csv(rows){return rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')}
function link(h,t){return '<a href="'+h+'" target="_blank" rel="noopener">'+t+'</a>'}
function links(r){return [...new Map([[r.contact,'Contact / grower page'],[r.proof,'Program'],[r.ownership,'Ownership'],[r.links[0],'Website']].filter(([u])=>u)).entries()].map(([u,l])=>link(u,l)).join(' · ')}
document.querySelectorAll('.top a').forEach(a=>{if(a.pathname===location.pathname)a.classList.add('active')})
