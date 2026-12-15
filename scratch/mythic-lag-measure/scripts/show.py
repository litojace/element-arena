import sys,json
for l in open(sys.argv[1]):
    if not l.startswith('ATTRIB'): print(l.strip()); continue
    d=json.loads(l[7:]); m=d['mainMsPerFrame']
    print(f"{d['scene'][:5]} {d['vp']:6} {'GPU' if d['gpu'] else 'sw '} {d['skin'][:16]:16} pet={int(d['pet'])} den={d['den'][:4]} off={d['off'][:36]:36} frame p50 {d['frameMs']['p50']:6} avg {d['frameMs']['avg']:6} | script {m.get('FireAnimationFrame',0):5} commit {m.get('Commit',0):5} paint {m.get('Paint',0):4} | cpu rend {d['cpuMsPerFrame']['renderer']:6} gpu {d['cpuMsPerFrame']['gpu']:6}")
