const exampleCSV=`@@CSV@@`;
function readDaily(text){
  const lines=text.trim().split(/\r?\n/);
  const fields=line=>line.split(',').map(s=>s.trim().replace(/^"([^"]*)"$/,'$1'));
  if(fields(lines.shift()).join(',')!=='date,views,saves,shares'||lines.length<14)throw Error('schema');
  const records=lines.map(line=>{
    const [date,...counts]=fields(line);
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||new Date(date).toISOString().slice(0,10)!==date||
       counts.length!==3||!counts.every(s=>/^\d{1,12}$/.test(s)))throw Error('row');
    const [views,saves,shares]=counts.map(Number);
    return {date,views,saves,shares};
  }).sort((a,b)=>a.date.localeCompare(b.date));
  if(records.some((r,i)=>i&&Date.parse(r.date)-Date.parse(records[i-1].date)!==86400000))throw Error('dates');
  return records.slice(-14);
}
const fixture=readDaily(exampleCSV);
let daily=fixture,metric='views',showRows=false,showSource=false,chartObserver;
const metrics=()=>({views:tr('作品浏览量','Views'),saves:tr('收藏次数','Saves'),shares:tr('分享次数','Shares')});
const fmt=n=>n.toLocaleString('en-US');
function dashboard(){
 const data=daily.slice(-period),names=metrics(),total=k=>data.reduce((s,r)=>s+r[k],0);
 const keys=Object.keys(names),dates=data[0].date+' – '+data.at(-1).date;
 const origin=daily===fixture?tr('示例数据','Sample data'):tr('本地 CSV','Local CSV');
 return `<section class="report">
 <div class="between wrap"><div><h2>${tr('作品表现','Project performance')}</h2><small>${origin} · ${dates}</small></div>${group('period',{7:'7 天',14:'14 天'},period)}</div>
 <div class="measures">${rows(keys,k=>`<button data-metric="${k}" aria-pressed="${metric===k}"><span>${names[k]}</span><strong>${fmt(total(k))}</strong></button>`)}</div>
 <div class="between wrap chart-head"><b>${names[metric]} · ${tr('每日趋势','Daily trend')}</b><small>${tr('日均','Daily average')} ${(total(metric)/period).toLocaleString('en-US',{maximumFractionDigits:1})}</small></div>
 <div id="plot" role="slider" tabindex="0" aria-label="${names[metric]} · ${tr('左右方向键逐日查看','Use left or right to inspect each day')}" aria-valuemin="1" aria-valuemax="${period}" aria-valuenow="${period}"></div>
 <div class="report-foot"><details id="days" ${showRows?'open':''}><summary>${tr('查看每日明细','View daily figures')}</summary>${table([tr('日期','Date'),...Object.values(names)],data.map(r=>[r.date,...keys.map(k=>fmt(r[k]))]))}</details>
 <details id="source" ${showSource?'open':''}><summary>${tr('数据来源与导入','Data source & import')}</summary>
 <p>${daily===fixture?tr('本站内置 14 天示例，未连接业务系统。','Built-in 14-day sample. No business feed is connected.'):tr('当前使用本次导入的本地数据，刷新后恢复示例。','Local data is active until reload.')}</p>
 <p>${tr('每行一个自然日，至少连续 14 天。日期用 YYYY-MM-DD，浏览、收藏和分享均为非负整数。仅在本页读取最近 14 天，不上传。','Use at least 14 consecutive dates (YYYY-MM-DD), one row per day with nonnegative counts of views, saves and shares. Only the latest 14 days are used locally. No upload.')}</p>
 <div class="row wrap"><button id="template" class="btn">${tr('下载示例 CSV','Sample CSV')}</button><button class="btn primary" id="importCSV">${tr('导入 CSV','Import CSV')}</button><input type="file" accept=".csv,text/csv" hidden id="csv">${daily===fixture?'':'<button id="restore" class="btn">'+tr('恢复示例','Restore sample')+'</button>'}</div><div role="alert" class="bad" id="csvError"></div></details></div></section>`;
}
function bindReport(){
 chartObserver?.disconnect();
 const plot=$('#plot');if(!plot)return;
 const scroller=$('#days .scroll');
 scroller.tabIndex=0;scroller.setAttribute('role','region');
 scroller.setAttribute('aria-label',tr('每日明细，左右滚动查看','Daily figures, scroll horizontally'));
 $('#days').ontoggle=e=>showRows=e.target.open;
 $('#source').ontoggle=e=>showSource=e.target.open;
 $('#template').onclick=()=>download('sample-views.csv',exampleCSV);
 $('#importCSV').onclick=()=>$('#csv').click();
 if($('#restore'))$('#restore').onclick=()=>{daily=fixture;render();$('#importCSV').focus()};
 $('#csv').onchange=async e=>{
   const el=e.target,file=el.files[0];if(!file)return;
   try{
     if(file.size>2000000)throw Error();
     const next=readDaily(await file.text());if(!el.isConnected)return;
     daily=next;render();$('#importCSV').focus();notice(tr('已加载本地 CSV','Local CSV loaded'));
   }catch{if(el.isConnected)$('#csvError').textContent=tr('导入失败，原数据已保留。请按模板检查表头、日期和数值，文件不超过 2 MB。','Import failed. Previous data retained. Check headers, dates and counts against the template. Limit 2 MB.')}
   el.value='';
 };
 const data=daily.slice(-period),values=data.map(r=>r[metric]),n=values.length;
 const raw=Math.max(1,Math.max(...values)/4),unit=10**Math.floor(Math.log10(raw));
 const step=[1,1.5,2,2.5,3,4,5,6,8,10].map(x=>x*unit).find(x=>x>=raw&&Number.isInteger(x));
 let idx=n-1,left,dx,active=false;
 function draw(){
   const w=plot.clientWidth,h=plot.clientHeight;if(!w)return;
   const short=v=>{
     const scale=[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1000,'k']].find(([s])=>v>=s);
     return scale?Number((v/scale[0]).toPrecision(4))+scale[1]:v;
   };
   left=Math.max(...[1,2,3,4].map(i=>String(short(step*i)).length))*8+14;
   dx=(w-left-20)/(n-1);
   const y=v=>20+(h-55)*(1-v/(4*step)),x=i=>left+i*dx;
   const ticks=Math.min(n,Math.max(2,Math.floor((w-left)/62)+1));
   const grid=rows([0,1,2,3,4],i=>`<path d="M${left} ${y(step*i)} H${w-20}" stroke="var(--line)"/><text x="${left-10}" y="${y(step*i)+4}" text-anchor="end">${short(step*i)}</text>`);
   const axis=rows(Array.from({length:ticks},(_,i)=>Math.round(i*(n-1)/(ticks-1))),i=>`<text x="${x(i)}" y="${h-10}" text-anchor="middle">${data[i].date.slice(5).replace('-','/')}</text>`);
   plot.innerHTML=`<svg aria-hidden="true" width="${w}" height="${h}">${grid}${axis}<polyline stroke="var(--kd-chart-a)" stroke-linejoin="round" fill="none" stroke-width="2.5" points="${values.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>${rows(values,(v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${active&&i===idx?5:Math.min(3.5,dx*.25)}" fill="var(--kd-chart-a)" stroke="var(--bg)" stroke-width="1.5"/>` )}</svg>`;
   const text=data[idx].date+' · '+fmt(values[idx]);
   plot.setAttribute('aria-valuenow',idx+1);plot.setAttribute('aria-valuetext',text);
   if(active){
     const box=document.createElement('span');box.textContent=text;plot.append(box);
     box.style.left=Math.max(0,Math.min(w-box.offsetWidth,x(idx)-box.offsetWidth/2))+'px';
     box.style.top=(y(values[idx])<box.offsetHeight+12?y(values[idx])+10:y(values[idx])-box.offsetHeight-10)+'px';
   }
 }
 function inspect(e){if(!dx)return;idx=Math.max(0,Math.min(n-1,Math.round((e.clientX-plot.getBoundingClientRect().left-left)/dx)));active=true;draw()}
 plot.onpointermove=plot.onpointerdown=inspect;
 plot.onfocus=()=>{active=true;draw()};
 plot.onblur=()=>{active=false;draw()};
 plot.onpointerleave=()=>{if(!plot.matches(':focus-visible'))plot.onblur()};
 plot.onkeydown=e=>{
   if(e.key==='Escape')return plot.onblur();
   const i={ArrowLeft:idx-1,ArrowRight:idx+1,ArrowUp:idx+1,ArrowDown:idx-1,Home:0,End:n-1}[e.key];
   if(i===undefined)return;e.preventDefault();idx=Math.max(0,Math.min(n-1,i));active=true;draw();
 };
 chartObserver=new ResizeObserver(draw);chartObserver.observe(plot);draw();
}
