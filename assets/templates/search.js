const tr=(zh,en)=>english?en:zh;
const aliases={
 viz:'数据可视化 echarts 图表指南 visualization',area:'gradient 渐变 面积 趋势',finance:'candlestick k线 ohlc 股票 成交量',heat:'热力 heatmap',spark:'sparkline 迷你趋势',gridtable:'排序 表格',
  home:'overview home 总览',type:'typography font 字重 字号 字体 行高 排版 weight',
  colors:'colors colour theme brand 颜色 配色 主题 dark 深色',space:'spacing radius padding margin 留白 圆角 间距',
  components:'loading skeleton tooltip png jpg 格式 骨架屏 加载 提示 input text field dropdown button focus select dialog menu modal form input 组件 焦点 表单 按钮 输入框 下拉 弹窗 菜单 搜索 历史',
  data:'table chart csv trend saves shares views 导入 趋势 浏览量 分享 收藏 图表 表格 数据可视化',workspace:'saas project 工作台 项目',mobile:'mobile 手机 触控',
  slides:'ppt pptx powerpoint presentation 演示 幻灯片',documents:'pdf word document 文档 文章 报告',qa:'qa review checklist 验收 检查',
  use:'css json tokens skill 下载 导出 使用 资源',social:'poster 海报 图文',layout:'grid responsive 栅格 响应式',principles:'principles 原则'
};
function resultsFor(query){
  const terms=query.toLowerCase().split(/\s+/);
  const refsFor={type:'foundations',space:'foundations',colors:'themes',mobile:'layout',workspace:'layout'};
  return Object.keys(nav).map(id=>{
    const name=nav[id][0],ref=refsFor[id]||id;
    const titles=[name,EN[name],id].map(v=>v.toLowerCase());
    const detail=((R[ref]||'')+' '+(ER[ref]||'')).toLowerCase();
    const scores=terms.map(q=>titles.includes(q)?10:titles.some(x=>x.includes(q))?7:aliases[id]?.includes(q)?4:detail.includes(q)?1:0);
    return [id,scores.includes(0)?0:scores.reduce((a,b)=>a+b,0)]
  }).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
}
const recentLimit=5;
let recent=[];
try{
  const entries=JSON.parse(storage('recent-searches')||'[]');
  if(Array.isArray(entries))recent=entries.filter(e=>e&&Object.hasOwn(nav,e.id)&&typeof e.q==='string'&&e.q.length<=80).slice(0,recentLimit);
}catch{}
function writeRecent(next){
  recent=next.slice(0,recentLimit);
  storage('recent-searches',JSON.stringify(recent));
}
function find(){
  if(dlg.open)return;
  const prompt=tr('搜索规范','Search guidelines');
  pop(prompt,'<div class="kd-searchbox">'+ic('search')+'<input id="q" type="search" role="combobox" aria-expanded="true" aria-controls="matches" aria-autocomplete="list" maxlength="80" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="'+prompt+'" placeholder="'+tr('搜索字体、组件、间距…','Search guidelines…')+'"><button class="quiet kd-icon" id="erase" aria-label="'+tr('清空输入','Clear query')+'" hidden>×</button></div><div id="matches" role="listbox" aria-label="'+tr('导航结果','Navigation results')+'"></div><div class="keys"><span><kbd>↑ ↓</kbd>'+tr('选择','Navigate')+'</span><span><kbd>Enter</kbd>'+tr('打开','Open')+'</span><span><kbd>Esc</kbd>'+tr('关闭','Close')+'</span></div>');
  const q=$('#q'),out=$('#matches'),erase=$('#erase');
  let cursor=-1,options=[];
  const choose=(i,scroll=false)=>{
    cursor=i;
    options.forEach((el,j)=>el.setAttribute('aria-selected',j===cursor));
    if(!options[i]){q.removeAttribute('aria-activedescendant');return}
    q.setAttribute('aria-activedescendant',options[i].id);
    if(scroll)options[i].scrollIntoView({block:'nearest'});
  };
  function draw(){
    const query=q.value.trim(),ids=query?resultsFor(query):Object.keys(nav);
    out.replaceChildren();options=[];erase.hidden=!q.value;
    function heading(s){
      const label=document.createElement('div');label.className='search-label';label.textContent=s;out.append(label);return label;
    }
    function line(id,entry){
      const row=document.createElement('div');row.className='hit';
      const a=document.createElement('a'),i=options.length;
      a.href='#'+id;a.className='kd-result';a.id='match-'+i;a.tabIndex=-1;
      a.setAttribute('role','option');
      const name=tr(nav[id][0],EN[nav[id][0]]);
      a.innerHTML=ic(entry?'history':nav[id][1])+'<span>'+esc(entry?.q||name)+'</span>';
      if(entry?.q&&entry.q!==name){const sub=document.createElement('small');sub.textContent=name;a.append(sub)}
      a.onpointermove=()=>{if(cursor!==i)choose(i)};
      a.onclick=()=>{
        const item=entry||{id,q:query};
        writeRecent([item,...recent.filter(e=>e.id!==id&&(!item.q||e.q.toLowerCase()!==item.q.toLowerCase()))]);
      };
      row.append(a);options.push(a);
      if(entry){
        const rm=document.createElement('button');rm.className='quiet kd-icon forget';rm.textContent='×';
        rm.setAttribute('aria-label',tr('移除 ','Remove ')+(entry.q||name));
        rm.onclick=()=>{writeRecent(recent.filter(e=>e!==entry));draw();q.focus()};
        row.append(rm);
      }
      out.append(row);
    }
    if(!query&&recent.length){
      const head=heading(tr('最近搜索','Recent searches'));
      const clear=document.createElement('button');clear.textContent=tr('清空最近搜索','Clear recent searches');
      clear.onclick=()=>{writeRecent([]);draw();q.focus()};head.append(clear);
      recent.forEach(e=>line(e.id,e));
    }
    const rest=ids.filter(id=>query||!recent.some(e=>e.id===id));
    if(rest.length){
      heading(query?tr('搜索结果','Results')+'  ·  '+rest.length:tr('建议页面','Suggested pages'));
      rest.forEach(id=>line(id));
    }else heading(tr('没有匹配项，试试更短的词。','No matches. Try a shorter query.'));
    out.scrollTop=0;choose(query&&options.length?0:-1);
  }
  q.oninput=draw;
  erase.onclick=()=>{q.value='';draw();q.focus()};
  q.onkeydown=e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Enter'){e.preventDefault();options[Math.max(0,cursor)]?.click()}
    if(options.length&&['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault();
      const d=e.key==='ArrowDown'?1:-1;
      choose(cursor<0?(d===1?0:options.length-1):(cursor+d+options.length)%options.length,true);
    }
  };
  draw();q.focus();
}
function settings(){
  if(document.body.classList.contains('open'))toggleMenu(false);
  pop(tr('设置','Settings'),'<div id="settingsList"><p class="muted">'+tr('界面语言','Language')+'</p>'+rows([['zh','简体中文'],['en','English']],([id,text])=>{
    const active=(id==='en')===english;
    return '<button class="kd-result" lang="'+(id==='zh'?'zh-Hans':'en')+'" data-lang="'+id+'" aria-pressed="'+active+'">'+text+(active?ic('tick'):'')+'</button>'
  })+'</div>');
  $('#settingsList [aria-pressed=true]').focus();
  $('#settingsList').onclick=e=>{
    const id=e.target.closest('[data-lang]')?.dataset.lang;if(!id)return;
    dlg.close();english=id==='en';storage('language',id);refreshLanguage();render()
  };
}
