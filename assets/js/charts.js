/* OAZIS – Chart.js helpers */
window.OAZIS = window.OAZIS || {};
OAZIS.charts = {};

(function(){
  if (!window.Chart) return;
  Chart.defaults.color = '#bfc9c4';
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.font.size = 11;
  Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
})();

// destroy existing chart by canvas id
OAZIS.charts.kill = function(id){
  const c = OAZIS.charts._inst && OAZIS.charts._inst[id];
  if (c) { c.destroy(); delete OAZIS.charts._inst[id]; }
};
OAZIS.charts._inst = {};
OAZIS.charts._reg = function(id,inst){ OAZIS.charts._inst[id]=inst; return inst; };

OAZIS.charts.ndvi = function(canvasId, opts={}){
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  OAZIS.charts.kill(canvasId);
  const days = Array.from({length:30}, (_,i)=>`D${i+1}`);
  const base = opts.data || Array.from({length:30}, (_,i)=>{
    const x = i/29;
    return 0.55 + Math.sin(x*Math.PI*1.8)*0.15 + (Math.random()-0.5)*0.04;
  });
  const trig = opts.trigger ?? OAZIS.state.ndviTrigger;
  const exit = opts.exit ?? OAZIS.state.ndviExit;
  const grad = ctx.getContext('2d').createLinearGradient(0,0,0,260);
  grad.addColorStop(0,'rgba(148,211,193,0.4)');
  grad.addColorStop(1,'rgba(148,211,193,0)');
  const inst = new Chart(ctx,{
    type:'line',
    data:{labels:days, datasets:[
      {label:'NDVI', data:base, borderColor:'#94d3c1', backgroundColor:grad, tension:0.35, fill:true, borderWidth:2, pointRadius:0, pointHoverRadius:4},
      {label:'Trigger', data:Array(30).fill(trig), borderColor:'#ffb4ab', borderDash:[6,4], borderWidth:1.5, pointRadius:0, fill:false},
      {label:'Exit',    data:Array(30).fill(exit), borderColor:'#facc15', borderDash:[6,4], borderWidth:1.5, pointRadius:0, fill:false},
    ]},
    options:{responsive:true, maintainAspectRatio:false,
      scales:{y:{min:0.3,max:0.9,grid:{color:'rgba(255,255,255,0.04)'},ticks:{stepSize:0.1}},x:{grid:{display:false},ticks:{maxTicksLimit:6}}},
      plugins:{legend:{position:'bottom',labels:{boxWidth:10,boxHeight:10,padding:14}},tooltip:{backgroundColor:'#1a1c1e',borderColor:'#94d3c1',borderWidth:1}}
    }
  });
  return OAZIS.charts._reg(canvasId,inst);
};

