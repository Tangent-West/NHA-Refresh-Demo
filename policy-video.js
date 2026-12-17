// Optional demonstration message. Media loads only after a visitor opens a player.
(() => {
  'use strict';
  const players=new Set();
  const playIcon='<svg class="nha-policy-play-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7Z" fill="currentColor"/></svg>';
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const settings=()=>window.NHAMedia?.policyMessage;
  const available=()=>!!(settings()?.enabled&&settings().video&&settings().poster);
  const mediaURL=path=>new URL(path,new URL(window.NHAMedia.base,document.baseURI)).href;
  let serial=0;
  function markup() {
    if(!available())return '';
    const config=settings();
    if(config.partnerUrl){
      const seconds=Number.isFinite(config.duration)?Math.floor(config.duration):0;
      const duration=seconds>0
        ? `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`
        : '';
      return `<section class="nha-policy-video nha-policy-video--campaign" aria-labelledby="policy-message-title">
        <div class="nha-policy-campaign__backdrop" aria-hidden="true"><img src="${esc(mediaURL(config.poster))}" alt="" decoding="async"></div>
        <div class="nha-policy-campaign__copy">
          <span class="eyebrow">Policy campaign</span>
          <h1 id="policy-message-title">${esc(config.title)}</h1>
          <p class="nha-policy-campaign__description">${esc(config.description)}</p>
          <a class="nha-policy-campaign__partner" href="${esc(config.partnerUrl)}">Become a founding partner</a>
          ${config.demoOnly?'<p class="nha-policy-campaign__note">Campaign proposal for review.</p>':''}
        </div>
        <div class="nha-policy-campaign__film">
          <div class="nha-policy-video__slot" data-nha-policy-player>
            <button type="button" class="nha-policy-video__launch" data-nha-policy-open aria-label="Watch ${esc(config.title)} campaign film">
              <img src="${esc(mediaURL(config.poster))}" alt="" width="${config.width}" height="${config.height}" decoding="async">
              <span><span class="nha-policy-video__watch-label">${playIcon}<span>Watch campaign film</span></span>${duration?`<span>${duration}</span>`:''}</span>
            </button>
          </div>
        </div>
      </section>`;
    }
    return `<section class="nha-policy-video" aria-labelledby="policy-message-title"><div class="nha-policy-video__intro"><span class="eyebrow">${config.demoOnly?'Demonstration video':'Policy &amp; advocacy'}</span><h2 id="policy-message-title">${esc(config.title)}</h2></div><div class="nha-policy-video__slot" data-nha-policy-player><button type="button" class="nha-policy-video__launch" data-nha-policy-open aria-label="Watch ${esc(config.title)}"><img src="${esc(mediaURL(config.poster))}" alt=""${config.width&&config.height?` width="${config.width}" height="${config.height}"`:''} loading="lazy"><span>Watch video ${playIcon}</span></button></div></section>`;
  }
  function open(container,{onOpen=()=>{},onClose=()=>{},returnFocus=null}={}) {
    if(!available()||!container)return null;
    for(const player of [...players])player.close({focus:false});
    const config=settings(),original=container.innerHTML;
    const panel=document.createElement('div');panel.className='nha-policy-player';
    panel.setAttribute('role','region');panel.setAttribute('aria-label',config.title);
    const bar=document.createElement('div');bar.className='nha-policy-player__bar';
    const title=document.createElement('span');title.id='nha-policy-player-title-'+ ++serial;title.textContent=config.title;
    const closeButton=document.createElement('button');closeButton.type='button';closeButton.className='nha-policy-player__close';closeButton.textContent='Close video';
    const video=document.createElement('video');video.className='nha-policy-player__video';video.controls=true;video.playsInline=true;video.preload='none';video.loop=false;
    video.setAttribute('aria-labelledby',title.id);video.setAttribute('tabindex','0');
    video.poster=mediaURL(config.poster);
    if(config.width&&config.height){video.width=config.width;video.height=config.height;video.style.aspectRatio=config.width+'/'+config.height;}
    const status=document.createElement('p');status.className='nha-policy-player__status';status.setAttribute('role','status');status.hidden=true;
    bar.append(title,closeButton);panel.append(bar,video,status);container.replaceChildren(panel);
    let closed=false;
    const controller={video,container,close({focus=true}={}){
      if(closed)return;closed=true;players.delete(controller);
      video.pause();video.removeAttribute('src');video.load();
      container.innerHTML=original;
      onClose();
      const target=returnFocus?.isConnected?returnFocus:container.querySelector('[data-nha-policy-open]');
      if(focus&&target?.isConnected)target.focus({preventScroll:true});
    }};
    closeButton.addEventListener('click',()=>controller.close());
    panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();controller.close();}});
    video.addEventListener('error',()=>{status.hidden=false;status.textContent='This video could not load. Close it and try again.';});
    players.add(controller);onOpen();
    // Keep play() in the click activation. Never set autoplay or start sound on load.
    video.src=mediaURL(config.video);
    const blocked=()=>{if(!closed){status.hidden=false;status.textContent='Use the video controls to start playback.';}};
    try{video.play()?.catch(blocked);}catch{blocked();}
    // Keep the reachable close action focused; native video focus can scroll its
    // top controls behind a fixed masthead in some browsers.
    closeButton.focus({preventScroll:true});
    return Object.freeze(controller);
  }
  document.addEventListener('click',event=>{
    const trigger=event.target.closest?.('[data-nha-policy-open]');
    if(!trigger)return;
    const container=trigger.closest('[data-nha-policy-player]');
    if(container){event.preventDefault();open(container);}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const player of players)player.video.pause();});
  const observer=new MutationObserver(()=>{for(const player of [...players])if(!player.container.isConnected)player.close({focus:false});});
  observer.observe(document.documentElement,{childList:true,subtree:true});
  window.NHAPolicyVideo=Object.freeze({available,markup,open,playIcon});
})();
