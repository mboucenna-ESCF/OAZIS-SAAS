/* ==========================================================================
   OAZIS — Algerian AgriFinance Platform (single-file app logic)
   Green/Gold/Teal rebrand · 6 pages · 9 modules · role dashboards · hubs
   ========================================================================== */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const fmt=n=>Number(n).toLocaleString('en-US');
const dzd=n=>fmt(Math.round(n))+' DZD';
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const sha=()=>'0x'+Array.from({length:6},()=>'0123456789abcdef'[rand(0,15)]).join('')+'…'+Array.from({length:2},()=>'0123456789abcdef'[rand(0,15)]).join('');
const tierOf=s=>s>=800?'A':s>=650?'B':s>=500?'C':s>=350?'D':'E';
const ceil=t=>({A:1500000,B:900000,C:450000,D:150000,E:0}[t]);
const margin=t=>({A:.12,B:.15,C:.18,D:.18,E:0}[t]);

/* ---------- Brand chart palette ---------- */
const CL={green:'#6BBF59',green2:'#2E7D32',gold:'#C9A03D',gold2:'#E0BC63',teal:'#94d3c1',sky:'#4A9E8E',err:'#E8843A',grid:'rgba(148,211,193,0.07)'};

/* ---------- DATA ---------- */
const D={
 regions:['Sétif','Tiaret','Blida','Annaba','Constantine','Biskra','Tizi Ouzou','Batna','M\'Sila'],
 crops:['Durum wheat','Bread wheat','Barley','Lentils'],
 costs:{seed:17000,fert:18810,labour:8680,oaic:4500},
 farmers:[
  {id:'F-1042',name:'Ahmed Ben Ali',region:'Sétif',size:42,crop:'Durum wheat',score:812,tier:'A',ceiling:1500000,premium:18000,status:'Active'},
  {id:'F-1187',name:'Mustapha K.',region:'Tiaret',size:28,crop:'Bread wheat',score:704,tier:'B',ceiling:900000,premium:11000,status:'Active'},
  {id:'F-1255',name:'Omar L.',region:'Annaba',size:60,crop:'Barley',score:612,tier:'C',ceiling:450000,premium:7400,status:'Watch'},
 ],
 mudaraba:[
  {id:'P-001',title:'Durum Wheat — Sétif',region:'Sétif',size:50,funded:85,roi:'14–16%',risk:'A+',score:94,term:'8 Months',target:'12.5M DZD'},
  {id:'P-002',title:'Deglet Nour Dates — Biskra',region:'Biskra',size:30,funded:60,roi:'12–14%',risk:'A',score:88,term:'12 Months',target:'8.0M DZD'},
  {id:'P-003',title:'Organic Olives — Tizi Ouzou',region:'Tizi Ouzou',size:20,funded:50,roi:'10–12%',risk:'B+',score:72,term:'6 Months',target:'5.4M DZD'},
 ],
 wrf:[
  {id:'WRF-SETIF-2026-A',hash:'0x88f2…a1',status:'ACTIVE',value:18000000,grain:'Durum wheat',qty:4000},
  {id:'WRF-TIARET-2026-B',hash:'0x12b8…ef',status:'ACTIVE',value:13500000,grain:'Bread wheat',qty:3000},
  {id:'WRF-ANNABA-2025-C',hash:'0xc041…3a',status:'REDEEMED',value:9000000,grain:'Barley',qty:2000},
  {id:'WRF-SETIF-2026-D',hash:'0x77ab…12',status:'ACTIVE',value:22500000,grain:'Durum wheat',qty:5000},
 ],
 properties:[
  {id:'L-OE',name:'Golden Olive Estate',region:'Sétif',size:42,irr:12.4,due:94,funded:75,min:2500},
  {id:'L-NX',name:'High-Tech Nexus Field',region:'Tiaret',size:18,irr:14.2,due:112,funded:22,min:5000},
  {id:'L-CH',name:'Constantine Heritage',region:'Constantine',size:120,irr:11.9,due:88,funded:94,min:1200},
 ],
 equipment:[
  {id:'EQ-1',name:'Solar-Irrigation V2',price:850000,months:24,ic:'water_drop'},
  {id:'EQ-2',name:'Sky-Guard IoT',price:120000,months:12,ic:'satellite_alt'},
  {id:'EQ-3',name:'Oryza Dryer G4',price:2400000,months:36,ic:'thermostat'},
 ],
 iot:[
  {id:'IOT-001',name:'Solar Pump Alpha',status:'online',uptime:'3.2h today',payload:'4,850 L · quota 6k'},
  {id:'IOT-002',name:'Weather Station B',status:'standby',uptime:'1,204h',payload:'NDVI 0.61'},
  {id:'IOT-003',name:'Oryza Dryer G4',status:'online',uptime:'310h',payload:'13.8% moisture'},
 ],
 invoices:[
  {id:'#INV-2024-892',grp:'Setif Plateau Cooperative',com:'Durum Wheat',val:'4,200,000',status:'Verified',adv:'90%'},
  {id:'#INV-2024-895',grp:'Tiaret Highland Union',com:'Barley (Premium)',val:'1,850,000',status:'Verified',adv:'80%'},
  {id:'#INV-2024-712',grp:'Batna Local Cluster',com:'Feed Grain',val:'2,400,000',status:'Disbursed',adv:'—'},
 ],
 takafulHist:[
  {y:'2023 Summer',ndvi:0.68,ev:'Optimal',st:'None',amt:'0.00'},
  {y:'2022 Summer',ndvi:0.31,ev:'Severe Drought',st:'Paid',amt:'380,000 DZD'},
  {y:'2021 Summer',ndvi:0.42,ev:'Moderate Stress',st:'None',amt:'0.00'},
 ],
 wilaya:[{w:'Batna',loss:'4.2%',pr:'92%',acc:'94%'},{w:'Sétif',loss:'2.8%',pr:'88%',acc:'96%'},{w:'M\'Sila',loss:'5.7%',pr:'95%',acc:'91%'}],
 activity:[
  {t:'10:42',i:'Murabaha',cp:'F-1042 · Sétif',a:'+820,000 DZD',s:'Settled',h:'0x88f2…a1'},
  {t:'10:28',i:'Takaful',cp:'Pool · Tiaret',a:'−450,000 DZD',s:'Payout',h:'0x77ab…12'},
  {t:'09:55',i:'WRF',cp:'F-1187 · Tiaret',a:'Token issued',s:'Active',h:'0x12b8…ef'},
  {t:'09:31',i:'Mudaraba',cp:'INV-220 → P-001',a:'+125,000 DZD',s:'Funded',h:'0xbe55…20'},
  {t:'08:47',i:'Salam',cp:'F-1255 · Annaba',a:'+1,620,000 DZD',s:'Disbursed',h:'0xc041…3a'},
 ],
 warehouses:[
  {n:'Sétif Central Silo',cap:'40,000 Qx',fill:78,st:'online'},
  {n:'Tiaret Regional',cap:'25,000 Qx',fill:54,st:'online'},
  {n:'Annaba Port Hub',cap:'60,000 Qx',fill:91,st:'warn'},
 ],
 workshops:[
  {t:'Satellite NDVI for Farmers',by:'Dr. Yacine Naili',d:'14 July · 10:00',dur:'90 min',tag:'Score'},
  {t:'Islamic Finance Principles',by:'Sheikh A. Mansouri',d:'18 July · 14:00',dur:'120 min',tag:'Sharia'},
  {t:'Climate Risk Management',by:'Dr. Salima R.',d:'22 July · 09:30',dur:'75 min',tag:'Takaful'},
 ],
 courses:[{t:'Foundations of OAZIS-Score',lv:'Beginner',p:60},{t:'Murabaha vs. Salam',lv:'Intermediate',p:30},{t:'Parametric Insurance Design',lv:'Advanced',p:15}],
 articles:[
  {t:'Why land-title collateral fails Algerian farmers',r:'8 min',s:'The rural credit gap and how satellite scoring closes it.'},
  {t:'AAOIFI standards for embedded Takaful',r:'6 min',s:'How OAZIS bundles drought cover at origination.'},
  {t:'OAIC floor price mechanics, 2026',r:'5 min',s:'The DZD 4,500/Qx anchor and its impact on Salam pricing.'},
 ],
 videos:[{t:'Demo · M1 OAZIS-Score',d:'6:12'},{t:'Demo · Drought trigger simulation',d:'4:45'},{t:'Webinar · OAZIS-LAND for diaspora',d:'42:08'}],
 news:[
  {d:'24 Jun 2026',h:'New Parametric Takaful product launches in Sétif',src:'OAZIS Press',s:'Bundled drought cover now standard on all Murabaha contracts in Sétif wilaya.'},
  {d:'21 Jun 2026',h:'OAIC raises wheat floor to 4,800 DZD/Qx',src:'APS Algérie',s:'Update reflected in the Salam pricing engine within 24h.'},
  {d:'18 Jun 2026',h:'FilahaTech & OAZIS sign data partnership',src:'Echorouk',s:'Extended NDVI archive and yield benchmarks now feed M1 scoring.'},
  {d:'12 Jun 2026',h:'Law 25-10: clarifications on permissioned DLT',src:'Journal Officiel',s:'Ministry confirms WRF tokens fall within permitted scope.'},
 ],
 forum:[
  {t:'Best rotation for Sétif after a drought year?',a:'Ahmed B.',r:24,l:'2h ago',tag:'Agronomy'},
  {t:'How is the Mudaraba 40/45/15 split justified?',a:'Khalil M.',r:18,l:'5h ago',tag:'Sharia'},
  {t:'IoT Ijara — failure rate after 24 months?',a:'Mustapha K.',r:11,l:'1d ago',tag:'Ijara'},
  {t:'WRF token redemption — practical walkthrough',a:'Omar L.',r:32,l:'1d ago',tag:'WRF'},
 ],
};

/* ---------- STATE ---------- */
let S=JSON.parse(localStorage.getItem('oazisState')||'null')||{
 role:'farmer',score:782,region:'Sétif',size:40,crop:'Durum wheat',irrigation:true,rotation:true,yield:42,
 ndviT:0.65,ndviE:0.45,wrf:[...D.wrf],portfolio:{invested:1200000,projects:14,irr:12.8},
 calib:{ndvi:55,stability:25,spi:15,soil:5}
};
const persist=()=>localStorage.setItem('oazisState',JSON.stringify(S));

/* ---------- Toast / Modal ---------- */
window.toast=(title,body,kind='ok')=>{
 const w=$('#toastWrap'),t=document.createElement('div');t.className='toast '+(kind==='ok'?'':kind);
 const ic=kind==='warn'?'warning':kind==='error'?'error':'check_circle';
 t.innerHTML=`<span class="material-symbols-outlined">${ic}</span><div><div class="tt">${title}</div><div class="tb">${body||''}</div></div>`;
 w.appendChild(t);setTimeout(()=>{t.style.transition='.3s';t.style.opacity=0;t.style.transform='translateY(20px)';setTimeout(()=>t.remove(),300)},3200);
};
window.openModal=(html,lg)=>{const b=$('#modalBack'),x=$('#modalBox');x.className='modal'+(lg?' lg':'');x.innerHTML=html;b.classList.add('active');};
window.closeModal=()=>$('#modalBack').classList.remove('active');
$('#modalBack').addEventListener('click',e=>{if(e.target.id==='modalBack')closeModal();});

window.downloadPDF=name=>{
 const blob=new Blob([`OAZIS · ${name}\n\nMock Sharia-compliant contract artifact.\nIssued ${new Date().toISOString()}\nDLT hash ${sha()}\n\nLaw 25-10 · AAOIFI · OAIC reference.`],{type:'text/plain'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 toast('Contract ready','Downloaded '+name);
};

/* ---------- Charts ---------- */
const CH={};const killCh=id=>{if(CH[id]){CH[id].destroy();delete CH[id];}};
function baseOpts(extra={}){return Object.assign({responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:'#19271F',borderColor:CL.gold,borderWidth:1}}},extra);}
if(window.Chart){Chart.defaults.color='#9CAF9A';Chart.defaults.font.family="'IBM Plex Sans',sans-serif";Chart.defaults.font.size=11;}

function ndviChart(id,opt={}){
 const ctx=$('#'+id);if(!ctx||!window.Chart)return;killCh(id);
 const data=opt.data||Array.from({length:30},(_,i)=>0.55+Math.sin(i/29*Math.PI*1.8)*0.15+(Math.random()-0.5)*0.04);
 const T=opt.trigger??S.ndviT,E=opt.exit??S.ndviE;
 const g=ctx.getContext('2d').createLinearGradient(0,0,0,260);g.addColorStop(0,'rgba(107,191,89,0.45)');g.addColorStop(1,'rgba(148,211,193,0)');
 CH[id]=new Chart(ctx,{type:'line',data:{labels:data.map((_,i)=>'D'+(i+1)),datasets:[
   {label:'NDVI',data,borderColor:CL.green,backgroundColor:g,tension:.35,fill:true,borderWidth:2,pointRadius:0},
   {label:'Trigger',data:Array(30).fill(T),borderColor:CL.err,borderDash:[6,4],borderWidth:1.5,pointRadius:0},
   {label:'Exit',data:Array(30).fill(E),borderColor:CL.gold,borderDash:[6,4],borderWidth:1.5,pointRadius:0}]},
  options:baseOpts({scales:{y:{min:.3,max:.9,grid:{color:CL.grid}},x:{grid:{display:false},ticks:{maxTicksLimit:6}}},plugins:{legend:{display:true,position:'bottom',labels:{boxWidth:10,boxHeight:10,padding:12}},tooltip:{backgroundColor:'#19271F'}}})});
}
function oaicChart(id){const ctx=$("#"+id);if(!ctx||!window.Chart)return;killCh(id);
 const d=[4500,4520,4480,4550,4600,4720,4800,4900,5100,5400,5750,6000];
 const g=ctx.getContext('2d').createLinearGradient(0,0,0,180);g.addColorStop(0,'rgba(201,160,61,0.35)');g.addColorStop(1,'rgba(201,160,61,0)');
 CH[id]=new Chart(ctx,{type:'line',data:{labels:d.map((_,i)=>'M-'+(11-i)),datasets:[{data,borderColor:CL.gold,backgroundColor:g,tension:.3,fill:true,borderWidth:2,pointRadius:0}]},options:baseOpts({scales:{y:{grid:{color:CL.grid}},x:{grid:{display:false}}}})});}
function monteChart(id){const ctx=$("#"+id);if(!ctx||!window.Chart)return;killCh(id);
 CH[id]=new Chart(ctx,{type:'bar',data:{labels:['2%','4%','6%','8%','10%','12%','14%','16%','18%','20%'],datasets:[{data:[4,9,18,32,58,86,72,46,22,7],backgroundColor:(c)=>{const v=c.dataIndex;return v>=4&&v<=6?CL.gold:CL.green2;},borderRadius:6}]},options:baseOpts({scales:{y:{grid:{color:CL.grid}},x:{grid:{display:false}}}})});}
function donutChart(id,vals=[40,45,15]){const ctx=$("#"+id);if(!ctx||!window.Chart)return;killCh(id);
 CH[id]=new Chart(ctx,{type:'doughnut',data:{labels:['Investor','Farmer','OAZIS'],datasets:[{data:vals,backgroundColor:[CL.teal,CL.green2,CL.gold],borderWidth:0,hoverOffset:8}]},options:baseOpts({cutout:'70%'})});}
function liqChart(id){const ctx=$("#"+id);if(!ctx||!window.Chart)return;killCh(id);
 const d=[3.2,4.1,8.6,14.2,11.4,7.8,4.5,-3.5,-1.2,2.4,5.6,7.9];
 CH[id]=new Chart(ctx,{type:'bar',data:{labels:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],datasets:[{data:d,backgroundColor:d.map(v=>v<0?CL.err:v>10?CL.gold:CL.green2),borderRadius:6}]},options:baseOpts({scales:{y:{grid:{color:CL.grid}},x:{grid:{display:false}}}})});}
function spiChart(id){const ctx=$("#"+id);if(!ctx||!window.Chart)return;killCh(id);
 const d=Array.from({length:24},(_,i)=>Math.sin(i/3)*1.4+(Math.random()-.5)*.3);
 CH[id]=new Chart(ctx,{type:'line',data:{labels:d.map((_,i)=>'W'+(i+1)),datasets:[{data,borderColor:CL.sky,backgroundColor:'rgba(74,158,142,0.15)',tension:.35,fill:true,borderWidth:2,pointRadius:0}]},options:baseOpts({scales:{y:{suggestedMin:-2,suggestedMax:2,grid:{color:CL.grid}},x:{grid:{display:false}}}})});}
function soilChart(id){const ctx=$("#"+id);if(!ctx||!window.Chart)return;killCh(id);
 CH[id]=new Chart(ctx,{type:'bar',data:{labels:['Sétif','Tiaret','Blida','Annaba'],datasets:[
   {label:'Before',data:[1.2,1.0,1.5,1.8],backgroundColor:'rgba(148,211,193,0.25)',borderRadius:6},
   {label:'After',data:[3.8,3.4,4.2,4.6],backgroundColor:CL.gold,borderRadius:6}]},options:baseOpts({scales:{y:{grid:{color:CL.grid}},x:{grid:{display:false}}},plugins:{legend:{display:true,position:'bottom',labels:{boxWidth:10,boxHeight:10}}}})});}
function equityChart(id,init=15){const ctx=$("#"+id);if(!ctx||!window.Chart)return;killCh(id);
 const inv=[init,Math.max(init-12,3),Math.max(init-24,2),Math.max(init-36,1),1],far=inv.map(v=>100-v);
 CH[id]=new Chart(ctx,{type:'bar',data:{labels:['Y1','Y3','Y5','Y7','Y10'],datasets:[
   {label:'Investor',data:inv,backgroundColor:CL.teal,stack:'s',borderRadius:6},
   {label:'Farmer',data:far,backgroundColor:CL.green2,stack:'s',borderRadius:6}]},options:baseOpts({scales:{y:{stacked:true,max:100,grid:{color:CL.grid}},x:{stacked:true,grid:{display:false}}},plugins:{legend:{display:true,position:'bottom',labels:{boxWidth:10,boxHeight:10}}}})});}
function confidenceChart(id){const ctx=$("#"+id);if(!ctx||!window.Chart)return;killCh(id);
 CH[id]=new Chart(ctx,{type:'doughnut',data:{datasets:[{data:[87,13],backgroundColor:[CL.green,'rgba(148,211,193,0.08)'],borderWidth:0}]},options:baseOpts({cutout:'78%',rotation:-90,circumference:360})});}

/* ---------- Gauge (SVG) ---------- */
function gauge(id,val,o={}){const max=o.max||1000,sfx=o.suffix||'',lab=o.label||'OAZIS-Score';
 return `<div class="gauge" id="${id}"><svg width="210" height="210" viewBox="0 0 210 210">
  <circle cx="105" cy="105" r="90" stroke="rgba(148,211,193,0.08)" stroke-width="14" fill="none"/>
  <defs><linearGradient id="gg_${id}" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#2E7D32"/><stop offset="55%" stop-color="#6BBF59"/><stop offset="100%" stop-color="#C9A03D"/></linearGradient></defs>
  <circle cx="105" cy="105" r="90" stroke="url(#gg_${id})" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="565" stroke-dashoffset="565" class="arc"/></svg>
  <div class="gt"><div class="gv">${val}${sfx}</div><div class="gl">${lab}</div><div class="gtier"></div></div></div>`;}
