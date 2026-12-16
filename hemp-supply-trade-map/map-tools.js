/* Shared controls for the processor directory and its two logistics maps.
   Keep the original SVG and page controls as the source of the active selection. */
(()=>{
 const get=id=>document.getElementById(id)
 const processor=!!(get('plant')&&get('map')), portMap=!!(get('chart')&&get('port')), train=!!(get('atlas')&&get('origin'))
 if(!processor&&!portMap&&!train)return
 const map=get(processor?'map':train?'atlas':'chart')
 if(map.closest('.mapFrame'))return
 const content=train?map.parentElement:map
 const nativeFit=train?get('home'):get('zoom')
 const title=processor?'Processor map':portMap?'Port routes':'Truck & rail'
 const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls})
 const wrap=make('div','mapFrame'+(train?' railFrame':''))
 const tools=make('div','mapTools')
 const panel=make('dialog','mapDialog')
 const heading=make('div','mapHeading'),titleEl=make('h2','mapTitle'),pickers=make('div','mapPickers'),summary=make('div','mapSummary')
 const caption=make('div','mapCaption')
 const paths={
  expand:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5M4 4l5 5M20 4l-5 5M4 20l5-5M20 20l-5-5',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  reset:'M4 10a8 8 0 1 1 1.6 7M4 4v6h6',
  target:'M12 2v4M12 18v4M2 12h4M18 12h4M19 12a7 7 0 1 0-14 0a7 7 0 0 0 14 0M13 12a1 1 0 1 0-2 0a1 1 0 1 0 2 0',
  close:'M5 5l14 14M5 19L19 5'
 }
 function control(id,name,txt,action){
  const button=make('button','mapBtn mapBtn-'+id)
  button.type='button'
  button.setAttribute('aria-label',name)
  button.title=name
  button.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'+(txt?'<span>'+txt+'</span>':'')
  button.onclick=action
  return button
 }
 const more=control('plus','Zoom in','',()=>magnify(1.5))
 const less=control('minus','Zoom out','',()=>magnify(1/1.5))
 const reset=control('reset',train?'Reset corridor view':'Reset national view','',resetView)
 const enlarge=control('expand','Expand map','Expand',expand)
 const focus=control('target',processor?'Center on selected processor':'Fit selected route',processor?'Locate':'Fit route',focusRoute)
 const leave=control('close','Close expanded map','Close',()=>panel.close())
 const view=make('button','mapReview')
 view.type='button'
 view.textContent=processor?'View listing':'View costs'
 titleEl.textContent=title
 titleEl.id='mapDialogTitle'
 panel.setAttribute('aria-labelledby',titleEl.id)
 panel.append(heading,pickers,summary)
 heading.append(titleEl,leave)
 caption.setAttribute('aria-live','polite')
 summary.append(caption,view)
 document.body.append(panel)
 content.before(wrap)
 wrap.append(tools,content)
 tools.append(more,less,reset)
 if(!train)tools.append(focus)
 tools.append(enlarge)
 const controls=[]
 function addPicker(id,label){
  const origin=get(id),select=make('select','mapPicker'),holder=make('label','mapPickerLabel')
  holder.textContent=label
  holder.append(select)
  pickers.append(holder)
  controls.push([origin,select])
  select.onchange=()=>{
   const refocus=!train&&factor()>1
   if(!train)clear()
   origin.value=select.value
   origin.dispatchEvent(new Event('change',{bubbles:true}))
   if(refocus&&!nativeFit.disabled)focusRoute()
  }
 }
 if(train){
  addPicker('origin','Corridor')
  const modes=make('div','mapModes')
  for(const id of ['truck','rail']){
   const b=make('button','mapMode')
   b.type='button';b.dataset.mode=id;b.textContent=get(id).textContent;b.onclick=()=>get(id).click()
   modes.append(b)
  }
  pickers.append(modes)
 }else{
  addPicker(processor?'plant':'site',processor?'Processor':'Origin')
  if(portMap)addPicker('port','Port')
  nativeFit.hidden=true
 }
 function sync(){
  if(!train)focus.disabled=nativeFit.disabled
  less.disabled=factor()<=minZoom()+.001
  more.disabled=factor()>=maxZoom()-.001
  wrap.classList.toggle('mapCanPan',train||factor()>1.001||panel.open)
  if(!panel.open)return
  for(const [origin,select] of controls){
   if(select.innerHTML!==origin.innerHTML)select.innerHTML=origin.innerHTML
   select.value=origin.value
  }
  for(const mode of panel.querySelectorAll('[data-mode]'))
   mode.setAttribute('aria-pressed', String(get(mode.dataset.mode).classList.contains('sel')))
  const text=processor?[get('town')?.textContent,get('label')?.lastChild?.textContent.trim(),get('label')?.querySelector('.badge')?.textContent,document.querySelector('#company .indStatus')?'Open for contracts (demo)':'']:
   portMap?[get('distance')?.textContent,get('result')?.querySelector('.kpi')?.textContent,'Modeled cost']:
   [get('price')?.textContent+' / short ton','Modeled cost']
  const note=text.filter(Boolean).join(' · ')||(get('company')?.textContent||'')
  if(caption.textContent!==note)caption.textContent=note
 }
 // The page renderer controls the base map. A custom viewport persists across marker clicks.
 let custom=null
 function clear(){custom=null}
 function setView(box){
  custom=box
  map.setAttribute('viewBox',box.join(' '))
 }
 if(!train){
  map.clearViewport=clear
  map.mapViewport=unit=>{
   if(custom)setView(custom)
   const z=custom?1230/custom[2]:1/unit
   const symbolScale=panel.open?limit(1060/map.clientWidth,1.45,2.65):1.45
   return Math.min(1,symbolScale/z)
  }
 }
 function readBox(){const b=map.viewBox.baseVal;return [b.x,b.y,b.width,b.height]}
 function factor(){return train?zoom:1230/readBox()[2]}
 function minZoom(){return train ? .5 : 1}
 function maxZoom(){return train?8:10}
 function limit(v,min,max){return Math.max(min,Math.min(max,v))}
 function bound([x,y,w,h]){
  const horizontal=Math.min(w*.36,Math.max(0,(1230-w)*.45))
  const vertical=Math.min(h*.36,Math.max(0,(790-h)*.45))
  return [limit(x,-horizontal,1230-w+horizontal),limit(y,-vertical,790-h+vertical),w,h]
 }
 function resetView(){
  clear()
  if(train){fit();return}
  if(processor)zoomed=false
  else zoom=false
  draw()
  if(portMap)nativeFit.textContent='Fit route'
 }
 function focusRoute(){
  if(train){fit();return}
  clear()
  if(processor)zoomed=true
  else zoom=true
  draw()
  if(portMap)nativeFit.textContent='National view'
 }
 function magnify(multiplier,pointer){
  const z=limit(factor()*multiplier,minZoom(),maxZoom())
  const ratio=z/factor()
  if(Math.abs(1-ratio)<1e-6)return
  if(train){
   const bounds=map.getBoundingClientRect()
   if(pointer){dx-=((pointer.x-bounds.x)-bounds.width/2)*(1-1/ratio);dy-=((pointer.y-bounds.y)-bounds.height/2)*(1-1/ratio)}
   scale(ratio)
   return
  }
  if(z===1){resetView();return}
  const [x,y,w,h]=readBox()
  const pt=pointer?pointer.matrixTransform(map.getScreenCTM().inverse()):{x:x+w/2,y:y+h/2}
  setView(bound([pt.x+(x-pt.x)/ratio,pt.y+(y-pt.y)/ratio,1230/z,790/z]))
  draw()
 }
 function shift(x,y){
  if(train){
   dx=limit(dx+x,-map.clientWidth*zoom,map.clientWidth*zoom)
   dy=limit(dy+y,-map.clientHeight*zoom,map.clientHeight*zoom)
   draw()
   return
  }
  const [a,b,w,h]=readBox(),k=map.getScreenCTM().a
  setView(bound([a-x/k,b-y/k,w,h]))
 }
 const pointers=new Map()
 let dragged=false,move=0
 const separation=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 const point=e=>new DOMPoint(e.clientX,e.clientY)
 map.setAttribute('tabindex','0')
 map.setAttribute('aria-keyshortcuts','+ - Home ArrowLeft ArrowRight ArrowUp ArrowDown')
 if(train){map.onpointerdown=null;map.onpointermove=null}
 map.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  if(!pointers.size){dragged=false;move=0}
  pointers.set(e.pointerId,point(e))
 })
 map.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId)||(!e.buttons&&e.pointerType==='mouse'))return
  const last=pointers.get(e.pointerId),thisPoint=point(e),x=thisPoint.x-last.x,y=thisPoint.y-last.y
  const distance=pointers.size===2?separation():0
  pointers.set(e.pointerId,thisPoint)
  move+=Math.hypot(x,y)
  if(move<5)return
  dragged=true
  if(!map.hasPointerCapture(e.pointerId))map.setPointerCapture(e.pointerId)
  wrap.classList.add('mapDragging')
  if(distance){
   const [a,b]=pointers.values()
   magnify(separation()/distance,new DOMPoint((a.x+b.x)/2,(a.y+b.y)/2))
  }else if(train||factor()>1)shift(x,y)
 })
 const end=e=>{
  pointers.delete(e.pointerId)
  if(pointers.size===0)wrap.classList.remove('mapDragging')
 }
 window.addEventListener('pointerup',end)
 window.addEventListener('pointercancel',end)
 map.addEventListener('click',e=>{
  if(dragged&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 map.addEventListener('wheel',e=>{
  if(!panel.open||e.ctrlKey||e.metaKey)return
  e.preventDefault();magnify(Math.exp(-limit(e.deltaY,-140,140)*.0025),point(e))
 },{passive:false})
 map.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const actions={ArrowRight:()=>shift(-55,0),ArrowLeft:()=>shift(55,0),ArrowUp:()=>shift(0,55),ArrowDown:()=>shift(0,-55),'+':()=>magnify(1.5),'=':()=>magnify(1.5),'-':()=>magnify(1/1.5),Home:resetView}
  if(actions[e.key]){e.preventDefault();actions[e.key]()}
 })
 const backTo=make('div','mapAnchor')
 let review=false,wasNational=false
 function expand(){
  wasNational=!train&&factor()===1
  wrap.before(backTo)
  panel.insertBefore(wrap,summary)
  review=false
  document.documentElement.classList.add('mapModalOpen')
  panel.showModal()
  sync()
  leave.focus({preventScroll:true})
  if(!train&&map.clientWidth<700&&factor()===1&&!focus.disabled)focusRoute()
  else draw()
 }
 view.onclick=()=>{review=true;panel.close()}
 panel.addEventListener('close',()=>{
  backTo.replaceWith(wrap)
  document.documentElement.classList.remove('mapModalOpen')
  pointers.clear()
  if(wasNational&&map.clientWidth<700)resetView()
  else draw()
  if(review){
   const target=processor?get('detail'):document.querySelector('main aside')
   if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}
  }else enlarge.focus({preventScroll:true})
 })
 const updates=new MutationObserver(sync)
 updates.observe(map,{childList:true})
 sync()
})()
