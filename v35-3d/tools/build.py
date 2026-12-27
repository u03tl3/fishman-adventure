"""Build a portable offline HTML game from the reviewed modular source."""
from pathlib import Path
import base64,json,re,argparse,zipfile,hashlib
root=Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser();ap.add_argument('--out',required=True);args=ap.parse_args()
out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
s=(root/'index.html').read_text()
s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1].split('?',1)[0]).read_text()+'</script>',s)
s=re.sub(r'<link rel="stylesheet" href="([^"]+\.css)(?:\?[^"]*)?">',lambda m:'<style>'+(root/m[1]).read_text()+'</style>',s)
for name,mime in json.loads((root/'assets/manifest.json').read_text()).items():
 data=(root/name).read_bytes();s=s.replace(name,'data:'+mime+';base64,'+base64.b64encode(data).decode())
assert not re.search(r'(?:src|href)="(?:src|assets)/',s)
file=out/'Fishman_V35_3D.html';file.write_text(s)
readme=(root/'README.md').read_text()
with zipfile.ZipFile(out/'Fishman_V35_3D_Windows.zip','w',zipfile.ZIP_DEFLATED,9) as z:
 z.writestr('Fishman-V35-3D/Fishman_V35_3D.html',s)
 z.writestr('Fishman-V35-3D/START-HERE.txt',readme)
 z.writestr('Fishman-V35-3D/Start_Fishman.cmd', '@echo off\r\nstart "" "%~dp0Fishman_V35_3D.html"\r\n')
for p in out.iterdir():print(p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
