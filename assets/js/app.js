/* ==================================================================
   OAZIS – App: Router · Role · Modules · Dashboards · Interactivity
   ================================================================== */
(function(){
'use strict';
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
const D = OAZIS.data, S = OAZIS.state;
const fmt = n => Number(n).toLocaleString('en-US');
const fmtDZD = n => fmt(Math.round(n)) + ' DZD';
const rand = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const sha = () => '0x'+Array.from({length:8},()=>('0123456789abcdef'[Math.floor(Math.random()*16)])).join('')+'…'+Array.from({length:4},()=>('0123456789abcdef'[Math.floor(Math.random()*16)])).join('');
const tierOf = s => s>=800?'A': s>=650?'B': s>=500?'C': s>=350?'D':'E';
const ceilingOf = t => ({A:1500000,B:900000,C:450000,D:150000,E:0}[t]||0);
const marginOf = t => ({A:0.12,B:0.15,C:0.18,D:0.18,E:0}[t]||0);

/* --------- Toast / Modal --------- */
window.toast = function(title,body,kind='success'){
  const w=$('#toastWrap'); const t=document.createElement('div');
  t.className='toast '+kind;
  t.innerHTML=`<span class="material-symbols-outlined ico">${kind==='warn'?'warning':kind==='error'?'error':'check_circle'}</span><div><div class="title">${title}</div><div class="body">${body||''}</div></div>`;
  w.appendChild(t);
  setTimeout(()=>{t.style.transition='all .3s';t.style.opacity=0;t.style.transform='translateY(20px)';setTimeout(()=>t.remove(),300)},3200);
};
window.openModal = function(html, large){
  const back=$('#modalBack'), box=$('#modalBox');
  box.className='modal'+(large?' modal-lg':'');
  box.innerHTML = html;
  back.classList.add('active');
};
window.closeModal = function(){ $('#modalBack').classList.remove('active'); };
$('#modalBack').addEventListener('click',e=>{ if(e.target.id==='modalBack') closeModal(); });

/* --------- ROUTER --------- */
const Pages = ['landing','platform','intelligence','capital','os','knowledge'];
function route(){
  const raw = (location.hash||'#landing').replace('#','');
  const [page,sub] = raw.split('/');
  const p = Pages.includes(page)?page:'landing';
  Pages.forEach(x=>$('#page-'+x).classList.toggle('active', x===p));
  $$('.nav-pill a').forEach(a=>a.classList.toggle('active', a.dataset.nav===p));
  // sidebar visibility
  $('#appShell').classList.toggle('no-sidebar', !(p==='platform'||p==='capital'));
  $('#sidebar').style.display = (p==='platform'||p==='capital')?'flex':'none';
  if (p==='platform'){
    if (sub && /^m[1-9]$/.test(sub)){ switchModule(sub); } else { switchModule('dashboard'); }
    bindRoleDashboard();
  }
  if (p==='intelligence'){ initIntelligence(); }
  if (p==='capital'){ initCapital(); }
  if (p==='os'){ initOS(); }
  if (p==='knowledge'){ initKnowledge(); }
  window.scrollTo({top:0,behavior:'smooth'});
  setTimeout(animateCounters,150);
}
window.addEventListener('hashchange',route);

/* --------- ROLE SWITCHER --------- */
const Roles = {
  farmer:{name:'Farmer',icon:'F',dash:'Farmer Dashboard'},
  distributor:{name:'Distributor',icon:'D',dash:'Distributor Dashboard'},
  agronomist:{name:'Agronomist',icon:'A',dash:'Agronomist Dashboard'},
  admin:{name:'Admin',icon:'X',dash:'Admin Control Centre'},
  investor:{name:'Investor',icon:'I',dash:'Investor Hub'},
};
function setRole(r){
  S.role=r; OAZIS.persist();
  $('#roleAvatar').textContent = Roles[r].icon;
  $('#roleName').textContent = Roles[r].name;
  $('#platformTitle').textContent = Roles[r].dash;
  $('#dashRoleChip').textContent = 'Role · '+Roles[r].name;
  $('#roleSwitcher').classList.remove('open');
  if (location.hash.startsWith('#platform')) {
    switchModule('dashboard');
  }
  toast('Role switched','Now viewing the '+Roles[r].dash+'.');
}
$('#roleTrigger').addEventListener('click',()=>$('#roleSwitcher').classList.toggle('open'));
$$('#roleMenu button').forEach(b=>b.addEventListener('click',()=>setRole(b.dataset.role)));
document.addEventListener('click',e=>{ if(!e.target.closest('#roleSwitcher')) $('#roleSwitcher').classList.remove('open'); });

/* --------- PLATFORM: subnav switch --------- */
function switchModule(key){
  $$('#moduleSubnav .pill').forEach(p=>p.classList.toggle('active', p.dataset.mod===key));
  if (key==='dashboard'){
    $('#dashContainer').style.display='block';
    $('#modContainer').style.display='none';
    renderRoleDashboard();
  } else {
    $('#dashContainer').style.display='none';
    $('#modContainer').style.display='block';
    renderModule(key);
  }
}
function bindRoleDashboard(){
  $$('#moduleSubnav .pill').forEach(p=>p.onclick=()=>switchModule(p.dataset.mod));
}

/* ==================================================================
   ROLE DASHBOARDS
   ================================================================== */
function renderRoleDashboard(){
  const r = S.role;
  const c = $('#dashContainer');
  c.innerHTML = ({
    farmer:dashFarmer, distributor:dashDistributor, agronomist:dashAgronomist,
    admin:dashAdmin, investor:dashInvestor
  })[r]();
  bindDashEvents(r);
  setTimeout(()=>{ initDashCharts(r); animateCounters(); }, 60);
}

function dashFarmer(){
  return `
  <div class="grid">
    <div class="col-4 glass glass-lg">
      <div class="eyebrow">M1 · Satellite Credit</div>
      <h3 style="margin:4px 0 14px">OAZIS-Score</h3>
      ${gaugeHTML('farmerGauge', S.score)}
      <div class="text-center mt-12"><span class="chip chip-tier-${tierOf(S.score)}">Tier ${tierOf(S.score)}</span></div>
      <div class="flex-between mt-20"><span class="text-2 text-sm">Credit ceiling</span><b>${fmtDZD(ceilingOf(tierOf(S.score)))}</b></div>
      <div class="flex-between"><span class="text-2 text-sm">Murabaha margin</span><b>${(marginOf(tierOf(S.score))*100).toFixed(0)}%</b></div>
      <div class="flex-between"><span class="text-2 text-sm">Takaful premium</span><b>2.0% base</b></div>
      <button class="btn btn-primary mt-20" id="btnRefreshScore" style="width:100%"><span class="material-symbols-outlined">refresh</span> Refresh Score</button>
    </div>

    <div class="col-4 glass glass-lg">
      <div class="eyebrow">M3 · Murabaha</div>
      <h3 style="margin:4px 0 14px">Input package</h3>
      <div class="field"><label>Hectares <span class="field-value" id="vMHa">${S.size}</span></label>
        <input type="range" min="1" max="200" value="${S.size}" id="rMHa"></div>
      <div class="glass glass-tight" style="background:rgba(0,0,0,0.25);font-size:12.5px">
        <div class="flex-between"><span class="text-2">Base cost</span><b id="oBase">—</b></div>
        <div class="flex-between"><span class="text-2">Margin (Murabaha)</span><b id="oMarg">—</b></div>
        <div class="flex-between"><span class="text-2">Takaful 2%</span><b id="oTak">—</b></div>
        <div class="flex-between" style="border-top:1px dashed rgba(255,255,255,0.1);padding-top:8px;margin-top:6px"><b>Deferred price</b><b style="color:var(--primary)" id="oTot">—</b></div>
      </div>
      <button class="btn btn-primary mt-20" style="width:100%" onclick="downloadMockPDF('Murabaha-Contract')"><span class="material-symbols-outlined">download</span> Download Contract</button>
    </div>

    <div class="col-4 glass glass-lg">
      <div class="eyebrow">M4 · Parametric Takaful</div>
      <h3 style="margin:4px 0 14px">Cover status</h3>
      <div id="farmerTakStatus" class="glass glass-tight" style="display:flex;align-items:center;gap:10px;border-color:rgba(148,211,193,0.4)">
        <span class="material-symbols-outlined" style="color:var(--primary);font-size:32px">shield</span>
        <div><b>SAFE</b><div class="text-2 text-sm">NDVI 0.58 · Trigger 0.65</div></div>
      </div>
      <div class="canvas-wrap mt-12" style="height:180px"><canvas id="farmerNdvi"></canvas></div>
      <div class="flex-row mt-12" style="gap:10px"><button class="btn btn-ghost btn-sm" id="simDrought" style="flex:1"><span class="material-symbols-outlined" style="font-size:16px">bolt</span> Simulate Drought</button><button class="btn btn-outline btn-sm" id="resetDrought">Reset</button></div>
    </div>

    <div class="col-6 glass glass-lg">
      <div class="eyebrow">M6 · IoT Ijara</div>
      <h3 style="margin:4px 0 14px">Connected devices</h3>
      ${D.iot.map(d=>`
        <div class="switch-row"><div><div style="font-weight:600">${d.name}</div><div class="text-2 text-sm">${d.id} · ${d.payload}</div></div>
        <div class="flex-row"><span class="status ${d.status==='online'?'ok':'warn'}">${d.status}</span><span class="text-2 text-sm">${d.uptime}</span></div></div>`).join('')}
      <div class="glass glass-tight mt-12"><div class="flex-between"><span class="text-2">Lease progress · Solar Irr.</span><b>9 / 12 paid</b></div><div class="progress mt-12"><span style="width:75%"></span></div></div>
    </div>

    <div class="col-6 glass glass-lg">
      <div class="eyebrow">Snapshot</div>
      <h3 style="margin:4px 0 14px">Risk breakdown</h3>
      <div class="bar-row"><span class="label">NDVI Plant Health</span><span class="bar"><span style="width:78%"></span></span><span class="val">78%</span></div>
      <div class="bar-row"><span class="label">Water Stress Resistance</span><span class="bar"><span style="width:64%"></span></span><span class="val">64%</span></div>
      <div class="bar-row"><span class="label">Climate Risk Factor</span><span class="bar"><span style="width:54%"></span></span><span class="val">54%</span></div>
      <div class="bar-row"><span class="label">Soil Organic Matter</span><span class="bar"><span style="width:71%"></span></span><span class="val">71%</span></div>
      <div class="flex-between mt-20"><span class="chip chip-primary"><span class="material-symbols-outlined" style="font-size:14px">verified</span> Sharia-compliant</span><span class="chip">Last sync · 14 min</span></div>
    </div>
  </div>`;
}

function dashDistributor(){
  return `
  <div class="grid">
    <div class="col-4 glass glass-lg">
      <div class="eyebrow">Credit profile</div>
      <h3 style="margin:4px 0 14px">Distributor 840 · A+</h3>
      ${gaugeHTML('distGauge', 840)}
      <div class="text-center mt-12"><span class="chip chip-tier-A">Tier A+</span><span class="chip chip-primary">Pre-approved</span></div>
    </div>
    <div class="col-4 glass glass-lg">
      <div class="eyebrow">Financing limit</div>
      <h3 style="margin:4px 0 14px">20M DZD</h3>
      <div class="kpi-value" style="font-size:34px">9.0M</div>
      <div class="text-2 text-sm">drawn · 45%</div>
      <div class="progress mt-12"><span style="width:45%"></span></div>
      <div class="flex-between mt-20"><span class="text-2 text-sm">Available</span><b>11.0M DZD</b></div>
    </div>
    <div class="col-4 glass glass-lg">
      <div class="eyebrow">B2B Finance Line</div>
      <h3 style="margin:4px 0 14px">5M DZD · 0% profit</h3>
      <div class="field"><label>Drawdown <span class="field-value" id="vDraw">2,500,000 DZD</span></label>
        <input type="range" min="500000" max="5000000" step="100000" value="2500000" id="rDraw"></div>
      <button class="btn btn-primary mt-20" style="width:100%" onclick="downloadMockPDF('B2B-Contract')"><span class="material-symbols-outlined">draft</span> Generate B2B Contract</button>
    </div>

    <div class="col-8 glass glass-lg">
      <div class="flex-between mb-12"><div><div class="eyebrow">Invoice financing</div><h3 style="margin:4px 0">Open invoices</h3></div><button class="btn btn-ghost btn-sm">Filter</button></div>
      <table class="tbl">
        <thead><tr><th>Invoice</th><th>Group</th><th>Commodity</th><th>Value (DZD)</th><th>Status</th><th></th></tr></thead>
        <tbody>${D.invoices.map(i=>`<tr><td class="hash">${i.id}</td><td>${i.group}</td><td>${i.commodity}</td><td>${i.value}</td><td><span class="status ${i.status==='Approved'?'ok':i.status==='Pending'?'warn':'muted'}">${i.status}</span></td><td><button class="btn btn-ghost btn-sm" onclick="toast('Advance requested','80% advance — settles in 24h.')">Request 80% advance</button></td></tr>`).join('')}</tbody>
      </table>
    </div>

    <div class="col-4 glass glass-lg">
      <div class="eyebrow">Liquidity forecast</div>
      <h3 style="margin:4px 0 14px">12-month</h3>
      <div class="canvas-wrap" style="height:200px"><canvas id="distLiq"></canvas></div>
      <div class="flex-between mt-12"><span class="chip chip-secondary">Peak Apr · +14.2M</span><span class="chip chip-error">Gap Aug · −3.5M</span></div>
    </div>

    <div class="col-12 glass glass-lg">
      <div class="eyebrow">Farmer network</div>
      <h3 style="margin:4px 0 14px">Linked farmers</h3>
      <table class="tbl">
        <thead><tr><th>Farmer</th><th>Region</th><th>OAZIS-Score</th><th>Tier</th><th>Ceiling</th><th>Takaful</th><th>Status</th></tr></thead>
        <tbody>${D.farmers.map(f=>`<tr><td><b>${f.name}</b><div class="text-2 text-sm">${f.id} · ${f.size} ha · ${f.crop}</div></td><td>${f.region}</td><td>${f.score}</td><td><span class="chip chip-tier-${f.tier}">${f.tier}</span></td><td>${fmt(f.ceiling)} DZD</td><td>${fmt(f.premium)} DZD</td><td><span class="status ${f.status==='Active'?'ok':'warn'}">${f.status}</span></td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
}

function dashAgronomist(){
  const k = S.calibration;
  return `
  <div class="grid">
    <div class="col-6 glass glass-lg">
      <div class="eyebrow">M1 · Model calibration</div>
      <h3 style="margin:4px 0 14px">Score weights</h3>
      ${calWeightHTML('NDVI Plant Health', 'ndvi', k.ndvi)}
      ${calWeightHTML('Yield stability',  'stability', k.stability)}
      ${calWeightHTML('SPI climate',      'spi', k.spi)}
      ${calWeightHTML('Soil organic matter','soil', k.soil)}
      <div class="flex-between mt-12"><span class="text-2 text-sm">Sum</span><b id="weightSum">100%</b></div>
      <button class="btn btn-primary mt-20" id="commitWeights" style="width:100%"><span class="material-symbols-outlined">verified</span> Commit Weights</button>
    </div>
    <div class="col-6 glass glass-lg">
      <div class="eyebrow">M4 · Trigger calibration</div>
      <h3 style="margin:4px 0 14px">NDVI thresholds</h3>
      <div class="field"><label>Trigger T <span class="field-value" id="vTrig">${S.ndviTrigger.toFixed(2)}</span></label>
        <input type="range" min="0.50" max="0.80" step="0.01" value="${S.ndviTrigger}" id="rTrig"></div>
      <div class="field"><label>Exit E <span class="field-value" id="vExit">${S.ndviExit.toFixed(2)}</span></label>
        <input type="range" min="0.30" max="0.55" step="0.01" value="${S.ndviExit}" id="rExit"></div>
      <div class="canvas-wrap mt-12" style="height:220px"><canvas id="agroNdvi"></canvas></div>
      <button class="btn btn-secondary mt-20" id="saveTriggers" style="width:100%"><span class="material-symbols-outlined">save</span> Save Trigger Parameters</button>
    </div>

    <div class="col-6 glass glass-lg">
      <div class="eyebrow">Backtest results</div>
      <h3 style="margin:4px 0 14px">Last 5 seasons</h3>
      <div class="grid">
        <div class="col-6 glass glass-tight"><div class="kpi-label">Triggered events</div><div class="kpi-value" style="font-size:24px">7</div><div class="text-2 text-sm">out of 20 cohorts</div></div>
        <div class="col-6 glass glass-tight"><div class="kpi-label">Avg payout ratio</div><div class="kpi-value" style="font-size:24px">91.4%</div><div class="text-2 text-sm">target ≥ 85%</div></div>
        <div class="col-6 glass glass-tight"><div class="kpi-label">False positives</div><div class="kpi-value" style="font-size:24px">0.8%</div><div class="text-2 text-sm">below ceiling 2%</div></div>
        <div class="col-6 glass glass-tight"><div class="kpi-label">Coverage</div><div class="kpi-value" style="font-size:24px">96.2%</div><div class="text-2 text-sm">of loss events</div></div>
      </div>
    </div>
    <div class="col-6 glass glass-lg">
      <div class="eyebrow">Wilaya performance</div>
      <h3 style="margin:4px 0 14px">Backtest detail</h3>
      <table class="tbl">
        <thead><tr><th>Wilaya</th><th>Avg loss</th><th>Payout ratio</th><th>Model accuracy</th></tr></thead>
        <tbody>${D.wilayaPerformance.map(w=>`<tr><td><b>${w.wilaya}</b></td><td>${w.loss}</td><td>${w.payoutRatio}</td><td>${w.accuracy}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
}

function calWeightHTML(label,key,val){
  return `<div class="field"><label>${label} <span class="field-value" id="cw_${key}">${val}%</span></label>
  <input type="range" min="0" max="100" value="${val}" data-cw="${key}" class="calw"></div>`;
}

function dashAdmin(){
  return `
  <div class="grid">
    <div class="col-3 glass"><div class="kpi-label">Total Credit</div><div class="kpi-value"><span class="ticker" data-count="450">0</span>M</div><div class="kpi-sub text-2">DZD · live</div></div>
    <div class="col-3 glass"><div class="kpi-label">Active Policies</div><div class="kpi-value"><span class="ticker" data-count="1240">0</span></div><div class="kpi-sub text-2">Takaful pool</div></div>
    <div class="col-3 glass"><div class="kpi-label">Total Farmers</div><div class="kpi-value"><span class="ticker" data-count="3500">0</span></div><div class="kpi-sub text-2">across 4 wilayas</div></div>
    <div class="col-3 glass"><div class="kpi-label">Distributors</div><div class="kpi-value"><span class="ticker" data-count="62">0</span></div><div class="kpi-sub text-2">onboarded</div></div>

    <div class="col-7 glass glass-lg">
      <div class="flex-between mb-12"><div><div class="eyebrow">Users</div><h3 style="margin:4px 0">User management</h3></div><button class="btn btn-primary btn-sm" onclick="openUserModal()"><span class="material-symbols-outlined" style="font-size:16px">person_add</span> Add User</button></div>
      <table class="tbl">
        <thead><tr><th>Name</th><th>Role</th><th>Region</th><th>Status</th><th></th></tr></thead>
        <tbody>${D.farmers.map(f=>`<tr><td><b>${f.name}</b><div class="text-2 text-sm">${f.id}</div></td><td>Farmer</td><td>${f.region}</td><td><span class="status ${f.status==='Active'?'ok':'warn'}">${f.status}</span></td><td><button class="btn btn-ghost btn-sm" onclick="toast('User edit','Profile loaded.')">Edit</button></td></tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="col-5 glass glass-lg">
      <div class="eyebrow">Module toggles</div>
      <h3 style="margin:4px 0 14px">Feature flags</h3>
      ${['M1 · OAZIS-Score','M3 · Murabaha/Salam','M4 · Takaful','M5 · Mudaraba','M9 · LAND'].map((l,i)=>`
      <div class="switch-row"><div>${l}</div><label class="toggle"><input type="checkbox" ${i<4?'checked':''}><span class="track"></span></label></div>`).join('')}
    </div>

    <div class="col-12 glass glass-lg">
      <div class="flex-between mb-12"><div><div class="eyebrow">DLT Registry</div><h3 style="margin:4px 0">Recent transactions</h3></div><span class="chip chip-primary">Law 25-10 · Permissioned</span></div>
      <table class="tbl">
        <thead><tr><th>Time</th><th>Asset</th><th>Counterparty</th><th>Amount</th><th>Status</th><th>Hash</th></tr></thead>
        <tbody>${D.activity.map(a=>`<tr><td><code class="hash">${a.time}</code></td><td>${a.inst}</td><td>${a.cp}</td><td>${a.amount}</td><td><span class="status ${a.status==='Settled'||a.status==='Active'||a.status==='Funded'||a.status==='Disbursed'?'ok':'warn'}">${a.status}</span></td><td class="hash">${a.hash}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </div>`;
}

function dashInvestor(){
  return `
  <div class="grid">
    <div class="col-3 glass"><div class="kpi-label">Total Invested</div><div class="kpi-value"><span class="ticker" data-count="${S.portfolio.invested}">0</span></div><div class="kpi-sub text-2">DZD</div></div>
    <div class="col-3 glass"><div class="kpi-label">Active Projects</div><div class="kpi-value"><span class="ticker" data-count="${S.portfolio.projects}">0</span></div><div class="kpi-sub text-2">Mudaraba</div></div>
    <div class="col-3 glass"><div class="kpi-label">Expected IRR</div><div class="kpi-value">${S.portfolio.irr.toFixed(1)}%</div><div class="kpi-sub kpi-up text-2">+0.4% MoM</div></div>
    <div class="col-3 glass"><div class="kpi-label">Sharia score</div><div class="kpi-value">100%</div><div class="kpi-sub text-2">AAOIFI</div></div>

    <div class="col-8 glass glass-lg">
      <div class="flex-between mb-12"><div><div class="eyebrow">M5 · Mudaraba</div><h3 style="margin:4px 0">Open projects</h3></div></div>
      <div id="invProjects"></div>
    </div>
    <div class="col-4 glass glass-lg">
      <div class="eyebrow">Profit distribution</div>
      <h3 style="margin:4px 0 14px">40 · 45 · 15</h3>
      <div class="canvas-wrap" style="height:200px"><canvas id="invDonut"></canvas></div>
      <div class="donut-legend"><span><span class="swatch" style="background:#94d3c1"></span>Investor 40%</span><span><span class="swatch" style="background:#a1d820"></span>Farmer 45%</span><span><span class="swatch" style="background:#2DD4BF"></span>OAZIS 15%</span></div>
    </div>

    <div class="col-7 glass glass-lg">
      <div class="eyebrow">Monte-Carlo simulation</div>
      <h3 style="margin:4px 0 14px">10,000 paths · 1-year IRR</h3>
      <div class="canvas-wrap" style="height:220px"><canvas id="invMonte"></canvas></div>
      <div class="flex-between mt-12 text-sm"><span class="text-2">5th percentile</span><b>4.2%</b><span class="text-2">Median</span><b>11.4%</b><span class="text-2">95th percentile</span><b>18.9%</b></div>
    </div>
    <div class="col-5 glass glass-lg">
      <div class="eyebrow">OAZIS-LAND</div>
      <h3 style="margin:4px 0 14px">Featured properties</h3>
      ${D.properties.slice(0,2).map(p=>landMiniCard(p)).join('')}
      <a class="btn btn-ghost mt-12" style="width:100%;justify-content:center" href="#platform/m9">Browse marketplace</a>
    </div>
  </div>`;
}

function landMiniCard(p){
  return `<div class="glass glass-tight mb-12"><div class="flex-between"><b>${p.name}</b><span class="chip chip-primary">${p.irr}% IRR</span></div>
  <div class="text-2 text-sm">${p.region} · ${p.size} ha · DD ${p.due}/120</div>
  <div class="progress mt-12"><span style="width:${p.funded}%"></span></div>
  <div class="flex-between mt-12 text-sm"><span class="text-2">Min $${p.min}</span><span class="text-2">${p.funded}% funded</span></div></div>`;
}

/* --------- BIND DASH EVENTS --------- */
function bindDashEvents(role){
  if (role==='farmer'){
    const rHa = $('#rMHa'); if (rHa){
      const recompute = ()=>{
        const ha = +rHa.value;
        const t = tierOf(S.score);
        const base = ha*(D.costs.seed+D.costs.fert+D.costs.labour);
        const marg = base*marginOf(t);
        const tak  = base*0.02;
        const tot = base+marg+tak;
        $('#vMHa').textContent = ha;
        $('#oBase').textContent = fmtDZD(base);
        $('#oMarg').textContent = fmtDZD(marg);
        $('#oTak').textContent  = fmtDZD(tak);
        $('#oTot').textContent  = fmtDZD(tot);
      };
      rHa.addEventListener('input',recompute); recompute();
    }
    $('#btnRefreshScore')?.addEventListener('click',()=>{
      S.score = rand(500,950); OAZIS.persist();
      animateGauge('farmerGauge',S.score);
      const g = $('#farmerGauge'); if(g){ g.querySelector('.value').textContent = S.score; g.querySelector('.tier').innerHTML = '<span class="chip chip-tier-'+tierOf(S.score)+'">Tier '+tierOf(S.score)+'</span>'; }
      toast('Score refreshed','New OAZIS-Score: '+S.score+' · Tier '+tierOf(S.score));
      $$('#rMHa').forEach(e=>e.dispatchEvent(new Event('input')));
    });
    $('#simDrought')?.addEventListener('click',()=>{
      const data = Array(30).fill(0).map((_,i)=>i<15?0.55-i*0.02:0.30+(Math.random()*0.05));
      OAZIS.charts.ndvi('farmerNdvi',{data, trigger:S.ndviTrigger, exit:S.ndviExit});
      $('#farmerTakStatus').style.borderColor='rgba(255,180,171,0.5)';
      $('#farmerTakStatus').innerHTML='<span class="material-symbols-outlined" style="color:var(--error);font-size:32px">warning</span><div><b style="color:var(--error)">RED · Trigger met</b><div class="text-2 text-sm">NDVI 0.32 · Payout initiated</div></div>';
      toast('Drought trigger','Payout of 450,000 DZD initiated via BaridiPay.','warn');
    });
    $('#resetDrought')?.addEventListener('click',()=>{
      OAZIS.charts.ndvi('farmerNdvi');
      $('#farmerTakStatus').style.borderColor='rgba(148,211,193,0.4)';
      $('#farmerTakStatus').innerHTML='<span class="material-symbols-outlined" style="color:var(--primary);font-size:32px">shield</span><div><b>SAFE</b><div class="text-2 text-sm">NDVI 0.58 · Trigger 0.65</div></div>';
    });
  }

  if (role==='distributor'){
    const rD = $('#rDraw'); if (rD){ rD.addEventListener('input',()=>$('#vDraw').textContent=fmt(+rD.value)+' DZD'); }
  }

  if (role==='agronomist'){
    const update = () => {
      const sum = ['ndvi','stability','spi','soil'].reduce((a,k)=>a+(+S.calibration[k]),0);
      $('#weightSum').textContent = sum+'%';
      $('#weightSum').style.color = sum===100 ? 'var(--primary)' : 'var(--warning)';
    };
    $$('.calw').forEach(s=>s.addEventListener('input',e=>{
      const k = e.target.dataset.cw; S.calibration[k]=+e.target.value;
      $('#cw_'+k).textContent = S.calibration[k]+'%';
      update();
    }));
    update();
    $('#commitWeights')?.addEventListener('click',()=>{ OAZIS.persist(); toast('Weights committed','Score model updated · backtest re-running.'); });
    const trig=$('#rTrig'), exit=$('#rExit');
    const redraw = ()=>OAZIS.charts.ndvi('agroNdvi',{trigger:+trig.value, exit:+exit.value});
    trig?.addEventListener('input',()=>{ S.ndviTrigger=+trig.value; $('#vTrig').textContent=trig.value; redraw(); });
    exit?.addEventListener('input',()=>{ S.ndviExit=+exit.value; $('#vExit').textContent=exit.value; redraw(); });
    $('#saveTriggers')?.addEventListener('click',()=>{ OAZIS.persist(); toast('Triggers saved','T='+S.ndviTrigger.toFixed(2)+' · E='+S.ndviExit.toFixed(2)); });
  }

  if (role==='investor'){
    $('#invProjects').innerHTML = D.mudaraba.map(p=>investorProjectCard(p)).join('');
    $$('#invProjects [data-invest]').forEach(b=>b.addEventListener('click',()=>openInvestModal(b.dataset.invest)));
  }
}

function initDashCharts(role){
  if (role==='farmer'){
    OAZIS.charts.ndvi('farmerNdvi');
    animateGauge('farmerGauge', S.score);
  }
  if (role==='distributor'){ OAZIS.charts.liquidity('distLiq'); animateGauge('distGauge', 840); }
  if (role==='agronomist'){ OAZIS.charts.ndvi('agroNdvi',{trigger:S.ndviTrigger,exit:S.ndviExit}); }
  if (role==='investor'){ OAZIS.charts.donut('invDonut'); OAZIS.charts.monteCarlo('invMonte'); }
}

/* ==================================================================
   MODULES (M1–M9) — selectable from platform subnav
   ================================================================== */
function renderModule(key){
  const c = $('#modContainer');
  c.innerHTML = ({
    m1:modM1, m2:modM2, m3:modM3, m4:modM4, m5:modM5, m6:modM6, m7:modM7, m8:modM8, m9:modM9
  })[key]();
  bindModuleEvents(key);
  setTimeout(()=>initModuleCharts(key),60);
}

/* --- M1 OAZIS-Score --- */
function modM1(){
  return `
  <div class="grid">
    <div class="col-5 glass glass-lg">
      <div class="eyebrow">M1 · OAZIS-Score</div>
      <h3 style="margin:4px 0 14px">Inputs</h3>
      <div class="field"><label>Region</label>
        <select class="input" id="m1Region">${D.regions.slice(0,4).map(r=>`<option ${r===S.region?'selected':''}>${r}</option>`).join('')}</select></div>
      <div class="field"><label>Crop type</label>
        <select class="input" id="m1Crop">${D.crops.map(c=>`<option ${c===S.crop?'selected':''}>${c}</option>`).join('')}</select></div>
      <div class="field"><label>Farm size (ha) <span class="field-value" id="m1HaV">${S.size}</span></label>
        <input type="range" min="1" max="200" value="${S.size}" id="m1Ha"></div>
      <div class="field"><label>3-yr avg yield (Qx/ha) <span class="field-value" id="m1YV">${S.yield}</span></label>
        <input type="range" min="0" max="100" value="${S.yield}" id="m1Y"></div>
      <div class="flex-row" style="gap:14px;margin-top:6px">
        <label class="toggle"><input type="checkbox" id="m1Irr" ${S.irrigated?'checked':''}><span class="track"></span><span class="text-sm">Irrigation access</span></label>
        <label class="toggle"><input type="checkbox" id="m1Rot" ${S.rotation?'checked':''}><span class="track"></span><span class="text-sm">Crop rotation</span></label>
      </div>
      <button class="btn btn-primary mt-20" id="m1Run" style="width:100%"><span class="material-symbols-outlined">refresh</span> Refresh Score</button>
    </div>

    <div class="col-7 glass glass-lg">
      <div class="eyebrow">Result</div>
      <h3 style="margin:4px 0 14px">OAZIS-Score</h3>
      <div class="grid">
        <div class="col-5">${gaugeHTML('m1Gauge', S.score)}<div class="text-center mt-12"><span class="chip chip-tier-${tierOf(S.score)}" id="m1Tier">Tier ${tierOf(S.score)}</span></div></div>
        <div class="col-7">
          <div class="bar-row"><span class="label">NDVI Plant Health</span><span class="bar"><span id="b1" style="width:78%"></span></span><span class="val" id="bv1">78%</span></div>
          <div class="bar-row"><span class="label">Water Stress Resistance</span><span class="bar"><span id="b2" style="width:64%"></span></span><span class="val" id="bv2">64%</span></div>
          <div class="bar-row"><span class="label">Climate Risk Factor</span><span class="bar"><span id="b3" style="width:54%"></span></span><span class="val" id="bv3">54%</span></div>
          <div class="bar-row"><span class="label">Soil Organic Matter</span><span class="bar"><span id="b4" style="width:71%"></span></span><span class="val" id="bv4">71%</span></div>
          <div class="glass glass-tight mt-12">
            <div class="flex-between"><span class="text-2 text-sm">Credit ceiling</span><b id="m1Ceil">${fmtDZD(ceilingOf(tierOf(S.score)))}</b></div>
            <div class="flex-between"><span class="text-2 text-sm">Murabaha margin</span><b id="m1Marg">${(marginOf(tierOf(S.score))*100).toFixed(0)}%</b></div>
            <div class="flex-between"><span class="text-2 text-sm">Takaful premium</span><b>2.0% base</b></div>
          </div>
        </div>
      </div>
    </div>

    <div class="col-12 glass glass-lg">
      <div class="eyebrow">How the score works</div>
      <div class="flow mt-12">
        <div class="node active"><span class="material-symbols-outlined ico">satellite_alt</span><div class="title">NDVI (90d)</div></div><span class="arrow">+</span>
        <div class="node active"><span class="material-symbols-outlined ico">water_drop</span><div class="title">SPI / Climate</div></div><span class="arrow">+</span>
        <div class="node active"><span class="material-symbols-outlined ico">terrain</span><div class="title">Soil Organic</div></div><span class="arrow">+</span>
        <div class="node active"><span class="material-symbols-outlined ico">trending_up</span><div class="title">Yield stability</div></div><span class="arrow">=</span>
        <div class="node" style="border-color:rgba(148,211,193,0.5)"><span class="material-symbols-outlined ico" style="color:var(--secondary)">verified</span><div class="title">OAZIS-Score</div></div>
      </div>
    </div>
  </div>`;
}

/* --- M2 WRF --- */
function modM2(){
  return `
  <div class="grid">
    <div class="col-5 glass glass-lg">
      <div class="eyebrow">M2 · Warehouse Receipt</div>
      <h3 style="margin:4px 0 14px">Deposit grain</h3>
      <div class="field"><label>Grain type</label>
        <select class="input" id="wGrain"><option>Durum wheat</option><option>Bread wheat</option><option>Barley</option></select></div>
      <div class="field"><label>Quantity (Qx) <span class="field-value" id="vWQ">5,000</span></label>
        <input type="range" min="500" max="20000" step="100" value="5000" id="wQty"></div>
      <div class="grid mt-12" style="gap:10px">
        <div class="col-4 glass glass-tight"><div class="mono">Moisture</div><b>13.8%</b><div class="text-2 text-sm">IoT sensor</div></div>
        <div class="col-4 glass glass-tight"><div class="mono">Protein</div><b>12.2%</b><div class="text-2 text-sm">IoT sensor</div></div>
        <div class="col-4 glass glass-tight"><div class="mono">Test wt</div><b>78 kg/hl</b><div class="text-2 text-sm">IoT sensor</div></div>
      </div>
      <div class="glass glass-tight mt-12" style="background:rgba(0,0,0,0.2)">
        <div class="flex-between"><span class="text-2 text-sm">Estimated value</span><b id="wEst">22,500,000 DZD</b></div>
        <div class="flex-between"><span class="text-2 text-sm">Risk haircut</span><b>30%</b></div>
        <div class="flex-between"><span class="text-2 text-sm">Available credit</span><b style="color:var(--primary)" id="wCred">15,750,000 DZD</b></div>
      </div>
      <button class="btn btn-primary mt-20" id="wIssue" style="width:100%"><span class="material-symbols-outlined">token</span> Issue WRF Token</button>
      <div class="text-center mt-12"><span class="chip chip-primary">Law 25-10 · Permissioned DLT</span></div>
    </div>

    <div class="col-7 glass glass-lg">
      <div class="flex-between mb-12"><div><div class="eyebrow">OAIC price</div><h3 style="margin:4px 0">Live · 6,000 DZD/Qx · +2.4%</h3></div><span class="chip chip-secondary">Trending</span></div>
      <div class="canvas-wrap" style="height:200px"><canvas id="oaicPrice"></canvas></div>
      <div class="eyebrow mt-20">DLT Token Registry</div>
      <table class="tbl">
        <thead><tr><th>Receipt</th><th>Hash</th><th>Status</th><th>Value</th></tr></thead>
        <tbody id="wrfTable"></tbody>
      </table>
    </div>
  </div>`;
}

/* --- M3 Murabaha / Salam --- */
function modM3(){
  return `
  <div class="grid">
    <div class="col-6 glass glass-lg">
      <div class="eyebrow">M3 · Murabaha</div>
      <h3 style="margin:4px 0 14px">Input financing calculator</h3>
      <div class="field"><label>Hectares <span class="field-value" id="vMHa2">40</span></label>
        <input type="range" min="1" max="200" value="40" id="rMHa2"></div>
      <div class="grid" style="gap:10px">
        <div class="col-4 glass glass-tight"><div class="mono">Seeds</div><b>17,000 DZD/ha</b></div>
        <div class="col-4 glass glass-tight"><div class="mono">Fertiliser</div><b>18,810 DZD/ha</b></div>
        <div class="col-4 glass glass-tight"><div class="mono">Labour</div><b>8,680 DZD/ha</b></div>
      </div>
      <div class="glass glass-tight mt-12" style="background:rgba(0,0,0,0.25)">
        <div class="flex-between"><span class="text-2 text-sm">Base cost</span><b id="m3Base">—</b></div>
        <div class="flex-between"><span class="text-2 text-sm">Murabaha margin (12%)</span><b id="m3Marg">—</b></div>
        <div class="flex-between"><span class="text-2 text-sm">Takaful (2%)</span><b id="m3Tak">—</b></div>
        <div class="flex-between" style="border-top:1px dashed rgba(255,255,255,0.1);padding-top:8px;margin-top:6px"><b>Deferred price</b><b style="color:var(--primary)" id="m3Tot">—</b></div>
      </div>
      <button class="btn btn-primary mt-20" style="width:100%" onclick="downloadMockPDF('Murabaha-Contract')"><span class="material-symbols-outlined">download</span> Generate Murabaha Contract</button>
    </div>

    <div class="col-6 glass glass-lg">
      <div class="eyebrow">M3 · Salam</div>
      <h3 style="margin:4px 0 14px">Pre-harvest capital</h3>
      <div class="field"><label>Expected yield (Qx/ha) <span class="field-value" id="vSy">45</span></label>
        <input type="range" min="10" max="100" value="45" id="rSy"></div>
      <div class="field"><label>Hectares <span class="field-value" id="vSh">40</span></label>
        <input type="range" min="1" max="200" value="40" id="rSh"></div>
      <div class="field"><label>Liquidity discount % <span class="field-value" id="vSd">8</span></label>
        <input type="range" min="5" max="15" value="8" id="rSd"></div>
      <div class="glass glass-tight" style="background:rgba(0,0,0,0.25)">
        <div class="flex-between"><span class="text-2 text-sm">OAIC floor</span><b>4,500 DZD/Qx</b></div>
        <div class="flex-between"><span class="text-2 text-sm">Immediate liquidity</span><b style="color:var(--primary)" id="sLiq">—</b></div>
        <div class="flex-between"><span class="text-2 text-sm">Projected IRR</span><b id="sIRR">—</b></div>
      </div>
      <button class="btn btn-secondary mt-20" style="width:100%" onclick="downloadMockPDF('Salam-Contract')"><span class="material-symbols-outlined">draft</span> Initiate Salam</button>
    </div>

    <div class="col-12 glass glass-lg">
      <div class="eyebrow">Timeline</div>
      <h3 style="margin:4px 0 14px">Sharia-compliant cash flow</h3>
      <div class="flow">
        <div class="node active"><span class="material-symbols-outlined ico">local_shipping</span><div class="title">Input Delivery</div></div><span class="arrow">→</span>
        <div class="node"><span class="material-symbols-outlined ico">eco</span><div class="title">Growth Phase</div></div><span class="arrow">→</span>
        <div class="node"><span class="material-symbols-outlined ico">agriculture</span><div class="title">Harvest</div></div><span class="arrow">→</span>
        <div class="node"><span class="material-symbols-outlined ico">payments</span><div class="title">Repayment</div></div>
      </div>
    </div>
  </div>`;
}

/* --- M4 Parametric Takaful --- */
function modM4(){
  return `
  <div class="grid">
    <div class="col-8 glass glass-lg">
      <div class="eyebrow">M4 · Parametric Takaful</div>
      <h3 style="margin:4px 0 14px">NDVI series · Sentinel-2</h3>
      <div class="canvas-wrap" style="height:300px"><canvas id="m4Chart"></canvas></div>
      <div class="flex-row mt-12"><button class="btn btn-primary" id="m4Sim"><span class="material-symbols-outlined">bolt</span> Simulate Drought</button>
      <button class="btn btn-ghost" id="m4Reset"><span class="material-symbols-outlined">refresh</span> Reset</button>
      <div style="flex:1"></div>
      <span class="chip chip-primary">BaridiPay rails</span></div>
    </div>
    <div class="col-4 glass glass-lg">
      <div class="eyebrow">Status</div>
      <div class="glass glass-tight mt-12" id="m4Status" style="border-color:rgba(148,211,193,0.4)"><div class="flex-row"><span class="material-symbols-outlined" style="color:var(--primary);font-size:32px">shield</span><div><b>SAFE</b><div class="text-2 text-sm">Within thresholds</div></div></div></div>
      <div class="grid mt-12" style="gap:10px">
        <div class="col-6 glass glass-tight"><div class="mono">Current NDVI</div><b style="font-size:18px">0.58</b></div>
        <div class="col-6 glass glass-tight"><div class="mono">Trigger prob.</div><b style="font-size:18px">42%</b></div>
        <div class="col-6 glass glass-tight"><div class="mono">Est. payout</div><b style="font-size:18px">12.5M DZD</b></div>
        <div class="col-6 glass glass-tight"><div class="mono">Pool size</div><b style="font-size:18px">340M DZD</b></div>
      </div>
      <h4 class="mt-20" style="font-size:14px">Historical payouts</h4>
      <table class="tbl mt-12"><thead><tr><th>Year</th><th>Event</th><th>Payout</th></tr></thead>
      <tbody>${D.takafulHistory.map(h=>`<tr><td>${h.year}</td><td>${h.event}</td><td>${h.payout}</td></tr>`).join('')}</tbody></table>
    </div>

    <div class="col-12">
      <div class="section-title"><div><div class="eyebrow">Framework</div><h3 style="margin:4px 0">Five-pillar Takaful</h3></div></div>
      <div class="card-grid">
        ${[
          ['DLT-Automated','dns','Smart-contract payouts via permissioned DLT'],
          ['Embedded Bundle','widgets','Cover bundled inside Murabaha/Salam at origination'],
          ['IoT-Calibrated','sensors','Ground sensors validate satellite triggers'],
          ['Carbon-Credit','eco','Premium rebates for regenerative practices'],
          ['API Orchestration','api','National banking & payment integration']
        ].map(([t,i,d])=>`<div class="feature"><div class="ico"><span class="material-symbols-outlined">${i}</span></div><h4>${t}</h4><p>${d}</p></div>`).join('')}
      </div>
    </div>
  </div>`;
}

/* --- M5 P2P Mudaraba --- */
function modM5(){
  return `
  <div class="grid">
    <div class="col-8 glass glass-lg">
      <div class="flex-between mb-12"><div><div class="eyebrow">M5 · P2P Mudaraba</div><h3 style="margin:4px 0">Open projects</h3></div><span class="chip chip-primary">3 active</span></div>
      <div id="m5Projects"></div>
    </div>
    <div class="col-4 glass glass-lg">
      <div class="eyebrow">My portfolio</div>
      <h3 style="margin:4px 0 14px">Investor summary</h3>
      <div class="grid" style="gap:10px">
        <div class="col-12 glass glass-tight"><div class="mono">Total invested</div><div class="kpi-value" style="font-size:26px">${fmt(S.portfolio.invested)} DZD</div></div>
        <div class="col-6 glass glass-tight"><div class="mono">Active</div><b>${S.portfolio.projects}</b></div>
        <div class="col-6 glass glass-tight"><div class="mono">IRR</div><b>${S.portfolio.irr.toFixed(1)}%</b></div>
      </div>
      <h4 class="mt-20" style="font-size:14px">Profit split</h4>
      <div class="canvas-wrap" style="height:180px"><canvas id="m5Donut"></canvas></div>
      <div class="donut-legend"><span><span class="swatch" style="background:#94d3c1"></span>Investor 40%</span><span><span class="swatch" style="background:#a1d820"></span>Farmer 45%</span><span><span class="swatch" style="background:#2DD4BF"></span>OAZIS 15%</span></div>
    </div>
    <div class="col-12 glass glass-lg">
      <div class="eyebrow">Monte Carlo simulation</div>
      <h3 style="margin:4px 0 14px">Projected IRR distribution</h3>
      <div class="canvas-wrap" style="height:220px"><canvas id="m5Monte"></canvas></div>
    </div>
  </div>`;
}

function investorProjectCard(p){
  return `<div class="glass glass-tight mb-12">
    <div class="flex-between"><b>${p.title}</b><span class="chip chip-tier-${p.risk[0]}">${p.risk}</span></div>
    <div class="text-2 text-sm">${p.region} · ${p.size} ha · Score ${p.score} · Target ${p.target}</div>
    <div class="progress mt-12"><span style="width:${p.funded}%"></span></div>
    <div class="flex-between mt-12"><span class="text-2 text-sm">${p.funded}% funded · ROI ${p.roi}</span><button class="btn btn-primary btn-sm" data-invest="${p.id}"><span class="material-symbols-outlined" style="font-size:14px">savings</span> Invest Now</button></div></div>`;
}

/* --- M6 IoT Ijara --- */
function modM6(){
  return `
  <div class="grid">
    <div class="col-12">
      <div class="card-grid">
        ${D.equipment.map(eq=>`
          <div class="glass equip">
            <div class="thumb"><span class="material-symbols-outlined" style="font-size:54px">${eq.ico}</span></div>
            <div><b style="font-size:16px">${eq.name}</b><div class="text-2 text-sm">${eq.id}</div></div>
            <div class="flex-between"><span class="chip chip-primary">${fmt(eq.price)} DZD</span><span class="chip">${eq.months} mo</span><span class="chip chip-secondary">0.5% fee</span></div>
            <button class="btn btn-primary btn-sm mt-12" onclick='openLeaseModal(${JSON.stringify(eq)})'><span class="material-symbols-outlined" style="font-size:14px">tune</span> Configure Lease</button>
          </div>`).join('')}
      </div>
    </div>

    <div class="col-7 glass glass-lg">
      <div class="eyebrow">IoT telemetry</div>
      <h3 style="margin:4px 0 14px">Connected fleet</h3>
      ${D.iot.map(d=>`<div class="switch-row"><div><b>${d.name}</b><div class="text-2 text-sm">${d.id} · ${d.payload}</div></div><div class="flex-row"><span class="status ${d.status==='online'?'ok':'warn'}">${d.status}</span><span class="text-2 text-sm">${d.uptime}</span></div></div>`).join('')}
      <button class="btn btn-ghost mt-12" id="m6Fail" style="width:100%"><span class="material-symbols-outlined">warning</span> Simulate Failure</button>
    </div>

    <div class="col-5 glass glass-lg">
      <div class="eyebrow">Lease progress</div>
      <h3 style="margin:4px 0 14px">Solar Irrigation V2</h3>
      ${gaugeHTML('m6Gauge', 750, {label:'Paid', max:1000, suffix:'%'})}
      <div class="text-center text-2 mt-12">9 of 12 installments paid</div>
      <div class="flex-between mt-20"><span class="text-2 text-sm">Next due</span><b>14 July · 40,313 DZD</b></div>
      <div class="flex-between"><span class="text-2 text-sm">Equity earned</span><b>637,500 DZD</b></div>
    </div>
  </div>`;
}

/* --- M7 SCF --- */
function modM7(){
  return `
  <div class="grid">
    <div class="col-4 glass glass-lg">
      <div class="eyebrow">Distributor</div>
      <h3 style="margin:4px 0 14px">Credit profile · 840 A+</h3>
      ${gaugeHTML('m7Gauge', 840)}
      <div class="text-center mt-12"><span class="chip chip-tier-A">Tier A+</span></div>
      <div class="flex-between mt-20"><span class="text-2 text-sm">Limit</span><b>20M DZD</b></div>
      <div class="flex-between"><span class="text-2 text-sm">Used</span><b>9M (45%)</b></div>
      <div class="progress mt-12"><span style="width:45%"></span></div>
    </div>

    <div class="col-8 glass glass-lg">
      <div class="flex-between mb-12"><div><div class="eyebrow">Open invoices</div><h3 style="margin:4px 0">Invoice financing</h3></div></div>
      <table class="tbl">
        <thead><tr><th>Invoice</th><th>Group</th><th>Commodity</th><th>Value (DZD)</th><th>Status</th><th></th></tr></thead>
        <tbody>${D.invoices.map(i=>`<tr><td class="hash">${i.id}</td><td>${i.group}</td><td>${i.commodity}</td><td>${i.value}</td><td><span class="status ${i.status==='Approved'?'ok':i.status==='Pending'?'warn':'muted'}">${i.status}</span></td><td><button class="btn btn-ghost btn-sm" onclick="toast('Advance','75% advance settles in 24h.')">75% advance</button></td></tr>`).join('')}</tbody>
      </table>
    </div>

    <div class="col-7 glass glass-lg">
      <div class="eyebrow">Liquidity forecast</div>
      <h3 style="margin:4px 0 14px">12-month heatmap</h3>
      <div class="canvas-wrap" style="height:220px"><canvas id="m7Liq"></canvas></div>
    </div>

    <div class="col-5 glass glass-lg">
      <div class="eyebrow">Supply chain</div>
      <h3 style="margin:4px 0 14px">Animated flow</h3>
      <div class="supply-flow">
        <div class="particle"></div><div class="particle p2"></div><div class="particle p3"></div>
        <div class="stage"><span class="material-symbols-outlined ico">factory</span>Manufacturer</div>
        <div class="stage"><span class="material-symbols-outlined ico">warehouse</span>CCLS Centre</div>
        <div class="stage"><span class="material-symbols-outlined ico">store</span>OAIC Delivery</div>
      </div>
      <button class="btn btn-primary mt-20" style="width:100%" onclick="downloadMockPDF('B2B-SCF-Contract')"><span class="material-symbols-outlined">draft</span> Generate B2B Contract</button>
    </div>
  </div>`;
}

/* --- M8 Regen & ESG --- */
function modM8(){
  return `
  <div class="grid">
    <div class="col-6 glass glass-lg">
      <div class="eyebrow">M8 · Carbon credit</div>
      <h3 style="margin:4px 0 14px">Soil organic matter</h3>
      <div class="field"><label>SOC index <span class="field-value" id="vSOC">45</span></label>
        <input type="range" min="0" max="100" value="45" id="rSOC"></div>
      <div class="grid mt-12" style="gap:10px">
        <div class="col-6 glass glass-tight"><div class="mono">Before</div><b style="font-size:18px">1.2 tC/ha</b></div>
        <div class="col-6 glass glass-tight"><div class="mono">After</div><b style="font-size:18px" id="socAfter">3.8 tC/ha</b></div>
      </div>
      <div class="glass glass-tight mt-12" style="background:linear-gradient(135deg,rgba(161,216,32,0.15),rgba(148,211,193,0.05))">
        <div class="flex-between"><span class="text-2 text-sm">Estimated reward</span><b style="color:var(--secondary);font-size:18px" id="socRew">30,400 DZD</b></div>
      </div>
      <div class="canvas-wrap mt-20" style="height:180px"><canvas id="m8Soil"></canvas></div>
    </div>

    <div class="col-3 glass glass-lg" style="background:linear-gradient(135deg,rgba(161,216,32,0.18),rgba(148,211,193,0.05))">
      <div class="eyebrow">OAZIS-Productivity</div>
      <div style="text-align:center">
        <span class="material-symbols-outlined" style="font-size:80px;color:var(--secondary)">eco</span>
        <div class="kpi-value" style="font-size:38px">742</div>
        <div class="chip chip-secondary">High-sustainability tier</div>
      </div>
      <div class="flex-between mt-20"><span class="text-2 text-sm">Carbon credits earned</span><b>14.6 tCO₂</b></div>
      <div class="flex-between"><span class="text-2 text-sm">Water saved</span><b>12,800 m³</b></div>
    </div>

    <div class="col-3 glass glass-lg">
      <div class="eyebrow">Waqf & Zakat</div>
      <h3 style="margin:4px 0 14px">Impact trackers</h3>
      <div class="glass glass-tight"><div class="mono">Waqf contributions</div><b style="font-size:22px">4.2M DZD</b><div class="text-2 text-sm">312 farmers supported</div></div>
      <div class="glass glass-tight mt-12"><div class="mono">Zakat managed</div><b style="font-size:22px">12.3M DZD</b><div class="text-2 text-sm">78% distributed</div><div class="progress mt-12"><span style="width:78%"></span></div></div>
    </div>

    <div class="col-12 glass glass-lg">
      <div class="eyebrow">Impact map</div>
      <h3 style="margin:4px 0 14px">Pilot wilayas heatmap</h3>
      <div class="map" id="impactMap">
        <div class="pin" style="top:30%;left:30%"></div><div class="label" style="top:36%;left:32%">Sétif</div>
        <div class="pin" style="top:46%;left:40%"></div><div class="label" style="top:52%;left:42%">Tiaret</div>
        <div class="pin" style="top:18%;left:48%"></div><div class="label" style="top:24%;left:50%">Blida</div>
        <div class="pin warn" style="top:14%;left:62%"></div><div class="label" style="top:20%;left:64%">Annaba</div>
        <div class="pin" style="top:58%;left:54%"></div><div class="label" style="top:64%;left:56%">Biskra</div>
        <div class="pin" style="top:36%;left:22%"></div><div class="label" style="top:42%;left:24%">Tizi Ouzou</div>
        <div style="position:absolute;bottom:14px;right:14px;font-size:11px;color:var(--text-muted)">Pilot heatmap · 124,000 ha covered</div>
      </div>
    </div>
  </div>`;
}

/* --- M9 OAZIS-LAND --- */
function modM9(){
  return `
  <div class="grid">
    <div class="col-12">
      <div class="card-grid">
        ${D.properties.map(p=>`
          <div class="glass equip">
            <div class="thumb" style="background:linear-gradient(135deg,#0d1f1c,#13302a);color:var(--primary)"><span class="material-symbols-outlined" style="font-size:54px">terrain</span></div>
            <div><b style="font-size:16px">${p.name}</b><div class="text-2 text-sm">${p.region} · ${p.size} ha</div></div>
            <div class="flex-between"><span class="chip chip-primary">${p.irr}% IRR</span><span class="chip">${p.due}/120 DD</span><span class="chip chip-secondary">${p.funded}% funded</span></div>
            <div class="progress"><span style="width:${p.funded}%"></span></div>
            <div class="flex-between mt-12"><span class="text-2 text-sm">Min $${p.min}</span>
              <div class="flex-row"><button class="btn btn-ghost btn-sm" onclick='openLandModal(${JSON.stringify(p)})'>View Details</button><button class="btn btn-primary btn-sm" onclick='openMusharakah(${JSON.stringify(p)})'>Invest Now</button></div></div>
          </div>`).join('')}
      </div>
    </div>

    <div class="col-12 glass glass-lg">
      <div class="eyebrow">M9 · Musharakah Calculator</div>
      <h3 style="margin:4px 0 14px">Diminishing partnership</h3>
      <div class="grid">
        <div class="col-6">
          <div class="field"><label>Initial investment (DZD) <span class="field-value" id="vMi">1,500,000</span></label>
            <input type="range" min="500000" max="5000000" step="50000" value="1500000" id="rMi"></div>
          <div class="field"><label>Monthly contribution (DZD) <span class="field-value" id="vMm">25,000</span></label>
            <input type="range" min="5000" max="100000" step="1000" value="25000" id="rMm"></div>
          <div class="glass glass-tight mt-12">
            <div class="flex-between"><span class="text-2 text-sm">Projected ROI</span><b style="color:var(--primary);font-size:18px">14.8%</b></div>
            <div class="flex-between"><span class="text-2 text-sm">Year-10 ownership</span><b>≈ 1%</b></div>
            <div class="flex-between"><span class="text-2 text-sm">Asset class</span><span class="chip chip-secondary">Asset-Backed SPV</span></div>
          </div>
          <button class="btn btn-primary mt-20" style="width:100%" onclick="generateSPV()"><span class="material-symbols-outlined">description</span> Generate SPV Contracts</button>
        </div>
        <div class="col-6">
          <h4 style="font-size:14px;margin:0 0 8px">Investor ownership</h4>
          ${gaugeHTML('mGauge', 750, {label:'Ownership %', max:1000, suffix:'%'})}
          <h4 style="font-size:14px;margin:18px 0 8px">Equity transition</h4>
          <div class="canvas-wrap" style="height:220px"><canvas id="mEquity"></canvas></div>
        </div>
      </div>
    </div>
  </div>`;
}

/* --------- gauge helper (SVG) --------- */
function gaugeHTML(id, val, opts={}){
  const max = opts.max || 1000;
  const sfx = opts.suffix || '';
  const lab = opts.label || 'OAZIS-Score';
  return `<div class="gauge" id="${id}">
    <svg width="220" height="220" viewBox="0 0 220 220">
      <circle cx="110" cy="110" r="95" stroke="rgba(255,255,255,0.06)" stroke-width="14" fill="none"/>
      <defs><linearGradient id="ggrad_${id}" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stop-color="#94d3c1"/><stop offset="60%" stop-color="#2DD4BF"/><stop offset="100%" stop-color="#a1d820"/>
      </linearGradient></defs>
      <circle cx="110" cy="110" r="95" stroke="url(#ggrad_${id})" stroke-width="14" fill="none"
        stroke-linecap="round" stroke-dasharray="596" stroke-dashoffset="596" class="ggarc"/>
    </svg>
    <div class="gauge-text">
      <div class="value">${val}${sfx}</div>
      <div class="label">${lab}</div>
      <div class="tier"></div>
    </div>
  </div>`;
}
function animateGauge(id, val, max=1000){
  const g = document.getElementById(id); if(!g) return;
  const arc = g.querySelector('.ggarc');
  const len = 596;
  const ratio = Math.min(Math.max(val/max,0),1);
  arc.style.transition='stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)';
  arc.style.strokeDashoffset = (len*(1-ratio)).toFixed(0);
  // animate number
  const v = g.querySelector('.value');
  const start = +(v.textContent.replace(/\D/g,''))||0;
  const dur = 1200; const t0 = performance.now();
  const sfx = v.textContent.replace(/[\d]/g,'').trim();
  function step(t){
    const k = Math.min(1,(t-t0)/dur);
    const cur = Math.round(start + (val-start)*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2));
    v.textContent = cur + (sfx||'');
    if (k<1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* --------- bind module events --------- */
function bindModuleEvents(key){
  if (key==='m1'){
    const recompute = ()=>{
      const ha = +$('#m1Ha').value, y = +$('#m1Y').value;
      $('#m1HaV').textContent=ha; $('#m1YV').textContent=y;
    };
    $('#m1Ha').addEventListener('input',recompute);
    $('#m1Y').addEventListener('input',recompute);
    $('#m1Run').addEventListener('click',()=>{
      S.score = rand(500,950); OAZIS.persist();
      const t = tierOf(S.score);
      animateGauge('m1Gauge', S.score);
      $('#m1Tier').className='chip chip-tier-'+t; $('#m1Tier').textContent='Tier '+t;
      $('#m1Ceil').textContent = fmtDZD(ceilingOf(t));
      $('#m1Marg').textContent = (marginOf(t)*100).toFixed(0)+'%';
      ['b1','b2','b3','b4'].forEach((b,i)=>{const v=rand(40,92); $('#'+b).style.width=v+'%'; $('#bv'+(i+1)).textContent=v+'%';});
      toast('Score refreshed','Updated OAZIS-Score: '+S.score+' · Tier '+t);
    });
  }
  if (key==='m2'){
    renderWRFTable();
    $('#wQty').addEventListener('input',e=>{
      const q = +e.target.value; const val = q*4500; const cred = Math.floor(val*0.7);
      $('#vWQ').textContent = fmt(q);
      $('#wEst').textContent = fmt(val)+' DZD';
      $('#wCred').textContent = fmt(cred)+' DZD';
    });
    $('#wIssue').addEventListener('click',()=>{
      const id='WRF-'+Math.random().toString(36).slice(2,6).toUpperCase();
      const tok={id, hash:sha(), status:'ACTIVE', value:(+$('#wQty').value)*4500, grain:$('#wGrain').value, qty:+$('#wQty').value};
      S.wrfTokens.unshift(tok); OAZIS.persist();
      renderWRFTable();
      toast('WRF issued','Token '+id+' registered on permissioned DLT.');
    });
  }
  if (key==='m3'){
    const r1=$('#rMHa2'); const recM=()=>{
      const ha=+r1.value; $('#vMHa2').textContent=ha;
      const base=ha*(D.costs.seed+D.costs.fert+D.costs.labour);
      const marg=base*0.12; const tak=base*0.02; const tot=base+marg+tak;
      $('#m3Base').textContent=fmtDZD(base);
      $('#m3Marg').textContent=fmtDZD(marg);
      $('#m3Tak').textContent=fmtDZD(tak);
      $('#m3Tot').textContent=fmtDZD(tot);
    }; r1.addEventListener('input',recM); recM();
    const ry=$('#rSy'), rh=$('#rSh'), rd=$('#rSd');
    const recS=()=>{
      const y=+ry.value, h=+rh.value, d=+rd.value;
      $('#vSy').textContent=y; $('#vSh').textContent=h; $('#vSd').textContent=d;
      const liq = (h*y)*(D.costs.oaic*(1-d/100));
      const irr = 12 + (d-5)*0.8;
      $('#sLiq').textContent = fmtDZD(liq);
      $('#sIRR').textContent = irr.toFixed(1)+'%';
    }; [ry,rh,rd].forEach(e=>e.addEventListener('input',recS)); recS();
  }
  if (key==='m4'){
    $('#m4Sim').addEventListener('click',()=>{
      const data = Array(30).fill(0).map((_,i)=>i<14?0.55-i*0.018:0.30+(Math.random()*0.04));
      OAZIS.charts.ndvi('m4Chart',{data, trigger:S.ndviTrigger, exit:S.ndviExit});
      $('#m4Status').style.borderColor='rgba(255,180,171,0.5)';
      $('#m4Status').innerHTML='<div class="flex-row"><span class="material-symbols-outlined" style="color:var(--error);font-size:32px">warning</span><div><b style="color:var(--error)">RED · Trigger</b><div class="text-2 text-sm">NDVI below 0.45</div></div></div>';
      toast('Drought detected','Payout of 450,000 DZD initiated via BaridiPay.','warn');
    });
    $('#m4Reset').addEventListener('click',()=>{
      OAZIS.charts.ndvi('m4Chart',{trigger:S.ndviTrigger,exit:S.ndviExit});
      $('#m4Status').style.borderColor='rgba(148,211,193,0.4)';
      $('#m4Status').innerHTML='<div class="flex-row"><span class="material-symbols-outlined" style="color:var(--primary);font-size:32px">shield</span><div><b>SAFE</b><div class="text-2 text-sm">Within thresholds</div></div></div>';
    });
  }
  if (key==='m5'){
    $('#m5Projects').innerHTML = D.mudaraba.map(p=>investorProjectCard(p)).join('');
    $$('#m5Projects [data-invest]').forEach(b=>b.addEventListener('click',()=>openInvestModal(b.dataset.invest)));
  }
  if (key==='m6'){
    $('#m6Fail')?.addEventListener('click',()=>toast('IoT alert','Solar Pump · Sétif reporting reduced output (−18%).','warn'));
  }
  if (key==='m8'){
    const r=$('#rSOC'); r.addEventListener('input',()=>{
      const v=+r.value; $('#vSOC').textContent=v;
      const after = (1.2 + (v/100)*4).toFixed(1);
      $('#socAfter').textContent = after+' tC/ha';
      $('#socRew').textContent = fmt(Math.round(after*1000*8))+' DZD';
    });
  }
  if (key==='m9'){
    const ri=$('#rMi'), rm=$('#rMm');
    const rec=()=>{
      $('#vMi').textContent=fmt(+ri.value);
      $('#vMm').textContent=fmt(+rm.value);
      const own = Math.round( (+ri.value/5000000)*60 + (+rm.value/100000)*15 );
      animateGauge('mGauge', Math.min(own,100), 100);
      const g=$('#mGauge'); if(g){g.querySelector('.value').textContent = Math.min(own,100)+'%';}
      OAZIS.charts.equityBars('mEquity', Math.min(own,80));
    };
    ri.addEventListener('input',rec); rm.addEventListener('input',rec); rec();
  }
}
function initModuleCharts(key){
  if (key==='m1'){ animateGauge('m1Gauge', S.score); }
  if (key==='m2'){ OAZIS.charts.oaicPrice('oaicPrice'); }
  if (key==='m4'){ OAZIS.charts.ndvi('m4Chart',{trigger:S.ndviTrigger,exit:S.ndviExit}); }
  if (key==='m5'){ OAZIS.charts.donut('m5Donut'); OAZIS.charts.monteCarlo('m5Monte'); }
  if (key==='m6'){ animateGauge('m6Gauge', 750, 1000); const g=$('#m6Gauge'); if(g){g.querySelector('.value').textContent='75%';} }
  if (key==='m7'){ animateGauge('m7Gauge', 840); OAZIS.charts.liquidity('m7Liq'); }
  if (key==='m8'){ OAZIS.charts.soil('m8Soil'); }
  if (key==='m9'){ animateGauge('mGauge', 30, 100); const g=$('#mGauge'); if(g){g.querySelector('.value').textContent='30%';} OAZIS.charts.equityBars('mEquity', 30); }
}

function renderWRFTable(){
  $('#wrfTable').innerHTML = S.wrfTokens.map(t=>`<tr><td class="hash">${t.id}</td><td class="hash">${t.hash}</td><td><span class="status ${t.status==='ACTIVE'?'ok':'muted'}">${t.status}</span></td><td>${fmt(t.value)} DZD</td></tr>`).join('');
}

/* ==================================================================
   MODALS — Invest, Lease, Land, Forum, Expert, User
   ================================================================== */
window.openInvestModal = function(id){
  const p = D.mudaraba.find(x=>x.id===id);
  openModal(`
    <div class="modal-head"><h3>Invest in · ${p.title}</h3><button class="modal-close" onclick="closeModal()">×</button></div>
    <div class="text-2 text-sm mb-12">${p.region} · ${p.size} ha · Risk ${p.risk} · Target ${p.target} · ROI ${p.roi}</div>
    <div class="field"><label>Amount (DZD) <span class="field-value" id="ivV">50,000</span></label>
      <input type="range" id="ivR" min="5000" max="2000000" step="1000" value="50000"></div>
    <div class="glass glass-tight"><div class="flex-between"><span class="text-2 text-sm">Projected investor share (40%)</span><b id="ivShare" style="color:var(--primary)">+6,500 DZD/yr</b></div>
    <div class="flex-between"><span class="text-2 text-sm">Profit split</span><b>40 / 45 / 15</b></div></div>
    <div class="flex-row mt-20" style="gap:10px">
      <button class="btn btn-ghost" onclick="downloadMockPDF('Mudaraba-Agreement-${id}')"><span class="material-symbols-outlined">description</span> Download Mudaraba</button>
      <button class="btn btn-primary" style="flex:1" onclick='confirmInvest()'>Confirm investment</button>
    </div>`);
  const r=$('#ivR');
  r.addEventListener('input',()=>{
    $('#ivV').textContent = fmt(+r.value);
    const proj = +r.value*0.13*0.4;
    $('#ivShare').textContent = '+'+fmt(Math.round(proj))+' DZD/yr';
  });
};
window.confirmInvest = function(){
  const amt = +$('#ivR').value;
  S.portfolio.invested += amt; S.portfolio.projects += 1; OAZIS.persist();
  closeModal(); toast('Investment confirmed','+'+fmt(amt)+' DZD allocated · Mudaraba contract issued.');
  if ($('#dashContainer').style.display!=='none' && S.role==='investor') renderRoleDashboard();
};

window.openLeaseModal = function(eq){
  openModal(`
    <div class="modal-head"><h3>Configure Lease · ${eq.name}</h3><button class="modal-close" onclick="closeModal()">×</button></div>
    <div class="text-2 text-sm mb-12">Price ${fmt(eq.price)} DZD · 0.5% service fee/mo</div>
    <div class="field"><label>Duration (months)</label>
      <select class="input" id="lzM"><option value="12">12 months</option><option value="24" ${eq.months===24?'selected':''}>24 months</option><option value="36" ${eq.months===36?'selected':''}>36 months</option></select></div>
    <div class="glass glass-tight"><div class="flex-between"><span class="text-2 text-sm">Monthly rent</span><b id="lzM2" style="color:var(--primary)">—</b></div>
    <div class="flex-between"><span class="text-2 text-sm">Total payable</span><b id="lzM3">—</b></div></div>
    <div class="flex-row mt-20"><button class="btn btn-primary" style="flex:1" onclick="downloadMockPDF('Ijara-Contract-${eq.id}'); closeModal();"><span class="material-symbols-outlined">draft</span> Initiate Ijara</button></div>
  `);
  const calc = ()=>{ const m=+$('#lzM').value; const rent = (eq.price/m)+(eq.price*0.005); $('#lzM2').textContent=fmtDZD(rent); $('#lzM3').textContent=fmtDZD(rent*m); };
  $('#lzM').addEventListener('change',calc); calc();
};

window.openLandModal = function(p){
  openModal(`
    <div class="modal-head"><h3>${p.name} · ${p.region}</h3><button class="modal-close" onclick="closeModal()">×</button></div>
    <div class="grid">
      <div class="col-6">
        <div class="thumb" style="height:160px;border-radius:14px;background:linear-gradient(135deg,#0d1f1c,#13302a);display:grid;place-items:center;color:var(--primary)"><span class="material-symbols-outlined" style="font-size:54px">terrain</span></div>
        <div class="flex-between mt-12"><span class="chip chip-primary">${p.irr}% IRR</span><span class="chip">${p.due}/120 DD</span><span class="chip chip-secondary">${p.funded}% funded</span></div>
        <div class="progress mt-12"><span style="width:${p.funded}%"></span></div>
      </div>
      <div class="col-6">
        <h4 style="margin:0 0 8px">Due-diligence summary (120 points)</h4>
        <div class="bar-row"><span class="label">Land title clarity</span><span class="bar"><span style="width:96%"></span></span><span class="val">29/30</span></div>
        <div class="bar-row"><span class="label">Soil & climate</span><span class="bar"><span style="width:80%"></span></span><span class="val">24/30</span></div>
        <div class="bar-row"><span class="label">Operational track</span><span class="bar"><span style="width:73%"></span></span><span class="val">22/30</span></div>
        <div class="bar-row"><span class="label">Financial</span><span class="bar"><span style="width:63%"></span></span><span class="val">19/30</span></div>
      </div>
    </div>
    <div class="flex-row mt-20"><button class="btn btn-ghost" onclick="closeModal()">Close</button><button class="btn btn-primary" style="flex:1" onclick="closeModal(); openMusharakah(${JSON.stringify(p).replace(/"/g,'&quot;')})">Invest Now</button></div>
  `, true);
};
window.openMusharakah = function(p){
  location.hash='#platform/m9';
  setTimeout(()=>toast('Calculator ready','Loaded '+p.name+' into Musharakah calculator.'),300);
};
window.generateSPV = function(){
  ['Shirkat-al-Milk','Ijarah','Wad-Promise'].forEach((n,i)=>setTimeout(()=>downloadMockPDF('SPV-'+n),i*400));
  toast('SPV contracts ready','3 PDFs generated · Shirkat al-Milk · Ijarah · Wa\'d.');
};

window.openForumModal = function(){
  openModal(`
    <div class="modal-head"><h3>Start a discussion</h3><button class="modal-close" onclick="closeModal()">×</button></div>
    <div class="field"><label>Title</label><input class="input" placeholder="What's your question?"/></div>
    <div class="field"><label>Category</label>
      <select class="input"><option>Agronomy</option><option>Sharia & Finance</option><option>IoT & Equipment</option><option>OAZIS-LAND</option></select></div>
    <div class="field"><label>Message</label><textarea class="input" rows="4" placeholder="Describe your topic..."></textarea></div>
    <div class="flex-row mt-12"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" style="flex:1" onclick="closeModal(); toast('Discussion posted','Your topic is live in the forum.')">Post</button></div>
  `);
};
window.openExpertModal = function(){
  openModal(`
    <div class="modal-head"><h3>Ask an Expert</h3><button class="modal-close" onclick="closeModal()">×</button></div>
    <div class="text-2 text-sm mb-12">An OAZIS specialist will reply within 24h.</div>
    <div class="field"><label>Topic</label>
      <select class="input"><option>OAZIS-Score</option><option>Murabaha / Salam</option><option>Takaful</option><option>OAZIS-LAND</option><option>IoT Ijara</option></select></div>
    <div class="field"><label>Question</label><textarea class="input" rows="4" placeholder="Type your question..."></textarea></div>
    <div class="field"><label>Email</label><input class="input" placeholder="you@example.com"/></div>
    <div class="flex-row"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" style="flex:1" onclick="closeModal(); toast('Question received','An expert will respond within 24h.')">Send</button></div>
  `);
};
window.openUserModal = function(){
  openModal(`
    <div class="modal-head"><h3>Add user</h3><button class="modal-close" onclick="closeModal()">×</button></div>
    <div class="field"><label>Full name</label><input class="input" placeholder="e.g. Yasmine Hamidi"/></div>
    <div class="field"><label>Role</label>
      <select class="input"><option>Farmer</option><option>Distributor</option><option>Agronomist</option><option>Investor</option></select></div>
    <div class="field"><label>Region</label>
      <select class="input">${D.regions.map(r=>`<option>${r}</option>`).join('')}</select></div>
    <div class="flex-row"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" style="flex:1" onclick="closeModal(); toast('User added','Onboarding email sent.')">Add user</button></div>
  `);
};

/* --------- mock PDF download --------- */
window.downloadMockPDF = function(name){
  const blob = new Blob([`OAZIS · ${name}\n\nThis is a mock contract artifact generated by the OAZIS demo.\nIssued ${new Date().toISOString()}\nHash ${sha()}\n\nSharia-compliant · Law 25-10 · AAOIFI standards.`], {type:'text/plain'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name+'.txt'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  toast('Contract ready','Downloaded '+name);
};

/* ==================================================================
   CAPITAL HUB
   ================================================================== */
let _capInit=false;
function initCapital(){
  $('#capitalProjects').innerHTML = D.mudaraba.map(p=>investorProjectCard(p)).join('');
  $$('#capitalProjects [data-invest]').forEach(b=>b.addEventListener('click',()=>openInvestModal(b.dataset.invest)));
  $('#capitalSalam').innerHTML = `
    <div class="glass glass-tight mb-12"><div class="flex-between"><b>Salam · F-1042 Sétif</b><span class="chip chip-primary">Active</span></div>
    <div class="text-2 text-sm">40 ha · 45 Qx/ha · 8% discount · IRR 14.4%</div><div class="progress mt-12"><span style="width:35%"></span></div></div>
    <div class="glass glass-tight mb-12"><div class="flex-between"><b>Salam · F-1187 Tiaret</b><span class="chip">Pending harvest</span></div>
    <div class="text-2 text-sm">28 ha · 38 Qx/ha · 10% discount · IRR 16.0%</div><div class="progress mt-12"><span style="width:62%"></span></div></div>
    <div class="glass glass-tight"><div class="flex-between"><b>Salam · F-1255 Annaba</b><span class="chip chip-secondary">Funded</span></div>
    <div class="text-2 text-sm">60 ha · 32 Qx/ha · 12% discount · IRR 17.6%</div><div class="progress mt-12"><span style="width:20%"></span></div></div>
  `;
  $('#capitalWRF').innerHTML = `<table class="tbl">
    <thead><tr><th>Token</th><th>Grain</th><th>Value</th><th>Status</th></tr></thead>
    <tbody>${S.wrfTokens.slice(0,4).map(t=>`<tr><td class="hash">${t.id}</td><td>${t.grain}</td><td>${fmt(t.value)} DZD</td><td><span class="status ${t.status==='ACTIVE'?'ok':'muted'}">${t.status}</span></td></tr>`).join('')}</tbody></table>`;
  $('#activityFeed').innerHTML = D.activity.map(a=>`<tr><td class="hash">${a.time}</td><td>${a.inst}</td><td>${a.cp}</td><td>${a.amount}</td><td><span class="status ${a.status==='Settled'||a.status==='Active'||a.status==='Funded'||a.status==='Disbursed'?'ok':'warn'}">${a.status}</span></td><td class="hash">${a.hash}</td></tr>`).join('');
  setTimeout(()=>OAZIS.charts.donut('capitalDonut'),60);
  _capInit=true;
}

/* ==================================================================
   INTELLIGENCE — Three.js globe + charts + AI chat
   ================================================================== */
let _intelInit=false;
function initIntelligence(){
  setTimeout(()=>{OAZIS.charts.spi('spiChart'); OAZIS.charts.soil('soilChart');},60);
  if (!_intelInit){ initGlobe(); seedAI(); _intelInit=true; }
}
function seedAI(){
  const chat = $('#aiChat'); if(!chat) return;
  pushAI('Hello! I\'m your OAZIS AI agronomist. Ask me about NDVI, soil, rotation, weather, or finance.');
  $('#aiSend').addEventListener('click', sendAI);
  $('#aiInput').addEventListener('keydown',e=>{ if(e.key==='Enter') sendAI(); });
  $$('[data-ai]').forEach(b=>b.addEventListener('click',()=>{ $('#aiInput').value=b.dataset.ai; sendAI(); }));
}
function pushAI(text, me){
  const chat = $('#aiChat'); if(!chat) return;
  const div = document.createElement('div');
  div.style.cssText = 'background:'+(me?'rgba(148,211,193,0.15)':'rgba(255,255,255,0.04)')+';border:1px solid var(--border);padding:10px 12px;border-radius:12px;font-size:13px;align-self:'+(me?'flex-end':'flex-start')+';max-width:90%';
  div.innerHTML = (me?'':'<span class="mono" style="color:var(--primary);display:block;margin-bottom:4px">AI · Agronomist</span>')+text;
  chat.appendChild(div); chat.scrollTop = chat.scrollHeight;
}
function sendAI(){
  const q = $('#aiInput').value.trim(); if(!q) return;
  pushAI(q,true); $('#aiInput').value='';
  setTimeout(()=>{
    let a = 'Based on the latest Sentinel-2 readings and SPI for your region, here is my recommendation: ';
    if (/irrigat/i.test(q)) a += 'soil moisture is currently 24% — irrigate within the next 48 hours, ideally before Day 4 when heat-stress probability rises.';
    else if (/rotat/i.test(q)) a += 'rotating to lentils next year will lift your OAZIS-Score by ~30 points and reduce N input cost by 18%.';
    else if (/risk/i.test(q)) a += 'yield risk this season is moderate (NDVI 0.58, SPI −0.6). Embedded Takaful trigger remains 8 pp away.';
    else a += 'I recommend monitoring NDVI weekly. Consider light irrigation if values drop below 0.50.';
    pushAI(a);
  },600);
}

function initGlobe(){
  const el = $('#globeWrap'); if(!el || !window.THREE) return;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(45, el.clientWidth/el.clientHeight, 0.1, 1000);
  cam.position.z = 8;
  const ren = new THREE.WebGLRenderer({alpha:true, antialias:true});
  ren.setSize(el.clientWidth, el.clientHeight); ren.setPixelRatio(window.devicePixelRatio);
  el.innerHTML=''; el.appendChild(ren.domElement);
  // globe
  const geo = new THREE.SphereGeometry(2.5, 64, 64);
  const mat = new THREE.MeshStandardMaterial({color:0x0e1c19, metalness:0.4, roughness:0.6, emissive:0x0a1612});
  const sphere = new THREE.Mesh(geo, mat); scene.add(sphere);
  // wire overlay
  const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color:0x94d3c1, wireframe:true, transparent:true, opacity:0.18}));
  scene.add(wire);
  // glow
  const glow = new THREE.Mesh(new THREE.SphereGeometry(2.7, 32, 32), new THREE.MeshBasicMaterial({color:0x2DD4BF, transparent:true, opacity:0.06}));
  scene.add(glow);
  // pins (4 pilot wilayas — approximate lat/lon)
  const cities = [
    {n:'Sétif',  lat:36.19, lon:5.41},
    {n:'Tiaret', lat:35.37, lon:1.32},
    {n:'Blida',  lat:36.47, lon:2.83},
    {n:'Annaba', lat:36.90, lon:7.76},
    {n:'Algiers',lat:36.75, lon:3.06}
  ];
  cities.forEach(c=>{
    const phi=(90-c.lat)*Math.PI/180, theta=(c.lon+180)*Math.PI/180;
    const x = -2.55*Math.sin(phi)*Math.cos(theta);
    const z =  2.55*Math.sin(phi)*Math.sin(theta);
    const y =  2.55*Math.cos(phi);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.06,12,12), new THREE.MeshBasicMaterial({color:0xa1d820}));
    pin.position.set(x,y,z); scene.add(pin);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.08,0.12,24), new THREE.MeshBasicMaterial({color:0x94d3c1, transparent:true, opacity:0.6, side:THREE.DoubleSide}));
    ring.position.set(x,y,z); ring.lookAt(0,0,0); scene.add(ring);
  });
  scene.add(new THREE.AmbientLight(0xffffff,0.7));
  const dir = new THREE.DirectionalLight(0x94d3c1,0.9); dir.position.set(5,3,5); scene.add(dir);
  let rot = 0;
  (function animate(){
    rot += 0.0025;
    sphere.rotation.y = rot;
    wire.rotation.y = rot;
    requestAnimationFrame(animate);
    ren.render(scene,cam);
  })();
  window.addEventListener('resize',()=>{
    if (!el.clientWidth) return;
    cam.aspect = el.clientWidth/el.clientHeight; cam.updateProjectionMatrix();
    ren.setSize(el.clientWidth, el.clientHeight);
  });
}

/* ==================================================================
   OS — Terminal
   ================================================================== */
let _osInit=false;
function initOS(){
  if (_osInit) return; _osInit=true;
  const term = $('#terminal');
  const banner = [
    '<span class="p">▲ OAZIS Operating System</span> <span class="s">v1.0.0</span>',
    'Connected to <span class="s">DLT-Algeria</span> · <span class="s">Sentinel-2</span> · <span class="s">BaridiPay</span>',
    'Type <span class="s">help</span> to list commands. <span class="s">⌘K</span> for the palette.',
    ''
  ];
  banner.forEach(line=>logTerm(line));
  $('#cmdInput').addEventListener('keydown',e=>{
    if (e.key==='Enter'){ const v = e.target.value; e.target.value=''; execCmd(v); }
  });
  $('#osClear').addEventListener('click',()=>{ term.innerHTML=''; banner.forEach(l=>logTerm(l)); });
}
function logTerm(html){
  const t=$('#terminal'); const d=document.createElement('div'); d.className='line'; d.innerHTML=html; t.appendChild(d); t.scrollTop=t.scrollHeight;
}
window.execCmd = function(raw){
  if (!raw) return;
  logTerm('<span class="p">~ $</span> '+raw);
  const [cmd, ...args] = raw.trim().split(/\s+/);
  switch((cmd||'').toLowerCase()){
    case 'help':
      logTerm('Available: <span class="s">score [region] [ha] [crop]</span> · <span class="s">drought-sim</span> · <span class="s">wrf-issue [qty] [grain]</span> · <span class="s">payout [amount] [rail]</span> · <span class="s">role [name]</span> · <span class="s">clear</span>');
      break;
    case 'score': {
      const sc = rand(500,950); S.score=sc; OAZIS.persist();
      logTerm('Computing satellite score for <span class="s">'+(args[0]||'Sétif')+'</span> · '+(args[1]||40)+' ha · '+(args.slice(2).join(' ')||'wheat'));
      logTerm('OAZIS-Score = <span class="p">'+sc+'</span> · Tier <span class="p">'+tierOf(sc)+'</span> · Ceiling <span class="p">'+fmt(ceilingOf(tierOf(sc)))+' DZD</span>');
      toast('Score computed','OAZIS-Score: '+sc+' · Tier '+tierOf(sc));
      break;
    }
    case 'drought-sim':
      logTerm('NDVI series dropped to <span class="p">0.32</span> — TRIGGER met.');
      logTerm('Payout of <span class="p">450,000 DZD</span> queued via BaridiPay.');
      toast('Drought trigger','Payout of 450,000 DZD via BaridiPay.','warn'); break;
    case 'wrf-issue': {
      const qty=+args[0]||5000, grain=args.slice(1).join(' ')||'Durum wheat';
      const id='WRF-'+Math.random().toString(36).slice(2,6).toUpperCase(), hash=sha();
      const tok={id, hash, status:'ACTIVE', value:qty*4500, grain, qty};
      S.wrfTokens.unshift(tok); OAZIS.persist();
      logTerm('Token <span class="s">'+id+'</span> issued · '+hash);
      logTerm('Collateral value <span class="p">'+fmt(qty*4500)+' DZD</span> · credit ceiling <span class="p">'+fmt(qty*4500*0.7)+' DZD</span>');
      toast('WRF issued','Token '+id+' registered.'); break;
    }
    case 'payout': {
      const amt=+args[0]||450000, rail=args[1]||'baridipay';
      logTerm('Payout of <span class="p">'+fmt(amt)+' DZD</span> via <span class="s">'+rail+'</span> · settled in 1.2s.');
      toast('Payout settled', fmt(amt)+' DZD via '+rail); break;
    }
    case 'role':
      if (args[0] && Roles[args[0]]){ setRole(args[0]); logTerm('Role → <span class="p">'+args[0]+'</span>'); }
      else logTerm('Usage: role [farmer|distributor|agronomist|admin|investor]'); break;
    case 'clear': $('#terminal').innerHTML=''; break;
    default: logTerm('Unknown command. Try <span class="s">help</span>.');
  }
};

/* ==================================================================
   KNOWLEDGE
   ================================================================== */
let _kInit=false;
function initKnowledge(){
  if (_kInit){ return; } _kInit=true;
  $('#workshopsGrid').innerHTML = D.workshops.map(w=>`
    <div class="media-card">
      <div class="media-thumb"><span class="tag">${w.tags[0]}</span>${w.title.split(' ').map(s=>s[0]).slice(0,3).join('')}</div>
      <div class="media-body"><h4>${w.title}</h4><p>${w.instructor}</p>
      <div class="media-meta"><span>${w.date}</span><span>${w.dur}</span></div>
      <button class="btn btn-primary btn-sm mt-12" onclick="toast('Registered','You are signed up.')" style="width:100%">Register</button></div></div>`).join('');
  $('#coursesList').innerHTML = D.courses.map(c=>`<div class="glass glass-tight mb-12"><b>${c.title}</b><div class="text-2 text-sm">${c.level}</div><div class="progress mt-12"><span style="width:${c.progress}%"></span></div><div class="flex-between mt-12"><span class="text-2 text-sm">${c.progress}% complete</span><button class="btn btn-ghost btn-sm" onclick="toast('Course resumed','Starting where you left off.')">${c.progress>0?'Continue':'Start'}</button></div></div>`).join('');
  $('#articlesList').innerHTML = D.articles.map(a=>`<div class="glass glass-tight mb-12"><b>${a.title}</b><p class="text-2 text-sm">${a.summary}</p><div class="flex-between mt-12"><span class="text-2 text-sm">${a.read}</span><button class="btn btn-ghost btn-sm" onclick='openArticleModal(${JSON.stringify(a)})'>Read more</button></div></div>`).join('');
  $('#videosList').innerHTML = D.videos.map(v=>`<div class="glass glass-tight mb-12"><div style="height:120px;border-radius:10px;background:linear-gradient(135deg,#0d1f1c,#13302a);display:grid;place-items:center;color:var(--primary)"><span class="material-symbols-outlined" style="font-size:36px">play_circle</span></div><div class="flex-between mt-12"><div><b>${v.title}</b><div class="text-2 text-sm">${v.dur}</div></div><button class="btn btn-ghost btn-sm" onclick="toast('Playing video','Opening player...')">Watch</button></div></div>`).join('');
  $('#newsGrid').innerHTML = D.news.map(n=>`<div class="col-6 glass glass-lg"><div class="mono">${n.date} · ${n.source}</div><h3 style="margin:6px 0">${n.headline}</h3><p class="text-2 text-sm">${n.summary}</p><button class="btn btn-ghost btn-sm mt-12" onclick='openNewsModal(${JSON.stringify(n)})'>Read more</button></div>`).join('');
  $('#forumTopics').innerHTML = D.forum.map(f=>`<tr><td><b>${f.topic}</b></td><td>${f.author}</td><td>${f.replies}</td><td>${f.last}</td><td>${f.tags.map(t=>'<span class="chip">'+t+'</span>').join(' ')}</td></tr>`).join('');
  $$('.tab-btn').forEach(b=>b.addEventListener('click',()=>{
    $$('.tab-btn').forEach(x=>x.classList.toggle('active',x===b));
    $$('.tab-panel').forEach(p=>p.classList.toggle('active', p.id==='tab-'+b.dataset.tab));
  }));
}
window.openArticleModal = function(a){
  openModal(`<div class="modal-head"><h3>${a.title}</h3><button class="modal-close" onclick="closeModal()">×</button></div>
  <div class="text-2 text-sm mb-12">${a.read} read</div>
  <p>${a.summary}</p>
  <p class="text-2">This article is part of the OAZIS Knowledge Hub. Continue reading on the full platform for charts, interactive examples and a downloadable PDF version of the analysis.</p>
  <div class="flex-row mt-20"><button class="btn btn-ghost" onclick="closeModal()">Close</button><button class="btn btn-primary" onclick="toast('Bookmarked','Saved to your library.')">Bookmark</button></div>`, true);
};
window.openNewsModal = function(n){
  openModal(`<div class="modal-head"><h3>${n.headline}</h3><button class="modal-close" onclick="closeModal()">×</button></div>
  <div class="text-2 text-sm mb-12">${n.date} · ${n.source}</div><p>${n.summary}</p>
  <p class="text-2">The OAZIS news desk publishes daily briefs across satellite intelligence, Islamic finance and agricultural policy. Subscribe to the weekly digest for a curated round-up.</p>
  <div class="flex-row mt-20"><button class="btn btn-ghost" onclick="closeModal()">Close</button><button class="btn btn-primary" onclick="toast('Subscribed','Weekly digest enabled.')">Subscribe</button></div>`, true);
};

/* ==================================================================
   COUNTERS & SCROLL ANIMATIONS
   ================================================================== */
function animateCounters(){
  $$('.ticker').forEach(el=>{
    if (el.dataset.done) return;
    el.dataset.done='1';
    const end = +el.dataset.count;
    const dur = 1200; const t0 = performance.now();
    function step(t){
      const k = Math.min(1,(t-t0)/dur);
      const v = Math.round(end*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2));
      el.textContent = v.toLocaleString('en-US');
      if (k<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

/* --------- BOOT --------- */
document.addEventListener('DOMContentLoaded', ()=>{
  setRole(S.role);
  route();
  animateCounters();
  // Keyboard shortcuts
  document.addEventListener('keydown',e=>{
    if ((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); $('#cmdInput')?.focus(); location.hash='#os'; }
    if (e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA') return;
    if (e.key==='d'){ if (location.hash.startsWith('#platform')) $('#m4Sim')?.click(); }
    if (e.key==='r'){ const roles=Object.keys(Roles); const i=roles.indexOf(S.role); setRole(roles[(i+1)%roles.length]); }
    if (e.key==='1') location.hash='#platform/m1';
    if (e.key==='4') location.hash='#platform/m4';
  });
});

})();
