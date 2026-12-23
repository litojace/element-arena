import { mix } from "../fx-timing";
import {
  cutAt,
  dot,
  flatRing,
  floorShade,
  glow,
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
} from "./aura-kit";
import {
  loft,
  slab,
  solidFaces,
  solidInk,
  standAt,
  type Matter,
  type Solid,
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
const SKIRT = { shade: 0x5b45a6, base: 0x8a6fe0 };
/** How thick the platform is, and where its gold rim lies. */
const FLOOR = { r: 56, rim: 51.5, hub: 27, thick: 6, stripes: 18 };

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
const PONY = {
  body: loft(
    [
      [-9, -3, 1.5],
      [-9, 3, 1.5],
      [-9.6, 3, 7],
      [-9.6, -3, 7],
    ],
    [
      [-1, -4.4, 0],
      [-1, 4.4, 0],
      [-1, 4.4, 8],
      [-1, -4.4, 8],
    ],
    [
      [8, -3.4, 0.6],
      [8, 3.4, 0.6],
      [8.6, 3.4, 9],
      [8.6, -3.4, 9],
    ],
  ),
  neck: slab(
    [
      [3.4, 6],
      [9, 3.5],
      [13, 13],
      [7.4, 16.5],
    ],
    2.4,
  ),
  head: slab(
    [
      [7, 13.4],
      [16.4, 9.4],
      [18, 12.4],
      [11.6, 18.4],
      [8, 17.4],
    ],
    2.6,
  ),
  mane: slab(
    [
      [1.6, 7.6],
      [5, 7.4],
      [9, 16],
      [10.4, 20],
      [6, 18.4],
    ],
    1.6,
  ),
  tail: slab(
    [
      [-9, 7.4],
      [-9, 4],
      [-14.6, -2.6],
      [-17, 0.6],
      [-14, 7],
    ],
    1.6,
  ),
  /** Fore and hind, one of each to a side. */
  legs: [
    [
      [5, 2.4],
      [9, 2.4],
      [14.4, -2.6],
      [12, -5],
    ],
    [
      [4, 1.6],
      [8, 1.6],
      [7.4, -7.4],
      [4.8, -7.4],
    ],
    [
      [-9, 3],
      [-5, 2],
      [-10.4, -6],
      [-13, -4.4],
    ],
    [
      [-7, 2],
      [-3, 1.6],
      [-3.4, -7.4],
      [-6, -7],
    ],
  ].map((leg, i) =>
    slab(leg as unknown as [number, number][], 1.3, i % 2 ? 2 : -2),
  ),
  saddle: slab(
    [
      [-4.6, 3.4],
      [2.4, 3.4],
      [3.4, 9.4],
      [-5.4, 9.4],
    ],
    4.8,
  ),
} satisfies Record<string, Solid | Solid[]>;

const POLE = 0.8;
function pony(s: AuraStage, i: number, a: number) {
  const g = layerAt(s, a),
    near = (nearness(a) + 1) / 2,
    k = mix(1.04, 1, near) * passerSize(s),
    // Each rides up and down in its own time.
    up = 9 + 3.4 * swing(s, 3000, i / 3),
    on = standAt(s, a, 43.5, FLOOR.thick + up * k, k),
    foot = spot(s, a, 43.5, FLOOR.thick),
    top = foot.y - mix(46, 30, near) * k,
    pole = (from: number, to: number) => {
      const bar = (x0: number, x1: number, color: number) =>
        strip(
          g,
          [
            { x: foot.x + x0 * k, y: from },
            { x: foot.x + x0 * k, y: to },
          ],
          [
            { x: foot.x + x1 * k, y: from },
            { x: foot.x + x1 * k, y: to },
          ],
          color,
        );
      bar(-2.3, 2.3, GOLD.ink);
      bar(-POLE - 0.4, POLE + 0.4, GOLD.base);
      bar(-POLE - 0.4, -0.2, GOLD.lit);
    };
  const { coat, hair, saddle } = PONIES[i],
    { body, neck, head, mane, tail, legs } = PONY,
    away = Math.cos(a) < 0,
    // What stands farther from the camera first.
    parts: [Solid, Matter][] = [
      [tail, hair],
      [body, coat],
      [PONY.saddle, saddle],
      [mane, hair],
      [neck, coat],
      [head, coat],
    ];
  if (away) parts.reverse();
  // Under it, then over its back.
  pole(foot.y, on.at([0, 0, 0]).y);
  for (const leg of legs) solidInk(g, on, leg, INK, 1);
  for (const [part] of parts) solidInk(g, on, part, INK, 1.2);
  for (const leg of legs) solidFaces(g, on, leg, coat);
  for (const [part, m] of parts) solidFaces(g, on, part, m);
  if (Math.abs(Math.sin(a)) > 0.25 || !away) {
    const side = Math.sin(a) > 0 ? 2.8 : -2.8;
    dot(g, on.at([12, side, 14.8]), 1.2 * k, INK);
  }
  pole(on.at([0, 0, 9]).y, top);
  dot(g, { x: foot.x, y: top }, 3.4 * k, GOLD.ink);
  dot(g, { x: foot.x, y: top }, 2.3 * k, GOLD.base);
  dot(g, { x: foot.x - 0.7 * k, y: top - 0.7 * k }, 1 * k, GOLD.lit);
}

/** The platform's skirt, seen under its near edge, and its rim. */
const platform = still((g, s) => {
  const { r, rim, hub, thick } = FLOOR,
    side = (h: number, out = r) =>
      line((a) => spot(s, a, out, h), 0, Math.PI, 14);
  floorShade(s, r, 0.42);
  strip(g, side(-1.6, r + 1), side(thick, r + 1), INK);
  strip(g, side(-0.4), side(thick), SKIRT.base);
  strip(g, side(-0.4), side(1.6), SKIRT.shade);
  flatRing(g, s, [rim + 3, r + 1.2], thick, INK, { n: 26 });
  flatRing(g, s, [rim - 0.4, r], thick, GOLD.base, { n: 26 });
  flatRing(g, s, [rim + 1.6, r - 0.4], thick, GOLD.lit, {
    from: 0.95 * Math.PI,
    to: 1.7 * Math.PI,
    n: 9,
  });
  shape(
    g,
    line((a) => spot(s, a, hub + 0.4, thick), 0, TAU, 18).slice(1),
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
const LAMPS = 16;
function lamps(g: G, s: AuraStage, turn: number) {
  for (let i = 0; i < LAMPS; i++) {
    const a = turn + ((i + 0.5) / LAMPS) * TAU;
    // Only those on the near side hang where they can be seen.
    if (Math.sin(a) < 0.08) continue;
    const p = spot(s, a, FLOOR.r + 0.6, FLOOR.thick * 0.44),
      lit = 0.5 + 0.5 * swing(s, 2400, i / 4);
    if (s.lavish) glow(g, p, 6, 0xffe2a0, 0.5 * lit);
    dot(g, p, 2, 0xffc46a);
    dot(g, p, 1.5, 0xfffbe0, 0.35 + 0.65 * lit);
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