function animGauge(id,val,max=1000){const g=document.getElementById(id);if(!g)return;
 const arc=g.querySelector('.arc'),len=565,r=Math.min(Math.max(val/max,0),1);
 arc.style.transition='stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)';arc.style.strokeDashoffset=(len*(1-r)).toFixed(0);
 const v=g.querySelector('.gv'),sfx=(v.textContent.match(/[^\d]+$/)||[''])[0],start=parseInt(v.textContent)||0,t0=performance.now();
 (function step(t){const k=Math.min(1,(t-t0)/1200),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;v.textContent=Math.round(start+(val-start)*e)+sfx;if(k<1)requestAnimationFrame(step);})(t0);}

/* ---------- ROLE ---------- */
const Roles={farmer:{n:'Farmer',ic:'F'},distributor:{n:'Distributor',ic:'D'},agronomist:{n:'Agronomist',ic:'A'},admin:{n:'Admin',ic:'X'},investor:{n:'Investor',ic:'I'}};
function setRole(r){S.role=r;persist();$('#roleAvatar').textContent=Roles[r].ic;$('#roleName').textContent=Roles[r].n;$('#roleSwitcher').classList.remove('open');
 if(location.hash.startsWith('#platform')){location.hash='#platform/'+r;}toast('Role switched','Now viewing as '+Roles[r].n+'.');}
$('#roleTrigger').addEventListener('click',()=>$('#roleSwitcher').classList.toggle('open'));
$$('#roleMenu button').forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.role)));
document.addEventListener('click',e=>{if(!e.target.closest('#roleSwitcher'))$('#roleSwitcher').classList.remove('open');});

/* ==========================================================================
   SIDEBARS  (hub -> links)
   ========================================================================== */
const SB={
 platform:{hub:'Platform',ic:'dashboard',sub:'The Core',links:[
   ['farmer','agriculture','Farmer Dashboard'],['distributor','local_shipping','Distributor'],['agronomist','science','Agronomist'],
   ['admin','admin_panel_settings','Admin Centre'],['investor','trending_up','Investor Hub'],['land','terrain','OAZIS-LAND'],['settings','settings','Settings']]},
 intelligence:{hub:'Intelligence',ic:'satellite_alt',sub:'The Brain',links:[
   ['dashboard','space_dashboard','Dashboard'],['satellite','satellite_alt','Satellite Monitoring'],['twin','view_in_ar','Digital Twin'],
   ['ai','smart_toy','AI Agronomist'],['climate','thermostat','Climate Intelligence'],['score','speed','OAZIS-Score']]},
 capital:{hub:'Capital',ic:'savings',sub:'Financial Engine',links:[
   ['dashboard','space_dashboard','Dashboard'],['crowdfunding','groups','Crowdfunding'],['salam','agriculture','Salam Financing'],
   ['murabaha','request_quote','BNPL · Murabaha'],['scf','hub','Supply Chain Finance'],['wrf','warehouse','Warehouse Receipts']]},
 os:{hub:'Operations',ic:'hub',sub:'Command Centre',links:[
   ['dashboard','space_dashboard','Dashboard'],['warehouses','warehouse','Warehouses'],['transport','local_shipping','Transportation'],
   ['terminal','terminal','Terminal'],['shortcuts','bolt','Shortcuts'],['settings','settings','Settings']]},
 knowledge:{hub:'Knowledge',ic:'school',sub:'Community & Learning',links:[
   ['dashboard','space_dashboard','Dashboard'],['workshops','event','Workshops'],['learning','menu_book','Learning Resources'],
   ['news','feed','News Feed'],['community','forum','Community'],['settings','settings','Settings']]},
};
function renderSidebar(hub,active){
 const cfg=SB[hub];if(!cfg){$('#sidebar').innerHTML='';return;}
 $('#sidebar').innerHTML=`<div class="sb-hub"><div class="ic"><span class="material-symbols-outlined">${cfg.ic}</span></div><div><div class="t">${cfg.hub} Hub</div><div class="s">${cfg.sub}</div></div></div>
  <div class="sb-label">Navigation</div>
  ${cfg.links.map(([k,ic,t])=>`<a class="sb-link ${k===active?'active':''}" href="#${hub}/${k}"><span class="material-symbols-outlined">${ic}</span>${t}</a>`).join('')}
  <div class="sb-foot"><div class="glass tight green" style="margin-top:14px"><div class="eyebrow" style="color:var(--gold-2)">System</div><div class="b" style="margin:6px 0">All services live</div><div class="flex"><span class="dot live"></span><span class="sm var">DLT · Takaful · BaridiPay</span></div></div></div>`;
}

/* ==========================================================================
   ROUTER
   ========================================================================== */
const PAGES=['landing','platform','intelligence','capital','os','knowledge'];
function route(){
 const raw=(location.hash||'#landing').replace('#','');let[page,sub]=raw.split('/');
 if(!PAGES.includes(page))page='landing';
 $$('.hubnav a').forEach(a=>a.classList.toggle('active',a.dataset.hub===page));
 const hasSidebar=SB[page]!==undefined;
 $('#shell').classList.toggle('full',!hasSidebar);
 $('#sidebar').classList.toggle('hidden-sb',!hasSidebar);
 // defaults
 if(page==='platform'&&!sub)sub=S.role;
 if(SB[page]&&!sub)sub=SB[page].links[0][0];
 if(hasSidebar)renderSidebar(page,sub);
 const v=$('#view');v.classList.remove('page');void v.offsetWidth;v.classList.add('page');
 (RENDER[page]||RENDER.landing)(sub,v);
 window.scrollTo({top:0,behavior:'smooth'});
 setTimeout(animateCounters,120);
}
window.addEventListener('hashchange',route);

/* ==========================================================================
   COMMON FRAGMENTS
   ========================================================================== */
const head=(eyebrow,title,right='')=>`<div class="sect"><div><div class="eyebrow">${eyebrow}</div><h2 class="mt8">${title}</h2></div><div class="flex wrap">${right}</div></div>`;
const kpi=(l,v,s,cls='',count='')=>`<div class="glass c3"><div class="kpi-label">${l}</div><div class="kpi-value">${count?`<span class="ticker" data-count="${count}">0</span>${v}`:v}</div><div class="kpi-sub ${cls}">${s}</div></div>`;
const riskBars=(o={})=>`
 <div class="bar-row"><span class="l">NDVI Plant Health</span><span class="bar"><span style="width:${o.a||78}%"></span></span><span class="v">${o.a||78}%</span></div>
 <div class="bar-row"><span class="l">Water Stress Resistance</span><span class="bar"><span style="width:${o.b||64}%"></span></span><span class="v">${o.b||64}%</span></div>
 <div class="bar-row"><span class="l">Climate Risk Factor</span><span class="bar"><span style="width:${o.c||54}%"></span></span><span class="v">${o.c||54}%</span></div>
 <div class="bar-row"><span class="l">Soil Organic Matter</span><span class="bar"><span style="width:${o.d||71}%"></span></span><span class="v">${o.d||71}%</span></div>`;
const projectCard=p=>`<div class="glass tight mb12"><div class="between"><b>${p.title}</b><span class="chip tier-${p.risk[0]}">${p.risk}</span></div>
 <div class="sm var">${p.region} · ${p.size} ha · Score ${p.score} · ${p.term} · ${p.target}</div>
 <div class="progress mt12"><span style="width:${p.funded}%"></span></div>
 <div class="between mt12"><span class="sm var">${p.funded}% funded · ROI ${p.roi}</span><button class="btn btn-primary btn-sm" data-invest="${p.id}"><span class="material-symbols-outlined">savings</span>Invest Now</button></div></div>`;
const landCard=p=>`<div class="glass" style="display:flex;flex-direction:column;gap:10px">
 <div class="thumb field"><span class="material-symbols-outlined" style="font-size:52px">terrain</span></div>
 <div><b style="font-size:16px">${p.name}</b><div class="sm var">${p.region} · ${p.size} ha</div></div>
 <div class="flex wrap"><span class="chip gold">${p.irr}% IRR</span><span class="chip">${p.due}/120 DD</span><span class="chip teal">${p.funded}% funded</span></div>
 <div class="progress"><span style="width:${p.funded}%"></span></div>
 <div class="between mt8"><span class="sm var">Min $${p.min}</span><div class="flex"><button class="btn btn-ghost btn-sm" onclick='openLand(${JSON.stringify(p)})'>View Details</button><button class="btn btn-primary btn-sm" onclick="location.hash='#platform/land';setTimeout(()=>scrollToMush(),250)">Invest Now</button></div></div></div>`;

/* ==========================================================================
   PAGE RENDERERS
   ========================================================================== */
const RENDER={};

/* ---------- LANDING ---------- */
RENDER.landing=(_,v)=>{v.innerHTML=`
 <div class="hero">
  <div>
   <span class="chip gold"><span class="material-symbols-outlined">verified</span> Sharia-compliant · Algeria-first</span>
   <h1 class="mt12">Where Algerian fields meet <span class="ac">intelligent capital</span>.</h1>
   <p class="lead">OAZIS replaces land-title collateral with satellite credit scoring, automates Takaful drought cover, and connects farmers, distributors and investors — one orchestrated AgriFinance stack.</p>
   <div class="ctas">
    <a class="btn btn-primary btn-lg" href="#platform"><span class="material-symbols-outlined">rocket_launch</span>Launch Platform</a>
    <a class="btn btn-gold btn-lg" href="#intelligence"><span class="material-symbols-outlined">satellite_alt</span>Live Intelligence</a>
    <a class="btn btn-outline btn-lg" href="#capital">Capital Hub</a>
   </div>
   <div class="hstats">
    <div><div class="kpi-label">Active Farmers</div><div class="kpi-value"><span class="ticker" data-count="3500">0</span></div><div class="kpi-sub up">+18.4% MoM</div></div>
    <div><div class="kpi-label">Credit Mobilised</div><div class="kpi-value"><span class="ticker" data-count="450">0</span>M</div><div class="kpi-sub up">DZD · +12.1%</div></div>
    <div><div class="kpi-label">Hectares Insured</div><div class="kpi-value"><span class="ticker" data-count="124000">0</span></div><div class="kpi-sub var">4 pilot wilayas</div></div>
   </div>
  </div>
  <div class="hero-art">
   <div class="fieldlines"></div>
   <div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div>
   <div class="core">و<br><span style="font-size:10px;letter-spacing:.18em">OAZIS</span></div>
   <div class="float f1"><span class="mono">M1 · Score</span>OAZIS 782 · Tier A</div>
   <div class="float f2"><span class="mono">M4 · Takaful</span>NDVI 0.58 · SAFE</div>
   <div class="float f3"><span class="mono">M2 · WRF</span>Token ACTIVE</div>
   <div class="float f4"><span class="mono">M5 · Mudaraba</span>+14.8% IRR</div>
  </div>
 </div>

 ${head('The Ecosystem','Four hubs, nine modules, one stack')}
 <div class="grid mb20">
  ${[['satellite_alt','Intelligence','Satellite scoring, NDVI monitoring, AI agronomist & climate risk','#intelligence'],
     ['savings','Capital','Mudaraba, Salam, Murabaha, WRF & supply-chain finance','#capital'],
     ['hub','Operations','Warehouses, transport, inventory & the command terminal','#os'],
     ['school','Knowledge','Workshops, courses, news & a farmer community','#knowledge']].map(([ic,t,d,h])=>
   `<a class="feature c3" href="${h}"><div class="ic"><span class="material-symbols-outlined">${ic}</span></div><h4>${t}</h4><p>${d}</p></a>`).join('')}
 </div>

 ${head('Nine modules','Everything a farm needs, end-to-end')}
 <div class="card-grid">
  ${[['speed','OAZIS-Score','Satellite credit (NDVI, SPI, soil, climate) — no land title required.'],
     ['warehouse','Warehouse Receipts','Tokenised, Law 25-10 DLT receipts — borrow against stored grain.'],
     ['request_quote','Murabaha & Salam','Interest-free input finance and pre-harvest capital.'],
     ['shield','Parametric Takaful','Satellite-triggered drought cover — automatic BaridiPay payouts.'],
     ['groups','P2P Mudaraba','Profit-sharing crowdfunding — 40/45/15 Sharia split.'],
     ['agriculture','IoT Ijara','Lease-to-own equipment with live telemetry.'],
     ['hub','B2B Supply Chain','Working capital for distributors and OAIC centres.'],
     ['eco','Regen & ESG','Carbon credits, Waqf and Zakat — track every dinar.'],
     ['terrain','OAZIS-LAND','Fractional farmland via Musharakah Mutanaqisah.']].map(([ic,t,d])=>
   `<div class="feature"><div class="ic"><span class="material-symbols-outlined">${ic}</span></div><h4>${t}</h4><p>${d}</p></div>`).join('')}
 </div>

 <div class="grid mt28">
  <div class="glass lg c7"><div class="eyebrow">How it works</div><h2 class="mt8 mb20">Score → Finance → Protect → Repay</h2>
   <div class="flow">
    <div class="node active"><span class="material-symbols-outlined">satellite_alt</span><div class="t">Satellite Score</div></div><span class="arrow">→</span>
    <div class="node"><span class="material-symbols-outlined">request_quote</span><div class="t">Islamic Finance</div></div><span class="arrow">→</span>
    <div class="node"><span class="material-symbols-outlined">shield</span><div class="t">Embedded Takaful</div></div><span class="arrow">→</span>
    <div class="node"><span class="material-symbols-outlined">payments</span><div class="t">Settlement</div></div>
   </div>
   <p class="var mt20 sm">Every credit decision anchors in 90-day NDVI history, climate volatility (SPI), soil organic matter and rotation. Insurance is bundled at origination; payouts trigger automatically when satellites detect drought stress.</p></div>
  <div class="glass lg c5 gold"><div class="eyebrow" style="color:var(--gold-2)">Compliance</div><h2 class="mt8 mb20">Built for Algeria</h2>
   ${[['Law 25-10','Permissioned DLT, no cryptocurrency'],['FilahaTech','Data partnership for crop intelligence'],['AAOIFI','Sharia-board-certified contracts'],['BaridiPay','Native payment rails'],['OAIC','Cereals floor-price reference']].map(([c,d])=>`<div class="flex mb12"><span class="chip gold">${c}</span><span class="var sm">${d}</span></div>`).join('')}
  </div>
 </div>

 <div class="glass lg green mt28 center"><div class="eyebrow" style="color:var(--gold-2)">Ready to scale</div>
  <h2 style="font-size:30px;margin:8px 0 12px">Mobilise capital. Insure climate. Empower farmers.</h2>
  <p class="var" style="max-width:660px;margin:0 auto 20px">Operational across Sétif, Tiaret, Blida and Annaba — ready to scale to all 48 wilayas with one orchestrated, Sharia-compliant stack.</p>
  <div class="flex" style="justify-content:center"><a class="btn btn-gold btn-lg" href="#platform">Open Platform</a><a class="btn btn-outline btn-lg" href="#knowledge">Knowledge Hub</a></div></div>

 <div class="footer">
  <div><div class="brand mb12"><div class="brand-mark">و</div><div class="brand-name">OA<span>ZIS</span></div></div><p class="var sm" style="max-width:380px">Orchestration Agricole Zéro Intermédiation Standardisée. Sharia-compliant, satellite-powered agricultural finance for Algeria.</p></div>
  <div><h5>Platform</h5><a href="#platform">Dashboards</a><a href="#intelligence">Intelligence</a><a href="#capital">Capital</a><a href="#os">Operations</a></div>
  <div><h5>Resources</h5><a href="#knowledge">Workshops</a><a href="#knowledge">Learning</a><a href="#knowledge">News</a><a href="#knowledge">Community</a></div>
  <div><h5>Compliance</h5><a>Law 25-10</a><a>AAOIFI</a><a>FilahaTech</a><a>OAIC</a></div>
  <div class="legal"><span>© 2026 OAZIS · واحة · All rights reserved.</span><span>Built for Algeria 🇩🇿 · Operated by an OAZIS SPV</span></div>
 </div>`;
};

/* ---------- PLATFORM ---------- */
RENDER.platform=(sub,v)=>{
 const map={farmer:dashFarmer,distributor:dashDistributor,agronomist:dashAgronomist,admin:dashAdmin,investor:dashInvestor,land:platformLand,settings:platformSettings};
 (map[sub]||dashFarmer)(v);
};

function dashFarmer(v){const t=tierOf(S.score);
 v.innerHTML=head('Platform · Farmer','Farmer Dashboard',`<span class="chip"><span class="dot live"></span>Live</span><span class="chip teal">M1 · M3 · M4 · M6</span>`)+`
 <div class="grid">
  <div class="glass lg c4"><div class="eyebrow">M1 · Satellite Credit</div><h3 class="mt8 mb20">OAZIS-Score</h3>
   ${gauge('fGauge',S.score)}<div class="center mt12"><span class="chip tier-${t}" id="fTier">Tier ${t}</span></div>
   <div class="between mt20"><span class="var sm">Credit ceiling</span><b id="fCeil">${dzd(ceil(t))}</b></div>
   <div class="between"><span class="var sm">Murabaha margin</span><b id="fMarg">${(margin(t)*100).toFixed(0)}%</b></div>
   <div class="between"><span class="var sm">Takaful premium</span><b>2.0% base</b></div>
   <button class="btn btn-primary full mt20" id="fRefresh"><span class="material-symbols-outlined">refresh</span>Refresh Score</button></div>

  <div class="glass lg c4"><div class="eyebrow">M3 · Murabaha</div><h3 class="mt8 mb20">Input package</h3>
   <div class="field"><label>Hectares <span class="fval" id="fHaV">${S.size}</span></label><input type="range" min="1" max="200" value="${S.size}" id="fHa"></div>
   <div class="glass tight" style="background:rgba(0,0,0,0.25);font-size:12.5px">
    <div class="between"><span class="var">Base cost</span><b id="fBase">—</b></div>
    <div class="between"><span class="var">Margin</span><b id="fMa">—</b></div>
    <div class="between"><span class="var">Takaful 2%</span><b id="fTa">—</b></div>
    <div class="between" style="border-top:1px dashed var(--border);padding-top:8px;margin-top:6px"><b>Deferred price</b><b class="text-gold" id="fTot">—</b></div></div>
   <button class="btn btn-gold full mt20" onclick="downloadPDF('Murabaha-Contract')"><span class="material-symbols-outlined">download</span>Download Contract</button></div>

  <div class="glass lg c4"><div class="eyebrow">M4 · Parametric Takaful</div><h3 class="mt8 mb20">Cover status</h3>
   <div class="glass tight" id="fTak" style="border-color:rgba(107,191,89,0.35)"><div class="flex"><span class="material-symbols-outlined" style="color:var(--green-soft);font-size:30px">shield</span><div><b>SAFE</b><div class="var sm">NDVI 0.58 · Trigger 0.65</div></div></div></div>
   <div class="canvas-wrap mt12" style="height:170px"><canvas id="fNdvi"></canvas></div>
   <div class="flex mt12"><button class="btn btn-ghost btn-sm" id="fSim" style="flex:1"><span class="material-symbols-outlined">bolt</span>Simulate Drought</button><button class="btn btn-outline btn-sm" id="fReset">Reset</button></div></div>

  <div class="glass lg c6"><div class="eyebrow">M6 · IoT Ijara</div><h3 class="mt8 mb20">Connected devices</h3>
   ${D.iot.map(d=>`<div class="switch-row"><div><b>${d.name}</b><div class="var sm">${d.id} · ${d.payload}</div></div><div class="flex"><span class="status ${d.status==='online'?'ok':'warn'}">${d.status}</span><span class="var sm">${d.uptime}</span></div></div>`).join('')}
   <div class="glass tight mt12"><div class="between"><span class="var">Lease · Solar Irr.</span><b>9 / 12 paid</b></div><div class="progress mt12"><span style="width:75%"></span></div></div></div>

  <div class="glass lg c6"><div class="eyebrow">Snapshot</div><h3 class="mt8 mb20">Risk breakdown</h3>${riskBars()}
   <div class="between mt20"><span class="chip gold"><span class="material-symbols-outlined">verified</span>Sharia-compliant</span><span class="chip">Last sync · 14 min</span></div></div>
 </div>`;
 const recompute=()=>{const ha=+$('#fHa').value,t=tierOf(S.score),base=ha*(D.costs.seed+D.costs.fert+D.costs.labour),m=base*margin(t),tk=base*.02;
  $('#fHaV').textContent=ha;$('#fBase').textContent=dzd(base);$('#fMa').textContent=dzd(m);$('#fTa').textContent=dzd(tk);$('#fTot').textContent=dzd(base+m+tk);};
 $('#fHa').addEventListener('input',recompute);recompute();
 $('#fRefresh').addEventListener('click',()=>{S.score=rand(500,950);persist();const t=tierOf(S.score);animGauge('fGauge',S.score);
  $('#fTier').className='chip tier-'+t;$('#fTier').textContent='Tier '+t;$('#fCeil').textContent=dzd(ceil(t));$('#fMarg').textContent=(margin(t)*100).toFixed(0)+'%';recompute();toast('Score refreshed','OAZIS-Score '+S.score+' · Tier '+t);});
 $('#fSim').addEventListener('click',()=>{const d=Array(30).fill(0).map((_,i)=>i<15?0.55-i*0.02:0.3+Math.random()*0.05);ndviChart('fNdvi',{data:d});
  $('#fTak').style.borderColor='rgba(232,132,58,0.5)';$('#fTak').innerHTML='<div class="flex"><span class="material-symbols-outlined" style="color:var(--error);font-size:30px">warning</span><div><b class="text-err">RED · Trigger met</b><div class="var sm">NDVI 0.32 · Payout initiated</div></div></div>';
  toast('Drought trigger','Payout of 450,000 DZD initiated via BaridiPay.','warn');});
 $('#fReset').addEventListener('click',()=>{ndviChart('fNdvi');$('#fTak').style.borderColor='rgba(107,191,89,0.35)';$('#fTak').innerHTML='<div class="flex"><span class="material-symbols-outlined" style="color:var(--green-soft);font-size:30px">shield</span><div><b>SAFE</b><div class="var sm">NDVI 0.58 · Trigger 0.65</div></div></div>';});
 setTimeout(()=>{ndviChart('fNdvi');animGauge('fGauge',S.score);},60);
}

