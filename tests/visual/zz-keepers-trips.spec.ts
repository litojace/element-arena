// Dev only: every kind of trip, scripted, as frames 0.2 s apart.
import { test } from "@playwright/test";
import { mkdirSync, rmSync } from "node:fs";
import { openLobby, skipTour } from "./helpers";
const SRC = new URL("../../apps/client/src/story/den-keepers/", import.meta.url).pathname;
const OUT = process.env.KEEPER_OUT + "/trips";
const TRIPS: [string, string, [string, number, number][]][] = [
  ["vanish", "gloomshade", [["lane", 1250, 0], ["wall-right", 1400, 330], ["lane", 1300, 0]]],
  ["far", "gloomshade", [["lane", 800, 0], ["lane", 1300, 0], ["wall-right", 1400, 330], ["lane", 1300, 0]]],
  ["down", "gloomshade", [["lane", 960, 0], ["wall-mid", 912, 330], ["lane", 800, 0]]],
  ["snail-up", "prismatail", [["lane", 480, 0], ["glass", 372, 210], ["wall-left", 664, 230], ["lane", 560, 0]]],
  ["ink", "gloomshade", [["lane", 960, 0], ["wall-mid", 912, 230], ["wall-right", 1400, 240], ["lane", 1300, 0]]],
  ["peek", "gloomshade", [["lane", 640, 0], ["behind-curtain-r", 460, 290], ["behind-curtain-r", 479, 191], ["lane", 620, 0]]],
  ["snooze", "somnara", [["lane", 640, 0], ["lane", 420, 0]]],
  ["twins", "storm-twins", [["air-mid", 940, 250], ["air-right", 1400, 200], ["air-mid", 920, 330]]],
  ["lumi", "emberwing", [["air-right", 1410, 250], ["air-mid", 950, 300]]],
  ["tub", "tidewyrm", [["lane", 480, 0], ["lane", 640, 0], ["lane", 480, 0], ["SCOOT", 620, 0]]],
];
const only = process.env.ONLY?.split(",");
for (const [name, id, stops] of TRIPS.filter(([n]) => !only || only.includes(n)))
test(name, async ({ browser }) => {
  test.setTimeout(400_000);
  const c = await browser.newContext({ viewport: { width: 1024, height: 460 }, deviceScaleFactor: 1.5 });
  const page = await c.newPage(); await skipTour(page);
  await page.addInitScript(() => { (window as any).__dens = { den: "club", owned: [] }; (window as any).__keepers = { friends: [], home: [], waiting: [] }; });
  await openLobby(page);
  page.on("console", (m) => /error|warn/.test(m.type()) && console.log("console:", m.text()));
  page.on("pageerror", (e) => console.log("pageerror", e.message));
  await page.addStyleTag({ content: (process.env.CSS ?? "") + ".lobby-party,.lobby-rail,#lobby-journey,.lobby-play-button,[class*=lobby-dock],.lobby-step{display:none!important}" });
  await page.waitForTimeout(800);
  await page.evaluate(async ([src, id, stops]: any) => {
    const imp = (f: string) => import(/* @vite-ignore */ `/@fs${src}${f}`);
    const [{ createPuppet }, { ROOMS }, { slotsOf }, { pathTo }, { rideOf }, { sheetReady }] = await Promise.all(["puppet.ts", "rooms/index.ts", "rooms/slots.ts", "moves/paths.ts", "moves/ride.ts", "pictures.ts"].map(imp));
    await sheetReady(id);
    const room = ROOMS.club, all = slotsOf(id, room);
    const at = (s: string, x: number, y: number) => all.filter((q: any) => q.surface.id === (s === "SCOOT" ? "lane" : s)).sort((a: any, b: any) => Math.hypot(a.x - x, y ? a.y - y : 0) - Math.hypot(b.x - x, y ? b.y - y : 0))[0];
    const box = document.querySelector<HTMLElement>("#lobby-keepers .dk-k")!; (box.closest(".den-keepers") as HTMLElement).dataset.den = "club";
    const p = createPuppet(id, room, box); let from = at(...(stops[0] as [string, number, number])); p.rest(from);
    (window as any).__done = false;
    void (async () => { for (const s of stops.slice(1)) { await new Promise((r) => setTimeout(r, 500)); const to = at(...(s as [string, number, number])); await p.travel(rideOf(id, pathTo({ id, room, from, to, track: "back", scoots: s[0] === "SCOOT" })), to); from = to; } await new Promise((r) => setTimeout(r, 600)); (window as any).__done = true; })().catch((e) => { console.error(String(e.stack)); (window as any).__done = true; });
  }, [SRC, id, stops] as const);
  const dir = `${OUT}/${name}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  for (let i = 0; i < 400; i++) {
    const t0 = Date.now();
    await page.screenshot({ path: `${dir}/${String(i).padStart(4, "0")}.png` });
    if (process.env.LOG) console.log(i, await page.evaluate(() => { const k = document.querySelector<HTMLElement>("#lobby-keepers .dk")!; return k.dataset.view + " " + k.style.top + " " + [...k.querySelectorAll<HTMLElement>(".dk-view")].filter((v) => v.classList.contains("is-on") || v.dataset.view === k.dataset.view).map((v) => `${v.dataset.view} ${v.className} o${getComputedStyle(v).opacity} ${v.style.transform} in:${getComputedStyle(v.querySelector(".dk-in")!).transform}`).join(" | "); }));
    if (await page.evaluate(() => (window as any).__done)) break;
    await page.waitForTimeout(Math.max(0, 200 - (Date.now() - t0)));
  }
  await c.close();
});
