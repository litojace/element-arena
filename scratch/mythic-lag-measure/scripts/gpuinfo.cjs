const { chromium } = require('playwright');
(async () => {
  for (const args of [
    ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--enable-accelerated-2d-canvas", "--disable-gpu-driver-bug-workarounds"],
  ]) {
    const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args });
    const p = await b.newPage();
    const cdp = await b.newBrowserCDPSession();
    const info = await cdp.send('SystemInfo.getInfo');
    console.log(args.length, JSON.stringify(info.gpu.featureStatus), info.gpu.devices.map(d=>d.deviceString));
    // is canvas accelerated? Measure a heavy op
    await p.setContent('<canvas id=c width=2000 height=1200></canvas>');
    const r = await p.evaluate(async () => {
      const c = document.getElementById('c'); const x = c.getContext('2d');
      const t0 = performance.now();
      for (let f = 0; f < 30; f++) { x.clearRect(0,0,2000,1200); for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(${i},100,200,0.3)`; x.beginPath(); x.arc(1000, 600, 500 - i, 0, 7); x.fill(); } await new Promise(r => requestAnimationFrame(r)); }
      return performance.now() - t0;
    });
    console.log('30 frames ms', Math.round(r));
    await b.close();
  }
})();
