// The page is idle but the compositor is busy (one very expensive raster): does LoAF count the wait?
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
  await p.setContent('<div id=h>x</div><div id=big style="position:absolute;inset:40px 0 0 0;overflow:hidden"></div>');
  await b.startTracing(p,{path:'/tmp/claude-0/s/100740013007/scratchpad/loaf2/tr.json',categories:['toplevel','cc','gpu','viz','blink','devtools.timeline']});
  const r = await p.evaluate(async () => { const loaf = [], ticks = [], gaps = [];
    new PerformanceObserver(l => l.getEntries().forEach(e => loaf.push({ s: Math.round(e.startTime), d: Math.round(e.duration), block: Math.round(e.blockingDuration), waitBeforeRender: e.renderStart ? Math.round(e.renderStart - e.startTime) : null, sl: e.styleAndLayoutStart ? Math.round(e.startTime + e.duration - e.styleAndLayoutStart) : 0, scripts: e.scripts.map(x => x.invokerType + ':' + Math.round(x.duration)) }))).observe({ type: 'long-animation-frame' });
    const h = document.getElementById('h'), big = document.getElementById('big');
    setInterval(() => { ticks.push(Math.round(performance.now())); h.textContent = ticks.length; }, 33);
    let n = 0, last = performance.now();
    await new Promise(done => { const f = () => { const t = performance.now(); n++; if (t - last > 50) gaps.push({ n, from: Math.round(last), to: Math.round(t) }); last = t;
      if (n === 60) big.innerHTML = '<svg width=1200 height=760><filter id=z><feTurbulence baseFrequency=.02 numOctaves=9 /><feGaussianBlur stdDeviation=30 /></filter>' + '<rect width=1200 height=760 filter=url(#z) />'.repeat(6) + '</svg>';
      if (n < 150) requestAnimationFrame(f); else setTimeout(done, 300); }; requestAnimationFrame(f); });
    return { gaps, loaf, ticks: ticks.filter(t => gaps.some(g => t > g.from && t < g.to)).length }; });
  await b.stopTracing(); console.log(JSON.stringify(r)); await b.close(); })();
