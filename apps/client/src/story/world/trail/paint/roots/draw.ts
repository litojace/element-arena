/**
 * How each of the finale's kinds (shapes.ts) is drawn: the comic's and the
 * battle's own painters, in the light of the room it stands in (place.ts).
 */
import {
  bloom,
  css,
  ink,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  DUG_EARTH_SIZE,
  dugEarth,
} from "../../../../comic/scenery/paint/dug-earth";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import { handLamp } from "../../../../comic/scenery/paint/hand-lamps";
import {
  freshHeap,
  mossBed,
} from "../../../../comic/scenery/paint/roots-burrow";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { fern } from "../../../../comic/scenery/paint/roots-props";
import { footShade } from "../../../../comic/scenery/paint/roots-shadows";
import { drawComic } from "../comic-prop";
import type { Stand } from "../stand";
import { brokenBlock } from "./broken-block";
import { inUnits, standingAt } from "./place";
import { ROOTS_SHAPES, type RootsKind } from "./shapes";
import { standingStone } from "./standing-stone";

/** The hunt's lamp is drawn here, where its crook leans east, and moved. */
const LAMP_AT = 1;
/** A lamp on its crook, stood in the ground: its light on what is round it by
 *  night, its own pool where nothing else is lit. */
function huntLamp(c: Ctx, s: Stand) {
  const glass = 19 * s.k,
    y = s.y - 70 * s.k;
  // Its crook stands `glass` * 0.67 off its glass.
  const off = glass * 0.67;
  const shine = (to: Ctx) => {
    to.save();
    to.translate(s.x - LAMP_AT - off, 0);
    handLamp(to, LAMP_AT, y, glass, s.y);
    to.restore();
  };
  wedged(c, s);
  if (!s.burner) return shine(c);
  s.burner.light({
    x: s.x - off,
    y,
    reach: 120 * s.k,
    pool: { x: s.x - off, y: s.y + 4 * s.k, rx: 150 * s.k, ry: 46 * s.k },
    power: 0.62,
    halo: 62 * s.k,
    shine,
  });
}

/** The foot of its pole: pushed into the ground, stones wedged round it. */
function wedged(c: Ctx, { x, y, k }: Stand) {
  bloom(c, x, y + 2 * k, 17 * k, 5 * k, ROOTS.earthDeep, 0.85);
  for (const [dx, dy, r] of [
    [-6, 0, 4.6],
    [5.5, -0.5, 4],
    [0.5, 3, 5],
  ] as const) {
    c.beginPath();
    c.ellipse(x + dx * k, y + dy * k, r * k, r * 0.66 * k, 0, 0, Math.PI * 2);
    const lit = c.createLinearGradient(
      0,
      y + (dy - r) * k,
      0,
      y + (dy + r) * k,
    );
    lit.addColorStop(0, css(ROOTS.sand));
    lit.addColorStop(1, css(ROOTS.sandDeep));
    c.fillStyle = lit;
    c.fill();
    ink(c, 1.6, 0.6);
  }
}

/** Earth out of Pangrove's hole, by the road. */
const dugHeap = (c: Ctx, s: Stand) =>
  drawComic(
    c,
    { box: { x: 40, y: 0, ...HEAP }, paint: dugEarth },
    { ...s, haze: 0 },
    ROOTS_SHAPES.dugHeap.w * s.k,
    GARDEN.mist,
  );
const HEAP = { w: DUG_EARTH_SIZE.w - 80, h: DUG_EARTH_SIZE.h - 30 };

/** Something of the comic's, at its own size, in its room's light. */
const inPlace =
  (paint: (c: Ctx, x: number, y: number, k: number, seed: number) => void) =>
  (c: Ctx, s: Stand) =>
    standingAt(c, s.x, s.y, (own, x, y) =>
      paint(own, x, y, inUnits(s.k), s.seed),
    );

/**
 * A comic painter whose tufts or clods keep one size, whatever it paints:
 * painted `fine` of its size round (x, y), so they are small here too.
 * `up`: a length as long as that needs.
 */
function drawnDown(
  c: Ctx,
  x: number,
  y: number,
  fine: number,
  paint: (up: (long: number) => number) => void,
) {
  c.save();
  c.translate(x * (1 - fine), y * (1 - fine));
  c.scale(fine, fine);
  paint((long) => long / fine);
  c.restore();
}

export const ROOTS_DRAW: Readonly<
  Record<RootsKind, (c: Ctx, s: Stand) => void>
> = {
  huntLamp,
  dugHeap,
  standingStone,
  freshHeap: inPlace((c, x, y, k) => {
    footShade(c, x, y, 66 * k, 0.7);
    drawnDown(c, x, y, 0.36, (up) =>
      freshHeap(c, x, y, up(ROOTS_SHAPES.freshHeap.w * 0.86 * k), up(36 * k)),
    );
  }),
  mossSeat: inPlace((c, x, y, k) =>
    drawnDown(c, x, y - 10 * k, 0.42, (up) =>
      mossBed(
        c,
        x,
        y - 10 * k,
        up(ROOTS_SHAPES.mossSeat.w * k),
        up(20 * k),
        [],
      ),
    ),
  ),
  rootFern: inPlace((c, x, y, k, seed) => {
    footShade(c, x, y, 16 * k);
    fern(c, x, y, ROOTS_SHAPES.rootFern.h * k, seed);
  }),
  fallenStone: inPlace((c, x, y, k, seed) => {
    footShade(c, x + 3 * k, y + 2 * k, 30 * k, 0.65);
    brokenBlock(c, x, y, 40 * k, seed);
  }),
};
