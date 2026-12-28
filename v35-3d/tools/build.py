"""Package the complete V35 workshop edition as offline HTML and a portable ZIP."""
from pathlib import Path
import base64,re,argparse,zipfile,hashlib,mimetypes
root=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser();ap.add_argument('--out',required=True);args=ap.parse_args()
out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
s=(root/'index.html').read_text()
s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?',1)[0]).read_text().replace('</script','<\\/script')+'</script>',s)
s=re.sub(r'<link rel="stylesheet" href="([^"]+\.css)(?:\?[^"]*)?">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',s)
for p in (root/'assets').iterdir():
 if not p.is_file():continue
 mime=mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
 s=s.replace('assets/'+p.name,'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode())
assert not re.search(r'(?:src|href)="(?:src|assets|vendor)/',s)
f=out/'Fishman_V35_3D.html';f.write_text(s)
with zipfile.ZipFile(out/'Fishman_V35_3D_Windows.zip','w',zipfile.ZIP_DEFLATED,9) as z:
 z.writestr('Fishman-V35-3D/Fishman_V35_3D.html',s)
 z.writestr('Fishman-V35-3D/START-HERE.txt',(root/'README.md').read_text())
 z.writestr('Fishman-V35-3D/Start_Fishman.cmd','@echo off\r\nstart "" "%~dp0Fishman_V35_3D.html"\r\n')
for p in out.iterdir():print(p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
