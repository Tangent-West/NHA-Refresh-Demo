/* One site shell for the main prototype and the separate map documents. */
(() => {
  'use strict';
  const config = window.NHASite;
  if (!config) return;
  const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const isMap = location.pathname.startsWith(new URL(config.map).pathname);
  document.body.classList.toggle('nha-map-page', isMap);
  const canonicalPath = (path) => path.replace(/\/index\.html$/, '/');
  const external = (href) => /^https?:/.test(href) && new URL(href).origin !== location.origin;
  const link = (label, href, cls = '') => `<a class="${cls}" href="${esc(href)}"${external(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(label)}</a>`;
  // Local Font Awesome Free brand symbols; attribution and exact source paths are in assets/.
  const socialIcons = { LinkedIn: 'linkedin', Instagram: 'instagram', Facebook: 'facebook', X: 'x', YouTube: 'youtube' };
  const socialLink = (name, href) => {
    const symbol = socialIcons[name];
    if (!symbol) return link(name, href);
    return `<a class="nha-shell-social-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc('NHA on ' + name + ' (opens in a new tab)')}" title="${esc(name)}"><svg width="20" height="20" aria-hidden="true" focusable="false"><use href="${esc(config.url('assets/social-icons.svg#' + symbol))}"></use></svg><span class="nha-shell-sr-only">${esc(name)}</span></a>`;
  };
  const mast = document.getElementById('mast');
  const foot = document.getElementById('foot');
  if (mast) {
    document.querySelector('.local-review-note')?.remove();
    mast.classList.add('nha-shell', 'nha-shell-header');
    mast.innerHTML = `<a class="nha-shell-skip" href="#${document.querySelector('main')?.id || 'main'}">Skip to content</a>
      <div class="nha-shell-mast">
        <a class="nha-shell-logo" href="${esc(config.page())}" aria-label="National Hemp Association home"><img class="nha-shell-logo-green" src="${esc(config.url('hemp-supply-trade-map/nha.png'))}" alt="National Hemp Association"><img class="nha-shell-logo-white" src="${esc(config.url('nha/images/nha-white.png'))}" alt="" aria-hidden="true"></a>
        <button type="button" class="nha-shell-toggle" id="nha-shell-toggle" aria-expanded="false" aria-controls="nha-shell-nav">Menu <span aria-hidden="true">☰</span></button>
        <nav id="nha-shell-nav" class="nha-shell-nav" aria-label="Main navigation">${config.navigation.map(([name, route]) => {
          const items = config.navigationMenus[route];
          return `<div class="nha-shell-nav-group"><div class="nha-shell-nav-label"><a href="${esc(config.page(route))}" data-nha-route="${route}">${esc(name)}</a>${items ? `<button type="button" class="nha-shell-disclosure" aria-label="${esc(name)} links" aria-expanded="false" aria-controls="nha-shell-menu-${route}"><span aria-hidden="true"></span></button>` : ''}</div>${items ? `<div class="nha-shell-subnav" id="nha-shell-menu-${route}" hidden>${items.map(([label, href]) => link(label, href)).join('')}</div>` : ''}</div>`;
        }).join('')}</nav>
        ${link('Join NHA ↗', config.page('join'), 'nha-shell-join')}
      </div>`;
    const notice = document.createElement('div');
    notice.className = 'nha-review-notice';
    notice.setAttribute('role', 'note');
    notice.innerHTML = `<span><strong>NHA website preview</strong> <span aria-hidden="true">·</span> All bids are simulated and saved only in this browser. No requests are transmitted.</span>${link('Demonstration tools ↗', config.page('review'))}<button type="button" onclick="window.NHAPreview.reset()" style="min-height:32px;border:0;background:none;padding:3px 0;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:4px;cursor:pointer">Reset demo bids</button><small>External links and email actions leave this preview.</small>`;
    mast.after(notice);
    if (isMap) {
      const context = document.createElement('div');
      context.className = 'nha-shell nha-shell-map-context';
      context.innerHTML = `${link('← Industry Resources', config.page('resources'), 'nha-shell-back')}<a class="nha-shell-map-title" href="${esc(config.map)}">Hemp Supply &amp; Trade Map <span class="nha-shell-beta">BETA</span></a><button type="button" class="nha-shell-print">Print</button>`;
      notice.after(context);
      context.querySelector('.nha-shell-print').addEventListener('click', () => window.print());
    }
    const nav = document.getElementById('nha-shell-nav');
    const toggle = document.getElementById('nha-shell-toggle');
    const disclosures = [...nav.querySelectorAll('.nha-shell-disclosure')];
    const setDisclosure = (button, open) => {
      button.setAttribute('aria-expanded', String(open));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
    };
    const closeDisclosures = (except) => disclosures.forEach((button) => {
      if (button !== except) setDisclosure(button, false);
    });
    const setOpen = (open) => {
      nav.classList.toggle('nha-shell-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (!open) closeDisclosures();
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    for (const button of disclosures) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      const group = button.closest('.nha-shell-nav-group');
      const open = (edge) => {
        closeDisclosures(button);
        setDisclosure(button, true);
        if (edge) {
          const items = panel.querySelectorAll('a');
          items[edge === 'last' ? items.length - 1 : 0]?.focus();
        }
      };
      button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') === 'true';
        closeDisclosures();
        if (!expanded) open();
      });
      group.addEventListener('focusout', (event) => {
        if (!group.contains(event.relatedTarget)) setDisclosure(button, false);
      });
      button.addEventListener('keydown', (event) => {
        if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
          event.preventDefault();
          open(event.key === 'ArrowUp' ? 'last' : 'first');
        }
      });
      panel.addEventListener('keydown', (event) => {
        const items = [...panel.querySelectorAll('a')];
        const index = items.indexOf(document.activeElement);
        let next;
        if (event.key === 'ArrowDown') next = (index + 1) % items.length;
        if (event.key === 'ArrowUp') next = (index + items.length - 1) % items.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = items.length - 1;
        if (next !== undefined) {
          event.preventDefault();
          items[next]?.focus();
        }
      });
    }
    document.addEventListener('click', (event) => {
      if (!mast.contains(event.target) || event.target.closest('a')) setOpen(false);
    });
    mast.addEventListener('focusout', (event) => {
      if (!mast.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const expanded = disclosures.find((button) => button.getAttribute('aria-expanded') === 'true');
      if (expanded) {
        event.preventDefault();
        setDisclosure(expanded, false);
        expanded.focus();
      } else if (toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false); toggle.focus();
      }
    });
    matchMedia('(max-width: 1100px)').addEventListener('change', () => setOpen(false));
    const active = () => {
      const route = isMap ? 'resources' : (location.hash.slice(1).split('/')[0] || 'home');
      nav.querySelectorAll('[data-nha-route]').forEach((item) => {
        const selected = item.dataset.nhaRoute === route;
        item.classList.toggle('nha-shell-current-section', item.dataset.nhaRoute === (config.navigationSections[route] || route));
        if (selected && !isMap) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
      nav.querySelectorAll('.nha-shell-subnav a').forEach((item) => {
        const target = new URL(item.href);
        const selected = isMap ? canonicalPath(target.pathname) === canonicalPath(location.pathname) : target.origin === location.origin && target.hash === '#' + route;
        if (selected) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
      });
      if (isMap) nav.querySelector('[data-nha-route="trade"]').classList.add('nha-shell-trade');
    };
    let isHome = false;
    let scrollPending = false;
    const updateScroll = () => {
      scrollPending = false;
      mast.classList.toggle('nha-shell-scrolled', isHome && window.scrollY > 36);
    };
    const updatePageMode = () => {
      isHome = !isMap && (document.body.dataset.page || location.hash.slice(1).split('/')[0] || 'home') === 'home';
      mast.classList.toggle('nha-shell-home', isHome);
      notice.dataset.placement = isHome && foot ? 'footer' : 'header';
      if (isHome && foot) foot.prepend(notice);
      else mast.after(notice);
      updateScroll();
      setOpen(false);
    };
    window.addEventListener('scroll', () => {
      if (!isHome || scrollPending) return;
      scrollPending = true;
      requestAnimationFrame(updateScroll);
    }, {passive: true});
    new MutationObserver(updatePageMode).observe(document.body, {attributes: true, attributeFilter: ['data-page']});
    active();
    // The footer is populated below; defer moving the notice into it until that markup exists.
    queueMicrotask(updatePageMode);
    window.addEventListener('hashchange', () => { active(); updatePageMode(); });
  }
  if (foot) {
    foot.classList.add('nha-shell', 'nha-shell-footer');
    foot.innerHTML = `<div class="nha-shell-footer-inner">
      <div class="nha-shell-connect">
        <div><span class="nha-shell-eyebrow">The National Hemp Association</span><h2>A connected industry.<br>A stronger future.</h2><p>Policy updates, research and opportunities from across the hemp industry.</p>${link('Join the mailing list', config.signup, 'nha-shell-button')}<span class="nha-shell-external-note">Opens NHA’s existing signup form ↗</span></div>
        <div class="nha-shell-office"><span class="nha-shell-eyebrow">Washington, DC</span><h3>Get in touch</h3><address>${config.address.map(esc).join('<br>')}</address>${link(config.phone, config.phoneUrl, 'nha-shell-contact')}${link(config.email, 'mailto:' + config.email, 'nha-shell-contact')}<div class="nha-shell-social" role="group" aria-label="NHA social media">${Object.entries(config.social).map(([name, href]) => socialLink(name, href)).join('')}</div></div>
      </div>
      <div class="nha-shell-footer-grid">${Object.entries(config.groups).map(([name, items]) => `<div><h3>${esc(name)}</h3>${items.map(([label, href]) => link(label, href)).join('')}</div>`).join('')}</div>
      <details class="nha-shell-review-tools"><summary>Demonstration tools <span>Browser preview</span></summary><div>${config.reviewLinks.map(([label, href]) => link(label, href)).join('')}</div><p>These demonstration tools are part of the website preview. Changes and simulated bids stay in this browser.</p></details>
      <div class="nha-shell-legal"><small>© 2026 National Hemp Association. All rights reserved. Website preview.</small><small>For general information only. Verify deadlines, eligibility and commercial terms directly. A listing does not imply endorsement.</small></div>
    </div>`;
  }
})();
