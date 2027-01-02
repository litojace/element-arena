/**
 * Voltkit's goggles on its head, slipped or not. Their band goes round the
 * head: however far the glasses slip, its two ends stay where it goes behind.
 * So only the glasses turn, and the band bends between them and the head's
 * edge, a sliver at a time.
 */
import { BROW } from "../engine/figure";
import { layDrawn } from "../engine/lay-parts";
import { ease } from "../engine/time";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";

/** From the brow's middle, in rig units: as far as the glasses go with the
 *  brass loops on them, and where the band's end begins, which is cut aslant
 *  along the head's edge. */
const GLASSES = 18.6,
  EDGE = 23.8;
/** How wide a sliver of the band is, and how far it goes on under the next. */
const SLIVER = 0.25,
  UNDER = 0.12;
/** They slip about one glass, so far from the brow's middle: the other one
 *  hangs, and this one hardly rises off the head. */
const HANGS_FROM = 9.8;
/** Beyond all of it, up, down and to the side. */
const FAR = 60;

/** How much of the glasses' turn the band has, so far from the middle. */
export const turnedAt = (x: number) => 1 - ease(Math.abs(x), GLASSES, EDGE);

type Matrix = [number, number, number, number, number, number];
/** What a slip by `askew` radians does to the sliver round `x`: a turn as
 *  far as the glasses go, nothing at the band's end. */
export function bentAt(x: number, askew: number): Matrix {
  const k = turnedAt(x),
    step = 1e-3,
    grows = (turnedAt(x + step) - turnedAt(x - step)) / (2 * step),
    cos = Math.cos(askew) - 1,
    sin = Math.sin(askew);
  const about = askew > 0 ? -HANGS_FROM : HANGS_FROM,
    arm = (x - about) * grows,
    [across, up] = [cos * arm, sin * arm];
  return [
    ...([1 + k * cos + across, k * sin + up] as const),
    ...([-k * sin, 1 + k * cos] as const),
    ...([-across * x - k * cos * about, -up * x - k * sin * about] as const),
  ];
}
/** The slivers, left to right: the glasses are one, and each of its ends. */
function slivers() {
  const band = Array.from(
    { length: Math.ceil((EDGE - GLASSES) / SLIVER) },
    (_, i) => GLASSES + i * SLIVER,
  ).map((from) => ({ from, to: Math.min(from + SLIVER, EDGE) }));
  const right = [...band, { from: EDGE, to: FAR }];
  return [
    ...right.map(({ from, to }) => ({ from: -to, to: -from })),
    { from: -GLASSES, to: GLASSES },
    ...right,
  ];
}

/** With the pen at its neck, turned as its head is. */
export function layGoggles(studio: Studio, p: Placed, askew: number) {
  const { c, figures } = studio,
    size = studio.sizeOf(p);
  figures.drawOnly(["flame"]);
  if (!askew) return layDrawn(studio, p, "head");
  for (const { from, to } of slivers()) {
    const [a, b, d, e, x, y] = bentAt((from + to) / 2, askew);
    c.save();
    c.translate(BROW.x * size, BROW.y * size);
    c.transform(a, b, d, e, x * size, y * size);
    c.beginPath();
    c.rect(
      (from - UNDER) * size,
      -FAR * size,
      (to - from + 2 * UNDER) * size,
      2 * FAR * size,
    );
    c.clip();
    c.translate(-BROW.x * size, -BROW.y * size);
    layDrawn(studio, p, "head");
    c.restore();
  }
}
