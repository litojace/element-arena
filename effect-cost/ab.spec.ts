/** Old and new drawing functions with the same inputs, over the same court: pixels and paint time. */
import { test } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { castSeats, clearLane, openMatch, seat } from "./stage";
test("ab", async ({ browser }) => {
  test.setTimeout(900_000);
  const b2 = new Proxy(browser, { get: (t: any, k) => k === "newContext" ? async (o: any) => { const c = await t.newContext(o); await c.addInitScript(() => void ((window as any).__now ??= performance.now.bind(performance))); return c; } : typeof t[k] === "function" ? t[k].bind(t) : t[k] });
  const page = await openMatch(b2 as any);
  await seat(page, castSeats("cindrake", 120), { court: "classic", at: clearLane("classic", 120) });
  const got: any[] = await page.evaluate(async (root) => {
    const at = (p: string) => import(("/@fs" + root + "/apps/client/src/" + p + ".ts") as string);
    const U = "ultimate-fx/", [bf, af, bc, ac, bp, lf, bu, bh, ah] = await Promise.all([U + "zz-before-flames", U + "flames", U + "zz-before-fire-column", U + "fire-column", U + "zz-before-pillar", U + "lava-floor", U + "burnt-path", "skill-fx/cindrake/zz-before-cracks", "skill-fx/cindrake/zz-after-cracks"].map(at));
    const w = window as any, game = w.__battle, r = game.renderer, gl = r.gl, scene = game.scene.scenes.find((s: any) => s.cameras?.main && s.sys.isActive() && s.children.list.length > 20), v = scene.cameras.main.worldView;
    const cx = v.x + v.width / 2, cy = v.y + v.height * 0.6, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const cases: [string, (g: any, fx: any, s: 0 | 1) => void][] = [];
    const FX = (g: any, lavish: boolean, time = 5000) => ({ floorSolid: g, lavish, time, reduced: false });
    for (const rich of [true, false]) for (const [i, k] of [0, 1, 2, 3, 4, 5].entries()) {
      const wide = [38, 38, 38, 20, 26, 12][i]!, alpha = i === 2 ? 0.6 : 1;
      cases.push([`column ${rich ? "rich" : "low"} ${k}`, (g, _f, s) => (s ? ac : bc).fireColumn(g, { x: cx, foot: cy + 80, top: v.y - 20, wide, time: 9000 + 137 * k, rich }, alpha)]);
    }
    for (const plates of [true, false]) for (const [hot, alpha, grown] of [[1, 1, 1], [1, 1, 0.5], [0.6, 1, 1], [0.2, 1, 1], [0, 1, 1], [0, 0.5, 1], [0.9, 0.7, 1]] as const)
      for (const seed of [3, 11]) cases.push([`lava ${plates} ${hot} ${alpha} ${grown} ${seed}`, (g, _f, s) => (s ? lf : bp).lavaFloor(FX(g, plates), cx, cy, 90, hot, alpha, seed, grown)]);
    const paths: any = {};
    for (const [n, old] of [[0, 200], [1, 700], [2, 1500], [3, 2000]] as const) cases.push([`burns ${old}`, (g, _f, s) => (s ? bu : bp).burntPath(FX(g, true, 5000), (paths[`${n}${s}`] ??= [0, 1, 2, 3].map((i) => ({ x: cx - 90 + 60 * i, y: cy + 14 * (i % 2), at: 5000 - old - i * 60 }))), 90, 7 + n)]);
    for (let n = 0; n < 6; n++) for (const alpha of [1, 0.5]) cases.push([`flames ${n} ${alpha}`, (g, _f, s) => { const F = s ? af : bf; for (let i = 0; i < 10; i++) { F.flameTongue(g, cx - 180 + 40 * i, cy, 4 + i, 14 + 9 * i, n + i * 1.3, alpha); F.flameTail(g, cx - 180 + 40 * i, cy - 90, 5 + i, 20 + 8 * i, i * 0.7, n * 2 + i, alpha, undefined, ["lick", "fork", "curl"][i % 3]); } }]);
    const kept = [{}, {}];
    for (const lavish of [true, false]) for (const [open, heat] of [[1, 1], [1, 1.8], [0.5, 1], [0.6, 0], [0.9, 0.4]] as const) for (const rr of [87, 60]) cases.push([`cracks ${lavish} ${open} ${heat} ${rr}`, (g, _f, s) => (s ? ah : bh).cracks(FX(g, lavish), kept[s], { x: cx, y: cy }, rr, { open, heat }, af.FIRE)]);
    const paint = () => { r.preRender(); game.scene.render(r); r.postRender(); };
    const one = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
    const out: any[] = [];
    let count = 0, area = 0; for (const P of Object.values(r.pipelines.pipelines.entries) as any[]) { const f = P.flush; P.flush = function (x: any) { count += this.vertexCount; { const Q = this.vertexViewF32, n = this.currentShader.vertexSize / 4; for (let i = 0; i + 2 < this.vertexCount; i += 3) { const a = i * n, b = a + n, c = b + n; area += Math.abs((Q[b] - Q[a]) * (Q[c + 1] - Q[a + 1]) - (Q[c] - Q[a]) * (Q[b + 1] - Q[a + 1])) / 2; } } return f.call(this, x); }; }
    const none = scene.add.graphics().setDepth(4); 
    const lay = (f: (g: any) => void) => { const g = scene.add.graphics().setDepth(4); f(g); return g; };
    const shot = () => { const p = new Uint8Array(W * H * 4); paint(); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    count = area = 0; const blank = shot(), idle = count, idleArea = area;
    for (const [name, f] of cases) {
      const res: any = { name }, img: Uint8Array[] = []; 
      const g = [0, 1].map((s) => { const g = lay((g) => f(g, null, s as 0 | 1)); g.setVisible(false); return g; });
      const t: number[][] = [[], [], []], js: number[][] = [[], []];
      for (let i = 0; i < 21; i++) for (const s of i % 2 ? [2, 1, 0] : [0, 1, 2]) { g[s]?.setVisible(true); sync(); const a = w.__now(); paint(); sync(); t[s]!.push(w.__now() - a); g[s]?.setVisible(false); }
      for (const s of [0, 1] as const) { const q = scene.add.graphics(); const a = w.__now(); for (let i = 0; i < 40; i++) { q.clear(); f(q, null, s); } js[s]!.push((w.__now() - a) / 40); q.destroy(); }
      res.paint = t.map((q) => { const o = q.sort((a, b) => a - b); return (o[4]! + o[5]! + o[6]!) / 3; }); res.js = js.map((q) => q[0]);
      res.v = [0, 1].map((s) => { g[s]!.setVisible(true); count = area = 0; img.push(shot()); (res.area ??= []).push(area - idleArea); g[s]!.setVisible(false); return count - idle; });
      res.seen = 0; for (let i = 0; i < blank.length; i += 4) if (blank[i] !== img[0]![i] || blank[i + 1] !== img[0]![i + 1]) res.seen++;
      let any = 0, over8 = 0, most = 0, mx = 0, my = 0; const [a, b] = img as [Uint8Array, Uint8Array];
      for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i]! - b[i]!), Math.abs(a[i + 1]! - b[i + 1]!), Math.abs(a[i + 2]! - b[i + 2]!)); if (d) any++; if (d > 8) over8++; if (d > most) { most = d; mx = (i / 4) % W; my = Math.floor(i / 4 / W); } }
      Object.assign(res, { any, over8, most, at: [mx, my], W, H });
      if (!most) { mx = W >> 1; my = Math.round(H * 0.45); }
      { const s = (p: Uint8Array) => { const X = Math.max(0, Math.min(W - 200, mx - 100)), Y = Math.max(0, Math.min(H - 150, my - 75)); let o = ""; for (let y = 149; y >= 0; y--) for (let x = 0; x < 200; x++) { const i = ((Y + y) * W + X + x) * 4; o += String.fromCharCode(p[i]!, p[i + 1]!, p[i + 2]!); } return btoa(o); }; res.img = [s(a), s(b)]; }
      for (const q of g) q.destroy(); out.push(res);
    }
    none.destroy();
    return out;
  }, process.cwd());
  mkdirSync(process.env.COST_OUT!, { recursive: true });
  writeFileSync(process.env.COST_OUT + "/ab.json", JSON.stringify(got));
});
