/* Shared presentation settings. No CRM, analytics or submission service is connected. */
(() => {
  const root = new URL('.', document.currentScript.src);
  const url = (path = '') => new URL(path, root).href;
  const page = (name = 'home') => url('index.html#' + name);
  const live = 'https://nationalhempassociation.org/';
  window.NHASite = Object.freeze({
    root: root.href, url, page,
    map: url('hemp-supply-trade-map/'),
    signup: 'https://visitor.r20.constantcontact.com/d.jsp?f=11fb4f59-ead4-438a-b7ff-c55b7be4d3c6&llr=vve56arab&m=1117796635317&p=oi&sit=ppdva98ib',
    navigation: [
      ['Policy', 'policy'], ['Trade', 'trade'], ['Research & reports', 'research'],
      ['Resources', 'resources'], ['About NHA', 'about'],
    ],
    navigationMenus: {
      about: [
        ['Board of Directors', page('board')], ['Advisory committees', page('committees')],
        ['Members & partners', page('members')], ['Member login', live + 'wp-admin/'],
        ['Join NHA', page('join')], ['Gallery', page('gallery')],
        ['Media Contact', page('media')], ['Contact NHA', page('contact')],
      ],
      trade: [
        ['Hemp Supply & Trade Map', url('hemp-supply-trade-map/')],
        ['Port & freight routes', url('hemp-supply-trade-map/ports.html')],
        ['International markets', url('hemp-supply-trade-map/trade.html')],
      ],
      research: [
        ['Research & surveys', page('research')], ['Reports & publications', page('reports')],
        ['News & coverage', page('news')],
      ],
      resources: [
        ['Events', page('events')], ['Hemp Supply & Trade Map', url('hemp-supply-trade-map/')],
        ['Grant Matrix', page('grants')], ['Business directory', page('directory')],
        ['Banking & capital', page('finance')], ['Seed & genetics', url('hemp-supply-trade-map/seed.html')],
      ],
    },
    navigationSections: {
      board: 'about', bio: 'about', committees: 'about', contact: 'about',
      reports: 'research', news: 'research', media: 'about', gallery: 'about', events: 'resources', grants: 'resources',
      directory: 'resources', facility: 'resources', finance: 'resources', join: 'about', members: 'about',
    },
    groups: {
      Association: [
        ['About NHA', page('about')], ['Board of Directors', page('board')],
        ['Advisory committees', page('committees')], ['Members & partners', page('members')],
        ['Member login', live + 'wp-admin/'], ['Join NHA', page('join')], ['Gallery', page('gallery')], ['Contact us', page('contact')],
      ],
      'Industry tools': [
        ['Events', page('events')], ['Supply & Trade Map', url('hemp-supply-trade-map/')],
        ['Grant Matrix', page('grants')], ['Business directory', page('directory')],
        ['Banking & capital', page('finance')], ['Seed & genetics', url('hemp-supply-trade-map/seed.html')],
      ],
      Explore: [
        ['Policy', page('policy')], ['International trade', page('trade')],
        ['Research & surveys', page('research')], ['Reports', page('reports')],
        ['News & coverage', page('news')], ['Blog', live + 'nha-blogs/'], ['Resources', page('resources')],
        ['Education · Goodness of Hemp', 'https://thegoodnessofhemp.org/'],
        ['Buy American hemp', 'https://tangent-west.github.io/GOH_surfside/website/#/shop'],
      ],
      Connect: [
        ['Contact NHA', page('contact')], ['Media Contact', page('media')], ['Join the mailing list', 'https://visitor.r20.constantcontact.com/d.jsp?f=11fb4f59-ead4-438a-b7ff-c55b7be4d3c6&llr=vve56arab&m=1117796635317&p=oi&sit=ppdva98ib'],
        ['Site map', page('sitemap')],
        ['Disclaimers', page('disclaimer')], ['Privacy policy', live + 'wpautoterms/privacy-policy/'],
        ['Terms & conditions', live + 'wpautoterms/terms-and-conditions/'],
      ],
    },
    reviewLinks: [
      ['Board walkthrough', page('review')], ['Revenue model', page('model')],
      ['Membership concepts', page('membership-proposal')], ['Edit a local draft', page('edit')],
    ],
    social: {
      LinkedIn: 'https://www.linkedin.com/company/nationalhempassociation/',
      Instagram: 'https://www.instagram.com/nationalhempassociation/',
      Facebook: 'https://www.facebook.com/1436380146598591',
      X: 'https://x.com/NatHempAssoc',
      YouTube: 'https://www.youtube.com/channel/UCffy7O2N3OkNHEIIJCoIFZA',
    },
    address: ['1629 K Street, Suite 300', 'Washington, DC 20006'],
    phone: '(202) 810-4179', phoneUrl: 'tel:+12028104179',
    email: 'info@nationalhempassociation.org',
  });
})();
