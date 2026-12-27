import type { Page } from "@playwright/test";

/**
 * What one frame of the battle's canvas costs to draw, counted at the WebGL
 * calls: how many draws and triangles, and how much of the screen they fill,
 * by the layer that asked for them. Counts hold on any machine; the times
 * (`ms`, `js`) only compare two builds on the same one. For a page on
 * Playwright's stopped clock whose game is `window.__battle`
 * (replayed-fight.ts).
 */
export interface FrameCost {
  /** The canvas, in its own pixels. */
  w: number;
  h: number;
  /** Batches sent to the graphics chip, and what each made it change. */
  draws: number;
  binds: number;
  uploads: number;
  targets: number;
  programs: number;
  /** Vertices sent to the chip, in KB. */
  sentKB: number;
  /**
   * By layer ("type|depth|blend mode|texture"): the area filled, in screens
   * (cut at its edges), and triangles.
   */
  by: Record<string, [area: number, triangles: number]>;
  /** Objects at the scene's top, in all, and of those the ones that show. */
  top: number;
  all: number;
  shown: number;
  /** The best painted frame, and the best with its draws left out (ms). */
  ms: number;
  js: number;
  zoom: number;
  quality?: string;
  fx?: unknown;
}

/** The whole frame's filled area, in screens. */
export const filledArea = (cost: FrameCost) =>
  Object.values(cost.by).reduce((sum, [area]) => sum + area, 0);

/** Paints the frame as it stands and counts it; timed `reps` times. */
export const frameCost = (page: Page, reps = 1): Promise<FrameCost> =>
  page.evaluate((n) => (window as any).__cost(n), reps);

/** The frame as it stands, as a JPEG. */
export async function framePicture(page: Page) {
  const url = await page.evaluate(() => (window as any).__picture() as string);
  return Buffer.from(url.split(",")[1]!, "base64");
}

/** Call once the fight is on: from then on frames are painted only here. */
export const watchFrameCost = (page: Page) => page.evaluate(installProbe);

