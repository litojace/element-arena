/**
 * The brushes the painted pictures share (the PvP courts' noise texture, soft
 * blobs and cast shadows): the Beach Hut's sea here, the story's places
 * (story/comic/scenery/paint/) and the Plaza's things (plaza/paint/). And
 * `bakePaint`, which bakes what a den still paints itself into pictures
 * (docs/lobby-dens.md, "Painted layers"); everything else in a den is modeled
 * (scripts/den-blender).
 *
 * Painted when the pictures are made, never in the game (owner's Lobby was
 * slow to start, 8 Dec: every start paid seconds of painting): `paint-build.ts`
 * runs this in a browser page for `scripts/den-paint/`, which saves each
 * den's pictures and markup into `lobby-dens/painted/`. The game loads those
 * (index.ts).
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
  /**
   * Times the den's density, for a small picture seen up close (a view
   * through a window): a few hundred pixels across, so it stays sharp
   * on any screen.
   */
  dense?: number;
  paint(c: Ctx): void | Promise<void>;
};
export type DenPaint = Record<string, DenLayer>;

/**
 * Device pixels per drawing unit the pictures are painted at: 1, what a
 * phone needs (844×390 at 3× asks for 1.6; every edge that has to be sharp
 * stays drawn in the SVG). One size for every device, since the pictures
 * are made once and shipped (docs/lobby-dens.md).
 */
export const paintScale = () => 1;

/** A data URL as a short blob URL (the drawing's markup stays small). */
function blobUrl(data: string) {
  const comma = data.indexOf(",");
  const type = data.slice(5, data.indexOf(";"));
  const bin = atob(data.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type }));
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
/**
 * Light and shade inside a painted prop's edges, and its grain (the
 * Plaza's props take it too: plaza/paint/props.ts).
 */
export function volume(c: Ctx, W: number, H: number, d: number) {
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
        const s = scale * (layer.dense ?? 1);
        const cv = document.createElement("canvas");
        cv.width = Math.ceil(layer.w * s);
        cv.height = Math.ceil(layer.h * s);
        const c = cv.getContext("2d");
        if (!c) continue;
        c.setTransform(s, 0, 0, s, -layer.x * s, -layer.y * s);
        await layer.paint(c);
        await tick();
        // Encoded here and now (a few ms a picture): toBlob's callback
        // waits behind the page's frames, a second or more on a busy page.
        urls[name] = blobUrl(cv.toDataURL());
        cv.width = cv.height = 0;
      }
      return urls;
    })();
    job.catch(() => baked.delete(id));
    baked.set(id, job);
  }
  return job;
}

/** A repeatable 0..1 for whole numbers (a plank's tone, a knot). */
export function hash01(a: number, b = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
