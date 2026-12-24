/** Layers over the whole view, drawn the old way and the new over the same frame: pixels that differ, and paint time. */
import { test } from "@playwright/test";
import { appendFileSync } from "node:fs";
import { castSeats, clearLane, openMatch, seat } from "./stage";
test("veil", async ({ browser }) => {
  test.setTimeout(900_000);
  const b2 = new Proxy(browser, { get: (t: any, k) => k === "newContext" ? async (o: any) => { const c = await t.newContext(o); await c.addInitScript(() => void ((window as any).__now ??= performance.now.bind(performance))); return c; } : typeof t[k] === "function" ? t[k].bind(t) : t[k] });
  const page = await openMatch(b2 as any);
  await seat(page, castSeats("cindrake", 120), { court: "classic", at: clearLane("classic", 120) });
  const got = await page.evaluate(async ([root, reps]) => {
    const w = window as any, game = w.__battle, r = game.renderer, gl = r.gl, scene = game.scene.getScene("arena");
    const { fxFor } = await import(("/@fs" + root + "/apps/client/src/fx-engine.ts") as string), fx = fxFor(scene);
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, one = new Uint8Array(4), out: any[] = [];
    const paint = () => { r.preRender(); game.scene.render(r); r.postRender(); }, sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
    const shot = () => { const p = new Uint8Array(W * H * 4); paint(); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    const solid = scene.solidBlend ?? r.addBlendMode([gl.ONE, gl.ZERO], gl.FUNC_ADD);
    const veil = (k: number, color: number, dark: boolean) => (on: boolean) => { fx.ult = { start: fx.time - k * 1000, until: fx.time + (1 - k) * 1000, color, dark }; fx.veil?.hide(); fx.vignette?.setVisible(false); fx.wash?.setVisible(false); w.__artCuts = on ? "veil" : ""; fx.drawUltimate(); };
    const off = () => { fx.ult = { start: 0, until: 0, color: 0, dark: false }; fx.drawUltimate(); };
    const cases: [string, (on: boolean) => void, () => void][] = [];
    for (const [k, c, d] of [[0.06, 0xffc23d, false], [0.12, 0xff5a2a, false], [0.3, 0x4ab8ff, false], [0.3, 0xffffff, false], [0.3, 0x7a3cff, true], [0.5, 0x59d36b, false], [0.75, 0xffc23d, false], [0.95, 0x4ab8ff, false]] as const) cases.push([`veil ${k} ${c.toString(16)} ${d}`, veil(k, c, d), off]);
    cases.push(["floor", (on) => void scene.floor.setBlendMode(on ? solid : 0), () => void scene.floor.setBlendMode(0)]);
    for (const [name, use, done] of cases) {
      const t: number[][] = [[], [], []];
      for (let i = 0; i < reps; i++) for (const s of i % 2 ? [0, 1, 2] : [2, 1, 0]) { if (s === 2) done(); else use(!!s); sync(); const a = w.__now(); paint(); sync(); t[s]!.push(w.__now() - a); }
      use(false); const a = shot(), again = shot(); use(true); const b = shot(); done();
      let n = 0, most = 0, same = 0; const hist: any = {};
      for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i]! - b[i]!); if (d) { n++; hist[d] = (hist[d] ?? 0) + 1; } if (d > most) most = d; if (a[i] !== again[i]) same++; }
      const mid = (q: number[]) => q.sort((x, y) => x - y)[q.length >> 1];
      out.push({ name, old: mid(t[0]!), new: mid(t[1]!), none: mid(t[2]!), differ: n / a.length, most, hist, again: same, W, H });
    }
    return out;
  }, [process.cwd(), Number(process.env.TIME ?? 5)] as const);
  for (const x of got) appendFileSync(process.env.COST_OUT!, JSON.stringify({ level: process.env.GRAPHICS ?? "high", ...x }) + "\n");
  for (const x of got) console.log(JSON.stringify(x));
});
