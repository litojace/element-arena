import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, life, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { faded } from "../signature/pens";
import {
  cutStar,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import { drawFeather, drawMagpie } from "./magpie";

/**
 * Arirang's entrance: the magpie bridge of Chilseok, the one night a year two
 * stars may meet. Magpies fly up from both sides and close wing to tail into
 * an arch over the fighter; the blue star and the gold one run up it from its
 * two ends and meet at its crown. Then the birds are off, and a few feathers
 * rock down.
 *
 * Seconds: the birds are in their places from the feet up by 0.8, the stars
 * run 0.72 to 1.12 and meet; the birds go from 1.5, one after another.
 */
const LENGTH = 2.4;
const STARS = [0.72, 1.12] as const;
const GOES = 1.5;
/** Birds to a side, and their size. */
const SIDE = 5,
  BIG = 1.42;
const GOLD = { ink: 0x8a4a08, lit: 0xffffff, shade: 0xffd25a };
const BLUE = { ink: 0x1f4a9c, lit: 0xffffff, shade: 0x8ecbff };

/** The arch, 0 at its foot to 1 at its crown, on side `way`. */
const arch = (k: number, way: number): Pt => {
  const a = (Math.PI / 2) * k;
  return { x: way * 112 * Math.cos(a) ** 0.9, y: -18 - 66 * Math.sin(a) };
};
const heading = (k: number, way: number) => {
  const a = arch(Math.max(0, k - 0.02), way),
    b = arch(Math.min(1, k + 0.02), way);
  return Math.atan2(b.y - a.y, b.x - a.x);
};

/** Where bird `i` is and how it flies, coming (0 to 1) or going again. */
function flight(i: number, way: number, t: number, near: number, away: number) {
  const seat = (i + 0.42) / SIDE,
    home = arch(seat, way),
    swing = Math.sin(Math.PI * near),
    far = { x: way * mix(66, 128, hash(i + 2)), y: mix(-50, -92, hash(i + 6)) };
  return {
    x: mix(mix(way * 10, home.x, near) + way * 12 * swing, far.x, away),
    // It drops off its place, then climbs into the distance.
    y:
      mix(mix(-34, home.y, near) + 20 * swing, far.y, away) +
      16 * Math.sin(Math.PI * away) +
      1.4 * Math.sin(t * 7 + i * 1.7),
  };
}

/** One bird: out of the distance, round and into its place, and off again. */
function bird(
  g: G,
  s: Stage,
  i: number,
  way: number,
  t: number,
  plain: boolean,
) {
  const from = 0.04 + 0.075 * i,
    goes = GOES + 0.05 * (SIDE - 1 - i),
    came = span(t, from, from + 0.38),
    off = span(t, goes, goes + 0.6);
  if (came <= 0 || off >= 1) return;
  const near = easeOut(came),
    away = mix(easeIn(off), off, 0.4),
    at = flight(i, way, t, near, away),
    // It looks to the crown in the arch, and outward on the wing.
    seated = heading((i + 0.42) / SIDE, way),
    crown = way > 0 ? (seated < 0 ? seated + TAU : seated) : seated,
    outward = way > 0 ? TAU - 0.35 : -Math.PI + 0.35,
    settled = smoothstep(0.45, 1, near) * (1 - smoothstep(0, 0.22, off)),
    flying = came < 1 || off > 0;
  drawMagpie(
    faded(g, 1 - smoothstep(0.84, 1, off)),
    s,
    {
      at: { x: Math.max(-118, Math.min(118, at.x)), y: at.y },
      size: BIG * mix(0.14, 1, near) * mix(1, 0.1, away),
      heading: mix(outward, crown, settled),
      // Up and down on the wing; in the arch they hold them out, trembling.
      beat: mix(
        0.5 + 0.5 * Math.sin(t * 26 + i * 1.3),
        0.56 + 0.1 * Math.sin(t * 9 + i * 1.3),
        flying ? settled * 0.7 : 1,
      ),
    },
    plain,
  );
}

/** The two stars that meet: each with its light trailing down the arch. */
function stars(g: G, s: Stage, t: number, plain: boolean) {
  const k = span(t, ...STARS),
    run = k * k * (3 - 2 * k),
    a = life(t, STARS[0], STARS[0] + 0.08, GOES, GOES + 0.3);
  if (a <= 0) return;
  const met = life(t, STARS[1] - 0.04, STARS[1] + 0.06, STARS[1] + 0.12, 1.55);
  for (const [way, tones, glow] of [
    [-1, BLUE, 0x6fb6ff],
    [1, GOLD, 0xffd25a],
  ] as const) {
    const lift = (q: number) => {
        const p = arch(q, way);
        return s.at({ x: p.x * 0.99, y: Math.min(-10, p.y) });
      },
      trail = Array.from({ length: 9 }, (_, i) =>
        lift(Math.max(0, run - 0.05 * i)),
      ),
      seen = a * (1 - 0.8 * smoothstep(STARS[1], STARS[1] + 0.25, t));
    g.lineStyle(9 * s.u, glow, 0.3 * seen).strokePoints(trail);
    g.lineStyle(3.4 * s.u, 0xffffff, 0.9 * seen).strokePoints(trail);
    const c = lift(run);
    cutStar(
      g,
      c.x + way * 7 * s.u * run,
      c.y,
      (plain ? 9 : 11) * s.u,
      tones,
      a,
      way * 0.12 * Math.sin(t * 5),
    );
  }
  if (met <= 0) return;
  // Where they meet, light falls on the fighter below.
  const c = s.at({ x: 0, y: -84 });
  for (const r of [16, 11, 7])
    g.fillStyle(0xfff3c0, 0.3 * met).fillEllipse(
      c.x,
      c.y,
      r * 3 * s.u,
      r * 1.7 * s.u,
      20,
    );
}

/** A few feathers let go when the birds leave: they rock down. */
function feathers(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 3 : 7;
  for (let i = 0; i < n; i++) {
    const from = GOES + 0.05 * i,
      k = span(t, from, from + 0.66);
    if (k <= 0 || k >= 1) continue;
    const p = arch(0.25 + 0.6 * hash(i + 4), i % 2 ? 1 : -1),
      rock = Math.sin(k * 8 + i * 2);
    drawFeather(
      faded(g, life(k, 0, 0.12, 0.7, 1)),
      s.at({ x: p.x + 11 * rock, y: Math.min(-4, p.y + 64 * k) }),
      0.6 * Math.cos(k * 8 + i * 2) + (i % 2 ? 0.4 : 2.7),
      s.u,
    );
  }
}

export const MAGPIE_BRIDGE: DrawnEntrance = {
  length: LENGTH,
  still: 1.3,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc);
    softPool(
      under,
      s,
      { x: 0, y: 1, w: 220, flat },
      0xa8c8ff,
      0.5 * life(t, STARS[0], STARS[1] + 0.05, GOES, 2.1),
      plain ? 5 : 11,
    );
    softPool(
      under,
      s,
      { x: 0, y: 1, w: 220, flat },
      0x2a3050,
      0.3 * life(t, 0.2, 0.7, GOES, 2),
      plain ? 3 : 6,
    );
    // From the crown down, so each bird's head lies on the tail before it.
    for (let i = SIDE - 1; i >= 0; i--)
      for (const way of [-1, 1]) bird(under, s, i, way, t, plain);
    stars(under, s, t, plain);
    feathers(under, s, t, plain);
  },
};
