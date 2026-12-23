// Dev only: the seven living in the Clubhouse, as stills and as frames.
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { openLobby, skipTour } from "./helpers";
import { holdMotion, step as stepBy, stepMotion } from "./stepped-motion";
import { ISLAND, setInsets } from "./ui-measure";
const LEAD = "44444444-4444-4444-8444-444444444444", ME = "11111111-1111-4111-8111-111111111111";
const SEATS = [{ id: LEAD, name: "Leader", character: "tidefin", den: "club", keepers: DEN_KEEPER_IDS }, { id: ME, name: "tester", character: "voltkit" }, { id: "33333333-3333-4333-8333-333333333333", name: "Pal", character: "pyranda" }, { id: "66666666-6666-4666-8666-666666666666", name: "Bo", character: "lumoth" }];
const env = (k: string, d: string) => process.env[k] ?? d;
const [w, h] = env("SIZE", "667x375").split("x").map(Number);
const seats = Number(env("SEATS", "1")), secs = Number(env("SECS", "0")), step = Number(env("STEP", "200")), lang = env("LANG_", "vi"), seed = Number(env("SEED", "5")), dpr = Number(env("DPR", "2")), tag = env("TAG", "live"), DEN = env("DEN", "club"), join = Number(env("JOIN", "-1")), gone = Number(env("GONE", "-1"));
test("live", async ({ browser }) => {
  test.setTimeout(1_500_000);
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 1400, hasTouch: w < 1400 });
  const page = await c.newPage(); await skipTour(page); await stepMotion(page);
  await page.addInitScript(([ids, lang, seed, den]) => {
    (window as any).__dens = { den, owned: ["cabin", "roof", "space", "tree", "beach", "dojo", "locker"] }; (window as any).__keepers = { friends: ids, home: ids, waiting: [] };
    localStorage.setItem("ea-locale", lang as string);
    let a = (seed as number) >>> 0; Math.random = () => { if (new Error().stack!.includes("den-keepers/lives")) return (seed as number) / 2 ** 32; a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, [DEN_KEEPER_IDS, lang, seed, DEN] as const);
  if (process.env.CAST) await page.clock.install();
  // What each does, noted as it starts.
  await page.route("**/den-keepers/acts.ts*", async (route) => {
    const r = await route.fetch(); let body = await r.text();
    const put = (at: string, what: string) => { if (!body.includes(at)) throw new Error("no " + at); body = body.replace(at, `${at} (window.__did ??= []).push(${what});`); };
    put("export function act(keeper, does) {", "[keeper.dataset.keeper, does, keeper.dataset.view]"); put("export function answer(keeper, still, ms) {", '[keeper.dataset.keeper, "answers a tap", keeper.dataset.view]');
    await route.fulfill({ response: r, body });
  });
  const errors = await openLobby(page); if (w === 852) await setInsets(page, ISLAND);
  page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
  // In a party from the start: the den is another's first, so they open on this stage.
  const party = (den: string, seated = seats) => page.evaluate((p) => { (window as any).__sock.fire("party", p); if ((window as any).__held) (window as any).__hold(); }, { code: "PARTY9", leader: LEAD, members: SEATS.slice(0, seated).map((m, i) => (i ? m : { ...m, den })), room: null, invites: [] });
  if (seats > 1) { await party(DEN === "cabin" ? "club" : "cabin"); await page.waitForTimeout(2500); await party(DEN); }
  if (process.env.CSS) await page.addStyleTag({ content: process.env.CSS });
  await page.waitForTimeout(2600);
  await page.screenshot({ path: `${process.env.KEEPER_OUT}/${tag}.png` });
  console.log(await page.evaluate(() => [...document.querySelectorAll(".dk-ground.is-far")].map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return JSON.stringify([s.opacity, s.display, s.backgroundImage.slice(0, 60), s.transform, r.x, r.y, r.width, r.height, e.parentElement!.className]); }).join("\n")));
  const where = () => page.evaluate(() => [...document.querySelectorAll<HTMLElement>("#lobby-keepers .dk")].map((e) => `${e.dataset.keeper}:${e.dataset.view}:${getComputedStyle(e).transform.replace("matrix(", "").split(",").slice(4).map((v) => Math.round(parseFloat(v))).join(",")}`).join("  "));
  console.log(await where());
  if (process.env.CAST) {
    // Every frame drawn at 2x: the page's clock and its animations stepped together.
    const dir = `${process.env.KEEPER_OUT}/${tag}`; mkdirSync(dir, { recursive: true });
    const dry = !!process.env.DRY, fps = dry ? 10 : Number(env("FPS", "25")), dt = 1000 / fps, log: string[] = [];
    const taps = env("TAPS", "").split(",").filter(Boolean).map((t) => t.split(":")).map(([s, id]) => ({ frame: Math.round(Number(s) * fps), id }));
    await holdMotion(page); await page.evaluate(() => { (window as any).__held = true; });
    const seen: unknown[] = []; const did = () => page.evaluate(() => { const w = window as any, d = w.__did ?? []; w.__did = []; return d as string[][]; }); await did();
    // Each part's corners, as drawn: what of it moved, and how far.
    const parts = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll<HTMLElement>("#lobby-keepers .dk")].map((k) => [k.dataset.keeper!, { view: k.dataset.view, at: (() => { const r = k.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); })(), parts: Object.fromEntries([...k.querySelectorAll<HTMLElement>(".dk-view.is-on .dk-part")].map((p) => { const r = p.getBoundingClientRect(); return [p.dataset.part!, [r.left, r.top, r.right, r.bottom, Number(getComputedStyle(p).opacity) * 10].map((v) => Math.round(v * 10) / 10)]; })) }])));
    for (let i = 0; i < Number(process.env.CAST) * fps; i++) {
      if (i === Math.round(join * fps)) { await party(DEN, 4); log.push(`${i} FRIENDS`); }
      if (i === Math.round(gone * fps)) { await page.evaluate(() => { (window as any).__sock.fire("party", null); (window as any).__hold(); }); log.push(`${i} FRIENDS GO`); }
      const due = taps.find((t) => t.frame === i);
      // Whoever has no place on this stage can't be tapped, and gets no mark.
      const tap = due && (await page.evaluate((id) => document.querySelector<HTMLElement>(`#lobby-keepers .dk[data-keeper="${id}"]`)?.style.display !== "none", due.id)) ? due : undefined;
      if (tap) {
        const at = await page.evaluate((id) => { const r = document.querySelector(`#lobby-keepers .dk[data-keeper="${id}"]`)!.getBoundingClientRect(); return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 }; }, tap.id);
        await page.evaluate(({ x, y }) => { const f = document.createElement("div"); f.style.cssText = `position:fixed;left:${x - 17}px;top:${y - 17}px;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.5);box-shadow:0 0 0 2px #fff,0 0 0 3.5px rgba(20,12,16,.75);z-index:99999;pointer-events:none;opacity:0`; document.body.append(f); f.animate([{ opacity: 0, transform: "scale(1.5)" }, { opacity: 1, transform: "scale(1)", offset: 0.25 }, { opacity: 1, transform: "scale(.86)", offset: 0.6 }, { opacity: 0, transform: "scale(1.25)" }], { duration: 760 }); }, at);
        for (let k = 0; k < 5; k++) { await stepBy(page, dt); await page.screenshot({ path: `${dir}/${String(i++).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 }); }
        await page.touchscreen.tap(at.x, at.y); log.push(`${i} TAP ${tap.id} says ${await page.evaluate(() => document.querySelector(".dk-line")?.textContent)}`);
      }
      await stepBy(page, dt);
      if (!dry) await page.screenshot({ path: `${dir}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 92 });
      if (i % (dry ? 2 : 5) === 0) { log.push(`${i} ${await where()}`); seen.push({ s: i / fps, did: await did(), bodies: await parts() }); }
    }
    if (process.env.DUMP) {
      const cdp = await c.newCDPSession(page), layers: any[] = [];
      cdp.on("LayerTree.layerTreeDidChange", (e: any) => { if (e.layers) layers.splice(0, 1e9, ...e.layers); });
      await cdp.send("DOM.enable"); await cdp.send("LayerTree.enable"); await page.waitForTimeout(500);
      log.push(`layers ${layers.length} drawn ${layers.filter((l) => l.drawsContent).length} area ${Math.round(layers.filter((l) => l.drawsContent).reduce((s, l) => s + l.width * l.height, 0) / 1000)}k`);
      for (const l of layers.filter((l) => l.drawsContent && l.backendNodeId)) { const { node } = await cdp.send("DOM.describeNode", { backendNodeId: l.backendNodeId }) as any; log.push(`  ${l.width}x${l.height} paints ${l.paintCount} ${node.nodeName} ${(node.attributes ?? []).join(" ").slice(0, 90)}`); }
      log.push(await page.evaluate((id) => [...document.querySelectorAll<HTMLElement>(`#lobby-keepers .dk[data-keeper="${id}"] *`)].map((e) => { const s = getComputedStyle(e); return `${e.className}|${e.dataset.part ?? e.dataset.view ?? ""}|op ${s.opacity}|${s.visibility}|${s.transform}|${e.getAnimations().map((a) => `${a.playState}@${a.currentTime}/${a.effect!.getComputedTiming().endTime} ${JSON.stringify((a.effect as KeyframeEffect).getKeyframes().map((k) => k.transform ?? k.opacity))}`).join(";")}`; }).join("\n"), process.env.DUMP));
      await page.evaluate((id) => { const e = document.querySelector<HTMLElement>(`#lobby-keepers .dk[data-keeper="${id}"]`)!; e.style.display = "none"; void e.offsetWidth; e.style.display = ""; }, process.env.DUMP);
      await page.screenshot({ path: `${dir}/after.png` });
    }
    writeFileSync(`${dir}/log.txt`, log.join("\n")); writeFileSync(`${dir}/seen.json`, JSON.stringify(seen));
  }
  if (secs) {
    const dir = `${process.env.KEEPER_OUT}/${tag}`; mkdirSync(dir, { recursive: true });
    // Every moment is a frame of its own: the page's clock is stepped.
    const log: string[] = [];
    const n = (secs * 1000) / step;
    for (let i = 0; i < n; i++) {
      const t0 = Date.now();
      await page.screenshot({ path: `${dir}/${String(i).padStart(4, "0")}.png` });
      log.push(`${i} ${await where()}`);
      await page.waitForTimeout(Math.max(0, step - (Date.now() - t0)));
    }
    writeFileSync(`${dir}/log.txt`, log.join("\n"));
  }
  if (errors.length) console.log("errors", errors);
  await c.close();
});
