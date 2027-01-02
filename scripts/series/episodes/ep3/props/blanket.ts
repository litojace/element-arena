/**
 * One dry blanket over whoever sleeps in a row: it rises over each belly and
 * each pair of knees, sinks between them, and its hem lies on the floor. The
 * cloth is a field of hills; its patches run over them and the light finds
 * them. In cm, x to the picture's right from the middle, y down from the floor
 * under those it covers.
 */
import { newCanvas, put, type Picture } from "../../../engine/paint";
import type { Place } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { upright, type Thing } from "../roof/placed-art";

const DENSE = 7;
export const INK = "#4a2c10";
export type Rgb = readonly [number, number, number];
export const PATCHES: readonly Rgb[] = [
  ...([
    [217, 88, 79],
    [240, 176, 74],
    [76, 143, 148],
    [232, 211, 168],
  ] as const),
  ...([
    [138, 90, 154],
    [224, 127, 79],
    [91, 154, 107],
  ] as const),
];
export const THREAD: Rgb = [255, 246, 224];
export const BORDER: Rgb = [246, 230, 194];
const PATCH = 20,
  /** The border along its upper edge. */
  BORDER_WIDE = 5;
/** Its hem lies so far toward us, and its edge between two bodies so high. */
const HEM = 15,
  DIP = 7;
/** Its hem is so far under its place, in the picture: there its mirror begins,
 *  and that of all who sit under it (`foot` in roof/placed-art.ts). */
export const HEM_LOW = -HEM / CM;
/** Its ends sink over so many cm, and lie on the floor so thick. */
const SINKS = 24,
  THICK = 2.5;
/** Where the light comes from: above, a little from the left, before it. */
const LIGHT = [-0.34, -0.66, 0.67] as const;

/** What it lies on: a round hill, `y` down from the floor. */
export interface Hill {
  x: number;
  y: number;
  wide: number;
  high: number;
  tall: number;
}
export interface Covered {
  /** How high its upper edge is over each body, and how wide that hill. */
  bodies: readonly { x: number; up: number; wide: number }[];
  /** Knees, feet, and whatever else is under it. */
  hills: readonly Hill[];
  /** Its hem is folded up here, off a foot. */
  lifted?: { x: number; wide: number; by: number };
  /** It has been pulled so far to the left: its patches go with it. */
  slid?: number;
  /** Left and right end. */
  from: number;
  to: number;
  /** What looks out from under it, about its own (0, 0). */
  peeps?: readonly { art: Picture; x: number; y: number; turn: number }[];
}
const bell = (d: number) => Math.exp(-d * d);

function edgesOf({ bodies, lifted, from, to }: Covered) {
  /** Toward its ends it sinks to the floor: 0 there, 1 from `SINKS` on. */
  const end = (x: number) => {
    const inside = Math.min(1, Math.max(0, Math.min(x - from, to - x) / SINKS));
    return inside * inside * (3 - 2 * inside);
  };
  const top = (x: number) =>
    -bodies.reduce(
      (up, b) => Math.max(up, DIP + (b.up - DIP) * bell((x - b.x) / b.wide)),
      DIP,
    );
  const hem = (x: number) =>
    HEM +
    1.3 * Math.sin(x * 0.115 + 0.6) +
    0.8 * Math.sin(x * 0.27) -
    (lifted ? lifted.by * bell((x - lifted.x) / lifted.wide) : 0);
  return {
    top: (x: number) => hem(x) - THICK - (hem(x) - THICK - top(x)) * end(x),
    hem,
  };
}
function outline(
  { from, to }: Covered,
  { top, hem }: ReturnType<typeof edgesOf>,
) {
  const upper = new Path2D(),
    all = new Path2D();
  for (let x = from; x <= to; x += 0.5)
    for (const path of [upper, all]) path.lineTo(x, top(x));
  for (let x = to; x >= from; x -= 0.5) all.lineTo(x, hem(x));
  all.closePath();
  return { upper, all };
}

