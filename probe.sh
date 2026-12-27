mkdir -p zz-blob
gh run download 52072833763 -R litojace/element-arena -n blob-report-18 -D zz-blob; ls -la zz-blob
python3 - <<'PY'
import glob,json,zipfile
for f in glob.glob('zz-blob/**/*.zip',recursive=True):
    r=zipfile.ZipFile(f); names=r.namelist(); print(f,len(names))
    md=[n for n in names if n.endswith('.md')]; print('MD',md)
    for n in md: print('== CONTEXT',n); print(r.read(n).decode()[:7000])
    for l in r.read('report.jsonl').decode().splitlines():
        if '"failed"' in l or 'timedOut' in l: print('EVENT',l[:3000])
PY
