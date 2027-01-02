import type Phaser from "phaser";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { smoothstep } from "../animation/fade-curves";
import { easeIn, easeOut, hash, life, mix, pop, span } from "./fx-timing";
import { aboveFloor } from "./signature/pens";
import { limb, solidShape, type Pt } from "./signature/shapes";

/**
 * The raid bosses' entrances, drawn over the greeting (t seconds in) behind
 * the fighter, each in its boss's own look since the bosses were remade
 * (14 Nov; owner, 26 Nov: the old ones were "khá outdated"). Their ids stay
 * the old boss names (CLAUDE.md, raid-roster.ts). The other bosses' are
 * signature scenes (signature/index.ts).
 *
 * `x`, `y`: the effect's origin (as every Look effect gets it); the floor
 * is `WORLD_ART.fighterFeet` lower, where the feet stand.
 *
 * In a match the fighter's name and health bar sit above its head, about
 * 100 to 140 units over the floor and 65 either side: a piece that settles
 * there is hidden on a phone, so what stays (a cloud, a lantern, a prism)
 * settles lower, or beside the fighter.
 */
type G = Phaser.GameObjects.Graphics;
export interface DrawnEntrance {
  /** Seconds it draws for. */
  length: number;
  /**
   * The room it takes in a thumbnail, in entrance units: `w` wide, `h`
   * tall, the origin `feet` of the way down (the usual frame: 104, 92,
   * 0.82).
   */
  reach: { w: number; h: number; feet: number };
  /** The moment a catalogue tile shows. */
  still: number;
  /** How high it raises the fighter's feet, in effect units (none: it doesn't). */
  lift?: (t: number) => number;
  /**
   * Draw it `t` seconds in. `front`: a layer over the fighter, for what
   * lies on the near half of the ground (a match passes it; elsewhere it is
   * `under`). `flat`: the ground plane's flatness where the caller knows it.
   * `plain`: Low graphics: the object itself, without its extras.
   * `hop`: how high the wearer is off the floor, in the effect's units, for
   * what is worn on them.
   */
  draw: (
    under: G,
    x: number,
    y: number,
    sc: number,
    t: number,
    front?: G,
    flat?: number,
    plain?: boolean,
    hop?: number,
  ) => void;
}

const floorOf = (y: number, sc: number) => y + WORLD_ART.fighterFeet * sc;

/** A paper lantern lit from inside, `glow` how bright (0..2). */
function lantern(
  g: G,
  cx: number,
  cy: number,
  s: number,
  glow: number,
  alpha: number,
  paper: number,
  frame: number,
  flicker: number,
) {
  // Its light, no edge to it.
  for (let r = 28; r >= 10; r -= 3)
    g.fillStyle(0xffc566, 0.075 * glow * alpha).fillCircle(cx, cy, r * s);
  g.fillStyle(paper, alpha).fillEllipse(cx, cy, 21 * s, 25 * s);
  g.fillStyle(0xffe6a6, (0.55 + 0.3 * flicker) * alpha).fillEllipse(
    cx,
    cy + 1 * s,
    12 * s,
    17 * s,
  );
  g.fillStyle(0xfffbe8, (0.75 + 0.25 * flicker) * alpha).fillEllipse(
    cx,
    cy + 3 * s,
    4 * s,
    7 * s,
  );
  g.lineStyle(1 * s, frame, 0.45 * alpha)
    .lineBetween(cx - 6 * s, cy - 10 * s, cx - 6 * s, cy + 10 * s)
    .lineBetween(cx + 6 * s, cy - 10 * s, cx + 6 * s, cy + 10 * s);
  g.fillStyle(frame, alpha)
    .fillRect(cx - 6 * s, cy - 14 * s, 12 * s, 3 * s)
    .fillRect(cx - 5 * s, cy + 11 * s, 10 * s, 3 * s);
}
/**
 * Inkpurr (Shadowstep): a drop of ink falls and splats into a pool at the
 * fighter's feet; a little ink cat peeks out of the pool beside it and
 * blinks, two posts of ink grow out of it with a lantern of the Lantern Yard
 * each, then the ink drains away.
 */