function dashDistributor(v){
 v.innerHTML=head('Platform · Distributor','Distributor Dashboard',`<span class="chip teal">M1 · M3 · M7</span>`)+`
 <div class="grid">
  <div class="glass lg c4"><div class="eyebrow">Credit profile</div><h3 class="mt8 mb20">840 · Tier A+</h3>${gauge('dGauge',840)}<div class="center mt12"><span class="chip tier-A">Tier A+</span><span class="chip green">Pre-approved</span></div></div>
  <div class="glass lg c4"><div class="eyebrow">Financing limit</div><h3 class="mt8 mb20">20M DZD</h3><div class="kpi-value">9.0M</div><div class="var sm">drawn · 45%</div><div class="progress mt12"><span style="width:45%"></span></div><div class="between mt20"><span class="var sm">Available</span><b>11.0M DZD</b></div><div class="between"><span class="var sm">Weighted rate</span><b>3.2% p.a.</b></div></div>
  <div class="glass lg c4"><div class="eyebrow">B2B Finance Line</div><h3 class="mt8 mb20">5M DZD · 0%</h3><div class="field"><label>Drawdown <span class="fval" id="dDrawV">2,500,000 DZD</span></label><input type="range" min="500000" max="5000000" step="100000" value="2500000" id="dDraw"></div><button class="btn btn-gold full mt12" onclick="downloadPDF('B2B-Contract')"><span class="material-symbols-outlined">draft</span>Generate B2B Contract</button></div>

  <div class="glass lg c8"><div class="between mb12"><div><div class="eyebrow">Invoice financing</div><h3 class="mt8">Open invoices</h3></div></div>
   <table class="tbl"><thead><tr><th>Invoice</th><th>Group</th><th>Commodity</th><th>Value</th><th>Status</th><th></th></tr></thead><tbody>
    ${D.invoices.map(i=>`<tr><td class="hash">${i.id}</td><td>${i.grp}</td><td>${i.com}</td><td>${i.val} DZD</td><td><span class="status ${i.status==='Verified'?'ok':'muted'}">${i.status}</span></td><td>${i.adv!=='—'?`<button class="btn btn-ghost btn-sm" onclick="toast('Advance requested','${i.adv} advance settles in 24h.')">Request ${i.adv}</button>`:'<button class="btn btn-ghost btn-sm">Details</button>'}</td></tr>`).join('')}</tbody></table></div>
  <div class="glass lg c4"><div class="eyebrow">Liquidity forecast</div><h3 class="mt8 mb20">12-month</h3><div class="canvas-wrap" style="height:200px"><canvas id="dLiq"></canvas></div><div class="flex wrap mt12"><span class="chip gold">Peak Apr · +14.2M</span><span class="chip err">Gap Aug · −3.5M</span></div></div>

  <div class="glass lg c12"><div class="eyebrow">Farmer network</div><h3 class="mt8 mb20">Linked farmers</h3>
   <table class="tbl"><thead><tr><th>Farmer</th><th>Region</th><th>AI Score</th><th>Tier</th><th>Ceiling</th><th>Takaful</th><th>Status</th></tr></thead><tbody>
   ${D.farmers.map(f=>`<tr><td><b>${f.name}</b><div class="var sm">${f.id} · ${f.size} ha · ${f.crop}</div></td><td>${f.region}</td><td>${f.score}</td><td><span class="chip tier-${f.tier}">${f.tier}</span></td><td>${fmt(f.ceiling)} DZD</td><td>${fmt(f.premium)} DZD</td><td><span class="status ${f.status==='Active'?'ok':'warn'}">${f.status}</span></td></tr>`).join('')}</tbody></table></div>
 </div>`;
 $('#dDraw').addEventListener('input',e=>$('#dDrawV').textContent=fmt(+e.target.value)+' DZD');
 setTimeout(()=>{liqChart('dLiq');animGauge('dGauge',840);},60);
}

function dashAgronomist(v){const k=S.calib;
 v.innerHTML=head('Platform · Agronomist','Agronomist Dashboard',`<span class="chip teal">M1 · M4 · M8</span>`)+`
 <div class="grid">
  <div class="glass lg c6"><div class="eyebrow">M1 · Model calibration</div><h3 class="mt8 mb20">Score weights</h3>
   ${[['NDVI Plant Health','ndvi'],['Yield stability','stability'],['SPI climate','spi'],['Soil organic matter','soil']].map(([l,key])=>`<div class="field"><label>${l} <span class="fval" id="cw_${key}">${k[key]}%</span></label><input type="range" min="0" max="100" value="${k[key]}" data-cw="${key}" class="calw"></div>`).join('')}
   <div class="between mt12"><span class="var sm">Sum</span><b id="cwSum">100%</b></div>
   <button class="btn btn-primary full mt20" id="commitW"><span class="material-symbols-outlined">verified</span>Commit Weights</button></div>
  <div class="glass lg c6"><div class="eyebrow">M4 · Trigger calibration</div><h3 class="mt8 mb20">NDVI thresholds</h3>
   <div class="field"><label>Payout Threshold T <span class="fval" id="tT">${S.ndviT.toFixed(2)}</span></label><input type="range" min="0.30" max="0.90" step="0.01" value="${S.ndviT}" id="rT"></div>
   <div class="field"><label>Exit Threshold E <span class="fval" id="tE">${S.ndviE.toFixed(2)}</span></label><input type="range" min="0.20" max="0.70" step="0.01" value="${S.ndviE}" id="rE"></div>
   <div class="canvas-wrap mt12" style="height:210px"><canvas id="aNdvi"></canvas></div>
   <button class="btn btn-gold full mt20" id="saveCal"><span class="material-symbols-outlined">save</span>Save Calibration</button></div>

  <div class="glass lg c6"><div class="eyebrow">Backtest results</div><h3 class="mt8 mb20">2021–23</h3>
   <div class="grid">
    ${kpi('Triggered events','2','out of 20 cohorts').replace('c3','c6')}
    ${kpi('Avg payout ratio','45.2%','target ≥ 40%').replace('c3','c6')}
    ${kpi('False positives','0.8%','below ceiling 2%').replace('c3','c6')}
    ${kpi('Coverage','96.2%','of loss events').replace('c3','c6')}
   </div></div>
  <div class="glass lg c6"><div class="eyebrow">Wilaya performance</div><h3 class="mt8 mb20">Backtest detail</h3>
   <table class="tbl"><thead><tr><th>Wilaya</th><th>Avg loss</th><th>Payout ratio</th><th>Accuracy</th></tr></thead><tbody>${D.wilaya.map(w=>`<tr><td><b>${w.w}</b></td><td>${w.loss}</td><td>${w.pr}</td><td>${w.acc}</td></tr>`).join('')}</tbody></table></div>
 </div>`;
 const upd=()=>{const s=['ndvi','stability','spi','soil'].reduce((a,x)=>a+ +S.calib[x],0);$('#cwSum').textContent=s+'%';$('#cwSum').style.color=s===100?'var(--green-soft)':'var(--warning)';};
 $$('.calw').forEach(sl=>sl.addEventListener('input',e=>{const key=e.target.dataset.cw;S.calib[key]=+e.target.value;$('#cw_'+key).textContent=S.calib[key]+'%';upd();}));upd();
 $('#commitW').addEventListener('click',()=>{persist();toast('Weights committed','Score model updated · backtest re-running.');});
 const rT=$('#rT'),rE=$('#rE'),redraw=()=>ndviChart('aNdvi',{trigger:+rT.value,exit:+rE.value});
 rT.addEventListener('input',()=>{S.ndviT=+rT.value;$('#tT').textContent=rT.value;redraw();});
 rE.addEventListener('input',()=>{S.ndviE=+rE.value;$('#tE').textContent=rE.value;redraw();});
 $('#saveCal').addEventListener('click',()=>{persist();toast('Calibration saved','T='+S.ndviT.toFixed(2)+' · E='+S.ndviE.toFixed(2));});
 setTimeout(redraw,60);
}

function dashAdmin(v){
 v.innerHTML=head('Platform · Admin','Admin Control Centre',`<span class="chip gold">All modules</span>`)+`
 <div class="grid">
  ${kpi('Total Credit','M','DZD · live','',450).replace('450M','')}
  ${kpi('Active Policies','','Takaful pool','',1240)}
  ${kpi('Total Farmers','','4 wilayas','',3500)}
  ${kpi('Distributors','','onboarded','',62)}
  <div class="glass lg c7"><div class="between mb12"><div><div class="eyebrow">Users</div><h3 class="mt8">User management</h3></div><button class="btn btn-primary btn-sm" onclick="openUser()"><span class="material-symbols-outlined">person_add</span>Add User</button></div>
   <table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>Region</th><th>Status</th><th></th></tr></thead><tbody>${D.farmers.map(f=>`<tr><td><b>${f.name}</b><div class="var sm">${f.id}</div></td><td>Farmer</td><td>${f.region}</td><td><span class="status ${f.status==='Active'?'ok':'warn'}">${f.status}</span></td><td><button class="btn btn-ghost btn-sm" onclick="toast('Edit user','Profile loaded.')">Edit</button></td></tr>`).join('')}</tbody></table></div>
  <div class="glass lg c5"><div class="eyebrow">Module toggles</div><h3 class="mt8 mb20">Feature flags</h3>${['M1 · OAZIS-Score','M3 · Murabaha/Salam','M4 · Takaful','M5 · Mudaraba','M9 · LAND'].map((l,i)=>`<div class="switch-row"><div>${l}</div><label class="toggle"><input type="checkbox" ${i<4?'checked':''}><span class="track"></span></label></div>`).join('')}</div>
  <div class="glass lg c12"><div class="between mb12"><div><div class="eyebrow">DLT Registry</div><h3 class="mt8">Recent transactions</h3></div><span class="chip gold">Law 25-10 · Permissioned</span></div>
   <table class="tbl"><thead><tr><th>Time</th><th>Asset</th><th>Counterparty</th><th>Amount</th><th>Status</th><th>Hash</th></tr></thead><tbody>${D.activity.map(a=>`<tr><td class="hash">${a.t}</td><td>${a.i}</td><td>${a.cp}</td><td>${a.a}</td><td><span class="status ${a.s==='Payout'?'warn':'ok'}">${a.s}</span></td><td class="hash">${a.h}</td></tr>`).join('')}</tbody></table></div>
 </div>`;
}

function dashInvestor(v){
 v.innerHTML=head('Platform · Investor','Investor Hub',`<span class="chip teal">M5 · M9</span>`)+`
 <div class="grid">
  ${kpi('Total Invested','','DZD','',S.portfolio.invested)}
  ${kpi('Active Projects','','Mudaraba','',S.portfolio.projects)}
  ${kpi('Expected IRR',S.portfolio.irr.toFixed(1)+'%','+0.4% MoM','up')}
  ${kpi('Sharia score','100%','AAOIFI','')}
  <div class="glass lg c8"><div class="eyebrow">M5 · Mudaraba</div><h3 class="mt8 mb20">Open projects</h3><div id="iProjects">${D.mudaraba.map(projectCard).join('')}</div></div>
  <div class="glass lg c4"><div class="eyebrow">Profit distribution</div><h3 class="mt8 mb20">40 · 45 · 15</h3><div class="canvas-wrap" style="height:200px"><canvas id="iDonut"></canvas></div><div class="legend"><span><span class="sw" style="background:#94d3c1"></span>Investor 40%</span><span><span class="sw" style="background:#2E7D32"></span>Farmer 45%</span><span><span class="sw" style="background:#C9A03D"></span>OAZIS 15%</span></div></div>
  <div class="glass lg c7"><div class="eyebrow">Monte-Carlo simulation</div><h3 class="mt8 mb20">10,000 paths · 1-yr IRR</h3><div class="canvas-wrap" style="height:220px"><canvas id="iMonte"></canvas></div><div class="between mt12 sm"><span class="var">5th pct</span><b>4.2%</b><span class="var">Median</span><b>11.4%</b><span class="var">95th pct</span><b>18.9%</b></div></div>
  <div class="glass lg c5"><div class="eyebrow">OAZIS-LAND</div><h3 class="mt8 mb20">Featured</h3>${D.properties.slice(0,2).map(p=>`<div class="glass tight mb12"><div class="between"><b>${p.name}</b><span class="chip gold">${p.irr}% IRR</span></div><div class="var sm">${p.region} · ${p.size} ha · DD ${p.due}/120</div><div class="progress mt12"><span style="width:${p.funded}%"></span></div></div>`).join('')}<a class="btn btn-ghost full mt12" href="#platform/land">Browse marketplace</a></div>
 </div>`;
 bindInvest('#iProjects');setTimeout(()=>{donutChart('iDonut');monteChart('iMonte');},60);
}

function platformLand(v){
 v.innerHTML=head('Platform · M9','OAZIS-LAND Marketplace',`<span class="chip gold">Musharakah Mutanaqisah</span>`)+`
 <div class="card-grid mb20">${D.properties.map(landCard).join('')}</div>
 <div class="glass lg" id="mushBox"><div class="eyebrow">M9 · Musharakah Calculator</div><h3 class="mt8 mb20">Diminishing partnership</h3>
  <div class="grid">
   <div class="c6">
    <div class="field"><label>Initial investment <span class="fval" id="miV">1,500,000 DZD</span></label><input type="range" min="500000" max="5000000" step="50000" value="1500000" id="mi"></div>
    <div class="field"><label>Monthly contribution <span class="fval" id="mmV">25,000 DZD</span></label><input type="range" min="5000" max="100000" step="1000" value="25000" id="mm"></div>
    <div class="glass tight mt12"><div class="between"><span class="var sm">Projected ROI</span><b class="text-gold" style="font-size:18px">14.8%</b></div><div class="between"><span class="var sm">Year-10 ownership</span><b>≈ 1%</b></div><div class="between"><span class="var sm">Asset class</span><span class="chip teal">Asset-Backed SPV</span></div></div>
    <button class="btn btn-primary full mt20" onclick="genSPV()"><span class="material-symbols-outlined">description</span>Generate SPV Contracts</button>
    <div class="grid mt20" style="gap:12px">
     <div class="glass tight c4"><div class="eyebrow">Asset-Backed</div><div class="sm var mt8">Legal title to Sentinel-2 monitored agritech hubs</div></div>
     <div class="glass tight c4"><div class="eyebrow">SPV Separation</div><div class="sm var mt8">Funds ring-fenced in a Special Purpose Vehicle</div></div>
     <div class="glass tight c4"><div class="eyebrow">Yield Compounding</div><div class="sm var mt8">Rent auto-reinvested for faster equity gain</div></div>
    </div>
   </div>
   <div class="c6"><h4 class="mb8" style="font-size:14px">Investor ownership</h4>${gauge('mGauge',750,{label:'Ownership %',max:1000,suffix:'%'})}
    <h4 class="mb8 mt20" style="font-size:14px">Equity transition</h4><div class="canvas-wrap" style="height:220px"><canvas id="mEquity"></canvas></div></div>
  </div></div>`;
 const mi=$('#mi'),mm=$('#mm'),rec=()=>{$('#miV').textContent=fmt(+mi.value)+' DZD';$('#mmV').textContent=fmt(+mm.value)+' DZD';
  const own=Math.min(Math.round((+mi.value/5000000)*60+(+mm.value/100000)*15),100);animGauge('mGauge',own,100);const g=$('#mGauge');if(g)g.querySelector('.gv').textContent=own+'%';equityChart('mEquity',Math.min(own,80));};
 mi.addEventListener('input',rec);mm.addEventListener('input',rec);setTimeout(rec,60);
}
window.scrollToMush=()=>{const b=$('#mushBox');if(b)b.scrollIntoView({behavior:'smooth'});toast('Calculator ready','Configure your Musharakah investment.');};

function platformSettings(v){
 v.innerHTML=head('Platform','Settings')+`
 <div class="grid">
  <div class="glass lg c6"><div class="eyebrow">Preferences</div><h3 class="mt8 mb20">User</h3>
   <div class="field"><label>Default region</label><select class="input">${D.regions.map(r=>`<option ${r===S.region?'selected':''}>${r}</option>`).join('')}</select></div>
   <div class="field"><label>Default crop</label><select class="input">${D.crops.map(c=>`<option ${c===S.crop?'selected':''}>${c}</option>`).join('')}</select></div>
   <div class="switch-row"><div>Email notifications</div><label class="toggle"><input type="checkbox" checked><span class="track"></span></label></div>
   <div class="switch-row"><div>Drought SMS alerts</div><label class="toggle"><input type="checkbox" checked><span class="track"></span></label></div>
   <button class="btn btn-primary full mt20" onclick="toast('Saved','Preferences updated.')">Save preferences</button></div>
  <div class="glass lg c6"><div class="eyebrow">Risk thresholds</div><h3 class="mt8 mb20">API & limits</h3>
   <div class="field"><label>NDVI trigger T <span class="fval">${S.ndviT.toFixed(2)}</span></label><input type="range" min="0.30" max="0.90" step="0.01" value="${S.ndviT}" disabled></div>
   <div class="field"><label>OAIC floor (DZD/Qx)</label><input class="input" value="4,500"></div>
   <div class="field"><label>BaridiPay endpoint</label><input class="input mono" value="https://api.baridipay.dz/v2/settle" style="font-size:12px"></div>
   <button class="btn btn-gold full mt20" onclick="toast('Connected','API credentials validated.')">Test connection</button></div>
 </div>`;
}

