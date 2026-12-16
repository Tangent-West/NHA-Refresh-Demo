// Archive data stays in gallery-data.js. A full-image dialog is created only on request.
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const text = value => typeof value === 'string' ? value.trim() : '';
  const url = (value,relative = false) => {
    if (!text(value)) return '';
    try {
      const parsed = relative ? new URL(value, window.NHASite?.root || document.baseURI || 'http://localhost/') : new URL(value);
      return /^(https?:)$/.test(parsed.protocol) && !parsed.username && !parsed.password ? parsed.href : '';
    } catch { return ''; }
  };
  const publishedDate = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value ? value : '';
  };
  const dateLabel = item => {
    if (text(item.yearLabel)) return esc(item.yearLabel);
    const published = publishedDate(item.published);
    if (!published) return '';
    const readable = new Intl.DateTimeFormat('en-US', {month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(published + 'T00:00:00Z'));
    return `Source published <time datetime="${published}">${readable}</time>`;
  };
  const items = () => Array.isArray(window.NHAGalleryItems) ? window.NHAGalleryItems.filter(item => item && url(item.src,true)).map(item => ({...item,src:url(item.src,true),sourceURL:url(item.sourceURL)})) : [];
  const source = item => item.sourceURL ? `<a class="nha-gallery__source" href="${esc(item.sourceURL)}" target="_blank" rel="noopener noreferrer">${esc(text(item.sourceLabel) || 'View source')} <span aria-hidden="true">↗</span><span class="nha-gallery__sr"> (opens in a new tab)</span></a>` : '';
  const caption = item => {
    const date = dateLabel(item);
    return `${date ? `<p class="nha-gallery__date">${date}</p>` : ''}${text(item.title) ? `<h2>${esc(item.title)}</h2>` : ''}<p class="nha-gallery__caption">${esc(text(item.caption) || 'From the NHA archive.')}</p>${source(item)}`;
  };
  const expandIcon = '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" focusable="false"><path d="M9 4H4v5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  let active = null;
  let serial = 0;

  function markup() {
    const rows = items();
    if (!rows.length) return '<div class="nha-gallery"><div class="nha-gallery__inner"><p class="nha-gallery__empty">Archive photographs are being prepared for this preview.</p></div></div>';
    return `<div class="nha-gallery"><div class="nha-gallery__inner"><p class="nha-gallery__intro">Moments from the association’s archive. Captions and source links retain the context of their original publication.</p><div class="nha-gallery__grid">${rows.map((item,index) => `<figure class="nha-gallery__item"><a class="nha-gallery__open" href="${esc(item.src)}" target="_blank" rel="noopener noreferrer" data-nha-gallery-open="${index}" aria-haspopup="dialog" aria-label="View full image: ${esc(text(item.title) || text(item.alt) || 'NHA archive photograph')}"><img src="${esc(item.src)}" alt="${esc(text(item.alt) || 'Photograph from the NHA archive')}" loading="lazy" decoding="async"><span class="nha-gallery__expand">${expandIcon}<span class="nha-gallery__sr">View full image</span></span></a><figcaption>${caption(item)}</figcaption></figure>`).join('')}</div></div></div>`;
  }

  function stop({focus = false} = {}) {
    active?.close({focus});
  }

  function open(item,trigger) {
    const dialog = document.createElement('dialog');
    // The normal full-image link remains useful when native dialogs are unavailable.
    if (typeof dialog.showModal !== 'function') return false;
    stop();
    const id = 'nha-gallery-dialog-' + ++serial;
    dialog.className = 'nha-gallery-dialog';
    dialog.setAttribute('aria-labelledby', id + '-title');
    dialog.innerHTML = `<div class="nha-gallery-dialog__bar"><h2 id="${id}-title">${esc(text(item.title) || 'From the NHA archive')}</h2><button class="nha-gallery-dialog__close" type="button" data-nha-gallery-close>Close image</button></div><figure><img src="${esc(item.src)}" alt="${esc(text(item.alt) || 'Photograph from the NHA archive')}"><figcaption>${dateLabel(item) ? `<p class="nha-gallery__date">${dateLabel(item)}</p>` : ''}<p class="nha-gallery__caption">${esc(text(item.caption) || 'From the NHA archive.')}</p>${source(item)}</figcaption></figure>`;
    let closed = false;
    let returnFocus = true;
    const finish = ({focus = false} = {}) => {
      if (closed) return;
      closed = true;
      dialog.remove();
      if (active === controller) active = null;
      if (focus && trigger?.isConnected) trigger.focus({preventScroll:true});
    };
    const controller = {close({focus = false} = {}) {
      returnFocus = focus;
      try { if (dialog.open) dialog.close(); } finally { finish({focus}); }
    }};
    dialog.addEventListener('close', () => finish({focus:returnFocus}));
    dialog.addEventListener('cancel', event => { event.preventDefault(); controller.close({focus:true}); });
    const close = dialog.querySelector('[data-nha-gallery-close]');
    close.addEventListener('click', () => controller.close({focus:true}));
    document.body.append(dialog);
    active = controller;
    try { dialog.showModal(); } catch { finish(); return false; }
    close.focus({preventScroll:true});
    return true;
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest?.('[data-nha-gallery-open]');
    if (!trigger || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (event.button != null && event.button !== 0)) return;
    const index = trigger.getAttribute('data-nha-gallery-open');
    if (!/^\d+$/.test(index || '')) return;
    const item = items()[Number(index)];
    if (item && open(item,trigger)) event.preventDefault();
  });
  window.addEventListener('hashchange', () => stop());
  window.NHAGallery = Object.freeze({markup,stop});
})();
