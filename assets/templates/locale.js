const EN=@@EN@@,ER=@@ER@@;
let english=storage('language')==='en';
const label=s=>english?(EN[s]??s):s;
function localize(container){
  if(!english)return;
  const w=document.createTreeWalker(container,NodeFilter.SHOW_TEXT);
  let n;
  while(n=w.nextNode()){
    if(n.parentElement.closest('[data-user],#settingsList,#q,#draft'))continue;
    const s=n.data.trim();if(!s)continue;
    const v=EN[s]??s.replace('我的作品','My work').replace(/^第 (\d+) 天/,'Day $1').replace(' 天',' days').replace(/ 次$/,' views').replace(/^已检查 /,'Checked ').replace('项目主色','Brand color').replace('留白与节奏 Aa','Type Aa');
    if(v!==s)n.data=n.data.replace(s,()=>v);
  }
  for(const e of container.querySelectorAll('[placeholder],[aria-label],[title],[data-copy]')){
    for(const attr of ['placeholder','aria-label','title','data-copy'])if(e.hasAttribute(attr))e.setAttribute(attr,label(e.getAttribute(attr)));
  }
}
function refreshLanguage(){
  root.lang=english?'en':'zh-Hans';
  $('#settings').innerHTML=ic('gear')+'<span>'+label('设置')+'</span><small>'+(english?'English':'简体中文')+'</small>';
  $('.nav').innerHTML=Object.entries(sections).map(([g,v])=>'<p>'+label(g)+'</p>'+(g==='数据可视化'?vizNav():Object.keys(v).map(link).join(''))).join('');
  $('.nav').setAttribute('aria-label',label('设计规范目录'));
  $('#search').innerHTML=ic('search')+label('搜索规范')+'<kbd>⌘ K</kbd>';
  $('.crumb').textContent=label('设计系统')+'　/　';
  for(const [selector,s] of Object.entries({'#menu':'打开菜单','#close':'关闭菜单','#theme':'切换主题','#mode':'切换深浅模式','.bottom button':'复制 Skill'})){
    $(selector).setAttribute('aria-label',label(s));$(selector).title=label(s);
  }
  $('header [data-copy]').textContent=label('复制 Skill');
  $('#theme').parentElement.syncPicker?.();
}
let specimen=null;
function preparePage(){
  localize($('#stage'));
  if($('#phrase')){
    const demo=label('留白与节奏 Design 01');
    const {text,weight,size}=specimen||{text:demo,weight:'500',size:'38'};
    $('#phrase').value=text;$('#weight').value=weight;$('#size').value=size;
    previewType();
  }
  for(const select of all('#stage select'))createPicker(select,ic);
}
function previewType(){
  const t=$('#tester');
  t.textContent=$('#phrase').value;t.style.fontWeight=$('#weight').value;t.style.fontSize=$('#size').value+'px';
  $('#px').textContent=$('#size').value+' px';
}
