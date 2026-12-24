/** The four-fighter fight of battle-performance.spec.ts (pvp4, PERF_GPU), stepped: each frame's JavaScript, pixels and paint time: pixels shaded by layer, and (TIME=1) real render time as is / 1 px scissor / no draws. */
import { test } from "@playwright/test";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { cast, castSeats, clearLane, openMatch, seat, step, targetDistance } from "./stage";
import { ULT_SLOT, type CharacterId } from "@arena/shared";
const TIME = Number(process.env.TIME ?? 0);
const EVERY = Number(process.env.EVERY ?? 1);
const ID = (process.env.ONLY ?? "tidefin") as CharacterId, FRAMES = Number(process.env.FRAMES ?? 130), DEG = Number(process.env.DEG ?? 0);
test(`parts ${ID}`, async ({ browser }) => {
    test.setTimeout(3_000_000);
    const b2 = new Proxy(browser, { get: (t: any, k) => k === "newContext" ? async (o: any) => {
      const c = await t.newContext(o);
      await c.addInitScript(() => {
        const w = window as any;
        w.__now ??= performance.now.bind(performance);
        let s = 0x5eed;
        Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      });
      // fillQuad is a plain function, which can't be wrapped on a prototype.
      await c.route("**/graphics-list/band-shape.ts*", async (route: any) => {
        const res = await route.fetch(), body = await res.text();
        if (!body.includes("export function fillQuad(")) return route.fulfill({ response: res, body });
        await route.fulfill({ response: res, body: body.replace("export function fillQuad(", "function plainQuad(") + "\nexport function fillQuad(...a) { const w = window; return w.__quad ? w.__quad(plainQuad, a) : plainQuad(...a); }\n" });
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
        if (w.__dump) { const U = new Uint32Array(f.buffer, f.byteOffset, f.length).subarray(a * n, b * n), t: number[] = []; for (let v = 0; v < b - a; v++) t.push(+Q[v * n].toFixed(2), +Q[v * n + 1].toFixed(2)); w.__dump.push({ who: cur, shape: w.__shape ?? 0, solid: Q[5] === 2, alpha: Array.from({ length: Math.floor((b - a) / 3) }, (_, i) => U[i * 3 * n + 6] >>> 24), rgb: Array.from({ length: Math.floor((b - a) / 3) }, (_, i) => U[i * 3 * n + 6] & 0xffffff), t }); }
        k[0] += A; k[1] += b - a; k[2] += solid; k[3] += ex; k[4] += ey;
        if (w.__inner) { // edges two triangles share lie inside the shape
          const seen = new Set<string>(); let inner = 0;
          for (let v = 0; v + 2 < b - a; v += 3) for (let e = 0; e < 3; e++) {
            const i = (v + e) * n, j = (v + ((e + 1) % 3)) * n, p = `${Q[i]},${Q[i + 1]}`, q = `${Q[j]},${Q[j + 1]}`, key = p < q ? p + "|" + q : q + "|" + p;
            if (seen.delete(key)) { const X = (u: number) => Math.min(r.width, Math.max(0, u)), Y = (u: number) => Math.min(r.height, Math.max(0, u)); inner += 2 * (39.2 * Math.abs(X(Q[i]) - X(Q[j])) + 27.8 * Math.abs(Y(Q[i + 1]) - Y(Q[j + 1]))); } else seen.add(key);
          }
          k[5] = (k[5] ?? 0) + inner / 1e6;
        }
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
          if (!on) {
            const L = (this as any).__who, buf = this.commandBuffer, skip = w.__skip;
            if (!skip || !L || !buf) return f.apply(this, a);
            const out: number[] = []; let from = 0;
            for (const [s, who, e] of L) if (e <= buf.length && (skip[0] === "#" ? who.endsWith(skip) : who.includes(skip))) { for (let i = from; i < s; i++) out.push(buf[i]); from = e; }
            for (let i = from; i < buf.length; i++) out.push(buf[i]);
            this.commandBuffer = out; f.apply(this, a); this.commandBuffer = buf; return;
          }
          settle(); const was = cur;
          if (a[1] && was !== "none" && !a[1].__top) return f.apply(this, a);
          cur = `${o.type}|${(+o.depth).toFixed(2)}|${o.blendMode}|${o.texture?.key ?? ""}`;
          const L = (this as any).__who, buf = this.commandBuffer, base = cur;
          if (L && buf) {
            let n = 0; while (L.length && L[L.length - 1][0] >= buf.length) L.pop();
            this.commandBuffer = new Proxy(buf, { get: (t, p: any) => { if (typeof p === "string") { const i = +p; if (n < L.length && i >= L[n][0]) { settle(); while (n < L.length && i >= L[n][0]) cur = base + "|" + L[n++][1]; w.__shape = n; } } return (t as any)[p]; } });
            f.apply(this, a); settle(); this.commandBuffer = buf;
          } else f.apply(this, a);
          settle(); cur = was;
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
          if (w.__skips?.length) { const T: any = {}, S = ["@@", "@@again", "@@third", ...w.__skips]; for (let i = 0; i < reps; i++) for (let j = 0; j < S.length; j++) { const s = S[(j + i * 7) % S.length]!; w.__skip = s; sync(); const a = w.__now(); paint(); sync(); (T[s] ??= []).push(w.__now() - a); } w.__skip = undefined; out.abl = Object.fromEntries(S.map((s) => [s, Math.min(...T[s])])); }
        }
        return out;
      };
    });
    if (process.env.WHO) await page.evaluate(async ([root, inner]) => {
      const w = window as any, g = w.__battle; let P: any;
      const load = (f: string) => import(("/@fs" + root + "/apps/client/src/graphics-list/" + f) as string).catch(() => ({}));
      const { BandShape } = await load("band-shape.ts"), { StillDrawings } = await load("still-drawings.ts");
      for (const s of g.scene.scenes) for (const o of s.children?.list ?? []) if (o.commandBuffer) P ??= Object.getPrototypeOf(o);
      while (!Object.prototype.hasOwnProperty.call(P, "fillPath")) P = Object.getPrototypeOf(P);
      const who = () => {
        const l = new Error().stack!.split("\n").slice(3).filter((l) => l.includes("/apps/client/src/") && !/graphics-|fx-engine|fx-kits|battle-curves/.test(l)).map((l) => { const m = l.match(/([\w-]+)\.ts[^:]*:(\d+)/), f = l.trim().match(/^at (\S+)/); return { f: f && !f[1]!.startsWith("http") ? f[1]! : ".", u: m?.[1] ?? "?", l }; });
        const own = l.filter((x) => /ultimate-fx|skill-fx|fx-bits/.test(x.l)), at = own.find((x) => !/^(lane|water)$/.test(x.u)) ?? own[0], up = own.find((x) => x.u === "riptide-wave" && !/laneMark|tideLine/.test(x.f));
        return at ? `${at.u}.${at.f}${up && up !== at ? " < " + up.f : ""}` : "engine";
      };
      let deep = 0;
      const wrap = (C: any, k: string, layer: (self: any, a: any[]) => any) => { const f = C[k]; C[k] = function (...a: any[]) { if (deep) return f.apply(this, a); const g = layer(this, a), at = g?.commandBuffer?.length ?? 0; deep++; try { return f.apply(this, a); } finally { deep--; if (g?.commandBuffer?.length > at) { const L = (g.__who ??= []); while (L.length && L[L.length - 1][0] >= at) L.pop(); L.push([at, who() + "#" + k, g.commandBuffer.length]); } } }; };
      for (const k of Object.getOwnPropertyNames(P).filter((k) => /^(fill|stroke|line)/.test(k) && !/Style|lineTo/.test(k) && typeof P[k] === "function")) wrap(P, k, (s) => s);
      if (BandShape) wrap(BandShape.prototype, "fill", (_s, a) => a[0]);
      { const q: any = { quad: (f: any, ...a: any[]) => f(...a) }; wrap(q, "quad", (_s, a) => a[1]); w.__quad = (f: any, a: any[]) => q.quad(f, ...a); }
      if (StillDrawings) wrap(StillDrawings.prototype, "put", (_s, a) => a[0]);
      { const c = P.clear; P.clear = function (...a: any[]) { if (this.__who) this.__who.length = 0; return c.apply(this, a); }; }
      w.__who = true; w.__inner = !!inner;
    }, [process.cwd(), process.env.INNER ?? ""] as const);
    const dx = targetDistance(ID), [cx, cy] = clearLane("classic", dx), rad = (DEG * Math.PI) / 180;
    const seats = castSeats(ID, dx); seats[1].dx = Math.round(Math.cos(rad) * dx); seats[1].dy = Math.round(Math.sin(rad) * dx * 0.8);
    await seat(page, seats, { court: "classic", at: [cx, cy] });
    const DUMP = process.env.DUMP?.split(",").map(Number);
    const rows: any[] = [await page.evaluate((n) => (window as any).__cost(n), TIME)];
    await cast(page, ULT_SLOT);
    for (let f = 1; f <= FRAMES; f++) { await step(page); if (DUMP?.includes(f)) { const d = await page.evaluate(() => { const w = window as any; w.__dump = []; const c = w.__cost(0), out = { w: c.w, h: c.h, shapes: w.__dump }; w.__dump = undefined; return out; }); appendFileSync(process.env.COST_OUT! + `.dump`, JSON.stringify({ f, deg: DEG, ...d }) + "\n"); } if (!DUMP && f % EVERY === 0) rows.push({ f, ...(await page.evaluate((n) => (window as any).__cost(n), TIME)) }); }
    appendFileSync(process.env.COST_OUT!, JSON.stringify({ id: ID, slot: "ult", deg: DEG, level: process.env.GRAPHICS ?? "high", rows }) + "\n");
    await page.context().close();
  });
