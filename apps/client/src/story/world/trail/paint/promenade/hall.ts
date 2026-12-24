/**
 * The Sun Atrium at the trail's end: the comic's own front
 * (promenade-ends.ts), and wings built out for the trail, where they stand
 * alone against the lawn: stained glass, a crystal bird in a deep niche,
 * and the hall's own cornice carried along them.
 */
import {
  clamp01,
  css,
  mix,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  ATRIUM,
  atriumFront,
} from "../../../../comic/scenery/paint/promenade-ends";
import { marbleBlock } from "../../../../comic/scenery/paint/promenade-marble";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import { crystalStatue } from "../../../../comic/scenery/paint/promenade-props";
import { inkAt } from "../../../../comic/scenery/paint/promenade-view";

const clear = (col: (typeof PROM)["gold"]) => col;
const TAU = Math.PI * 2;

/** A wing: its middle from the hall's, its size. */
const WING = { x: ATRIUM.w / 2 + 96, w: 230, h: 244 } as const;
/** The hall's lowest step: how far it stands below the hall's own foot. */
const FOOT = 66;
/** What the hall covers in the comic painter's units, foot and all. */
export const HALL_BOX = {
  x: -610,
  y: -(ATRIUM.h * 0.82 + 210 + 32),
  w: 1220,
  h: ATRIUM.h * 0.82 + 210 + 32 + FOOT,
} as const;

/** A round-headed opening `w` wide and `h` high, its foot at (x, y). */
function opening(c: Ctx, x: number, y: number, w: number, h: number) {
  const r = w / 2;
  c.beginPath();
  c.moveTo(x - r, y);
  c.lineTo(x - r, y - h + r);
  c.arc(x, y - h + r, r, Math.PI, 0);
  c.lineTo(x + r, y);
  c.closePath();
}

/** A tall window of colored glass, light behind it, in a gilt frame. */
function lancet(c: Ctx, x: number, seed: number) {
  const y = -34,
    w = 40,
    h = 150;
  opening(c, x, y + 4, w + 12, h + 10);
  c.fillStyle = css(PROM.gold);
  c.fill();
  inkAt(c, 1, 2);
  c.save();
  opening(c, x, y, w, h);
  c.clip();
  const rows = 6;
  for (let row = 0; row < rows; row++)
    for (const col of [0, 1]) {
      const tint = PROM.prism[(row * 2 + col + seed) % PROM.prism.length];
      const g = c.createLinearGradient(0, y - h, 0, y);
      g.addColorStop(0, css(tone(tint, -0.06)));
      g.addColorStop(1, css(mix(tint, PROM.white, 0.4)));
      c.beginPath();
      c.rect(
        x - w / 2 + (col * w) / 2,
        y - ((row + 1) * h) / rows,
        w / 2,
        h / rows,
      );
      c.fillStyle = g;
      c.fill();
      inkAt(c, 1, 2.2, 0.65);
    }
  c.restore();
  opening(c, x, y, w, h);
  inkAt(c, 1, 2);
}

/** A deep niche: its hollow in shade, one jamb in the light from `side`,
 *  a shell in its head, and a crystal bird on its floor. */
function niche(c: Ctx, side: number, seed: number) {
  const y = -26,
    w = 78,
    h = 186,
    r = w / 2;
  opening(c, 0, y + 4, w + 14, h + 11);
  c.fillStyle = css(PROM.marbleLit);
  c.fill();
  inkAt(c, 1, 2);
  c.save();
  opening(c, 0, y, w, h);
  c.clip();
  const g = c.createLinearGradient(-side * r, 0, side * r, 0);
  // The light comes in past the jamb on its own side and lands across.
  g.addColorStop(0, css(tone(PROM.marbleMid, -0.04)));
  g.addColorStop(0.5, css(tone(PROM.marbleShade, -0.14)));
  g.addColorStop(1, css(PROM.marbleDeep));
  c.fillStyle = g;
  c.fillRect(-r, y - h, w, h);
  // The shell: ribs fanned from the spring of the head.
  const top = y - h + r;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + ((i + 0.5) / 7) * Math.PI;
    c.beginPath();
    c.ellipse(
      Math.cos(a) * r * 0.6,
      top + Math.sin(a) * r * 0.6,
      r * 0.42,
      r * 0.16,
      a,
      0,
      TAU,
    );
    c.fillStyle = css(
      tone(PROM.marbleMid, clamp01(0.5 - Math.cos(a) * side * 0.5) * 0.3 - 0.2),
    );
    c.fill();
    inkAt(c, 1, 1.4, 0.5);
  }
  c.fillStyle = css(PROM.marbleMid);
  c.fillRect(-r, y - 8, w, 8);
  c.restore();
  opening(c, 0, y, w, h);
  inkAt(c, 1, 2.2);
  c.save();
  c.translate(0, y - 3);
  c.scale(0.37, 0.37);
  crystalStatue(c, 0.6, clear, { side, seed, tint: seed % 6 });
  c.restore();
}

