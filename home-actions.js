// Home-only active action. The hero owns the destination; this bar mirrors it after scroll.
(() => {
  'use strict';
  window.mountNhaHomeActions = function mountNhaHomeActions({hero,footer=document.getElementById('foot')}={}) {
    const action=hero?.querySelector('.nha-cover__cta');
    if (!hero || !action) throw new Error('Mount the homepage hero before its active action bar.');
    const bar=document.createElement('aside');
    bar.className='nha-home-actions';bar.hidden=true;bar.setAttribute('aria-label','Selected NHA action');
    const inner=document.createElement('div');inner.className='nha-home-actions__inner';
    const brand=document.createElement('span');brand.className='nha-home-actions__brand';brand.setAttribute('aria-label','National Hemp Association');
    const media=window.NHAMedia;
    const cover=hero.querySelector('.nha-cover'),policyVideo=window.NHAPolicyVideo;
    let watch=null,policySlot=null,actionRow=null,policyPlayer=null;
    const inertBefore=new Map();
    const policyEvent=open=>hero.dispatchEvent(new CustomEvent('nha:policy-message',{detail:{open},bubbles:true}));
    const restoreHero=()=>{
      cover?.classList.remove('nha-cover--policy-message');
      if(policySlot)policySlot.hidden=true;
      if(watch)watch.setAttribute('aria-expanded','false');
      for(const [node,inert]of inertBefore)node.inert=inert;
      inertBefore.clear();
    };
    if(cover&&policyVideo?.available()) {
      actionRow=document.createElement('div');actionRow.className='nha-cover__action-row';
      action.parentNode.insertBefore(actionRow,action);actionRow.appendChild(action);
      watch=document.createElement('button');watch.type='button';watch.className='nha-cover__watch';watch.innerHTML='<span class="nha-cover__watch-icon">'+policyVideo.playIcon+'</span><span>Watch video</span>';
      watch.setAttribute('aria-label','Watch '+(media?.policyMessage?.title||'Pushing Progress')+' campaign film');
      watch.setAttribute('aria-expanded','false');watch.setAttribute('aria-controls','nha-home-policy-player');
      actionRow.appendChild(watch);
      policySlot=document.createElement('div');policySlot.id='nha-home-policy-player';policySlot.className='nha-cover__policy-player';policySlot.hidden=true;cover.appendChild(policySlot);
      watch.addEventListener('click',()=>{
        if(policyPlayer)return;
        policySlot.hidden=false;cover.classList.add('nha-cover--policy-message');watch.setAttribute('aria-expanded','true');
        for(const node of [cover.querySelector('.nha-cover__text'),cover.querySelector('.nha-cover__chapters'),cover.querySelector('.nha-cover__playback'),cover.querySelector('.nha-cover__sequence')].filter(Boolean)){inertBefore.set(node,node.inert);node.inert=true;}
        policyPlayer=policyVideo.open(policySlot,{returnFocus:watch,onOpen(){policyEvent(true);schedule();},onClose(){policyPlayer=null;restoreHero();policyEvent(false);schedule();}});
        if(!policyPlayer)restoreHero();
      });
    }
    if(media?.brand?.mark) {
      const image=document.createElement('img');image.src=new URL(media.brand.mark,new URL(media.base,document.baseURI)).href;image.alt='NHA';image.width=54;image.height=26;brand.appendChild(image);
    } else brand.textContent='NHA';
    const link=document.createElement('a');link.className='nha-home-actions__button';link.setAttribute('data-active-hero-action','');
    inner.append(brand,link);bar.appendChild(inner);document.body.appendChild(bar);
    const spacer=document.createElement('div');spacer.className='nha-home-actions-space';spacer.setAttribute('aria-hidden','true');
    if(footer?.parentNode)footer.parentNode.insertBefore(spacer,footer);else document.body.appendChild(spacer);
    document.documentElement.classList.add('nha-home-actions-mounted');
    let frame=0,destroyed=false;
    const visible=(rect,height)=>rect.height>0 && rect.bottom>0 && rect.top<height;
    function measure() {
      frame=0;if(destroyed)return;
      const height=window.innerHeight||document.documentElement.clientHeight;
      const bounds=action.getBoundingClientRect(),end=footer?.getBoundingClientRect();
      const show=!policyPlayer && hero.isConnected && action.isConnected && bounds.height>0 && bounds.bottom<=0 && !(end&&visible(end,height)) && !document.hidden;
      if(bar.hidden===!show)return;
      if(!show&&!document.hidden&&bar.contains(document.activeElement)) {
        const next=visible(bounds,height)?action:footer?.querySelector('a,button')||action;
        next.focus();
      }
      bar.hidden=!show;
    }
    function schedule() {if(!destroyed&&!frame)frame=window.requestAnimationFrame(measure);}
    const intersection=typeof IntersectionObserver==='function'?new IntersectionObserver(schedule,{threshold:[0,1]}):null;
    intersection?.observe(action);if(footer)intersection?.observe(footer);
    const resize=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;
    resize?.observe(hero);if(footer)resize?.observe(footer);
    const keepFocusVisible=event=>{
      if(bar.hidden||bar.contains(event.target)||typeof event.target.getBoundingClientRect!=='function')return;
      const rect=event.target.getBoundingClientRect(),barRect=bar.getBoundingClientRect();
      if(rect.bottom>barRect.top&&rect.top<(window.innerHeight||document.documentElement.clientHeight)) event.target.scrollIntoView({block:'center',behavior:'instant'});
    };
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
    document.addEventListener('visibilitychange',schedule);document.addEventListener('focusin',keepFocusVisible);
    function update({action:label,url}={}) {
      if(destroyed)return;
      link.textContent=label??action.firstElementChild?.textContent??action.textContent;
      link.setAttribute('href',url??action.getAttribute('href'));
      // The campaign message stays available while each chapter keeps its own CTA.
      schedule();
    }
    update();
    return Object.freeze({update,destroy(){
      if(destroyed)return;destroyed=true;
      policyPlayer?.close({focus:false});restoreHero();policySlot?.remove();
      if(actionRow){actionRow.parentNode?.insertBefore(action,actionRow);actionRow.remove();}
      window.cancelAnimationFrame(frame);intersection?.disconnect();resize?.disconnect();
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);
      document.removeEventListener('visibilitychange',schedule);document.removeEventListener('focusin',keepFocusVisible);
      document.documentElement.classList.remove('nha-home-actions-mounted');bar.remove();spacer.remove();
    }});
  };
})();
