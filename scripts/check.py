"""Validate resource links, generated guide, token coverage and text contrast."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[1]
a=root/'assets'
t=json.loads((a/'tokens.json').read_text(encoding='utf8'))
def lum(c):
 vals=[int(c[i:i+2],16)/255 for i in (1,3,5)]
 return sum(w*(v/12.92 if v<=0.04045 else ((v+0.055)/1.055)**2.4) for w,v in zip([.2126,.7152,.0722],vals))
def ratio(x,y):
 m,n=sorted((lum(x),lum(y)));return (n+.05)/(m+.05)
assert all((root/p).is_file() for p in re.findall(r'\]\(([^)#]+)(?:#[^)]*)?\)',(root/'SKILL.md').read_text(encoding='utf8')))
for k,v in t['themes'].items():
 c=v['colors']
 assert set(c)==set(t['themes']['signature']['colors'])
 for fg in ['ink','text','muted','secondary','danger','warning','success','focus','on-accent']:
  for bg in (['accent'] if fg=='on-accent' else ['bg','surface','rail']):
   r=ratio(c[fg],c[bg]);assert r>=(3 if fg=='focus' else 4.5),(k,fg,bg,r)
assert all(int(k)*4==v for k,v in t['space'].items())
g=(a/'templates/guide.html').read_text(encoding='utf8')
assert (a/'variables.css').read_text(encoding='utf8') in g
assert json.dumps(t,ensure_ascii=False) in g and '@@' not in g
for file in (root/'references').glob('*.md'):
 assert json.dumps(file.read_text(encoding='utf8'),ensure_ascii=False) in g,file
templates=a/'templates'
en=json.loads((templates/'en.json').read_text(encoding='utf8'))
docs=json.loads((templates/'en-docs.json').read_text(encoding='utf8'))
assert set(docs)=={f.stem for f in (root/'references').glob('*.md')}
for k,body in docs.items():
 assert body.count('\n## ')==(root/'references'/(k+'.md')).read_text(encoding='utf8').count('\n## '),k
source=(templates/'source.html').read_text(encoding='utf8')
for name in re.findall(r"\w+:\['([^']+)'",source.split('const sections=')[1].split(',nav=')[0]):
 assert en.get(name),name
for f in [a/'controls.css',a/'controls.js',templates/'locale.js',templates/'search.js',templates/'guide-ui.css',templates/'en.json',templates/'en-docs.json']:
 if f.name!='locale.js':assert f.read_text(encoding='utf8') in g,f
assert t['font']['sans'].startswith('"OpenAI Sans","PingFang SC"')
import csv,datetime
with (templates/'views.csv').open(encoding='utf8') as src:
 daily=list(csv.DictReader(src))
assert len(daily)==14 and [sum(int(r['views']) for r in daily[-days:]) for days in [7,14]]==[1470,2485]
dates=[datetime.date.fromisoformat(r['date']) for r in daily]
assert all((b-a).days==1 for a,b in zip(dates,dates[1:]))
assert all(r[k].isdigit() for r in daily for k in ['views','saves','shares'])
assert (templates/'patterns.js').read_text() in g
assert (templates/'dashboard.js').read_text().replace('@@CSV@@',(templates/'views.csv').read_text()) in g
print('PASS' ,len(t['themes']),'themes,',len(t['type']),'text roles,',len(t['density']),'densities')
# The offline Skill and the public guide must contain the same visualization build.
import hashlib
vendor=a/'vendor/echarts'
lib=(vendor/'echarts.min.js').read_bytes()
assert hashlib.sha256(lib).hexdigest()=='b66b25aeb4df84e33199dc21694014d336d222cbd9deb0e5a7c14bd6aa0d0fd0'
assert lib.decode().replace('</script','<\\/script') in g
for n in ('LICENSE','NOTICE','LICENSE-zrender','LICENSE-tslib','CopyrightNotice-tslib'):
 assert (vendor/n).read_text().replace('*/','* /') in g,n
for f in ('viz.js','viz.css'):
 assert (templates/f).read_text() in g,f
assert '<small>v'+t['version']+'</small>' in g and '<small>Lab</small>' not in g
assert 'href="#viz"' in g and 'viz' in source.split("const sections=")[1].split(",nav=")[0]
print('PASS offline visualization assets, licenses and version',t['version'])
