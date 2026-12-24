const vpages=Object.keys(sections['数据可视化']);
const V={range:7,accent:0,axes:false,shade:true,compare:true,topic:0,kind:0,sort:0,desc:true,stack:false,focus:-1,zoom:1,ma:true};
const trendPages=['line','area','finance'];
let instances=[],currentSpec,viewportMode='preview',vstate='ready',lastVpage='',vresize;
const z=(a,b)=>tr(a,b),money=v=>Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),num=n=>n.toLocaleString('en-US'),dateLabel=d=>d.slice(5,10).replace('-','/'),change=(a,b)=>b?((a-b)/b*100):null;
function vizNav(){
 const groups=[
  [z('趋势与行情','Trends & markets'),['area','line','spark','finance']],
  [z('比较与分布','Compare & distribute'),['bar','donut','heat','scatter']],
  [z('看板与规范','Dashboards & styles'),['data','kpi','gridtable','palette']]
 ];
 return link('viz')+groups.map(([title,ids])=>'<details class="vnav"><summary>'+ic(nav[ids[0]][1])+title+'</summary>'+ids.map(link).join('')+'</details>').join('')
}
const rgbOf=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16));
function mix(a,b,f){
 const right=rgbOf(b);
 return '#'+rgbOf(a).map((x,i)=>Math.round(x*(1-f)+right[i]*f).toString(16).padStart(2,'0')).join('').toUpperCase()
}
function luminance(c){
 return rgbOf(c).reduce((sum,x,i)=>{const t=x/255;return sum+[.2126,.7152,.0722][i]*(t<=.04045?t/12.92:((t+.055)/1.055)**2.4)},0)
}
let chartTheme='',chartColors=[];
const palette=()=>chartColors;
function syncVizTheme(){
 const key=theme+cssval('accent');
 if(key===chartTheme)return;
 chartTheme=key;V.accent=0;
 const dark=theme==='dark',bg=luminance(cssval('bg'));
 function adjust(c){
  // Keep thin strokes distinguishable on the active surface.
  for(let n=0;n<20;n++){
   const l=luminance(c);
   if((Math.max(l,bg)+.05)/(Math.min(l,bg)+.05)>=3.12)break;
   c=mix(c,cssval('ink'),.06)
  }
  return c
 }
 const accent=cssval('accent'),blue=cssval('chart-a'),teal=cssval('chart-b'),purple=cssval('chart-c');
 const primary=theme==='professional'?mix(accent,blue,.54):theme==='signature'?mix(accent,cssval('focus'),.62):accent;
 const amber=dark?cssval('warning'):'#'+rgbOf(cssval('warning')).map(v=>Math.min(255,Math.round(v*1.35)).toString(16).padStart(2,'0').toUpperCase()).join('');
 const candidates=[teal,blue,amber,mix(purple,blue,.24),mix(teal,blue,.53),cssval('muted'),cssval('focus'),cssval('ink')];
 chartColors=[adjust(primary)];
 // Eliminate adjacent hues that would duplicate a custom brand or professional blue.
 for(let c of candidates){
   c=adjust(c);
   if(chartColors.every(x=>Math.hypot(...rgbOf(x).map((n,i)=>n-rgbOf(c)[i]))>83))chartColors.push(c);
   if(chartColors.length===5)break
 }
 // Keep five distinct entries even when a custom hue is close to multiple tokens.
 while(chartColors.length<5){
   const distance=c=>Math.min(...chartColors.map(x=>Math.hypot(...rgbOf(x).map((n,i)=>n-rgbOf(c)[i]))));
   chartColors.push(candidates.map(adjust).sort((a,b)=>distance(b)-distance(a))[0])
 }
}
function colorTools(){
 return '<div class="vcolors">'+palette().map((c,i)=>vbtn('accent-'+i,'<i style="background:'+c+'"></i>',V.accent===i,(i?'':z('主题色 ','Theme '))+c)).join('')+'</div>'
}
const tone=()=>palette()[V.accent],va=(col,a)=>'rgba('+col.slice(1).match(/../g).map(x=>parseInt(x,16)).join(',')+','+a+')';
const cssval=k=>getComputedStyle(root).getPropertyValue('--kd-'+k).trim();
const vicon=(p)=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>';
const vbtn=(key,s,active=false,aria='')=>'<button type="button" data-v="'+key+'" aria-pressed="'+active+'" '+(aria?'title="'+aria+'" aria-label="'+aria+'"':'')+'>'+s+'</button>';
const seg=(key,items,val)=>'<div class="vs">'+items.map(([k,s])=>vbtn(key+'-'+k,s,k===val)).join('')+'</div>';
const vname=k=>label(nav[k][0]);
const delta=v=>v==null?'—':(v>0?'+':'')+v.toFixed(2)+'%';
const vbadge=v=>'<span class="vbadge '+(v<0?'down':'')+'">'+delta(v)+'</span>';
const dateOf=i=>new Date(Date.UTC(2026,11,24,0)-i*3600000).toISOString().slice(0,16).replace('T',' ');
const market=(()=>{
 let seed=701,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const guide=[0,8,4,14,12,27,20,24,15,17,8,3,12,10,23,28,43,36,39,33,24,29,23,15,18,22,17,29,38,36,48,52,47,55,49,35,39,31,34,27,32,42,38,45,48,44,53,60,56];
 let dev=0,last=1120;
 return Array.from({length:2161},(_,i)=>{
   const j=2160-i,t=Math.max(0,(168-j)/168*48),k=Math.floor(t),path=j>168?9*Math.sin((168-j)/48)+24*Math.sin((168-j)/210):guide[k]+((guide[k+1]??guide[k])-guide[k])*(t-k);
   dev=.65*dev+(rand()-.5)*7;
   const c=+(1216+path*4+dev*3).toFixed(2),o=i?last:c;
   last=c;
   return [dateOf(j),o,c,+(Math.min(o,c)-rand()*12).toFixed(2),+(Math.max(o,c)+rand()*12).toFixed(2),Math.floor(2200+rand()*2200+Math.abs(o-c)*70)];
 });
})();
const barHours=()=>({1:1,7:1,30:4,90:12})[V.range];
function candles(){
 const bucket=barHours(),src=market.slice(-24*V.range),res=[];
 for(let i=0;i<src.length;i+=bucket){
  let g=src.slice(i,i+bucket);
  res.push([g.at(-1)[0],g[0][1],g.at(-1)[2],Math.min(...g.map(x=>x[3])),Math.max(...g.map(x=>x[4])),g.reduce((s,x)=>s+x[5],0)]);
 }
 return res
}
function base(){
 const fg=cssval('ink'),bg=cssval('bg'),mut=cssval('muted'),line=va(fg,.105);
 return {animation:!matchMedia('(prefers-reduced-motion: reduce)').matches,animationDuration:400,animationEasing:'cubicOut',animationDurationUpdate:240,backgroundColor:'transparent',color:palette(),textStyle:{fontFamily:cssval('font-sans'),color:fg},
 grid:{top:28,left:12,right:14,bottom:34,outerBoundsMode:'none'},
 tooltip:{confine:true,trigger:'axis',transitionDuration:0,hideDelay:30,borderWidth:1,borderColor:cssval('border'),backgroundColor:bg,padding:[9,13],textStyle:{color:fg,fontSize:13},extraCssText:'border-radius:12px;box-shadow:0 8px 28px #0002;font-variant-numeric:tabular-nums;pointer-events:none',axisPointer:{type:'line',lineStyle:{color:va(fg,.35),type:'dashed',width:1}}},
 xAxis:{type:'category',boundaryGap:false,axisTick:{show:false},axisLine:{show:false},axisLabel:{color:mut,margin:14,hideOverlap:true,fontSize:11}},
 yAxis:{type:'value',axisLabel:{show:false,color:mut,fontSize:11},splitNumber:4,splitLine:{show:false,lineStyle:{color:line,type:'dashed'}}}}
}
function gradient(c,opacity=.45){return {type:'linear',x:0,y:0,x2:0,y2:1,colorStops:[{offset:0,color:va(c,opacity)},{offset:.62,color:va(c,opacity*.29)},{offset:1,color:va(c,0)}]}}
function trace(data,c,fill,mini=false){
 return {type:'line',data,smooth:.17,smoothMonotone:'x',showSymbol:false,symbol:'circle',symbolSize:mini?6:9,itemStyle:{color:c,borderColor:cssval('bg'),borderWidth:2},lineStyle:{color:c,width:mini?1.25:1.65,cap:'round',join:'round'},emphasis:{scale:1.1},areaStyle:fill?{color:gradient(mix(c,cssval('muted'),.12),mini?.24:.44),origin:'start'}:undefined}
}
function flags(){return {line:z('比较两条曲线在相同时间点的变化。','Compare changes across two series at the same time.'),area:z('用渐变强调趋势。悬停或拖动查看任一时刻的读数。','Explore the trend. Hover or drag across the chart to inspect a point.'),finance:z('价格和成交量共享时间轴，滚轮或双指缩放。','Price and volume share one time axis. Scroll or pinch to zoom.'),kpi:z('先看总量和环比，再选中指标查看每天的变化。','Compare totals and changes, then inspect the daily series.'),spark:z('对齐时间轴，用小尺寸曲线比较各渠道走势。','Compare channels on a shared timeline with independent scales.'),bar:z('比较各渠道每天的浏览量，或查看它们对总量的贡献。','Compare daily views by channel or stack them to see totals.'),donut:z('比较各渠道的浏览量占比，点选扇区查看明细。','Select a segment to inspect its share of total views.'),heat:z('定位一周中访问最集中的日期和时段。','Find the busiest hours of the week.'),scatter:z('比较作品曝光量和收藏量，气泡大小代表分享量。','Compare impressions and saves. Bubble size encodes shares.'),gridtable:z('按列排序，选择一天查看明细。','Sort by column and select a day to inspect the figures.'),palette:z('分别检查主题背景下的颜色、线型和标签。','Check colors, line styles and labels against the active background.'),viz:z('从你想回答的问题出发，选择合适的图表。','Choose a chart based on the question you need to answer.'),data:z('从总览到每日明细，支持导入本地 CSV。','Inspect daily results or import a local CSV file.')}}
function tradeSpec(k){
 const d=candles(),dates=d.map(r=>r[0]),values=d.map(r=>r[2]),c=tone(),fin=k==='finance',cmp=k==='line'&&V.compare;
 let o=base();
 o.xAxis.data=dates;
 const ticks=V.range===7?7:V.range===1?6:V.range===30?6:9;
 o.xAxis.axisLabel.interval=Math.round(d.length/ticks)*(innerWidth<650?2:1)-1;
 o.xAxis.axisLabel.showMaxLabel=true;
 o.xAxis.axisLabel.showMinLabel=true;
 o.xAxis.axisLabel.formatter=V.range===1?x=>x.slice(11):x=>x.slice(5,10).replace('-','/');

 o.grid.left=22;o.grid.right=22;
 const axis=V.axes||fin;
 o.yAxis.scale=true;o.yAxis.splitLine.show=axis;o.yAxis.axisLabel.show=axis;o.yAxis.position='right';o.yAxis.boundaryGap=['6%','8%'];if(axis)o.grid.right=54;
 const avg=values.map((v,i)=>+(values.slice(Math.max(0,i-11),i+1).reduce((a,b)=>a+b,0)/Math.min(i+1,12)).toFixed(2));
 const name=z('收盘','Close');
 o.series=[{...trace(values,c,k==='area'&&V.shade),name}];
 if(cmp)o.series.push({...trace(avg,cssval('muted'),false),name:'MA 12',lineStyle:{type:'dashed',width:1.6,color:cssval('muted')}});
 if(!fin){
   o.series[0].markPoint={silent:true,symbol:'circle',symbolSize:9,data:[{coord:[dates.length-1,values.at(-1)]}],label:{show:false},itemStyle:{color:c,borderWidth:10,borderColor:va(c,.20)}};
   o.tooltip.formatter=params=>{const r=params[0];return r.axisValue+'<br>'+params.map(a=>a.marker+' '+a.seriesName+'　<b>'+Number(a.value).toFixed(2)+'</b>').join('<br>')};
 }else{
   const up='#12AD87',down='#E06171';
   o.color=[up,down,cssval('muted')];
   o.grid.right=64;
   o.yAxis.splitLine.lineStyle.type='solid';
   o.yAxis.axisLabel.hideOverlap=true;
   o.yAxis.axisLabel.margin=12;
   o.grid=[{...o.grid,bottom:'31%'},{left:22,right:64,top:'74%',bottom:32,outerBoundsMode:'none'}];
   o.xAxis=[{...o.xAxis,boundaryGap:true,axisLabel:{show:false}},{...o.xAxis,boundaryGap:true,gridIndex:1}];
   o.yAxis=[o.yAxis,{type:'value',gridIndex:1,show:false}];
   o.axisPointer={link:[{xAxisIndex:'all'}]};o.dataZoom=[{type:'inside',xAxisIndex:[0,1],minValueSpan:5,start:V.zoom===1?0:65,end:100}];
   o.series=[{type:'candlestick',name:z('行情','OHLC'),data:d.map(r=>r.slice(1,5)),itemStyle:{color:up,color0:down,borderColor:up,borderColor0:down}},{type:'bar',name:z('成交量','Volume'),data:d.map(r=>({value:r[5],itemStyle:{color:va(r[2]>=r[1]?up:down,.58)}})),xAxisIndex:1,yAxisIndex:1}];
   if(V.ma){
     d.forEach((row,i)=>row.push(avg[i]));
     o.series.push({type:'line',name:'MA 12',data:avg,showSymbol:false,silent:true,lineStyle:{width:1.3,color:cssval('muted')},itemStyle:{color:cssval('muted')}})
   }
   o.tooltip.formatter=ps=>{const r=d[ps[0].dataIndex];return r[0]+' UTC<br>'+['Open','Close','High','Low','Volume','MA 12'].slice(0,r.length-1).map((k,j)=>k+'　<b>'+r[[1,2,4,3,5,6][j]].toLocaleString('en-US',{minimumFractionDigits:j===4?0:2})+'</b>').join('<br>')};
 }
 const heads=[z('时间','Time'),z('开盘','Open'),name,z('最低','Low'),z('最高','High'),z('成交量','Volume')];
 if(cmp||(fin&&V.ma))heads.push('MA 12');
 return {o,d:cmp?d.map((r,i)=>[...r,avg[i]]):d,heads,fin};
}
function readout(d,i,active=false){
 const v=d[i][2],start=d[0][1],a=v-start;
 return '<div class="price">'+money(v)+'</div><div class="vchange">'+vbadge(change(v,start))+'<span>'+(a>=0?'+':'')+money(a)+'</span><small>'+(active?z('较期初','vs open'):V.range+z(' 天','D'))+'</small></div>'
}
function tradeBody(k,s){
 const {d,fin}=s,high=Math.max(...d.map(x=>fin?x[4]:x[2])),low=Math.min(...d.map(x=>fin?x[3]:x[2]));
 const values=[[z('期初','Open'),money(d[0][1])],[z(fin?'最高价':'最高收盘','High'),money(high)],[z(fin?'最低价':'最低收盘','Low'),money(low)],[z('成交量','Volume'),num(d.reduce((a,r)=>a+r[5],0))]];
 return `<div class="trend-top"><div><div class="ticker"><i>${vicon('M5 4v16m13-16L9 12l9 8')}</i>Konnor Index <small>${z('模拟','Demo')}</small></div><div id="read">${readout(d,d.length-1)}</div></div><div class="trend-actions">${seg('range',[[1,'1D'],[7,'7D'],[30,'30D'],[90,'90D']],V.range)}<div class="vs icons">${['line','area','finance'].map(x=>vbtn('go-'+x,ic(nav[x][1]),k===x,vname(x))).join('')}</div></div></div>
 ${fin?'<div class="tradeInfo"><span>'+barHours()+'h · UTC</span><span class="lastKey">'+z('最新收盘','Last close')+' <b>'+money(d.at(-1)[2])+'</b></span>'+(V.ma?'<span class="maKey">MA 12 <b id="maVal">'+money(d.at(-1)[6])+'</b></span>':'')+'</div>':k==='line'&&V.compare?'<div class="tradeInfo"><span>'+barHours()+'h · UTC</span><span class="maKey">MA 12 <b id="maVal">'+money(d.at(-1)[6])+'</b></span></div>':''}
 <div class="ec bigplot ${fin?'ohlc':''}" id="mainviz"></div>
 <div class="vstatistics">${values.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')}</div>`
}
const channels=()=>english?['Discover','Search','Following','External','Direct']:['推荐页','站内搜索','关注页','外部链接','直接访问'];
const sourceRows=()=>fixture.map((r,i)=>{
 const weights=[.4+Math.sin(i*1.4)*.08,.26+Math.cos(i*1.2)*.07,.16+Math.sin(i*2)*.04,.10+Math.cos(i*2)*.02];
 const total=weights.reduce((sum,x)=>sum+x,.08+.025*Math.sin(i*3.7));
 const a=weights.map(x=>Math.floor(x*r.views/total));return [r.date,...a,r.views-a.reduce((s,v)=>s+v,0)]
});
function quickSpec(k){
 let o=base(),c=tone(),names=channels(),d=sourceRows(),heads=[z('日期','Date'),...names],title=z('渠道浏览量','Channel views'),legend='',intro='',side='',m=V.topic;
 const colors=palette().map((_,i)=>palette()[(V.accent+i)%5]);
 o.color=colors;o.grid.left=46;o.grid.right=18;o.grid.top=22;o.yAxis.axisLabel.show=true;o.yAxis.splitLine.show=true;
 o.xAxis.data=d.map(r=>dateLabel(r[0]));
 const total=i=>d.reduce((s,r)=>s+r[i+1],0);
 function key(items){
 return '<div class="vlegend">'+items.map((x,i)=>vbtn('series-'+i,'<i style="--color:'+colors[i]+'"></i>'+x,V.focus===i)).join('')+'</div>'
 }
 if(k==='bar'||k==='palette'){
   const bar=k==='bar';legend=key(names);o.xAxis.boundaryGap=bar;
   o.series=names.map((name,i)=>{
     let data=d.map(r=>r[i+1]),alpha=V.focus===-1||i===V.focus?1:.14;
     return bar?{type:'bar',name,stack:V.stack?'s':undefined,data,barMaxWidth:42,itemStyle:{opacity:alpha,color:colors[i],borderRadius:[3,3,0,0]}}:
     {...trace(data,colors[i],false),name,lineStyle:{color:colors[i],opacity:alpha,width:1.65,type:['solid','dashed','dotted',[9,3,2,3],[3,4]][i]}}
   });
   o.tooltip.axisPointer.type=bar?'shadow':'line';
   if(!bar)side='<div class="vchips">'+colors.map((color,i)=>'<button data-copy="'+color+'"><i style="background:'+color+'"></i>'+color+ic('copy')+'</button>').join('')+'</div>'
 }else if(k==='donut'){
   const slices=names.map((name,i)=>({name,value:total(i)})),sum=slices.reduce((s,a)=>s+a.value,0);
   delete o.xAxis;delete o.yAxis;delete o.grid;
   o.tooltip={...o.tooltip,trigger:'item',formatter:'{b} · {c} ({d}%)'};
   o.series=[{type:'pie',radius:['61%','82%'],padAngle:2,itemStyle:{borderRadius:6},label:{show:false},emphasis:{scaleSize:5},data:slices.map((s,i)=>({...s,itemStyle:{opacity:V.focus===-1||V.focus===i?1:.24}}))}];
   d=slices.map(r=>[r.name,r.value,(r.value/sum*100).toFixed(1)+'%']);heads=[z('渠道','Channel'),z('浏览量','Views'),z('占比','Share')];
   legend='<div class="slices">'+d.map(([n,v,p],i)=>vbtn('series-'+i,'<i style="--color:'+colors[i]+'"></i>'+n+'<b>'+num(v)+'</b><small>'+p+'</small>',i===V.focus)).join('')+'</div>';
   intro='<div id="donutCenter"><small>'+(V.focus<0?z('全部渠道','All channels'):names[V.focus])+'</small><b>'+num(V.focus<0?sum:d[V.focus][1])+'</b></div>';
 }else if(k==='heat'){
   title=z('每小时访问分布','Hourly traffic');const hours=Array.from({length:24},(_,i)=>String(i).padStart(2,'0')+':00'),days=(english?'Mon Tue Wed Thu Fri Sat Sun':'周一 周二 周三 周四 周五 周六 周日').split(' ');
   const heat=Array.from({length:168},(_,i)=>{const h=i%24,w=Math.floor(i/24);return [h,w,Math.floor((15+58*Math.exp(-((h-12)**2)/13)+80*Math.exp(-((h-20)**2)/8))*(.55+.4*Math.cos(i*51)**2)*(w>4?1.28:1))]});
   d=heat.map(([h,w,n])=>[days[w],hours[h],n]);heads=[z('星期','Weekday'),z('时段','Hour'),z('访问次数','Visits')];
   const mx=Math.max(...heat.map(r=>r[2]));
   o.xAxis.data=hours;o.xAxis.boundaryGap=true;o.yAxis={...o.xAxis,data:days,inverse:true,axisLabel:{...o.xAxis.axisLabel,margin:8}};
   o.grid.left=39;o.grid.right=2;o.grid.bottom=60;
   o.visualMap={min:0,max:mx,show:false,inRange:{color:[cssval('surface'),va(c,.48),c]}};
   o.series=[{type:'heatmap',data:heat,itemStyle:{borderColor:cssval('bg'),borderWidth:3,borderRadius:6},emphasis:{itemStyle:{borderColor:cssval('ink'),borderWidth:2}}}];
   o.tooltip={...o.tooltip,trigger:'item',formatter:p=>days[p.value[1]]+' '+hours[p.value[0]]+' · '+p.value[2]};
   side='<div class="heatkey">0 <i></i> '+mx+'</div>';
 }else if(k==='scatter'){
   title=z('作品曝光与收藏','Impressions and saves');heads=[z('作品','Project'),z('曝光量','Impressions'),z('收藏','Saves'),z('分享','Shares')];
   d=Array.from({length:42},(_,i)=>{let x=Math.round(1200+Math.sin(i*91)*890+i*39);return ['P'+String(i+1).padStart(2,'0'),x,Math.round(x*(.02+.065*Math.cos(i*3.7)**2)),Math.round(x*(.007+.035*Math.sin(i*2)**2))]});
   o.xAxis={...o.xAxis,type:'value',data:undefined,axisLine:{show:false},splitLine:{show:false},axisLabel:{...o.xAxis.axisLabel,hideOverlap:true}};
   o.series=[{type:'scatter',data:d.map(r=>r.slice(1)),symbolSize:v=>5+Math.sqrt(v[2])*2.6,itemStyle:{color:va(c,.55),borderColor:c,borderWidth:1},emphasis:{focus:'self'}}];
   o.tooltip={...o.tooltip,trigger:'item',formatter:p=>d[p.dataIndex].map((x,i)=>heads[i]+'　'+x).join('<br>')};
   side='<div class="axiscap">'+heads[2]+' ↑　 ·　'+heads[1]+' →</div>';
 }else{
   const multi=k==='spark',ms=Object.values(metrics()),idx=multi?V.kind:m;
   if(!multi){d=daily.map(r=>[r.date,r.views,r.saves,r.shares]);heads=[heads[0],...ms];names=ms;o.xAxis.data=d.map(r=>dateLabel(r[0]))}
   if(k==='gridtable'){
    d.sort((a,b)=>(V.desc?-1:1)*String(a[V.sort]).localeCompare(String(b[V.sort]),'en',{numeric:true}));
    const picked=d[V.focus<0?0:V.focus];
    intro='<div class="vstatistics">'+heads.map((h,i)=>'<div><small>'+h+'</small><b>'+picked[i]+'</b></div>').join('')+'</div>';
    return {d,heads,body:intro+vtable(d,heads,true)}
   }
   title=names[idx];
   legend='<div class="vmini '+(multi?'five':'')+'">'+names.map((n,i)=>{
     const a=d.map(r=>r[i+1]),sum=a.slice(7).reduce((s,v)=>s+v,0),prev=a.slice(0,7).reduce((s,v)=>s+v,0);
     return vbtn((multi?'kind-':'topic-')+i,'<small>'+n+'</small><strong>'+num(sum)+'</strong>'+vbadge(change(sum,prev))+'<div data-mini="'+i+'"></div>',i===idx)
   }).join('')+'</div>';
   o.series=[{...trace(d.map(r=>r[idx+1]),colors[idx],true),name:names[idx]}];
   legend='<small>'+z('最近 7 天合计 · 对比前 7 天','Last 7 days · vs previous 7')+'</small>'+legend+'<div class="vtitle">'+title+' · '+z('14 天趋势','14-day trend')+'</div>';
 }
 const ring=k==='donut',titlebar=['spark','kpi'].includes(k)?'':'<div class="between wrap"><h3>'+title+'</h3>'+(k==='bar'?seg('stack',[[0,z('分组','Grouped')],[1,z('堆叠','Stacked')]],+V.stack):'')+'</div>';
 return {o,d,heads,colors,body:titlebar+'<div class="'+(ring?'ring':'')+'">'+(ring?'':legend)+'<div class="vwrap"><div id="mainviz" class="ec"></div>'+intro+'</div>'+(ring?legend:'')+'</div>'+side};
}
function vtable(d,heads,sort=false){
 return '<div class="vtable scroll" tabindex="0"><table><thead><tr>'+heads.map((x,i)=>'<th>'+(sort?vbtn('sort-'+i,x+(V.sort===i?(V.desc?' ↓':' ↑'):' ↕'),V.sort===i):x)+'</th>').join('')+'</tr></thead><tbody>'+d.map((r,i)=>'<tr '+(sort?'data-row="'+i+'"':'')+'>'+r.map((x,j)=>'<td>'+(sort&&!j?vbtn('row-'+i,x,i===(V.focus<0?0:V.focus)):typeof x==='number'?num(x):x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const stateList=()=>[['ready',z('正常','Ready')],['loading',z('加载','Loading')],['empty',z('空白','Empty')],['error',z('错误','Error')]];
function codeOf(o){
 if(!o)return vtable(currentSpec.d,currentSpec.heads);
 return '// Apache ECharts 6.1  ·  <div id="plot" style="height:360px"></div>\nconst el = document.getElementById("plot");\nconst chart = echarts.init(el);\nconst option = '+JSON.stringify(o,(_,v)=>typeof v==='function'?'__FN__'+v.toString()+'__END__':v,2).replace(/"__FN__(.*?)__END__"/g,(_,m)=>JSON.parse('"'+m+'"').replace(/\bdays\[/g,JSON.stringify((english?'Mon Tue Wed Thu Fri Sat Sun':'周一 周二 周三 周四 周五 周六 周日').split(' '))+'[').replace(/\bhours\[/g,JSON.stringify(Array.from({length:24},(_,i)=>String(i).padStart(2,'0')+':00'))+'[').replace(/\bheads\[/g,()=>JSON.stringify(currentSpec.heads)+'[').replace(/\bd\[/g,()=>JSON.stringify(currentSpec.d)+'['))+';\nchart.setOption(option);\nnew ResizeObserver(() => chart.resize()).observe(el);'
}
function blankViz(){return '<div class="vblank" role="status">'+(vstate==='loading'?'<div class="vsk" aria-hidden="true"><i></i><i></i><i></i></div>'+z('正在加载数据…','Loading data…'):(vstate==='error'?z('读取失败，当前筛选已保留。','Load failed. Filters retained.'):z('当前范围内没有数据。','No data in this range.'))+vbtn('state-ready',vstate==='error'?z('重试','Retry'):z('重置','Reset')))+'</div>';}
function vpage(){
 if(lastVpage!==page){V.focus=-1;viewportMode='preview';vstate='ready';lastVpage=page}
 const k=page,trend=trendPages.includes(k),guide=k==='viz',data=k==='data',name=vname(k),t=z('交互预览','Preview');
 let title='<div class="vhead"><div><h1>'+name+(!english?'<small>'+EN[nav[k][0]]+'</small>':'')+'</h1><p>'+flags()[k]+'</p></div>'+
 (guide?'':data?dens():seg('view',[['preview',t],['rows',z('数据','Data')],['code',z('代码','Code')]],viewportMode))+'</div>';
 if(data)return '<section class="vzone">'+title+(vstate==='ready'?sample('data'):'<div class="vcard">'+blankViz()+'</div>')+'<div class="vnotes"><h3>'+z('状态预览','States')+'</h3>'+seg('state',stateList(),vstate)+'</div>'+doc('data')+'</section>';
 if(guide){
  const controls='<div class="guideOptions"><span>'+z('图表主色','Chart color')+'</span>'+colorTools()+'<a href="#palette">'+vname('palette')+ic('arrow')+'</a></div>';
  const more='<div class="moreViz">'+['line','spark','kpi','gridtable','data'].map(id=>'<a href="#'+id+'">'+ic(nav[id][1])+vname(id)+'</a>').join('')+'</div>';
  const items=english?['Pick a suitable chart','Compare proportions','Compare values','Compare time','Track prices','Look for patterns','Inspect precise values']:['按问题选图','看构成','比大小','看趋势','看行情','找规律','查明细'];
  return '<section class="vzone" style="--trace:'+tone()+'">'+title+controls+'<div class="guideGrid">'+[['area',3],['bar',2],['donut',1],['finance',4],['heat',5],['scatter',5]].map(([id,i])=>'<a class="vcard" href="#'+id+'"><div class="between"><h3>'+vname(id)+'</h3>'+ic('arrow')+'</div><small>'+items[i]+'</small><div data-thumb="'+id+'"></div></a>').join('')+'</div>'+more+doc('data')+'</section>';
 }
 const s=currentSpec=trend?tradeSpec(k):quickSpec(k);
 let body=trend?tradeBody(k,s):s.body;
 const chosen=s.fin?cssval('ink'):tone();
 let tools='<div class="vtools">'+colorTools();
 if(k==='line')tools+=vbtn('flip-compare','MA 12',V.compare);
 if(k==='area')tools+=vbtn('flip-shade',z('渐变','Fill'),V.shade);
 if(k==='finance')tools='<div class="vtools"><small>'+z('上涨 / 下跌','Up / down')+'</small><i class="duoKey"></i>'+vbtn('flip-ma','MA 12',V.ma)+vbtn('flip-zoom',z('局部放大','Zoom'),V.zoom===2);
 if(trend&&!s.fin)tools+=vbtn('flip-axes',z('纵轴','Y axis'),V.axes);
 tools+='</div>';
 let detail=trend?z('模拟指数 · 非实时行情','Simulated index · Historical demo')+' · '+barHours()+z(' 小时','h'):((k==='kpi'||k==='gridtable')&&daily!==fixture?z('本地 CSV','Local CSV'):z('示例数据','Sample data'));
 if(viewportMode==='rows')body=vtable(s.d,s.heads);
 else if(viewportMode==='code')body='<pre class="vcode" tabindex="0">'+esc(codeOf(s.o))+'</pre>';
 else if(vstate!=='ready')body=blankViz();
 const codeBtn=viewportMode==='code'?'<button class="tool" id="copyviz">'+ic('copy')+z('复制代码','Copy code')+'</button>':'';
 const preview=viewportMode==='preview';
 const tips={area:['纵轴按可见数据缩放，渐变仅用于突出趋势。比较绝对量时，请使用从零开始的柱状图。','The axis fits this range. Use zero-based bars to compare magnitudes.'],line:['虚线是最近 12 个采样点的均值，起始不足 12 个点时取已有均值。','The dashed line averages up to 12 available samples.'],finance:['绿涨红跌。虚线标记最新收盘。MA 12 取截至所选时段的最近 12 根 K 线收盘价的算术平均，起始不足 12 根时按已有根数计算。时间为 UTC。','Green is up, red is down. The dashed line marks the latest close. MA 12 averages up to 12 closes through the selected bar. Times in UTC.'],bar:['点图例突出某个渠道，再点一次恢复全部。堆叠柱的总高度代表当天浏览量。','Select a legend entry to isolate a channel. Stack height is the daily total.'],donut:['扇区大小按两周浏览量计算。点已选中的渠道可恢复总量。','Segments show 14-day views. Select the same channel again to reset.'],heat:['每格代表一个小时，颜色越深或越亮表示访问越集中。','Each cell represents one hour. Stronger color indicates more visits.'],scatter:['每个气泡是一件作品。横轴为曝光量，纵轴为收藏数。','Each bubble represents a project. X shows impressions and Y shows saves.'],palette:['点图例突出某条线，点色值复制。用线型辅助区分接近的颜色。','Highlight a series or copy a swatch. Line styles distinguish similar hues.'],spark:['各条迷你图的纵轴独立缩放，仅比较形态。下图可查看选中渠道的实际数值。','Sparklines have independent scales. Use the detail chart for exact values.'],kpi:['环比按两个完整的 7 天周期计算。上一周期为零时不显示百分比。','Changes compare full 7-day periods. A zero baseline has no percentage change.'],gridtable:['数据与综合看板共享。可以在看板导入 CSV，再回到这里排序。','Import a CSV on the dashboard, then return to sort the same records.']};
 return '<section class="vzone" style="--trace:'+chosen+'">'+title+'<div class="vcard full">'+body+'<div class="vbottom"><small>'+detail+'</small>'+(preview&&vstate==='ready'&&k!=='gridtable'?tools:'')+codeBtn+'<button class="vcsv" id="vcsv">'+ic('download')+' CSV</button></div></div>'+
 (preview?'<div class="vnotes"><div><h3>'+z('使用说明','Usage')+'</h3><p>'+z(...tips[k])+'</p></div><div><h3>'+z('状态预览','States')+'</h3>'+seg('state',stateList(),vstate)+'</div></div>':'')+
 '<div class="vfoot">Apache ECharts '+echarts.version+'<a href="#viz">'+z('全部图表','Chart guide')+ic('arrow')+'</a></div></section>'
}
function disposeViz(){vresize?.disconnect();instances.forEach(c=>c.dispose());instances=[]}
// The foreground canvas contains only the series. A mask changes its emphasis
// without redrawing a second curve or fading axes and tick labels.
function makeViz(el,o){
 const chart=echarts.init(el,null,{renderer:'canvas',devicePixelRatio:Math.min(3,Math.max(2,devicePixelRatio))});
 const full=el.id==='mainviz'||el.id==='plot',t=full&&trendPages.includes(page),area=full&&o.series.length===1&&o.series[0].type==='line'&&(page==='area'||o.series[0].areaStyle);
 const local={...o};
 if(t||area){
  local.tooltip={...o.tooltip,axisPointer:{type:'line',lineStyle:{opacity:0},animation:false},showContent:!t};
  local.series=o.series.map((s,i)=>s.type==='line'?{...s,markPoint:undefined,zlevel:area?1:0,emphasis:{disabled:true},symbolSize:0}:s);
  if(t)local.animation=false;
  el.dataset.cursor=area?'area':page
 }
 chart.setOption(local);instances.push(chart);
 if(!vresize)vresize=new ResizeObserver(entries=>{for(let {target} of entries){
   const ch=echarts.getInstanceByDom(target);
   if(ch&&target.clientWidth&&target.clientHeight&&(target.clientWidth!==ch.getWidth()||target.clientHeight!==ch.getHeight())){
     ch.resize({silent:true});target.resetPlot?.()
   }
 }});
 vresize.observe(el);
 return chart
}
function plotCursor(el,chart,d){
 const mode=el.dataset.cursor;
 if(!mode)return;
 const fin=mode==='finance',trade=!!$('#read'),o=trade?currentSpec.o:null;
 const series=chart.getOption().series,primary=series[0];
 const color=fin?cssval('ink'):primary.lineStyle.color;
 el.style.setProperty('--trace',color);
 const layer=mode==='area'?el.querySelector('canvas[data-zr-dom-id="zr_1.0"],canvas[data-zr-dom-id="zr_1"]'):null;
 const make=cls=>{const e=document.createElement('div');e.className=cls;e.setAttribute('aria-hidden','true');el.append(e);return e};
 const guide=make('plotGuide'),dot=make('cursorPoint'),stamp=trade&&make('timeTag');
 const card=fin&&make('barCard'),closing=fin&&make('closing'),badge=fin&&make('priceTag'),avg=$('#maVal');
 const compact=fin&&document.createElement('div');
 if(compact){compact.className='compactBar';compact.setAttribute('aria-hidden','true');el.before(compact)}
 function summary(row){
   const items=[['Open',1],['Close',2],['High',4],['Low',3],[z('成交量','Volume'),5]];
   if(avg)items.push(['MA 12',6]);
   return items.map(([name,j])=>'<span>'+name+'</span><b>'+(j===5?num(row[j]):money(row[j]))+'</b>').join('')
 }
 // Cover only tick labels intersected by a moving time or price tag.
 const covers=trade&&make('tickCovers');
 let xTicks=[],yTicks=[];
 function cacheTicks(){
   if(!trade)return;
   const model=chart.getModel(),axisIndex=fin?1:0;
   xTicks=model.getComponent('xAxis',axisIndex).axis.getViewLabels().map(t=>chart.convertToPixel({xAxisIndex:axisIndex},t.tick.value));
   if(fin)yTicks=model.getComponent('yAxis').axis.getViewLabels().map(t=>chart.convertToPixel({yAxisIndex:0},t.tick.value))
 }
 const second=mode==='line'&&primary&&series.length>1&&make('cursorPoint secondary');
 const pos=(e,x,y)=>{e.style.left=x+'px';e.style.top=y+'px'};
 const coords=i=>chart.convertToPixel({xAxisIndex:0,yAxisIndex:0},[i,trade?d[i][2]:primary.data[i]]);
 const clamp=(x,w)=>Math.max(0,Math.min(x,el.clientWidth-w));
 function latest(){
  if(!fin)return;
  const y=coords(d.length-1)[1];
  closing.hidden=!Number.isFinite(y)||y<o.grid[0].top||y>el.clientHeight*.69;
  closing.style.top=y+'px'
 }
 function paint(i,active){
  const r=d[i],last=d.at(-1);
  if(avg){
    const count=Math.min(12,active?i+1:d.length);
    avg.textContent=money(active?r[6]:last[6])+(count<12?' ('+count+'/12)':'')
  }
  el.classList.toggle('inspecting',active);
  if(!active){
    if(compact)compact.innerHTML=summary(last);
    cacheTicks();
    if(layer){layer.style.maskImage='';layer.style.opacity='.91'}
    latest();return
  }
  const [x,y]=coords(i);
  if(layer){
    layer.style.opacity='1';
    layer.style.maskImage='linear-gradient(90deg,#000 '+x+'px,rgba(0,0,0,.34) '+x+'px)'
  }
  guide.style.left=x+'px';pos(dot,x,y);
  if(second)pos(second,x,chart.convertToPixel({yAxisIndex:0},r[6]));
  if(stamp){
    stamp.textContent=r[0].slice(5).replace('-','/')+' UTC';
    const width=stamp.offsetWidth,left=clamp(x-width/2,width);
    stamp.style.left=left+'px';
    covers.innerHTML=xTicks.filter(t=>t>=left-22&&t<=left+width+22).map(t=>'<i style="left:'+clamp(t-20,40)+'px"></i>').join('')+yTicks.filter(t=>Math.abs(y-t)<21).map(t=>'<b style="top:'+(t-9)+'px"></b>').join('')
  }
  if(card){
    compact.innerHTML=card.innerHTML=summary(r);
    const w=card.offsetWidth;
    const left=clamp(x<el.clientWidth/2?x+14:x-w-14,w);
    const nearPrice=left+w>el.clientWidth-68&&y<card.offsetHeight+16;
    pos(card,left,nearPrice?el.clientHeight-card.offsetHeight-36:6);
    badge.textContent=money(r[2]);badge.style.top=y+'px';
  }
 }
 return paint
}
function browse(el,chart,d,fn){
 let idx=d.length-1,first=0,last=idx;
 const paint=plotCursor(el,chart,d);
 el.tabIndex=0;el.setAttribute('role','slider');if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label',vname(page)+' · '+z('方向键查看数据','Inspect with arrow keys'));
 const move=(i,show=true,active=true)=>{
   idx=Math.max(first,Math.min(i,last));
   el.setAttribute('aria-valuenow',idx+1);
   const labels=el.id==='mainviz'&&trendPages.includes(page)?currentSpec.heads:[];
   el.setAttribute('aria-valuetext',d[idx].map((v,j)=>labels[j]?labels[j]+' '+v:v).join(' · '));
   if(show)chart.dispatchAction({type:'showTip',seriesIndex:0,dataIndex:idx});
   fn?.(idx,active);paint?.(idx,active)
 };
 let clearing=false;
 const reset=()=>{
   if(clearing||chart.isDisposed())return;
   clearing=true;
   chart.dispatchAction({type:'updateAxisPointer',currTrigger:'leave'});
   chart.dispatchAction({type:'hideTip'});
   move(last,false,false);clearing=false
 };
 const bounds=()=>{
   if(el.dataset.cursor==='finance'){
     const grid=currentSpec.o.grid[0];
     const at=x=>chart.convertFromPixel({xAxisIndex:0},x);
     first=Math.max(0,at(grid.left+.1));last=Math.min(d.length-1,at(chart.getWidth()-grid.right-.1))
   }
   el.setAttribute('aria-valuemin',first+1);el.setAttribute('aria-valuemax',last+1);
   reset()
 };
 el.resetPlot=bounds;bounds();
 el.onkeydown=e=>{
  if(e.key==='Escape')return reset();
  const index={ArrowRight:idx+1,ArrowDown:idx+1,ArrowLeft:idx-1,ArrowUp:idx-1,Home:first,End:last}[e.key];
  if(index!==undefined){e.preventDefault();move(index)}
 };
 el.onblur=reset;chart.on('globalout',reset);
 chart.on('datazoom',bounds);
 chart.on('updateAxisPointer',e=>{
   if(clearing)return;
   const i=e.axesInfo?.find(a=>a.axisDim==='x')?.value;
   if(Number.isInteger(i)&&d[i])move(i,false);
   else if(paint&&el.classList.contains('inspecting'))reset()
 });
 chart.on('mouseover',e=>{if(!paint&&e.dataIndex!=null&&d[e.dataIndex])move(e.dataIndex,false)});
}
function addBeacon(el,chart,values,c){
 if(!values?.length)return;
 const dot=document.createElement('i');dot.className='beacon';dot.style.background=c;
 el.append(dot);
 const align=()=>{
   if(chart.isDisposed())return;
   const point=chart.convertToPixel({seriesIndex:0},[values.length-1,values.at(-1)]);
   if(!point)return;
   dot.style.left=point[0]+'px';dot.style.top=point[1]+'px'
 };
 chart.on('finished',align);align()
}
let reportConfig;
function prepareReport(){
 const el=$('#plot'),d=daily.slice(-period),o=base();
 o.grid.left=60;o.grid.right=22;o.yAxis.axisLabel.show=true;o.yAxis.splitLine.show=true;
 o.yAxis.axisLabel.formatter=n=>Intl.NumberFormat('en',{notation:'compact'}).format(n);
 o.xAxis.data=d.map(x=>dateLabel(x.date));o.series=[{...trace(d.map(x=>x[metric]),tone(),true),name:metrics()[metric]}];
 el.closest('.report')?.style.setProperty('--kd-chart-a',tone());
 reportConfig=o;const ch=makeViz(el,o);browse(el,ch,d.map(x=>[x.date,x[metric]]));addBeacon(el,ch,o.series[0].data,tone())
}
function vaction(key){
 const [p,v]=key.split('-');
 if(p==='go'){if(v!==page)location.hash=v;return}
 if(p==='view')viewportMode=v;
 if(p==='state')vstate=v;
 if(p==='series')V.focus=V.focus===+v?-1:+v;
 if(p==='row')V.focus=+v;
 if(p==='sort'){V.desc=V.sort===+v?!V.desc:true;V.sort=+v;V.focus=-1}
 if(p==='flip'){if(v==='zoom')V.zoom=3-V.zoom;else V[v]=!V[v]}
 if(['range','kind','topic','accent','stack'].includes(p))V[p]=+v;
 const top=$('.vtable')?.scrollTop||0,focus=document.activeElement?.dataset.v;
 render();
 if($('.vtable'))$('.vtable').scrollTop=p==='sort'?0:top;
 if(focus)all('[data-v]').find(n=>n.dataset.v===focus)?.focus({preventScroll:true})
}
function mountViz(){
 const zone=$('.vzone');if(!zone){lastVpage='';return}
 zone.onclick=e=>{
   const key=e.target.closest('[data-v]')?.dataset.v,row=e.target.closest('[data-row]')?.dataset.row;
   if(key)vaction(key);else if(row!=null)vaction('row-'+row);
 };
 if(page==='data'){
 const r=$('.report-foot');if(!r)return;
 r.insertAdjacentHTML('beforeend','<div class="vbottom"><small>'+z('导出选定周期','Selected period')+'</small><button class="vcsv" id="saveDaily">'+ic('download')+' CSV</button><button class="vcsv" id="reportCode">'+z('图表代码','Chart code')+'</button></div>');
 $('#saveDaily').onclick=()=>download('daily-'+period+'.csv','date,views,saves,shares\n'+daily.slice(-period).map(x=>[x.date,x.views,x.saves,x.shares].join(',')).join('\n'));
 $('#reportCode').onclick=()=>pop(z('图表代码','Chart code'),snippet(codeOf(reportConfig)));
 return
 }
 if(page==='viz'){
  all('[data-thumb]').forEach(el=>{
    const k=el.dataset.thumb,s=trendPages.includes(k)?tradeSpec(k):quickSpec(k),o=s.o;
    if(k==='area'){o.series[0].areaStyle={color:gradient(tone(),.38),origin:'start'};o.series[0].lineStyle.width=1.4}
    if(k!=='donut'&&k!=='finance'){o.grid={left:6,right:6,top:12,bottom:8};o.xAxis.show=false;o.yAxis.show=false}
    if(k==='finance'){o.xAxis.forEach(x=>x.show=false);o.yAxis.forEach(y=>y.show=false);o.grid.forEach(g=>{g.left=4;g.right=4});delete o.dataZoom}
    o.tooltip.show=false;makeViz(el,o)
  });return
 }
 const s=currentSpec;
 if(!s)return;
 $('#vcsv').onclick=()=>download(page+'.csv','\uFEFF'+[s.heads,...s.d].map(r=>r.join(',')).join('\r\n'));
 if($('#copyviz'))$('#copyviz').dataset.copy=$('.vcode').textContent;
 const el=$('#mainviz');if(!el)return;
 const chart=makeViz(el,s.o);
 const read=$('#read');
 if(read&&!s.fin)addBeacon(el,chart,s.o.series[0].data,tone());
 browse(el,chart,s.d,(i,active)=>{if(read)read.innerHTML=readout(s.d,active?i:s.d.length-1,active)});
 if(page==='donut'){
  chart.on('click',p=>vaction('series-'+p.dataIndex));
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();vaction('series-'+(+el.getAttribute('aria-valuenow')-1))}})
 }
 all('[data-mini]').forEach(el=>{
   const i=+el.dataset.mini,o=base();
   o.grid={top:6,bottom:1,left:1,right:1};o.xAxis.show=false;o.xAxis.data=s.d.map(r=>r[0]);o.yAxis.show=false;o.yAxis.scale=true;o.tooltip.show=false;
   o.series=[trace(s.d.map(r=>r[i+1]),s.colors[i],true,true)];makeViz(el,o)
 })
}
