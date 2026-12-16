const suppliers=[
['Cornell University','NY','Fiber Grain','Breeder · licensing','Ursa Alta • Ursa Grande','Contact Cornell’s Center for Technology Licensing about multiplication, territory and research rights. Confirm whether new licenses are available.','https://ctl.cornell.edu/plant-varieties-catalog/','https://cals.cornell.edu/events/2026-cornell-grain-fiber-hemp-field-day'],
['Condor Seed Production','AZ','Fiber','Licensed seed producer','Ursa Alta','Somerton. Cornell identified Condor as a commercial licensee and seller of Ursa Alta in May 2026. Ask for current stock, lot documents and delivery regions.','https://condorseed.com/','https://news.cornell.edu/stories/2026/05/new-low-thc-hemp-fiber-cultivar-flourishes-nys-climate'],
['International Hemp','CO','Fiber Grain','Seed supplier','Henola • Białobrzeskie • Carmenecta','Denver reference from an Illinois trial. Ask about availability, lot certification and dealer coverage.','https://www.international-hemp.com/contact','https://www.international-hemp.com/about-our-varieties'],
['konopiUS','TN NC','Fiber Grain','Seed supplier','Futura 83 • Mona 16 • Nashinoide 15 • Ostara 9','Tennessee and North Carolina are contact regions. Check current inventory.','https://www.konopius.com/contact','https://www.konopius.com/shop'],
['IND HEMP','MT','Grain','Seed program','X-59 • IH Williams','Fort Benton. Ask about seed access, territory and grower program requirements.','https://indhemp.com/growing-better/','https://indhemp.com/products-x-59/'],
['New West Genetics','CO','Fiber Grain','Breeder · seed supplier','NWG • AMPLIFY • ABOUND','Fort Collins. Ask which cultivars are available for your state, use and crop year.','https://newwestgenetics.com/contact/','https://newwestgenetics.com/abound-hemp-seed/'],
['King’s AgriSeeds','PA','Fiber Grain','Seed supplier','Fiber • grain • dual-purpose','Leola. Check availability through the regional dealer network.','https://kingsagriseeds.com/contact-us/','https://hemp.kingsagriseeds.com/'],
['Oregon Hemp Genetics','OR','Floral','Floral seed supplier','Feminized hemp seed','Sherwood. Confirm intended use and local eligibility before ordering.','https://www.oregonhempgenetics.com/contact','https://www.oregonhempgenetics.com/feminized-seed'],
['High Alpine Genetics','CO','Floral','Floral seed supplier','Floral hemp genetics','Colorado. Confirm current seed specifications and permitted destinations.','https://highalpinegenetics.com/pages/contact','https://highalpinegenetics.com/pages/about'],
['Verve Seed Solutions','Canada','Fiber Grain','Seed supplier','Jurassic','Saskatoon, Saskatchewan. Trial use may differ from breeder positioning. Verify U.S. import eligibility.','https://verveseeds.com/the-team/','https://verveseeds.com/product/jurassic/'],
['Hemp Genetics International','Canada','Fiber Grain','Breeding program','HGI • Katani • CFX-1 • CFX-2 • Grandi • CRS-1 • Picolo','Historical trial name. Confirm current distribution with HGI or Verve.','https://hempgenetics.com/','https://verveseeds.com/the-team/'],
['Parkland Industrial Hemp Growers','Canada','Fiber Grain','Grower cooperative','PIHG • Canda • Delores • Joey','Manitoba. Historical trial source. Ask about current seed distribution.','https://www.pihg.net/producers','https://www.pihg.net/about-us']
]
const sourceIndex={'Cornell University':0,'International Hemp':2,'KonopiUS Seeds':3,'IND Hemp':4,'King’s Agriseeds':6,'Verve Seeds':9,HGI:10,PIHG:11}
function supplierLinks(s,v){
const ix=sourceIndex[s],go=i=>'<a href="'+suppliers[i][6]+'" target="_blank" rel="noopener">'+(i===0?'Cornell licensing office':i===1?'Ask Condor about Ursa Alta seed':'Contact '+suppliers[i][0])+' ↗</a>'
return '<p>'+(ix!==undefined?go(ix)+(v==='Ursa Alta'?'<br>'+go(1):''):'No verified supplier link for this trial entry.')+'</p><p><a href="seed.html?find='+encodeURIComponent(v)+'">Search seed directory →</a></p>'
}
suppliers.push(
['Polish Hemp Program','Poland','Fiber Grain','Breeding and sowing seed','Henola • Białobrzeskie • Tygra • Rajan','Ask about certified lots, regional distributors and export documentation.','https://www.polishhempprogram.com/','https://www.polishhempprogram.com/'],
['HEMP-it','France','Fiber Grain','Seed cooperative','Certified planting seed','Check the latest catalog and permitted sales territories.','https://www.hemp-it.coop/en/contact/','https://www.hemp-it.coop/wp-content/uploads/2023/12/Catalogue-2024-FR.pdf'],
['Hempoint','Czechia','Fiber Grain','Seed supplier','Certified seed','Request cultivar details, end uses and lot documentation.','https://hempoint.cz/en/contact/','https://hempoint.cz/en/certified-seeds/'],
['Midlands Seed Tasmania','Australia','Fiber Grain','Seed supplier','Sowing seed','Invermay, Tasmania. Ask for lot origin and whether U.S. delivery is supported.','https://www.midlandsnz.com/en-au/seeds/contact','https://australianhempcouncil.org.au/hemp-seed-supplies/'])

