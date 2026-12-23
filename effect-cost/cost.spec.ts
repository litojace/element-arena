/** What each move costs the GPU, a frame at a time: pixels shaded by layer, and (TIME=1) real render time as is / 1 px scissor / no draws. */
import { test } from "@playwright/test";
import { appendFileSync } from "node:fs";
import { cast, castSeats, clearLane, moveDistance, openMatch, seat, step, targetDistance, type Slot } from "./stage";
import { CHARACTERS, ULT_SLOT, type CharacterId } from "@arena/shared";
const ONLY = process.env.ONLY?.split(",");
const TIME = Number(process.env.TIME ?? 0);
const EVERY = Number(process.env.EVERY ?? 1);
for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
  if (ONLY && !ONLY.includes(id)) continue;
  test(`cost ${id}`, async ({ browser }) => {
    test.setTimeout(3_000_000);
    const b2 = new Proxy(browser, { get: (t: any, k) => k === "newContext" ? async (o: any) => {
      const c = await t.newContext(o);
      await c.addInitScript(() => {
        const w = window as any;
        w.__now ??= performance.now.bind(performance);
        let s = 0x5eed;
        Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      });
      return c; } : typeof t[k] === "function" ? t[k].bind(t) : t[k] });
    const page = await openMatch(b2 as any);
    await page.evaluate(() => {
      const w = window as any, game = w.__battle, r = game.renderer, gl = r.gl;
      let on = false, cur = "none", rec: any = null, from = 0, pipe: any = null;
      const W = () => gl.drawingBufferWidth, H = () => gl.drawingBufferHeight;
      const clipArea = (p: number[]) => {
        const lim = [0, r.width, 0, r.height];
        for (let e = 0; e < 4; e++) {
          const ax = e >> 1, L = lim[e]!, s = e & 1 ? -1 : 1, out: number[] = [];
          for (let i = 0; i < p.length; i += 2) {
            const j = (i + 2) % p.length, a = s * (p[i + ax]! - L), b = s * (p[j + ax]! - L);
            if (a >= 0) out.push(p[i]!, p[i + 1]!);
            if (a >= 0 !== b >= 0) { const t = a / (a - b); out.push(p[i]! + t * (p[j]! - p[i]!), p[i + 1]! + t * (p[j + 1]! - p[i + 1]!)); }
          }
          p = out; if (!p.length) return 0;
        }
        let A = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; A += p[i]! * p[j + 1]! - p[j]! * p[i + 1]!; }
        return Math.abs(A) / 2;
      };
      const take = (P: any, a: number, b: number) => {
        if (b <= a) return;
        const f = P.vertexViewF32, n = P.currentShader.vertexSize / 4, k = (rec.by[cur] ??= [0, 0, 0, 0, 0]);
        const Q = f.subarray(a * n, b * n);
        let A = 0, solid = 0, ex = 0, ey = 0;
        for (let v = 0; v + 2 < b - a; v += 3) {
          const i = v * n, x = [Q[i], Q[i + 1], Q[i + n], Q[i + n + 1], Q[i + 2 * n], Q[i + 2 * n + 1]];
          const inside = x.every((q: number, m: number) => q >= 0 && q <= (m & 1 ? r.height : r.width));
          const area = inside ? Math.abs((x[2]! - x[0]!) * (x[5]! - x[1]!) - (x[4]! - x[0]!) * (x[3]! - x[1]!)) / 2 : clipArea(x as number[]);
          A += area; if (Q[i + 5] === 2) solid += area;
          if (area > 0) for (let e = 0; e < 6; e += 2) { const h = (e + 2) % 6, cx = (u: number) => Math.min(r.width, Math.max(0, u)), cy = (u: number) => Math.min(r.height, Math.max(0, u)); ex += Math.abs(cx(x[e]!) - cx(x[h]!)); ey += Math.abs(cy(x[e + 1]!) - cy(x[h + 1]!)); }
        }
        k[0] += A; k[1] += b - a; k[2] += solid; k[3] += ex; k[4] += ey;
      };
      const pipes = [...new Set([...r.pipelines.pipelines.entries.values?.() ?? Object.values(r.pipelines.pipelines.entries)])] as any[];
      for (const P of pipes) {
        const flush = P.flush;
        P.flush = function (x: any) {
          if (on && this.vertexCount > 0) { take(this, this.__from ?? 0, this.vertexCount); rec.flushes++; }
          this.__from = 0;
          return flush.call(this, x);
        };
      }
      const draw = gl.drawArrays; let mode = "all";
      gl.drawArrays = function (m: number, f: number, c: number) { if (on) { rec.draws++; } if (mode !== "none") draw.call(this, m, f, c); };
      const blend = gl.blendFunc; gl.blendFunc = function (a: number, b: number) { if (on) rec.blends++; blend.call(this, a, b); };
      const bind = gl.bindTexture; gl.bindTexture = function (a: number, b: any) { if (on) rec.binds++; bind.call(this, a, b); };
      const scissor = gl.scissor;
      const settle = () => { for (const P of pipes) if (P.vertexCount > (P.__from ?? 0)) { take(P, P.__from ?? 0, P.vertexCount); P.__from = P.vertexCount; } };
      const wrap = (o: any) => {
        if (o.__cost) return; o.__cost = true;
        const f = o.renderWebGL;
        o.renderWebGL = function (...a: any[]) {
          if (!on) return f.apply(this, a);
          settle(); const was = cur;
          if (a[1] && was !== "none" && !a[1].__top) return f.apply(this, a);
          cur = `${o.type}|${(+o.depth).toFixed(2)}|${o.blendMode}|${o.texture?.key ?? ""}`;
          f.apply(this, a); settle(); cur = was;
        };
      };
      const paint = () => { r.preRender(); game.scene.render(r); r.postRender(); };
      const px = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      w.__cost = (reps: number) => {
        const scene = game.scene.scenes.find((s: any) => s.cameras?.main && s.sys.isActive()) ;
        for (const s of game.scene.scenes) for (const o of s.children?.list ?? []) wrap(o);
        rec = { by: {}, flushes: 0, draws: 0, blends: 0, binds: 0 }; on = true; cur = "none";
        for (const P of pipes) P.__from = 0;
        paint(); on = false;
        const out: any = { w: r.width, h: r.height, zoom: scene.cameras.main.zoom, ...rec };
        if (reps) {
          const t: any = { all: [], tiny: [], none: [] };
          for (let i = 0; i < reps; i++) for (const m of ["all", "tiny", "none"]) {
            mode = m;
            if (m === "tiny") { scissor.call(gl, 0, 0, 1, 1); gl.scissor = () => {}; }
            sync(); const a = w.__now(); paint(); sync(); t[m].push(w.__now() - a);
            mode = "all"; gl.scissor = scissor; scissor.call(gl, 0, 0, r.width, r.height);
          }
          for (const k in t) out["t_" + k] = Math.min(...t[k]);
        }
        return out;
      };
    });
    for (const slot of [..."012"].map(Number).concat(ULT_SLOT, -1).map((s) => (s < 0 ? "basic" : s)) as Slot[]) {
      const ult = slot === ULT_SLOT, dx = ult ? targetDistance(id) : moveDistance(id, slot);
      await seat(page, castSeats(id, dx), { court: "classic", at: clearLane("classic", dx) });
      const rows: any[] = [await page.evaluate((n) => (window as any).__cost(n), TIME)];
      await cast(page, slot);
      for (let f = 1; f <= (ult ? 130 : 66); f++) {
        await step(page);
        if (f % EVERY === 0) rows.push({ f, ...(await page.evaluate((n) => (window as any).__cost(n), TIME)) });
      }
      appendFileSync(process.env.COST_OUT!, JSON.stringify({ id, slot: ult ? "ult" : slot, level: process.env.GRAPHICS ?? "high", rows }) + "\n");
    }
    await page.context().close();
  });
}
