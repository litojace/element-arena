import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, lerpColor, mix, span } from "../fx-timing";
import { blend, glow } from "../auras/aura-kit";
import { LAMP_UP, lighthouse, TOWER_TALL } from "./lighthouse";
import { faded } from "./pens";
import { gradeDown, softBeam } from "../soft-light";
import {
  arc,
  contactShadow,
  cutStar,
  outOf,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pen,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * The Summit (the Spire, floor 70): the evening sky over the clouds opens
 * behind the winner, and the Spire stands in it as a lighthouse. Its seven
 * stories light one after another, then the lamp, and its beam goes once
 * round the sky.
 *
 * Seconds: up at 0.48, the stories light from 0.4 to 0.88, the lamp at 0.92;
 * the beam turns from 1.05 to 2.25; from 2.3 the sky fades where it stands and
 * the tower sinks whole into the clouds, which go last.
 */
const LENGTH = 3;
/** The tower's middle. */
const AT = 98;
/** The rock it stands on, over the floor. */
const ROCK = 6;
/** The sky: an arch this far to each side, this high. */
const SKY = { half: 164, tall: 178 };

/** Dusk, from the top of the sky down to the clouds: `up` it, its tone. */
const DUSK = [
  { up: 1, tone: 0x241760 },
  { up: 0.62, tone: 0x4a2ca0 },
  { up: 0.38, tone: 0x8c4bbd },
  { up: 0.2, tone: 0xe07fb0 },
  { up: 0, tone: 0xffcb95 },
];
const duskAt = (up: number) => {
  const i = Math.max(
      1,
      DUSK.findIndex((d) => d.up <= up),
    ),
    [a, b] = [DUSK[i - 1], DUSK[i]];
  return lerpColor(b.tone, a.tone, (up - b.up) / (a.up - b.up));
};
/** How wide the sky is at a share `up` of its height: an arch. */
const wideAt = (up: number) => SKY.half * Math.max(0, 1 - up ** 2.78) ** 0.36;
/** Where its levels are drawn, closer together where it rounds over. */
const LEVELS = [
  1, 0.999, 0.995, 0.985, 0.965, 0.935, 0.895, 0.84, 0.77, 0.69, 0.6, 0.5, 0.38,
  0.26, 0.13, 0,
];
const EDGE = { ink: 0x1a1040, rim: 0xc7a9ff };
const CLOUD = { ink: 0x6a4c9e, base: 0xf3e6ff, shade: 0xc9b0ea, lit: 0xffffff };
const STONE = { ink: 0x23153f, base: 0x6b4fa6, lit: 0x9c80d6, shade: 0x47317c };
const LIGHT = 0xfff0a8;

const storyAt = (i: number) => 0.4 + i * 0.07;
/** How far the tower stands out of the clouds. */
const outAt = (t: number) =>
  easeOut(span(t, 0.03, 0.48)) * (1 - smoothstep(2.3, 2.72, t) ** 1.15);
/** How much of the sky is there: it opens and fades where it stands. */
const skyAt = (t: number) =>
  smoothstep(0.02, 0.24, t) * (1 - smoothstep(2.32, 2.74, t));
/** Which way the lamp looks: 0 left, a quarter turn on toward the camera. */
const turnAt = (t: number) =>
  TAU * smoothstep(-0.12, 1.12, span(t, 1.05, 2.35));

const oval = (o: Pt, w: number, h: number, n = 14) => arc(o, w, h, 0, TAU, n);

/** A cloud's own round puffs: across, over its foot, how big. */
const PUFFS = [
  [-0.95, 0.2, 0.42],
  [-0.45, 0.5, 0.62],
  [0.2, 0.62, 0.74],
  [0.85, 0.3, 0.5],
];

/** The dusk itself, one tone into the next, and its soft bright edge. */
function sky(g: G, s: Stage, t: number) {
  const here = skyAt(t),
    size = mix(0.86, 1, easeOut(span(t, 0.02, 0.4))),
    levels = LEVELS.map((up) => ({
      ...s.at({ x: 0, y: -up * SKY.tall * size }),
      half: wideAt(up) * size * s.u,
      tone: duskAt(up),
    })),
    // Its outline from one foot over the top to the other, `out` past it.
    edge = (out: number) => {
      const side = (way: number) =>
        levels.map(({ x, y, half }, i) => {
          const up = LEVELS[i];
          return {
            x: x + way * (half + out * Math.sqrt(1 - up * up)),
            y: y - out * up,
          };
        });
      return [...side(-1).reverse(), ...side(1).slice(1)];
    };
  gradeDown(
    g,
    levels.map(({ x, y, half, tone }) => ({
      y,
      left: x - half,
      right: x + half,
      tone,
    })),
    here,
  );
  blend(g, [
    [edge(0), [EDGE.rim, 0.7 * here]],
    [edge(5 * s.u), [EDGE.rim, 0]],
  ]);
}
/** What is in the sky, far off. */
function heavens(
  pen: Pen,
  at: (p: Pt) => Pt,
  s: Stage,
  t: number,
  plain: boolean,
) {
  // Clouds far off along the horizon, pink where the sun went.
  if (!plain)
    for (const [x, up, size, tone] of [
      [-96, 40, 21, 0xb765bd],
      [18, 52, 17, 0xa05cc0],
      [-54, 22, 25, 0xf0a0b8],
      [44, 26, 22, 0xe58fb6],
    ])
      for (const [px, py, r] of PUFFS)
        pen.fill(
          oval(
            at({ x: x + px * size * 1.5 + t * 2, y: -up - py * size * 0.36 }),
            r * size * 1.1 * s.u,
            r * size * 0.42 * s.u,
          ),
          tone,
        );
  for (let i = 0; i < (plain ? 7 : 20); i++) {
    const a = 0.25 + 2.65 * hash(i + 3),
      r = mix(0.62, 0.93, hash(i + 40)),
      p = at({
        x: -Math.cos(a) * SKY.half * r,
        y: -Math.sin(a) * SKY.tall * r,
      }),
      twinkle = 0.62 + 0.38 * Math.sin(t * 3 + i * 1.7);
    pen.spot(p, mix(0.8, 1.7, hash(i + 11)) * s.u, 0xfff6e0, twinkle);
  }
}

/** The beam; it shortens as the lamp turns to you. */
function beam(g: G, at: (p: Pt) => Pt, s: Stage, t: number) {
  const on = smoothstep(1, 1.16, t) * (1 - smoothstep(2.1, 2.3, t)),
    way = Math.cos(turnAt(t));
  if (on <= 0 || Math.abs(way) < 0.03) return;
  const lamp = { x: AT, y: -ROCK - LAMP_UP },
    side = way > 0 ? -1 : 1,
    // From the glass, as far as the sky goes on that side.
    long = way > 0 ? 246 * way : 66 * -way,
    far = { x: lamp.x + side * long, y: lamp.y + long * 0.12 };
  softBeam(
    g,
    [at({ x: lamp.x + side * 10, y: lamp.y }), at(far)],
    [8 * s.u, mix(16, 40, Math.abs(way)) * s.u],
    LIGHT,
    0.95 * on,
  );
}
/** The lamp's shine in the air behind the tower: the dome stays violet. */
function shine(g: G, at: (p: Pt) => Pt, s: Stage, t: number) {
  const on = smoothstep(0.88, 1.02, t) * (1 - smoothstep(2.1, 2.3, t));
  if (on <= 0) return;
  const toward = Math.max(0, Math.sin(turnAt(t)));
  glow(
    g,
    at({ x: AT, y: -ROCK - LAMP_UP }),
    mix(34, 42, toward) * s.u,
    LIGHT,
    0.75 * on,
  );
}

/** The balloon from the poster, far off over the clouds. */
function balloon(pen: Pen, at: (p: Pt) => Pt, s: Stage, t: number) {
  const o = { x: -116 + 5 * t, y: -98 - 4 * Math.sin(t * 1.6) },
    p = (x: number, y: number) => at({ x: o.x + x, y: o.y + y }),
    bag = (k0: number, k1: number) =>
      [
        [0, -15],
        [1, -5],
        [0.72, 6],
        [0.24, 13],
      ]
        .map(([k, y]) => p(k1 * 13 * k, y))
        .concat(
          [
            [0.24, 13],
            [0.72, 6],
            [1, -5],
            [0, -15],
          ].map(([k, y]) => p(k0 * 13 * k, y)),
        ),
    round = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * TAU,
        y = -Math.cos(a) * 14;
      return p(Math.sin(a) * 13 * (y > 2 ? 1 - (y - 2) * 0.055 : 1), y - 1);
    });
  pen.line([p(-3.4, 11), p(-2.4, 18)], 0.9 * s.u, EDGE.ink);
  pen.line([p(3.4, 11), p(2.4, 18)], 0.9 * s.u, EDGE.ink);
  pen.solid(round, 0xfff0dc, EDGE.ink, 1.3 * s.u);
  for (const [k0, k1, tone] of [
    [-0.86, -0.4, 0xff9a5c],
    [-0.05, 0.4, 0xf2703c],
    [0.74, 0.92, 0xb8482c],
  ])
    pen.fill(bag(k0, k1), tone);
  pen.solid(
    [p(-3, 17), p(-2.4, 21.6), p(2.4, 21.6), p(3, 17)],
    0xb5653c,
    EDGE.ink,
    1.1 * s.u,
  );
}

