// Curated original-source coverage, separate from the existing NHA Blog archive.
(() => {
  'use strict';
  const freeze = value => {
    if (value && typeof value === 'object') {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  };
  // Populate only after checking the original publication. Missing dates stay null.
  // {group:'nha'|'industry',headline,source,url,published:'YYYY-MM-DD'|null,summary,verifiedOn:'YYYY-MM-DD'}
  const articles = freeze([
  {
    "id": "nha-pushing-progress-2026",
    "group": "nha",
    "headline": "Pushing Progress in the DC Swamp",
    "source": "Lancaster Farming",
    "url": "https://www.lancasterfarming.com/farming-news/hemp/pushing-progress-in-the-dc-swamp/article_52926401-462f-489a-9ef9-30eb9954484f.html",
    "published": "2026-04-09",
    "summary": "An interview with Geoff Whaling and Andrew Bish examines the proposed Pushing Progress framework, federal oversight, and infrastructure needs.",
    "verifiedOn": "2026-12-16"
  },
  {
    "id": "nha-federal-investment-proposal-2026",
    "group": "nha",
    "headline": "U.S. group calls for $652 million hemp investment from feds; how realistic is it?",
    "source": "HempToday",
    "url": "https://hemptoday.net/u-s-group-calls-for-652-million-hemp-investment-from-feds-how-realistic-is-it/",
    "published": "2026-03-26",
    "summary": "Reporting examines NHA’s proposed federal investment in processing, research, and markets, including questions about the request’s feasibility.",
    "verifiedOn": "2026-12-16"
  },
  {
    "id": "nha-federal-regulations-debate-2025",
    "group": "nha",
    "headline": "Hemp industry divided over Senate-approved changes to federal regulations",
    "source": "Brownfield Ag News",
    "url": "https://www.brownfieldagnews.com/news/hemp-industry-divided-over-senate-approved-changes-to-federal-regulations/",
    "published": "2025-11-12",
    "summary": "Geoff Whaling and Illinois growers offer differing assessments of Senate hemp provisions in this dated report on the 2025 policy debate.",
    "verifiedOn": "2026-12-16"
  },
  {
    "id": "industry-regenerative-farming-2026",
    "group": "industry",
    "headline": "Rick Brown Talks Regenerative Farming and Rebuilding the Soil With Hemp",
    "source": "Lancaster Farming",
    "url": "https://www.lancasterfarming.com/farming-news/hemp/rick-brown-talks-regenerative-farming-and-rebuilding-the-soil-with-hemp/article_8db9a0d8-2cdb-4aec-bd79-5e841d1fc098.html",
    "published": "2026-11-25",
    "summary": "North Carolina farmer Rick Brown discusses conservation practices, soil restoration, and his experience growing industrial hemp.",
    "verifiedOn": "2026-12-16"
  },
  {
    "id": "industry-pennsylvania-denim-2026",
    "group": "industry",
    "headline": "Field to Fabric: Building a Hemp Denim Supply Chain in Pennsylvania",
    "source": "Lancaster Farming",
    "url": "https://www.lancasterfarming.com/farming-news/hemp/field-to-fabric-building-a-hemp-denim-supply-chain-in-pennsylvania/article_b27569c0-0f6c-4cf1-a735-e1d6de6b9339.html",
    "published": "2026-02-25",
    "summary": "Commonwealth Denim and Tuscarora Mills describe their Pennsylvania hemp-jeans project and the challenges of rebuilding a regional textile supply chain.",
    "verifiedOn": "2026-12-16"
  },
  {
    "id": "industry-eu-hemp-trade-2026",
    "group": "industry",
    "headline": "EU Council supports trade in hemp flowers, but national restrictions could prevail",
    "source": "HempToday",
    "url": "https://hemptoday.net/eu-council-supports-trade-in-hemp-flowers-but-national-restrictions-could-prevail/",
    "published": "2026-10-22",
    "summary": "Coverage explains the Council’s negotiating position on hemp marketing and the potential for continued national restrictions before final legislation.",
    "verifiedOn": "2026-12-16"
  }
]);
  const resources = freeze({blog:'https://nationalhempassociation.org/nha-blogs/',pressResourceURL:'https://nationalhempassociation.org/news-releases/'});
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const page = name => typeof window.NHASite?.page === 'function' ? window.NHASite.page(name) : '#' + name;
  const external = value => {
    if (typeof value !== 'string') return null;
    try {
      const url = new URL(value);
      return /^(https?:)$/.test(url.protocol) && !url.username && !url.password ? url.href : null;
    } catch { return null; }
  };
  const isoDate = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value ? value : null;
  };
  const readableDate = value => new Intl.DateTimeFormat('en-US', {month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(value + 'T00:00:00Z'));
  const arrow = '<span aria-hidden="true">↗</span>';
  const outLink = (label,url,className='') => `<a${className ? ` class="${className}"` : ''} href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${arrow}<span class="nha-news-media__sr"> (opens in a new tab)</span></a>`;

  function records(value) {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    return value.filter(row => {
      if (!row || !['nha','industry'].includes(row.group) || !['headline','source','summary'].every(key => typeof row[key] === 'string' && row[key].trim())) return false;
      const url = external(row.url);
      if (!url || seen.has(url) || (row.published != null && !isoDate(row.published))) return false;
      seen.add(url);
      return true;
    }).map(row => ({...row,url:external(row.url)}));
  }

  function article(row) {
    const date = isoDate(row.published);
    return `<article class="nha-news-media__article"><div class="nha-news-media__meta"><span>${esc(row.source)}</span>${date ? `<time datetime="${date}">${readableDate(date)}</time>` : '<span class="nha-news-media__date-note">Publication date not listed</span>'}</div><div class="nha-news-media__article-copy"><h3>${outLink(row.headline,row.url)}</h3><p>${esc(row.summary)}</p></div></article>`;
  }

  function news({articles: supplied = articles} = {}) {
    const data = records(supplied).sort((a,b) => (b.published || '').localeCompare(a.published || ''));
    const group = (key,title,description,empty) => {
      const rows = data.filter(row => row.group === key);
      return `<section class="nha-news-media__group" aria-labelledby="nha-coverage-${key}"><div class="nha-news-media__group-heading"><h2 id="nha-coverage-${key}">${title}</h2><p>${description}</p></div>${rows.length ? `<div class="nha-news-media__articles">${rows.map(article).join('')}</div>` : `<p class="nha-news-media__empty">${empty}</p>`}</section>`;
    };
    return `<div class="nha-news-media nha-news-media--news"><header class="nha-news-media__hero"><div class="nha-news-media__inner"><p class="nha-news-media__eyebrow">Perspectives &amp; reporting</p><h1>News &amp; coverage</h1><p class="nha-news-media__intro">Independent reporting featuring the National Hemp Association, alongside stories from across the hemp industry.</p><div class="nha-news-media__route-links"><a href="${esc(page('media'))}">Media Contact ${arrow}</a>${outLink('Visit the NHA Blog',resources.blog)}</div></div></header><div class="nha-news-media__inner nha-news-media__body"><p class="nha-news-media__curation-note">A curated reading list linking to original publications. For articles published by the association, visit the ${outLink('NHA Blog',resources.blog)}.</p>${group('nha','NHA in the news','Third-party reporting that features or quotes the National Hemp Association.','Coverage links are being checked for this preview. Read association updates in the NHA Blog while this list is prepared.')}${group('industry','Across the hemp industry','Reporting on hemp agriculture, manufacturing, research and policy.','Industry reading links are being checked for this preview.')}<div class="nha-news-media__endnote"><p>Each story reflects its publication and publication date. A link does not imply NHA endorsement.</p><a href="${esc(page('media'))}">Press inquiries ${arrow}</a></div></div></div>`;
  }

  function media({pressResourceURL = resources.pressResourceURL} = {}) {
    const site = window.NHASite || {};
    const email = typeof site.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email) ? site.email : 'info@nationalhempassociation.org';
    const phone = typeof site.phone === 'string' ? site.phone : '(202) 810-4179';
    const phoneURL = typeof site.phoneUrl === 'string' && /^tel:\+?[\d-]+$/.test(site.phoneUrl) ? site.phoneUrl : 'tel:+12028104179';
    const address = Array.isArray(site.address) && site.address.every(line => typeof line === 'string') && site.address.length ? site.address : ['1629 K Street, Suite 300','Washington, DC 20006'];
    const pressURL = external(pressResourceURL);
    return `<div class="nha-news-media nha-news-media--media"><header class="nha-news-media__hero"><div class="nha-news-media__inner"><p class="nha-news-media__eyebrow">Press &amp; information</p><h1>Media Contact</h1><p class="nha-news-media__intro">Reporting on hemp? Contact the National Hemp Association for organizational information and inquiries about hemp agriculture, business, research and policy.</p></div></header><div class="nha-news-media__inner nha-news-media__body"><div class="nha-news-media__contact-grid"><section class="nha-news-media__contact" aria-labelledby="nha-media-inquiries"><p class="nha-news-media__eyebrow">Media inquiries</p><h2 id="nha-media-inquiries">Contact NHA</h2><a class="nha-news-media__email" href="mailto:${esc(email)}?subject=Media%20inquiry"><span class="nha-news-media__email-text">${esc(email)}</span>${arrow}</a><p class="nha-news-media__email-note">Opens your email application.</p><a class="nha-news-media__phone" href="${esc(phoneURL)}">${esc(phone)}</a><address>${address.map(esc).join('<br>')}</address></section><section class="nha-news-media__about" aria-labelledby="nha-media-about"><p class="nha-news-media__eyebrow">About the association</p><h2 id="nha-media-about">A resource for the hemp story.</h2><p>The National Hemp Association brings growers, businesses, researchers and other participants together around hemp education, industry development and public policy.</p><p>Explore the association’s work, leadership and published resources for context.</p><div class="nha-news-media__resources"><a href="${esc(page('about'))}">About NHA ${arrow}</a><a href="${esc(page('board'))}">Board of Directors ${arrow}</a><a href="${esc(page('committees'))}">Advisory committees ${arrow}</a><a href="${esc(page('reports'))}">Reports &amp; publications ${arrow}</a><a href="${esc(page('news'))}">News &amp; coverage ${arrow}</a>${outLink('NHA Blog',resources.blog)}${pressURL ? outLink('Additional press resources',pressURL) : ''}</div></section></div></div></div>`;
  }

  window.NHANewsMedia = Object.freeze({articles,resources,news,media});
})();
