"use strict";
const $ = (id) => document.getElementById(id),
  main = $("main"),
  dia = $("detail");
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const a = (s, u, cl = "") =>
  `<a class="${cl}" href="${esc(u)}" ${/^https?:/.test(u) ? 'target="_blank" rel="noopener noreferrer"' : ""}>${s}</a>`;
const btn = (s, u, cl = "") =>
  a(s + ' <span aria-hidden="true">↗</span>', u, "btn " + cl);
const wrap = (s, k = "") =>
  `<section class="${k}"><div class="wrap pad">${s}</div></section>`;
const tag = (s) => `<span class="eyebrow">${s}</span>`;
const bannerVisuals = {
  "Members & partners": ["field-visit.jpg", "People visiting a hemp field", "Field visit"],
};
const hero = (n, p, k = "Industry resources", cl = "leaf", cta = "") => {
  const visual = bannerVisuals[n];
  return `<section class="banner ${cl}${visual ? " banner-with-photo" : ""}"><div class="banner-copy">${tag(k)}<h1>${n}</h1><p>${p}</p>${cta}</div>${visual ? `<figure class="banner-photo"><img src="assets/${visual[0]}" alt="${visual[1]}"><figcaption>${visual[2]}</figcaption></figure>` : ""}</section>`;
};
const mediaURL = path => window.NHAMedia.base + path;
const atlasLockup = `<span class="atlas-name">${MAP_NAME}</span><span class="atlas-lockup" aria-hidden="true"><img src="nha/images/nha-white.png" width="1164" height="494" alt=""><span class="atlas-word">Atlas</span></span>`;
const networkLogos = ({featured=false}={}) => {
  const network=window.NHAMemberNetwork;
  const valid=entry=>entry&&typeof entry.name==='string'&&typeof entry.logo==='string'&&entry.logo.startsWith('assets/member-logos/')&&!entry.logo.includes('..');
  const select=entries=>(entries||[]).filter(valid).filter(entry=>!featured||entry.home!==false);
  const companies=select(network?.companies),allies=select(network?.allies);
  const mark=entry=>{
    const colorLogo=typeof entry.colorLogo==='string'&&entry.colorLogo.startsWith('assets/member-logos/')&&!entry.colorLogo.includes('..')?entry.colorLogo:null;
    const mode=(entry.monochrome==='silhouette'?' nha-network-silhouette':entry.monochrome==='reverse'?' nha-network-reverse':'')+(entry.keepMonochrome?' nha-network-keep-monochrome':'');
    const size=(value,fallback,min,max)=>Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
    const style=`--logo-width:${size(entry.logoWidth,124,56,160)}px;--logo-height:${size(entry.logoHeight,50,36,56)}px;--logo-scale:${size(entry.logoScale,1,.65,1.6)}`;
    const image=`<span class="nha-network-logo-art" style="${style}"><img class="nha-network-mark${mode}" src="${esc(entry.logo)}" alt="${esc(entry.name)}" loading="lazy" decoding="async">${colorLogo?`<img class="nha-network-color" src="${esc(colorLogo)}" alt="" aria-hidden="true" loading="lazy" decoding="async">`:''}</span>`;
    return typeof entry.url==='string'&&/^https?:\/\//.test(entry.url)?`<a class="${colorLogo?'nha-network-has-color':''}" href="${esc(entry.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(entry.name)} website (opens in a new tab)" title="${esc(entry.name)}">${image}</a>`:`<div class="nha-network-logo" title="${esc(entry.name)}">${image}</div>`;
  };
  if(featured){
    const strip=companies.length?`<section class="nha-logo-strip" data-nha-logo-strip aria-label="Companies across the hemp industry"><div class="nha-logo-strip__toolbar"><h3>Across the hemp industry</h3><button type="button" data-logo-toggle aria-pressed="false" hidden>Pause logos</button></div><div class="nha-logo-strip__viewport" data-logo-viewport tabindex="0" aria-label="Company logos; scroll horizontally to explore"><div class="nha-network-logos nha-logo-strip__group" data-logo-group>${companies.map(mark).join('')}</div></div></section>`:'';
    const partners=allies.length?`<section class="nha-network-group nha-network-allies" aria-label="Allied partners"><h3>Allied partners</h3><div class="nha-network-logos">${allies.map(mark).join('')}</div></section>`:'';
    return strip+partners+`<div class="actions nha-network-membership-action">${a("Become a member", "#join", "btn")}</div>`;
  }
  const groups=[['NHA members',companies.filter(entry=>entry.verifiedStatus==='member')],['Across the hemp industry',companies.filter(entry=>entry.verifiedStatus!=='member')],['Allied partners',allies]];
  return groups.filter(([,entries])=>entries.length).map(([title,entries])=>`<section class="nha-network-group" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div class="nha-network-logos">${entries.map(mark).join('')}</div></section>`).join('');
};
const resourceCardMedia = (index) => index === 0
  ? `<div class="resource-card-media resource-card-events"><img src="assets/events-field-visit.jpg" alt="Two people standing together in a green field" loading="lazy" width="2047" height="1365"><span>People in agriculture</span></div>`
  : index === 1
  ? `<div class="resource-card-media resource-card-trade-photo"><img src="${esc(mediaURL(window.NHAMedia.chapters[3].still))}" alt="Container vessel alongside cranes at an international cargo terminal" loading="lazy"><span>Trade &amp; logistics</span></div>`
  : `<div class="resource-card-media resource-card-funding" role="img" aria-label="Funding routes: grants, loans and capital"><div class="funding-visual" aria-hidden="true"><span class="funding-visual-label">Ideas into opportunity</span><div class="funding-visual-routes"><span>Grants</span><span>Loans</span><span>Capital</span></div><div class="funding-visual-line"></div><strong>Find a way forward.</strong></div></div>`;
const resourceCards = (items, primary = false) => `<div class="resource-cards${primary ? " resource-cards-primary" : ""}">${items.map(([name, description, url], i) => {
  const heading = name === MAP_NAME ? `<h3 class="atlas-title">${atlasLockup}</h3>` : `<h3>${name}</h3>`;
  return a(`${resourceCardMedia(i)}<div class="resource-card-content"><span class="resource-number">${String(i + 1).padStart(2, "0")} / ${i === 1 ? "Trade & logistics" : i === 0 ? "Industry calendar" : "Funding resources"}</span>${heading}<p>${description}</p><span class="resource-action">Explore <span aria-hidden="true">↗</span></span></div>`, url, "resource-card" + (i === 1 ? " resource-card-trade" : ""));
}).join("")}</div>`;
const row = (n, p, u) =>
  a(
    `<span><strong>${n}</strong><small>${p}</small></span><span class="arrow">↗</span>`,
    u,
    "row",
  );