/** The violet rock the tower grows from. */
function rock(pen: Pen, at: (p: Pt) => Pt, s: Stage) {
  const p = (x: number, up: number) => at({ x: AT + x, y: -up });
  pen.solid(
    [
      p(-52, 0),
      p(-46, 10),
      p(-34, 13),
      p(-27, 20),
      p(20, 20),
      p(33, 15),
      p(42, 12),
      p(50, 0),
    ],
    STONE.base,
    STONE.ink,
    1.8 * s.u,
  );
  pen.fill(
    [p(-46, 10), p(-34, 13), p(-27, 20), p(-20, 20), p(-26, 9), p(-38, 5)],
    STONE.lit,
  );
  pen.fill(
    [p(14, 20), p(20, 20), p(33, 15), p(42, 12), p(50, 0), p(26, 0), p(20, 10)],
    STONE.shade,
  );
}

/** The clouds it all stands in: a bank along the floor, nearest in front. */
const BANK = [
  { x: -118, y: -4, r: 25 },
  { x: -62, y: -6, r: 23 },
  { x: 34, y: -6, r: 24 },
  { x: 136, y: -4, r: 25 },
  { x: -14, y: -3, r: 24 },
  { x: -142, y: 7, r: 21 },
  { x: -88, y: 9, r: 24 },
  { x: 84, y: 9, r: 26 },
  { x: -36, y: 11, r: 20 },
  { x: 28, y: 12, r: 19 },
  { x: 146, y: 8, r: 20 },
];
function clouds(g: G, s: Stage, t: number, plain: boolean) {
  const here = 1 - smoothstep(2.72, 2.97, t);
  if (here <= 0) return;
  const soft = faded(g, here);
  BANK.forEach(({ x, y, r }, i) => {
    const k = easeOut(span(t, 0.01 * i, 0.26 + 0.01 * i)),
      size = r * k * mix(0.8, 1, here);
    if (size < 1) return;
    const sway = 1.6 * Math.sin(t * 1.3 + i),
      // Its puffs in one tone: ink first, then the shade, then its lit tops.
      layer = (tone: number, grow: number, dy: number, w = 1) => {
        soft.fillStyle(tone, 1);
        for (const [px, py, pr] of w < 1 ? PUFFS.slice(1, 3) : PUFFS) {
          const p = s.at({
              x: x * mix(0.7, 1, k) + sway + px * size,
              y: y + dy - py * size * 0.45,
            }),
            wide = (pr * size * w + grow) * 2 * s.u;
          soft.fillEllipse(p.x, p.y, wide, wide * 0.84, plain ? 11 : 14);
        }
      };
    layer(CLOUD.ink, 1.5, 0);
    layer(CLOUD.shade, 0, 0);
    layer(CLOUD.base, -1, -1.8);
    if (!plain) layer(CLOUD.lit, -2, -3.6, 0.8);
  });
}

