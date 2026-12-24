let selectedFormat='';
function demoState(){
 const loading=state==='loading';
 if(!loading&&state!=='success')return state==='empty'?'还没有作品。可在上方输入创作要求。':'<span class="bad">读取失败，原稿已保留。</span> <button data-state="success">重试</button>';
 const samples=[['春季品牌手册','视觉设计'],['产品使用指南','文档'],['移动端首页','产品设计']];
 const status=loading?tr('正在读取作品…','Loading projects…'):tr('已读取 3 份作品。','Loaded 3 projects.');
 return `<div class="load-note">${status}</div><div class="load-list" aria-busy="${loading}" aria-hidden="${loading}">${rows(samples,([name,type])=>`<div class="load-row"><i aria-hidden="true">${loading?'':ic('file')}</i><div><b>${loading?'':name}</b><small>${loading?'':type}</small></div></div>`)}</div>`;
}
function formatControls(){
 return `<button id="popover" class="btn" aria-expanded="false" aria-haspopup="menu" aria-controls="choices"><span>${selectedFormat||'选择格式'}</span>${ic('down')}</button>
 <div id="choices" popover="manual" role="menu" aria-labelledby="popover">${rows(['PNG','JPG'],f=>`<button role="menuitemradio" aria-checked="${selectedFormat===f}" tabindex="-1" data-format="${f}">${f}${ic('tick')}</button>`)}</div>
 <button class="btn tip" aria-describedby="help">悬停提示</button><span role="tooltip" id="help" hidden>按 Tab 也可以查看说明</span>`;
}
function placeLayer(anchor,layer,tip=false){
 const r=anchor.getBoundingClientRect(),gap=8,pad=10;
 const W=document.documentElement.clientWidth,H=innerHeight;
 const topLimit=Math.max(pad,($('header')?.getBoundingClientRect().bottom||0)+4);
 if(r.bottom<topLimit||r.top>H||r.right<0||r.left>W){tip?layer.hidden=true:closeFormat();return}
 const above=r.top-gap-topLimit,below=H-r.bottom-gap-pad;
 const up=tip?above>=layer.scrollHeight||above>below:below<layer.scrollHeight+2&&above>below;
 layer.style.maxHeight=Math.max(1,up?above:below)+'px';
 const x=tip?r.left+(r.width-layer.offsetWidth)/2:r.left;
 layer.style.left=Math.max(pad,Math.min(x,W-pad-layer.offsetWidth))+'px';
 layer.style.top=(up?r.top-gap-layer.offsetHeight:r.bottom+gap)+'px';
}
function closeFormat(restore=false){
 const m=$('#choices');if(!m?.matches(':popover-open'))return;
 m.hidePopover();$('#popover').setAttribute('aria-expanded','false');
 if(restore)$('#popover').focus({preventScroll:true});
}
function alignLayers(){
 const m=$('#choices'),hint=$('#help');
 if(m?.matches(':popover-open'))placeLayer($('#popover'),m);
 if(hint&&!hint.hidden)placeLayer($('.tip'),hint,true);
}
window.addEventListener('scroll',alignLayers,true);
window.addEventListener('resize',alignLayers);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#choices,#popover'))closeFormat()},true);
function bindPatterns(){
 bindReport();
 const anchor=$('#popover');if(!anchor)return;
 const menu=$('#choices'),options=[...menu.children],tip=$('.tip'),hint=$('#help');
 const opened=()=>menu.matches(':popover-open');
 const open=(i=Math.max(0,options.findIndex(b=>b.dataset.format===selectedFormat)))=>{
   hint.hidden=true;menu.showPopover();anchor.setAttribute('aria-expanded','true');
   alignLayers();if(opened())options[i].focus({preventScroll:true});
 };
 anchor.onclick=()=>opened()?closeFormat(true):open();
 anchor.onkeydown=e=>{
   if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open(e.key==='ArrowUp'?options.length-1:0)}
 };
 menu.onkeydown=e=>{
   const i=options.indexOf(document.activeElement);
   if(e.key==='Tab'){closeFormat(true);return}
   const next={ArrowDown:(i+1)%options.length,ArrowUp:(i+options.length-1)%options.length,Home:0,End:options.length-1}[e.key];
   if(next!==undefined){e.preventDefault();options[next].focus()}
 };
 menu.onfocusout=e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget)&&e.relatedTarget!==anchor)closeFormat()};
 menu.onclick=e=>{
   const b=e.target.closest('[data-format]');if(!b)return;
   selectedFormat=b.dataset.format;anchor.querySelector('span').textContent=selectedFormat;
   options.forEach(o=>o.setAttribute('aria-checked',o===b));closeFormat(true);
 };
 const show=()=>{if(!opened()){hint.hidden=false;alignLayers()}};
 tip.onpointerenter=show;tip.onfocus=show;
 tip.onpointerleave=()=>{if(!tip.matches(':focus-visible'))hint.hidden=true};
 tip.onblur=()=>hint.hidden=true;
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeFormat(true);if($('#help'))$('#help').hidden=true}
});
