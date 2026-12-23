/**
 * A comic prop on the trail: painted at the size its painter was written
 * for, on a canvas of its own, then drawn down to its place with smoothing.
 * Painted straight at a quarter of its size its fine lines break into dots;
 * drawn down they only fade, so a thin rim in the same warm ink goes behind
 * it, as heavy as the lines of the things painted at the trail's own size.
 */
import {
  css,
  INK_WARM,
  type Ctx,
  type RGB,
} from "../../../comic/scenery/paint/brush";
import type { Stand } from "./stand";

export interface ComicArt {
  /** What it covers in its painter's own units; its foot is the box's. */
  box: { x: number; y: number; w: number; h: number };
  paint(c: Ctx): void;
}

/** Room round the box for soft edges and the shade it casts. */
const PAD = 28;
/** The rim's reach, in painting units of the trail. */
const RIM = 0.75;

function canvasOf(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  const c = canvas.getContext("2d");
  if (!c) throw new Error(`trail: no 2D context for a ${w} × ${h} prop`);
  return { canvas, c };
}

/** What is painted on `from` as one flat colour. */
function silhouette(from: HTMLCanvasElement, fill: string) {
  const { canvas, c } = canvasOf(from.width, from.height);
  c.drawImage(from, 0, 0);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = fill;
  c.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

/** `art` standing at `s`, its box `width` wide, `air` between it and us. */
export function drawComic(
  c: Ctx,
  art: ComicArt,
  s: Stand,
  width: number,
  air: RGB,
) {
  const { box } = art;
  const full = canvasOf(box.w + PAD * 2, box.h + PAD * 2);
  full.c.translate(PAD - box.x, PAD - box.y);
  art.paint(full.c);
  const k = width / box.w;
  const x = s.x - (box.w / 2 + PAD) * k,
    y = s.y - (box.h + PAD) * k;
  const w = full.canvas.width * k,
    h = full.canvas.height * k;
  const rim = silhouette(full.canvas, css(INK_WARM));
  const haze = silhouette(full.canvas, css(air));
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.globalAlpha = 0.4 * (1 - s.haze);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    c.drawImage(rim, x + Math.cos(a) * RIM, y + Math.sin(a) * RIM, w, h);
  }
  c.globalAlpha = 1;
  c.drawImage(full.canvas, x, y, w, h);
  c.globalAlpha = s.haze;
  c.drawImage(haze, x, y, w, h);
  c.restore();
  for (const canvas of [full.canvas, rim, haze])
    canvas.width = canvas.height = 0;
}
