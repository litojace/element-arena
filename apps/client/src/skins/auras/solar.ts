import { mix } from "../fx-timing";
import {
  blend,
  cutAt,
  drawsTriangles,
  floorShade,
  flatRing,
  glint,
  laid,
  layerAt,
  line,
  nearness,
  passerSize,
  passing,
  put,
  shape,
  spot,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type Corner,
  type Pt,
} from "./aura-kit";
import { bead, corners } from "./round";
import { still } from "./still-part";

/**
 * Solar (Mythical): a great sun of beaten gold lies under the fighter, its
 * rays fat tongues of flame, and three baby suns ride round it.
 */
const GOLD = {
  dark: 0x4a2206,
  ink: 0x8f4409,
  deep: 0xa9610f,
  shade: 0xdc8f1e,
  base: 0xffbe3a,
  lit: 0xffe48a,
  gleam: 0xfffbe0,
};
const FIRE = { core: 0xfffbe2, mid: 0xffd45a, edge: 0xff8a2a };
const BLUSH = 0xff9a5c,
  /** The babies are paler than the big one, to stand out on it. */
  LEMON = 0xffe272;
const DISC = { r: 42, thick: 5 };
/** Its rays: fat tongues of flame, long and short in turn, that all curl the
 *  way the sun turns. */
const RAYS = 12,
  LONG = 67,
  SHORT = 58;
/** Steps from a ray's foot to its tip, closer where it rounds off: a few in a
 *  match, more on the menus. */
const STEPS = {
  few: [0, 0.42, 0.76, 0.94, 1],
  fine: [0, 0.2, 0.4, 0.55, 0.7, 0.82, 0.91, 0.97, 1],
};

/** The two edges of a tongue of flame round `a` that reaches `far`: `half`
 *  wide at its foot, and `grow` fatter all round. */
function tongue(
  steps: number[],
  a: number,
  far: number,
  half: number,
  grow = 0,
): [Pt[], Pt[]] {
  const foot = DISC.r - 3,
    long = far + grow - foot,
    edge = (side: number) =>
      steps.map((k) => {
        // Full until past its middle, then to a soft tip.
        const w = (half + grow) * (1 - k ** 2) ** 0.62 * (1 - 0.2 * k),
          mid = cutAt(a + 0.17 * k ** 1.6, foot + long * k);
        return {
          x: mid.x - Math.sin(a) * w * side,
          y: mid.y + Math.cos(a) * w * side,
        };
      });
  return [edge(-1), edge(1)];
}
/** The rays laid flat, the short ones first: the long ones lie over them. */
const cutRays = (steps: number[]) =>
  Array.from({ length: RAYS }, (_, i) => {
    const long = i % 2 === 0,
      a = (i / RAYS) * TAU,
      far = long ? LONG : SHORT,
      half = long ? 10.4 : 9;
    return {
      long,
      ink: tongue(steps, a, far, half, 1.9),
      flame: tongue(steps, a, far, half),
      heart: tongue(steps, a, far - (long ? 9 : 7), half * 0.5),
    };
  }).sort((p, q) => Number(p.long) - Number(q.long));
const CUT = { few: cutRays(STEPS.few), fine: cutRays(STEPS.fine) };

const body = still((g, s) => {
  const { r, thick } = DISC;
  floorShade(s, r + 12, 0.3);
  const side = (h: number, out: number) =>
    line((a) => spot(s, a, out, h), 0, Math.PI, corners(g, 12));
  strip(g, side(-1, r), side(thick, r), GOLD.deep);
});
const face = still((g, s) => {
  const { r, thick: h } = DISC;
  flatRing(g, s, [r - 2.6, r + 1.2], h, GOLD.ink, { n: corners(g, 22) });
  flatRing(g, s, [r - 7, r - 0.4], h, GOLD.base, { n: corners(g, 22) });
  flatRing(g, s, [r - 5.6, r - 1.6], h, GOLD.gleam, {
    from: 0.98 * Math.PI,
    to: 1.62 * Math.PI,
    n: corners(g, 7),
  });
  flatRing(g, s, [r - 7, r - 0.6], h, GOLD.shade, {
    from: -0.1 * Math.PI,
    to: 0.42 * Math.PI,
    n: corners(g, 6),
  });
  flatRing(g, s, [r - 8.4, r - 6.8], h, GOLD.deep, { n: corners(g, 18) });
  // The bowl inside glows toward its middle.
  const at = (out: number) =>
    line((a) => spot(s, a, out, h), 0, TAU, corners(g, 18));
  shape(g, at(18).slice(1), FIRE.core);
  blend(g, [
    [at(17.6), [FIRE.core, 1]],
    [at(r - 8), [GOLD.base, 1]],
  ]);
});
function rays(s: AuraStage, turn: number) {
  const g = s.back,
    top = laid(s, turn, 3),
    under = laid(s, turn, 1.2),
    lay = ([one, other]: [Pt[], Pt[]], at: typeof top, tone: number) =>
      strip(g, one.map(at), other.map(at), tone);
  for (const { long, ink, flame, heart } of drawsTriangles(g)
    ? CUT.few
    : CUT.fine) {
    lay(ink, under, GOLD.ink);
    lay(flame, top, long ? GOLD.base : FIRE.edge);
    lay(heart, top, long ? GOLD.gleam : GOLD.lit);
  }
}

