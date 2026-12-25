/** The four-fighter fight of battle-performance.spec.ts (pvp4, PERF_GPU), stepped: each frame's JavaScript, pixels and paint time: pixels shaded by layer, and (TIME=1) real render time as is / 1 px scissor / no draws. */
import { test } from "@playwright/test";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openMatch, step } from "./stage";
const TIME = Number(process.env.TIME ?? 0);
const EVERY = Number(process.env.EVERY ?? 1);
const SQUADS: Record<string, string[]> = {
  voltkit: ["voltkit", "cindrake", "tidefin", "lumoth"],
  auralynx: ["auralynx", "mystowl", "glacelle", "tidefin"],
  mossloth: ["mossloth", "terradon", "pangrove", "lumoth"],
};
const FROM = Number(process.env.FROM ?? 120), TO = Number(process.env.TO ?? 480);
for (const name of (process.env.ONLY ?? "voltkit,auralynx").split(","))
  test(`squad ${name}`, async ({ browser }) => {
    test.setTimeout(3_000_000);
    const b2 = new Proxy(browser, { get: (t: any, k) => k === "newContext" ? async (o: any) => {
      const c = await t.newContext(o);
      await c.addInitScript((cuts) => void ((window as any).__artCuts = cuts), process.env.ART ?? "");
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
            for (const [s, who, e] of L) if (e <= buf.length && skip.split("+").some((s: string) => (s[0] === "#" ? who.endsWith(s) : who.includes(s)))) { for (let i = from; i < s; i++) out.push(buf[i]); from = e; }
            for (let i = from; i < buf.length; i++) out.push(buf[i]);
            this.commandBuffer = out; f.apply(this, a); this.commandBuffer = buf; return;
          }
          settle(); const was = cur;
          if (a[1] && was !== "none" && !a[1].__top) return f.apply(this, a);
          cur = `${o.type}|${(+o.depth).toFixed(2)}|${o.blendMode}|${o.texture?.key ?? ""}`;
          const L = (this as any).__who, buf = this.commandBuffer, base = cur;
          if (L && buf) {
            let n = 0; while (L.length && L[L.length - 1][0] >= buf.length) L.pop();
            this.commandBuffer = new Proxy(buf, { get: (t, p: any) => { if (typeof p === "string") { const i = +p; if (n < L.length && i >= L[n][0]) { settle(); while (n < L.length && i >= L[n][0]) cur = base + "|" + L[n++][1]; } } return (t as any)[p]; } });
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
        const top = l.find((x) => /ultimate-fx|skill-fx/.test(x.l) && !/fx-bits|flames|crystal\.ts|lightning|floor-edge|solids/.test(x.l)) ?? l[1];
        return l.length ? `${l[0]!.u}.${l[0]!.f}` + (top && top.u !== l[0]!.u ? ` < ${top.u}` : "") + (w.__tag ? ` ${w.__tag}` : "") : "engine";
      };
      let deep = 0;
      const wrap = (C: any, k: string, layer: (self: any, a: any[]) => any) => { const f = C[k]; C[k] = function (...a: any[]) { if (deep) return f.apply(this, a); const g = layer(this, a), at = g?.commandBuffer?.length ?? 0; deep++; try { return f.apply(this, a); } finally { deep--; if (g?.commandBuffer?.length > at) { const L = (g.__who ??= []); while (L.length && L[L.length - 1][0] >= at) L.pop(); L.push([at, who() + "#" + k, g.commandBuffer.length]); } } }; };
      for (const k of Object.getOwnPropertyNames(P).filter((k) => /^(fill|stroke|line)/.test(k) && !/Style|lineTo/.test(k) && typeof P[k] === "function")) wrap(P, k, (s) => s);
      if (BandShape) wrap(BandShape.prototype, "fill", (_s, a) => a[0]);
      if (StillDrawings) wrap(StillDrawings.prototype, "put", (_s, a) => a[0]);
      { const c = P.clear; P.clear = function (...a: any[]) { if (this.__who) this.__who.length = 0; return c.apply(this, a); }; }
      w.__who = true; w.__inner = !!inner;
    }, [process.cwd(), process.env.INNER ?? ""] as const);
    // CUTS=least: every still drawing cut both ways (least-cut.ts, and Phaser's earcut), to paint one frame with each.
    if (process.env.CUTS === "least") await page.evaluate(async (root) => {
      const w = window as any, load = (f: string) => import(("/@fs" + root + "/apps/client/src/graphics-list/" + f) as string);
      const { setStillCutter, cutStill, meshOf } = await load("stills.ts"), { commandDrawer } = await load("draw-commands.ts"), { leastCut } = await load("least-cut.ts");
      const lib = (await import(("/@fs" + root + "/apps/client/src/phaser-runtime.ts") as string)).phaser(); if (!lib) throw new Error("CUTS=least: no Phaser to be found");
      const best = commandDrawer(lib, leastCut), plain = commandDrawer(lib);
      const pairs: any[] = []; let making = false, id = 0;
      const draw = (c: number[], into: any, m: any, a: number) => { best(c, into, m, a); if (!making) pairs.push([c.slice(), ++id]); };
      const put = (d: any) => setStillCutter(lib, d);
      put(draw); making = true; id = cutStill([]).id; making = false;
      let old = false;
      w.__swap = (wantOld: boolean) => {
        for (const q of pairs) {
          const mesh = meshOf(q[1]); if (!mesh) continue;
          if (!q[2]) { making = true; put(plain); const s = cutStill(q[0]), o = s.mesh; id = s.id; put(draw); making = false; q[2] = { least: { ...mesh }, earcut: { ...o } }; }
          if (q[2].least.vertices !== mesh.vertices && q[2].earcut.vertices !== mesh.vertices) throw new Error("CUTS=least: another drawing's mesh");
          Object.assign(mesh, wantOld ? q[2].earcut : q[2].least);
        }
        old = wantOld; return pairs.length;
      };
    }, process.cwd());
    await page.evaluate((s) => void ((window as any).__skips = s), (process.env.SKIPS ?? "").split(",").filter(Boolean));
    await page.evaluate(async (heroes) => {
      const w = window as any, m = await import("/rooms.ts" as string), game = w.__battle;
      let seed = 0x51a7;
      const sim = (run: () => void) => { const r = Math.random; Math.random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; try { run(); } finally { Math.random = r; } };
      let a: any;
      sim(() => {
        a = new m.Arena("PVP123", "ffa"); a.serial = w.__arena?.serial ?? 0;
        heroes.forEach((c, i) => a.add(i ? `p${i + 1}` : "me", `Player ${i + 1}`, c));
        a.players.forEach((p: any, i: number) => m.dressUp(p, i));
        a.start(); a.phase = "countdown"; a.deadline = a.time + 1e6;
      });
      a.players.forEach((p: any, i: number) => { p.x = 650 + (i % 2) * 300; p.y = 380 + Math.floor(i / 2) * 160; });
      w.__arena = a; w.__run = false; let tick = 0;
      const emit = w.__emit;
      w.__emit = (ev: string, data: any) => { if (ev === "input") w.__sentSeq = data?.seq ?? w.__sentSeq; emit?.(ev, data); };
      w.__tick = () => {
        if (w.__run) sim(() => {
          tick++;
          a.players.forEach((p: any, i: number) => {
            p.hp = Math.max(p.hp, 500); p.ult = 100;
            const target = a.players[(i + 1) % 4];
            a.submit(p, { ...m.blankInput(), seq: p.ack + 1, dx: Math.cos(tick / 20 + i), dy: Math.sin(tick / 20 + i), aimX: target.x, aimY: target.y, basic: true,
              skill: tick % 45 === 0 ? Math.floor(tick / 45) % 4 : (tick + i * 11) % 90 === 0 ? ((tick / 90 + i) | 0) % 4 : -1 });
          });
          a.tick();
        });
        const snap = a.snapshot(), mine = snap.players.find((p: any) => p.id === "me");
        if (mine && w.__sentSeq) mine.ack = w.__sentSeq;
        w.__snap = structuredClone(m.packSnapshot(snap)); w.__push();
      };
      w.__js = [];
      const cb = game.loop.callback, r = game.renderer, pre = r.preRender; let at = 0;
      r.preRender = function () { at ||= w.__now(); return pre.call(this); };
      game.loop.callback = (t: number, d: number) => { at = 0; const s = w.__now(); cb(t, d); const e = w.__now(); w.__js.push([(at || e) - s, at ? e - at : 0]); };
    }, SQUADS[name]!);
    for (let i = 0; i < 4; i++) { await step(page, 8); await page.waitForTimeout(700); }
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    await step(page, 30);
    await page.evaluate(() => { const w = window as any; const r = w.__battle.scene.getScene("arena").rehearsal; if (r && (r.waiting.length || r.on || !r.frames)) throw new Error("squad: the rehearsal is not over"); w.__run = true; w.__arena.phase = "playing"; });
    if (process.env.CUTS) await page.evaluate(async ([root, kind]) => {
      // Each sampled frame painted with round shapes cut as a fan, and as round-cut.ts cuts them.
      const w = window as any, g = w.__battle, r = g.renderer, gl = r.gl;
      const { roundCut } = await import(("/@fs" + root + "/apps/client/src/graphics-list/round-cut.ts") as string);
      const cuts = new Map<number, Uint16Array>(); for (let n = 3; n < 700; n++) cuts.set(n, roundCut(n).slice());
      const use = kind === "least" ? (old: boolean) => void w.__swap(old) : kind === "mitre" ? (old: boolean) => void (w.__soft = old ? 2 : undefined) : (fan: boolean) => { for (const [n, c] of cuts) { const live = roundCut(n); if (!fan) live.set(c); else for (let i = 2, k = 0; i < n; i++, k += 3) { live[k] = 0; live[k + 1] = i - 1; live[k + 2] = i; } } };
      const paint = () => { r.preRender(); g.scene.render(r); r.postRender(); };
      const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, one = new Uint8Array(4), a = new Uint8Array(W * H * 4), b = new Uint8Array(W * H * 4);
      const shot = (p: Uint8Array) => gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one);
      w.__cuts = (reps: number) => {
        const t: number[][] = [[], []];
        for (let i = 0; i < reps; i++) for (const fan of i % 2 ? [true, false] : [false, true]) { use(fan); sync(); const s = w.__now(); paint(); sync(); t[+fan]!.push(w.__now() - s); }
        const diff = () => { let n = 0, most = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i]! - b[i]!); if (d) n++; if (d > most) most = d; } return [n, most]; };
        use(true); paint(); shot(a); paint(); shot(b); const same = diff(); use(false); paint(); shot(b);
        return { cut: Math.min(...t[0]!), fan: Math.min(...t[1]!), differ: diff(), again: same };
      };
    }, [process.cwd(), process.env.CUTS] as const);
    const rows: any[] = [];
    // SLOW=3: a frame every 3 ticks, as on a machine that paints 10 a second.
    const SLOW = Number(process.env.SLOW ?? 1);
    // PACE=probe.json: the frames of a live run (probe.sh), each after as many ticks as it came there.
    const pace: number[] = process.env.PACE ? JSON.parse(readFileSync(process.env.PACE, "utf8")).rows.map((r: number[]) => Math.round(r[3]! * 30)) : [];
    const frames = pace.length ? [...new Set(pace)].filter((f) => f > 0 && f <= TO) : Array.from({ length: Math.floor(TO / SLOW) }, (_, i) => (i + 1) * SLOW);
    let done = 0;
    for (const f of frames) {
      const ticks = f - done; done = f;
      await page.evaluate(() => void ((window as any).__js.length = 0));
      if (SLOW > 1 || pace.length) {
        for (let i = 0; i < ticks; i++) await page.evaluate(() => (window as any).__tick());
        await page.clock.fastForward(Math.round((ticks * 1000) / 30));
      } else await step(page);
      if (f < FROM) continue;
      const row: any = { f, js: await page.evaluate(() => (window as any).__js.reduce((s: number[], x: number[]) => [s[0]! + x[0]!, s[1]! + x[1]!], [0, 0])) };
      if (process.env.PIX && f % EVERY === 0) {
        const b64 = await page.evaluate(() => { const g = (window as any).__battle, r = g.renderer, gl = r.gl; r.preRender(); g.scene.render(r); r.postRender(); const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); let s = ""; for (let i = 0; i < p.length; i += 32768) s += String.fromCharCode(...p.subarray(i, i + 32768)); return `${W} ${H} ${btoa(s)}`; });
        const [W, H, data] = b64.split(" "); mkdirSync(process.env.PIX, { recursive: true }); writeFileSync(`${process.env.PIX}/${name}-${f}-${W}x${H}.raw`, Buffer.from(data!, "base64"));
      }
      if (pace.length || f % EVERY === 0) Object.assign(row, await page.evaluate((n) => (window as any).__cost(n), TIME));
      // SHOTS=folder: the sampled frame's pixels without each of SKIPS ("+" joins several).
      if (process.env.SHOTS && f % EVERY === 0) for (const [n, skip] of (process.env.SKIPS ?? "").split(",").entries()) {
        const [W, H, data] = (await page.evaluate((skip) => { const w = window as any, g = w.__battle, r = g.renderer, gl = r.gl; w.__skip = skip; r.preRender(); g.scene.render(r); r.postRender(); w.__skip = undefined; const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, p = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, p); let s = ""; for (let i = 0; i < p.length; i += 32768) s += String.fromCharCode(...p.subarray(i, i + 32768)); return `${W} ${H} ${btoa(s)}`; }, skip)).split(" ");
        mkdirSync(process.env.SHOTS, { recursive: true }); writeFileSync(`${process.env.SHOTS}/${name}-${f}-${n}-${W}x${H}.raw`, Buffer.from(data!, "base64"));
      }
      if (process.env.CUTS && f % EVERY === 0) row.cuts = await page.evaluate((n) => (window as any).__cuts(n), TIME || 5);
      rows.push(row);
    }
    appendFileSync(process.env.COST_OUT!, JSON.stringify({ squad: name, level: process.env.GRAPHICS ?? "high", rows }) + "\n");
    await page.context().close();
  });