/* ==========================================================================
   INTELLIGENCE HUB — cinematic redesign (6 sub-routes, motion-rich)
   ========================================================================== */
RENDER.intelligence=(sub,v)=>{
 // teardown previous intel resources before rendering next sub-route
 disposeGlobe();
 killIntelTriggers();
 ['idNdvi','satNdvi','cSpi','cSoil','aiConf','yieldCanvas'].forEach(id=>killCh(id));
 ({dashboard:intelDash,satellite:intelSat,twin:intelTwin,ai:intelAI,climate:intelClimate,score:intelScore}[sub]||intelDash)(v);
};

/* shared Algeria SVG polygon (lifted from inspiration) */
const algeriaPoly=()=>{
 const pts=[[-2.13,35.10],[-1.5,35.3],[-0.6,35.7],[0.3,36.2],[1.5,36.5],[2.9,36.8],[3.9,36.9],[5.1,36.8],[6.3,37.08],[7.3,37.05],[8.6,36.9],[8.25,36.5],[8.3,35.3],[8.25,34.65],[7.6,34.0],[7.5,33.4],[8.0,32.8],[8.35,32.1],[9.3,31.9],[9.9,30.5],[9.5,30.0],[9.8,29.4],[9.9,27.8],[9.7,26.5],[10.0,25.3],[10.25,24.6],[11.55,24.3],[11.98,23.5],[8.6,21.6],[7.4,20.85],[5.8,19.45],[4.25,19.15],[3.3,18.98],[3.1,19.8],[1.8,20.3],[1.2,20.73],[-1.3,22.8],[-3.6,24.7],[-4.8,25.0],[-6.6,25.9],[-8.67,27.3],[-8.67,28.7],[-7.1,29.6],[-6.5,29.8],[-5.5,29.6],[-4.8,30.5],[-3.6,31.1],[-3.7,31.7],[-2.9,32.1],[-1.2,32.1],[-1.5,33.06],[-1.7,34.1],[-2.2,34.6]];
 return pts.map(p=>(((p[0]+9.2)*28).toFixed(1)+','+((37.5-p[1])*28).toFixed(1))).join(' ');
};

/* ---------- intelDash: hero + globe + KPI sparklines + ticker ---------- */
function intelDash(v){
 v.innerHTML=`
 <div class="ih-rise ih-hero mb20">
   <span class="live"><span class="pip"></span>Sentinel-2 · Live · 06:42 UTC</span>
   <h1 style="margin-top:18px">Algeria's fields, <span class="gold">seen from space.</span></h1>
   <p>Real-time satellite intelligence over <b>1,284 monitored farms</b> across Sétif, Tiaret, Blida and Annaba. Every pass updates the OAZIS-Score, drought triggers and yield forecasts in this command centre.</p>
   <div class="flex wrap">
    <a class="btn btn-gold" href="#intelligence/satellite"><span class="material-symbols-outlined">satellite_alt</span>NDVI Map</a>
    <a class="btn btn-outline" href="#intelligence/ai"><span class="material-symbols-outlined">smart_toy</span>AI Agronomist</a>
    <a class="btn btn-ghost" href="#intelligence/score"><span class="material-symbols-outlined">speed</span>OAZIS-Score</a>
   </div>
 </div>

 <div class="ih-ticker mb20"><div class="ih-ticker-track">
   ${[
    ['#6BBF59','SÉTIF NDVI 0.61 · +0.04 WoW'],
    ['#C9A03D','BISKRA · 312 ha new financing'],
    ['#E8843A','BATNA · drought watch active'],
    ['#94d3c1','SENTINEL-2A pass 14 min ago'],
    ['#6BBF59','ALGIERS rainfall +18mm 7d'],
    ['#C9A03D','OAIC wheat floor 6,000 DZD/Qx'],
    ['#94d3c1','3,128 IoT devices online'],
    ['#6BBF59','Mudaraba pool +14.2M DZD this week']
   ].concat([
    ['#6BBF59','SÉTIF NDVI 0.61 · +0.04 WoW'],
    ['#C9A03D','BISKRA · 312 ha new financing'],
    ['#E8843A','BATNA · drought watch active'],
    ['#94d3c1','SENTINEL-2A pass 14 min ago'],
    ['#6BBF59','ALGIERS rainfall +18mm 7d'],
    ['#C9A03D','OAIC wheat floor 6,000 DZD/Qx'],
    ['#94d3c1','3,128 IoT devices online'],
    ['#6BBF59','Mudaraba pool +14.2M DZD this week']
   ]).map(([c,t])=>`<span><span style="color:${c}">●</span>${t}</span>`).join('')}
 </div></div>

 <div class="grid">
  <div class="ih-rise c8">
    <div class="ih-globe"><div class="label"><div class="e">VISUAL 01 · LIVE EARTH</div><div class="t">Live Agricultural Algeria</div></div>
      <div id="globe" style="position:absolute;inset:0"></div>
      <div class="legend"><span><span style="color:#6BBF59">●</span> Monitored farms</span><span><span style="color:#C9A03D">●</span> Investment zones</span><span><span style="color:#E8843A">●</span> Risk hotspots</span></div>
    </div>
  </div>
  <div class="c4" style="display:flex;flex-direction:column;gap:14px">
   ${[
    {ic:'public',lab:'Hectares monitored',v:'342K',unit:'',spark:'0,18 18,16 36,17 54,12 72,14 90,9 108,10 120,7',col:'#6BBF59',dlt:'+12.4K this week'},
    {ic:'agriculture',lab:'Active farms',v:'1,284',unit:'',spark:'0,20 20,17 40,18 60,14 80,12 100,9 120,8',col:'#C9A03D',dlt:'+38 onboarded'},
    {ic:'satellite_alt',lab:'Satellite passes / day',v:'18',unit:'',spark:'0,15 24,14 48,12 72,16 96,11 120,10',col:'#94d3c1',dlt:'Sentinel-2 + Landsat-9'},
    {ic:'database',lab:'Data points / hour',v:'2.4',unit:'M',spark:'0,22 20,18 40,17 60,14 80,13 100,11 120,8',col:'#6BBF59',dlt:'+18% MoM'}
   ].map(s=>`
    <div class="ih-rise spark-card">
      <div class="lab"><span class="material-symbols-outlined">${s.ic}</span>${s.lab}</div>
      <div class="row">
        <div class="v">${s.v}<small> ${s.unit}</small></div>
        <svg viewBox="0 0 120 30" preserveAspectRatio="none" style="width:100px;height:30px"><polyline points="${s.spark}" fill="none" stroke="${s.col}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="320" style="animation:ih-draw 1.8s ease both"/><circle cx="120" cy="${s.spark.split(' ').pop().split(',')[1]}" r="2.8" fill="${s.col}"><animate attributeName="opacity" values="1;0.25;1" dur="1.6s" repeatCount="indefinite"/></circle></svg>
      </div>
      <div class="dlt">${s.dlt}</div>
    </div>`).join('')}
  </div>
 </div>

 <div class="grid mt20">
  <div class="glass lg c12 ih-rise"><div class="between mb12"><div><div class="eyebrow">AI Insights Feed</div><h3 class="mt8" style="font-size:18px">Live across the network</h3></div><span class="chip green"><span class="dot live"></span>Neural feed online</span></div>
   <div class="grid" style="gap:14px">
    ${[
     ['#6BBF59','AGRONOMY','2 min ago','Parcel C4 in Sétif shows early water stress — recommend 12mm irrigation Thursday before forecast rain.'],
     ['#C9A03D','FINANCE','11 min ago','Mudaraba pool reached 85% on Durum Wheat Sétif — projected IRR holds at 14.2%.'],
     ['#94d3c1','CLIMATE','24 min ago','Atlantic front bringing 8–14mm to coastal corridor Friday; drought probability eased 6pp.'],
     ['#E8843A','RISK','41 min ago','Locust corridor scan flagged early-stage activity south of M\'Sila — surveillance escalated.']
    ].map(([c,tag,t,txt])=>`<div class="c3 ih-rise" style="background:rgba(148,211,193,0.04);border:1px solid var(--border);border-radius:13px;padding:15px"><div class="between"><span style="font-family:'IBM Plex Mono';font-size:9.5px;letter-spacing:.14em;color:${c}">● ${tag}</span><span class="mono var" style="font-size:9.5px">${t}</span></div><div class="sm mt12" style="line-height:1.6;color:var(--on)">${txt}</div></div>`).join('')}
   </div>
  </div>
 </div>`;
 setTimeout(()=>{initGlobe();intelReveal('.ih-rise');},80);
}

