// Dev only: does a view paint after its second mount? Variants of CSS.
import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
const SRC = new URL("../../apps/client/src/story/den-keepers/", import.meta.url).pathname;
const V: [string, string][] = [
  ["on-in", ".dk-view.is-on .dk-in{will-change:transform}"],
  ["on-in-nodk", ".dk{will-change:auto!important}.dk-view.is-on .dk-in{will-change:transform}"],
  ["on-view-nodk", ".dk{will-change:auto!important}.dk-view.is-on{will-change:transform}"],
];
for (const [name, css] of V)
test(name, async ({ browser }) => {
  test.setTimeout(200_000);
  const c = await browser.newContext({ viewport: { width: 1024, height: 460 }, deviceScaleFactor: 1.5 });
  const page = await c.newPage(); await skipTour(page);
  await page.addInitScript(() => { (window as any).__dens = { den: "club", owned: [] }; (window as any).__keepers = { friends: [], home: [], waiting: [] }; });
  await openLobby(page);
  await page.addStyleTag({ content: css + ".lobby-party,.lobby-rail,#lobby-journey{display:none!important}" });
  await page.waitForTimeout(800);
  await page.evaluate(async ([src]: any) => {
    const imp = (f: string) => import(/* @vite-ignore */ `/@fs${src}${f}`);
    const [{ createPuppet }, { ROOMS }, { slotsOf }, { pathTo }, { rideOf }, { sheetReady }] = await Promise.all(["puppet.ts", "rooms/index.ts", "rooms/slots.ts", "moves/paths.ts", "moves/ride.ts", "pictures.ts"].map(imp));
    const id = "gloomshade"; await sheetReady(id);
    const room = ROOMS.club, all = slotsOf(id, room);
    const at = (s: string, x: number) => all.filter((q: any) => q.surface.id === s).sort((a: any, b: any) => Math.abs(a.x - x) - Math.abs(b.x - x) || b.y - a.y)[0];
    const p = createPuppet(id, room, document.querySelector("#lobby-keepers .dk-k")!);
    let from = at("lane", 800); p.rest(from);
    (async () => { for (const to of [at("lane", 1300), at("wall-right", 1400), at("lane", 1200)]) { await p.travel(rideOf(id, pathTo({ id, room, from, to, track: "back" })), to); from = to; } (window as any).__done = 1; })();
  }, [SRC] as const);
  let seen = "";
  for (let i = 0; i < 400 && !(await page.evaluate(() => (window as any).__done)); i++) {
    const view = await page.evaluate(() => document.querySelector<HTMLElement>("#lobby-keepers .dk")!.dataset.view);
    const b = await page.locator("#lobby-keepers .dk").boundingBox();
    if (view === "flow" && b) {
      const shot = await page.screenshot({ clip: { x: b.x, y: b.y + b.height * 0.75, width: b.width, height: b.height * 0.25 } });
      seen += await page.evaluate(async (d) => { const im = new Image(); im.src = "data:image/png;base64," + d; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d")!; g.drawImage(im, 0, 0); const p = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 2] > p[i] + 45 && p[i + 2] > p[i + 1] + 50) n++; return n > 200 ? "#" : "."; }, shot.toString("base64")); await page.waitForTimeout(120);
    } else { seen += " "; await page.waitForTimeout(150); }
  }
  console.log("PROBE", name.padEnd(10), seen.replace(/ +/g, " | "));
  await c.close();
});
