#!/usr/bin/env python3
"""Rebuilds sw.js and precache-count.json from the files in this folder. Run it from anywhere before publishing.
The default voice (Isabella) is saved with the app. The other voices are saved only when a grown-up picks one."""
import hashlib, json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP = ("tools/", ".git", "README", "sw.js", "precache-count.json", "audio/george/", "audio/emma/")
files = []
for d, _, fs in os.walk(ROOT):
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, "/")
        if not p.startswith(SKIP) and not p.endswith((".txt", ".md", ".pyc")): files.append(p)
files.sort()
h = hashlib.sha256()
for p in files: h.update(p.encode()); h.update(open(os.path.join(ROOT, p), "rb").read())
v = h.hexdigest()[:12]
sw = open(os.path.join(ROOT, "sw.js"), encoding="utf8").read()
sw = re.sub(r'const CACHE = "hw-[^"]*"', 'const CACHE = "hw-%s"' % v, sw)
allf = ["./", "precache-count.json"] + files
sw = re.sub(r"const FILES = \[.*?\n\];", lambda m: "const FILES = [\n" + ",\n".join(' "%s"' % p for p in allf) + "\n];", sw, flags=re.S)
open(os.path.join(ROOT, "sw.js"), "w", encoding="utf8").write(sw)
json.dump({"count": len(allf), "version": v}, open(os.path.join(ROOT, "precache-count.json"), "w"))
words = re.findall(r'^"(\w+)":', open(os.path.join(ROOT, "js/words.js"), encoding="utf8").read(), re.M)
bad = 0
for voice in ("isabella", "george", "emma"):
    miss = [k + "/" + s for k in words for s in "vs" if not os.path.exists(os.path.join(ROOT, "audio", voice, s, k + ".mp3"))]
    bad += len(miss); print(voice, "missing", len(miss), miss[:8])
print(len(allf), "files, version", v)
if bad: raise SystemExit("Do not publish yet: recordings are missing.")
