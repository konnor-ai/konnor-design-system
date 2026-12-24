// Enhance a native single select. Keep the select as the source of truth and event target.
function createPicker(select, icon, labelFor = option => option.textContent) {
  if(select.closest('.kd-picker')||select.multiple||!select.id||select.selectedIndex<0)return;
  const id = select.id;
  const holder = document.createElement('div');
  holder.className = 'kd-picker';
  holder.dataset.for = id;
  const trigger = document.createElement('button');
  trigger.id = id+'-trigger';
  trigger.className = 'kd-combo';
  trigger.type = 'button';
  trigger.setAttribute('role','combobox');
  trigger.setAttribute('aria-haspopup','listbox');
  const list = document.createElement('div');
  list.id = id+'-options';
  list.className='kd-menu';
  list.hidden=true;
  list.setAttribute('role','listbox');
  trigger.setAttribute('aria-controls',list.id);
  select.before(holder);
  holder.append(select,trigger,list);
  select.hidden=true;
  const items = [...select.options].map((o,i)=>{
    const el=document.createElement('div');
    el.id=id+'-item-'+i;
    el.setAttribute('role','option');
    el.dataset.value=o.value;
    el.textContent=o.textContent;
    el.insertAdjacentHTML('beforeend',icon('tick'));
    if(o.disabled)el.setAttribute('aria-disabled','true');
    el.onclick=()=>{if(!o.disabled)commit(i)};
    list.append(el);
    return el;
  });
  let cursor=select.selectedIndex,typed='',timer;
  function sync(){
    trigger.disabled=select.disabled;
    const label=select.getAttribute('aria-label')||select.name||id;
    list.setAttribute('aria-label',label);
    const value=select.selectedIndex<0?'':labelFor(select.options[select.selectedIndex]);
    trigger.textContent='';
    if(id==='theme')trigger.insertAdjacentHTML('afterbegin','<i class="dot"></i>');
    const span=document.createElement('span');span.textContent=value;trigger.append(span);
    trigger.insertAdjacentHTML('beforeend',icon('down'));
    trigger.setAttribute('aria-label',label+' · '+value);
    items.forEach((el,i)=>el.setAttribute('aria-selected',i===select.selectedIndex));
    trigger.setAttribute('aria-expanded',!list.hidden);
  }
  function close(){
    list.hidden=true;
    trigger.setAttribute('aria-expanded','false');
    trigger.removeAttribute('aria-activedescendant');
    typed='';
  }
  function point(i){
    cursor=i;
    items.forEach((el,j)=>el.classList.toggle('current',i===j));
    trigger.setAttribute('aria-activedescendant',items[i].id);
    items[i].scrollIntoView({block:'nearest'});
  }
  function open(){
    list.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    point(Math.max(0,select.selectedIndex));
    if(id!=='theme'&&holder.offsetHeight<innerHeight-96)holder.scrollIntoView({block:'nearest'});
  }
  function commit(i){
    if(select.options[i].disabled)return;
    close();trigger.focus({preventScroll:true});
    if(i===select.selectedIndex)return;
    select.selectedIndex=i;sync();
    for(const name of ['input','change'])select.dispatchEvent(new Event(name,{bubbles:true}));
  }
  trigger.onclick=()=>{trigger.focus({preventScroll:true});list.hidden?open():close()};
  trigger.onkeydown=e=>{
    if(e.isComposing||e.metaKey||e.ctrlKey)return;
    const key=e.key;
    if(key==='Tab'){close();return}
    if(key==='Escape'){if(!list.hidden){e.preventDefault();e.stopPropagation();close()}return}
    const keys=['ArrowDown','ArrowUp','Home','End','Enter',' '];
    if(!keys.includes(key)&&key.length!==1)return;
    e.preventDefault();
    if(key==='Enter'||key===' '){list.hidden?open():commit(cursor);return}
    const wasClosed=list.hidden;
    if(wasClosed){open();if(key.startsWith('Arrow'))return}
    const enabled=items.map((_,i)=>i).filter(i=>!select.options[i].disabled);
    if(!enabled.length)return;
    if(key==='Home'||key==='End')return point(key==='Home'?enabled[0]:enabled.at(-1));
    if(key.startsWith('Arrow')){
      const delta=key==='ArrowUp'?-1:1;
      return point(enabled[Math.min(enabled.length-1,Math.max(0,enabled.indexOf(cursor)+delta))]);
    }
    clearTimeout(timer);typed+=key.toLowerCase();timer=setTimeout(()=>typed='',650);
    const i=enabled.find(j=>select.options[j].text.toLowerCase().startsWith(typed));
    if(i!==undefined)point(i);
  };
  list.onmousedown=e=>e.preventDefault();
  holder.onfocusout=e=>{if(!holder.contains(e.relatedTarget))close()};
  select.addEventListener('change',sync);
  holder.closePicker=close;holder.syncPicker=sync;
  sync();
}
document.addEventListener('pointerdown',event=>{
  document.querySelectorAll('.kd-picker').forEach(node=>{if(!node.contains(event.target))node.closePicker?.()});
},true);
