// Read-only browser check. Run in an authorized preview after fonts settle.
async () => {
  await document.fonts.ready;
  const failures = [];
  for (const node of document.querySelectorAll('main *')) {
    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const s = getComputedStyle(node);
    const report = issue => failures.push({issue,tag:node.tagName,id:node.id,dimensions:[rect.width,rect.height]});
    if (node.scrollWidth > node.clientWidth + 2 && node.clientWidth && ['hidden','clip'].includes(s.overflowX)) report('inspect clipped width');
    if (node.scrollHeight > node.clientHeight + 2 && node.clientHeight && ['hidden','clip'].includes(s.overflowY)) report('inspect clipped height');
    const hit=node.closest('label')?.getBoundingClientRect()||rect;
    if (node.matches('a,button,input,select') && (hit.height<44||hit.width<44) && innerWidth<768) report('check effective hit area and label');
  }
  return {viewport:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,failures};
}
