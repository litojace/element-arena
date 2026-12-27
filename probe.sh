mkdir -p zz-blob
gh run download 52072833763 -R litojace/element-arena -n blob-report-18 -D zz-blob
python3 - <<'PY'
import glob,json,zipfile,io,base64,re
r=zipfile.ZipFile('zz-blob/report-19.zip'); names=r.namelist(); print('NAMES',[(i.filename,i.file_size) for i in r.infolist()])
ids={'e60b5dbdfb7fd0b13505bb49dcde16ab','6724730c15999c44c04c2f5a6b1b2334'}
for l in r.read('report.jsonl').decode().splitlines():
    if any(i in l for i in ids):
        def walk(o,p=''):
            if isinstance(o,dict):
                if 'name' in o and ('path' in o or 'body' in o or 'base64' in o):
                    b=o.get('body') or o.get('base64') or ''
                    print('ATT',o['name'],o.get('path'),len(b))
                    if o['name']=='error-context' and b: print('CONTEXT',base64.b64decode(b).decode()[:9000])
                for v in o.values(): walk(v)
            elif isinstance(o,list):
                for v in o: walk(v)
        walk(json.loads(l))
for n in names:
    if not n.endswith('.zip'): continue
    z=zipfile.ZipFile(io.BytesIO(r.read(n))); print('TRACE',n,len(z.namelist()))
    shots=[]
    for t in z.namelist():
        if t.endswith('.trace'):
            for l in z.read(t).decode().splitlines():
                e=json.loads(l); k=e.get('type')
                if k in('console',): print('CONSOLE',round(e.get('time',0)),e.get('messageType'),(e.get('text') or '')[:300])
                if k=='event' and e.get('method')=='pageError': print('PAGEERROR',json.dumps(e)[:500])
                if k=='before': print('STEP',round(e.get('startTime',0)),(e.get('title') or e.get('apiName') or e.get('method') or '')[:60],json.dumps(e.get('params',{}))[:260])
                if k=='screencast-frame': shots.append((e['timestamp'],e['sha1']))
        if t.endswith('.network'):
            for l in z.read(t).decode().splitlines():
                s=json.loads(l).get('snapshot',{}); st=s.get('response',{}).get('status'); 
                if st is None or st<0 or st>=400: print('NET',st,s.get('request',{}).get('url','')[:160],s.get('response',{}).get('_failureText'))
    shots.sort(); print('SHOTS',len(shots),[round(a) for a,_ in shots[-12:]])
    for a,h in shots[-3:]: print('SHOT',round(a),base64.b64encode(z.read('resources/'+h)).decode())
PY
