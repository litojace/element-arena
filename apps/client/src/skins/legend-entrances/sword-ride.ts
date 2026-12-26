import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, life, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { faded } from "../signature/pens";
import {
  billow,
  contactShadow,
  ribbon,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import { drawJadeSword, type Flight } from "./jade-sword";

/**
 * Hua Yun's entrance: the fighter arrives on a flying sword of jade. It
 * swings in out of the distance on a train of curled clouds and levels out
 * under their feet; the seven stars in its blade light from the hilt to the
 * tip, two crescents of its light rise off its edge; and it is off again.
 *
 * Seconds: under the feet by 0.52, its stars lit 0.62 to 1.06, the crescents
 * out by 1.4, away from 1.56, a speck by 2.1; the clouds go with it.
 */
const LENGTH = 2.35;
const HERE = 0.52;
const LIT = [0.62, 1.06] as const;
const GOES = 1.56;
const CLOUD = {
  ink: 0x4f8f92,
  base: 0xf4fffa,
  shade: 0xbfe6dc,
  curl: 0x5fb3a4,
};

/** Where the sword is: far off at the right, here, far off at the left. */
function flightAt(t: number): Flight {
  const came = easeOut(span(t, 0, HERE)),
    left = 1 - came,
    goes = span(t, GOES, 2.12),
    away = easeIn(goes),
    dip = 3.5 * life(t, HERE - 0.1, HERE, HERE + 0.04, HERE + 0.3);
  return {
    at: {
      x: 3 + 82 * left - 84 * away,
      y:
        -1 -
        84 * left ** 1.5 +
        dip +
        1.6 * Math.sin(t * 5) * came +
        4 * Math.sin(Math.PI * goes) -
        92 * away,
    },
    size: mix(0.12, 1, came) * mix(1, 0.1, away ** 0.7),
    tilt: -0.55 * Math.sin(Math.PI * came) * left + 0.5 * away - 0.012,
  };
}

/** An auspicious cloud: round heads, each with its curl. */
function cloud(
  g: G,
  s: Stage,
  at: Pt,
  size: number,
  seed: number,
  way: number,
  t: number,
  plain: boolean,
) {
  if (size <= 0.04) return;
  const heads = [
      [0, 0, 15, 12],
      [-14, 4, 12, 9],
      [15, 5, 11, 8],
      [31, 8, 8, 5],
    ],
    round = (i: number, grow: number, dy = 0) => {
      const [x, y, w, h] = heads[i];
      return billow(w * size + grow, h * size + grow, seed + i, {
        roll: t * 0.8,
        rough: 0.05,
        n: plain ? 14 : 24,
      }).map((p) =>
        s.at({ x: at.x + way * x * size + p.x, y: at.y + y * size + p.y + dy }),
      );
    };
  g.fillStyle(CLOUD.ink);
  for (let i = 0; i < heads.length; i++) g.fillPoints(round(i, 1.6), true);
  g.fillStyle(CLOUD.shade);
  for (let i = 0; i < heads.length; i++) g.fillPoints(round(i, 0), true);
  g.fillStyle(CLOUD.base);
  for (let i = 0; i < heads.length; i++)
    g.fillPoints(round(i, -1.8 * size, -1.8 * size), true);
  // The curl drawn into each head, as on old silk.
  g.lineStyle(1.8 * s.u * size, CLOUD.curl);
  for (const i of plain ? [0] : [0, 1, 2]) {
    const [x, y, w, h] = heads[i];
    g.strokePoints(
      Array.from({ length: 13 }, (_, j) => {
        const k = j / 12,
          a = Math.PI * 0.9 + k * TAU * 0.92,
          r = 0.66 * (1 - 0.74 * k);
        return s.at({
          x: at.x + way * (x + Math.cos(a) * w * r) * size,
          y: at.y + (y - 1.4 + Math.sin(a) * h * r) * size,
        });
      }),
    );
  }
}
/** The clouds it rides on: where each is once it is here, and how big. */
const TRAIN = [
  { x: 96, y: -46, size: 0.86, way: 1, seed: 3 },
  { x: -90, y: -40, size: 0.8, way: -1, seed: 7 },
  { x: 102, y: -14, size: 1, way: 1, seed: 1 },
  { x: -100, y: -13, size: 0.98, way: -1, seed: 5 },
  { x: 82, y: 6, size: 1.06, way: 1, seed: 9 },
  { x: -48, y: 6, size: 1.06, way: -1, seed: 11 },
];
function clouds(g: G, s: Stage, t: number, far: boolean, plain: boolean) {
  for (const [i, c] of TRAIN.entries()) {
    if (i < 4 !== far) continue;
    const k = easeOut(span(t, 0.12 + 0.05 * i, HERE + 0.06 * i)),
      off = smoothstep(GOES + 0.05 * i, 2.05 + 0.04 * i, t),
      from = flightAt(0.1);
    cloud(
      faded(g, 1 - smoothstep(0.55, 1, off)),
      s,
      {
        x: mix(from.at.x, c.x, k) - 24 * easeIn(off),
        y: mix(from.at.y, c.y, k) + 1.5 * Math.sin(t * 3 + i) - 5 * off,
      },
      c.size * k * (1 - 0.6 * off),
      c.seed,
      c.way,
      t,
      plain,
    );
  }
}

/** Light cut loose from the edge: a crescent off to each side, rising. */
function crescents(g: G, s: Stage, t: number, plain: boolean) {
  for (const way of [-1, 1])
    for (const lane of plain ? [0] : [0, 1]) {
      const from = LIT[1] - 0.06 + 0.12 * lane,
        k = span(t, from, from + 0.5);
      if (k <= 0 || k >= 1) continue;
      const out = easeOut(k),
        a = life(k, 0, 0.18, 0.5, 1),
        r = mix(30, 84, out) * (1 - 0.22 * lane),
        line = Array.from({ length: 15 }, (_, i) => {
          const b = mix(-0.25, 1.12, i / 14);
          return s.at({
            x: way * (26 + Math.cos(b) * r * 1.22),
            y: -10 - Math.sin(b) * r * 1.02,
          });
        }),
        wide = (w: number) =>
          ribbon(line, (q) => w * s.u * Math.sin(Math.PI * q) ** 1.3);
      g.fillStyle(0x49cfa8, 0.4 * a).fillPoints(wide(11), true);
      g.fillStyle(0xa6f7dc, 0.8 * a).fillPoints(wide(6.4), true);
      g.fillStyle(0xffffff, a).fillPoints(wide(2.8), true);
    }
}

export const SWORD_RIDE: DrawnEntrance = {
  length: LENGTH,
  still: 1.22,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      fly = flightAt(t),
      seen = 1 - smoothstep(1.98, 2.12, t),
      here = life(t, 0.3, HERE, GOES, GOES + 0.25);
    softPool(
      under,
      s,
      { x: 0, y: 1, w: 226, flat },
      0x6fe0ba,
      0.5 * life(t, 0.4, LIT[1], GOES, 2.2),
      plain ? 5 : 11,
    );
    contactShadow(under, s, { x: 0, y: 6, w: 150 }, 0.6 * here);
    clouds(under, s, t, true, plain);
    crescents(under, s, t, plain);
    if (seen > 0)
      drawJadeSword(faded(under, seen), s, fly, t, 7 * span(t, ...LIT), plain);
    clouds(under, s, t, false, plain);
  },
};