OAZIS.charts.oaicPrice = function(canvasId){
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  OAZIS.charts.kill(canvasId);
  const labels = ['M-11','M-10','M-9','M-8','M-7','M-6','M-5','M-4','M-3','M-2','M-1','Now'];
  const data = [4500,4520,4480,4550,4600,4720,4800,4900,5100,5400,5750,6000];
  const grad = ctx.getContext('2d').createLinearGradient(0,0,0,180);
  grad.addColorStop(0,'rgba(161,216,32,0.35)');
  grad.addColorStop(1,'rgba(161,216,32,0)');
  const inst = new Chart(ctx,{type:'line',
    data:{labels,datasets:[{label:'DZD/Qx',data,borderColor:'#a1d820',backgroundColor:grad,tension:0.3,fill:true,borderWidth:2,pointRadius:0}]},
    options:{responsive:true,maintainAspectRatio:false,
      scales:{y:{grid:{color:'rgba(255,255,255,0.04)'}},x:{grid:{display:false}}},
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#1a1c1e'}}}
  });
  return OAZIS.charts._reg(canvasId,inst);
};

OAZIS.charts.monteCarlo = function(canvasId){
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  OAZIS.charts.kill(canvasId);
  const bins = ['2%','4%','6%','8%','10%','12%','14%','16%','18%','20%'];
  const data = [4,9,18,32,58,86,72,46,22,7];
  const inst = new Chart(ctx,{type:'bar',
    data:{labels:bins,datasets:[{label:'Frequency',data,backgroundColor:'rgba(148,211,193,0.7)',borderRadius:6}]},
    options:{responsive:true,maintainAspectRatio:false,
      scales:{y:{grid:{color:'rgba(255,255,255,0.04)'}},x:{grid:{display:false}}},
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#1a1c1e'}}}
  });
  return OAZIS.charts._reg(canvasId,inst);
};

OAZIS.charts.donut = function(canvasId, vals=[40,45,15], colors=['#94d3c1','#a1d820','#2DD4BF']){
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  OAZIS.charts.kill(canvasId);
  const inst = new Chart(ctx,{type:'doughnut',
    data:{labels:['Investor','Farmer','OAZIS'],datasets:[{data:vals,backgroundColor:colors,borderWidth:0,hoverOffset:8}]},
    options:{responsive:true,maintainAspectRatio:false,cutout:'70%',plugins:{legend:{display:false},tooltip:{backgroundColor:'#1a1c1e'}}}
  });
  return OAZIS.charts._reg(canvasId,inst);
};

OAZIS.charts.liquidity = function(canvasId){
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  OAZIS.charts.kill(canvasId);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const data = [3.2,4.1,8.6,14.2,11.4,7.8,4.5,-3.5,-1.2,2.4,5.6,7.9];
  const bg = data.map(v=>v<0?'rgba(255,180,171,0.7)':v>10?'rgba(161,216,32,0.85)':'rgba(148,211,193,0.7)');
  const inst = new Chart(ctx,{type:'bar',
    data:{labels:months,datasets:[{label:'M DZD',data,backgroundColor:bg,borderRadius:6}]},
    options:{responsive:true,maintainAspectRatio:false,
      scales:{y:{grid:{color:'rgba(255,255,255,0.04)'}},x:{grid:{display:false}}},
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#1a1c1e'}}}
  });
  return OAZIS.charts._reg(canvasId,inst);
};

OAZIS.charts.spi = function(canvasId){
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  OAZIS.charts.kill(canvasId);
  const labels = Array.from({length:24}, (_,i)=>`W${i+1}`);
  const data = labels.map((_,i)=> Math.sin(i/3)*1.4 + (Math.random()-0.5)*0.3);
  const inst = new Chart(ctx,{type:'line',
    data:{labels,datasets:[{label:'SPI',data,borderColor:'#2DD4BF',backgroundColor:'rgba(45,212,191,0.15)',tension:0.35,fill:true,borderWidth:2,pointRadius:0}]},
    options:{responsive:true,maintainAspectRatio:false,
      scales:{y:{suggestedMin:-2,suggestedMax:2,grid:{color:'rgba(255,255,255,0.05)'}},x:{grid:{display:false}}},
      plugins:{legend:{display:false},tooltip:{backgroundColor:'#1a1c1e'}}}
  });
  return OAZIS.charts._reg(canvasId,inst);
};

OAZIS.charts.soil = function(canvasId){
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  OAZIS.charts.kill(canvasId);
  const labels = ['Sétif','Tiaret','Blida','Annaba'];
  const a = [1.2,1.0,1.5,1.8];
  const b = [3.8,3.4,4.2,4.6];
  const inst = new Chart(ctx,{type:'bar',
    data:{labels,datasets:[
      {label:'Before tC/ha',data:a,backgroundColor:'rgba(255,255,255,0.18)',borderRadius:6},
      {label:'After  tC/ha',data:b,backgroundColor:'rgba(161,216,32,0.85)',borderRadius:6}]},
    options:{responsive:true,maintainAspectRatio:false,
      scales:{y:{grid:{color:'rgba(255,255,255,0.05)'}},x:{grid:{display:false}}},
      plugins:{legend:{position:'bottom',labels:{boxWidth:10,boxHeight:10}},tooltip:{backgroundColor:'#1a1c1e'}}}
  });
  return OAZIS.charts._reg(canvasId,inst);
};

OAZIS.charts.equityBars = function(canvasId, init=15){
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  OAZIS.charts.kill(canvasId);
  const years = ['Y1','Y3','Y5','Y7','Y10'];
  const investor = [init, Math.max(init-12,3), Math.max(init-24,2), Math.max(init-36,1), 1];
  const farmer   = investor.map(v=>100-v);
  const inst = new Chart(ctx,{type:'bar',
    data:{labels:years,datasets:[
      {label:'Investor',data:investor,backgroundColor:'rgba(148,211,193,0.85)',stack:'s',borderRadius:6},
      {label:'Farmer',  data:farmer,  backgroundColor:'rgba(161,216,32,0.7)',stack:'s',borderRadius:6}
    ]},
    options:{responsive:true,maintainAspectRatio:false,
      scales:{y:{stacked:true,max:100,grid:{color:'rgba(255,255,255,0.05)'}},x:{stacked:true,grid:{display:false}}},
      plugins:{legend:{position:'bottom',labels:{boxWidth:10,boxHeight:10}},tooltip:{backgroundColor:'#1a1c1e'}}}
  });
  return OAZIS.charts._reg(canvasId,inst);
};
