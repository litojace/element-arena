/** The haze over the ice: it takes the floor and what stands on it, the more
 *  the further away, and lies about in long low banks. */
import {
  clamp01,
  css,
  fbm,
  hex,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import type { Lens } from "../../ep2/kitchen/lens";
import { facingUs, painted } from "../../ep2/kitchen/surfaces";
import type { Piece } from "../../ep3/roof/pieces";
import type { Hour } from "./hours";

/** How much of a thing at depth `y` is gone, 0 to 1. */
export const hazeAt = ({ from, deep }: Hour["fog"], y: number) =>
  y >= from ? 0 : 1 - Math.exp((y - from) / deep);

/** Over the floor: from the horizon down, by how far away each line is. */
export function drawFloorHaze(
  c: CanvasRenderingContext2D,
  { eye, focal, middle }: Lens,
  fog: Hour["fog"],
) {
  const color = hex(fog.color),
    top = Math.round(Math.max(0, middle.y)),
    STEP = 4;
  for (let y = top; y < FRAME.height; y += STEP) {
    const far = (focal * eye.up) / Math.max(1e-3, y + STEP / 2 - middle.y),
      k = hazeAt(fog, eye.y - far);
    if (k <= 0.002) break;
    c.fillStyle = css(color, k);
    c.fillRect(0, y, FRAME.width, STEP);
  }
}
/** Mist where the ice meets the far shore, so that neither ends in a line. */
export function drawShoreMist(
  c: CanvasRenderingContext2D,
  { middle }: Lens,
  { color }: Hour["fog"],
  tall = 150,
) {
  const y = middle.y;
  if (y < -tall) return;
  const g = c.createLinearGradient(0, y - tall, 0, y + tall);
  for (const [at, k] of [
    [0, 0],
    [0.3, 0.28],
    [0.5, 0.86],
    [0.62, 0.6],
    [1, 0],
  ] as const)
    g.addColorStop(at, css(hex(color), k));
  c.fillStyle = g;
  c.fillRect(0, y - tall, FRAME.width, tall * 2);
}
const shapes = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();
/** A painting's own shape, all in the haze's color. */
function shapeOf(art: HTMLCanvasElement, color: string, k: number) {
  const key = `${color} ${k.toFixed(2)}`,
    known = shapes.get(art) ?? new Map<string, HTMLCanvasElement>();
  shapes.set(art, known);
  let shape = known.get(key);
  if (!shape) {
    const { canvas, c } = newCanvas(art.width, art.height);
    c.drawImage(art, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = css(hex(color), k);
    c.fillRect(0, 0, canvas.width, canvas.height);
    known.set(key, (shape = canvas));
  }
  return shape;
}
/** A piece with the haze before it: as much as at its depth, or `k`. */
export function hazed(
  it: Piece,
  fog: Hour["fog"],
  k = hazeAt(fog, it.near),
): Piece[] {
  if (k < 0.01 || it.moves) return [it];
  return [
    { ...it, own: (it.own ?? 0) || undefined },
    { ...it, art: shapeOf(it.art, fog.color, k), own: 1, spared: undefined },
  ];
}
const BANK = { wide: 1400, tall: 170, dense: 0.7 } as const;
/** One long bank, thick low down, its ends and its top torn. */
const paintBank = (color: string, seed: number, thick: number) =>
  painted(BANK.wide, BANK.tall, BANK.dense, (c) => {
    const { canvas } = c,
      image = c.createImageData(canvas.width, canvas.height),
      rgb = hex(color);
    for (let py = 0; py < canvas.height; py++)
      for (let px = 0; px < canvas.width; px++) {
        const x = px / canvas.width,
          up = 1 - py / canvas.height,
          puff = fbm(px / 95, py / 24, seed, 5),
          high = 0.3 + 0.5 * fbm(px / 130, 4, seed + 2, 3);
        const k =
          clamp01((high - up) * 3.2 + (puff - 0.5) * 1.6) *
          clamp01(up * 7) *
          Math.sin(Math.PI * x) ** 0.6;
        const at = (py * canvas.width + px) * 4;
        for (let i = 0; i < 3; i++) image.data[at + i] = rgb[i];
        image.data[at + 3] = 255 * k * 0.8 * thick;
      }
    c.putImageData(image, 0, 0);
  });
/** Where the banks lie: depth, side of the lens's middle, and how thick. */
const BANKS = [
  { y: -30, aside: 6, size: 3, thick: 1 },
  { y: -19, aside: -8, size: 2, thick: 1 },
  { y: -11, aside: 5, size: 1.2, thick: 0.9 },
  { y: -6.5, aside: -4, size: 0.8, thick: 0.7 },
] as const;
export const paintBanks = ({ fog }: Hour) =>
  BANKS.map(({ thick }, i) =>
    paintBank(fog.color, 5 + i * 9, thick * fog.banks),
  );
export const fogBanks = (
  { eye }: Lens,
  art: readonly HTMLCanvasElement[],
): Piece[] =>
  BANKS.map(({ y, aside, size }, i) => {
    const wide = (BANK.wide / 100) * size,
      x = eye.x + aside - wide / 2;
    return {
      ...{ art: art[i], own: 1, near: y },
      corners: facingUs([x, x + wide], y, [0, (BANK.tall / 100) * size]),
    };
  });
