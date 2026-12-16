// Opt-in motion for decorative artwork only. Source photographs and map controls stay still.
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = window.matchMedia('(any-pointer: coarse), (pointer: coarse)');
  const property = '--nha-parallax-y';
  const entries = new Map();
  const excluded = 'img,video,iframe,a,button,input,select,textarea,label,table,h1,h2,h3,p,[tabindex],[role="button"],[contenteditable]:not([contenteditable="false"]),svg:not([aria-hidden="true"]),canvas:not([aria-hidden="true"])';
  let frame = 0, needsRefresh = false;
  const disabled = () => reduced.matches || coarse.matches || document.hidden;
  const setOffset = (entry,value) => {
    const offset = value.toFixed(2)+'px';
    if (entry.value===offset) return;
    entry.value=offset;
    entry.layer.style.setProperty(property,offset);
  };
  const reset = () => { for (const entry of entries.values()) setOffset(entry,0); };
  const restore = entry => {
    if (entry.original) entry.layer.style.setProperty(property,entry.original,entry.priority);
    else entry.layer.style.removeProperty(property);
  };
  const schedule = () => {
    if (!frame) frame=window.requestAnimationFrame(update);
  };
  const observer = typeof IntersectionObserver==='function' ? new IntersectionObserver(changes=>{
    for (const change of changes) {
      const entry=entries.get(change.target);
      if (!entry) continue;
      entry.visible=change.isIntersecting;
      if (!entry.visible) setOffset(entry,0);
    }
    if (!disabled() && [...entries.values()].some(entry=>entry.visible)) schedule();
  },{rootMargin:'80px 0px',threshold:0}) : null;
  function scan() {
    const found=new Set();
    for (const container of document.querySelectorAll('[data-parallax]')) {
      const layer=container.querySelector('[data-parallax-layer]');
      if (!layer || layer.closest('[data-parallax]')!==container || layer.getAttribute('aria-hidden')!=='true' || layer.matches(excluded) || layer.querySelector(excluded)) continue;
      found.add(container);
      const amount=container.getAttribute('data-parallax')?.trim();
      const requested=amount ? Number(amount) : 12;
      const strength=Number.isFinite(requested) ? Math.max(0,Math.min(12,requested)) : 12;
      const current=entries.get(container);
      if (current?.layer===layer) {current.strength=strength;continue;}
      if (current) {restore(current);observer?.unobserve(container);}
      entries.set(container,{layer,strength,visible:!observer,value:null,original:layer.style.getPropertyValue(property),priority:layer.style.getPropertyPriority(property)});
      observer?.observe(container);
    }
    for (const [container,entry] of entries) if (!found.has(container)) {
      restore(entry);observer?.unobserve(container);entries.delete(container);
    }
  }
  function update() {
    frame=0;
    if (needsRefresh) {needsRefresh=false;scan();}
    if (disabled()) {reset();return;}
    const height=window.innerHeight || document.documentElement.clientHeight;
    for (const [container,entry] of entries) {
      if (!entry.visible) continue;
      const rect=container.getBoundingClientRect();
      if (!height || !rect.height || rect.bottom<0 || rect.top>height) {setOffset(entry,0);continue;}
      const progress=(height-rect.height-2*rect.top)/(height+rect.height);
      setOffset(entry,Math.max(-1,Math.min(1,progress))*entry.strength);
    }
  }
  function refresh() {needsRefresh=true;schedule();}
  function environmentChanged() {
    if (disabled()) {
      if (frame) window.cancelAnimationFrame(frame);
      frame=0;reset();
    } else refresh();
  }
  for (const query of [reduced,coarse]) {
    if (query.addEventListener) query.addEventListener('change',environmentChanged);
    else query.addListener(environmentChanged);
  }
  document.addEventListener('visibilitychange',environmentChanged);
  window.addEventListener('scroll',()=>{
    if (!disabled() && [...entries.values()].some(entry=>entry.visible)) schedule();
  },{passive:true});
  window.addEventListener('resize',()=>{if(!disabled()) schedule();},{passive:true});
  if (typeof MutationObserver==='function') new MutationObserver(changes=>{
    if (changes.some(change=>change.type==='childList')) refresh();
  }).observe(document.documentElement,{childList:true,subtree:true});
  window.NHAMotion=Object.freeze({refresh});
  refresh();
})();
