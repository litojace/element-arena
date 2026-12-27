export OUT=$PWD/zz-out; mkdir -p $OUT zz-blob
gh run download 52072833763 -R litojace/element-arena -n blob-report-18 -D zz-blob || true
python3 - <<'P'
import glob,json,zipfile
for f in glob.glob('zz-blob/*.zip'):
    r=zipfile.ZipFile(f)
    for l in r.read('report.jsonl').decode().splitlines():
        if 'error-context' not in l or 'trail-comic' not in l: continue
        def walk(o):
            if isinstance(o,dict):
                if o.get('name')=='error-context':
                    p=o.get('path') or ''
                    names=[n for n in r.namelist() if p and n.endswith(p.split('/')[-1])]
                    print('== CONTEXT',o.get('path'),names)
                    for n in names[:1]: print(r.read(n).decode()[:9000])
                for v in o.values(): walk(v)
            elif isinstance(o,list):
                for v in o: walk(v)
        walk(json.loads(l))
P
pw() { npx playwright test --config tests/visual/playwright.config.ts --trace off --retries=0 --workers=2 --reporter=line "$@" 2>&1 | tail -40; }
pw tests/visual/zz-ka.spec.ts
pw tests/visual/keeper-art.spec.ts