function installProbe() {
  const w = window as any,
    game = w.__battle,
    r = game.renderer,
    gl = r.gl;
  let on = false,
    cur = "none",
    rec: any = null;
  const clip = (p: number[]) => {
    const lim = [0, r.width, 0, r.height];
    for (let e = 0; e < 4; e++) {
      const ax = e >> 1,
        L = lim[e]!,
        s = e & 1 ? -1 : 1,
        out: number[] = [];
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length,
          a = s * (p[i + ax]! - L),
          b = s * (p[j + ax]! - L);
        if (a >= 0) out.push(p[i]!, p[i + 1]!);
        if (a >= 0 !== b >= 0) {
          const t = a / (a - b);
          out.push(
            p[i]! + t * (p[j]! - p[i]!),
            p[i + 1]! + t * (p[j + 1]! - p[i + 1]!),
          );
        }
      }
      p = out;
      if (!p.length) return 0;
    }
    let A = 0;
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length;
      A += p[i]! * p[j + 1]! - p[j]! * p[i + 1]!;
    }
    return Math.abs(A) / 2;
  };
  const take = (P: any, a: number, b: number) => {
    if (b <= a) return;
    const f = P.vertexViewF32,
      n = P.currentShader.vertexSize / 4,
      k = (rec.by[cur] ??= [0, 0]);
    let A = 0;
    for (let v = a; v + 2 < b; v += 3) {
      const i = v * n;
      A += clip([
        f[i],
        f[i + 1],
        f[i + n],
        f[i + n + 1],
        f[i + 2 * n],
        f[i + 2 * n + 1],
      ]);
    }
    k[0] += A / (r.width * r.height);
    k[1] += (b - a) / 3;
  };
  const pipes = [
    ...new Set([
      ...(r.pipelines.pipelines.entries.values?.() ??
        Object.values(r.pipelines.pipelines.entries)),
    ]),
  ] as any[];
  for (const P of pipes) {
    const flush = P.flush;
    P.flush = function (x: any) {
      if (on && this.vertexCount > 0)
        take(this, this.__from ?? 0, this.vertexCount);
      this.__from = 0;
      return flush.call(this, x);
    };
  }
  const draw = gl.drawArrays;
  let mode = "none";
  gl.drawArrays = function (m: number, f: number, c: number) {
    if (on) {
      rec.draws++;
    }
    if (mode !== "none") draw.call(this, m, f, c);
  };
  const count = (name: string, key: string) => {
    const f = gl[name];
    gl[name] = function (...a: any[]) {
      if (on) rec[key]++;
      return f.apply(this, a);
    };
  };
  const send = gl.bufferSubData;
  gl.bufferSubData = function (
    target: number,
    at: number,
    data: ArrayBufferView,
  ) {
    if (on) rec.sentKB += data.byteLength / 1024;
    return send.call(this, target, at, data);
  };
  count("bindTexture", "binds");
  count("texImage2D", "uploads");
  count("texSubImage2D", "uploads");
  count("bindFramebuffer", "targets");
  count("useProgram", "programs");
  const settle = () => {
    for (const P of pipes)
      if (P.vertexCount > (P.__from ?? 0)) {
        take(P, P.__from ?? 0, P.vertexCount);
        P.__from = P.vertexCount;
      }
  };
  const wrap = (o: any) => {
    if (o.__cost) return;
    o.__cost = true;
    const f = o.renderWebGL;
    o.renderWebGL = function (...a: any[]) {
      if (!on) return f.apply(this, a);
      settle();
      const was = cur;
      cur = `${o.type}|${(+o.depth).toFixed(2)}|${o.blendMode}|${o.texture?.key ?? ""}`;
      f.apply(this, a);
      settle();
      cur = was;
    };
  };
  const paint = () => {
    // The loop has counted on since this frame was drawn, and a raid boss's
    // figure only shows in the frame it was posed for.
    const next = game.loop.frame;
    game.loop.frame = next - 1;
    r.preRender();
    game.scene.render(r);
    r.postRender();
    game.loop.frame = next;
  };
  const px = new Uint8Array(4),
    sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  // Our own step, timed on the real clock.
  w.__steps = [];
  const cb = game.loop.callback;
  game.loop.callback = (t: number, d: number) => {
    const a = w.__now();
    cb(t, d);
    w.__steps.push(w.__now() - a);
  };
  w.__cost = (reps: number) => {
    let shown = 0,
      all = 0;
    const walk = (l: any[], v: boolean) => {
      for (const o of l) {
        all++;
        const s = v && o.visible && o.alpha > 0;
        if (s) shown++;
        if (o.list) walk(o.list, s);
      }
    };
    for (const s of game.scene.scenes)
      if (s.sys.isActive()) {
        walk(s.children.list, true);
        for (const o of s.children.list) wrap(o);
      }
    const top = game.scene.getScene("arena").children.length;
    rec = {
      by: {},
      draws: 0,
      binds: 0,
      uploads: 0,
      targets: 0,
      programs: 0,
      sentKB: 0,
    };
    on = true;
    cur = "none";
    for (const P of pipes) P.__from = 0;
    paint();
    on = false;
    const t: number[] = [],
      js: number[] = [];
    for (let i = 0; i < reps; i++)
      for (const m of ["all", "none"]) {
        mode = m;
        sync();
        const a = w.__now();
        paint();
        sync();
        (m === "all" ? t : js).push(w.__now() - a);
      }
    mode = "none";
    const q = w.__arenaPerf;
    return {
      w: r.width,
      h: r.height,
      zoom: game.scene.getScene("arena").cameras.main.zoom,
      top,
      all,
      shown,
      ms: Math.min(...t),
      js: Math.min(...js),
      quality: q?.quality(),
      fx: q?.fx(),
      ...rec,
    };
  };
  w.__picture = () => {
    mode = "all";
    paint();
    const u = game.canvas.toDataURL("image/jpeg", 0.85);
    mode = "none";
    return u;
  };
}
