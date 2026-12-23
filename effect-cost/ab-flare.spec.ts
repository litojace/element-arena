/** Old and new drawing functions with the same inputs, over the same court: pixels and paint time. */
import { test } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { castSeats, clearLane, openMatch, seat } from "./stage";
test("ab", async ({ browser }) => {
  test.setTimeout(900_000);
  const b2 = new Proxy(browser, { get: (t: any, k) => k === "newContext" ? async (o: any) => { const c = await t.newContext(o); await c.addInitScript(() => void ((window as any).__now ??= performance.now.bind(performance))); return c; } : typeof t[k] === "function" ? t[k].bind(t) : t[k] });
  const page = await openMatch(b2 as any);
  await seat(page, castSeats("cindrake", 120), { court: "classic", at: clearLane("classic", 120) });
  const got: any[] = await page.evaluate(async ([root, rich]) => { (window as any).__lavish = rich;
    const at = (p: string) => import(("/@fs" + root + "/apps/client/src/" + p + ".ts") as string);
    const U = "ultimate-fx/", [bw, aw, bp, ap] = await Promise.all([U + "zz-before-moth-wings", U + "moth-wings", U + "zz-before-radiant", U + "zz-after-radiant"].map(at));
    const w = window as any, game = w.__battle, r = game.renderer, gl = r.gl, scene = game.scene.scenes.find((s: any) => s.cameras?.main && s.sys.isActive() && s.children.list.length > 20), v = scene.cameras.main.worldView;
    const cx = v.x + v.width / 2, cy = v.y + v.height * 0.6, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const cases: [string, (g: any, fx: any, s: 0 | 1) => void][] = [];
    const look = { ink: 0x3a2208, wing: 0xffd27a, light: 0xffffff, gold: 0xffc23d };
    for (const span of [6, 9.5, 14, 28, 46, 64, 150]) for (const [alpha, turn, flat] of [[1, 0, 1], [0.6, 0, 1], [1, 0.7, 1], [0.92, 0, 0.58]] as const) cases.push([`wings ${span} ${alpha} ${turn} ${flat}`, (g, _f, s) => { for (let i = 0; i < (span < 40 ? 5 : 1); i++) (s ? aw : bw).mothWings(g, cx - (span < 40 ? 160 - 80 * i : 0), cy - 20, span, 0.3 + 0.14 * i + (span < 40 ? 0 : 0.6), look, alpha, flat, turn); }]);
    const lavish = w.__lavish, z = (now: number) => ({ id: 7, x: cx, y: cy, radius: 230, color: 0xffd27a, born: 0, until: 2, ability: { duration: 2, radius: 230, explosion: 160 } });
    for (const p of [0.05, 0.3, 0.6, 0.95]) cases.push([`flare ${p}`, (g, _f, s) => { g.fake = { floorSolid: g, floor: g, solid: g, glow() {}, lavish, reduced: false, essential: (f: any) => f() }; (s ? ap : bp).RADIANT_FLARE.lure(g, z(0), p, 4000 + 1000 * p); }]);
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
  }, [process.cwd(), process.env.GRAPHICS !== "low"] as const);
  mkdirSync(process.env.COST_OUT!, { recursive: true });
  writeFileSync(process.env.COST_OUT + "/ab.json", JSON.stringify(got));
});
