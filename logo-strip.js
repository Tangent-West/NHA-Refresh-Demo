// A slow native-scroll strip. Visually reorder only fully offscreen items: never
// duplicate links or change their DOM reading order. The directory stays static.
(() => {
  'use strict';
  const mounted=new Map();
  function mount(host) {
    if(mounted.has(host))return mounted.get(host);
    const viewport=host.querySelector('[data-logo-viewport]'),group=host.querySelector('[data-logo-group]'),toggle=host.querySelector('[data-logo-toggle]');
    if(!viewport||!group||!toggle)return null;
    const original=[...group.children];
    const visual=[...original],orders=original.map(item=>item.style.order);
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
    let userPaused=false,hovered=false,focused=false,onScreen=false,destroyed=false,frame=0,lastTime=null,stride=0,cycle=0,lastOrder=0;
    const listen=(target,type,fn,options)=>{target.addEventListener(type,fn,options);return()=>target.removeEventListener(type,fn,options);};
    const cleanups=[];
    const stop=()=>{window.cancelAnimationFrame(frame);frame=0;lastTime=null;};
    function measure() {
      const first=visual[0],second=visual[1];
      stride=first&&second?second.offsetLeft-first.offsetLeft:0;
      cycle=group.scrollWidth;
    }
    const canMove=()=>!destroyed&&!mq.matches&&!userPaused&&!hovered&&!focused&&!document.hidden&&onScreen&&stride>0&&cycle>viewport.clientWidth+1;
    function tick(time) {
      frame=0;if(!canMove()){lastTime=null;return;}
      const elapsed=lastTime===null?0:Math.min(64,Math.max(0,time-lastTime));lastTime=time;
      viewport.scrollLeft+=elapsed*cycle/60000;
      // The first logo plus its gap is completely outside the viewport before
      // visually moving it to the end. DOM reading order and link identity stay fixed.
      let limit=original.length;
      while(stride>0&&viewport.scrollLeft>=stride&&limit-->0){
        const offset=viewport.scrollLeft-stride;
        const first=visual.shift();first.style.order=String(++lastOrder);visual.push(first);viewport.scrollLeft=offset;
      }
      frame=window.requestAnimationFrame(tick);
    }
    function refresh() {
      toggle.hidden=mq.matches||cycle<=viewport.clientWidth+1;
      toggle.textContent=userPaused?'Play logos':'Pause logos';
      toggle.setAttribute('aria-pressed',String(userPaused));
      host.classList.toggle('is-reduced-motion',mq.matches);
      const moving=canMove();host.classList.toggle('is-logo-moving',moving);
      if(moving){if(!frame){lastTime=null;frame=window.requestAnimationFrame(tick);}}else stop();
    }
    function visibility() {
      if(typeof IntersectionObserver!=='function'){
        const rect=host.getBoundingClientRect();onScreen=rect.bottom>0&&rect.top<(window.innerHeight||document.documentElement.clientHeight);
      }
      refresh();
    }
    const controller=Object.freeze({
      pause(){userPaused=true;refresh();},
      play(){userPaused=false;refresh();},
      destroy(){
        if(destroyed)return;destroyed=true;stop();cleanups.forEach(fn=>fn());intersection?.disconnect();resize?.disconnect();
        original.forEach((item,index)=>{item.style.order=orders[index];});
        toggle.hidden=true;mounted.delete(host);
      },
    });
    mounted.set(host,controller);
    cleanups.push(listen(toggle,'click',()=>{userPaused=!userPaused;refresh();}));
    cleanups.push(listen(host,'pointerenter',event=>{if(event.pointerType!=='touch'){hovered=true;refresh();}}));
    cleanups.push(listen(host,'pointerleave',()=>{hovered=false;refresh();}));
    cleanups.push(listen(host,'focusin',()=>{focused=true;refresh();}));
    cleanups.push(listen(host,'focusout',event=>{focused=host.contains(event.relatedTarget);refresh();}));
    cleanups.push(listen(viewport,'pointerdown',event=>{if(event.pointerType==='touch'){userPaused=true;refresh();}},{passive:true}));
    cleanups.push(listen(viewport,'wheel',event=>{if(Math.abs(event.deltaX)>0){userPaused=true;refresh();}},{passive:true}));
    cleanups.push(listen(document,'visibilitychange',visibility));
    cleanups.push(listen(window,'resize',()=>{measure();visibility();},{passive:true}));
    const preference=()=>{measure();refresh();};
    mq.addEventListener('change',preference);cleanups.push(()=>mq.removeEventListener('change',preference));
    const intersection=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{onScreen=entries.some(entry=>entry.isIntersecting);refresh();},{threshold:0.01}):null;
    intersection?.observe(host);
    const resize=typeof ResizeObserver==='function'?new ResizeObserver(()=>{measure();refresh();}):null;
    resize?.observe(viewport);resize?.observe(group);
    measure();visibility();return controller;
  }
  function scan() {
    for(const [host,controller]of mounted)if(!host.isConnected)controller.destroy();
    document.querySelectorAll('[data-nha-logo-strip]').forEach(mount);
  }
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
  scan();window.NHALogoStrip=Object.freeze({mount});
})();