/** The stars the beam passes over wake up. */
function woken(g: G, at: (p: Pt) => Pt, s: Stage, t: number) {
  for (const [x, up, from] of [
    [-92, 137, 1.16],
    [-28, 158, 1.26],
    [38, 160, 1.36],
    [136, 84, 1.72],
    [-122, 124, 1.96],
    [-58, 154, 1.9],
  ]) {
    const k = span(t, from, from + 0.4);
    if (k <= 0 || k >= 1) continue;
    const p = at({ x, y: -up }),
      a = Math.sin(Math.PI * k);
    cutStar(
      g,
      p.x,
      p.y,
      9 * a * s.u,
      { ink: 0x3a1560, lit: 0xfffbe0, shade: 0xffcf5a },
      Math.min(1, 2.5 * a),
      k * 0.6,
    );
  }
}

export const SUMMIT: DrawnVictory = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 356, h: 250, feet: 0.8 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      out = outAt(t);
    softPool(
      under,
      s,
      { x: 0, y: 4, w: 320, flat: flat * 0.34 },
      0x2c1650,
      0.5 * easeOut(span(t, 0, 0.3)) * (1 - smoothstep(2.6, 2.96, t)),
      plain ? 3 : 6,
    );
    if (skyAt(t) > 0.01) {
      sky(under, s, t);
      const far = outOf(faded(under, skyAt(t)), s.at({ x: 0, y: 0 }).y);
      heavens(far, s.at, s, t, plain);
      if (!plain) {
        balloon(far, s.at, s, t);
        woken(under, s.at, s, t);
      }
    }
    if (out > 0.01) {
      contactShadow(under, s, { x: AT, y: 2, w: 92 }, out);
      const sunk = (1 - out) * (TOWER_TALL + ROCK + 6),
        at = (p: Pt) => s.at({ x: p.x, y: p.y + sunk }),
        // Its last inches fade, so no lone tip is left over the clouds.
        pen = outOf(
          faded(under, smoothstep(0.02, 0.14, out)),
          s.at({ x: 0, y: 0 }).y,
        ),
        behind = Math.sin(turnAt(t)) < 0;
      if (!plain) shine(under, at, s, t);
      if (behind) beam(under, at, s, t);
      rock(pen, at, s);
      lighthouse({
        pen,
        at: (dx, up) => at({ x: AT + dx, y: -ROCK - up }),
        u: s.u,
        plain,
        lit: (i) => smoothstep(storyAt(i), storyAt(i) + 0.12, t),
        lamp: smoothstep(0.88, 0.98, t),
      });
      if (!behind) beam(under, at, s, t);
    }
    clouds(under, s, t, plain);
  },
};