/* ---------- intelSat: Algeria NDVI map with scan line + parcel tooltips + drought sim ---------- */
function intelSat(v){
 const poly=algeriaPoly();
 const parcels=[
  {x:170,y:200,n:'Sétif',ndvi:0.61,c:'#6BBF59'},
  {x:118,y:218,n:'Tiaret',ndvi:0.54,c:'#C9A03D'},
  {x:198,y:200,n:'Constantine',ndvi:0.68,c:'#6BBF59'},
  {x:215,y:195,n:'Annaba',ndvi:0.71,c:'#6BBF59'},
  {x:170,y:296,n:'Biskra',ndvi:0.42,c:'#E8843A'},
  {x:128,y:340,n:'Ouargla',ndvi:0.38,c:'#E8843A'}
 ];
 v.innerHTML=head('Intelligence','Satellite NDVI Map',`<span class="chip teal"><span class="dot live"></span>Sentinel-2 L2A · Last pass 06:42 UTC</span>`)+`
 <div class="grid">
  <div class="c8 ih-rise" style="position:relative">
    <div class="ih-ndvi-wrap" style="position:relative">
      <div class="between mb12"><div><div class="eyebrow">VISUAL 03 · NDVI INTELLIGENCE</div><h3 class="mt8" style="font-size:20px">National vegetation health</h3><div class="var sm mt8">Drag the time-lapse to evolve through the season.</div></div><button class="btn btn-gold btn-sm" id="ndviPlay"><span class="material-symbols-outlined">play_arrow</span>Time-lapse</button></div>
      <svg viewBox="0 0 600 520" class="ih-ndvi-svg">
        <defs>
          <clipPath id="dzClip"><polygon points="${poly}"/></clipPath>
          <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(107,191,89,0)"/><stop offset="100%" stop-color="rgba(107,191,89,0.45)"/></linearGradient>
        </defs>
        <polygon points="${poly}" fill="rgba(20,30,27,0.85)" stroke="rgba(148,211,193,0.45)" stroke-width="1.6"/>
        <g clip-path="url(#dzClip)">
          ${[
            {x:170,y:200,r:80,f:'rgba(107,191,89,0.55)'},
            {x:198,y:200,r:60,f:'rgba(46,125,50,0.6)'},
            {x:215,y:195,r:50,f:'rgba(107,191,89,0.55)'},
            {x:118,y:218,r:65,f:'rgba(201,160,61,0.45)'},
            {x:170,y:296,r:50,f:'rgba(232,132,58,0.45)'},
            {x:128,y:340,r:55,f:'rgba(232,132,58,0.4)'},
            {x:240,y:430,r:70,f:'rgba(232,132,58,0.3)'}
          ].map(b=>`<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="${b.f}" style="filter:blur(14px)"/>`).join('')}
          <rect x="0" width="600" height="80" y="-80" fill="url(#scanGrad)" opacity="0.9"><animate attributeName="y" from="-80" to="520" dur="4.8s" repeatCount="indefinite"/></rect>
          <rect x="0" width="600" height="2.5" y="-2.5" fill="rgba(107,191,89,0.85)"><animate attributeName="y" from="-2.5" to="522" dur="4.8s" repeatCount="indefinite"/></rect>
        </g>
        ${parcels.map(p=>`
          <circle cx="${p.x}" cy="${p.y}" r="5" fill="none" stroke="${p.c}" stroke-width="1.5"><animate attributeName="r" values="5;17;5" dur="2.9s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.7;0;0.7" dur="2.9s" repeatCount="indefinite"/></circle>
          <circle cx="${p.x}" cy="${p.y}" r="6" fill="${p.c}" stroke="#0a120f" stroke-width="1.5" data-parcel="${p.n}" data-ndvi="${p.ndvi}" data-tx="${p.x}" data-ty="${p.y}" style="cursor:pointer"/>
          <text x="${p.x+12}" y="${p.y+4}" fill="#E8F0E6" font-size="11.5" font-weight="500" font-family="IBM Plex Sans,sans-serif">${p.n}</text>
        `).join('')}
      </svg>
      <div class="parcel-tip" id="parcelTip"><div id="tipName">—</div><div class="v" id="tipNdvi">NDVI —</div></div>
      <div class="ih-legend-row mt12">
        <span><span class="sw" style="background:#E8843A"></span>Critical</span>
        <span><span class="sw" style="background:#C9A03D"></span>Stress</span>
        <span><span class="sw" style="background:#d6d24a"></span>Moderate</span>
        <span><span class="sw" style="background:#7fc77a"></span>Healthy</span>
        <span><span class="sw" style="background:#2e7d4f"></span>Excellent</span>
      </div>
      <div class="field mt20"><label>Crop evolution · <span class="fval" id="monLab">November 2026</span></label><input type="range" min="0" max="11" value="11" id="monSlide"/></div>
    </div>
  </div>

  <div class="c4 ih-rise" style="display:flex;flex-direction:column;gap:14px">
    <div class="glass tight" id="satStatus" style="border-color:rgba(107,191,89,0.4)"><div class="flex"><span class="material-symbols-outlined text-green" style="font-size:30px">shield</span><div><b>SAFE</b><div class="var sm">NDVI mean 0.61 · within trigger</div></div></div></div>
    <div class="glass tight"><div class="eyebrow">NDVI · 6-month trend</div><div class="canvas-wrap mt12" style="height:170px"><canvas id="satNdvi"></canvas></div></div>
    <div class="flex" style="gap:8px"><button class="btn btn-gold btn-sm" id="droughtSim" style="flex:1"><span class="material-symbols-outlined">bolt</span>Simulate Drought</button><button class="btn btn-outline btn-sm" id="droughtReset">Reset</button></div>
    <div class="glass tight"><div class="eyebrow">Constellation</div>${[['Sentinel-2A','online','99.9%'],['Sentinel-2B','online','99.7%'],['Landsat 9','online','98.4%'],['MODIS Aqua','standby','—']].map(([n,s,u])=>`<div class="between" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border)"><div><b style="font-size:12.5px">${n}</b><div class="var" style="font-size:11px">Uptime ${u}</div></div><span class="status ${s==='online'?'ok':'muted'}">${s}</span></div>`).join('')}</div>
  </div>
 </div>`;

 // parcel hover tooltips
 const tip=$('#parcelTip');
 $$('[data-parcel]').forEach(c=>{
  c.addEventListener('mouseenter',e=>{
   const svgRect=e.target.ownerSVGElement.getBoundingClientRect();
   const wrapRect=e.target.closest('.ih-ndvi-wrap').getBoundingClientRect();
   const tx=+e.target.getAttribute('data-tx'),ty=+e.target.getAttribute('data-ty');
   const ratioX=svgRect.width/600,ratioY=svgRect.height/520;
   tip.style.left=(svgRect.left-wrapRect.left+tx*ratioX)+'px';
   tip.style.top=(svgRect.top-wrapRect.top+ty*ratioY)+'px';
   $('#tipName').textContent=e.target.dataset.parcel;
   $('#tipNdvi').textContent='NDVI '+(+e.target.dataset.ndvi).toFixed(2);
   tip.classList.add('on');
  });
  c.addEventListener('mouseleave',()=>tip.classList.remove('on'));
 });

 // NDVI line + drought sim
 const mons=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 $('#monSlide').addEventListener('input',e=>$('#monLab').textContent=mons[+e.target.value]+' 2026');
 $('#droughtSim').addEventListener('click',()=>{
  const d=Array(30).fill(0).map((_,i)=>i<14?0.6-i*0.022:0.3+Math.random()*0.04);
  ndviChart('satNdvi',{data:d});
  $('#satStatus').style.borderColor='rgba(232,132,58,0.55)';
  $('#satStatus').innerHTML='<div class="flex"><span class="material-symbols-outlined text-err" style="font-size:30px">warning</span><div><b class="text-err">RED · Trigger met</b><div class="var sm">NDVI 0.32 · payout initiated</div></div></div>';
  toast('Drought trigger','Payout of 450,000 DZD initiated via BaridiPay.','warn');
 });
 $('#droughtReset').addEventListener('click',()=>{ndviChart('satNdvi');$('#satStatus').style.borderColor='rgba(107,191,89,0.4)';$('#satStatus').innerHTML='<div class="flex"><span class="material-symbols-outlined text-green" style="font-size:30px">shield</span><div><b>SAFE</b><div class="var sm">NDVI mean 0.61 · within trigger</div></div></div>';});
 $('#ndviPlay').addEventListener('click',()=>{let m=0;const sl=$('#monSlide');const it=setInterval(()=>{m++;if(m>11){clearInterval(it);return;}sl.value=m;sl.dispatchEvent(new Event('input'));},350);});
 setTimeout(()=>{ndviChart('satNdvi');intelReveal('.ih-rise');},80);
}

/* ---------- intelTwin: isometric 3D-CSS layered farm + season slider ---------- */
function intelTwin(v){
 const layers=[
  {k:'soil',label:'SOIL',bg:'linear-gradient(135deg,rgba(116,75,30,0.85),rgba(74,49,20,0.95))',bc:'rgba(201,160,61,0.55)',z:-72},
  {k:'water',label:'WATER TABLE',bg:'linear-gradient(135deg,rgba(74,158,142,0.75),rgba(46,108,98,0.9))',bc:'rgba(148,211,193,0.55)',z:-36},
  {k:'irrigation',label:'IRRIGATION',bg:'linear-gradient(135deg,rgba(46,125,50,0.55),rgba(27,94,32,0.7))',bc:'rgba(107,191,89,0.55)',z:0},
  {k:'crops',label:'CROPS',bg:'linear-gradient(135deg,rgba(107,191,89,0.7),rgba(74,158,90,0.85))',bc:'rgba(201,160,61,0.6)',z:36},
  {k:'equipment',label:'EQUIPMENT',bg:'linear-gradient(135deg,rgba(201,160,61,0.55),rgba(165,130,40,0.8))',bc:'rgba(224,188,99,0.6)',z:72}
 ];
 const seasons=['Spring · Mar–May','Summer · Jun–Aug','Autumn · Sep–Nov','Winter · Dec–Feb'];
 const yields=[42,48,52,38];
 v.innerHTML=head('Intelligence','Agricultural Digital Twin',`<span class="chip gold">Parcel DZ-84-8812 · Sétif</span>`)+`
 <div class="grid">
   <div class="glass lg c8 ih-rise">
     <div class="eyebrow">VISUAL 02 · DIGITAL TWIN</div>
     <h3 class="mt8 mb20" style="font-size:20px">Layered 3D model — toggle layers, scrub seasons</h3>
     <div class="twin-stage">
       <div class="twin-iso" id="twinIso">
         ${layers.map(L=>`<div class="layer" data-layer="${L.k}" style="background:${L.bg};border-color:${L.bc};transform:translateZ(${L.z}px);opacity:1"><span style="color:${L.bc};font-weight:600">${L.label}</span></div>`).join('')}
       </div>
     </div>
     <div class="twin-chips mt20">
       ${layers.map(L=>`<button class="twin-chip on" data-toggle="${L.k}"><span class="material-symbols-outlined" style="font-size:14px">${({soil:'terrain',water:'water_drop',irrigation:'water_pump',crops:'eco',equipment:'agriculture'})[L.k]}</span>${L.label}</button>`).join('')}
     </div>
     <div class="flex mt20" style="gap:18px;border-top:1px solid var(--border);padding-top:16px">
       <div style="flex:1"><div class="between"><span class="mono var" style="font-size:11px">SEASON</span><span class="text-green b" id="seasName">${seasons[1]}</span></div><input type="range" min="0" max="3" value="1" id="seasSlide" style="width:100%;margin-top:6px;accent-color:var(--green-soft)"></div>
       <div style="text-align:center"><div class="kpi-value text-gold" id="seasYield" style="font-size:30px">${yields[1]}</div><div class="mono" style="font-size:9.5px;letter-spacing:.12em;color:var(--muted)">QX/HA PROJECTED</div></div>
     </div>
   </div>
   <div class="c4" style="display:flex;flex-direction:column;gap:14px">
     <div class="glass tight ih-rise"><div class="eyebrow">Live telemetry</div>
       <div class="bar-row" style="margin-top:14px"><span class="l">NDVI plant health</span><span class="bar"><span id="tNd" style="width:78%"></span></span><span class="v" id="tNdv">0.61</span></div>
       <div class="bar-row"><span class="l">Soil moisture · 30cm</span><span class="bar"><span id="tSm" style="width:48%"></span></span><span class="v" id="tSmv">48%</span></div>
       <div class="bar-row"><span class="l">Biomass</span><span class="bar"><span id="tBm" style="width:72%"></span></span><span class="v" id="tBmv">72%</span></div>
       <div class="bar-row"><span class="l">Water reserve</span><span class="bar"><span id="tWr" style="width:64%"></span></span><span class="v" id="tWrv">64%</span></div>
     </div>
     <div class="glass tight ih-rise gold"><div class="eyebrow">AI projection</div><div class="mt12 sm" id="twNote">Healthy growth corridor — yield projection holds with light irrigation Thursday.</div></div>
     <div class="glass tight ih-rise"><div class="eyebrow">Active sensors</div>
       <div class="between mt12 sm"><span class="var">IoT moisture probes</span><b>12 · online</b></div>
       <div class="between sm"><span class="var">Weather stations</span><b>3 · online</b></div>
       <div class="between sm"><span class="var">Solar pumps</span><b>2 · online</b></div>
       <div class="between sm"><span class="var">Drones (weekly)</span><b>1 · standby</b></div>
     </div>
   </div>
 </div>`;
 // layer toggles
 $$('[data-toggle]').forEach(btn=>btn.addEventListener('click',()=>{
  const k=btn.dataset.toggle,on=btn.classList.toggle('on');
  const layer=$('[data-layer="'+k+'"]');if(layer){layer.style.opacity=on?'1':'0.08';layer.style.transform=on?layer.style.transform.replace(' scale(0.85)',''):layer.style.transform+' scale(0.85)';}
 }));
 // season slider
 const sl=$('#seasSlide');sl.addEventListener('input',()=>{
  const s=+sl.value;$('#seasName').textContent=seasons[s];$('#seasYield').textContent=yields[s];
  const ndvi=[0.55,0.61,0.48,0.42][s],sm=[55,48,38,62][s],bm=[60,72,55,30][s],wr=[78,64,42,84][s];
  $('#tNd').style.width=(ndvi*100)+'%';$('#tNdv').textContent=ndvi.toFixed(2);
  $('#tSm').style.width=sm+'%';$('#tSmv').textContent=sm+'%';
  $('#tBm').style.width=bm+'%';$('#tBmv').textContent=bm+'%';
  $('#tWr').style.width=wr+'%';$('#tWrv').textContent=wr+'%';
  $('#twNote').textContent=s===2?'⚠ Autumn harvest window — schedule combine for week 41.':s===3?'Winter rest — fertilise cover crop, monitor moisture rebuild.':s===0?'Spring emergence — light irrigation supports early growth.':'Healthy growth corridor — yield projection holds with light irrigation Thursday.';
 });
 setTimeout(()=>intelReveal('.ih-rise'),80);
}

/* ---------- intelAI: breathing avatar + chat ---------- */
function intelAI(v){
 v.innerHTML=head('Intelligence','OAZIS Advisor',`<span class="chip green"><span class="dot live"></span>Online · Sentinel-linked</span>`)+`
 <div class="grid">
  <div class="glass lg c4 ih-rise" style="display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center">
    <div class="eyebrow">VISUAL 05 · AI AGRONOMIST</div>
    <div class="ai-avatar">
      <div class="inner"></div><div class="sweep"></div>
      <div class="bars">${Array(9).fill(0).map((_,i)=>`<span style="animation-delay:${(i*0.13).toFixed(2)}s"></span>`).join('')}</div>
    </div>
    <div><h3 style="font-size:20px">OAZIS Advisor</h3><div class="var sm mt8">Trained on Sentinel-2 + Algerian agronomic records</div></div>
    <div class="canvas-wrap" style="width:100%;height:160px"><canvas id="aiConf"></canvas></div>
    <div class="mono" style="font-size:11px;color:var(--gold);letter-spacing:.18em">87% CONFIDENCE</div>
  </div>
  <div class="glass lg c8 ih-rise" style="display:flex;flex-direction:column;gap:14px;min-height:480px">
    <div id="aiChat" style="flex:1;display:flex;flex-direction:column;gap:11px;overflow-y:auto;max-height:360px;padding:6px"></div>
    <div class="flex" style="gap:8px"><input id="aiIn" class="input" placeholder="Ask about NDVI, soil, rotation, weather…"><button class="btn btn-primary" id="aiSend"><span class="material-symbols-outlined">send</span></button></div>
    <div class="flex wrap" style="gap:7px">${['Why is parcel C4 stressed?','When should I irrigate?','Will my OAZIS-Score improve?'].map(q=>`<button class="twin-chip" data-ai="${q}">${q}</button>`).join('')}</div>
  </div>
 </div>

 <div class="grid mt20">
  <div class="glass lg c12 ih-rise"><div class="eyebrow">Top recommendations</div>
   <div class="grid mt12" style="gap:14px">
    ${[
     ['water_drop','Irrigate parcel C4 Thursday','12mm before forecast rain — avoids waterlogging risk Friday.','#94d3c1'],
     ['eco','Defer N fertiliser 10 days','Soil organic matter is rebuilding from rotation; cuts cost ~18%.','#6BBF59'],
     ['shield','Bundle Takaful drought cover','Trigger is 8pp from current NDVI — premium 2% of input cost.','#C9A03D'],
     ['agriculture','Plan lentil rotation 2027','Projected +30 OAZIS-Score points; lifts ceiling to 1.5M DZD.','#E0BC63']
    ].map(r=>`<div class="c3" style="background:rgba(148,211,193,0.04);border:1px solid var(--border);border-radius:12px;padding:14px"><span class="material-symbols-outlined" style="color:${r[3]};font-size:24px">${r[0]}</span><div class="b mt8" style="font-size:13.5px">${r[1]}</div><div class="var sm mt8">${r[2]}</div><button class="btn btn-ghost btn-sm mt12" onclick="toast('Accepted','Recommendation queued.')">Accept</button></div>`).join('')}
   </div>
  </div>
 </div>`;
 const chat=$('#aiChat');
 const push=(txt,me)=>{const d=document.createElement('div');d.className='ai-bubble'+(me?' me':'');d.innerHTML=(me?'':'<span class="mono text-gold xs" style="display:block;margin-bottom:4px">AI · ADVISOR</span>')+txt;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;};
 const typing=()=>{const t=document.createElement('div');t.className='ai-typing';t.innerHTML='<span></span><span style="animation-delay:.2s"></span><span style="animation-delay:.4s"></span>';chat.appendChild(t);chat.scrollTop=chat.scrollHeight;return t;};
 push('Peace be upon you, Ahmed. I have analyzed last night\'s satellite pass over your 50 ha in Sétif. Vegetation is healthy overall, but parcel C4 shows early water stress. Ask me anything.');
 const ans={
  c4:'Parcel C4 sits on a sandy lens with 22% lower water retention. NDVI dropped 0.07 in 10 days while neighbours held steady — a classic early-stress signature, not disease. Soil moisture at 30 cm reads 14% vs 19% field average.',
  irrigat:'Optimal window: Thursday 04:00–07:00. Rainfall of 8–14 mm is expected Friday, so a light 12 mm irrigation Thursday avoids both stress and waterlogging. Your solar pump reservoir holds enough for 9 mm — I recommend topping up tonight.',
  score:'Yes. If C4 recovers and you log the cover-crop rotation, my projection is +24 points by harvest — moving you from 782 to ~806, which unlocks the 1.5M DZD ceiling and a 12% Murabaha margin.',
  rotat:'Lentils after wheat lifts your OAZIS-Score by ~30 points and cuts nitrogen cost by 18%. Tizi Ouzou cohorts that rotated in 2024 averaged +14.2 Qx/ha residual yield in year 2.',
  default:'Based on Sentinel-2 + SPI for your region: monitor NDVI weekly; light irrigation if it drops below 0.50, and consider rotation if drought patterns persist.'
 };
 const send=()=>{const q=$('#aiIn').value.trim();if(!q)return;push(q,true);$('#aiIn').value='';const t=typing();setTimeout(()=>{t.remove();const k=/c4|stress/i.test(q)?'c4':/irrigat/i.test(q)?'irrigat':/score|improve/i.test(q)?'score':/rotat/i.test(q)?'rotat':'default';push(ans[k]);},850);};
 $('#aiSend').addEventListener('click',send);$('#aiIn').addEventListener('keydown',e=>{if(e.key==='Enter')send();});
 $$('[data-ai]').forEach(b=>b.addEventListener('click',()=>{$('#aiIn').value=b.dataset.ai;send();}));
 setTimeout(()=>{confidenceChart('aiConf');intelReveal('.ih-rise');},80);
}

/* ---------- intelClimate: 6 weather cards + storm tracks + 7-day rain bars ---------- */
function intelClimate(v){
 const wx=[
  {ic:'thermostat',c:'#E8843A',lab:'Temperature',v:'34',u:'°C',bar:'75%',note:'+3° vs 30-yr avg'},
  {ic:'rainy',c:'#94d3c1',lab:'Rainfall · 7d',v:'18',u:'mm',bar:'30%',note:'Below 5-yr norm',rain:true},
  {ic:'humidity_percentage',c:'#6BBF59',lab:'Humidity',v:'42',u:'%',bar:'42%',note:'Stable'},
  {ic:'air',c:'#C9A03D',lab:'Wind',v:'12',u:'m/s',bar:'55%',note:'NE · Sirocco watch'},
  {ic:'water_drop',c:'#E8843A',lab:'Drought risk',v:'62',u:'%',bar:'62%',note:'⚠ M\'Sila stressed'},
  {ic:'flood',c:'#94d3c1',lab:'Flood risk',v:'8',u:'%',bar:'8%',note:'Wadi basins watch'}
 ];
 const poly=algeriaPoly();
 v.innerHTML=head('Intelligence','Climate Command Center',`<span class="chip warn"><span class="material-symbols-outlined">warning</span>2 alerts · ERA5 + ONM Live</span>`)+`
 <div class="glass lg ih-rise">
   <div class="between mb20"><div><div class="eyebrow">VISUAL 04 · CLIMATE COMMAND</div><h3 class="mt8" style="font-size:20px">Atmospheric intelligence — agricultural corridor</h3></div><span class="chip green"><span class="dot live"></span>Live</span></div>
   <div class="grid-6">
     ${wx.map((w,i)=>`<div class="wx-card" style="animation-delay:${(i*0.12).toFixed(2)}s">${w.rain?'<div class="rain-overlay"></div>':''}<div class="lab"><span class="material-symbols-outlined" style="color:${w.c};font-size:17px">${w.ic}</span>${w.lab}</div><div class="v">${w.v}<small> ${w.u}</small></div><div class="bar"><span style="width:${w.bar};background:${w.c}"></span></div><div class="note">${w.note}</div></div>`).join('')}
   </div>
 </div>
 <div class="grid mt20">
   <div class="glass lg c6 ih-rise"><div class="eyebrow">Storm trajectories · next 72h</div><h3 class="mt8 mb20" style="font-size:18px">Two systems tracked</h3>
     <svg viewBox="0 0 600 190" class="ih-storm">
       <polygon points="${poly}" fill="rgba(20,30,27,0.7)" stroke="rgba(148,211,193,0.3)" stroke-width="1" transform="scale(0.62) translate(120 -40)"/>
       <path d="M 30 50 Q 200 12 360 52 T 590 70" fill="none" stroke="#6BBF59" stroke-width="2" stroke-dasharray="7 6" opacity="0.85"/>
       <path d="M 20 110 Q 220 80 420 105 T 590 130" fill="none" stroke="#E8843A" stroke-width="1.8" stroke-dasharray="5 7" opacity="0.7"/>
       <circle cx="360" cy="52" r="7" fill="#6BBF59"><animate attributeName="r" values="7;12;7" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.4;1" dur="1.8s" repeatCount="indefinite"/></circle>
       <circle cx="420" cy="105" r="6" fill="#E8843A"><animate attributeName="r" values="6;11;6" dur="2.1s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0.4;1" dur="2.1s" repeatCount="indefinite"/></circle>
     </svg>
     <div class="flex" style="gap:18px;font-family:'IBM Plex Mono';font-size:11px;color:var(--on-var);margin-top:8px"><span class="text-green">— Atlantic front</span><span class="text-err">— Sirocco wind</span></div>
   </div>
   <div class="glass lg c6 ih-rise"><div class="eyebrow">7-day rainfall forecast</div><h3 class="mt8 mb20" style="font-size:18px">Pilot corridor (mm)</h3>
     <div class="rain-bars">
       ${[[12,'Mon',2],[5,'Tue',1],[0,'Wed',0],[0,'Thu',0],[14,'Fri',8],[18,'Sat',12],[8,'Sun',5]].map(r=>`<div class="col"><div class="v">${r[2]}</div><div class="b" style="height:${Math.max(8,r[2]*7)}px"></div><div class="d">${r[1]}</div></div>`).join('')}
     </div>
   </div>
 </div>
 <div class="grid mt20">
   <div class="glass lg c6 ih-rise"><div class="eyebrow">SPI · 24-week trend</div><h3 class="mt8 mb20" style="font-size:18px">Standardised Precipitation Index</h3><div class="canvas-wrap"><canvas id="cSpi"></canvas></div></div>
   <div class="glass lg c6 ih-rise"><div class="eyebrow">Soil organic matter</div><h3 class="mt8 mb20" style="font-size:18px">Before / after regenerative</h3><div class="canvas-wrap"><canvas id="cSoil"></canvas></div></div>
 </div>`;
 setTimeout(()=>{spiChart('cSpi');soilChart('cSoil');intelReveal('.ih-rise');},80);
}

/* ---------- intelScore: orbiting score ring + yield engine + risk list ---------- */
function intelScore(v){
 const sc=Math.min(100,Math.round(S.score/10));
 const t=tierOf(S.score);
 const comps=[
  ['Agronomy',82,'#6BBF59'],['Climate',74,'#94d3c1'],['Finance',88,'#C9A03D'],['Sustainability',79,'#6BBF59'],['Risk',65,'#E8843A']
 ];
 const threats=[
  ['Drought — Batna sector','HIGH','#E8843A'],
  ['Pest outbreak — locust corridor','MODERATE','#C9A03D'],
  ['Disease — septoria cluster','MODERATE','#C9A03D'],
  ['Flash flood — wadi basins','LOW','#94d3c1'],
  ['Market shock — import duties','WATCH','#6BBF59']
 ];
 v.innerHTML=head('Intelligence · M1','OAZIS Score & Yield Engine',`<span class="chip gold">Tier ${t} · ${sc}/100</span>`)+`
 <div class="grid">
   <div class="glass lg c5 ih-rise" style="display:flex;flex-direction:column">
     <div class="eyebrow">VISUAL 08 · OAZIS SCORE</div>
     <h3 class="mt8" style="font-size:20px">Intelligence Score Ring</h3>
     <div style="flex:1;display:flex;align-items:center;justify-content:center;padding:18px 0">
       <div class="score-stage" id="scoreStage">
         <svg width="300" height="300" viewBox="0 0 300 300">
           <circle cx="150" cy="150" r="118" fill="none" stroke="rgba(148,211,193,0.1)" stroke-width="12"/>
           <defs><linearGradient id="scoreG" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stop-color="#2E7D32"/><stop offset="55%" stop-color="#6BBF59"/><stop offset="100%" stop-color="#C9A03D"/></linearGradient></defs>
           <circle cx="150" cy="150" r="118" fill="none" stroke="url(#scoreG)" stroke-width="12" stroke-linecap="round" transform="rotate(-90 150 150)" stroke-dasharray="743" stroke-dashoffset="${743*(1-sc/100)}" id="scoreArc" style="transition:stroke-dashoffset 1.5s cubic-bezier(.22,1,.36,1);filter:drop-shadow(0 0 8px rgba(107,191,89,0.4))"/>
           <circle cx="150" cy="150" r="98" fill="none" stroke="rgba(148,211,193,0.12)" stroke-width="1" stroke-dasharray="3 6"/>
         </svg>
         <div class="orbits"><span class="o1"></span><span class="o2"></span><span class="o3"></span></div>
         <div class="text"><div class="v" id="scoreV">${sc}</div><div class="of">OF 100 · TIER ${t}</div></div>
       </div>
     </div>
     <div style="display:flex;flex-direction:column;gap:9px">
       ${comps.map(c=>`<div class="flex" style="gap:11px"><div style="width:110px;font-family:'IBM Plex Mono';font-size:11px;color:var(--on-var)">${c[0]}</div><div style="flex:1;height:6px;background:rgba(148,211,193,0.08);border-radius:999px;overflow:hidden"><div style="height:100%;border-radius:999px;background:${c[2]};width:${c[1]}%"></div></div><div style="width:32px;font-family:'IBM Plex Mono';font-size:11.5px;font-weight:600;color:${c[2]};text-align:end">${c[1]}</div></div>`).join('')}
     </div>
     <button class="btn btn-primary full mt20" id="scoreRecalc"><span class="material-symbols-outlined">autorenew</span>Recalculate from latest pass</button>
   </div>

   <div class="glass lg c7 ih-rise" style="display:flex;flex-direction:column">
     <div class="between mb20"><div><div class="eyebrow">VISUAL 07 · PREDICTIVE YIELD ENGINE</div><h3 class="mt8" style="font-size:20px">Ensemble forecast</h3><div class="var sm mt8">Weather · soil · management</div></div><div class="flex" style="gap:7px">${['base','optimistic','drought'].map((s,i)=>`<button class="twin-chip ${i===0?'on':''}" data-scen="${s}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')}</div></div>
     <svg viewBox="0 0 640 230" class="yield-svg" id="yieldSvg">
       <line x1="0" y1="190" x2="640" y2="190" stroke="rgba(148,211,193,0.15)" stroke-width="1"/>
       <line x1="0" y1="120" x2="640" y2="120" stroke="rgba(148,211,193,0.07)" stroke-width="1"/>
       <line x1="0" y1="50" x2="640" y2="50" stroke="rgba(148,211,193,0.07)" stroke-width="1"/>
       <polygon id="yBand" points="0,140 80,135 160,130 240,125 320,115 400,100 480,85 560,70 640,55 640,150 560,150 480,155 400,160 320,165 240,170 160,170 80,175 0,180" fill="rgba(107,191,89,0.12)" style="transition:all .6s ease"/>
       <polyline id="yHist" points="0,160 80,158 160,152 240,148 320,140" fill="none" stroke="rgba(148,211,193,0.5)" stroke-width="2" stroke-dasharray="1400" style="animation:ih-draw 2.2s ease both"/>
       <polyline id="yFore" points="320,140 400,118 480,95 560,80 640,68" fill="none" stroke="#6BBF59" stroke-width="2.6" stroke-dasharray="6 5" style="transition:all .6s ease"/>
       <circle id="yDot" cx="320" cy="140" r="6" fill="#C9A03D"><animate attributeName="r" values="6;10;6" dur="2s" repeatCount="indefinite"/></circle>
       <text x="8" y="44" fill="var(--muted)" font-size="11" font-family="IBM Plex Mono">60 Qx/ha</text>
       <text x="8" y="114" fill="var(--muted)" font-size="11" font-family="IBM Plex Mono">40</text>
       <text x="8" y="184" fill="var(--muted)" font-size="11" font-family="IBM Plex Mono">20</text>
       <text x="320" y="215" fill="#6BBF59" font-size="11" font-family="IBM Plex Mono" text-anchor="middle">TODAY</text>
     </svg>
     <div class="grid mt20" style="gap:14px;border-top:1px solid var(--border);padding-top:16px">
       <div class="c4"><div class="mono" style="font-size:10px;letter-spacing:.12em;color:var(--muted)">EXPECTED HARVEST</div><div class="kpi-value text-green" id="yExp" style="font-size:26px;margin-top:5px">52<small style="font-size:11px;color:var(--muted)"> Qx/ha</small></div></div>
       <div class="c4"><div class="mono" style="font-size:10px;letter-spacing:.12em;color:var(--muted)">CONFIDENCE</div><div class="kpi-value" id="yConf" style="font-size:26px;margin-top:5px">87%</div></div>
       <div class="c4"><div class="mono" style="font-size:10px;letter-spacing:.12em;color:var(--muted)">HARVEST VALUE</div><div class="kpi-value text-gold" id="yVal" style="font-size:26px;margin-top:5px">11.7<small style="font-size:11px;color:var(--muted)"> M DZD</small></div></div>
     </div>
   </div>
 </div>

 <div class="grid mt20">
   <div class="glass lg c5 ih-rise"><div class="eyebrow">Inputs · M1 model</div><h3 class="mt8 mb20" style="font-size:18px">Farm parameters</h3>
     <div class="field"><label>Region</label><select class="input" id="sRegion">${D.regions.slice(0,4).map(r=>`<option ${r===S.region?'selected':''}>${r}</option>`).join('')}</select></div>
     <div class="field"><label>Crop type</label><select class="input" id="sCrop">${D.crops.map(c=>`<option ${c===S.crop?'selected':''}>${c}</option>`).join('')}</select></div>
     <div class="field"><label>Farm size (ha) <span class="fval" id="sHaV">${S.size}</span></label><input type="range" min="1" max="200" value="${S.size}" id="sHa"></div>
     <div class="field"><label>3-yr avg yield (Qx/ha) <span class="fval" id="sYV">${S.yield}</span></label><input type="range" min="0" max="100" value="${S.yield}" id="sY"></div>
     <div class="flex wrap" style="gap:18px;margin:6px 0"><label class="toggle"><input type="checkbox" id="sIrr" ${S.irrigation?'checked':''}><span class="track"></span>Irrigation</label><label class="toggle"><input type="checkbox" id="sRot" ${S.rotation?'checked':''}><span class="track"></span>Crop rotation</label></div>
     <button class="btn btn-gold full mt20" id="sRun"><span class="material-symbols-outlined">refresh</span>Refresh Score</button>
     <div class="glass tight mt20"><div class="between"><span class="var sm">Credit ceiling</span><b id="sCeil">${dzd(ceil(t))}</b></div><div class="between"><span class="var sm">Murabaha margin</span><b id="sMarg">${(margin(t)*100).toFixed(0)}%</b></div><div class="between"><span class="var sm">Takaful premium</span><b>2.0% base</b></div></div>
   </div>
   <div class="glass lg c7 ih-rise"><div class="eyebrow">VISUAL 10 · RISK RADAR</div><h3 class="mt8 mb20" style="font-size:18px">Active threats</h3>
     ${threats.map(th=>`<div class="threat"><span class="pip" style="background:${th[2]}"></span><div class="n">${th[0]}</div><div class="lv" style="color:${th[2]}">${th[1]}</div></div>`).join('')}
     <div class="glass tight mt20"><div class="eyebrow">Risk breakdown</div><div class="mt12">${[['NDVI Plant Health',82],['Water Stress Resistance',68],['Climate Risk Factor',55],['Soil Organic Matter',79]].map(b=>`<div class="bar-row"><span class="l">${b[0]}</span><span class="bar"><span style="width:${b[1]}%"></span></span><span class="v">${b[1]}%</span></div>`).join('')}</div></div>
   </div>
 </div>`;

 // recalculate button — orbits + score animation
 const recalc=()=>{
  const irr=$('#sIrr').checked,rot=$('#sRot').checked,y=+$('#sY').value;
  const ndvi=Math.min(1,0.65+(irr?.1:0)+(rot?.05:0)+y/200),ws=Math.min(1,0.7+(irr?.2:0)),cr=Math.min(1,0.6+y/300),so=Math.min(1,0.7+(rot?.15:0));
  const raw=Math.round(Math.min(1000,(ndvi*.35+ws*.25+cr*.2+so*.2)*1000));
  S.score=raw;S.region=$('#sRegion').value;S.crop=$('#sCrop').value;S.size=+$('#sHa').value;S.yield=y;S.irrigation=irr;S.rotation=rot;persist();
  const t=tierOf(raw),sc=Math.min(100,Math.round(raw/10));
  const arc=$('#scoreArc');if(arc)arc.style.strokeDashoffset=(743*(1-sc/100));
  // animate number
  const sv=$('#scoreV'),start=+sv.textContent||0,t0=performance.now();
  (function step(t){const k=Math.min(1,(t-t0)/1200),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;sv.textContent=Math.round(start+(sc-start)*e);if(k<1)requestAnimationFrame(step);})(t0);
  $('#sCeil').textContent=dzd(ceil(t));$('#sMarg').textContent=(margin(t)*100).toFixed(0)+'%';
  toast('Score recalculated','OAZIS-Score '+raw+' · Tier '+t);
 };
 const sync=()=>{$('#sHaV').textContent=$('#sHa').value;$('#sYV').textContent=$('#sY').value;};
 $('#sHa').addEventListener('input',sync);$('#sY').addEventListener('input',sync);
 $('#sRun').addEventListener('click',recalc);$('#scoreRecalc').addEventListener('click',recalc);
 // yield scenarios
 const scen={base:{fore:'320,140 400,118 480,95 560,80 640,68',exp:'52',conf:'87%',val:'11.7',col:'#6BBF59'},optimistic:{fore:'320,140 400,110 480,80 560,55 640,32',exp:'62',conf:'74%',val:'14.0',col:'#C9A03D'},drought:{fore:'320,140 400,135 480,140 560,150 640,162',exp:'34',conf:'82%',val:'7.6',col:'#E8843A'}};
 $$('[data-scen]').forEach(b=>b.addEventListener('click',()=>{
  $$('[data-scen]').forEach(x=>x.classList.toggle('on',x===b));
  const s=scen[b.dataset.scen];
  $('#yFore').setAttribute('points',s.fore);$('#yFore').setAttribute('stroke',s.col);
  $('#yExp').innerHTML=s.exp+'<small style="font-size:11px;color:var(--muted)"> Qx/ha</small>';$('#yExp').style.color=s.col;
  $('#yConf').textContent=s.conf;$('#yVal').innerHTML=s.val+'<small style="font-size:11px;color:var(--muted)"> M DZD</small>';
 }));
 setTimeout(()=>intelReveal('.ih-rise'),80);
}

/* ---------- CAPITAL ---------- */
RENDER.capital=(sub,v)=>({dashboard:capDash,crowdfunding:capCrowd,salam:capSalam,murabaha:capMurabaha,scf:capSCF,wrf:capWRF}[sub]||capDash)(v);

function capDash(v){
 v.innerHTML=head('Capital','Financial Engine',`<span class="chip green">Mudaraba</span><span class="chip gold">Murabaha</span><span class="chip teal">Salam</span><span class="chip">WRF · SCF</span>`)+`
 <div class="grid">
  ${kpi('Capital Deployed','450M','DZD · 30-day')}
  ${kpi('Active Contracts','2,148','All instruments')}
  ${kpi('Avg. IRR','13.4%','+0.8% MoM','up')}
  ${kpi('NPL Ratio','1.8%','below sector avg')}
  <div class="glass lg c8"><div class="between mb12"><div><div class="eyebrow">Marketplace</div><h3 class="mt8">Mudaraba opportunities</h3></div></div><div id="cdProjects">${D.mudaraba.map(projectCard).join('')}</div></div>
  <div class="glass lg c4"><div class="eyebrow">Profit split</div><h3 class="mt8 mb20">Mudaraba 40/45/15</h3><div class="canvas-wrap" style="height:200px"><canvas id="cdDonut"></canvas></div><div class="legend"><span><span class="sw" style="background:#94d3c1"></span>Investor 40%</span><span><span class="sw" style="background:#2E7D32"></span>Farmer 45%</span><span><span class="sw" style="background:#C9A03D"></span>OAZIS 15%</span></div></div>
  <div class="glass lg c12"><div class="eyebrow">Activity feed</div><h3 class="mt8 mb20">Settlements · last 24h</h3>
   <table class="tbl"><thead><tr><th>Time</th><th>Instrument</th><th>Counterparty</th><th>Amount</th><th>Status</th><th>Hash</th></tr></thead><tbody>${D.activity.map(a=>`<tr><td class="hash">${a.t}</td><td>${a.i}</td><td>${a.cp}</td><td>${a.a}</td><td><span class="status ${a.s==='Payout'?'warn':'ok'}">${a.s}</span></td><td class="hash">${a.h}</td></tr>`).join('')}</tbody></table></div>
 </div>`;
 bindInvest('#cdProjects');setTimeout(()=>donutChart('cdDonut'),60);
}
function capCrowd(v){
 v.innerHTML=head('Capital · M5','Crowdfunding · Mudaraba',`<span class="chip teal">3 active</span>`)+`
 <div class="grid">
  <div class="glass lg c8"><div class="eyebrow">Open projects</div><h3 class="mt8 mb20">Profit-sharing</h3><div id="ccProjects">${D.mudaraba.map(projectCard).join('')}</div></div>
  <div class="glass lg c4"><div class="eyebrow">Portfolio</div><h3 class="mt8 mb20">Summary</h3>
   <div class="glass tight mb12"><div class="kpi-label">Total invested</div><div class="kpi-value" style="font-size:24px">${fmt(S.portfolio.invested)} DZD</div></div>
   <div class="grid" style="gap:10px"><div class="glass tight c6"><div class="kpi-label">Active</div><b>${S.portfolio.projects}</b></div><div class="glass tight c6"><div class="kpi-label">IRR</div><b>${S.portfolio.irr.toFixed(1)}%</b></div></div>
   <h4 class="mt20 mb12" style="font-size:14px">Monte Carlo</h4><div class="canvas-wrap" style="height:180px"><canvas id="ccMonte"></canvas></div></div>
 </div>`;
 bindInvest('#ccProjects');setTimeout(()=>monteChart('ccMonte'),60);
}
function capSalam(v){
 v.innerHTML=head('Capital · M3','Salam Financing',`<span class="chip teal">Forward purchase</span>`)+`
 <div class="grid">
  <div class="glass lg c5"><div class="eyebrow">Calculator</div><h3 class="mt8 mb20">Immediate liquidity</h3>
   <div class="field"><label>Hectares <span class="fval" id="slHaV">40</span></label><input type="range" min="1" max="200" value="40" id="slHa"></div>
   <div class="field"><label>Expected yield (Qx/ha) <span class="fval" id="slYV">45</span></label><input type="range" min="10" max="100" value="45" id="slY"></div>
   <div class="field"><label>Liquidity discount % <span class="fval" id="slDV">8</span></label><input type="range" min="5" max="15" value="8" id="slD"></div>
   <div class="glass tight"><div class="between"><span class="var sm">OAIC floor</span><b>4,500 DZD/Qx</b></div><div class="between"><span class="var sm">Immediate liquidity</span><b class="text-gold" id="slLiq">—</b></div><div class="between"><span class="var sm">Projected IRR</span><b id="slIRR">—</b></div></div>
   <button class="btn btn-gold full mt20" onclick="downloadPDF('Salam-Contract')"><span class="material-symbols-outlined">draft</span>Initiate Salam</button></div>
  <div class="glass lg c7"><div class="eyebrow">Timeline</div><h3 class="mt8 mb20">Cash today → settlement</h3>
   <div class="flow"><div class="node active"><span class="material-symbols-outlined">payments</span><div class="t">Cash Today</div></div><span class="arrow">→</span><div class="node"><span class="material-symbols-outlined">eco</span><div class="t">Growing</div></div><span class="arrow">→</span><div class="node"><span class="material-symbols-outlined">agriculture</span><div class="t">Harvest</div></div><span class="arrow">→</span><div class="node"><span class="material-symbols-outlined">verified</span><div class="t">Settlement</div></div></div>
   <h4 class="mt28 mb12" style="font-size:14px">Active Salam contracts</h4>
   <table class="tbl"><thead><tr><th>Farmer</th><th>Region</th><th>Volume</th><th>IRR</th><th>Status</th></tr></thead><tbody>
    <tr><td>F-1042</td><td>Sétif</td><td>1,800 Qx</td><td>14.4%</td><td><span class="status ok">Active</span></td></tr>
    <tr><td>F-1187</td><td>Tiaret</td><td>1,064 Qx</td><td>16.0%</td><td><span class="status warn">Pending harvest</span></td></tr>
    <tr><td>F-1255</td><td>Annaba</td><td>1,920 Qx</td><td>17.6%</td><td><span class="status ok">Funded</span></td></tr></tbody></table></div>
 </div>`;
 const ha=$('#slHa'),y=$('#slY'),d=$('#slD'),rec=()=>{$('#slHaV').textContent=ha.value;$('#slYV').textContent=y.value;$('#slDV').textContent=d.value;
  const liq=(+ha.value*+y.value)*(D.costs.oaic*(1-(+d.value)/100)),irr=12+(+d.value-5)*0.8;$('#slLiq').textContent=dzd(liq);$('#slIRR').textContent=irr.toFixed(1)+'%';};
 [ha,y,d].forEach(e=>e.addEventListener('input',rec));rec();
}
function capMurabaha(v){
 v.innerHTML=head('Capital · M3','BNPL · Murabaha',`<span class="chip gold">Cost-plus deferred</span>`)+`
 <div class="grid">
  <div class="glass lg c6"><div class="eyebrow">Input package</div><h3 class="mt8 mb20">Calculator</h3>
   <div class="field"><label>Hectares <span class="fval" id="muHaV">40</span></label><input type="range" min="1" max="200" value="40" id="muHa"></div>
   <div class="grid" style="gap:10px"><div class="glass tight c4"><div class="mono xs">Seeds</div><b>17,000/ha</b></div><div class="glass tight c4"><div class="mono xs">Fertiliser</div><b>18,810/ha</b></div><div class="glass tight c4"><div class="mono xs">Labour</div><b>8,680/ha</b></div></div>
   <div class="glass tight mt12"><div class="between"><span class="var sm">Base cost</span><b id="muBase">—</b></div><div class="between"><span class="var sm">Margin (12%)</span><b id="muMa">—</b></div><div class="between"><span class="var sm">Takaful (2%)</span><b id="muTa">—</b></div><div class="between" style="border-top:1px dashed var(--border);padding-top:8px;margin-top:6px"><b>Deferred price</b><b class="text-gold" id="muTot">—</b></div></div>
   <button class="btn btn-gold full mt20" onclick="downloadPDF('Murabaha-Contract')"><span class="material-symbols-outlined">download</span>Generate Contract</button></div>
  <div class="glass lg c6"><div class="eyebrow">Repayment flow</div><h3 class="mt8 mb20">Input → repayment</h3>
   <div class="flow"><div class="node active"><span class="material-symbols-outlined">local_shipping</span><div class="t">15 Mar · Delivery</div></div><span class="arrow">→</span><div class="node"><span class="material-symbols-outlined">eco</span><div class="t">Growth</div></div><span class="arrow">→</span><div class="node"><span class="material-symbols-outlined">agriculture</span><div class="t">15 Oct · Harvest</div></div><span class="arrow">→</span><div class="node"><span class="material-symbols-outlined">payments</span><div class="t">Repayment</div></div></div>
   <h4 class="mt28 mb12" style="font-size:14px">Active contracts</h4><table class="tbl"><thead><tr><th>ID</th><th>Farmer</th><th>Deferred</th><th>Status</th></tr></thead><tbody><tr><td class="hash">MB-3201</td><td>F-1042</td><td>1,930,800 DZD</td><td><span class="status ok">On track</span></td></tr><tr><td class="hash">MB-3208</td><td>F-1187</td><td>1,288,000 DZD</td><td><span class="status warn">Grace period</span></td></tr></tbody></table></div>
 </div>`;
 const ha=$('#muHa'),rec=()=>{const h=+ha.value,base=h*(D.costs.seed+D.costs.fert+D.costs.labour),m=base*.12,tk=base*.02;$('#muHaV').textContent=h;$('#muBase').textContent=dzd(base);$('#muMa').textContent=dzd(m);$('#muTa').textContent=dzd(tk);$('#muTot').textContent=dzd(base+m+tk);};ha.addEventListener('input',rec);rec();
}
function capSCF(v){
 v.innerHTML=head('Capital · M7','Supply Chain Finance',`<span class="chip teal">B2B working capital</span>`)+`
 <div class="grid">
  <div class="glass lg c4"><div class="eyebrow">Distributor</div><h3 class="mt8 mb20">Credit line</h3>${gauge('scfGauge',840)}<div class="center mt12"><span class="chip tier-A">Tier A+</span></div><div class="between mt20"><span class="var sm">Limit</span><b>20M DZD</b></div><div class="between"><span class="var sm">Used</span><b>9M (45%)</b></div><div class="progress mt12"><span style="width:45%"></span></div></div>
  <div class="glass lg c8"><div class="eyebrow">Invoice financing</div><h3 class="mt8 mb20">Open invoices</h3>
   <table class="tbl"><thead><tr><th>Invoice</th><th>Group</th><th>Commodity</th><th>Value</th><th>Status</th><th></th></tr></thead><tbody>${D.invoices.map(i=>`<tr><td class="hash">${i.id}</td><td>${i.grp}</td><td>${i.com}</td><td>${i.val} DZD</td><td><span class="status ${i.status==='Verified'?'ok':'muted'}">${i.status}</span></td><td>${i.adv!=='—'?`<button class="btn btn-ghost btn-sm" onclick="toast('Advance','${i.adv} advance settles in 24h.')">Request ${i.adv}</button>`:'<button class="btn btn-ghost btn-sm">Details</button>'}</td></tr>`).join('')}</tbody></table></div>
  <div class="glass lg c7"><div class="eyebrow">Liquidity forecast</div><h3 class="mt8 mb20">12-month heatmap</h3><div class="canvas-wrap" style="height:200px"><canvas id="scfLiq"></canvas></div></div>
  <div class="glass lg c5"><div class="eyebrow">Supply chain</div><h3 class="mt8 mb20">14 convoys in transit</h3>
   <div class="supply"><div class="p"></div><div class="p p2"></div><div class="p p3"></div><div class="stage"><span class="material-symbols-outlined">factory</span>Manufacturer</div><div class="stage"><span class="material-symbols-outlined">warehouse</span>CCLS Center</div><div class="stage"><span class="material-symbols-outlined">store</span>OAIC Delivery</div></div>
   <button class="btn btn-gold full mt20" onclick="downloadPDF('B2B-SCF-Contract')"><span class="material-symbols-outlined">draft</span>Generate B2B Contract</button></div>
 </div>`;
 setTimeout(()=>{liqChart('scfLiq');animGauge('scfGauge',840);},60);
}
function capWRF(v){
 v.innerHTML=head('Capital · M2','Warehouse Receipts',`<span class="chip gold">Law 25-10 · Permissioned DLT</span>`)+`
 <div class="grid">
  <div class="glass lg c5"><div class="eyebrow">Deposit grain</div><h3 class="mt8 mb20">Valuation</h3>
   <div class="field"><label>Grain type</label><select class="input" id="wGrain"><option>Durum wheat</option><option>Bread wheat</option><option>Barley</option></select></div>
   <div class="field"><label>Quantity (Qx) <span class="fval" id="wQV">5,000</span></label><input type="range" min="500" max="20000" step="100" value="5000" id="wQty"></div>
   <div class="grid" style="gap:10px"><div class="glass tight c4"><div class="mono xs">Moisture</div><b>13.8%</b></div><div class="glass tight c4"><div class="mono xs">Protein</div><b>12.2%</b></div><div class="glass tight c4"><div class="mono xs">Test wt</div><b>78 kg/hl</b></div></div>
   <div class="glass tight mt12"><div class="between"><span class="var sm">Estimated value</span><b id="wEst">22,500,000 DZD</b></div><div class="between"><span class="var sm">Risk haircut</span><b>30%</b></div><div class="between"><span class="var sm">Available credit (70% LTV)</span><b class="text-gold" id="wCred">11,025,000 DZD</b></div></div>
   <button class="btn btn-primary full mt20" id="wIssue"><span class="material-symbols-outlined">token</span>Issue WRF Token</button></div>
  <div class="glass lg c7"><div class="between mb12"><div><div class="eyebrow">OAIC price</div><h3 class="mt8">Live · 6,000 DZD/Qx · +2.4%</h3></div><span class="chip gold">Trending</span></div>
   <div class="canvas-wrap" style="height:190px"><canvas id="wOaic"></canvas></div>
   <h4 class="mt20 mb12" style="font-size:14px">DLT Token Registry</h4><table class="tbl"><thead><tr><th>Receipt</th><th>Hash</th><th>Status</th><th>Value</th></tr></thead><tbody id="wTable"></tbody></table>
   <div class="mt12 var xs">Art. 388 Commercial Code · permissioned DLT, no cryptocurrency.</div></div>
 </div>`;
 const tbl=()=>$('#wTable').innerHTML=S.wrf.map(t=>`<tr><td class="hash">${t.id}</td><td class="hash">${t.hash}</td><td><span class="status ${t.status==='ACTIVE'?'ok':'muted'}">${t.status}</span></td><td>${fmt(t.value)} DZD</td></tr>`).join('');
 tbl();$('#wQty').addEventListener('input',e=>{const q=+e.target.value,val=q*4500;$('#wQV').textContent=fmt(q);$('#wEst').textContent=fmt(val)+' DZD';$('#wCred').textContent=fmt(Math.round(val*0.7*0.7))+' DZD';});
 $('#wIssue').addEventListener('click',()=>{const reg=(S.region||'SETIF').toUpperCase().slice(0,6);const id='WRF-'+reg+'-2026-'+String.fromCharCode(rand(69,90));const q=+$('#wQty').value;S.wrf.unshift({id,hash:sha(),status:'ACTIVE',value:q*4500,grain:$('#wGrain').value,qty:q});persist();tbl();toast('WRF issued','Token '+id+' registered on permissioned DLT.');});
 setTimeout(()=>oaicChart('wOaic'),60);
}

/* ---------- OS / OPERATIONS ---------- */
RENDER.os=(sub,v)=>({dashboard:osDash,warehouses:osWarehouses,transport:osTransport,terminal:osTerminal,shortcuts:osShortcuts,settings:osSettings}[sub]||osDash)(v);

function osDash(v){
 v.innerHTML=head('Operations','Command Dashboard',`<span class="chip teal"><span class="dot live"></span>Live ops</span>`)+`
 <div class="grid">
  ${kpi('Warehouses Online','3 / 3','all healthy')}
  ${kpi('Active Shipments','14','grain convoys')}
  ${kpi('Inventory Value','312M','DZD')}
  ${kpi('Delivery Rate','98.4%','on-time','up')}
  <div class="glass lg c8"><div class="eyebrow">Fleet map</div><h3 class="mt8 mb20">Warehouse & convoy markers</h3>
   <div class="map"><div class="pin" style="top:30%;left:30%"></div><div class="lbl" style="top:36%;left:32%">Sétif Silo</div><div class="pin gold" style="top:48%;left:46%"></div><div class="lbl" style="top:54%;left:48%">Tiaret Regional</div><div class="pin warn" style="top:18%;left:60%"></div><div class="lbl" style="top:24%;left:62%">Annaba · 91%</div><div class="pin" style="top:58%;left:38%"></div><div class="lbl" style="top:64%;left:40%">Convoy #7</div></div></div>
  <div class="glass lg c4"><div class="eyebrow">Shipment status</div><h3 class="mt8 mb20">Live</h3><div class="canvas-wrap" style="height:200px"><canvas id="osDonut"></canvas></div><div class="legend"><span><span class="sw" style="background:#6BBF59"></span>In transit</span><span><span class="sw" style="background:#C9A03D"></span>Loading</span><span><span class="sw" style="background:#94d3c1"></span>Delivered</span></div></div>
 </div>`;
 setTimeout(()=>{const ctx=$('#osDonut');if(ctx&&window.Chart){killCh('osDonut');CH['osDonut']=new Chart(ctx,{type:'doughnut',data:{labels:['In transit','Loading','Delivered'],datasets:[{data:[14,5,28],backgroundColor:[CL.green,CL.gold,CL.teal],borderWidth:0,hoverOffset:8}]},options:baseOpts({cutout:'70%'})});}},60);
}
function osWarehouses(v){
 v.innerHTML=head('Operations','Warehouses',`<span class="chip teal">Digital twins</span>`)+`
 <div class="card-grid mb20">${D.warehouses.map(w=>`<div class="glass"><div class="between mb12"><b>${w.n}</b><span class="status ${w.st==='online'?'ok':'warn'}">${w.st}</span></div><div class="var sm">Capacity ${w.cap}</div><div class="between mt12"><span class="var sm">Fill level</span><b>${w.fill}%</b></div><div class="progress mt8"><span style="width:${w.fill}%"></span></div></div>`).join('')}</div>
 <div class="glass lg"><div class="eyebrow">3D intelligent warehouse</div><h3 class="mt8 mb20">Sétif Central · cross-section</h3>
  <div class="map" style="height:280px"><div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center"><span class="material-symbols-outlined" style="font-size:60px;color:var(--green-soft)">warehouse</span><div class="var sm mt8">Commodity layer digital twin · 78% filled</div></div></div>
  <div class="grid mt20" style="gap:12px">${[['Durum wheat','24,000 Qx','78%'],['Bread wheat','9,200 Qx','54%'],['Barley','3,100 Qx','31%']].map(c=>`<div class="glass tight c4"><div class="eyebrow">${c[0]}</div><b>${c[1]}</b><div class="progress mt8"><span style="width:${c[2]}"></span></div></div>`).join('')}</div></div>`;
}
function osTransport(v){
 v.innerHTML=head('Operations','Transportation',`<span class="chip teal">Route optimisation</span>`)+`
 <div class="grid">
  <div class="glass lg c7"><div class="eyebrow">Logistics network</div><h3 class="mt8 mb20">Farm → Warehouse → Hub → Retail</h3>
   <div class="supply"><div class="p"></div><div class="p p2"></div><div class="p p3"></div><div class="stage"><span class="material-symbols-outlined">agriculture</span>Farm</div><div class="stage"><span class="material-symbols-outlined">warehouse</span>Warehouse</div><div class="stage"><span class="material-symbols-outlined">hub</span>Hub</div><div class="stage"><span class="material-symbols-outlined">store</span>Retail</div></div>
   <h4 class="mt28 mb12" style="font-size:14px">Active vehicles</h4>${[['Convoy #7','Sétif → Annaba','On time'],['Convoy #11','Tiaret → Hub','Delayed 40m'],['Convoy #14','Blida → Retail','On time']].map(c=>`<div class="switch-row"><div><b>${c[0]}</b><div class="var sm">${c[1]}</div></div><span class="status ${c[2].includes('Delayed')?'warn':'ok'}">${c[2]}</span></div>`).join('')}</div>
  <div class="glass lg c5"><div class="eyebrow">Predictive delay</div><h3 class="mt8 mb20">Weather impact</h3>
   <div class="field"><label>Weather severity <span class="fval" id="wxV">Low</span></label><input type="range" min="0" max="100" value="20" id="wx"></div>
   <div class="glass tight"><div class="between"><span class="var sm">Predicted delay</span><b id="wxDelay" style="font-size:18px">+12 min</b></div><div class="between"><span class="var sm">Affected convoys</span><b id="wxAff">2</b></div></div>
   <button class="btn btn-gold full mt20" onclick="toast('Re-routing','Optimised routes dispatched to 14 convoys.')"><span class="material-symbols-outlined">route</span>Optimise Routes</button></div>
 </div>`;
 const wx=$('#wx');wx.addEventListener('input',()=>{const v2=+wx.value;$('#wxV').textContent=v2<33?'Low':v2<66?'Moderate':'Severe';$('#wxDelay').textContent='+'+Math.round(12+v2*1.8)+' min';$('#wxAff').textContent=Math.round(2+v2/20);});
}
function osTerminal(v){
 v.innerHTML=head('Operations','Command Terminal',`<span class="chip teal"><span class="dot live"></span>Operator console</span><button class="btn btn-ghost btn-sm" id="osClear"><span class="material-symbols-outlined">delete</span>Clear</button>`)+`
 <div class="grid">
  <div class="glass lg c8"><div class="between mb12"><div class="flex"><span style="width:12px;height:12px;border-radius:50%;background:#ff5f57"></span><span style="width:12px;height:12px;border-radius:50%;background:#febc2e"></span><span style="width:12px;height:12px;border-radius:50%;background:#28c840"></span><span class="mono sm" style="margin-left:8px">oazis@control · ~/operations</span></div><span class="chip green">Connected</span></div>
   <div id="term" class="terminal"></div><div class="flex mt12"><span class="mono text-gold">~ $</span><input id="cmd" class="input mono" placeholder="try: score sétif 40 | drought-sim | wrf-issue | help" style="font-size:13px"></div></div>
  <div class="glass lg c4"><div class="eyebrow">Quick actions</div><h3 class="mt8 mb20">One-click ops</h3>
   <div class="grid" style="gap:12px">${[['speed','M1','Run Score','score sétif 40 wheat'],['shield','M4','Drought Sim','drought-sim'],['warehouse','M2','Issue WRF','wrf-issue 5000 durum'],['payments','PAY','BaridiPay','payout 450000 baridipay']].map(b=>`<button class="glass tight c6" style="cursor:pointer" onclick="execCmd('${b[3]}')"><span class="material-symbols-outlined text-green" style="font-size:22px">${b[0]}</span><div class="mono xs mt8">${b[1]}</div><div class="b sm">${b[2]}</div></button>`).join('')}</div></div>
 </div>`;
 const term=$('#term'),banner=['<span class="p">▲ OAZIS Operating System</span> <span class="s">v2.0.0</span>','Connected to <span class="s">DLT-Algeria</span> · <span class="s">Sentinel-2</span> · <span class="s">BaridiPay</span>','Type <span class="s">help</span> for commands. <span class="s">⌘K</span> for palette.',''];
 banner.forEach(l=>logTerm(l));$('#cmd').addEventListener('keydown',e=>{if(e.key==='Enter'){const x=e.target.value;e.target.value='';execCmd(x);}});
 $('#osClear').addEventListener('click',()=>{term.innerHTML='';banner.forEach(l=>logTerm(l));});
}
function osShortcuts(v){
 v.innerHTML=head('Operations','Shortcuts')+`
 <div class="grid">
  <div class="glass lg c6"><div class="eyebrow">Keyboard</div><h3 class="mt8 mb20">Shortcuts</h3>
   ${[['Command palette','⌘ K'],['Go to Score','G 1'],['Go to Takaful','G 4'],['Simulate drought','D'],['Toggle role','R']].map(s=>`<div class="shortcut"><span>${s[0]}</span><span>${s[1].split(' ').map(k=>'<span class="kbd">'+k+'</span>').join('')}</span></div>`).join('')}</div>
  <div class="glass lg c6"><div class="eyebrow">Modules</div><h3 class="mt8 mb20">Quick access</h3>
   <div class="grid" style="gap:12px">${[['speed','M1 Score','#intelligence/score'],['warehouse','M2 WRF','#capital/wrf'],['request_quote','M3 Murabaha','#capital/murabaha'],['shield','M4 Takaful','#platform/agronomist'],['groups','M5 Mudaraba','#capital/crowdfunding'],['terrain','M9 LAND','#platform/land']].map(m=>`<a class="glass tight c6" href="${m[2]}"><span class="material-symbols-outlined text-green">${m[0]}</span><div class="b sm mt8">${m[1]}</div></a>`).join('')}</div></div>
 </div>`;
}
function osSettings(v){
 v.innerHTML=head('Operations','Settings')+`
 <div class="grid"><div class="glass lg c6"><div class="eyebrow">Theme</div><h3 class="mt8 mb20">Appearance</h3>
   ${['OAZIS Dark','Emerald Logistics','Executive Gold','Mission Control'].map((t,i)=>`<div class="switch-row"><div>${t}</div><label class="toggle"><input type="radio" name="theme" ${i===0?'checked':''} ${i===0?'':'disabled'}><span class="track"></span></label></div>`).join('')}
   <p class="var sm mt12">Active theme: <b class="text-gold">OAZIS Dark</b> (deep green + gold).</p></div>
  <div class="glass lg c6"><div class="eyebrow">Logistics rules</div><h3 class="mt8 mb20">Thresholds</h3>
   <div class="field"><label>Low-stock alert (%) <span class="fval">20%</span></label><input type="range" min="5" max="50" value="20"></div>
   <div class="field"><label>Delay alert (min) <span class="fval">30</span></label><input type="range" min="10" max="120" value="30"></div>
   <button class="btn btn-primary full mt12" onclick="toast('Saved','Logistics rules updated.')">Save rules</button></div></div>`;
}

/* terminal engine */
function logTerm(html){const t=$('#term');if(!t)return;const d=document.createElement('div');d.className='ln';d.innerHTML=html;t.appendChild(d);t.scrollTop=t.scrollHeight;}
window.execCmd=raw=>{if(!raw)return;if(!$('#term')){location.hash='#os/terminal';setTimeout(()=>execCmd(raw),300);return;}logTerm('<span class="p">~ $</span> '+raw);const[c,...a]=raw.trim().split(/\s+/);
 switch((c||'').toLowerCase()){
  case 'help':logTerm('Commands: <span class="s">score [region] [ha] [crop]</span> · <span class="s">drought-sim</span> · <span class="s">wrf-issue [qty] [grain]</span> · <span class="s">payout [amt] [rail]</span> · <span class="s">role [name]</span> · <span class="s">clear</span>');break;
  case 'score':{const sc=rand(500,950);S.score=sc;persist();logTerm('Scoring <span class="s">'+(a[0]||'Sétif')+'</span> · '+(a[1]||40)+' ha · '+(a.slice(2).join(' ')||'wheat'));logTerm('OAZIS-Score = <span class="p">'+sc+'</span> · Tier <span class="p">'+tierOf(sc)+'</span> · Ceiling <span class="p">'+fmt(ceil(tierOf(sc)))+' DZD</span>');toast('Score computed','OAZIS-Score '+sc+' · Tier '+tierOf(sc));break;}
  case 'drought-sim':logTerm('NDVI dropped to <span class="p">0.32</span> — TRIGGER met.');logTerm('Payout <span class="p">450,000 DZD</span> queued via BaridiPay.');toast('Drought trigger','Payout of 450,000 DZD via BaridiPay.','warn');break;
  case 'wrf-issue':{const q=+a[0]||5000,g=a.slice(1).join(' ')||'Durum wheat',id='WRF-'+Math.random().toString(36).slice(2,5).toUpperCase();S.wrf.unshift({id,hash:sha(),status:'ACTIVE',value:q*4500,grain:g,qty:q});persist();logTerm('Token <span class="s">'+id+'</span> issued · value <span class="p">'+fmt(q*4500)+' DZD</span>');toast('WRF issued','Token '+id+' registered.');break;}
  case 'payout':{const amt=+a[0]||450000,rail=a[1]||'baridipay';logTerm('Payout <span class="p">'+fmt(amt)+' DZD</span> via <span class="s">'+rail+'</span> · settled 1.2s.');toast('Payout settled',fmt(amt)+' DZD via '+rail);break;}
  case 'role':if(a[0]&&Roles[a[0]]){setRole(a[0]);logTerm('Role → <span class="p">'+a[0]+'</span>');}else logTerm('Usage: role [farmer|distributor|agronomist|admin|investor]');break;
  case 'clear':$('#term').innerHTML='';break;
  default:logTerm('Unknown command. Try <span class="s">help</span>.');}
};

/* ---------- KNOWLEDGE ---------- */
RENDER.knowledge=(sub,v)=>({dashboard:knDash,workshops:knWorkshops,learning:knLearning,news:knNews,community:knCommunity,settings:knSettings}[sub]||knDash)(v);

function knDash(v){
 v.innerHTML=head('Knowledge','Community & Learning',`<span class="chip"><span class="dot live"></span>124 online</span><span class="chip green">8 experts</span>`)+`
 <div class="grid">
  <div class="glass lg c8"><div class="eyebrow">Upcoming workshops</div><h3 class="mt8 mb20">This month</h3><div class="card-grid">${D.workshops.map(w=>`<div class="media"><div class="top"><span class="tag">${w.tag}</span>${w.t.split(' ').map(s=>s[0]).slice(0,3).join('')}</div><div class="body"><h4>${w.t}</h4><p>${w.by}</p><div class="meta"><span>${w.d}</span><span>${w.dur}</span></div></div></div>`).join('')}</div></div>
  <div class="glass lg c4"><div class="eyebrow">Community stats</div><h3 class="mt8 mb20">Pulse</h3>
   ${kpi('Members','','active','',2840).replace('glass c3','glass tight mb12')}
   ${kpi('Discussions','','this week','',186).replace('glass c3','glass tight mb12')}
   <div class="glass tight"><div class="eyebrow">Top contributors</div><div class="avatar-row mt12">${['AB','MK','OL','YN','SR','FH'].map(x=>`<span class="avatar">${x}</span>`).join('')}</div></div></div>
 </div>`;
}
function knWorkshops(v){v.innerHTML=head('Knowledge','Workshops')+`<div class="card-grid">${D.workshops.map(w=>`<div class="media"><div class="top"><span class="tag">${w.tag}</span>${w.t.split(' ').map(s=>s[0]).slice(0,3).join('')}</div><div class="body"><h4>${w.t}</h4><p>${w.by}</p><div class="meta"><span>${w.d}</span><span>${w.dur}</span></div><button class="btn btn-primary btn-sm full mt12" onclick="toast('Registered','You are signed up.')">Register</button></div></div>`).join('')}</div>`;}
function knLearning(v){
 v.innerHTML=head('Knowledge','Learning Resources')+`<div class="tabs" id="lnTabs"><div class="tab active" data-t="c">Courses</div><div class="tab" data-t="a">Articles</div><div class="tab" data-t="v">Videos</div></div>
  <div id="lnC" class="card-grid">${D.courses.map(c=>`<div class="glass"><b>${c.t}</b><div class="var sm">${c.lv}</div><div class="progress mt12"><span style="width:${c.p}%"></span></div><div class="between mt12"><span class="var sm">${c.p}% complete</span><button class="btn btn-ghost btn-sm" onclick="toast('Course','Resuming…')">${c.p>0?'Continue':'Start'}</button></div></div>`).join('')}</div>
  <div id="lnA" class="card-grid" style="display:none">${D.articles.map(a=>`<div class="glass"><b>${a.t}</b><p class="var sm mt8">${a.s}</p><div class="between mt12"><span class="var sm">${a.r}</span><button class="btn btn-ghost btn-sm" onclick='openArticle(${JSON.stringify(a)})'>Read more</button></div></div>`).join('')}</div>
  <div id="lnV" class="card-grid" style="display:none">${D.videos.map(vd=>`<div class="glass"><div class="thumb" style="height:120px"><span class="material-symbols-outlined" style="font-size:40px">play_circle</span></div><div class="between mt12"><div><b>${vd.t}</b><div class="var sm">${vd.d}</div></div><button class="btn btn-ghost btn-sm" onclick="toast('Player','Opening video…')">Watch</button></div></div>`).join('')}</div>`;
 $$('#lnTabs .tab').forEach(t=>t.addEventListener('click',()=>{$$('#lnTabs .tab').forEach(x=>x.classList.toggle('active',x===t));$('#lnC').style.display=t.dataset.t==='c'?'grid':'none';$('#lnA').style.display=t.dataset.t==='a'?'grid':'none';$('#lnV').style.display=t.dataset.t==='v'?'grid':'none';}));
}
function knNews(v){v.innerHTML=head('Knowledge','News Feed')+`<div class="grid">${D.news.map(n=>`<div class="glass lg c6"><div class="mono xs text-gold">${n.d} · ${n.src}</div><h3 class="mt8 mb8">${n.h}</h3><p class="var sm">${n.s}</p><button class="btn btn-ghost btn-sm mt12" onclick='openNews(${JSON.stringify(n)})'>Read more</button></div>`).join('')}</div>`;}
function knCommunity(v){
 v.innerHTML=head('Knowledge','Community')+`
 <div class="grid">
  <div class="glass lg c8"><div class="between mb12"><div><div class="eyebrow">Forum</div><h3 class="mt8">Recent topics</h3></div><button class="btn btn-primary btn-sm" onclick="openForum()"><span class="material-symbols-outlined">add</span>Start a discussion</button></div>
   <table class="tbl"><thead><tr><th>Topic</th><th>Author</th><th>Replies</th><th>Last</th><th>Tag</th></tr></thead><tbody>${D.forum.map(f=>`<tr><td><b>${f.t}</b></td><td>${f.a}</td><td>${f.r}</td><td>${f.l}</td><td><span class="chip">${f.tag}</span></td></tr>`).join('')}</tbody></table></div>
  <div class="glass lg c4"><div class="eyebrow">Top contributors</div><h3 class="mt8 mb20">This month</h3><div class="avatar-row mb20">${['AB','MK','OL','YN','SR','FH'].map(x=>`<span class="avatar">${x}</span>`).join('')}</div>
   <div class="glass tight"><div class="eyebrow">Featured</div><h4 class="mt8 mb8">Embedded Takaful — why it matters</h4><p class="var sm">Bundling parametric drought cover at Murabaha origination.</p><button class="btn btn-ghost btn-sm mt12" onclick="toast('Opened','Discussion thread loaded.')">Read thread</button></div></div>
 </div>`;
}
function knSettings(v){v.innerHTML=head('Knowledge','Settings')+`<div class="grid"><div class="glass lg c6"><div class="eyebrow">Notifications</div><h3 class="mt8 mb20">Preferences</h3>${['Workshop reminders','Weekly news digest','Forum replies','Expert answers'].map((l,i)=>`<div class="switch-row"><div>${l}</div><label class="toggle"><input type="checkbox" ${i<3?'checked':''}><span class="track"></span></label></div>`).join('')}<button class="btn btn-primary full mt12" onclick="toast('Saved','Notification preferences updated.')">Save</button></div><div class="glass lg c6"><div class="eyebrow">Learning</div><h3 class="mt8 mb20">Path</h3><p class="var sm mb12">Recommended sequence:</p><div class="flow"><div class="node active"><span class="material-symbols-outlined">looks_one</span><div class="t">Score Basics</div></div><span class="arrow">→</span><div class="node"><span class="material-symbols-outlined">looks_two</span><div class="t">Islamic Finance</div></div><span class="arrow">→</span><div class="node"><span class="material-symbols-outlined">looks_3</span><div class="t">Takaful</div></div></div></div></div>`;}

/* ---------- shared modal openers ---------- */
function bindInvest(sel){$$(sel+' [data-invest]').forEach(b=>b.addEventListener('click',()=>openInvest(b.dataset.invest)));}
window.openInvest=id=>{const p=D.mudaraba.find(x=>x.id===id);
 openModal(`<div class="modal-head"><h3>Invest · ${p.title}</h3><button class="x" onclick="closeModal()">×</button></div>
  <div class="var sm mb20">${p.region} · ${p.size} ha · Risk ${p.risk} · ${p.target} · ROI ${p.roi}</div>
  <div class="field"><label>Amount (DZD) <span class="fval" id="ivV">50,000</span></label><input type="range" id="ivR" min="5000" max="2000000" step="1000" value="50000"></div>
  <div class="glass tight"><div class="between"><span class="var sm">Investor share (40%)</span><b class="text-gold" id="ivShare">+6,500 DZD/yr</b></div><div class="between"><span class="var sm">Profit split</span><b>40 / 45 / 15</b></div></div>
  <div class="flex mt20"><button class="btn btn-ghost" onclick="downloadPDF('Mudaraba-Agreement-${id}')"><span class="material-symbols-outlined">description</span>Download Mudaraba</button><button class="btn btn-primary" style="flex:1" onclick="confirmInvest()">Confirm</button></div>`);
 const r=$('#ivR');r.addEventListener('input',()=>{$('#ivV').textContent=fmt(+r.value);$('#ivShare').textContent='+'+fmt(Math.round(+r.value*0.13*0.4))+' DZD/yr';});};
window.confirmInvest=()=>{const amt=+$('#ivR').value;S.portfolio.invested+=amt;S.portfolio.projects+=1;persist();closeModal();toast('Investment confirmed','+'+fmt(amt)+' DZD · Mudaraba contract issued.');if(location.hash.includes('investor'))route();};
window.openLand=p=>openModal(`<div class="modal-head"><h3>${p.name} · ${p.region}</h3><button class="x" onclick="closeModal()">×</button></div>
  <div class="grid"><div class="c6"><div class="thumb field" style="height:150px"><span class="material-symbols-outlined" style="font-size:52px">terrain</span></div><div class="flex wrap mt12"><span class="chip gold">${p.irr}% IRR</span><span class="chip">${p.due}/120 DD</span><span class="chip teal">${p.funded}% funded</span></div><div class="progress mt12"><span style="width:${p.funded}%"></span></div></div>
   <div class="c6"><h4 class="mb8" style="font-size:14px">120-point due diligence</h4>
    ${[['Soil & Agronomic','28 pts',94],['Water Rights & Irrigation','22 pts',82],['Climate & Weather Risk','20 pts',78],['Legal & Tenure','18 pts',88],['Operator Quality','17 pts',91],['Market & Price Risk','15 pts',76]].map(c=>`<div class="bar-row"><span class="l">${c[0]} · ${c[1]}</span><span class="bar"><span style="width:${c[2]}%"></span></span><span class="v">${c[2]}%</span></div>`).join('')}</div></div>
  <div class="flex mt20"><button class="btn btn-ghost" onclick="closeModal()">Close</button><button class="btn btn-primary" style="flex:1" onclick="closeModal();location.hash='#platform/land';setTimeout(scrollToMush,250)">Invest Now</button></div>`,true);
window.genSPV=()=>{['Shirkat-al-Milk','Ijarah','Wad-Promise'].forEach((n,i)=>setTimeout(()=>downloadPDF('SPV-'+n),i*350));toast('SPV contracts ready','3 PDFs · Shirkat al-Milk · Ijarah · Wa\'d.');};
window.openArticle=a=>openModal(`<div class="modal-head"><h3>${a.t}</h3><button class="x" onclick="closeModal()">×</button></div><div class="var sm mb12">${a.r} read</div><p>${a.s}</p><p class="var">Part of the OAZIS Knowledge Hub. The full platform includes charts, interactive examples and a downloadable PDF.</p><div class="flex mt20"><button class="btn btn-ghost" onclick="closeModal()">Close</button><button class="btn btn-primary" onclick="toast('Bookmarked','Saved to your library.')">Bookmark</button></div>`,true);
window.openNews=n=>openModal(`<div class="modal-head"><h3>${n.h}</h3><button class="x" onclick="closeModal()">×</button></div><div class="var sm mb12">${n.d} · ${n.src}</div><p>${n.s}</p><p class="var">The OAZIS news desk publishes daily briefs across satellite intelligence, Islamic finance and agricultural policy.</p><div class="flex mt20"><button class="btn btn-ghost" onclick="closeModal()">Close</button><button class="btn btn-primary" onclick="toast('Subscribed','Weekly digest enabled.')">Subscribe</button></div>`,true);
window.openForum=()=>openModal(`<div class="modal-head"><h3>Start a discussion</h3><button class="x" onclick="closeModal()">×</button></div><div class="field"><label>Title</label><input class="input" placeholder="What's your question?"></div><div class="field"><label>Category</label><select class="input"><option>Agronomy</option><option>Sharia & Finance</option><option>IoT & Equipment</option><option>OAZIS-LAND</option></select></div><div class="field"><label>Message</label><textarea class="input" rows="4"></textarea></div><div class="flex mt12"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" style="flex:1" onclick="closeModal();toast('Posted','Your topic is live.')">Post</button></div>`);
window.openExpert=()=>openModal(`<div class="modal-head"><h3>Ask an Expert</h3><button class="x" onclick="closeModal()">×</button></div><div class="var sm mb12">A specialist replies within 24h.</div><div class="field"><label>Topic</label><select class="input"><option>OAZIS-Score</option><option>Murabaha / Salam</option><option>Takaful</option><option>OAZIS-LAND</option><option>IoT Ijara</option></select></div><div class="field"><label>Question</label><textarea class="input" rows="4"></textarea></div><div class="field"><label>Email</label><input class="input" placeholder="you@example.com"></div><div class="flex mt12"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" style="flex:1" onclick="closeModal();toast('Question received','An expert will respond within 24h.')">Send</button></div>`);
window.openUser=()=>openModal(`<div class="modal-head"><h3>Add user</h3><button class="x" onclick="closeModal()">×</button></div><div class="field"><label>Full name</label><input class="input" placeholder="e.g. Yasmine Hamidi"></div><div class="field"><label>Role</label><select class="input"><option>Farmer</option><option>Distributor</option><option>Agronomist</option><option>Investor</option></select></div><div class="field"><label>Region</label><select class="input">${D.regions.map(r=>`<option>${r}</option>`).join('')}</select></div><div class="flex mt12"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" style="flex:1" onclick="closeModal();toast('User added','Onboarding email sent.')">Add user</button></div>`);

/* ---------- Three.js globe ---------- */
/* ---------- Three.js globe (leak-safe) ---------- */
let _globe=null;
function disposeGlobe(){
 if(!_globe)return;
 try{
  _globe.alive=false;
  if(_globe.resize) window.removeEventListener('resize',_globe.resize);
  if(_globe.scene){_globe.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});}
  if(_globe.ren){_globe.ren.dispose();if(_globe.ren.domElement&&_globe.ren.domElement.parentNode)_globe.ren.domElement.parentNode.removeChild(_globe.ren.domElement);}
 }catch(e){}
 _globe=null;
}
function initGlobe(){
 disposeGlobe();
 const el=$('#globe');if(!el||!window.THREE)return;
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(45,el.clientWidth/el.clientHeight,0.1,1000);cam.position.z=8;
 const ren=new THREE.WebGLRenderer({alpha:true,antialias:true});ren.setSize(el.clientWidth,el.clientHeight);ren.setPixelRatio(Math.min(window.devicePixelRatio,2));el.innerHTML='';el.appendChild(ren.domElement);
 const geo=new THREE.SphereGeometry(2.5,64,64);
 const earth=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x102117,metalness:.45,roughness:.6,emissive:0x0a1a10}));scene.add(earth);
 const wire=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x6BBF59,wireframe:true,transparent:true,opacity:.18}));scene.add(wire);
 scene.add(new THREE.Mesh(new THREE.SphereGeometry(2.72,32,32),new THREE.MeshBasicMaterial({color:0xC9A03D,transparent:true,opacity:.06})));
 // Algeria highlight ring
 const algR=new THREE.Mesh(new THREE.RingGeometry(0.42,0.62,40),new THREE.MeshBasicMaterial({color:0xE0BC63,transparent:true,opacity:.55,side:THREE.DoubleSide}));
 const aphi=(90-30)*Math.PI/180,ath=(3+180)*Math.PI/180;algR.position.set(-2.55*Math.sin(aphi)*Math.cos(ath),2.55*Math.cos(aphi),2.55*Math.sin(aphi)*Math.sin(ath));algR.lookAt(0,0,0);scene.add(algR);
 // markers: green=farm, gold=invest, orange=risk
 const M=[
  {lat:36.19,lon:5.41,c:0x6BBF59},{lat:36.36,lon:6.61,c:0x6BBF59},{lat:36.75,lon:3.05,c:0x6BBF59},{lat:35.70,lon:-0.64,c:0x6BBF59},
  {lat:35.37,lon:1.32,c:0xC9A03D},{lat:34.85,lon:5.73,c:0xC9A03D},{lat:31.95,lon:5.33,c:0xC9A03D},
  {lat:35.55,lon:6.17,c:0xE8843A},{lat:35.70,lon:4.54,c:0xE8843A},{lat:27.87,lon:-0.29,c:0xE8843A}
 ];
 M.forEach(m=>{const phi=(90-m.lat)*Math.PI/180,th=(m.lon+180)*Math.PI/180,x=-2.55*Math.sin(phi)*Math.cos(th),z=2.55*Math.sin(phi)*Math.sin(th),y=2.55*Math.cos(phi);
  const pin=new THREE.Mesh(new THREE.SphereGeometry(0.055,12,12),new THREE.MeshBasicMaterial({color:m.c}));pin.position.set(x,y,z);scene.add(pin);
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.07,0.1,20),new THREE.MeshBasicMaterial({color:m.c,transparent:true,opacity:.6,side:THREE.DoubleSide}));ring.position.set(x,y,z);ring.lookAt(0,0,0);scene.add(ring);});
 // satellite orbit
 const sat=new THREE.Mesh(new THREE.IcosahedronGeometry(0.07,0),new THREE.MeshBasicMaterial({color:0xE0BC63}));scene.add(sat);
 const orbit=new THREE.Mesh(new THREE.RingGeometry(3.4,3.42,80),new THREE.MeshBasicMaterial({color:0xE0BC63,transparent:true,opacity:.18,side:THREE.DoubleSide}));orbit.rotation.x=Math.PI*0.35;scene.add(orbit);
 scene.add(new THREE.AmbientLight(0xffffff,.7));const dir=new THREE.DirectionalLight(0x9BCF8B,.95);dir.position.set(5,3,5);scene.add(dir);
 const state={alive:true,scene,ren,satA:0};
 _globe=state;
 const resize=()=>{if(!el.clientWidth)return;cam.aspect=el.clientWidth/el.clientHeight;cam.updateProjectionMatrix();ren.setSize(el.clientWidth,el.clientHeight);};
 window.addEventListener('resize',resize);state.resize=resize;
 // initial rotation so Algeria faces camera
 scene.rotation.y=-1.1;scene.rotation.x=-0.25;
 let rot=-1.1;
 (function anim(){if(!state.alive)return;
  rot+=0.0021;scene.rotation.y=rot;wire.rotation.y=rot;
  state.satA+=0.014;sat.position.set(Math.cos(state.satA)*3.4,Math.sin(state.satA)*2.2,Math.sin(state.satA)*3.4*0.35);
  requestAnimationFrame(anim);ren.render(scene,cam);})();
}

