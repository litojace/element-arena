import { lerpColor, mix } from "../fx-timing";
import {
  circle,
  cutAt,
  flatRing,
  floorShade,
  laid,
  layerAt,
  line,
  nearness,
  passerSize,
  shape,
  spot,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import {
  slab,
  solidFaces,
  solidInk,
  standAt,
  type Corner3,
  type Matter,
} from "./solid";
import { still } from "./still-part";

/**
 * Astral Carnival (Epic, a season's): the fighter stands on a carousel. Three
 * ponies ride up and down on golden poles round a striped floor, and the
 * lamps along its edge light up one after another.
 */
const INK = 0x2b1f4d;
const GOLD: Matter = {
  ink: 0x5a3510,
  shade: 0xb9782a,
  base: 0xf2b84b,
  lit: 0xffeeb0,
};
const STRIPE = { pink: 0xff8cc4, cream: 0xfff1e2, dark: 0x4a3a86 };
const SKIRT = 0x7a5fd0;
/** How thick the platform is, and where its gold rim lies. */
const FLOOR = { r: 54, rim: 49.8, hub: 27, thick: 6, stripes: 16 };

interface Pony {
  coat: Matter;
  hair: Matter;
  saddle: Matter;
}
const matter = (
  ink: number,
  shade: number,
  base: number,
  lit: number,
): Matter => ({ ink, shade, base, lit });
const CREAM = matter(INK, 0xcdb9e4, 0xfff3ec, 0xffffff),
  ROSE = matter(INK, 0xd9609c, 0xff8cc4, 0xffc4e2),
  AQUA = matter(INK, 0x3f9db5, 0x7fd8e6, 0xd2f6fb),
  LILAC = matter(INK, 0x7f62d6, 0xb79bff, 0xe2d6ff);
const PONIES: Pony[] = [
  { coat: CREAM, hair: ROSE, saddle: AQUA },
  { coat: AQUA, hair: CREAM, saddle: ROSE },
  { coat: LILAC, hair: GOLD, saddle: ROSE },
];

/** A pony in mid-gallop, `u` the way it goes, its belly at 0. */
const BODY = slab(
    [
      [-8, 0.6],
      [7, 0],
      [9, 4.6],
      [7, 9],
      [-8, 8],
      [-10, 5],
    ],
    3.8,
  ),
  NECK = slab(
    [
      [3.4, 6],
      [9, 4],
      [12.6, 13],
      [7.4, 17],
    ],
    2.4,
  ),
  HEAD = slab(
    [
      [7.6, 13],
      [16.6, 9],
      [18.4, 12.2],
      [10.6, 19],
    ],
    2.7,
  ),
  SADDLE = slab(
    [
      [-4.8, 3],
      [2.6, 3],
      [3.4, 9.6],
      [-5.6, 9.6],
    ],
    4.6,
  );
/** Its thin parts, from root to end: how wide there, on which side. */
type Limb = readonly [root: Corner3, end: Corner3, wide: number];
const LEGS: Limb[] = [
  [[6.4, -2.2, 2.6], [12.6, -2.2, -3.6], 1.5],
  [[-6.4, -2.2, 2.6], [-11.4, -2.2, -5], 1.5],
  [[5.6, 2.2, 2.6], [7, 2.2, -7], 1.5],
  [[-5.6, 2.2, 2.6], [-5, 2.2, -7], 1.5],
];
const TAIL: Limb = [[-9.4, 0, 6.6], [-15.6, 0, -0.6], 2.3],
  MANE: Limb = [[3.6, 0, 7.6], [8.6, 0, 18.4], 2.6];
/** Something round and small enough for six corners. */
const bead = (g: G, p: Pt, r: number, color: number) =>
  shape(
    g,
    SIX.map((c) => ({ x: p.x + c.x * r, y: p.y + c.y * r })),
    color,
  );
const SIX = circle(6);

function pony(s: AuraStage, i: number, a: number) {
  const g = layerAt(s, a),
    near = (nearness(a) + 1) / 2,
    k = mix(1.14, 0.91, near) * passerSize(s) ** 1.4,
    // Each rides up and down in its own time.
    up = mix(10, 6.5, near) + 3.2 * swing(s, 3000, i / 3),
    on = standAt(s, a, 43, FLOOR.thick + up * k, k),
    foot = spot(s, a, 43, FLOOR.thick),
    top = { x: foot.x, y: foot.y - mix(46, 30, near) * k },
    { coat, hair, saddle } = PONIES[i];
  const limb = ([root, end, wide]: Limb, grow: number, color: number) => {
    const [p, q] = [on.at(root), on.at(end)],
      long = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      [ux, uy] = [(q.x - p.x) / long, (q.y - p.y) / long],
      edge = (side: number) => {
        const w = (wide * k + grow) * side;
        return [
          { x: p.x - uy * w, y: p.y + ux * w },
          { x: q.x - uy * w + ux * grow, y: q.y + ux * w + uy * grow },
        ];
      };
    strip(g, edge(1), edge(-1), color);
  };
  const pole = (from: number, to: number) => {
    const bar = (x0: number, x1: number, color: number) => {
      const edge = (x: number) =>
        [from, to].map((y) => ({ x: foot.x + x * k, y }));
      strip(g, edge(x0), edge(x1), color);
    };
    bar(-2.4, 2.4, GOLD.ink);
    bar(-1.3, 1.3, GOLD.base);
  };
  // Under it.
  pole(foot.y, on.at([0, 0, 0]).y);
  for (const leg of LEGS) limb(leg, 1.1, INK);
  limb(TAIL, 1.1, INK);
  limb(MANE, 1.1, INK);
  for (const part of [BODY, NECK, HEAD]) solidInk(g, on, part, INK, 1.2);
  for (const [n, leg] of LEGS.entries())
    limb(leg, 0, n < 2 ? coat.shade : coat.base);
  // Its head is nearer the camera than its tail, or farther.
  const front = () => {
      limb(MANE, 0, hair.base);
      solidFaces(g, on, NECK, coat);
      solidFaces(g, on, HEAD, coat);
    },
    back = () => {
      limb(TAIL, 0, hair.base);
      solidFaces(g, on, BODY, coat);
      solidFaces(g, on, SADDLE, saddle);
    },
    away = Math.cos(a) < 0;
  if (away) front();
  back();
  if (!away) front();
  const side = Math.sin(a);
  if (Math.abs(side) > 0.2 || !away)
    bead(g, on.at([12, side > 0 ? 2.8 : -2.8, 14.4]), 1.3 * k, INK);
  pole(on.at([0, 0, 9]).y, top.y);
  bead(g, top, 3.6 * k, GOLD.ink);
  bead(g, top, 2.4 * k, GOLD.lit);
}

/** The platform's skirt, seen under its near edge, and its rim. */
const platform = still((g, s) => {
  const { r, rim, hub, thick } = FLOOR,
    side = (h: number, out = r) =>
      line((a) => spot(s, a, out, h), -0.02, Math.PI + 0.02, 12);
  floorShade(s, r, 0.42);
  strip(g, side(-1.8, r + 1), side(0), INK);
  strip(g, side(-0.4), side(thick), SKIRT);
  flatRing(g, s, [r - 0.6, r + 1.2], thick, INK, { n: 22 });
  flatRing(g, s, [rim - 0.4, r], thick, GOLD.base, { n: 22 });
  flatRing(g, s, [rim + 1.4, r - 0.6], thick, GOLD.lit, {
    from: 0.95 * Math.PI,
    to: 1.7 * Math.PI,
    n: 7,
  });
  shape(
    g,
    line((a) => spot(s, a, hub + 0.4, thick), 0, TAU, 16).slice(1),
    STRIPE.dark,
  );
});
/** The striped floor, laid flat once. */
const STRIPES = Array.from({ length: FLOOR.stripes }, (_, i) => {
  const [a, b] = [i, i + 1].map((k) => (k / FLOOR.stripes) * TAU);
  return [
    cutAt(a, FLOOR.hub),
    cutAt(b, FLOOR.hub),
    cutAt(b, FLOOR.rim),
    cutAt(a, FLOOR.rim),
  ];
});
const LAMPS = 14;
function lamps(g: G, s: AuraStage, turn: number) {
  for (let i = 0; i < LAMPS; i++) {
    const a = turn + ((i + 0.5) / LAMPS) * TAU,
      // Those on the far side are out of sight.
      seen = Math.min(1, Math.max(0, Math.sin(a) / 0.14));
    if (!seen) continue;
    const p = spot(s, a, FLOOR.r + 0.6, FLOOR.thick * 0.46),
      lit = 0.5 + 0.5 * swing(s, 2400, (i * 2) / LAMPS);
    bead(g, p, 2.3 * seen, lerpColor(0xffa63d, 0xfffbe0, lit));
  }
}

export function drawSeasonAstral(s: AuraStage) {
  const turn = turnAt(s),
    down = laid(s, turn, FLOOR.thick);
  platform(s.back, s);
  STRIPES.forEach((of, i) =>
    shape(s.back, of.map(down), i % 2 ? STRIPE.pink : STRIPE.cream),
  );
  lamps(s.back, s, turn);
  for (const { i, a } of spread(PONIES.length, turn + 0.9)) pony(s, i, a);
}
