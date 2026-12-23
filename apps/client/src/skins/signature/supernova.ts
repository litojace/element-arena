import { BATTLE_GROUND_FLAT } from "../../ground";
import { mixColour } from "../../animation/colour-cycle";
import { easeIn, easeOut, hash, life, mix, pop, span } from "../fx-timing";
import {
  disc,
  billow,
  cutStar,
  softPool,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Supernova (Galaxy, Mythical): "A supernova blooms behind you". A star
 * beside the winner's head swells, falls in on itself and opens into a
 * nebula: torn clouds folded over each other, dark lanes between them, all
 * lit from the small hot star left in the middle.
 *
 * Seconds: the star 0–0.3, opens 0.32–0.7, rolls slowly outward, thins
 * 2.2–3.
 */
const LENGTH = 3;
const BLOOM = 0.32;

const NIGHT = 0x160b34;
/** The star that is left: beside the name plate, where it can be seen. */
const HEART: Pt = { x: -72, y: -101 };
const STAR = { ink: 0x3a1a6e, lit: 0xffffff, shade: 0xffe3a6 };

/** A cloud of gas: where it ends up, its size, its colours, how it leans. */
interface Cloud {
  at: Pt;
  rx: number;
  ry: number;
  lean: number;
  dark: number;
  base: number;
  lit: number;
}
const BLUE = { dark: 0x141c5c, base: 0x3466cf, lit: 0x8fc8ff },
  VIOLET = { dark: 0x2a1060, base: 0x7636bf, lit: 0xd09cff },
  ROSE = { dark: 0x64164f, base: 0xd23c86, lit: 0xffa3c2 },
  FIRE = { dark: 0x8a2c2a, base: 0xf2853f, lit: 0xffeaa8 };
/** From the furthest back to the nearest: the hotter, the closer in. */
const CLOUDS: Cloud[] = [
  { at: { x: 108, y: -96 }, rx: 46, ry: 46, lean: 0.4, ...BLUE },
  { at: { x: -124, y: -74 }, rx: 38, ry: 44, lean: 0.2, ...BLUE },
  { at: { x: 34, y: -143 }, rx: 56, ry: 27, lean: 0.1, ...BLUE },
  { at: { x: -110, y: -134 }, rx: 44, ry: 30, lean: -0.4, ...VIOLET },
  { at: { x: 72, y: -122 }, rx: 58, ry: 34, lean: 0.35, ...VIOLET },
  { at: { x: -72, y: -48 }, rx: 58, ry: 27, lean: 0.15, ...VIOLET },
  { at: { x: 84, y: -62 }, rx: 56, ry: 30, lean: -0.2, ...ROSE },
  { at: { x: -34, y: -138 }, rx: 48, ry: 26, lean: -0.1, ...ROSE },
  { at: { x: 22, y: -96 }, rx: 60, ry: 30, lean: 0.25, ...ROSE },
  { at: { x: -98, y: -92 }, rx: 36, ry: 32, lean: 0.6, ...ROSE },
  { at: { x: -56, y: -104 }, rx: 50, ry: 33, lean: -0.15, ...FIRE },
];
/** Dust nearer than the gas, seen dark against it. */
const LANES = [
  { at: { x: 8, y: -104 }, rx: 48, ry: 9, lean: 0.75 },
  { at: { x: 92, y: -96 }, rx: 44, ry: 7, lean: -0.35 },
  { at: { x: -104, y: -92 }, rx: 34, ry: 6, lean: 0.9 },
  { at: { x: -30, y: -70 }, rx: 38, ry: 6, lean: -0.3 },
];

/** How far out the gas has come: thrown out fast, then ever slower. */
const outAt = (t: number) =>
  easeOut(span(t, BLOOM, 0.72)) * (1 + 0.035 * Math.max(0, t - 0.72));

/** A point at `at`, on its way out from the heart. */
const thrown = (at: Pt, out: number): Pt => ({
  x: mix(HEART.x, at.x, out),
  y: mix(HEART.y, at.y, out),
});

/** A leaning lumpy shape round `c`, pulled `toward` the heart by a share. */
function gas(
  s: Stage,
  c: Pt,
  rx: number,
  ry: number,
  lean: number,
  seed: number,
  roll: number,
  toward = 0,
  n = 40,
): Pt[] {
  const cos = Math.cos(lean),
    sin = Math.sin(lean),
    l = Math.hypot(HEART.x - c.x, HEART.y - c.y) || 1,
    ox = ((HEART.x - c.x) / l) * toward,
    oy = ((HEART.y - c.y) / l) * toward;
  return billow(rx, ry, seed, { roll, n }).map((p) =>
    s.at({
      x: c.x + ox + p.x * cos - p.y * sin,
      // It never reaches into the floor.
      y: Math.min(-7, c.y + oy + p.x * sin + p.y * cos),
    }),
  );
}

function clouds(
  g: G,
  s: Stage,
  t: number,
  out: number,
  thin: number,
  plain: boolean,
) {
  const grown = mix(0.25, 1, out),
    a = thin * Math.min(1, out * 4);
  CLOUDS.forEach((c, i) => {
    const m = thrown(c.at, out),
      roll = t * (i % 2 ? 0.9 : -0.75) + i,
      far = Math.hypot(c.at.x - HEART.x, c.at.y - HEART.y),
      /** `turned`: how far its swells have moved on from the edge's. */
      part = (k: number, toward: number, turned = 0) =>
        gas(
          s,
          m,
          c.rx * grown * k,
          c.ry * grown * k,
          c.lean,
          i * 1.7,
          roll + turned,
          Math.min(toward, far) * grown,
          // Fewer corners inside, where one step runs into the next.
          k > 0.9 ? 40 : 22,
        );
    // From its thin dark edge in to the side turned to the star in small
    // steps, each swelling elsewhere than the last, so that no two edges run
    // side by side as a contour would.
    const steps = plain ? 4 : 12;
    g.fillStyle(c.dark, 0.3 * a).fillPoints(part(1.16, -2), true);
    for (let j = 0; j < steps; j++) {
      const k = j / (steps - 1),
        colour =
          k < 0.5
            ? mixColour(c.dark, c.base, k * 2)
            : mixColour(c.base, c.lit, k * 2 - 1);
      g.fillStyle(
        colour,
        mix(0.8, plain ? 0.5 : 0.34, k ** 0.5) * a,
      ).fillPoints(part(mix(1.02, 0.2, k ** 0.8), 20 * k, k * 2.6), true);
    }
  });
  for (const [i, l] of LANES.entries()) {
    const m = thrown(l.at, out),
      cos = Math.cos(l.lean),
      sin = Math.sin(l.lean),
      /** Along the lane, `k` −1 to 1: bowed, and drawn out thin at its ends. */
      side = (k: number, across: number) => {
        const x = k * l.rx * grown,
          y =
            grown *
            (l.ry * (across * (1 - k * k) + 1.1 * k * k) +
              1.5 * Math.sin(k * 6 + t + i));
        return s.at({ x: m.x + x * cos - y * sin, y: m.y + x * sin + y * cos });
      },
      along = Array.from({ length: 13 }, (_, j) => j / 6 - 1);
    for (const wide of plain ? [1] : [1.5, 1, 0.55])
      g.fillStyle(NIGHT, 0.3 * a).fillPoints(
        [
          ...along.map((k) => side(k, -wide)),
          ...along.map((k) => side(-k, wide * 0.8)),
        ],
        true,
      );
  }
}

/** Bright threads the blast drew out, bent and forked. */
function threads(
  g: G,
  s: Stage,
  t: number,
  out: number,
  thin: number,
  plain: boolean,
) {
  const n = plain ? 5 : 11;
  for (let i = 0; i < n; i++) {
    const turn = ((i + 0.6 * hash(i + 3)) / n) * Math.PI * 2,
      dx = Math.cos(turn),
      dy = Math.sin(turn),
      // The heart is off to one side: the threads reach the far edge too.
      far = (dx > 0 ? mix(96, 196, dx) : 84) * mix(0.72, 1, hash(i + 8)),
      bend = mix(-26, 26, hash(i + 15)),
      from = 0.24,
      at = (k: number, fork = 0): Pt => {
        const r = far * k * out,
          side =
            bend * Math.sin(k * 3) +
            2 * Math.sin(k * 7 + i + t) +
            fork * (k - 0.55);
        return s.at({
          x: HEART.x + dx * r - dy * side,
          y: Math.min(-9, HEART.y + dy * r * 0.62 + dx * side * 0.8),
        });
      },
      run = (a: number, b: number, fork = 0) =>
        Array.from({ length: 7 }, (_, j) => at(mix(a, b, j / 6), fork)),
      a = thin * Math.min(1, out * 2) * (0.7 + 0.25 * Math.sin(t * 3 + i));
    g.lineStyle(2.6 * s.u, 0xffcf7a, 0.7 * a).strokePoints(run(from, 0.55));
    g.lineStyle(1.5 * s.u, 0xffe9bd, 0.85 * a).strokePoints(run(0.55, 1, 0));
    if (!plain)
      g.lineStyle(1.1 * s.u, 0xffc8e2, 0.75 * a).strokePoints(
        run(0.55, 0.9, 46 * (i % 2 ? 1 : -1)),
      );
  }
}

/** Stars seen through it, and glowing in it. */
function sprinkle(g: G, s: Stage, t: number, out: number, thin: number) {
  for (let i = 0; i < 20; i++) {
    const p = s.at(
        thrown(
          { x: mix(-150, 152, hash(i + 70)), y: mix(-166, -30, hash(i + 90)) },
          out,
        ),
      ),
      shine = 0.65 + 0.35 * Math.sin(t * 3.2 + i * 2.4);
    disc(
      g.fillStyle(0xffffff, 0.9 * thin * out * shine),
      p.x,
      p.y,
      mix(0.9, 2, hash(i)) * s.u,
    );
  }
}

/** The star: swells, falls in on itself, and stays small and hot. */
function core(g: G, s: Stage, t: number, thin: number, plain: boolean) {
  const swell = pop(span(t, 0, 0.14)),
    fall = easeIn(span(t, 0.16, BLOOM)),
    after = easeOut(span(t, BLOOM, 0.6)),
    r = swell * mix(1, 0.2, fall) + after * 0.52,
    p = s.at(HEART),
    a = Math.min(1, t * 12) * thin,
    flash = life(t, BLOOM - 0.04, BLOOM + 0.04, BLOOM + 0.06, 0.62);
  if (a <= 0) return;
  // The blast's own light, once, soft at its edge.
  if (flash > 0)
    for (let i = 1; i <= (plain ? 4 : 9); i++)
      disc(
        g.fillStyle(0xfff1cf, (0.9 / (plain ? 4 : 9)) * flash),
        p.x,
        p.y,
        i * 7.5 * s.u,
      );
  const glow = plain ? 3 : 8;
  for (let i = 1; i <= glow; i++)
    disc(
      g.fillStyle(0xffd99a, (0.55 / glow) * a),
      p.x,
      p.y,
      r * mix(9, 30, i / glow) * s.u,
    );
  cutStar(g, p.x, p.y, r * 27 * s.u, STAR, a);
  disc(g.fillStyle(0xffffff, a), p.x, p.y, r * 8.5 * s.u);
}

export const SUPERNOVA: DrawnVictory = {
  length: LENGTH,
  still: 0.85,
  reach: { w: 370, h: 258, feet: 0.665 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      out = outAt(t),
      thin = 1 - span(t, 2.2, LENGTH),
      light = Math.min(1, out) * thin;
    // Its colours fall on the floor under it.
    softPool(under, s, { x: 0, y: 2, w: 320, flat }, NIGHT, 0.55 * light);
    softPool(under, s, { x: 74, y: 2, w: 190, flat }, ROSE.base, 0.4 * light);
    softPool(under, s, { x: -70, y: 0, w: 200, flat }, FIRE.base, 0.45 * light);
    if (out > 0) {
      clouds(under, s, t, out, thin, plain);
      threads(under, s, t, Math.min(1.1, out), thin, plain);
      if (!plain) sprinkle(under, s, t, Math.min(1, out), thin);
    }
    core(under, s, t, thin, plain);
  },
};
