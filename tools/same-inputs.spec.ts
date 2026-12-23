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
    const S = "skill-fx/", [cb, ca, fb, fa, db, da, ice] = await Promise.all([S + "mystowl/zz-before-cloak", S + "mystowl/zz-after-cloak", S + "glacelle/zz-before-breath", S + "glacelle/zz-after-breath", S + "astrabun/zz-before-dough", S + "astrabun/zz-after-dough", "fx-bits/crystal"].map(at));
    const w = window as any, game = w.__battle, r = game.renderer, gl = r.gl, scene = game.scene.scenes.find((s: any) => s.cameras?.main && s.sys.isActive() && s.children.list.length > 20), v = scene.cameras.main.worldView;
    const cx = v.x + v.width / 2, cy = v.y + v.height * 0.6, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const cases: [string, (g: any, fx: any, s: 0 | 1) => void][] = [];
    for (const reduced of [false, true]) for (const [age, gone] of [[0.03, 0], [0.12, 0], [0.2, 0], [0.3, 0], [0.37, 0], [0.8, 0], [1.37, 0], [2.61, 0], [3, 0.2], [3, 0.6]] as const) for (const dx of [0, 0.37])
      cases.push([`cloak ${reduced ? "calm " : ""}${age} ${gone} ${dx}`, (g, _f, s) => (s ? ca : cb).cloak({ reduced, lavish: true, stand: () => g }, { held: { id: "me", x: cx + dx, y: cy + dx * 1.7, color: 0xff8ad8 }, age, gone })]);
    for (const alpha of [1, 0.55, 0.2]) for (const lands of [0.46, 0.8, 1]) for (const seed of [2, 17.3])
      cases.push([`splat ${alpha} ${lands} ${seed}`, (g, _f, s) => s ? da.splat(g, { x: cx, y: cy }, 37, 0xffd9ec, alpha, seed, lands) : db.splat(g, { x: cx, y: cy }, 37 * lands, 0xffd9ec, alpha, seed)]);
    for (const alpha of [1, 0.4]) cases.push([`strings ${alpha}`, (g, _f, s) => { for (const [x, t] of [[-60, 4.4], [0, 3], [50, 2]]) (s ? da : db).stretch(g, { x: cx + x!, y: cy }, { x: cx + x! + 14, y: cy - 22 }, t, 0xffd9ec, alpha); }]);
    const cone = { from: { x: cx - 120, y: cy }, angle: 0.3, half: 0.79, range: 260, ice: ice.iceTones(0x8fd8ff) };
    for (const k of [0.06, 0.3, 0.55, 0.9]) for (const alpha of [1, 0.4]) for (const seed of [0, 40]) cases.push([`front ${k} ${alpha} ${seed}`, (g, _f, s) => (s ? fa : fb).front(g, cone, k, seed, alpha)]);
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
      if (most) { const s = (p: Uint8Array) => { const X = Math.max(0, Math.min(W - 200, mx - 100)), Y = Math.max(0, Math.min(H - 150, my - 75)); let o = ""; for (let y = 149; y >= 0; y--) for (let x = 0; x < 200; x++) { const i = ((Y + y) * W + X + x) * 4; o += String.fromCharCode(p[i]!, p[i + 1]!, p[i + 2]!); } return btoa(o); }; res.img = [s(a), s(b)]; }
      for (const q of g) q.destroy(); out.push(res);
    }
    none.destroy();
    return out;
  }, process.cwd());
  mkdirSync(process.env.COST_OUT!, { recursive: true });
  writeFileSync(process.env.COST_OUT + "/ab.json", JSON.stringify(got));
});
