const { chromium } = require('playwright');
(async () => {
  const combos = {
    vk: ["--use-vulkan=swiftshader", "--enable-features=Vulkan", "--use-angle=vulkan", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--disable-vulkan-fallback-to-gl-for-testing"],
    vk2: ["--use-vulkan=swiftshader", "--enable-features=Vulkan,DefaultANGLEVulkan,VulkanFromANGLE", "--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--enable-unsafe-swiftshader"],
    gl: ["--use-gl=angle", "--use-angle=gl", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"],
    egl: ["--use-gl=egl", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"],
  };
  for (const [name, args] of Object.entries(combos)) {
    try {
    const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args });
    const p = await b.newPage();
    const cdp = await b.newBrowserCDPSession();
    const info = await cdp.send('SystemInfo.getInfo');
    const fs = info.gpu.featureStatus;
    console.log(name, '2d', fs['2d_canvas'], 'comp', fs.gpu_compositing, 'rast', fs.rasterization, 'webgl', fs.webgl, 'vk', fs.vulkan, info.gpu.devices.map(d=>d.deviceString));
    await p.setContent('<canvas id=c width=2000 height=1200></canvas>');
    const r = await p.evaluate(async () => {
      const c = document.getElementById('c'); const x = c.getContext('2d');
      const t0 = performance.now();
      for (let f = 0; f < 30; f++) { x.clearRect(0,0,2000,1200); for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(${i},100,200,0.3)`; x.beginPath(); x.arc(1000, 600, 500 - i, 0, 7); x.fill(); } await new Promise(r => requestAnimationFrame(r)); }
      return performance.now() - t0;
    });
    console.log('  30 frames ms', Math.round(r));
    await b.close();
    } catch (e) { console.log(name, 'ERR', String(e).slice(0, 200)); }
  }
})();
