/**
 * Counts what each frame of the Plaza asks of its canvas, by who asks:
 * pictures and the size they are drawn at, paths, words, gradients.
 * `installCensus` before the page loads; `census` reads some frames.
 */
import type { Page } from "@playwright/test";

/** A picture drawn under this share of its size is shrunk from mipmaps. */
const MIPMAPPED = 0.7072;

export const installCensus = (page: Page) =>
  page.addInitScript((mipmapped) => {
    const w = window as any,
      p = CanvasRenderingContext2D.prototype as any;
    w.__census = null;
    /** Leave out every call made under a function of this name. */
    w.__without = "";
    const HELPERS =
      /^(draw|step|drawWorld|blit|drawFromKept|g\.drawImage|glow|paint|ground)$/;
    const callers = () =>
      (new Error().stack ?? "")
        .split("\n")
        .slice(3)
        .map(
          (l) => l.match(/at (?:Object\.|new |_?[A-Z]\w*\.)?([\w$.]+) \(/)?.[1],
        )
        .filter((n): n is string => !!n);
    const count = (key: string, by: Record<string, number>) => {
      const row = (w.__census[key] ??= {});
      for (const [k, v] of Object.entries(by)) row[k] = (row[k] ?? 0) + v;
    };
    const hook = (
      name: string,
      read: (c: any, a: any[]) => Record<string, number>,
    ) => {
      const real = p[name];
      p[name] = function (...a: any[]) {
        if (this.canvas.id !== "pz-cv" || (!w.__census && !w.__without))
          return real.apply(this, a);
        const names = callers();
        if (w.__without && names.includes(w.__without)) return;
        if (w.__census)
          count(names.find((n) => !HELPERS.test(n)) ?? "drawWorld", {
            calls: 1,
            ...read(this, a),
          });
        return real.apply(this, a);
      };
    };
    const size = (s: any) => [
      s.naturalWidth || s.width || 1,
      s.naturalHeight || s.height || 1,
    ];
    hook("drawImage", (c, a) => {
      const [sw, sh] = a.length === 9 ? [a[3], a[4]] : size(a[0]),
        [dw, dh] =
          a.length === 9
            ? [a[7], a[8]]
            : a.length === 5
              ? [a[3], a[4]]
              : [sw, sh],
        m = c.getTransform(),
        sx = (Math.hypot(m.a, m.b) * Math.abs(dw)) / sw,
        sy = (Math.hypot(m.c, m.d) * Math.abs(dh)) / sh,
        [fw, fh] = size(a[0]),
        // An <img>'s smaller copies are kept by the browser; a canvas's or a
        // bitmap's are made for the draw.
        remade =
          Math.min(sx, sy) < mipmapped &&
          c.imageSmoothingQuality === "high" &&
          !(a[0] instanceof HTMLImageElement);
      return {
        images: 1,
        px: Math.min(c.canvas.width * c.canvas.height, sx * sw * sy * sh),
        ...(remade ? { mips: 1, mipPx: (fw * fh) / 3 } : {}),
      };
    });
    for (const name of ["fill", "stroke"])
      hook(name, (c) => ({
        paths: 1,
        ...(typeof (name === "fill" ? c.fillStyle : c.strokeStyle) === "object"
          ? { gradients: 1 }
          : {}),
      }));
    hook("fillRect", (c, a) => {
      const m = c.getTransform();
      return {
        rects: 1,
        px: Math.min(
          c.canvas.width * c.canvas.height,
          Math.abs(a[2] * a[3] * (m.a * m.d - m.b * m.c)),
        ),
      };
    });
    for (const name of ["fillText", "strokeText"])
      hook(name, () => ({ words: 1 }));
  }, MIPMAPPED);

export type Census = Record<string, Record<string, number>>;

/** What `frames` frames ask for, each figure a frame. */
export const census = (page: Page, frames = 4): Promise<Census> =>
  page.evaluate(async (frames) => {
    const w = window as any,
      drawn = () => w.__plaza.health().frames.drawn[0] as number,
      frame = () => new Promise((r) => requestAnimationFrame(r)),
      from = drawn();
    w.__census = {};
    while (drawn() - from < frames) await frame();
    const n = drawn() - from,
      all = w.__census;
    w.__census = null;
    for (const row of Object.values<any>(all))
      for (const k of Object.keys(row)) row[k] = +(row[k] / n).toFixed(1);
    return all;
  }, frames);
