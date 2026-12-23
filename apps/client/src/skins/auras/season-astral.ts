import { lerpColor, mix } from "../fx-timing";
import {
  cutAt,
  flatRing,
  floorShade,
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
} from "./aura-kit";
import {
  slab,
  solidFaces,
  solidInk,
  standAt,
  type Corner3,
  type Matter,
} from "./solid";
import { posed } from "./posed";
import { bead, corners } from "./round";
import { still } from "./still-part";
import { turning, type Band } from "./turning-part";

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
/** How thick the platform is, and where its gold rim, its hub and its ponies
 *  are. */
const FLOOR = {
  r: 52,
  rim: 47.9,
  hub: 26,
  ponies: 41.5,
  thick: 6,
  stripes: 16,
};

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
      [3.8, 8.4],
      [8.6, 6],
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
  MANE: Limb = [[4.6, 0, 10], [8.6, 0, 18.4], 2.6];
/** Pony `i` at angle `a`, its belly's middle on the stage's. */
const gallop = ({ coat, hair, saddle }: Pony) =>
  posed((g, s, a, k) => {
    const on = standAt(s, a, k);
    const limb = ([root, end, wide]: Limb, grow: number, color: number) => {
      const [p, q] = [on.at(root), on.at(end)],
        long = Math.hypot(q.x - p.x, q.y - p.y) || 1,
        [ux, uy] = [(q.x - p.x) / long, (q.y - p.y) / long],
        past = grow * k,
        edge = (side: number) => {
          const w = (wide * k + past) * side;
          return [
            { x: p.x - uy * w, y: p.y + ux * w },
            { x: q.x - uy * w + ux * past, y: q.y + ux * w + uy * past },
          ];
        };
      strip(g, edge(1), edge(-1), color);
    };
    for (const part of [...LEGS, TAIL, MANE]) limb(part, 1.1, INK);
    for (const part of [BODY, NECK, HEAD]) solidInk(g, on, part, INK, 1.2 * k);
    for (const [n, leg] of LEGS.entries())
      limb(leg, 0, n < 2 ? coat.shade : coat.base);
    limb(TAIL, 0, hair.base);
    solidFaces(g, on, BODY, coat);
    solidFaces(g, on, SADDLE, saddle);
    // Its neck stands up out of its back: over it from every side.
    limb(MANE, 0, hair.base);
    solidFaces(g, on, NECK, coat);
    solidFaces(g, on, HEAD, coat);
    // An eye on each cheek, that comes and goes softly as it turns.
    for (const cheek of [-1, 1]) {
      const seen = cheek * Math.sin(a) + 0.45 * Math.cos(a),
        r = 1.3 * k * Math.min(1, seen / 0.35);
      if (r > 0.05) bead(g, on.at([12, cheek * 2.8, 14.4]), r, INK);
    }
  });
const HERD = PONIES.map(gallop);

/** A length of golden pole that stands at `x`. */
function pole(g: G, x: number, from: number, to: number, k: number) {
  for (const [half, color] of [
    [2.4, GOLD.ink],
    [1.3, GOLD.base],
  ]) {
    const [left, right] = [-half, half].map((by) =>
      [from, to].map((y) => ({ x: x + by * k, y })),
    );
    strip(g, left, right, color);
  }
}
function pony(s: AuraStage, i: number, a: number) {
  const g = layerAt(s, a),
    near = (nearness(a) + 1) / 2,
    k = mix(1.14, 0.91, near) * passerSize(s) ** 1.4,
    foot = spot(s, a, FLOOR.ponies, FLOOR.thick),
    // Each rides up and down in its own time.
    up = mix(10, 6.5, near) + 3.2 * swing(s, 3000, i / 3),
    belly = { x: foot.x, y: foot.y - up * k },
    top = { x: foot.x, y: foot.y - mix(46, 30, near) * k };
  pole(g, foot.x, foot.y, belly.y, k);
  HERD[i](g, s, belly, a, k);
  pole(g, foot.x, belly.y - 9 * k, top.y, k);
  bead(g, top, 3.6 * k, GOLD.ink);
  bead(g, top, 2.4 * k, GOLD.lit);
}

/** The platform's skirt, seen under its near edge, and its rim. */
const platform = still((g, s) => {
  const { r, rim, hub, thick } = FLOOR,
    side = (h: number, out = r) =>
      line((a) => spot(s, a, out, h), -0.02, Math.PI + 0.02, corners(g, 10));
  floorShade(s, r, 0.42);
  strip(g, side(-1.8, r + 1), side(0), INK);
  strip(g, side(-0.4), side(thick), SKIRT);
  flatRing(g, s, [r - 0.6, r + 1.2], thick, INK, { n: corners(g, 20) });
  flatRing(g, s, [rim - 0.4, r], thick, GOLD.base, { n: corners(g, 20) });
  flatRing(g, s, [rim + 1.4, r - 0.6], thick, GOLD.lit, {
    from: 0.95 * Math.PI,
    to: 1.7 * Math.PI,
    n: corners(g, 7),
  });
  shape(
    g,
    line((a) => spot(s, a, hub + 0.4, thick), 0, TAU, corners(g, 16)).slice(1),
    STRIPE.dark,
  );
});
/** The striped floor. */
const stripes = turning(
  [STRIPE.cream, STRIPE.pink].map((color, odd) => ({
    h: FLOOR.thick,
    color,
    bands: Array.from({ length: FLOOR.stripes / 2 }, (_, i): Band => {
      const [a, b] = [0, 1].map(
        (k) => ((2 * i + odd + k) / FLOOR.stripes) * TAU,
      );
      return [
        [cutAt(a, FLOOR.hub), cutAt(b, FLOOR.hub)],
        [cutAt(a, FLOOR.rim), cutAt(b, FLOOR.rim)],
      ];
    }),
  })),
);
const LAMPS = 12;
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
  const turn = turnAt(s);
  platform(s.back, s);
  stripes(s.back, s, turn);
  lamps(s.back, s, turn);
  for (const { i, a } of spread(PONIES.length, turn + 0.9)) pony(s, i, a);
}
