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
      const mk = (n) => {
        let s = `<svg xmlns="http://www.w3.org/2000/svg" width="300px" height="300px" viewBox="0 0 150 150">`;
        for (let i = 0; i < n; i++) s += `<path d="M${10 + (i * 37) % 120} ${10 + (i * 53) % 120}q5 -7 10 0t10 0" fill="none" stroke="hsl(${i * 30},80%,60%)" stroke-width="1.5"/>`;
        return s + `</svg>`;
      };
      const load = async (svg) => { const im = new Image(); im.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await im.decode(); return im; };
      const w = window; w.imgs = {}; w.cans = {};
      for (const n of [10, 300, 3000]) { w.imgs[n] = await load(mk(n)); const c = document.createElement('canvas'); c.width = 300; c.height = 300; c.getContext('2d').drawImage(w.imgs[n], 0, 0); w.cans[n] = c; }
      w.run = async (src, frames) => {
        const x = document.getElementById('c').getContext('2d');
        for (let f = 0; f < frames; f++) {
          x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 800, 800);
          for (let i = 0; i < 4; i++) { x.setTransform(1, 0, 0, 1, 20 + i * 100 + (f % 7), 100.5); x.drawImage(src, 0, 0, 300, 300); }
          await new Promise((r) => requestAnimationFrame(r));
        }
      };
    });
    for (const n of [10, 300, 3000]) for (const kind of ['imgs', 'cans']) {
      const frames = 30;
      await p.evaluate(`run(${kind}[${n}], 4)`);
      const c0 = await cpu(); const t0 = Date.now();
      await p.evaluate(`run(${kind}[${n}], ${frames})`);
      const c1 = await cpu();
      console.log(name, kind === 'imgs' ? 'svg img' : 'canvas ', String(n).padStart(4), 'paths: wall/frame', ((Date.now() - t0) / frames).toFixed(1), 'ms | renderer cpu/frame', (((c1.renderer - c0.renderer) * 1000) / frames).toFixed(1), '| gpu cpu/frame', ((((c1.GPU ?? 0) - (c0.GPU ?? 0)) * 1000) / frames).toFixed(1));
    }
    await b.close();
  }
})();
