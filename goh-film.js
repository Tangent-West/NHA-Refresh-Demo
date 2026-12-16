// The provider thumbnail is public; the embedded player loads only after a visitor clicks.
(() => {
  'use strict';
  const config = Object.freeze({
    videoId: 'IXEIVMaMOfk',
    youtubeURL: 'https://www.youtube.com/watch?v=IXEIVMaMOfk',
    title: 'Homegrown. American made.',
    thumbnailURL: 'https://i.ytimg.com/vi/IXEIVMaMOfk/maxresdefault.jpg',
    embedEnabled: true,
  });
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const playIcon = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7Z" fill="currentColor"/></svg>';
  let serial = 0;
  let active = null;

  function markup({foundingCTA = true} = {}) {
    const id = 'nha-goh-film-' + ++serial;
    const image = `<img src="${esc(config.thumbnailURL)}" alt="" width="1280" height="720" loading="lazy" decoding="async">`;
    const launch = config.embedEnabled
      ? `<button type="button" class="nha-goh-film__launch" data-nha-goh-open aria-controls="${id}-slot" aria-label="Watch ${esc(config.title)}">${image}<span class="nha-goh-film__watch">${playIcon}<span>Watch film</span></span></button>`
      : `<a class="nha-goh-film__launch" href="${config.youtubeURL}" target="_blank" rel="noopener noreferrer" aria-label="Watch ${esc(config.title)} on YouTube (opens in a new tab)">${image}<span class="nha-goh-film__watch">${playIcon}<span>Watch film on YouTube</span></span></a>`;
    return `<section class="nha-goh-film" aria-labelledby="${id}-title" data-nha-goh-film><div class="nha-goh-film__copy"><p class="nha-goh-film__eyebrow">The Goodness of Hemp</p><h2 id="${id}-title">${esc(config.title)}</h2><p>A story of American farming, hemp and manufacturing. See the possibilities behind the industry we are building together.</p>${foundingCTA ? '<a class="nha-goh-film__founding" href="#policy">Become a founding member of NHA <span aria-hidden="true">↗</span></a>' : ''}</div><div class="nha-goh-film__media"><div id="${id}-slot" class="nha-goh-film__slot" data-nha-goh-slot>${launch}</div><div class="nha-goh-film__caption"><span class="nha-goh-film__credit">A Goodness of Hemp film</span><a href="${config.youtubeURL}" target="_blank" rel="noopener noreferrer">Watch on YouTube <span aria-hidden="true">↗</span><span class="nha-goh-film__sr"> (opens in a new tab)</span></a></div></div></section>`;
  }

  function stop({focus = false} = {}) {
    active?.close({focus});
  }

  function open(trigger) {
    if (!config.embedEnabled) return;
    const container = trigger.closest('[data-nha-goh-slot]');
    if (!container?.isConnected) return;
    stop();
    const original = container.innerHTML;
    const caption = trigger.closest('[data-nha-goh-film]')?.querySelector('.nha-goh-film__caption');
    const panel = document.createElement('div');
    panel.className = 'nha-goh-film__player';
    const frame = document.createElement('iframe');
    frame.className = 'nha-goh-film__frame';
    frame.title = config.title + ' — Goodness of Hemp film';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'nha-goh-film__close';
    close.textContent = 'Close film';
    panel.append(frame);
    container.replaceChildren(panel);
    // Keep the close action beside the fallback link, outside the full 16:9 film.
    // It must not obscure the provider's own titles or native player controls.
    if (caption) caption.insertBefore(close, caption.querySelector('a'));
    else panel.append(close);
    let closed = false;
    const controller = {container, close({focus = false} = {}) {
      if (closed) return;
      closed = true;
      // Removing the iframe ends playback, including sound, without a cross-origin API.
      frame.removeAttribute('src');
      close.remove();
      container.innerHTML = original;
      if (active === controller) active = null;
      if (focus && container.isConnected) container.querySelector('[data-nha-goh-open]')?.focus({preventScroll:true});
    }};
    active = controller;
    close.addEventListener('click', () => controller.close({focus:true}));
    // Assignment happens only inside the visitor's Watch film click handler.
    frame.src = 'https://www.youtube-nocookie.com/embed/' + config.videoId + '?autoplay=1&playsinline=1&rel=0';
    close.focus({preventScroll:true});
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest?.('[data-nha-goh-open]');
    if (!trigger) return;
    event.preventDefault();
    open(trigger);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) {
      event.preventDefault();
      stop({focus:true});
    }
  });
  window.addEventListener('hashchange', () => stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  const observer = new MutationObserver(() => {
    if (active && !active.container.isConnected) stop();
  });
  observer.observe(document.documentElement, {childList:true, subtree:true});
  window.NHAGohFilm = Object.freeze({config, markup, stop});
})();
