/**
 * Painted dens (docs/lobby-dens.md, "Painted layers"): a den's still parts
 * painted with the PvP courts' brush (noise texture, the shared sun from the
 * upper left, soft light and cast shadows), baked once into pictures that
 * sit inside the den's SVG under its ink-drawn props and its moving pieces.
 *
 * A den that has a painter (`lobby-dens/paint/<id>.ts`) marks where each
 * picture goes with `paintSlot()` (kit.ts); index.ts bakes the pictures when
 * the den loads (behind the loading screen, with every den), and fills the
 * slots with their URLs. Without a canvas the slots stay empty and the den
 * shows its flat colours, as before.
 */
import { blob, shadowLayer, texture } from "../courts/kit";
import {
  clamp01,
  css,
  fbm,
  hex,
  mix,
  rng,
  valueNoise,
  type RGB,
} from "../world-art/kit";
import type { PaintRect } from "./kit";

export type Ctx = CanvasRenderingContext2D;
export {
  blob,
  clamp01,
  css,
  fbm,
  hex,
  mix,
  rng,
  shadowLayer,
  texture,
  valueNoise,
  type RGB,
};

/** One picture: the drawing's rect it covers, and how it is painted. */
export type DenLayer = PaintRect & {
  /** Soft light and shade only: baked at half the density. */
  soft?: boolean;
  /**
   * Times the den's density, for a small picture seen up close (a view
   * through a window): a few hundred pixels across, so it stays sharp
   * on any screen.
   */
  dense?: number;
  /** Covers its whole rect (a floor): baked without transparency. */
  opaque?: boolean;
  paint(c: Ctx): void | Promise<void>;
};
export type DenPaint = Record<string, DenLayer>;

/**
 * Device pixels per drawing unit the pictures are baked at: what the
 * screen's long side needs in landscape (the den covers the stage with
 * xMidYMax slice), from 0.5 to 1. Phones reach 1 (844×390 at 3× needs 1.6);
 * the cap keeps the three pictures near 4 million pixels on any device,
 * since every edge that has to be sharp (ink, props) stays drawn in the SVG.
 */
export function paintScale() {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const sw = screen.width || innerWidth,
    sh = screen.height || innerHeight;
  const long = Math.max(sw, sh),
    short = Math.min(sw, sh);
  const need = Math.max(long / 1600, short / 720) * dpr;
  return Math.min(1, Math.max(0.5, Math.ceil(need * 4) / 4));
}

/** A data URL as a short blob URL (the drawing's markup stays small). */
function blobUrl(data: string) {
  const comma = data.indexOf(",");
  const type = data.slice(5, data.indexOf(";"));
  const bin = atob(data.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type }));
}
/** One prop to repaint: its markup and the density to paint it at. */
export type BakeJob = { name: string; markup: string; dense: number };
export type Baked = { url: string; x: number; y: number; w: number; h: number };

/**
 * Repaint ink-drawn props (kit.ts bake()) in the painted look: the same
 * shapes, their ink lines thinned to a warm brown hairline, then lit like
 * the courts (light from the upper left): a soft shade inside the edges
 * that face away, a soft light inside those that face it, and a faint
 * grain. Each prop is measured in a hidden drawing first (one layout for
 * all of them, at load, never in a battle), so its picture covers it.
 */