/** Where each wing's two windows stand from its middle. */
const LANCETS = [-78, 78] as const;

function wing(c: Ctx, way: number) {
  // The doors between the wings light each on its inner side.
  const side = -way;
  const block = (y: number, w: number, h: number, top: number, seed: number) =>
    marbleBlock(c, 1, clear, { x: 0, y, w, h, top, seed: seed + way });
  c.save();
  c.translate(way * WING.x, 0);
  // It stands on the paving, as low as the hall's own steps.
  block(FOOT - 4, WING.w + 12, FOOT - 6, 4, 91);
  block(0, WING.w, WING.h, 0, 81);
  block(0, WING.w + 8, 14, 3, 93);
  lancet(c, LANCETS[0], way > 0 ? 0 : 3);
  lancet(c, LANCETS[1], way > 0 ? 3 : 1);
  niche(c, side, 84 + way);
  // The hall's cornice: a beam with its row of blocks, gilt, a cap.
  block(-WING.h + 22, WING.w + 8, 22, 0, 101);
  c.fillStyle = css(tone(PROM.marbleShade, -0.1));
  for (let x = -WING.w / 2 + 4; x < WING.w / 2 - 6; x += 15)
    c.fillRect(x, -WING.h + 12, 8, 9);
  c.fillStyle = css(PROM.gold);
  c.fillRect(-WING.w / 2 - 8, -WING.h - 9, WING.w + 16, 9);
  block(-WING.h - 9, WING.w + 16, 13, 5, 103);
  // A gilt ball at its outer corner, as on the pediment's.
  c.beginPath();
  c.arc(way * (WING.w / 2 - 4), -WING.h - 38, 12, 0, TAU);
  c.fillStyle = css(PROM.goldLit);
  c.fill();
  inkAt(c, 1, 1.8);
  c.restore();
}

/** The wall between the hall and a wing, set back in their shade: without
 *  it the hedge behind shows through the joint. */
function link(c: Ctx, way: number) {
  const inner = ATRIUM.w / 2 - 60,
    outer = WING.x - WING.w / 2 + 20;
  c.fillStyle = css(tone(PROM.marbleDeep, -0.12));
  c.fillRect(
    Math.min(way * inner, way * outer),
    -WING.h,
    outer - inner,
    WING.h + FOOT - 6,
  );
}

/** The room's lamps, through a door and through colored glass. */
const INDOORS = { door: "#ffe2a0", glass: "rgba(255,200,104,0.28)" } as const;

/** The hall with its own lamps lit: its glass, and between its doors. */
export function hallAglow(c: Ctx) {
  const { h } = ATRIUM.door;
  c.fillStyle = INDOORS.glass;
  for (const way of [-1, 1])
    for (const x of LANCETS) {
      opening(c, way * WING.x + x, -34, 40, 150);
      c.fill();
    }
  // The round window over the doors (promenade-ends.ts, sunWindow).
  c.beginPath();
  c.arc(0, -h - 51, 124, Math.PI, 0);
  c.closePath();
  c.fill();
  c.fillStyle = INDOORS.door;
  c.fillRect(-20, -h, 40, h + 4);
}

/** The hall at the context's origin, its lowest step at FOOT. */
export function hallFront(c: Ctx) {
  link(c, -1);
  link(c, 1);
  atriumFront(c, 0, 0, 1, clear);
  wing(c, -1);
  wing(c, 1);
}
