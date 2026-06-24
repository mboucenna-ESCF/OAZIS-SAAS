/* OAZIS – Mock Data Layer */
window.OAZIS = window.OAZIS || {};

OAZIS.data = {
  regions: ['Sétif','Tiaret','Blida','Annaba','Constantine','Biskra','Tizi Ouzou','Batna','M\'Sila'],
  crops: ['Durum wheat','Bread wheat','Barley','Lentils'],

  farmers: [
    {id:'F-1042', name:'Ahmed Ben Ali', region:'Sétif',  size:42, crop:'Durum wheat', score:812, tier:'A', ceiling:1500000, premium:18000, status:'Active'},
    {id:'F-1187', name:'Mustapha K.',   region:'Tiaret', size:28, crop:'Bread wheat',  score:704, tier:'B', ceiling:900000,  premium:11000, status:'Active'},
    {id:'F-1255', name:'Omar L.',       region:'Annaba', size:60, crop:'Barley',       score:612, tier:'C', ceiling:450000,  premium:7400,  status:'Watch'},
  ],

  mudaraba: [
    {id:'P-001', title:'Durum Wheat — Sétif',        region:'Sétif',        size:50, funded:85, roi:'14–16%', risk:'A+', score:812, target:'12.5M DZD'},
    {id:'P-002', title:'Deglet Nour Dates — Biskra', region:'Biskra',       size:30, funded:60, roi:'12–14%', risk:'A',  score:778, target:'8.0M DZD'},
    {id:'P-003', title:'Organic Olives — Tizi Ouzou',region:'Tizi Ouzou',   size:20, funded:50, roi:'10–12%', risk:'B+', score:702, target:'5.4M DZD'},
  ],

  wrfTokens: [
    {id:'WRF-4F2A', hash:'0xa7c2…b81d', status:'ACTIVE',   value:18000000, grain:'Durum wheat', qty:4000},
    {id:'WRF-7A11', hash:'0x12b8…ef03', status:'ACTIVE',   value:13500000, grain:'Bread wheat', qty:3000},
    {id:'WRF-9C03', hash:'0xc041…3a17', status:'REDEEMED', value: 9000000, grain:'Barley',      qty:2000},
    {id:'WRF-2E59', hash:'0x88de…7110', status:'ACTIVE',   value:22500000, grain:'Durum wheat', qty:5000},
  ],

  properties: [
    {id:'L-OE-01', name:'Golden Olive Estate',    region:'Sétif',       size:42,  irr:12.4, due:94,  funded:75, min:2500,   img:'olive'},
    {id:'L-NX-02', name:'High-Tech Nexus Field',  region:'Tiaret',      size:18,  irr:14.2, due:112, funded:22, min:5000,   img:'tech'},
    {id:'L-CH-03', name:'Constantine Heritage',   region:'Constantine', size:120, irr:11.9, due:88,  funded:94, min:1200,   img:'heritage'},
  ],

  equipment: [
    {id:'EQ-01', name:'Solar-Irrigation V2', price:850000,  months:24, fee:0.005, ico:'water_drop'},
    {id:'EQ-02', name:'Sky-Guard IoT',       price:120000,  months:12, fee:0.005, ico:'satellite_alt'},
    {id:'EQ-03', name:'Oryza Dryer G4',      price:2400000, months:36, fee:0.005, ico:'thermostat'},
  ],

  workshops: [
    {title:'Satellite NDVI for Farmers',     instructor:'Dr. Yacine Naili',   date:'14 July · 10:00', dur:'90 min', tags:['M1','Score']},
    {title:'Islamic Finance Principles',     instructor:'Sheikh A. Mansouri', date:'18 July · 14:00', dur:'120 min',tags:['Sharia','Murabaha']},
    {title:'Climate Risk Management',        instructor:'Dr. Salima R.',      date:'22 July · 09:30', dur:'75 min', tags:['M4','Takaful']},
  ],

  courses: [
    {title:'Foundations of OAZIS-Score',  level:'Beginner',     progress:60},
    {title:'Murabaha vs. Salam',          level:'Intermediate', progress:30},
    {title:'Parametric Insurance Design', level:'Advanced',     progress:15},
  ],

  articles: [
    {title:'Why land-title collateral fails Algerian farmers', read:'8 min', summary:'A deep look at the rural credit gap and how satellite scoring closes it.'},
    {title:'AAOIFI standards for embedded Takaful',            read:'6 min', summary:'How OAZIS bundles drought cover at origination — Sharia checklist included.'},
    {title:'OAIC floor price mechanics, 2026',                  read:'5 min', summary:'Understanding the DZD 4,500 / Qx anchor and its impact on Salam pricing.'},
  ],

  videos: [
    {title:'Demo · M1 OAZIS-Score',          dur:'6:12'},
    {title:'Demo · Drought trigger simulation', dur:'4:45'},
    {title:'Webinar · OAZIS-LAND for diaspora', dur:'42:08'},
  ],

  news: [
    {date:'24 Jun 2026', headline:'New Parametric Takaful product launches in Sétif', source:'OAZIS Press', summary:'Bundled drought cover now standard on all Murabaha contracts in Sétif wilaya.'},
    {date:'21 Jun 2026', headline:'OAIC raises wheat floor to 4,800 DZD/Qx',          source:'APS Algérie', summary:'Update will be reflected in Salam pricing engine within 24h.'},
    {date:'18 Jun 2026', headline:'FilahaTech & OAZIS sign data partnership',         source:'Echorouk',    summary:'Extended NDVI archive and yield benchmarks now feed M1 scoring directly.'},
    {date:'12 Jun 2026', headline:'Law 25-10: clarifications on permissioned DLT',    source:'Journal Off.',summary:'Ministry confirms WRF tokens fall within permitted scope.'},
  ],

  forum: [
    {topic:'Best rotation for Sétif after a drought year?',    author:'Ahmed B.',   replies:24, last:'2h ago',  tags:['Agronomy','Sétif']},
    {topic:'How is the Mudaraba 40/45/15 split justified?',    author:'Khalil M.',  replies:18, last:'5h ago',  tags:['Sharia','Mudaraba']},
    {topic:'IoT Ijara — failure rate after 24 months?',        author:'Mustapha K.',replies:11, last:'1d ago',  tags:['M6','Ijara']},
    {topic:'WRF token redemption — practical walkthrough',     author:'Omar L.',    replies:32, last:'1d ago',  tags:['M2','WRF']},
  ],

  activity: [
    {time:'10:42', inst:'Murabaha',  cp:'F-1042 · Sétif',       amount:'+820,000 DZD',  status:'Settled',  hash:'0xa7c2…b81d'},
    {time:'10:28', inst:'Takaful',   cp:'Pool · Tiaret',         amount:'−450,000 DZD',  status:'Payout',   hash:'0x77ab…12fe'},
    {time:'09:55', inst:'WRF',       cp:'F-1187 · Tiaret',       amount:'Token issued',  status:'Active',   hash:'0x12b8…ef03'},
    {time:'09:31', inst:'Mudaraba',  cp:'INV-220 → P-001',       amount:'+125,000 DZD',  status:'Funded',   hash:'0x88de…7110'},
    {time:'08:47', inst:'Salam',     cp:'F-1255 · Annaba',       amount:'+1,620,000 DZD',status:'Disbursed',hash:'0xc041…3a17'},
    {time:'08:12', inst:'Ijara',     cp:'F-1042 · Solar Irr.',   amount:'−40,313 DZD/mo',status:'Active',   hash:'0xbe55…20ad'},
  ],

  invoices: [
    {id:'INV-2201', group:'Coopérative Sétif Est',  commodity:'NPK 15-15-15', value:'3,400,000', status:'Pending'},
    {id:'INV-2202', group:'Tiaret Cereals Union',   commodity:'Urea 46%',     value:'1,750,000', status:'Approved'},
    {id:'INV-2203', group:'Blida Agro SARL',        commodity:'Hybrid seeds', value:'2,180,000', status:'In review'},
  ],

  iot: [
    {id:'IOT-001', name:'Solar Pump · Sétif',  status:'online',  uptime:'742h', payload:'42 m³ water/day'},
    {id:'IOT-002', name:'Sky-Guard · Tiaret',  status:'online',  uptime:'1,204h', payload:'NDVI 0.61'},
    {id:'IOT-003', name:'Dryer · Annaba',      status:'standby', uptime:'310h', payload:'14% moisture'},
  ],

  costs:{seed:17000, fert:18810, labour:8680, oaic:4500},

  takafulHistory:[
    {year:2023, event:'None',             payout:'—'},
    {year:2022, event:'Spring drought',   payout:'380,000 DZD · paid'},
    {year:2021, event:'None',             payout:'—'},
  ],

  wilayaPerformance:[
    {wilaya:'Batna',  loss:'4.2%', payoutRatio:'92%', accuracy:'94%'},
    {wilaya:'Sétif',  loss:'2.8%', payoutRatio:'88%', accuracy:'96%'},
    {wilaya:'M\'Sila',loss:'5.7%', payoutRatio:'95%', accuracy:'91%'},
  ],
};

OAZIS.state = JSON.parse(localStorage.getItem('oazisState')||'null') || {
  role:'farmer',
  score:782,
  tier:'A',
  region:'Sétif',
  size:40,
  crop:'Durum wheat',
  irrigated:true,
  rotation:true,
  yield:42,
  ndviTrigger:0.65,
  ndviExit:0.45,
  wrfTokens:[...OAZIS.data.wrfTokens],
  portfolio:{invested:1200000, projects:14, irr:12.8},
  calibration:{ndvi:55,stability:25,spi:15,soil:5},
};

OAZIS.persist = function(){ localStorage.setItem('oazisState', JSON.stringify(OAZIS.state)); };
