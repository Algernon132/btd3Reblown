"""Bundle the same scripts and assets as index.html for offline file:// play."""
import base64
import gzip
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"

def package():
    manifest = json.loads((ASSETS / "manifest.json").read_text())
    files = {}
    for path in [manifest["symbols"], *manifest["vectors"], *manifest["sprites"]]:
        files[path] = (ASSETS / path).read_text()
    binary = list(manifest["sounds"].values()) + manifest["fonts"]
    for chunks in manifest["textures"].values():
        binary.extend(chunks)
    for path in binary:
        files[path] = base64.b64encode((ASSETS / path).read_bytes()).decode()
    payload = json.dumps(dict(manifest=manifest, files=files), separators=(",", ":"))
    return base64.b64encode(gzip.compress(payload.encode(), 6, mtime=0)).decode()

def build():
    html = (ROOT / "index.html").read_text()
    scripts = re.findall(r'<script defer src="(.*?)"></script>', html)
    code = "\n".join((ROOT / script).read_text() for script in scripts)
    style = (ROOT / "src/style.css").read_text()
    license_text = (ASSETS / "fonts/FONT-LICENSE.txt").read_text()
    html = html.replace('<link rel="stylesheet" href="src/style.css">', f"<style>{style}</style>")
    html = html.replace("script-src 'self'", "script-src 'unsafe-inline'").replace("connect-src 'self'", "connect-src 'none'")
    bundle = f'<script id="pack" type="application/octet-stream">{package()}</script>'
    output = ROOT / "dist/Bloons-TD-3.html"
    output.parent.mkdir(exist_ok=True)
    output.write_text(html[:html.index("<script defer")] + bundle +
                      f"\n<script>\n'use strict';\n{code}</script>\n<!--\n{license_text}\n-->\n</body></html>\n")
    print(output)

if __name__ == "__main__":
    build()
