const NHA = "https://nationalhempassociation.org/",
  MAP = "hemp-supply-trade-map/",
  signup =
    "https://visitor.r20.constantcontact.com/d.jsp?f=11fb4f59-ead4-438a-b7ff-c55b7be4d3c6&llr=vve56arab&m=1117796635317&p=oi&sit=ppdva98ib";
const channels = {
  LinkedIn: "https://www.linkedin.com/company/nationalhempassociation/",
  Instagram: "https://www.instagram.com/nationalhempassociation/",
  Facebook: "https://www.facebook.com/1436380146598591",
  X: "https://x.com/NatHempAssoc",
  YouTube: "https://www.youtube.com/channel/UCffy7O2N3OkNHEIIJCoIFZA",
};
const chapters = [
  [
    "Policy",
    "National Hemp Association",
    "A Stronger America",
    "Grows Hemp.",
    "A bipartisan voice for America’s hemp industry, from the farm to Washington.",
    "Explore policy",
    "#policy",
    "policy",
  ],
  [
    "Fiber",
    "American hemp   /   Fiber",
    "From stalk",
    "to fabric.",
    "Follow the crop from the field to the mills that turn hemp fiber into textiles, insulation and building materials.",
    "Find a processor",
    "#directory",
    "fiber",
  ],
  [
    "Grain",
    "American hemp   /   Grain",
    "A market for",
    "the harvest.",
    "Meet the seed companies, growers and processors behind hemp hearts, protein and seed oil.",
    "Find seed suppliers",
    MAP + "seed.html",
    "grain",
  ],
  [
    "Trade & exports",
    "International trade   /   Exports",
    "Hemp Supply",
    "& Trade Map",
    "Explore U.S. processors, compare freight routes and reach suppliers directly.",
    "Open the map",
    MAP + "index.html",
    "trade",
  ],
];
const board = [
  [
    "Geoff Whaling",
    "Chair",
    "Geoff chairs the National Hemp Association and founded the Pennsylvania Hemp Industry Council. His work brings farmers, manufacturers and lawmakers together to expand U.S. hemp production.",
    218,
    -61,
    -21,
  ],
  [
    "Faye Coleman",
    "Secretary",
    "Faye brings experience in supply chains, operations and workforce development to the board. Her work includes programs for employee engagement and inclusion.",
    130,
    -15,
    0,
  ],
  [
    "Morgan Tweet",
    "Director",
    "Morgan co-founded IND HEMP with her father, Ken Elliott, in Fort Benton, Montana. As CEO she works across food, feed and fiber markets. She studied chemical engineering at the University of Missouri and began her career at Archer Daniels Midland.",
    151,
    -17,
    -8,
  ],
  [
    "Cameron McIntosh",
    "Director",
    "Cameron and Melissa McIntosh own Americhanvre Cast Hemp in Pennsylvania. They supply materials and equipment for hemp construction and specialize in spray-applied hempcrete.",
    234,
    -19,
    0,
  ],
  [
    "Courtney Moran, LL.M.",
    "Director",
    "Courtney is the founding principal of EARTH Law and chief legislative strategist at Agricultural Hemp Solutions. She works on agricultural policy and federal hemp legislation.",
    155,
    -48,
    -41,
  ],
  [
    "Pablo Falla",
    "Director",
    "Born in Colombia, Pablo studied marketing at the University of Texas. His work spans real estate and agricultural enterprise, including founding Best Brothers Coffee in Costa Rica.",
    135,
    -17,
    -2,
  ],
];
const books = [
  [
    "Industrial Hemp in African Markets",
    "Ghana, Malawi and Rwanda • November 2026",
    "What information does a food manufacturer in Rwanda need from a U.S. supplier? Read findings from the USDA Emerging Markets Program.",
    "africa",
    "africa.png",
  ],
  [
    "American Hemp Trade",
    "2024–2026 • Review edition",
    "Explore imports, exports and the people who process the crop. The 2026 numbers cover a partial year.",
    "trade",
    "trade.jpg",
  ],
  [
    "National Hemp Industry Survey",
    "2026 Benchmark Report • September 2026",
    "Voluntary responses from July and August describe the priorities of participating businesses.",
    "benchmark",
    "survey.png",
  ],
];
const links = {
  Association: [
    ["About NHA", "#about"],
    ["Board of Directors", "#board"],
    ["Advisory committees", "#committees"],
    ["Members & partners", "#members"],
    ["Join NHA", "#join"],
    ["Contact us", "#contact"],
  ],
  "Industry tools": [
    ["Events", "#events"],
    ["Supply & Trade Map", MAP + "index.html"],
    ["Grant Matrix", "#grants"],
    ["Business directory", "#directory"],
    ["Banking & capital", "#finance"],
    ["Seed & genetics", MAP + "seed.html"],
  ],
  Explore: [
    ["Goodness of Hemp content bank", "https://tangent-west.github.io/GOH_surfside/GOH_Content_Bank/GOH_Content_Bank.html"],
    ["Policy", "#policy"],
    ["International trade", "#trade"],
    ["Research & surveys", "#research"],
    ["Reports", "#reports"],
    ["Blog", NHA + "nha-blogs/"],
    ["Resources", "#resources"],
  ],
  Review: [
    ["Board walkthrough", "#review"],
    ["Revenue model", "#model"],
    ["Edit a local draft", "#edit"],
    ["Site map", "#sitemap"],
    ["Disclaimers", "#disclaimer"],
    ["Privacy policy", NHA + "wpautoterms/privacy-policy/"],
    ["Terms & conditions", NHA + "wpautoterms/terms-and-conditions/"],
  ],
};
const orgs = [
  [
    "Standing Committee of Hemp Organizations",
    "SCOHO connects state and regional associations.",
    "standing-committee-of-hemp-organizations/",
  ],
  [
    "Standing Committee of International Hemp Organizations",
    "SCIHO connects organizations working across borders.",
    "standing-committee-of-international-hemp-orgnanizations/",
  ],
  [
    "Standing Committee for Social Equity",
    "Meet the people working to expand participation and access to business resources.",
    "standing-committee-for-social-equity/",
  ],
];
const resourceLinks = [
  ["Events", "Browse 2027 field days, conferences and trade shows.", "#events"],
  [
    "Hemp Supply & Trade Map",
    "Compare routes and facilities, including the IND HEMP demonstration.",
    MAP + "index.html",
  ],
  [
    "Grant Matrix",
    "Explore grants, loans and capital for your next project.",
    "#grants",
  ],
  ["Business directory", "Find a processor by state or product.", "#directory"],
  [
    "Banking & capital",
    "Explore business financing and member providers.",
    "#finance",
  ],
  [
    "Seed & genetics",
    "Review seed suppliers, varieties and research contacts.",
    MAP + "seed.html",
  ],
];
