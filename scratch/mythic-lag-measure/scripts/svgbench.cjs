// Does drawImage(<img src=svg>) re-rasterize the vector each call? Compare with a canvas raster of the same picture.
const { chromium } = require('playwright');
const modes = {
  sw: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  gpu: ["--use-vulkan=swiftshader", "--enable-features=Vulkan", "--use-angle=vulkan", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--disable-vulkan-fallback-to-gl-for-testing"],
};
(async () => {
  for (const [name, args] of Object.entries(modes)) {
    if (process.env.MODE && process.env.MODE !== name) continue;
    const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args });
    const p = await b.newPage({ viewport: { width: 900, height: 900 } });
    const bc = await b.newBrowserCDPSession();
    const cpu = async () => { const { processInfo } = await bc.send('SystemInfo.getProcessInfo'); const o = {}; for (const q of processInfo) o[q.type] = (o[q.type] ?? 0) + q.cpuTime; return o; };
    await p.setContent('<canvas id=c width=800 height=800></canvas>');
    await p.evaluate(async () => {
      const mk = (blur) => {
        let s = `<svg xmlns="http://www.w3.org/2000/svg" width="680px" height="540px" viewBox="-70 -60 340 270">`;
        if (blur) s += `<defs><filter id="g" filterUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#g)">`;
        for (let i = 0; i < (blur ? 12 : 120); i++) s += `<path d="M${40 + (i * 37) % 120} ${30 + (i * 53) % 100}q10 -14 20 0t20 0" fill="none" stroke="hsl(${i * 30},80%,60%)" stroke-width="2"/><circle cx="${50 + (i * 29) % 100}" cy="${40 + (i * 41) % 90}" r="3" fill="#fc6"/>`;
        if (blur) s += `</g>`;
        return s + `</svg>`;
      };
      const load = async (svg) => { const im = new Image(); im.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await im.decode(); return im; };
      const w = window;
      w.imgs = { plain: await load(mk(false)), blur: await load(mk(true)) };
      w.cans = {};
      for (const k of Object.keys(w.imgs)) { const c = document.createElement('canvas'); c.width = 680; c.height = 540; c.getContext('2d').drawImage(w.imgs[k], 0, 0); w.cans[k] = c; }
      w.run = async (src, n, frames, op) => {
        const x = document.getElementById('c').getContext('2d');
        let a = 0;
        for (let f = 0; f < frames; f++) {
          x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 800, 800);
          for (let i = 0; i < n; i++) { a += 0.01; x.setTransform(Math.cos(a * 0.1), Math.sin(a * 0.1), -Math.sin(a * 0.1), Math.cos(a * 0.1), 60 + i, 100); x.globalCompositeOperation = op; x.drawImage(src, 0, 0, 680, 540); }
          await new Promise((r) => requestAnimationFrame(r));
        }
      };
    });
    for (const [label, expr, op] of [
      ['svg img  plain  x8 source-over', 'imgs.plain', 'source-over'], ['canvas   plain  x8 source-over', 'cans.plain', 'source-over'],
      ['svg img  blur   x8 lighter    ', 'imgs.blur', 'lighter'], ['canvas   blur   x8 lighter    ', 'cans.blur', 'lighter'],
      ['svg img  blur   x8 source-over', 'imgs.blur', 'source-over'], ['canvas   blur   x8 source-over', 'cans.blur', 'source-over'],
    ]) {
      const frames = name === 'gpu' ? 20 : 40;
      await p.evaluate(`run(${expr}, 8, 5, '${op}')`);
      const c0 = await cpu(); const t0 = Date.now();
      await p.evaluate(`run(${expr}, 8, ${frames}, '${op}')`);
      const c1 = await cpu();
      console.log(name, label, 'wall/frame', ((Date.now() - t0) / frames).toFixed(1), 'ms | renderer cpu/frame', (((c1.renderer - c0.renderer) * 1000) / frames).toFixed(1), '| gpu cpu/frame', ((((c1.GPU ?? 0) - (c0.GPU ?? 0)) * 1000) / frames).toFixed(1));
    }
    await b.close();
  }
})();