export async function bakeMarkups(
  jobs: readonly BakeJob[],
  defs: string,
  scale = paintScale(),
): Promise<Record<string, Baked>> {
  const NS = "http://www.w3.org/2000/svg";
  const probe = document.createElementNS(NS, "svg");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:fixed;left:-9999px;top:0;width:10px;height:10px;visibility:hidden;pointer-events:none";
  probe.innerHTML = defs + jobs.map((j) => `<g>${j.markup}</g>`).join("");
  document.body.appendChild(probe);
  const boxes = Array.from(probe.children)
    .filter((e) => e.tagName.toLowerCase() === "g")
    .map((g) => (g as SVGGElement).getBBox());
  probe.remove();
  const out: Record<string, Baked> = {};
  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i],
      box = boxes[i];
    if (!box || box.width < 1 || box.height < 1) continue;
    const pad = 3;
    const r = {
      x: Math.floor(box.x - pad),
      y: Math.floor(box.y - pad),
      w: Math.ceil(box.width + pad * 2),
      h: Math.ceil(box.height + pad * 2),
    };
    const d = scale * job.dense;
    const W = Math.ceil(r.w * d),
      H = Math.ceil(r.h * d);
    const markup = job.markup
      .replace(/stroke="#0d0d0f"/g, 'stroke="#4a2e1c"')
      .replace(/fill="#0d0d0f"/g, 'fill="#2e1e14"')
      .replace(
        /stroke-width="([\d.]+)"/g,
        (_, v: string) => `stroke-width="${Math.round(Number(v) * 55) / 100}"`,
      );
    const src = URL.createObjectURL(
      new Blob(
        [
          `<svg xmlns="${NS}" viewBox="${r.x} ${r.y} ${r.w} ${r.h}" width="${W}" height="${H}" preserveAspectRatio="none">${defs}${markup}</svg>`,
        ],
        { type: "image/svg+xml" },
      ),
    );
    try {
      const img = new Image();
      img.src = src;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const c = cv.getContext("2d");
      if (!c) continue;
      c.drawImage(img, 0, 0, W, H);
      volume(c, W, H, d);
      out[job.name] = { url: blobUrl(cv.toDataURL("image/png")), ...r };
      cv.width = cv.height = 0;
    } catch {
      // This prop stays drawn in ink.
    } finally {
      URL.revokeObjectURL(src);
    }
    await tick();
  }
  return out;
}

let grain: HTMLCanvasElement | undefined;
/** A small tile of soft speckle, for the painted props' grain. */
function grainTile() {
  if (grain) return grain;
  grain = document.createElement("canvas");
  grain.width = grain.height = 96;
  const g = grain.getContext("2d")!;
  const img = g.createImageData(96, 96);
  for (let i = 0; i < 96 * 96; i++) {
    const v = valueNoise((i % 96) / 1.6, Math.floor(i / 96) / 1.6, 5);
    const k = i * 4;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = v > 0.5 ? 255 : 30;
    img.data[k + 3] = Math.abs(v - 0.5) * 2 * 255;
  }
  g.putImageData(img, 0, 0);
  return grain;
}
/** Light and shade inside a painted prop's edges, and its grain. */
function volume(c: Ctx, W: number, H: number, d: number) {
  const inv = document.createElement("canvas");
  inv.width = W;
  inv.height = H;
  const g = inv.getContext("2d")!;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "destination-out";
  g.drawImage(c.canvas, 0, 0);
  c.save();
  c.globalCompositeOperation = "source-atop";
  // Shade inside the edges facing away from the light (lower right)...
  c.shadowColor = "rgba(46,22,8,.5)";
  c.shadowBlur = 6 * d;
  c.shadowOffsetX = -2.5 * d;
  c.shadowOffsetY = -3.5 * d;
  c.drawImage(inv, 0, 0);
  // ...and light inside those facing it (upper left).
  c.shadowColor = "rgba(255,248,230,.5)";
  c.shadowBlur = 5 * d;
  c.shadowOffsetX = 2 * d;
  c.shadowOffsetY = 2.5 * d;
  c.drawImage(inv, 0, 0);
  c.shadowColor = "transparent";
  // A gentle fall of light across the whole prop.
  const fall = c.createLinearGradient(0, 0, W, H);
  fall.addColorStop(0, "rgba(255,246,226,.1)");
  fall.addColorStop(1, "rgba(40,20,8,.12)");
  c.fillStyle = fall;
  c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.035;
  c.fillStyle = c.createPattern(grainTile(), "repeat")!;
  c.fillRect(0, 0, W, H);
  c.restore();
  inv.width = inv.height = 0;
}