const rows = (l) => l.map((v) => row(...v)).join("");
// Content templates reuse these values; the shared shell renders the masthead/footer.
const groups = Object.entries(links).filter(([name]) => name !== "Review").map(
  ([n, l]) => `<div><h3>${n}</h3>${l.map((v) => a(...v)).join("")}</div>`,
);
const socialSymbols = {LinkedIn: "linkedin", Instagram: "instagram", Facebook: "facebook", X: "x", YouTube: "youtube"};
const social = Object.entries(channels).map(([name, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="NHA on ${esc(name)} (opens in a new tab)" title="${esc(name)}"><svg width="20" height="20" aria-hidden="true" focusable="false"><use href="assets/social-icons.svg#${socialSymbols[name]}"></use></svg><span class="sr-only">${esc(name)}</span></a>`).join("");
const contact = `<p>1629 K Street, Suite 300<br>Washington, DC 20006</p>${a("(202) 810-4179", "tel:+12028104179")}${a("info@nationalhempassociation.org", "mailto:info@nationalhempassociation.org")}`;
// Shared masthead and footer are rendered by shared-shell.js.
document.addEventListener("click", (e) => {
  if (e.target.closest('a[href*="#"]') && dia.open) dia.close();
});
function modal(s) {
  dia.innerHTML =
    `<button class="close" aria-label="Close" onclick="this.closest('dialog').close()">×</button>` +
    s;
  const heading = dia.querySelector("h2");
  if (heading) { heading.id = "detail-title"; dia.setAttribute("aria-labelledby", "detail-title"); }
  else dia.setAttribute("aria-label", "Resource details");
  dia.showModal();
  dia.scrollTop = 0;
}
dia.addEventListener("click", (event) => {
  if (event.target !== dia) return;
  const bounds = dia.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dia.close();
});
// The study cover owns its media lifecycle; inner-page hero() remains independent.
let homeCover = null, homeActions = null;
function stopHomePresentation() {
  homeActions?.destroy(); homeActions = null;
  homeCover?.destroy(); homeCover = null;
}
function home() {
  stopHomePresentation();
  main.innerHTML = `<div id="nha-home-cover"></div>
    <section class="nha-briefing" aria-label="NHA briefing">
      <div class="nha-briefing-meta"><span class="nha-editorial-eyebrow">NHA briefing</span><time datetime="2026-12-14">December 14, 2026</time></div>
      <h2>${a("The State of American Hemp After December 11", NHA + "state-of-american-hemp-after-december-11/", "nha-briefing-title")}</h2>
      ${a('<span aria-hidden="true">↗</span><span class="sr-only">Read the NHA briefing</span>', NHA + "state-of-american-hemp-after-december-11/", "nha-briefing-arrow")}
    </section>
    <section class="nha-field-section" aria-labelledby="field-question">
      <div class="nha-section-rule"><span class="nha-editorial-eyebrow">National Hemp Association</span><span class="nha-editorial-eyebrow">From the field &nbsp; / &nbsp; December 2026</span></div>
      <div class="nha-field-story">
        <figure><img src="${esc(mediaURL(window.NHAMedia.homepage.field.still))}" alt="${esc(window.NHAMedia.homepage.field.alt)}" loading="lazy" width="${window.NHAMedia.homepage.field.width}" height="${window.NHAMedia.homepage.field.height}" style="--nha-field-focus:${esc(window.NHAMedia.homepage.field.focus)}"><figcaption><span>In the hemp field</span><span>The Goodness of Hemp®</span></figcaption></figure>
        <div class="nha-field-copy"><span class="nha-editorial-eyebrow">Industry impact survey</span><h2 id="field-question">What happens when<br>a buyer needs<br>more time?</h2><p>A buyer needs a few more weeks to confirm an order. By then, the farmer may have planted something else. We want to hear from both.</p>${a('Share your experience <span aria-hidden="true">↗</span>', NHA + "state-of-american-hemp-national-industry-impact-survey/")}</div>
      </div>
    </section>
    <section class="nha-chapter-strip" aria-labelledby="harvest-question">
      <div class="nha-chapter-intro"><span class="nha-editorial-eyebrow">The Goodness of Hemp®</span><h2 id="harvest-question">Where does the<br>harvest go?</h2></div>
      <div class="nha-chapter-links" aria-label="Goodness of Hemp educational chapters">${[["01","Hemp agriculture","hemp-agriculture"],["02","Hemp food","hemp-food"],["05","Hemp materials","hemp-materials"]].map(([number,label,path]) => a(`<span>${number}</span><span>${label}</span><span aria-hidden="true">↗</span>`, `https://thegoodnessofhemp.org/learn/${path}/`)).join("")}</div>
    </section>
    <section class="nha-research" aria-label="NHA research series">
      <div class="nha-section-rule"><span class="nha-editorial-eyebrow">NHA research series</span>${a('All publications <span aria-hidden="true">↗</span>', '#reports')}</div>
      <article class="nha-publication nha-publication-africa">
        <figure>${a(`<img src="${esc(mediaURL(window.NHAMedia.homepage.africaCover))}" alt="Industrial Hemp in African Markets report cover" loading="lazy">`, 'assets/africa.pdf')}</figure>
        <div class="nha-publication-copy"><span class="nha-editorial-eyebrow">USDA Emerging Markets Program &nbsp; / &nbsp; November 2026</span><div class="nha-publication-summary"><span>Industrial Hemp in African Markets</span><small>Ghana, Malawi<br>and Rwanda</small></div><h2>${a('Where could U.S. hemp <br class="nha-desktop-break">find a buyer?', 'assets/africa.pdf')}</h2><p>In Rwanda, a food manufacturer asked for the nutritional profiles of hemp protein and oil. What would an American supplier need to send?</p><div class="nha-publication-link">${a('Read the African Markets report <span aria-hidden="true">↗</span>', 'assets/africa.pdf')}<span>PDF &nbsp; / &nbsp; 26 pages</span></div></div>
      </article>
      <article class="nha-publication nha-publication-trade">
        <figure>${a(`<img src="${esc(mediaURL(window.NHAMedia.homepage.tradeCover))}" alt="American Hemp Trade report cover" loading="lazy">`, 'assets/trade.pdf')}</figure>
        <div class="nha-publication-copy"><span class="nha-editorial-eyebrow">International trade &nbsp; / &nbsp; 2024–2026 &nbsp; / &nbsp; Review edition</span><h2>${a('Where does the hemp go?', 'assets/trade.pdf')}</h2><p>A mill ships 1,000 pounds of fabric overseas. It contains 300 pounds of hemp, yet the shipment may appear in the trade records under cotton.</p><div class="nha-publication-link">${a('Read the American Hemp Trade report <span aria-hidden="true">↗</span>', 'assets/trade.pdf')}<span>PDF &nbsp; / &nbsp; 28 pages</span></div><p class="nha-publication-note">Illustrative shipment example. 2026 trade figures cover January–October.</p></div>
      </article>
    </section>` +
    wrap(`<div class="section-title"><div>${tag("Industry resources")}<h2>Put the industry<br><em>within reach.</em></h2></div><p class="section-intro">Find the next connection, opportunity or route forward.</p></div>${rows(resourceLinks.slice(0,3))}<div class="actions">${a("View all industry resources ↗", "#resources", "text-link")}</div>`, "resource-section") +
    wrap(`<div class="section-title"><div>${tag("Members & partners")}<h2>Built around<br><em>the people.</em></h2></div><p class="section-intro">Growers, processors, manufacturers and allied organizations bring different experience to a shared industry.</p></div>${networkLogos({featured:true})}${rows([["Meet the network","Businesses, affiliates and coalition partners.","#members"],["Find a business","Connect growers with the businesses turning the crop into useful materials.","#directory"],["Research & surveys","Industry experience, documented findings.","#research"],["About NHA","A bipartisan voice for American hemp.","#about"]])}`, "tint nha-home-network") +
    wrap(`<div class="section-title"><div>${tag("Be part of what comes next")}<h2>A place in the conversation.</h2></div>${btn("Explore NHA membership", "#join")}</div>`, "membership-invitation");
  let action;
  homeCover = window.mountNhaHero($("nha-home-cover"), {
    base: window.NHAMedia.base, settings: window.NHAMedia,
    onChange(value) { action = value; homeActions?.update(value); },
  });
  homeActions = window.mountNhaHomeActions({hero: $("nha-home-cover"), footer: $("foot")});
  if (action) homeActions.update(action);
}
const boardPage = () =>
  hero(
    "Board of Directors",
    "Meet the people guiding NHA’s work across agriculture, policy and manufacturing.",
    "About NHA   /   Leadership",
  ) +
  wrap(
    `<div class="trio">${board.map(([n, r, b, z, x, y], i) => `<a href="#bio/${i}" class="row person"><div class="profile"><img src="assets/${i}.${i === 0 || i === 5 ? "png" : "jpg"}" alt="" style="width:${z}%;left:${x}%;top:${y}%"></div><div>${tag(r)}<h2 class="book">${n}</h2><small>Biography ↗</small></div></a>`).join("")}</div><div class="actions">${btn("Advisory committees", "#committees")}</div>`,
  );
function bio(i) {
  if (!board[i]) return boardPage();
  let [n, r, b] = board[i];
  return wrap(
    `<div class="split"><img class="bio" src="assets/${i}.${i === 0 || i === 5 ? "png" : "jpg"}" alt="${n}"><div>${tag("Board of Directors   /   " + r)}<h1>${n}</h1><p class="lead">${b}</p><div class="actions">${btn("Back to board", "#board")}${a("Full biographies", NHA + "board-of-directors/")}</div></div></div>`,
  );
}
const pages = {
  board: boardPage,
  bio,
  facility: (id) => {
    let r = facilities[+id];
    if (!r) return pages.resources();
    return (
      hero(esc(r.n), esc(r.t), "Business directory") +
      wrap(
        '<p class="lead">' +
          esc(r.note) +
          '</p><div class="actions">' +
          (r.links[0]
            ? btn(
                "Operator website",
                r.links.find((s) => /contact|inquiries|lets-talk/.test(s)) ||
                  r.links[0],
              )
            : "") +
          btn("Explore the map", MAP + "index.html", "light") +
          a("Back to directory", "#directory") +
          "</div>",
      )
    );
  },

  about: () =>
    hero(
      "A stronger America grows hemp.",
      "Agriculture. American manufacturing. Rural opportunity.",
      "About NHA",
    ) +
    wrap(
      `<div class="split"><div><img class="feature subject-safe" src="assets/harvest-equipment.jpg" alt="A complete harvesting implement beside a field"><h2 class="book" style="margin-top:24px">From farms to federal policy</h2><span class="eyebrow">Proposed mission · Demo copy for review</span><p>Our mission is to advance hemp as a foundation for American agriculture, manufacturing, and innovation—connecting growers, businesses, researchers, and policymakers to build markets, strengthen rural economies, and turn hemp’s potential into lasting opportunity.</p><p><b>Executive Director</b> · Sully Sullivan</p></div><div>${rows(
        [
          ["Board of Directors", "Read individual biographies.", "#board"],
          ["Gallery", "Moments from NHA’s events, visits and association work.", "#gallery"],
          [
            "Advisory committees",
            "Domestic, international and social equity initiatives.",
            "#committees",
          ],
          [
            "Members & partners",
            "Businesses, affiliates and coalition partners.",
            "#members",
          ],
          [
            "Research & surveys",
            "How industry experience informs our work.",
            "#research",
          ],
          ["Contact NHA", "Washington, DC", "#contact"],
        ],
      )}</div></div>`,
    ),
  committees: () =>
    hero(
      "Advisory committees",
      "Find organizations working in your region or on an issue you care about.",
      "About NHA",
    ) + wrap(`<div class="nha-committee-list">${orgs.map(([name,description,path],i) => {
      const media=window.NHAMedia.committees[i];
      return `<article class="nha-committee"><figure><img src="${esc(media.logo)}" alt="${esc(name)} logo" loading="lazy"></figure><div>${media.acronym ? tag(esc(media.acronym)) : ""}<h2>${esc(name)}</h2><p>${esc(description)}</p>${a('Explore the committee <span aria-hidden="true">↗</span>', NHA + path, 'text-link')}</div></article>`;
    }).join("")}</div>`),
  resources: () =>
    hero(
      "Industry resources",
      "Find a partner, plan a trip or compare funding programs.",
    ) + wrap(`${resourceCards(resourceLinks.slice(0, 3), true)}<div class="section-title resource-secondary-title"><h2>Keep exploring.</h2></div><div class="resource-explore"><a class="resource-photo-card" href="#directory"><img src="assets/facility-aerial.jpg" alt="Aerial view of a facility with silos and an access yard" loading="lazy"><span><strong>Business directory</strong><small>Explore facilities and services.</small></span></a><div class="resource-finance">${tag("Business support")}<h3>Banking & capital</h3><p>Explore financing routes for equipment, facilities and rural businesses.</p>${a("Explore financing ↗", "#finance", "text-link")}</div><a class="resource-photo-card" href="${MAP}seed.html"><img src="assets/hemp-seeds.jpg" alt="Close-up of hemp seeds" loading="lazy"><span><strong>Seed & genetics</strong><small>Find suppliers, trials and research contacts.</small></span></a></div><div class="education-note"><h3>Learn about the crop.</h3><p>Explore education and resources from The Goodness of Hemp®.</p>${a("Visit Goodness of Hemp ↗", "https://thegoodnessofhemp.org/", "text-link")}</div>`, "resource-section"),
  contact: () =>
    hero("Contact NHA", "National Hemp Association", "Washington, DC") +
    wrap(
      `<div class="split"><div>${contact}</div><div>${btn("Join the newsletter", signup)}<div class="actions contact-social" aria-label="Social media">${social}</div></div></div>`,
    ),
  policy: () =>
    (window.NHAPolicyVideo?.available() && window.NHAMedia.policyMessage.partnerUrl
      ? window.NHAPolicyVideo.markup() + wrap(`<div class="nha-policy-overview">${tag("Policy & advocacy")}<h2>Federal hemp policy</h2><p>How do decisions in Washington affect what farmers can plant and what manufacturers can buy?</p>${btn("Review legislation", NHA + "legislation/")}</div>`, "nha-policy-overview-section")
      : hero(
      "Federal hemp policy",
      "How do decisions in Washington affect what farmers can plant and what manufacturers can buy?",
      "Policy & advocacy",
      "leaf",
      btn("Review legislation", NHA + "legislation/"),
    )) +
    wrap(
      `<div class="split"><img class="feature" src="assets/policy-still.jpg" alt="U.S. Capitol">${
        "<div>" +
        rows([
          [
            "The Goodness of Hemp®",
            "Explore the coalition’s proposed framework.",
            "https://thegoodnessofhemp.org/",
          ],
          [
            "State of American Hemp",
            "Share the effects on your business.",
            "#research",
          ],
          ["Blog", "Read the latest association articles.", NHA + "nha-blogs/"],
        ]) +
        "</div>"
      }</div>`,
    ),
  research: () =>
    hero(
      "Research & surveys",
      "What is changing for growers, manufacturers and retailers?",
      "Industry research",
    ) +
    wrap(
      `<div class="split"><div>${tag("December 2026   /   Industry impact survey")}<h2 class="book">State of American Hemp</h2><p>Members and nonmembers can share how federal policy changes affect their plans. The survey page shows current availability.</p>${btn("Go to survey", NHA + "state-of-american-hemp-national-industry-impact-survey/")}</div><div>${rows(
        [
          [
            "2026 benchmark",
            "Read the voluntary survey findings.",
            "assets/benchmark.pdf",
          ],
          ["Reports", "Explore studies by topic.", "#reports"],
          [
            "Research partners",
            "Find university programs and labs.",
            MAP + "testing.html",
          ],
        ],
      )}</div></div>`,
    ),
  reports: () =>
    hero(
      "Reports",
      "Industry surveys, market development and U.S. trade research.",
      "Research & surveys",
      "coal",
    ) +
    wrap(
      `<div class="nha-report-list">${books.map(([name, date, description, file, cover]) => {
        const pdf="assets/" + file + ".pdf", title="report-" + file;
        return `<article class="nha-report-list-item" aria-labelledby="${esc(title)}"><figure>${a(`<img src="assets/${esc(cover)}" alt="Cover of ${esc(name)}" loading="lazy">`,pdf)}</figure><div class="nha-report-list-copy">${tag(esc(date))}<h2 id="${esc(title)}">${a(esc(name),pdf)}</h2><p>${esc(description)}</p>${btn('Read PDF<span class="sr-only">: ' + esc(name) + '</span>',pdf)}</div></article>`;
      }).join("")}</div>`,
      "nha-report-section",
    ),
  trade: () =>
    hero(
      "International trade",
      "Explore the markets buying American hemp and the routes that could serve them.",
      "Trade & exports",
      "coal",
      btn("Open " + MAP_NAME, MAP + "index.html"),
    ) +
    wrap(`<div class="trade-overview-art"><figure class="nha-trade-photo"><img src="${esc(mediaURL(window.NHAMedia.chapters[3].still))}" alt="Container ship and loading cranes at a cargo terminal" loading="lazy"><figcaption>International trade &amp; logistics</figcaption></figure><div>${tag("A global perspective")}<h2 class="atlas-title">${atlasLockup}</h2><p>${MAP_DESCRIPTION}</p>${btn("Open the trade map", MAP + "index.html")}</div></div>`, "coal trade-overview") +
    wrap(
      `<div class="split"><div>${tag("U.S. domestic exports  /  Jan–Oct 2026")}<h2>$20,581,275</h2><p>21 destinations across four Schedule B categories covering hemp seeds, raw or retted hemp, other unspun hemp and yarn. These Census figures exclude re-exports and cover only part of the market.</p>${btn("Trade report • review PDF", "assets/trade.pdf")}</div><div>${rows(
        [
          [
            "Freight estimates",
            "Compare processors and ports.",
            MAP + "ports.html",
          ],
          [
            "International markets",
            "Explore country guidance and trade resources.",
            MAP + "trade.html",
          ],
          ["African markets", "Ghana, Malawi and Rwanda.", "assets/africa.pdf"],
        ],
      )}</div></div>`,
    ),
  news: () =>
    hero(
      "Blog",
      "Read published updates and get new stories delivered by email.",
      "Newsroom",
    ) +
    wrap(
      rows([
        [
          "Latest NHA articles",
          "Read the live news archive.",
          NHA + "nha-blogs/",
        ],
        [
          "Monthly funding bulletin",
          "December 2026 edition",
          "assets/bulletin.pdf",
        ],
        ["Subscribe", "Join the mailing list.", signup],
      ]),
    ),
  finance: () =>
    hero(
      "Banking & capital",
      "Explore financing routes for equipment, facilities and rural businesses.",
    ) +
    wrap(
      rows([
        [
          "Funding & loan programs",
          "Compare loans, grants and investment routes.",
          "#grants",
        ],
        [
          "Financial service providers",
          "Find financial, credit and investment services on NHA’s business member page.",
          NHA + "nha-business-members/",
        ],
        [
          "USDA Rural Development",
          "Check service areas, eligibility and financing terms directly.",
          "https://www.rd.usda.gov/programs-services/business-programs",
        ],
      ]) +
        "<p>Ask each provider about the hemp activities it supports, geography, fees and documentation. Listings do not guarantee approval.</p>",
    ),
  members: () =>
    hero(
      "Members & partners",
      "Meet businesses and allied organizations working across the hemp industry.",
      "Membership",
      "leaf",
      btn("Compare membership options", "#join"),
    ) +
    wrap(
      networkLogos() + rows([
        [
          "NHA business members",
          "Find member companies by sector.",
          NHA + "nha-business-members/",
        ],
        [
          "Affiliate organizations",
          "Meet NHA affiliates.",
          NHA + "affiliates/",
        ],
        [
          "Committee & social equity partners",
          "SCOHO, SCIHO and social equity.",
          "#committees",
        ],
        [
          "The Goodness of Hemp®",
          "Meet supporters of HEMI’s coalition. Coalition participation is separate from NHA membership.",
          "https://thegoodnessofhemp.org/supporters/",
        ],
        ["Financial services", "Banking, lending and capital.", "#finance"],
      ]),
    ),
  join: () =>
    hero("Join NHA", "Bring your experience to a national conversation about hemp’s future.", "Membership") +
    wrap(`<div class="membership-intro"><h2>One industry.<br><em>Many perspectives.</em></h2><p>Connect with the National Hemp Association’s work in policy, research and industry development. Explore the current membership options and benefits directly with NHA.</p></div><div class="membership-pillars"><article><span class="resource-number">01 / A voice</span><h3>Policy & advocacy</h3><p>Follow the issues affecting growers and businesses and contribute your perspective.</p></article><article><span class="resource-number">02 / A connection</span><h3>Industry relationships</h3><p>Meet the businesses, associations and people working across the hemp supply chain.</p></article><article><span class="resource-number">03 / A resource</span><h3>Research & information</h3><p>Explore industry findings, market reports and practical resources.</p></article></div><div class="actions">${btn("Current membership & enrollment", NHA + "membership-has-its-advantages-2/")}${a("Ask about membership", "mailto:info@nationalhempassociation.org")}</div><p class="small">Membership categories, prices and benefits follow NHA’s current enrollment terms.</p><section class="nha-membership-pin" aria-labelledby="membership-pin-title"><figure><img src="assets/nha-gold-founder-silver-member.png" alt="Gold Founder and Silver Member NHA pin designs" loading="lazy"><figcaption>Gold Founder and Silver Member · Designs for review</figcaption></figure><div>${tag("NHA membership")}<h2 id="membership-pin-title">Founding the next chapter of American hemp.</h2><p>Bring your experience to the work connecting American agriculture, manufacturing and policy.</p>${a("Become a founding member of NHA", "#policy", "btn")}</div></section>${window.NHAGohFilm?.markup({foundingCTA:false}) || ""}`, "nha-membership-page"),
  "membership-proposal": () =>
    hero(
      "Join NHA",
      "Help shape federal policy, share industry priorities and find new markets.",
      "Membership",
    ) +
    wrap(
      `<p class="alert">Board proposal only. Prices, placement and pin benefits await approval. See current NHA terms before joining.</p><div class="grid">${["Gold", "Silver"].map((n, i) => `<div class="row"><div class="pin" style="background-position:${i ? "right" : "left"} center"></div><div><h2 class="book">${n} Business</h2>${i ? "Rotating Q&A, linked homepage logo and Silver lapel pin." : "Feature story, prominent homepage logo and Gold lapel pin."}</div></div>`).join("")}</div><div class="trio pad"><div><h3>Bronze Business</h3>Directory listing and business profile.</div><div><h3>Individual</h3>Updates and opportunities to participate.</div><div><h3>Affiliate</h3>Recognition for allied organizations.</div></div><div class="actions">${btn("Current membership & enrollment", NHA + "membership-has-its-advantages-2/")}${a("Membership prospectus", "assets/membership.pdf")}</div>`,
    ),
  sitemap: () =>
    hero("Site map", "Find your way around the National Hemp Association.", "Navigation") +
    wrap(
      `<div class="footgrid">${groups.join("").replaceAll("<a ", '<a style="display:block;margin:12px 0" ')}<div><h3>Site information</h3>${rows([["Gallery", "Events, visits and association work.", "#gallery"], ["Media Contact", "Press inquiries and NHA resources.", "#media"], ["News & coverage", "NHA press mentions and industry reporting.", "#news"], ["Contact NHA", "Washington, DC", "#contact"], ["Disclaimers", "Sources and privacy", "#disclaimer"], ["Privacy policy", "NHA website", NHA + "wpautoterms/privacy-policy/"], ["Terms & conditions", "NHA website", NHA + "wpautoterms/terms-and-conditions/"]])}</div></div>`,
    ),
  disclaimer: () =>
    hero(
      "Disclaimers & privacy",
      "Board review edition • December 2026",
      "Site information",
    ) +
    wrap(
      `<h3>Using these resources</h3><p>Information is educational. Confirm rules, eligibility, deadlines, seed availability, shipping requirements and prices with the relevant agencies, organizers and qualified advisers. NHA does not endorse or guarantee a listing or transaction.</p><h3>Demonstration data</h3><p>Map claims, contract availability, sample bids and revenue scenarios are illustrative. Freight figures are planning estimates. Use fictional data for tests. This preview saves drafts and usage counts in this browser. Demo bid references and outcomes are simulated and saved only in this browser. Use Reset demo bids to clear them. Nothing is sent to a processor or NHA. No messages or contact fields are stored in bid reporting. No HubSpot connection is active. External sites, forms and email links are real and have their own privacy practices.</p><h3>Permissions</h3><p>© 2026 National Hemp Association. All rights reserved. Partner marks, reports, photographs and third-party data belong to their respective owners. Contact NHA to request reuse. Footage includes material from The Goodness of Hemp®. Map geography uses Natural Earth.</p>${rows(
        [
          [
            "Privacy policy",
            "NHA website",
            NHA + "wpautoterms/privacy-policy/",
          ],
          [
            "Terms & conditions",
            "NHA website",
            NHA + "wpautoterms/terms-and-conditions/",
          ],
          ["Review local activity", "Reset demonstration data.", "#review"],
        ],
      )}`,
    ),
};

function get(k, d) {
  try {
    return JSON.parse(localStorage.getItem("nha:" + k)) ?? d;
  } catch {
    return d;
  }
}
function save(k, v) {
  try {
    localStorage.setItem("nha:" + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
const draftRecords = (kind, original) => {
  const stored = get(kind, null);
  return window.NHAResources.validRecords(stored, kind) ? stored : structuredClone(original);
};
let ev = draftRecords("events", EVENTS), gr = draftRecords("funding", FUNDING);
const search = (id, caption, ph) =>
  `<label>${caption}<input type="search" id="${id}" placeholder="${ph}"></label>`;
const opt = (id, label, values) =>
  `<label>${label}<select id="${id}"><option value="">All</option>${values.map((v) => `<option>${esc(v)}</option>`).join("")}</select></label>`;
const uniq = (l) => [...new Set(l.filter(Boolean))].sort();
const month =
    "January February March April May June July August September October November December".split(
      " ",
    ),
  pad = (n) => String(n).padStart(2, "0"),
  date = (v) => month[+v.slice(0, 2) - 1].slice(0, 3) + " " + +v.slice(2);
const eventLocation = (record) => {
  const country = window.NHAResources.countryInfo(record[5], record[4]);
  return `${country.flag ? `<span class="event-flag" aria-hidden="true">${country.flag}</span>` : ""}<span>${esc([record[3], record[4], country.name].filter(Boolean).join(" · "))}</span>`;
};
const eventCategories = (record) => record[6].split(",").map(value => value.trim()).filter(Boolean);
const val = (id) => $(id).value,
  match = (v, q) => v.join(" ").toLowerCase().includes(q.toLowerCase().trim());
const empty =
  '<p class="empty">No matches. Try fewer filters or reset your search.</p>';
function filters(draw, resetState = () => {}) {
  document
    .querySelectorAll(".forms input,.forms select")
    .forEach((e) => (e.oninput = draw));
  $("reset").onclick = () => {
    document
      .querySelectorAll(".forms input,.forms select")
      .forEach((e) => (e.value = ""));
    resetState();
    draw();
  };
  draw();
}
const clearBtn = '<button class="btn light" id="reset">Reset</button>';
function eventsPage() {
  main.innerHTML =
    hero(
      "Hemp events",
      "Find field days, farm tours, workshops and trade shows in the U.S. and abroad.",
      "Industry events   /   2027",
      "leaf",
      btn(
        "Suggest an event",
        "mailto:info@nationalhempassociation.org?subject=Event%20for%20NHA%20review&body=Event%20name%3A%0ADate%3A%0ALocation%3A%0AHemp%20connection%3A%0AOrganizer%20URL%3A",
      ),
    ) +
    wrap(
      `<div class="section-title event-controls"><div class="tabs" aria-label="Event geography">${["All events", "U.S. events", "International"].map((n, i) => `<button data-region="${i}">${n} (${ev.filter((r) => !i || (i === 1) === !!r[4]).length})</button>`).join("")}</div><div class="tabs">${["List", "Calendar", "Courses & hosts"].map((n, i) => `<button data-mode="${i}">${n}</button>`).join("")}</div></div><div class="forms">${search("q", "Search", "Name, topic or city")}${opt("place", "State or country", uniq(ev.map((r) => r[4] || r[5])))}${opt("mo", "Month", month)}${opt("category", "Event category", window.NHAResources.eventCategories(ev))}${opt("kind", "Hemp connection", uniq(ev.map((r) => r[9])))}${opt("format", "Format", uniq(ev.flatMap((r) => r[11].split(","))))}${clearBtn}</div><div id="results"></div><p class="small">Suggestions go to info@nationalhempassociation.org for approval. Check dates with the organizer before traveling. Related markets and invitations do not confirm hemp programming.</p>`,
    );
  let reg = 0,
    mode = 0;
  function draw() {
    document.querySelectorAll("[data-region]").forEach((e, i) => {
      e.classList.toggle("active", reg === i);
      e.setAttribute("aria-pressed", String(reg === i));
      e.onclick = () => {
        reg = i;
        mode = mode === 2 ? 0 : mode;
        $("place").value = "";
        draw();
      };
    });
    document.querySelectorAll("[data-mode]").forEach((e, i) => {
      e.classList.toggle("active", mode === i);
      e.setAttribute("aria-pressed", String(mode === i));
      e.onclick = () => {
        mode = i;
        draw();
      };
    });
    document.querySelector(".forms").hidden = mode === 2;
    if (mode === 2) {
      $("results").innerHTML = rows(
        SERIES.map(([st, n, d, u]) => [esc(n) + " · " + esc(st), esc(d), u]),
      );
      return;
    }
    if (mode === 1 && !val("mo")) $("mo").value = "January";
    let m = $("mo").selectedIndex;
    const list = window.NHAResources.eventRecords(ev, {
      region: reg, month: m, place: val("place"), category: val("category"), kind: val("kind"), format: val("format"), query: val("q"),
    });
    let s = `<p aria-live="polite"><b>${list.length} events</b> · 2027 · Local dates</p>`;
    if (mode === 1) {
      s +=
        `<div class="section-title"><button id="prev" ${m == 1 ? "disabled" : ""}>← Previous</button><h3>${month[m - 1]} 2027</h3><button id="next" ${m == 12 ? "disabled" : ""}>Next →</button></div><div class="cal">` +
        "Sun Mon Tue Wed Thu Fri Sat"
          .split(" ")
          .map((n) => "<b>" + n + "</b>")
          .join("") +
        '<div class="cell"></div>'.repeat(new Date(2027, m - 1, 1).getDay());
      for (let j = 1; j <= new Date(2027, m, 0).getDate(); j++) {
        const d = pad(m) + pad(j),
          a = list.filter((r) => d >= r[0] && d <= r[1]);
        s += `<div class="cell ${a.length ? "" : "quiet"}">${j}${a.map((r) => `<button data-event="${ev.indexOf(r)}"><span class="calendar-country">${window.NHAResources.countryInfo(r[5]).flag ? `<span aria-hidden="true">${window.NHAResources.countryInfo(r[5]).flag}</span> ` : ""}${esc(r[5])}</span>${esc(r[2])}</button>`).join("")}</div>`;
      }
      s += "</div>";
    } else
      s += list
        .map(
          (r) =>
            `<button class="row event-row" data-event="${ev.indexOf(r)}"><span class="date">${date(r[0])}</span><span class="event-copy"><span class="event-location">${eventLocation(r)}</span><strong>${esc(r[2])}</strong><span class="event-category-tags">${eventCategories(r).map(category => `<span>${esc(category)}</span>`).join("")}</span></span><span class="tag event-evidence ${r[9].includes("listed") ? "lime" : ""}">${esc(r[9])}</span><span class="arrow" aria-hidden="true">↗</span></button>`,
        )
        .join("");
    $("results").innerHTML = s + (list.length ? "" : empty);
    if (mode === 1) {
      $("prev").onclick = () => {
        $("mo").selectedIndex--;
        draw();
        ($("prev").disabled ? $("next") : $("prev")).focus();
      };
      $("next").onclick = () => {
        $("mo").selectedIndex++;
        draw();
        ($("next").disabled ? $("prev") : $("next")).focus();
      };
    }
    document.querySelectorAll("[data-event]").forEach(
      (e) =>
        (e.onclick = () => {
          let r = ev[+e.dataset.event];
          modal(
            tag(esc(r[9])) +
              `<h2>${esc(r[2])}</h2><p>${date(r[0])}${r[0] === r[1] ? "" : " – " + date(r[1])}, 2027</p><p class="event-location">${eventLocation(r)}</p><div class="event-category-tags">${eventCategories(r).map(category => `<span>${esc(category)}</span>`).join("")}</div><p>${esc(r[7])}</p><div class="actions">${btn("Organizer details", r[8])}${r[10] ? a("Program source", r[10]) : ""}</div>`,
          );
        }),
    );
  }
  filters(draw, () => { reg = mode = 0; });
}
function grants() {
  return window.NHAFundingUI.mount(main, gr, {hero, wrap, tag, esc, a, btn, opt, search, modal});
}

function directory() {
  const list = facilities.filter(
    (r) =>
      r.k !== "X" &&
      !["Prairie Band Ag", "Tiger Fiber", "Hempatrics"].includes(r.n),
  );
  main.innerHTML =
    hero(
      "Business directory",
      "Explore processor listings. Confirm capacity, material specifications and delivery terms with each operator.",
      "Industry resources",
      "leaf",
      btn("All NHA business members", NHA + "nha-business-members/"),
    ) +
    wrap(
      `<div class="actions">${a("Seed & genetics", MAP + "seed.html")}${a("Services & manufacturing", MAP + "services.html")}${a("Laboratories", MAP + "testing.html")}</div><div class="forms">${search("q", "Find a facility", "Company or city")}${opt("state", "State", uniq(list.map((r) => r.t.split(", ").pop())))}${opt("material", "Material", ["Fiber", "Grain"])}${clearBtn}</div><div id="results"></div>`,
    );
  filters(() => {
    let f = list.filter(
      (r) =>
        match([r.n, r.t, r.note], val("q")) &&
        r.t.endsWith(val("state")) &&
        (!val("material") || r.k === "B" || r.k === val("material")[0]),
    );
    $("results").innerHTML =
      "<p>" +
      f.length +
      " listings · Confirm activity and availability directly with each business.</p>" +
      (f
        .map((r) =>
          row(
            esc(r.n),
            esc(r.t) +
              " · " +
              ({ F: "Fiber", G: "Grain", B: "Fiber and grain" }[r.k] ||
                "Research or related facility"),
            "#facility/" + facilities.indexOf(r),
          ),
        )
        .join("") || empty);
  });
}

const field = (n, s, v, type = "text") =>
  `<label>${s}<input required id="${n}" type="${type}" value="${esc(v)}"></label>`;
function editor() {
  main.innerHTML =
    hero(
      "Edit a local draft",
      "Change an event or funding record and preview the result on this device. Nothing is published.",
      "Board tools   /   Local only",
    ) +
    wrap(
      `<div class="tabs"><button id="e1">Events</button><button id="e2">Funding</button></div><label>Record<select id="record"></select></label><form id="entry"></form><p id="message" role="status"></p><div class="actions"><button id="download" class="btn light">Export edited data ↓</button><button id="restore">Restore both original lists</button></div><p class="small">This prototype stores changes in this browser only. Use export to keep a copy. Do not include confidential information.</p>`,
    );
  function edit(isEvent) {
    $("e1").className = isEvent ? "active" : "";
    $("e2").className = isEvent ? "" : "active";
    const data = isEvent ? ev : gr;
    $("record").innerHTML =
      '<option value="-1">+ New record</option>' +
      data
        .map(
          (r, i) => `<option value="${i}">${esc(r[isEvent ? 2 : 0])}</option>`,
        )
        .join("");
    function fill() {
      const id = +$("record").value,
        r = data[id] || [],
        dt = (x) => (x ? "2027-" + x.slice(0, 2) + "-" + x.slice(2) : "");
      $("entry").innerHTML =
        '<div class="forms">' +
        (isEvent
          ? field("n", "Event name", r[2]) +
            field("s", "Start", dt(r[0]), "date") +
            field("end", "End", dt(r[1]), "date") +
            field("city", "City", r[3]) +
            field("country", "Country", r[5] || "United States") +
            '</div><div class="forms"><label>State • U.S. only<input id="st" value="' +
            esc(r[4]) +
            '"></label>' +
            field("topic", "Topic", r[6]) +
            field("kind", "Hemp connection", r[9] || "Related market") +
            field("fmt", "Format", r[11])
          : field("n", "Program", r[0]) +
            field("time", "Timing e.g. JAN 31, 2027", r[1]) +
            field("route", "Route", r[2])) +
        "</div>" +
        field("url", "Source URL", r[isEvent ? 8 : 4], "url") +
        `<label>Public description<textarea required id="desc">${esc(r[isEvent ? 7 : 3])}</textarea></label><div class="actions"><button class="btn">Save local draft</button>${a("Preview list ↗", isEvent ? "#events" : "#grants")}</div>`;
      $("entry").onsubmit = (e) => {
        e.preventDefault();
        let line;
        if (!/^https?:\/\//i.test(val("url"))) {
          $("message").textContent = "Use an HTTP or HTTPS source link.";
          return;
        }
        if (isEvent) {
          const code = (k) => val(k).slice(5).replace("-", "");
          if (
            !val("s").startsWith("2027-") ||
            !val("end").startsWith("2027-") ||
            code("s") > code("end") ||
            !!val("st").trim() !==
              /^(united states|us|usa|u\.s\.)$/i.test(val("country").trim())
          ) {
            $("message").textContent =
              "Use ordered 2027 dates and fill the state field only for U.S. events.";
            return;
          }
          line = [
            code("s"),
            code("end"),
            val("n"),
            val("city"),
            val("st").trim(),
            val("country"),
            val("topic"),
            val("desc"),
            val("url"),
            val("kind"),
            r[10] || "",
            val("fmt"),
          ];
        } else
          line = [
            val("n"),
            val("time").toUpperCase(),
            val("route"),
            val("desc"),
            val("url"),
          ];
        if (id < 0) data.push(line);
        else data[id] = line;
        if (isEvent) data.sort((a, b) => a[0].localeCompare(b[0]));
        $("message").textContent = save(isEvent ? "events" : "funding", data)
          ? "Saved in this browser. Preview the list or export your changes."
          : "Storage unavailable. Export your edits before closing.";
        edit(isEvent);
        $("record").value = data.indexOf(line);
        $("record").onchange();
      };
    }
    $("record").onchange = fill;
    $("record").value = 0;
    fill();
  }
  $("e1").onclick = () => edit(true);
  $("e2").onclick = () => edit(false);
  edit(true);
  $("download").onclick = () => {
    const el = document.createElement("a");
    el.href = URL.createObjectURL(
      new Blob([JSON.stringify({ events: ev, funding: gr }, null, 2)], {
        type: "application/json",
      }),
    );
    el.download = "NHA-review-edits.json";
    el.click();
    setTimeout(() => URL.revokeObjectURL(el.href), 900);
  };
  $("restore").onclick = () => {
    if (confirm("Discard all local event and funding edits?")) {
      localStorage.removeItem("nha:events");
      localStorage.removeItem("nha:funding");
      location.reload();
    }
  };
}
function model() {
  main.innerHTML =
    hero(
      "What could fund these tools?",
      "Keep searches and direct contacts free. Test annual sponsorships, optional profile upgrades and aggregate research briefings.",
      "Board discussion   /   Illustrative only",
      "coal",
    ) +
    wrap(
      `<p class="alert">Editable examples in USD. These are discussion assumptions, not prices or projected sales. Enter only incremental revenue beyond existing benefits.</p>${["Annual resource sponsors", "Enhanced profiles outside current benefits", "Aggregate research briefings"].map((s, j) => `<div class="forms"><strong>${s}</strong>${field("a" + j, "Units per year", [3, 20, 4][j], "number")}${field("b" + j, "Price per unit", [2500, 350, 1250][j], "number")}<h3 id="t${j}"></h3></div>`).join("")}<div class="panel">${field("cost", "Annual maintenance and delivery costs", 9000, "number")}</div><div class="actions"><button id="defaults">Reset examples</button></div><section id="totals" class="nha-budget-summary" aria-live="polite" aria-atomic="true" aria-label="Illustrative annual budget"></section><h3 class="pad">What stays free?</h3><p>Keep source links, basic listings, search order and eligibility independent of payment. Label sponsored placements. Sell analysis of aggregated trends, never individual contact information, bids or farm locations. Suppress groups small enough to identify participants.</p>${btn("Return to board review", "#review")}`,
    );
  const money = (v) =>
      v.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }),
    v = (k) => Math.max(0, Math.min(10000000, +val(k) || 0));
  function calc() {
    let total = 0;
    for (let j = 0; j < 3; j++) {
      let z = Math.floor(v("a" + j)) * v("b" + j);
      total += z;
      $("t" + j).textContent = money(z);
    }
    const costs = v("cost"), contribution = total - costs;
    $("totals").innerHTML =
      `<h2>Illustrative annual budget</h2><dl><div><dt>Annual gross revenue</dt><dd>${money(total)}</dd></div><div><dt>Estimated annual costs</dt><dd>${money(costs)}</dd></div><div class="nha-budget-net"><dt>Annual contribution after costs${contribution < 0 ? " · Shortfall" : ""}</dt><dd>${money(contribution)}</dd></div></dl>`;
  }
  main.querySelectorAll("input").forEach((e) => {
    e.min = 0;
    e.max = 10000000;
    e.oninput = calc;
  });
  $("defaults").onclick = model;
  calc();
}
function review() {
  const hits = get("usage", {});
  main.innerHTML =
    hero(
      "Board walkthrough",
      "Review the public tools, try the draft editor and compare ways to fund ongoing maintenance.",
      "December 16, 2026    /    Website demonstration",
      "coal",
      btn("Try the revenue model", "#model"),
    ) +
    wrap(
      `<div class="split"><div>${rows([
        [
          "01   Find an event",
          "Switch to International and open the February calendar.",
          "#events",
        ],
        [
          "02   Explore IND HEMP",
          "Claimed and open status are simulated. Use fictional details.",
          MAP + "index.html?preview=ind",
        ],
        [
          "03   Review funding",
          "Search for soil or water and open a source.",
          "#grants",
        ],
        [
          "04   Compare member benefits",
          "Review the two pin concepts and proposed benefits.",
          "#membership-proposal",
        ],
        [
          "05   Edit a listing",
          "Try a local update and export your changes.",
          "#edit",
        ],
        [
          "06   Walk through bids",
          "Choose Sample board report for fictional examples.",
          MAP + "report.html?sample=1",
        ],
      ])}</div><div class="panel">${tag("On this device only")}<h2>Resource visits</h2><p>Each page opening counts once. These are local demonstration counts, not unique visitors, applications or sales.</p>${[
        ["Events", "events"],
        ["Trade map entries", "map"],
        ["Grant Matrix", "grants"],
        ["Directory", "directory"],
      ]
        .map(([n, k]) => `<div class="row">${n} <b>${hits[k] || 0}</b></div>`)
        .join(
          "",
        )}<button class="btn" id="clearLocal">Reset visit counts</button><p class="small">No HubSpot sync or automatic messages. Demo bids stay in this browser; use Reset demo bids to clear them. Production account tracking and staff reporting are not connected.</p></div></div>`,
    );
  $("clearLocal").onclick = () => {
    if (confirm("Clear local visit counts? Demo bids stay in this browser until you choose Reset demo bids.")) {
      localStorage.removeItem("nha:usage");
      review();
    }
  };
}
Object.assign(pages, {
  news: () => window.NHANewsMedia.news(),
  media: () => window.NHANewsMedia.media(),
  gallery: collection => window.NHAGallery.markup(collection),
});
function route() {
  dia.close();
  let [k, id] = location.hash.slice(1).split("/");
  k = k || "home";
  if (k === "main") {
    main.focus();
    return;
  }
  stopHomePresentation();
  document.body.dataset.page = k;
  const routes = {
    home,
    events: eventsPage,
    grants,
    directory,
    edit: editor,
    review,
    model,
  };
  if (Object.hasOwn(routes, k)) routes[k]();
  else if (Object.hasOwn(pages, k)) main.innerHTML = pages[k](id);
  else home();
  if (["events", "grants", "directory"].includes(k)) {
    let hits = get("usage", {});
    hits[k] = (hits[k] || 0) + 1;
    save("usage", hits);
  }
  document
    .querySelectorAll("nav a")
    .forEach((e) => e.classList.toggle("on", e.hash === "#" + k));
  document.title =
    k === "home"
      ? "National Hemp Association"
      : (main.querySelector("h1")?.innerText || "Industry resources") +
        " | NHA";
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
window.onhashchange = route;
window.addEventListener("pageshow", (e) => {
  if (e.persisted && location.hash === "#review") review();
});
route();
