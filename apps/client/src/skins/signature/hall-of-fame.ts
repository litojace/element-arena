import type { CharacterId } from "../../../../../packages/shared/src";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, lerpColor, mix, span } from "../fx-timing";
import { gradeDown, softBeam } from "../soft-light";
import { goldStatue, statueTall } from "./gold-statue";
import { aboveFloor } from "./pens";
import {
  arc,
  cutStar,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Hall of Fame (Mythical, an achievement's reward): a little marble hall with
 * its curtain drawn comes up behind the winner. The curtain parts, a lamp goes
 * on, and there on a pedestal stands a gold statue of the very champion that
 * has just won, half as large again, its face over the winner's head.
 *
 * Seconds: the hall up at 0.36, the curtain open 0.34–0.84, the lamp on by
 * 0.9, three glints on the gold to 2.1; from 2.38 it all sinks whole.
 */
const LENGTH = 3;
/** The hall: half its width, how high its beam lies and ends. */
const HALL = { half: 150, step: 7, beam: 176, top: 197 };
/** The statue: how high its foot stands, and its size. */
const PEDESTAL = 50;
const LARGER = 0.75;
/** No statue's crest reaches the short curtain over it. */
const TALLEST = HALL.beam - 6 - PEDESTAL;

const GOLD = {
  ink: 0x4a2710,
  deep: 0x9c5f14,
  shade: 0xd08a20,
  base: 0xf6bd3c,
  lit: 0xffe28a,
};
const MARBLE = {
  ink: 0x3a2c48,
  vein: 0xb7a9c6,
  shade: 0xc4b6cf,
  base: 0xede4ee,
  lit: 0xffffff,
};
const VELVET = {
  ink: 0x3d0a24,
  deep: 0x6d1030,
  shade: 0x8d1838,
  base: 0xb3243f,
  lit: 0xd94a58,
};
/** The wall behind the statue, from under the beam down to the floor. */
const WALL = { top: 0x21153f, foot: 0x6a4070, levels: 9, half: 137 };
const LAMP = 0xfff0b8;
const SHADE = 0x17132b;

/** A place `x` across and `up` over the floor, on what rises and sinks. */
type Place = (x: number, up: number) => Pt;

const outAt = (t: number) =>
  easeOut(span(t, 0.02, 0.36)) * (1 - easeIn(span(t, 2.38, 2.9)));
const openAt = (t: number) => smoothstep(0.34, 0.84, t);
const lampAt = (t: number) =>
  smoothstep(0.66, 0.92, t) * (1 - smoothstep(2.3, 2.55, t));

const box = (at: Place, [x0, x1, y0, y1]: number[]) => [
  at(x0, y0),
  at(x0, y1),
  at(x1, y1),
  at(x1, y0),
];

/** A marble block: lit along its top edge, shaded to the right, or along its
 *  foot if it is `long`. */
function block(
  g: G,
  at: Place,
  s: Stage,
  [x0, x1, y0, y1]: number[],
  edge = 2.4,
  long = false,
) {
  solidShape(g, box(at, [x0, x1, y0, y1]), MARBLE.base, MARBLE.ink, 1.1 * s.u);
  g.fillStyle(MARBLE.shade, 1).fillPoints(
    box(
      at,
      long
        ? [x0, x1, y0, mix(y0, y1, 0.3)]
        : [mix(x0, x1, 0.72), x1, y0, y1 - edge],
    ),
    true,
  );
  g.fillStyle(MARBLE.lit, 1).fillPoints(box(at, [x0, x1, y1 - edge, y1]), true);
}

function wall(g: G, at: Place, s: Stage, lamp: number) {
  gradeDown(
    g,
    Array.from({ length: WALL.levels }, (_, i) => {
      const k = i / (WALL.levels - 1),
        up = mix(HALL.beam, HALL.step, k);
      return {
        y: at(0, up).y,
        left: at(-WALL.half, up).x,
        right: at(WALL.half, up).x,
        tone: lerpColor(lerpColor(WALL.top, WALL.foot, k), LAMP, 0.1 * lamp),
      };
    }),
    1,
  );
  // The niche the statue stands in, an arch set back into the wall.
  const niche = (grow: number) => [
    at(-56 - grow, HALL.step),
    ...arc(at(0, 112), (56 + grow) * s.u, (56 + grow) * s.u, Math.PI, TAU, 16),
    at(56 + grow, HALL.step),
  ];
  g.fillStyle(GOLD.ink, 1).fillPoints(niche(5.2), true);
  g.fillStyle(GOLD.base, 1).fillPoints(niche(4), true);
  g.fillStyle(0x180f33, 1).fillPoints(niche(0), true);
  g.fillStyle(lerpColor(0x2c1b50, 0x6f4c7c, lamp), 1).fillPoints(
    niche(-4),
    true,
  );
}

/** A fluted column with a gold foot and head. */
function column(g: G, at: Place, s: Stage, x: number, plain: boolean) {
  const shaft = [x - 9, x + 9, HALL.step + 9, HALL.beam - 10];
  solidShape(g, box(at, shaft), MARBLE.base, MARBLE.ink, 1.1 * s.u);
  g.fillStyle(MARBLE.lit, 1).fillPoints(
    box(at, [x - 7, x - 3.4, shaft[2], shaft[3]]),
    true,
  );
  g.fillStyle(MARBLE.shade, 1).fillPoints(
    box(at, [x + 3.4, x + 9, shaft[2], shaft[3]]),
    true,
  );
  if (!plain)
    for (const dx of [-2, 2.6, 6])
      g.fillStyle(MARBLE.vein, 1).fillPoints(
        box(at, [x + dx - 0.6, x + dx + 0.6, shaft[2] + 4, shaft[3] - 4]),
        true,
      );
  for (const [y0, y1, w0, w1] of [
    [HALL.step, HALL.step + 9, 13, 10],
    [HALL.beam - 10, HALL.beam, 10, 14],
  ]) {
    const slab = (a: number, b: number) => [
      at(x + a * w0, y0),
      at(x + a * w1, y1),
      at(x + b * w1, y1),
      at(x + b * w0, y0),
    ];
    solidShape(g, slab(-1, 1), GOLD.base, GOLD.ink, 1.1 * s.u);
    g.fillStyle(GOLD.lit, 1).fillPoints(slab(-0.8, -0.3), true);
    g.fillStyle(GOLD.shade, 1).fillPoints(slab(0.35, 1), true);
  }
}

/** The pedestal. The winner stands in front of its middle. */
function pedestal(g: G, at: Place, s: Stage) {
  block(g, at, s, [-46, 46, HALL.step, HALL.step + 9]);
  block(g, at, s, [-38, 38, HALL.step + 9, PEDESTAL - 7]);
  block(g, at, s, [-45, 45, PEDESTAL - 7, PEDESTAL + 1], 3.4);
}

function statue(g: G, at: Place, who: CharacterId | undefined) {
  const size = Math.min(LARGER, TALLEST / statueTall(who));
  // Its shade on the pedestal's top.
  const foot = at(0, PEDESTAL);
  g.fillStyle(MARBLE.ink, 0.4).fillEllipse(
    foot.x,
    foot.y,
    (at(34, 0).x - foot.x) * 2,
    (at(3.4, 0).x - foot.x) * 2,
    18,
  );
  goldStatue(g, (x, up) => at(x * size, PEDESTAL + up * size), who);
}

/** Half the curtain. Its edge draws back from the middle, and a gold cord
 *  holds it in at the waist. */
const WAIST = 74;
function curtain(
  g: G,
  at: Place,
  s: Stage,
  way: 1 | -1,
  open: number,
  t: number,
  plain: boolean,
) {
  const outer = HALL.half - 3,
    folds = plain ? 5 : 7,
    levels = plain ? 5 : 8,
    [low, high] = [HALL.step - 3, HALL.beam + 2],
    sway = 1.6 * Math.sin(t * 2.6 + way) * open * (1 - open * 0.4),
    /** How far its edge is from the middle at a height. */
    edge = (up: number) => {
      const k =
          up > WAIST
            ? (up - WAIST) / (high - WAIST)
            : (WAIST - up) / (WAIST - low),
        drawn = mix(128, up > WAIST ? 95 : 112, k ** (up > WAIST ? 1.5 : 0.8));
      return mix(-1.2, drawn + sway * (1 - k), open);
    },
    /** A line down it, `k` of the way in from its outer side. */
    fold = (k: number) =>
      Array.from({ length: levels + 1 }, (_, i) => {
        const up = mix(high, low, i / levels),
          // Each fold bells out a little at the hem.
          hem = i === levels ? 1.6 * Math.sin(k * folds * Math.PI) : 0;
        return at(way * mix(outer, edge(up), k), up - hem);
      }),
    strip = (a: number, b: number) => [...fold(a), ...fold(b).reverse()];
  solidShape(g, strip(0, 1), VELVET.base, VELVET.ink, 1.5 * s.u);
  for (let i = 0; i < folds; i++) {
    const [a, b] = [i / folds, (i + 1) / folds],
      on = (from: number, to: number, tone: number) =>
        g
          .fillStyle(tone, 1)
          .fillPoints(strip(mix(a, b, from), mix(a, b, to)), true);
    on(0, 0.3, way > 0 ? VELVET.deep : VELVET.lit);
    if (!plain) on(0.3, 0.52, way > 0 ? VELVET.shade : VELVET.base);
    on(0.74, 1, way > 0 ? VELVET.lit : VELVET.deep);
  }
  // Its gold hem.
  const hem = (up: number) =>
    Array.from({ length: 9 }, (_, i) =>
      at(way * mix(outer, edge(up), i / 8), up),
    );
  solidShape(
    g,
    [...hem(low), ...hem(low + 5).reverse()],
    GOLD.base,
    GOLD.ink,
    0.9 * s.u,
  );
  // The cord, once it is drawn aside.
  const tied = smoothstep(0.72, 1, open);
  if (tied <= 0) return;
  const cord = limb(
    [
      at(way * (outer + 1), WAIST + 9),
      at(way * mix(outer, edge(WAIST), 0.5), WAIST - 1),
      at(way * (edge(WAIST) - 1), WAIST + 3),
    ],
    () => 2.7 * s.u,
    6,
  );
  g.lineStyle(2 * s.u, GOLD.ink, tied).strokePoints(cord, true, true);
  g.fillStyle(GOLD.base, tied).fillPoints(cord, true);
  // Its tassel.
  const knot = at(way * (outer - 7), WAIST - 3);
  g.fillStyle(GOLD.ink, tied).fillPoints(
    [
      { x: knot.x - 2.6 * s.u, y: knot.y },
      { x: knot.x + 2.6 * s.u, y: knot.y },
      { x: knot.x + 5.2 * s.u, y: knot.y + 15 * s.u },
      { x: knot.x - 5.2 * s.u, y: knot.y + 15 * s.u },
    ],
    true,
  );
  g.fillStyle(GOLD.lit, tied).fillPoints(
    [
      { x: knot.x - 1.6 * s.u, y: knot.y },
      { x: knot.x + 1.6 * s.u, y: knot.y },
      { x: knot.x + 3.8 * s.u, y: knot.y + 13.8 * s.u },
      { x: knot.x - 3.8 * s.u, y: knot.y + 13.8 * s.u },
    ],
    true,
  );
  g.fillStyle(GOLD.ink, tied);
  disc(g, knot.x, knot.y, 4.4 * s.u);
  g.fillStyle(GOLD.base, tied);
  disc(g, knot.x, knot.y, 3.2 * s.u);
}

/** The beam over it all, and the short curtain that hangs from it in swags. */
function beam(g: G, at: Place, s: Stage, plain: boolean) {
  const n = 6,
    wide = (2 * HALL.half) / n;
  for (let i = 0; i < n; i++) {
    const x = -HALL.half + (i + 0.5) * wide,
      // The two in the middle hang short, over the statue's head.
      short = Math.abs(x) < wide ? 0.42 : 1,
      swag = (deep: number) => [
        at(x - wide / 2, HALL.beam + 3),
        at(x + wide / 2, HALL.beam + 3),
        ...arc(
          at(x, HALL.beam + 1),
          (wide / 2) * s.u,
          deep * short * s.u,
          0,
          Math.PI,
          10,
        ),
      ];
    solidShape(g, swag(17), GOLD.base, GOLD.ink, 1.1 * s.u);
    g.fillStyle(VELVET.shade, 1).fillPoints(swag(13.4), true);
    g.fillStyle(VELVET.base, 1).fillPoints(swag(9.4), true);
    if (!plain) g.fillStyle(VELVET.lit, 1).fillPoints(swag(4.6), true);
  }
  const [x0, x1] = [-HALL.half - 3, HALL.half + 3];
  block(g, at, s, [x0, x1, HALL.beam + 2, HALL.top], 4, true);
  g.fillStyle(GOLD.base, 1).fillPoints(
    box(at, [x0, x1, HALL.beam + 2, HALL.beam + 5.4]),
    true,
  );
  // Gold stars set along it.
  for (let i = 0; i < 5; i++) {
    const c = at((i - 2) * 60, (HALL.beam + 5 + HALL.top - 4) / 2);
    cutStar(
      g,
      c.x,
      c.y,
      7 * s.u,
      { ink: GOLD.ink, lit: GOLD.base, shade: GOLD.shade },
      1,
    );
  }
}

/** Gold posts with a velvet rope between, in front of the curtain. */
function ropes(g: G, at: Place, s: Stage) {
  for (const way of [-1, 1]) {
    const posts = [64, 102, 140];
    for (let i = 1; i < posts.length; i++) {
      const line = [0, 0.25, 0.5, 0.75, 1].map((k) =>
        at(way * mix(posts[i - 1], posts[i], k), 23 - 10 * 4 * k * (1 - k)),
      );
      g.lineStyle(6.4 * s.u, VELVET.ink, 1).strokePoints(line);
      g.lineStyle(4 * s.u, VELVET.base, 1).strokePoints(line);
      g.lineStyle(1.1 * s.u, VELVET.lit, 1).strokePoints(
        line.map((p) => ({ x: p.x, y: p.y - 0.9 * s.u })),
      );
    }
    for (const x of posts) {
      solidShape(
        g,
        arc(at(way * x, 0), 8 * s.u, 2.8 * s.u, 0, TAU, 12),
        GOLD.shade,
        GOLD.ink,
        1 * s.u,
      );
      const post = [way * x - 2, way * x + 2, 0, 26];
      solidShape(g, box(at, post), GOLD.base, GOLD.ink, 1 * s.u);
      g.fillStyle(GOLD.lit, 1).fillPoints(
        box(at, [post[0] + 0.4, post[0] + 1.6, 0, 26]),
        true,
      );
      const top = at(way * x, 28.5);
      g.fillStyle(GOLD.ink, 1);
      disc(g, top.x, top.y, 5 * s.u);
      g.fillStyle(GOLD.base, 1);
      disc(g, top.x, top.y, 3.9 * s.u);
      g.fillStyle(GOLD.lit, 1);
      disc(g, top.x - 1 * s.u, top.y - 1.2 * s.u, 1.7 * s.u);
    }
  }
}

/** Glints on the gold: where on the statue (a share of its size), and when. */
const GLINTS = [
  { x: -0.24, up: 0.72, at: 0.98, r: 15 },
  { x: 0.27, up: 0.86, at: 1.36, r: 12 },
  { x: 0.2, up: 0.3, at: 1.74, r: 13 },
];
function glints(g: G, at: Place, s: Stage, t: number, who?: CharacterId) {
  const tall = Math.min(LARGER * statueTall(who), TALLEST);
  for (const o of GLINTS) {
    const k = span(t, o.at, o.at + 0.42),
      a = Math.sin(Math.PI * k);
    if (a <= 0.02) continue;
    const c = at(o.x * tall, PEDESTAL + o.up * tall);
    cutStar(
      g,
      c.x,
      c.y,
      o.r * (0.5 + 0.5 * a) * s.u,
      { ink: GOLD.base, lit: 0xffffff, shade: 0xfff3c0 },
      a,
      0.3 * k,
    );
  }
}

/** How much of the winner's own name shows: the statue's face is behind it. */
const plateAt = (t: number) =>
  1 - smoothstep(0.1, 0.4, t) * (1 - smoothstep(2.5, 2.85, t));

export const HALL_OF_FAME: DrawnVictory = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 340, h: 246, feet: 0.74 },
  plate: plateAt,
  draw(
    under,
    x,
    y,
    sc,
    t,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
    _noBackRow = false,
    who,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const out = outAt(t);
    if (out <= 0.004) return;
    const s = stageAt(x, y, sc),
      down = (1 - out) * (HALL.top + 6),
      at: Place = (dx, up) => s.at({ x: dx, y: -up + down }),
      // Nothing is under the floor while it all stands.
      g = down < 0.01 ? under : aboveFloor(under, s.at({ x: 0, y: 3 }).y),
      lamp = lampAt(t),
      open = openAt(t);
    softPool(under, s, { x: 0, y: 6, w: 190, flat }, LAMP, 0.5 * lamp, 11);
    // Its shade on the floor, darkest right at its foot.
    for (const [w, alpha] of [
      [330, 0.34],
      [312, 0.4],
    ])
      softPool(
        under,
        s,
        { x: 0, y: 2, w, flat: 0.07 },
        SHADE,
        alpha * Math.min(1, out * 2),
        plain ? 4 : 7,
      );
    block(g, at, s, [-HALL.half - 2, HALL.half + 2, 0, HALL.step], 2.4, true);
    // Behind a closed curtain nothing shows.
    if (open > 0) {
      wall(g, at, s, lamp);
      for (const way of [-1, 1]) column(g, at, s, way * 84, plain);
      if (lamp > 0)
        softBeam(
          under,
          [at(0, HALL.beam + 2), at(0, HALL.step)],
          [10 * s.u, 74 * s.u],
          LAMP,
          0.5 * lamp,
        );
      pedestal(g, at, s);
      statue(g, at, who);
      if (!plain) glints(g, at, s, t, who);
    }
    for (const way of [-1, 1] as const) curtain(g, at, s, way, open, t, plain);
    beam(g, at, s, plain);
    ropes(g, at, s);
  },
};
