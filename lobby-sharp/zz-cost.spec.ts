import { test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer, taking } from "./shop-server";
import { appendFileSync, readFileSync, readdirSync } from "node:fs";
const IPAD = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const D: any = { ipad13: [1376, 1032, 2, IPAD], ipad11: [1210, 834, 2, IPAD], promax: [956, 440, 3, IPHONE], iphone16: [852, 393, 3, IPHONE], se: [667, 375, 2, IPHONE] };
if (process.env.GPU) test.use({ launchOptions: { executablePath: process.env.PW_CHROMIUM, args: ["--headless=new", "--use-angle=vulkan", "--use-vulkan=swiftshader", "--enable-features=Vulkan", "--ignore-gpu-blocklist", "--disable-vulkan-surface", "--enable-gpu-rasterization"] } });
const cpu = (type: string) => { let t = 0; for (const p of readdirSync("/proc")) { if (!/^\d+$/.test(p)) continue; try { const c = readFileSync(`/proc/${p}/cmdline`, "utf8"); if (!c.includes(`--type=${type}`) || !c.includes("chrom")) continue; const s = readFileSync(`/proc/${p}/stat`, "utf8").split(") ")[1].split(" "); t += (Number(s[11]) + Number(s[12])) * 10; } catch {} } return t; };
for (const d of (process.env.DEV ?? "promax").split(",")) for (const skin of (process.env.SKINS ?? "own,voltkit-goldmend").split(",")) test(`cost ${d} ${skin}`, async ({ browser }) => {
  test.setTimeout(300_000);
  const [width, height, dpr, ua] = D[d];
  const ctx = await browser.newContext({ viewport: { width, height }, screen: { width, height }, deviceScaleFactor: dpr, isMobile: true, hasTouch: true, userAgent: ua });
  const page = await ctx.newPage();
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => 5 }));
  if (process.env.SVG) await page.route(/\/animation\/rig-raster\.ts/, async (r) => { const q = await r.fetch(); const b = await q.text(); await r.fulfill({ response: q, body: b.replace(/if \(!artWidths\.has\(key\)\) return;/, "return;") }); });
  await shopServer(page, { cleared: skin === "own" ? ["voltkit"] : [], looks: skin === "own" ? {} : { voltkit: { skin, stage: 3 } }, ...taking("pet-quillpup-dragonling") } as never);
  await openLobby(page); await page.locator("#lobby-fighter-art.is-ready").waitFor({ timeout: 60_000 });
  await page.addStyleTag({ content: "canvas.lobby-pet,.lobby-pet-shadow{display:none!important} .lobby-den,[class*=lobby-den]{visibility:hidden!important}" });
  await page.waitForTimeout(6000);
  const worn = await page.locator("#lobby-fighter-art").getAttribute("data-preview-item"); const mem = worn + " " + await page.evaluate(() => { const w = window as any, rig = w.__lobbyPreview; return JSON.stringify(rig?.perf?.() ?? {}); });
  const run = async () => { const f0 = await page.evaluate(() => { const w = window as any; if (!w.__n) { w.__n = 1; const c = document.querySelector("#lobby-fighter-art > canvas") as HTMLCanvasElement, g = c.getContext("2d")!, o = g.clearRect.bind(g); g.clearRect = (...a: any) => { w.__n++; (o as any)(...a); }; } return w.__n; });
    const a = [cpu("gpu-process"), cpu("renderer")]; await page.waitForTimeout(8000); const b = [cpu("gpu-process"), cpu("renderer")]; const n = (await page.evaluate(() => (window as any).__n)) - f0; return { frames: n, gpu: (b[0] - a[0]) / n, page: (b[1] - a[1]) / n }; };
  const r = [await run(), await run(), await run()]; const med = (k: "gpu" | "page" | "frames") => r.map((x) => x[k]).sort((p, q) => p - q)[1];

  const line = `${process.env.NAME} | ${d} | ${skin} | frames/8s ${med("frames")} | gpu ms/frame ${med("gpu").toFixed(1)} | page ms/frame ${med("page").toFixed(1)} | ${mem}`; console.log(line); appendFileSync(process.env.OUTF!, line + "\n"); await ctx.close();
});
