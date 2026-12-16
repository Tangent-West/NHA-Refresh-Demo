(()=>{
const nav=document.querySelector('.atlasNav'),main=document.getElementById('navToggle'),links=document.getElementById('atlasLinks'),groups=Array.from(nav.querySelectorAll('.navGroup>button')),small=matchMedia('(max-width: 800px)')
function set(b,v){b.setAttribute('aria-expanded',String(v))}
function close(){for(const b of groups)set(b,false);set(main,false);links.classList.remove('open')}
main.onclick=()=>{const active=links.classList.toggle('open');set(main,active)}
for(const b of groups)b.onclick=()=>{const flag=b.getAttribute('aria-expanded')!=='true';close();set(b,flag)}
document.addEventListener('click',e=>{if(!nav.contains(e.target)||e.target.closest('a'))close()})
nav.addEventListener('keydown',e=>{if(e.key==='Escape'){const b=small.matches?main:groups.find(x=>x.getAttribute('aria-expanded')==='true');close();b?.focus()}})
nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))close()})
small.addEventListener('change',close)
if(location.hash==='#faq'&&location.pathname.endsWith('/trade.html')){nav.querySelector('#navToggle span').textContent='FAQs';nav.querySelector('a[href$="#faq"]').setAttribute('aria-current','location')}
})()

;(()=>{
const paths=[
'M3 21V10l6 3v-3l6 3V4h4l2 17H3Zm4-4v1m5-1v1m5-1v1',
'M12 21v-7C12 6 16 3 22 3c0 7-3 10-10 10Zm0 4C12 11 8 8 2 8c0 6 3 9 10 9ZM7 21h10',
'M3 17V5h12v12H9m6-9h4l3 5v4h-1M3 17h2m10 0h2M9 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z',
'M5 2h10l4 4v16H5zM14 2v5h5M9 11h6m-6 4h4',
'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01']
function icon(el,i){el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" width="18" height="18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[i]+'"/></svg>')}
document.querySelectorAll('.atlasNav .navGroup').forEach((g,i)=>{icon(g.querySelector('button'),i);icon(g.querySelector('strong'),i)})
icon(document.querySelector('#atlasLinks>a'),5)
if(location.protocol==='https:'||location.hostname==='127.0.0.1')fetch('api/me',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
 if(data?.admin)document.querySelector('#toolList4').insertAdjacentHTML('beforeend','<a href="report.html"'+(location.pathname.endsWith('/report.html')?' aria-current="page"':'')+'>NHA report</a>')
}).catch(()=>{})
})()
