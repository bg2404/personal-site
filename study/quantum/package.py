"""Build the article's downloadable source bundle and raw results."""
import hashlib
import json
from pathlib import Path
import shutil
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[2]
target = root / "public/research"
target.mkdir(parents=True, exist_ok=True)
paths = [
    "src/components/blog/quantum-engine.ts",
    "src/components/blog/quantum-analysis.ts",
    *[f"study/quantum/{name}" for name in [
        "README.md", "solve.cpp", "reference.ts", "parity.ts", "analyze.ts",
        "validate-source.ts", "results.json", "depth-pv.txt", "responses.txt",
        "package.py",
    ]],
]
payload = {path: (root / path).read_bytes() for path in sorted(paths)}
payload["package.json"] = b'{"private":true,"type":"module"}\n'
manifest = {
    "gameRevision": "d3efc1679f769e0528cfd2083653f69b50f0c033",
    "article": "/blog/quantum-tic-tac-toe-strategy",
    "sha256": {name: hashlib.sha256(data).hexdigest() for name, data in payload.items()},
}
payload["manifest.json"] = json.dumps(manifest, indent=2).encode()
with ZipFile(target / "quantum-study.zip", "w") as archive:
    for name, data in payload.items():
        info = ZipInfo(name, date_time=(2026, 9, 23, 0, 0, 0))
        info.compress_type = ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        archive.writestr(info, data)
shutil.copyfile(root / "study/quantum/results.json", target / "quantum-results.json")
print(f"Packaged {len(payload)} files in {target / 'quantum-study.zip'}")
