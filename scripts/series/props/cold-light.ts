/**
 * What a near strike of lightning does in the room: its light falls in at the
 * round window, across the floor, and everybody's shadow is thrown away from
 * there. `power` is how much of that light there is, 0 to 1.
 */
import type { Point } from "../engine/arms";
import type { Light, Rgb } from "../engine/light";
import { newCanvas } from "../engine/paint";
import { WINDOW } from "../engine/set-treehouse";
import type { Placed } from "../engine/stage";
import { RIG_TALL, type Studio } from "../engine/studio";
import { TABLE } from "./furniture";

const SKY: Rgb = [0.74, 0.84, 1];
/** What all of the room has of it, and what is near the window has besides. */
export const COLD_ROOM: Rgb = [0.4, 0.52, 0.88];
export const windowStruck = (power: number): Light => ({
  ...{ x: WINDOW.x, y: WINDOW.y + 40, reach: 520 },
  ...{ color: SKY, power: 0.62 * power },
});

/** Beside that light the lamp's own looks so much weaker. */
export const PALES_LAMP = 0.6;

/** A thing's shadow on the floor, for each unit that thing is high: so much of
 *  it to the right and so much toward us, for one a hundred units further to
 *  the right than the window. The light comes down steeply through it. */
const FALLS = { aside: 0.29, near: 0.17, most: 0.95 } as const;
const asideAt = (x: number) =>
  Math.min(FALLS.most, ((x - WINDOW.x) / 100) * FALLS.aside);
const SHADE = { color: "#0a1030", much: 0.62, soft: 2.2 } as const;

/** Lays what `draws`, in one dark color, on the floor from `foot` on. */
function throwShadow(
  c: CanvasRenderingContext2D,
  foot: Point,
  tall: number,
  power: number,
  draws: (on: CanvasRenderingContext2D) => void,
) {
  const dense = 2,
    half = tall,
    high = tall * 1.5,
    { canvas, c: on } = newCanvas(half * 2 * dense, (high + 20) * dense);
  on.scale(dense, dense);
  on.translate(half - foot.x, high - foot.y);
  draws(on);
  on.setTransform(1, 0, 0, 1, 0, 0);
  on.globalCompositeOperation = "source-in";
  on.fillStyle = SHADE.color;
  on.fillRect(0, 0, canvas.width, canvas.height);
  c.save();
  c.globalAlpha = SHADE.much * power;
  // (Up from the foot is away from the window, along the floor.)
  c.transform(1, 0, -asideAt(foot.x), -FALLS.near, foot.x, foot.y);
  c.filter = `blur(${SHADE.soft * 2}px)`;
  c.drawImage(canvas, -half, -high, half * 2, high + 20);
  c.restore();
}
/** The shadows of those who stand on the floor. */
export function throwShadows(
  studio: Studio,
  placed: readonly Placed[],
  power: number,
) {
  if (power <= 0) return;
  for (const p of placed)
    if (p.shadow)
      throwShadow(studio.c, p, (p.tall * 100) / RIG_TALL, power, (on) =>
        studio.drawCell(p, 0, undefined, on),
      );
}
/** The table's: a round top on one foot. */
export function throwTablesShadow(c: CanvasRenderingContext2D, power: number) {
  if (power <= 0) return;
  const high = TABLE.foot - TABLE.top,
    aside = asideAt(TABLE.x) * high;
  c.save();
  c.globalAlpha = SHADE.much * power;
  c.fillStyle = SHADE.color;
  c.filter = `blur(${SHADE.soft * 2}px)`;
  c.beginPath();
  for (const k of [0, 0.5, 1])
    c.ellipse(
      ...([TABLE.x + aside * k, TABLE.foot + 10 * k] as const),
      ...([TABLE.rx, TABLE.ry * 1.25, 0, 0, 7] as const),
    );
  c.fill();
  c.restore();
}
/** The window's own picture on the floor before it: a round of light with the
 *  shadow of its cross. */
const ON_FLOOR = {
  x: 500,
  y: 646,
  rx: 92,
  ry: 27,
  bar: 5,
  leans: 0.5,
} as const;
export function drawWindowOnFloor(c: CanvasRenderingContext2D, power: number) {
  if (power <= 0) return;
  const { x, y, rx, ry, bar, leans } = ON_FLOOR;
  c.save();
  c.globalCompositeOperation = "screen";
  c.globalAlpha = 0.5 * power;
  c.filter = "blur(3px)";
  c.fillStyle = "#b9ccff";
  c.transform(1, 0, leans, 1, x, y);
  // (Four panes, and the cross between them left out.)
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    c.save();
    c.beginPath();
    c.rect(sx < 0 ? -rx : bar, sy < 0 ? -ry : bar * 0.35, rx - bar, ry);
    c.clip();
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, 7);
    c.fill();
    c.restore();
  }
  c.restore();
}