/** How far the cloth stands out toward us at a spot. */
function heightOf(
  { bodies, hills }: Covered,
  { top, hem }: ReturnType<typeof edgesOf>,
) {
  return (x: number, y: number) => {
    const down = (y - top(x)) / (hem(x) - top(x) || 1);
    let up = 0;
    for (const b of bodies)
      up += 9 * bell((x - b.x) / (b.wide * 0.9)) * (1 - 0.5 * down);
    for (const h of hills)
      up += h.tall * bell(Math.hypot((x - h.x) / h.wide, (y - h.y) / h.high));
    // Folds run down to the hem, and open there.
    const folds =
      Math.sin(x * 0.42 + 1.4 * Math.sin(x * 0.06)) +
      0.6 * Math.sin(x * 0.23 + y * 0.09);
    up += 0.75 * folds * down * down;
    // At the hem it turns over onto the floor.
    return up * (1 - 0.55 * Math.max(0, down - 0.8) * 5 * 0.5);
  };
}
/** The color of the cloth so far along it and so far down from its edge. */
function clothAt(u: number, v: number): Rgb {
  if (v < BORDER_WIDE) return BORDER;
  const row = Math.floor(v / PATCH),
    col = Math.floor(u / PATCH + (row % 2) * 0.5),
    iu = u - (col - (row % 2) * 0.5) * PATCH,
    iv = v - row * PATCH;
  const toSide = Math.min(iu, PATCH - iu),
    toEnd = Math.min(iv, PATCH - iv),
    seam = Math.abs(Math.min(toSide, toEnd) - 1.9) < 0.38,
    runs = toSide < toEnd ? iv : iu;
  if (seam && runs % 4 < 2.5) return THREAD;
  return PATCHES[(((col * 3 + row * 5) % 7) + 7) % 7];
}
function paintCloth(covered: Covered, box: Omit<Picture, "canvas">) {
  const { canvas, c } = newCanvas(box.w * DENSE, box.h * DENSE),
    edges = edgesOf(covered),
    height = heightOf(covered, edges),
    pixels = c.createImageData(canvas.width, canvas.height),
    { slid = 0 } = covered,
    step = 0.4;
  for (let py = 0; py < canvas.height; py++)
    for (let px = 0; px < canvas.width; px++) {
      const x = box.x + px / DENSE,
        y = box.y + py / DENSE,
        top = edges.top(x);
      if (x < covered.from || x > covered.to || y < top - 1) continue;
      if (y > edges.hem(x) + 1) continue;
      const z = height(x, y),
        dx = (height(x + step, y) - z) / step,
        dy = (height(x, y + step) - z) / step,
        long = Math.hypot(dx, dy, 1),
        lit = (-dx * LIGHT[0] - dy * LIGHT[1] + LIGHT[2]) / long,
        shine = 0.5 + 0.66 * Math.max(0, lit),
        low = 1 - 0.2 * Math.max(0, (y - top) / (edges.hem(x) - top));
      // Over a hill the cloth has further to go: its patches grow there.
      const color = clothAt(x + slid + 200 - dx * 2.4, y - top - dy * 3.2),
        at = 4 * (py * canvas.width + px);
      for (let i = 0; i < 3; i++)
        pixels.data[at + i] = color[i] * shine * low * [1, 0.98, 0.99][i];
      pixels.data[at + 3] = 255;
    }
  c.putImageData(pixels, 0, 0);
  return canvas;
}

function paintBlanket(covered: Covered): Picture {
  const { from, to, bodies, peeps = [] } = covered,
    room = 16,
    high = Math.max(...bodies.map(({ up }) => up)),
    box = {
      ...{ x: from - room, y: -high - room },
      ...{ w: to - from + 2 * room, h: high + HEM + 2 * room },
    },
    { canvas, c } = newCanvas(box.w * DENSE, box.h * DENSE),
    { upper, all } = outline(covered, edgesOf(covered));
  c.scale(DENSE, DENSE);
  c.translate(-box.x, -box.y);
  c.lineCap = c.lineJoin = "round";
  // Its own shadow, close along the hem.
  c.save();
  c.shadowColor = "rgba(14, 6, 26, .85)";
  c.shadowBlur = 5 * DENSE;
  c.shadowOffsetY = 2.6 * DENSE;
  c.fillStyle = INK;
  c.fill(all);
  c.restore();
  for (const { art, x, y, turn } of peeps) {
    c.save();
    c.translate(x, y);
    c.rotate((turn * Math.PI) / 180);
    put(c, art);
    c.restore();
  }
  c.save();
  c.clip(all);
  c.drawImage(paintCloth(covered, box), box.x, box.y, box.w, box.h);
  c.translate(0, BORDER_WIDE);
  c.strokeStyle = "rgba(120, 72, 30, .55)";
  c.lineWidth = 0.8;
  c.stroke(upper);
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = 1.6;
  c.stroke(all);
  return { canvas, ...box };
}
/** Painted once, when it is first seen: a clip's moments are also asked for
 *  only to look at their faces (clips/named-faces.ts). */
export function blanket(at: Place, covered: Covered, layer = 0): Thing {
  let painted: Picture | undefined;
  return (lens) => [
    upright(lens, (painted ??= paintBlanket(covered)), {
      ...{ at, layer, foot: HEM_LOW },
    }),
  ];
}
