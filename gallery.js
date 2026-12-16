// Photo collections and a full-frame viewer; archive records stay in gallery-data.js.
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const text = value => typeof value === 'string' ? value.trim() : '';
  const collections = [
    ['all','All moments'], ['summit-collaboration','Summits & collaboration'], ['national-mall','National Mall'], ['climate','Policy & climate'],
    ['trade-shows','Trade shows'], ['farm-aid','Farm Aid'], ['international','International visits'], ['archive','From the archive'],
  ];
  const collectionId = value => collections.some(([id]) => id === value) ? value : 'all';
  const label = value => collections.find(([id]) => id === collectionId(value))[1];
  const route = value => '#gallery' + (value === 'all' ? '' : '/' + value);
  const url = (value,relative = false) => {
    if (!text(value)) return '';
    try {
      const parsed = relative ? new URL(value, window.NHASite?.root || document.baseURI || 'http://localhost/') : new URL(value);
      return /^(https?:)$/.test(parsed.protocol) && !parsed.username && !parsed.password ? parsed.href : '';
    } catch { return ''; }
  };
  const number = value => Number.isInteger(value) && value > 0 ? value : 0;
  const items = () => Array.isArray(window.NHAGalleryItems) ? window.NHAGalleryItems.filter(item => item && url(item.src,true)).map((item,index) => ({...item,index,src:url(item.src,true),thumbnail:url(item.thumbnail,true),sourceURL:url(item.sourceURL)})) : [];
  const selected = (rows,collection) => collection === 'all' ? rows : rows.filter(item => item.collection === collection);
  const dateLabel = item => {
    if (text(item.yearLabel)) return esc(item.yearLabel);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.published || '')) return '';
    const date = new Date(item.published + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== item.published) return '';
    const readable = new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(date);
    return 'Source published <time datetime="' + item.published + '">' + esc(readable) + '</time>';
  };
  const source = item => {
    const credit = esc(text(item.sourceLabel) || 'NHA archive');
    return item.sourceURL
      ? '<a class="nha-gallery__source" href="' + esc(item.sourceURL) + '" target="_blank" rel="noopener noreferrer">' + credit + ' <span aria-hidden="true">↗</span><span class="nha-gallery__sr"> (opens in a new tab)</span></a>'
      : '<span class="nha-gallery__source">' + credit + '</span>';
  };
  const expandIcon = '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" focusable="false"><path d="M9 4H4v5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const arrow = direction => '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="' + (direction < 0 ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6') + '" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  function image(item,{full = false,eager = false} = {}) {
    const width = number(item.width),height = number(item.height),thumbWidth = number(item.thumbnailWidth);
    const thumbnail = !full && item.thumbnail;
    const responsive = thumbnail && thumbWidth && width > thumbWidth
      ? ' srcset="' + esc(item.thumbnail) + ' ' + thumbWidth + 'w, ' + esc(item.src) + ' ' + width + 'w" sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 1000px) 44vw, 29vw"' : '';
    return '<img src="' + esc(thumbnail || item.src) + '"' + responsive + ' alt="' + esc(text(item.alt) || 'From the NHA archive') + '"' + (width && height ? ' width="' + width + '" height="' + height + '"' : '') + ' loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async"' + (eager ? ' fetchpriority="high"' : '') + '>';
  }
  const openLink = (item,inner,className) => '<a class="' + className + '" href="' + esc(item.src) + '" target="_blank" rel="noopener noreferrer" data-nha-gallery-open="' + item.index + '" aria-haspopup="dialog" aria-label="View full image: ' + esc(text(item.title) || 'NHA archive image') + '">' + inner + '</a>';
  function card(item) {
    return '<figure class="nha-gallery__item"' + (item.kind === 'archive' ? ' data-kind="archive"' : '') + '>' + openLink(item,image(item) + '<span class="nha-gallery__expand">' + expandIcon + '<span class="nha-gallery__sr">View full image</span></span>','nha-gallery__open') + '<figcaption>' + (dateLabel(item) ? '<p class="nha-gallery__date">' + dateLabel(item) + '</p>' : '') + '<h3>' + esc(text(item.title) || 'From the NHA archive') + '</h3><p class="nha-gallery__caption">' + esc(text(item.caption) || 'From the NHA archive.') + '</p>' + source(item) + '</figcaption></figure>';
  }
  function feature(item) {
    if (!item) return '';
    const collection = collectionId(item.collection);
    return '<figure class="nha-gallery__feature" data-nha-gallery-feature>' + openLink(item,image(item,{full:true,eager:true}) + '<span class="nha-gallery__expand">' + expandIcon + '<span class="nha-gallery__sr">View full image</span></span>','nha-gallery__open nha-gallery__feature-photo') + '<figcaption><p class="nha-gallery__eyebrow">' + esc(text(item.featureLabel) || 'In the public eye') + '</p><h2>' + esc(item.title) + '</h2><p class="nha-gallery__caption">' + esc(item.caption) + '</p><p class="nha-gallery__date">' + dateLabel(item) + '</p>' + source(item) + '<a class="nha-gallery__collection-link" href="' + route(collection) + '" data-nha-gallery-filter="' + collection + '">Explore ' + esc(label(collection).toLowerCase()) + ' <span aria-hidden="true">↗</span></a></figcaption></figure>';
  }
  const results = (rows,collection) => {
    const lead = rows.find(item => item.featured);
    return selected(rows,collection).filter(item => collection !== 'all' || (item !== lead && item.kind !== 'archive')).map(card).join('');
  };
  function historical(rows) {
    const programs = rows.filter(item => item.kind === 'archive');
    if (!programs.length) return '';
    return '<section class="nha-gallery__historical" aria-labelledby="nha-gallery-historical-title"><div class="nha-gallery__historical-heading"><p class="nha-gallery__eyebrow">Historical materials</p><h2 id="nha-gallery-historical-title">Hemp Pavilion · 2018 archive</h2><p>Preserved event flyers document an earlier chapter of NHA’s work. Their printed contacts and schedules are historical.</p></div><div class="nha-gallery__historical-grid">' + programs.map(card).join('') + '</div></section>';
  }
  function markup(value = 'all') {
    const rows = items(),collection = collectionId(value),count = selected(rows,collection).length;
    const filters = collections.filter(([id]) => id === 'all' || selected(rows,id).length).map(([id,name]) => '<a href="' + route(id) + '" data-nha-gallery-filter="' + id + '"' + (id === collection ? ' aria-current="page"' : '') + '>' + esc(name) + '<span>' + selected(rows,id).length + '</span></a>').join('');
    return '<section class="nha-gallery" data-nha-gallery data-collection="' + collection + '" aria-labelledby="nha-gallery-title"><div class="nha-gallery__inner"><div class="nha-gallery__heading"><div><p class="nha-gallery__eyebrow"><a href="#about">About NHA</a> / Gallery</p><h1 id="nha-gallery-title">Years in action.</h1></div><p class="nha-gallery__intro">Events NHA has joined, organized or supported, alongside growers, manufacturers and industry partners. Explore the people, demonstrations and conversations behind American hemp.</p></div><div data-nha-gallery-feature-host' + (collection !== 'all' ? ' hidden' : '') + '>' + feature(rows.find(item => item.featured)) + '</div><nav class="nha-gallery__filters" aria-label="Gallery collections">' + filters + '</nav><div class="nha-gallery__results-bar"><h2 data-nha-gallery-heading>' + esc(label(collection)) + '</h2><p data-nha-gallery-count role="status" aria-live="polite" aria-atomic="true">' + count + ' archive images</p></div><div class="nha-gallery__grid" data-nha-gallery-grid>' + (results(rows,collection) || '<p class="nha-gallery__empty">More moments are being added to this collection.</p>') + '</div><div data-nha-gallery-historical-host' + (collection !== 'all' ? ' hidden' : '') + '>' + (collection === 'all' ? historical(rows) : '') + '</div><p class="nha-gallery__closing">The work continues. <a href="#join">Be part of NHA’s next chapter <span aria-hidden="true">↗</span></a></p></div></section>';
  }
  let active = null,serial = 0;
  function stop({focus = false} = {}) { active?.close({focus}); }
  function filter(trigger,value) {
    const host = trigger.closest('[data-nha-gallery]');
    if (!host || typeof window.history?.pushState !== 'function') return false;
    const collection = collectionId(value),rows = items(),nav = host.querySelector('.nha-gallery__filters');
    const before = nav.getBoundingClientRect().top;
    stop();
    window.history.pushState(null,'',route(collection));
    host.dataset.collection = collection;
    host.querySelector('[data-nha-gallery-feature-host]').hidden = collection !== 'all';
    host.querySelector('[data-nha-gallery-grid]').innerHTML = results(rows,collection);
    const archive = host.querySelector('[data-nha-gallery-historical-host]');
    archive.hidden = collection !== 'all';
    archive.innerHTML = collection === 'all' ? historical(rows) : '';
    host.querySelector('[data-nha-gallery-heading]').textContent = label(collection);
    host.querySelector('[data-nha-gallery-count]').textContent = label(collection) + ' · ' + selected(rows,collection).length + ' archive images';
    host.querySelectorAll('.nha-gallery__filters [data-nha-gallery-filter]').forEach(link => {
      if (link.getAttribute('data-nha-gallery-filter') === collection) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    const delta = nav.getBoundingClientRect().top - before;
    if (Math.abs(delta) > 1) window.scrollBy({top:delta,left:0,behavior:'instant'});
    if (!trigger.isConnected || !nav.contains(trigger)) nav.querySelector('[aria-current="page"]')?.focus({preventScroll:true});
    return true;
  }
  function open(item,trigger) {
    const dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') return false;
    stop();
    const rows = selected(items(),collectionId(trigger.closest('[data-nha-gallery]')?.dataset.collection));
    let position = rows.findIndex(row => row.index === item.index);
    if (position < 0) return false;
    const id = 'nha-gallery-dialog-' + ++serial;
    dialog.className = 'nha-gallery-dialog';
    dialog.setAttribute('aria-labelledby',id + '-title');
    dialog.innerHTML = '<div class="nha-gallery-dialog__bar"><p data-nha-gallery-position role="status" aria-live="polite" aria-atomic="true"></p><button class="nha-gallery-dialog__close" type="button" data-nha-gallery-close>Close image <span aria-hidden="true">×</span></button></div><div data-nha-gallery-content></div><div class="nha-gallery-dialog__navigation"><button type="button" data-nha-gallery-prev aria-label="Previous image">' + arrow(-1) + '<span>Previous</span></button><button type="button" data-nha-gallery-next aria-label="Next image"><span>Next</span>' + arrow(1) + '</button></div>';
    const content = dialog.querySelector('[data-nha-gallery-content]'),counter = dialog.querySelector('[data-nha-gallery-position]');
    const previous = dialog.querySelector('[data-nha-gallery-prev]'),next = dialog.querySelector('[data-nha-gallery-next]');
    const show = () => {
      const current = rows[position];
      content.innerHTML = '<figure><img src="' + esc(current.src) + '" alt="' + esc(current.alt) + '"' + (number(current.width) && number(current.height) ? ' width="' + current.width + '" height="' + current.height + '"' : '') + '><figcaption><div><p class="nha-gallery__date">' + dateLabel(current) + '</p><h2 id="' + id + '-title">' + esc(current.title) + '</h2><p class="nha-gallery__caption">' + esc(current.caption) + '</p>' + source(current) + '</div><a class="nha-gallery-dialog__original" href="' + esc(current.src) + '" target="_blank" rel="noopener noreferrer">Open full image <span aria-hidden="true">↗</span><span class="nha-gallery__sr"> (opens in a new tab)</span></a></figcaption></figure>';
      counter.textContent = (position + 1) + ' / ' + rows.length + ' · ' + current.title;
      previous.disabled = position === 0;
      next.disabled = position === rows.length - 1;
      if (document.activeElement === previous && previous.disabled && !next.disabled) next.focus();
      if (document.activeElement === next && next.disabled && !previous.disabled) previous.focus();
    };
    const move = step => { const target = position + step; if (target >= 0 && target < rows.length) { position = target; show(); } };
    previous.addEventListener('click',() => move(-1));
    next.addEventListener('click',() => move(1));
    dialog.addEventListener('keydown',event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || '')) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); }
    });
    let closed = false,returnFocus = true;
    const finish = ({focus = false} = {}) => {
      if (closed) return;
      closed = true;
      dialog.remove();
      if (active === controller) active = null;
      if (focus && trigger?.isConnected) trigger.focus({preventScroll:true});
    };
    const controller = {close({focus = false} = {}) { returnFocus = focus; try { if (dialog.open) dialog.close(); } finally { finish({focus}); } }};
    dialog.addEventListener('close',() => finish({focus:returnFocus}));
    dialog.addEventListener('cancel',event => { event.preventDefault(); controller.close({focus:true}); });
    const close = dialog.querySelector('[data-nha-gallery-close]');
    close.addEventListener('click',() => controller.close({focus:true}));
    show();
    document.body.append(dialog);
    active = controller;
    try { dialog.showModal(); } catch { finish(); return false; }
    close.focus({preventScroll:true});
    return true;
  }
  document.addEventListener('click',event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || (event.button != null && event.button !== 0)) return;
    const collection = event.target.closest?.('[data-nha-gallery-filter]');
    if (collection && filter(collection,collection.getAttribute('data-nha-gallery-filter'))) { event.preventDefault(); return; }
    const trigger = event.target.closest?.('[data-nha-gallery-open]');
    if (!trigger) return;
    const index = trigger.getAttribute('data-nha-gallery-open');
    if (!/^\d+$/.test(index || '')) return;
    const item = items()[Number(index)];
    if (item && open(item,trigger)) event.preventDefault();
  });
  window.addEventListener('hashchange',() => stop());
  window.addEventListener('pagehide',() => stop());
  window.NHAGallery = Object.freeze({markup,stop});
})();