function inkpurr(g: G, x: number, y: number, sc: number, t: number) {
  const gy = floorOf(y, sc);
  const drop = span(t, 0, 0.22);
  if (drop < 1) {
    // It gathers under the fighter's health bar, then falls.
    const cy = gy - 82 * sc * (1 - easeIn(drop)),
      shown = span(t, 0, 0.08);
    g.fillStyle(0x231a3d, shown)
      .fillCircle(x, cy, 8 * sc)
      .fillTriangle(
        x - 7.5 * sc,
        cy - 3 * sc,
        x + 7.5 * sc,
        cy - 3 * sc,
        x,
        cy - 20 * sc,
      );
    g.lineStyle(1.4 * sc, 0x9c7bff, 0.9 * shown).strokeCircle(x, cy, 8 * sc);
    g.fillStyle(0xc9b6ff, 0.9 * shown).fillCircle(
      x - 2.6 * sc,
      cy - 2 * sc,
      2 * sc,
    );
  }
  // It opens from the drop, and dries up fading, never down to a dot.
  const pool =
      easeOut(span(t, 0.2, 0.42)) * (1 - 0.5 * easeIn(span(t, 1.58, 1.88))),
    wet = 1 - smoothstep(1.66, 1.88, t);
  if (pool > 0.02 && wet > 0) {
    g.fillStyle(0x231a3d, 0.92 * wet).fillEllipse(
      x,
      gy,
      108 * sc * pool,
      28 * sc * pool,
    );
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4,
        r = (5 + hash(i + 3) * 5) * sc * pool;
      g.fillEllipse(
        x + Math.cos(a) * 54 * sc * pool,
        gy + Math.sin(a) * 14 * sc * pool,
        r * 2,
        r * 0.8,
      );
    }
    g.fillStyle(0x5b4a99, 0.45 * wet).fillEllipse(
      x - 10 * sc * pool,
      gy - 2 * sc * pool,
      60 * sc * pool,
      10 * sc * pool,
    );
    // A violet rim of light, so the ink reads on a dark floor too.
    g.lineStyle(1.6 * sc, 0x9c7bff, 0.75 * wet).strokeEllipse(
      x,
      gy,
      110 * sc * pool,
      29 * sc * pool,
    );
  }
  const splash = span(t, 0.22, 0.62);
  if (splash > 0 && splash < 1)
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * (0.12 + (i / 7) * 0.76),
        d = (40 + hash(i) * 26) * sc * easeOut(splash);
      g.fillStyle(0x2b2245, 1 - splash).fillCircle(
        x + Math.cos(a) * d,
        Math.min(gy, gy + Math.sin(a) * d * 0.8 + 40 * sc * splash * splash),
        (2.6 - splash) * sc,
      );
    }
  const flicker = hash(Math.floor(t * 12));
  for (const [side, start, high] of [
    [-1, 0.4, 72],
    [1, 0.56, 80],
  ]) {
    const up =
      pop(span(t, start, start + 0.22)) * (1 - easeIn(span(t, 1.36, 1.64)));
    if (up <= 0.02) continue;
    // A post of ink grows out of the pool, its crook bent outward, and the
    // lantern hangs from it, swaying a little; one lights after the other.
    const foot = { x: x + side * 44 * sc, y: gy + 1 * sc },
      tall = high * up * sc,
      post = [
        foot,
        { x: foot.x + side * 1 * sc, y: foot.y - tall * 0.6 },
        { x: foot.x + side * 3 * sc, y: foot.y - tall * 0.95 },
        { x: foot.x + side * 11 * sc, y: foot.y - tall * 1.02 },
        { x: foot.x + side * 17 * sc, y: foot.y - tall * 0.9 },
      ],
      hook = post[4],
      line = limb(post, (k) => mix(3.4, 1.7, k) * sc, 14),
      on = life(t, start + 0.12, start + 0.32, 1.32, 1.6),
      sway = Math.sin(t * 3 + side) * 2 * sc;
    solidShape(g, line, 0x2b2245, 0x9c7bff, 1.3 * sc, Math.min(1, up * 1.5));
    if (on > 0.02)
      lantern(
        g,
        hook.x + sway,
        hook.y + 14 * sc,
        sc * 0.9,
        on,
        Math.min(1, on * 1.6),
        0xffd65b,
        0x3a2c66,
        flicker,
      );
  }
  const peek = pop(span(t, 0.45, 0.65)),
    sunk = easeIn(span(t, 1.08, 1.4));
  if (peek > 0.02 && sunk < 1)
    // It goes down whole, its tail folding in behind it, the ink closing over.
    inkCat(
      aboveFloor(g, gy + 2 * sc),
      { x: x + (50 - 8 * sunk) * sc, y: gy + (34 * sunk - 1) * sc },
      sc,
      1.45 * peek,
      t,
      1 - Math.min(1, sunk * 2.5),
    );
}

/**
 * The little ink cat beside the fighter, Inkpurr itself: it pops up out of
 * the ink, blinks its lantern eyes and flicks its crescent-moon tail.
 */
function inkCat(
  g: G,
  at: Pt,
  sc: number,
  size: number,
  t: number,
  /** How far its tail is up, 0 folded behind it to 1. */
  tail: number,
) {
  const s = sc * size,
    tip = {
      x: mix(3, 13 + Math.sin(t * 7) * 2, tail),
      y: mix(-10, -22, tail),
    },
    to = (x: number, y: number): Pt => ({ x: at.x + x * s, y: at.y + y * s }),
    blob = (x: number, y: number, w: number, h = w) =>
      g.fillEllipse(at.x + x * s, at.y + y * s, w * s, h * s),
    ears = [-1, 1].map((side) => [
      to(side * 10, -9),
      to(side * 3, -12),
      to(side * 8, -20),
    ]),
    head = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return to(11 * Math.cos(a), 8 * Math.sin(a) - 6);
    });
  // Tail, curling up behind it to a crescent moon.
  g.lineStyle(3 * s, 0x231a3d, 1).strokePoints([
    to(mix(4, 8, tail), -4),
    to(mix(5, 14, tail), mix(-7, -12, tail)),
    to(tip.x, tip.y + 3),
  ]);
  g.fillStyle(0xffd65b, 1);
  blob(tip.x, tip.y, 7.2);
  g.fillStyle(0x231a3d, 1);
  blob(tip.x + 1.6, tip.y - 1.2, 6);
  for (const part of [head, ...ears]) g.fillPoints(part, true);
  g.lineStyle(1.2 * sc, 0x9c7bff, 0.85);
  for (const part of [head, ...ears]) g.strokePoints(part, true);
  g.fillStyle(0xffd65b, 1);
  for (const side of [-1, 1])
    blob(side * 4, -8, 3.6, t > 0.86 && t < 0.94 ? 0.66 : 4.4);
}

/** The raid entrances that draw (ids are the old boss names: CLAUDE.md). */
export const RAID_DRAWN_ENTRANCES: Record<string, DrawnEntrance> = {
  shadowstep: {
    length: 1.9,
    reach: { w: 186, h: 195, feet: 0.785 },
    still: 0.85,
    draw: inkpurr,
  },
};