suppliers.push(...[
 [
  "Kanda Hemp",
  "DE",
  "Fiber Grain",
  "Industrial seed supplier",
  "K-HanNE • K-Jinma • K-Shama • K-Yuma",
  "Wilmington business address. Ask which dual-purpose lines fit your latitude and whether the lot is intended for grain or textile fiber.",
  "https://kandahemp.com/contact/",
  "https://kandahemp.com/our-products/"
 ],
 [
  "Phylos Bioscience",
  "OR",
  "Floral",
  "Breeder · seed supplier",
  "AutoCBD • AutoCBD Alpha Explorer • Alpha Nebula • PhotoCBD",
  "Portland mailing address. Use the high-CBD hemp collection and confirm the cultivar and sale terms for your state.",
  "https://seeds.phylos.bio/pages/contact",
  "https://seeds.phylos.bio/collections/hemp"
 ],
 [
  "Horizon Hemp Seeds",
  "SD",
  "Fiber Grain",
  "Seed supplier",
  "Anka • Altair • Vega",
  "Willow Lake. UniSeeds lists Horizon as a U.S. contact. Confirm which lines are available for your crop year.",
  "https://www.horizonspecialtyseeds.com/order-seed",
  "https://www.horizonspecialtyseeds.com/our-products"
 ],
 [
  "Farmtiva",
  "CA",
  "Fiber Grain Floral",
  "Seed supplier",
  "Jin Ma (Jinma) • CBD • CBG",
  "California supplier. Confirm whether grain offerings are planting lots or food seed. The seed page includes both uses.",
  "https://www.farmtiva.com/contact-us",
  "https://www.farmtiva.com/hemp-seeds"
 ],
 [
  "Zabel Seeds",
  "MN",
  "Grain",
  "Seed producer",
  "Legacy Hemp X-59",
  "Plainview. Ask the farm about current production lots and where to order.",
  "https://zabelseeds.com/",
  "https://zabelseeds.com/products/industrial-hemp/"
 ],
 [
  "Legacy Hemp",
  "WI",
  "Grain",
  "Seed supplier",
  "Industrial grain • X-59",
  "Prescott contact from an Illinois trial resource. Check current varieties and the non-propagation agreement before ordering.",
  "https://legacyhemp.com/order-certified-seed",
  "https://legacyhemp.com/"
 ],
 [
  "Trilogene Seeds",
  "CO",
  "Fiber Grain Floral",
  "Breeder · seed supplier",
  "Han Ne • Jin Ma • Yuma • Bubble Berry",
  "Industrial and floral lines have separate product pages. Some industrial entries showed sold out. Confirm the current lot and end use.",
  "https://trilogeneseeds.com/collections/industrial-hemp",
  "https://trilogeneseeds.com/products/bubble-berry"
 ],
 [
  "Renaissance Fiber",
  "NC SC",
  "Fiber",
  "Seed program",
  "Regional fiber genetics",
  "The Carolinas are the stated service region. Ask about grower program access and regional seed sources.",
  "https://www.renaissance-fiber.com/seed-genetics",
  "https://www.renaissance-fiber.com/seed-genetics"
 ],
 [
  "GTR Seeds",
  "OR",
  "Floral",
  "Breeder · seed supplier",
  "Oregon CBD • CBD • CBG • CBDV",
  "Oregon breeder formerly known as Oregon CBD. Confirm which hemp lines are currently offered.",
  "https://gtrseeds.com/collections/certified-organic",
  "https://gtrseeds.com/pages/about-us"
 ],
 [
  "Industrial Seed Innovations",
  "OR",
  "Floral",
  "Floral seed supplier",
  "Feminized CBD hemp",
  "Oregon seed catalog. Ask about lot documentation and commercial quantities.",
  "https://www.industrialseed.com/buy-industrial-hemp-seed",
  "https://www.industrialseed.com/"
 ],
 [
  "Colorado Hemp Genetics",
  "CO",
  "Floral",
  "Seed producer",
  "Feminized hemp seed",
  "Southern Colorado. Check current production and whether the company supplies growers directly.",
  "https://cohempgenetics.com/",
  "https://cohempgenetics.com/introduction/"
 ],
 [
  "JD Farms Hemp",
  "Other",
  "Floral",
  "Floral seed supplier",
  "Cherry Wine • feminized CBD seed",
  "State unconfirmed. Ask for current lot information, business location and destinations served.",
  "https://jdfarmshemp.com/",
  "https://jdfarmshemp.com/varieties"
 ],
 [
  "UniSeeds",
  "Canada",
  "Fiber Grain",
  "Seed supplier",
  "Anka • Altair • Vega • Silesia",
  "Canadian cultivar program. Its U.S. grower page directs buyers to Horizon Hemp Seeds in South Dakota.",
  "https://www.uniseeds.ca/",
  "https://www.uniseeds.ca/en/us-growers/"
 ],
 [
  "HMP Biogenic",
  "Canada",
  "Floral",
  "Seed supplier",
  "Chola • Gigi",
  "Canadian feminized hemp seed. Confirm eligibility, current season and available lots before requesting shipment.",
  "https://hmpbiogenic.com/products",
  "https://hmpbiogenic.com/"
 ],
 [
  "BAFA Neu",
  "Germany",
  "Fiber Grain",
  "Seed supplier",
  "USO 31 • multi-use varieties",
  "Check the sowing catalog for crop use and availability. Ask for the local distributor for your destination.",
  "https://www.bafa-neu.de/Produkte-Saatgut02d2.html?LNG=EN",
  "https://www.bafa-neu.de/Produkte-Saatgut02d2.html?LNG=EN"
 ],
 [
  "Trans Farm",
  "Finland",
  "Grain",
  "Seed supplier",
  "FINOLA • FINOLA2",
  "Finnish oilseed hemp. Use the planting seed store for current pack sizes and sales territories.",
  "https://www.transfarm.fi/finolawebstore/",
  "https://www.transfarm.fi/trans-farm-who-we-are/"
 ],
 [
  "Elsoms Seeds",
  "United Kingdom",
  "Fiber Grain",
  "Seed distributor",
  "USO 31",
  "UK distribution. Ask about seed availability for dual-purpose production.",
  "https://elsoms.com/en/uk/agricultural-seeds/hemp",
  "https://elsoms.com/en/uk/agricultural-seeds/hemp/uso31"
 ],
 [
  "CanaPuglia",
  "Italy",
  "Fiber",
  "Seed supplier",
  "Carmagnola Selezionata • Selected Carmagnola",
  "Certified seed collection. Ask about bulk lots and commercial distribution.",
  "https://canapuglia.it/en/collections/semi-certificati",
  "https://canapuglia.it/en/collections/varieta-fibra-e-canapulo/products/carmagnola"
 ],
 [
  "AustraFibre",
  "Australia",
  "Fiber Grain",
  "Breeder · seed supplier",
  "Australian fiber and grain genetics",
  "Ask about local varieties and regional production partners.",
  "https://austrafibre.com/",
  "https://austrafibre.com/"
 ],
 [
  "Midlands Seed New Zealand",
  "New Zealand",
  "Grain",
  "Seed supplier",
  "Bulk planting seed • oilseed",
  "Commercial sowing seed. Confirm variety and export terms with the New Zealand business.",
  "https://www.midlandsnz.com/seeds/seed-products/hemp-seed-for-sowing",
  "https://www.midlandsnz.com/seeds/seed-products/hemp-seed-for-sowing"
 ]
])
