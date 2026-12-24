"""Regenerate portable CSS and the offline guide using only the Python standard library."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
a=root/'assets'
t=json.loads((a/'tokens.json').read_text(encoding='utf8'))
def rule(selector,d):
 return selector+' {\n'+''.join('  --kd-'+k+': '+str(v)+';\n' for k,v in d.items())+'}\n'
common={}
for name,unit in [('space','px'),('radius','px'),('breakpoint','px'),('motion','ms'),('font',''),('layer',''),('shadow',''),('opacity','')]:
 for k,v in t[name].items():common[name+'-'+k]=str(v)+unit
for k,row in t['type'].items():
 for key,val in row.items():common[k+'-'+key]=str(val)+dict(size='px',tracking='em').get(key,'')
css=rule('[data-kd]',common)
for k,row in t['themes'].items():
 css+=rule(('[data-kd], ' if k=='signature' else '')+'[data-kd][data-theme="'+k+'"]',dict(row['colors'],**{'glow-'+str(i):v for i,v in enumerate(row['glow'])}))
for k,row in t['density'].items():
 css+=rule(('[data-kd], ' if k=='standard' else '')+'[data-kd][data-density="'+k+'"]',{j:str(v)+'px' for j,v in row.items()})
for k in t['type']:
 css+='[data-kd] .kd-'+k+' {font: var(--kd-'+k+'-weight) var(--kd-'+k+'-size)/var(--kd-'+k+'-line) var(--kd-font-sans);letter-spacing:var(--kd-'+k+'-tracking)}\n'
css+=(a/'controls.css').read_text(encoding='utf8')
(a/'variables.css').write_text(css,encoding='utf8')
refs={p.stem:p.read_text(encoding='utf8') for p in sorted((root/'references').glob('*.md'))}
template=(a/'templates'/'source.html').read_text(encoding='utf8')
for k,file in [('DASH','templates/dashboard.js'),('CSV','templates/views.csv'),('PATTERNS','templates/patterns.js'),('UI','templates/guide-ui.css'),('CONTROLS','controls.js'),('LOCALE','templates/locale.js'),('SEARCH','templates/search.js'),('EN','templates/en.json'),('ER','templates/en-docs.json')]:
 template=template.replace('@@'+k+'@@',(a/file).read_text(encoding='utf8'))
for key,value in {'CSS':css,'TOKENS':json.dumps(t,ensure_ascii=False),'REFS':json.dumps(refs,ensure_ascii=False)}.items():
 template=template.replace('@@'+key+'@@',value.replace('</','<\\/'))
(a/'templates'/'guide.html').write_text(template,encoding='utf8')
