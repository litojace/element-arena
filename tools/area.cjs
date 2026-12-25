const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('PAGE', e.message));
  await p.goto('http://localhost:4179/favicon.svg').catch(() => {});
  const r = await p.evaluate(async () => {
    const R = '/@fs/home/user/element-arena/apps/client/src/', dyn = u => import(R + u);
    const { SKETCHES } = await dyn('skins/mythic-moments/sketches/index.ts'); const { voidTone, goldTone, mythicScene } = await dyn('skins/mythic-moments/index.ts');
    const { SKIN_ART } = await dyn('skins/skin-art.ts'); const { GOLDMEND_LOOK } = await dyn('skins/goldmend-look.ts');
    const { LEGEND_VICTORIES } = await dyn('skins/legend-victories/index.ts'); const { canvasGraphics } = await dyn('skins/fx-canvas.ts');
    const V = voidTone(SKIN_ART['mystowl-oracle']), G = goldTone(GOLDMEND_LOOK.voltkit), all = {};
    for (const [id, s] of Object.entries(SKETCHES)) all[id] = [s.length, (g, t) => s.draw(g, g, 0, 0, 1, t, .4, false, /gate|sword/.test(id) ? V : G)];
    for (const slot of ['entrance', 'victory']) for (const k of ['mystowl-oracle', 'voltkit-goldmend']) { const m = mythicScene(slot, SKIN_ART[k]); all['now ' + k + ' ' + slot] = [m.length, (g, t) => m.draw(g, g, t, .4, false)]; }
    for (const [id, l] of Object.entries(LEGEND_VICTORIES)) all[id] = [l.length, (g, t) => l.draw(g, 0, 0, 1, t, .4, false)];
    const c = document.createElement('canvas'); c.width = 520; c.height = 280; const x = c.getContext('2d', { willReadFrequently: true }); const out = {};
    for (const [id, [len, draw]] of Object.entries(all)) { let best = 0, at = 0;
      for (let t = 0; t <= len; t += .1) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 520, 280); x.setTransform(1, 0, 0, 1, 260, 220); draw(canvasGraphics(x), t);
        const d = x.getImageData(0, 0, 520, 280).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; if (n > best) { best = n; at = t; } }
      out[id] = [best, +at.toFixed(1)]; }
    return out; });
  for (const [k, v] of Object.entries(r)) console.log(k.padEnd(36), v.join(' at ')); await b.close();
})();