/* ---------- GSAP ScrollTrigger lifecycle ---------- */
let _intelTriggers=[];
function killIntelTriggers(){if(window.ScrollTrigger){_intelTriggers.forEach(t=>{try{t.kill()}catch(e){}});}_intelTriggers=[];}
function intelReveal(sel){
 if(!window.gsap)return;
 $$(sel).forEach((el,i)=>{
  gsap.fromTo(el,{opacity:0,y:18},{opacity:1,y:0,duration:.55,ease:'power2.out',delay:i*0.06});
 });
}

/* ---------- counters ---------- */
function animateCounters(){$$('.ticker').forEach(el=>{if(el.dataset.done)return;el.dataset.done='1';const end=+el.dataset.count,t0=performance.now();
 (function step(t){const k=Math.min(1,(t-t0)/1200),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;el.textContent=Math.round(end*e).toLocaleString('en-US');if(k<1)requestAnimationFrame(step);})(t0);});}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded',()=>{setRole(S.role);route();
 document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();location.hash='#os/terminal';}
  if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;
  if(e.key==='r'){const ks=Object.keys(Roles),i=ks.indexOf(S.role);setRole(ks[(i+1)%ks.length]);}
  if(e.key==='1')location.hash='#intelligence/score';if(e.key==='4')location.hash='#platform/agronomist';
  if(e.key==='d'&&location.hash.includes('platform'))$('#fSim')&&$('#fSim').click();});
});
})();
