"""Build a static public guide without packaging the working directory."""
from pathlib import Path
import subprocess,sys,re
root=Path(__file__).resolve().parents[1]
for script in ('build.py','check.py'):
    subprocess.run([sys.executable,str(root/'scripts'/script)],cwd=root,check=True)
html=(root/'assets/templates/guide.html').read_text(encoding='utf-8')
if re.search(r'file://|/Users/|/home/|@font-face|\.woff2?|\.ttf|\.otf|github_pat_|ghp_|BEGIN .*PRIVATE KEY|\.\./work/',html,re.I):
    sys.exit("Local resource or private marker in public page")
out=root/'dist'
out.mkdir(exist_ok=True)
if any(p.name not in {'index.html','_headers'} or p.is_symlink() for p in out.iterdir()):
    sys.exit("Unexpected output files")
(out/'index.html').write_text(html.replace('/*LOCALFONT*/',''),encoding='utf-8')
(out/'_headers').write_text("""/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'
  Permissions-Policy: camera=(), microphone=(), geolocation=()
""",encoding='utf-8')
