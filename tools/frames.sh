#!/bin/bash
# Frame work of four champions casting at once (the pvp4 scenario of
# tests/visual/battle-performance.spec.ts), one checkout per call.
#   frames.sh <checkout> <port> <champions,comma,separated> <high|low> <out>
#   ULT=0      no ultimates: the skills and basics alone
#   PROFILE=1  also a CPU profile, <out>.cpuprofile (read it with profile.py)
# Writes <out>.log. The checkout needs its own node_modules: with a linked one
# the shared package loads twice. Run one at a time on a quiet machine, turn
# about with main, and compare the two only: this renderer is no phone.
set -e
cd "$1"; export VISUAL_PORT=$2 PERF_HEROES=$3 PERF_QUALITY=$4 PERF_GPU=1 PERF_SECONDS=${PERF_SECONDS:-12}
export PW_CHROMIUM=${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome} PROFILE_OUT=$5.cpuprofile
SPEC=tests/visual/zz-frames.spec.ts; trap 'rm -f $SPEC' EXIT
python3 - "$SPEC" <<'P'
import os,sys
s=open('tests/visual/battle-performance.spec.ts').read()
def sub(a,b):
    global s
    assert s.count(a)==1,('expected once in battle-performance.spec.ts',a); s=s.replace(a,b)
sub('process.env.PERF_SQUAD === "heavy"','process.env.PERF_HEROES')
sub('? ["pyranda", "sunbara", "mystowl", "coilemur"]','? process.env.PERF_HEROES.split(",")')
if os.environ.get('ULT')=='0': sub('p.ult = 100','p.ult = 0')
if os.environ.get('PROFILE')=='1':
    a='const before = await cdp.send("Performance.getMetrics");'; b='const after = await cdp.send("Performance.getMetrics");'
    sub(a,a+'\nawait cdp.send("Profiler.enable");await cdp.send("Profiler.setSamplingInterval",{interval:500});await cdp.send("Profiler.start");')
    sub(b,b+'\n(await import("node:fs")).writeFileSync(process.env.PROFILE_OUT!,JSON.stringify((await cdp.send("Profiler.stop") as any).profile));')
open(sys.argv[1],'w').write(s)
P
npx playwright test --config tests/visual/playwright.config.ts $SPEC -g pvp4 --trace off --workers=1 --reporter=line > "$5.log" 2>&1 || echo "red: read $5.log (its numbers are there all the same if it only fell behind the server clock)"
