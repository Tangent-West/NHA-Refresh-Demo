// Private-review media manifest. Framing, destinations and credits live beside each chapter.
(() => {
  'use strict';
  const freeze = value => {
    if(value&&typeof value==='object') { Object.values(value).forEach(freeze);Object.freeze(value); }
    return value;
  };
  window.NHAMedia = freeze({
    base:'nha/',
    headline:['A stronger America','grows hemp.'],
    label:'National Hemp Association',
    trustIndicators:[
      {label:'14+ Years',icon:'shield'},
      {label:'Bipartisan',icon:'scales'},
      {label:'Trusted Network',icon:'globe'},
    ],
    brand:{mark:'images/nha-white.png',name:'National Hemp Association'},
    // Optional local demonstration message; disable this single entry to remove its players.
    policyMessage:{enabled:true,demoOnly:true,title:'Pushing Progress',video:'media/policy-message.mp4',poster:'media/policy-campaign-poster.png',width:1280,height:720,duration:82,
      goalLabel:'Six-month fundraising goal',goalAmount:'$693,000',
      description:'Help bring growers to congressional briefings, fund legislative drafting and build a public policy tracker.',
      partnerUrl:'mailto:info@nationalhempassociation.org?subject=Founding%20partner%20inquiry'},
    transition:{crossfade:800,push:3600,textOut:200,textIn:290},
    homepage:{
      field:{still:'images/GOH-159.jpg',alt:'People visiting a hemp field, with the crop in the foreground',width:2048,height:633,focus:'58% center'},
      africaCover:'images/africa-cover.png',tradeCover:'images/trade-cover.png',
    },
    // Logo paths are relative to the website root, not the nha/ media base.
    committees:[
      {name:'Standing Committee of Hemp Organizations',acronym:'SCOHO',logo:'assets/committees/scoho.png',
        sourceAsset:'https://nationalhempassociation.org/wp-content/uploads/SCOHO300-286x300.png',
        sourcePage:'https://nationalhempassociation.org/standing-committee-of-hemp-organizations/'},
      {name:'Standing Committee of International Hemp Organizations',acronym:'SCIHO',logo:'assets/committees/sciho.png',
        sourceAsset:'https://nationalhempassociation.org/wp-content/uploads/SCOIHO_logo_final_.png',
        sourcePage:'https://nationalhempassociation.org/standing-committee-of-international-hemp-orgnanizations/'},
      {name:'Standing Committee for Social Equity',acronym:'',logo:'assets/committees/social-equity.jpg',
        sourceAsset:'https://nationalhempassociation.org/wp-content/uploads/HandsNHAeighths.jpg',
        sourcePage:'https://nationalhempassociation.org/standing-committee-for-social-equity/'},
    ],
    chapters:[
      {key:'policy',title:'Policy',shortTitle:'Policy',frame:'184',
        description:'We bring farmers, processors and manufacturers into the decisions Washington makes about American hemp.',
        action:'Explore policy priorities',url:'#policy',still:'images/GOH-184.jpg',video:null,
        zoom:{desktop:1.06,phone:1.04},
        framing:{left:'8.2%',width:'123.6%',crop:'6.5%',origin:'52.6% 46%',focus:'53% 15%',phoneHeight:'148%',phoneTop:'0',phoneFocus:'55% 0%'},
        credit:'GOH-184 · James A. Molnar / Unsplash, per supplied source filename.'},
      {key:'fiber',title:'Fiber',shortTitle:'Fiber',frame:'053',
        description:'A hemp stalk can become fabric, insulation or flooring. Find the processors who make that possible.',
        action:'Find a fiber processor',url:'#directory',still:'media/fiber.jpg',video:'media/fiber.mp4',
        zoom:{desktop:1.02,phone:1.01},
        framing:{left:'23.96%',width:'111.8%',crop:'69%',origin:'47% 46%',focus:'48% 50%',phoneHeight:'100%',phoneTop:'0',phoneFocus:'48% 50%'},
        credit:'GOH-128 · FiberCut 410 Montana. Supplied silent web edit, beginning near 2.85 seconds.'},
      {key:'grain',title:'Grain',shortTitle:'Grain',frame:'163',
        description:'From seed selection to harvest, the buyer’s needs shape what a farmer plants. Find a supplier for your next crop.',
        action:'Find seed suppliers',url:'hemp-supply-trade-map/seed.html',still:'media/grain.jpg',video:'media/grain.mp4',
        zoom:{desktop:1.02,phone:1.01},
        framing:{left:'34%',width:'66.7%',crop:'17%',origin:'65% 46%',focus:'56% 23%',phoneHeight:'100%',phoneTop:'0',phoneFocus:'56% 23%'},
        credit:'Original NHA grain sequence from NHA-Fiber-and-Grain(1).mp4. Preserve combine, cupped hands and seed in their original order.'},
      {key:'trade',title:'Trade & exports',shortTitle:'Trade',frame:'310',
        description:'What does it take to get hemp from the farm to a buyer? Explore processing locations, freight routes and ports.',
        action:'Open the trade map',url:'hemp-supply-trade-map/index.html',still:'media/trade.jpg',video:'media/trade.mp4',
        zoom:{desktop:1.02,phone:1.01},
        framing:{left:'7.64%',width:'109.03%',crop:'10%',origin:'63% 48%',focus:'62% 44%',phoneHeight:'100%',phoneTop:'0',phoneFocus:'62% 44%'},
        credit:'Mazin Omron · Aerial View of Cargo Port with Container Ships · Pexels, July 11, 2025. Illustrative logistics; no hemp shipment or endorsement implied.',
        source:'https://www.pexels.com/video/aerial-view-of-cargo-port-with-container-ships-32967068/',
        creditFile:'media/TRADE-CREDIT.md'},
    ],
  });
})();
