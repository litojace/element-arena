import { mix } from "../fx-timing";
import {
  floorShade,
  glint,
  line,
  loop,
  nearness,
  passing,
  shape,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type Pt,
} from "./aura-kit";
import { ride } from "./critter";
import { posed } from "./posed";
import { bead, corners } from "./round";
import {
  loft,
  solidFaces,
  solidInk,
  standAt,
  type Corner3,
  type Matter,
} from "./solid";
import { still } from "./still-part";

/**
 * Spark (Legendary, the Storm Twins' raid): the fighter stands on a puffy
 * storm cloud, and the twins' two bolts, one gold and one ice blue, lie on it
 * and drift round.
 */
const CLOUD = {
  ink: 0x333a68,
  belly: 0x7480be,
  base: 0xb1bcec,
  lit: 0xeef2ff,
};
/** Its puffs, round its edge, and how large each is beside the next. */
const PUFFS = Array.from({ length: 10 }, (_, i) => ({
    a: ((i + 0.2) / 10) * TAU,
    size: [1.2, 0.86, 1.06, 0.8, 1.02][i % 5],
  })).sort((p, q) => nearness(p.a) - nearness(q.a)),
  R = 43;
/** How large the cloud's edge is at angle `a`: lower in front of the feet. */
const edgeAt = (a: number) => mix(19, 11, (nearness(a) + 1) / 2);

const cloud = still((g, s) => {
  floorShade(s, R + 14, 0.5);
  const puffs = PUFFS.map(({ a, size }) => {
      const r = edgeAt(a) * size;
      return { r, p: spot(s, a, R, r * mix(0.3, 0, (nearness(a) + 1) / 2)) };
    }),
    /** Part of a puff's rim, `from` one angle `to` the next, between `r0` and
     *  `r1` of its radius. */
    rim = (
      { r, p }: { r: number; p: Pt },
      [from, to]: readonly [number, number],
      [r0, r1]: readonly [number, number],
      color: number,
    ) => {
      const edge = (out: number) =>
        line(
          (b) => ({
            x: p.x + Math.cos(b) * out * r,
            y: p.y + Math.sin(b) * out * r * 0.86,
          }),
          from,
          to,
          corners(g, 8),
        );
      strip(g, edge(r1), edge(r0), color);
    };
  // Only the outer side of its ink shows.
  for (const puff of puffs) {
    const out = Math.atan2(puff.p.y - s.y + 6, puff.p.x - s.x);
    rim(puff, [out - 2, out + 2], [0.9, 1 + 1.7 / puff.r], CLOUD.ink);
  }
  for (const { r, p } of puffs)
    bead(g, p, r, CLOUD.base, { few: 12, high: r * 0.86 });
  shape(
    g,
    loop(s, () => 44, corners(g, 12), 0.5),
    CLOUD.base,
  );
  for (const puff of puffs) {
    const { r, p } = puff;
    // A dark belly, and the light on its top.
    rim(puff, [0.15, Math.PI - 0.35], [0.66, 1], CLOUD.belly);
    bead(g, { x: p.x - r * 0.16, y: p.y - r * 0.34 }, r * 0.58, CLOUD.lit, {
      few: 8,
      high: r * 0.34,
    });
  }
});

/** A bolt leaning back on the cloud, two blocks that share a side: the same
 *  from everywhere round the ring, so that it always shows its zigzag. */
const block = (corners: readonly (readonly [number, number])[]) =>
  loft(
    ...[0, 4].map((h) =>
      corners.map(([u, v]): Corner3 => [u, v * 1.3 + h * 0.6, h - v * 0.62]),
    ),
  );
const HALF = [
  [22, 2],
  [-4.6, -12],
  [-4.6, 0],
  [4.6, 3],
] as const;
const BOLT = [
  block(HALF),
  // The same again, the other way round.
  block(HALF.map(([u, v]) => [-u, -v] as const)),
];
const TWINS: Matter[] = [
  { ink: 0x7a4708, shade: 0xe0951c, base: 0xffc93c, lit: 0xfff0a8 },
  { ink: 0x1f5c8c, shade: 0x4fb4e6, base: 0x8fe0ff, lit: 0xf0fcff },
];
/** The way they lie: slantwise. */
const LYING = 0.62 * Math.PI;
const bolts = TWINS.map((metal) =>
  posed((g, s, a, k) => {
    const on = standAt(s, a, k, { short: 1, wide: 1 });
    for (const part of BOLT) solidInk(g, on, part, metal.ink, 1.5 * k);
    for (const part of BOLT) solidFaces(g, on, part, metal);
  }),
);

export function drawSpark(s: AuraStage) {
  const turn = turnAt(s);
  cloud(s.back, s);
  for (const [i, bolt] of bolts.entries()) {
    const a = turn + 0.95 + i * Math.PI,
      h =
        edgeAt(a) * mix(0.9, 0.66, (nearness(a) + 1) / 2) +
        0.8 * swing(s, 3600, i / 2),
      { g, p, k } = ride(s, a, R, h, [0.86, 1.05]);
    bolt(g, s, p, LYING, k);
    if (s.lavish && !s.reduced)
      glint(
        g,
        { x: p.x + 5 * k, y: p.y - 5 * k },
        9 * k,
        passing(s.t / 4200 + i / 2, 0.14),
      );
  }
}