/** A baby sun, 1 to its round edge: its rays stand all round it. */
const BABY = { rays: 8, long: 1.6, half: 0.35 };
const babyRays = (grow: number, turn: number): Corner[][] =>
  Array.from({ length: BABY.rays }, (_, i) => {
    const a = (i / BABY.rays) * TAU + turn,
      at = (d: number, r: number): Corner => {
        const p = cutAt(a + d, r);
        return [p.x, p.y];
      };
    return [
      at(-BABY.half - grow, 0.92),
      at(0, BABY.long + grow * 1.9),
      at(BABY.half + grow, 0.92),
    ];
  });
/** A baby sun that rides round the big one, bobbing, wide awake. */
function baby(s: AuraStage, i: number, a: number) {
  const g = layerAt(s, a),
    near = (nearness(a) + 1) / 2,
    r = mix(13, 11 * passerSize(s) ** 1.5, near),
    p = spot(
      s,
      a,
      46.5,
      mix(35, 17 * passerSize(s), near) + 2.4 * swing(s, 3600, i / 3),
    ),
    sway = 0.16 * swing(s, 5200, i / 3),
    look = Math.cos(a) * -0.12,
    part = (corners: readonly Corner[], tone: number, k = r) =>
      shape(g, put(p, corners, k), tone);
  for (const ray of babyRays(0.16, sway)) part(ray, GOLD.ink);
  bead(g, p, r * 1.14, GOLD.ink, { few: 12 });
  for (const ray of babyRays(0, sway)) part(ray, FIRE.edge);
  const mark = (
    x: number,
    y: number,
    wide: number,
    high: number,
    tone: number,
    few = 6,
  ) =>
    bead(g, { x: p.x + x * r, y: p.y + y * r }, wide * r, tone, {
      few,
      high: high * r,
    });
  mark(0, 0, 1, 1, GOLD.shade, 12);
  // Lit from above: the light sits high on its face.
  mark(0, -0.09, 0.9, 0.9, LEMON, 12);
  mark(-0.2, -0.44, 0.46, 0.36, GOLD.gleam, 12);
  for (const side of [-1, 1]) {
    mark(side * 0.58 + look, 0.36, 0.19, 0.14, BLUSH);
    mark(side * 0.34 + look, 0.1, 0.15, 0.21, GOLD.dark);
    mark(side * 0.34 - 0.04 + look, 0.02, 0.08, 0.08, GOLD.gleam);
  }
  part(
    [
      [look - 0.15, 0.3],
      [look + 0.15, 0.3],
      [look, 0.5],
    ],
    GOLD.dark,
  );
}

/** Sparks that rise from the sun and are gone before they reach a face. */
function sparks(s: AuraStage) {
  for (let i = 0; i < 7; i++) {
    const k = s.reduced ? 0.4 : (s.t / 3400 + i / 7) % 1,
      a = i * 2.4 + 0.5,
      p = spot(s, a, 50, 6 + (Math.sin(a) > 0 ? 18 : 48) * k),
      r = 2.6 * Math.sin(k * Math.PI) ** 0.7;
    if (r < 0.05) continue;
    shape(
      layerAt(s, a),
      put(p, [
        [-r, 0],
        [0, -r * 1.3],
        [r, 0],
        [0, r * 1.3],
      ]),
      i % 2 ? FIRE.core : FIRE.mid,
    );
  }
}

export function drawSolar(s: AuraStage) {
  const turn = turnAt(s);
  body(s.back, s);
  rays(s, turn / 4);
  face(s.back, s);
  if (s.lavish) sparks(s);
  for (const { i, a } of spread(3, turn)) baby(s, i, a);
  if (s.lavish && !s.reduced)
    for (const [i, a] of [1.12, 0.86, 1.6].entries())
      glint(
        s.back,
        spot(s, a * Math.PI, 40, DISC.thick),
        9,
        passing(s.t / 4500 + i / 3, 0.16),
      );
}