let lastBreath = 0;
/**
 * Let the page breathe once about 25 ms of baking has gone by (the loading
 * screen keeps moving), but not between every small piece: on a busy page
 * each breath waits for a frame.
 */
const tick = async () => {
  if (performance.now() - lastBreath < 25) return;
  await new Promise((r) => setTimeout(r));
  lastBreath = performance.now();
};
const baked = new Map<string, Promise<Record<string, string>>>();
/**
 * Bake a den's pictures at `scale` (once per den and scale) into blob URLs,
 * one layer at a time, letting the page breathe between them.
 */
export function bakePaint(
  key: string,
  paint: DenPaint,
  scale = paintScale(),
): Promise<Record<string, string>> {
  const id = `${key}@${scale}`;
  let job = baked.get(id);
  if (!job) {
    job = (async () => {
      const urls: Record<string, string> = {};
      for (const [name, layer] of Object.entries(paint)) {
        await tick();
        const s = layer.soft ? scale / 2 : scale * (layer.dense ?? 1);
        const cv = document.createElement("canvas");
        cv.width = Math.ceil(layer.w * s);
        cv.height = Math.ceil(layer.h * s);
        const c = cv.getContext("2d", { alpha: !layer.opaque });
        if (!c) continue;
        c.setTransform(s, 0, 0, s, -layer.x * s, -layer.y * s);
        await layer.paint(c);
        await tick();
        // Encoded here and now (a few ms a picture): toBlob's callback
        // waits behind the page's frames, a second or more on a busy page.
        // An opaque floor is JPEG: several times faster, far smaller.
        urls[name] = blobUrl(
          cv.toDataURL(layer.opaque ? "image/jpeg" : "image/png", 0.92),
        );
        cv.width = cv.height = 0;
      }
      return urls;
    })();
    job.catch(() => baked.delete(id));
    baked.set(id, job);
  }
  return job;
}

/**
 * The courts' texture(), painted in strips of about `per` texels with a
 * breath between them, so a big floor never holds the page for long (the
 * loading screen keeps animating while a den bakes).
 */
export async function textureStrips(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  cell: number,
  color: Parameters<typeof texture>[6],
  per = 30000,
) {
  const rows = Math.max(1, Math.floor(per / Math.ceil(w / cell))) * cell;
  for (let y = y0; y < y0 + h; y += rows) {
    texture(c, x0, y, w, Math.min(rows, y0 + h - y), cell, color);
    await tick();
  }
}

/** A repeatable 0..1 for whole numbers (a plank's tone, a knot). */
export function hash01(a: number, b = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A quad's points, for soft shapes (light through a pane, a shadow). */
export function quad(c: Ctx, pts: readonly (readonly [number, number])[]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}

/** Soft light: shapes filled solid, blurred, laid on in a warm colour. */
export const softLight = (
  c: Ctx,
  draw: (s: Ctx) => void,
  alpha: number,
  blur: number,
  tint = "255,236,190",
) => shadowLayer(c, draw, alpha, blur, tint);
/** Soft shade: the courts' cast shadows, blurred once, never stacking. */
export const softShade = (
  c: Ctx,
  draw: (s: Ctx) => void,
  alpha: number,
  blur: number,
  tint = "40,22,10",
) => shadowLayer(c, draw, alpha, blur, tint);

/** A linear shade over a rect, `from` to `to` (rgba strings). */
export function band(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: readonly (readonly [number, string])[],
) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, col]) => g.addColorStop(at, col));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/** A colour nudged lighter (k > 0) or darker (k < 0). */
export const shade = (col: RGB, k: number): RGB =>
  k >= 0
    ? mix(col, [255, 246, 226], clamp01(k))
    : mix(col, [30, 16, 8], clamp01(-k));
