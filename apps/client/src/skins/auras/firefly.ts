import { hash, mix } from "../fx-timing";
import {
  flatRing,
  floorShade,
  circle,
  glow,
  HALVES,
  layerAt,
  nearness,
  put,
  passerSize,
  shape,
  spot,
  spread,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { still } from "./still-part";

/**
 * Firefly (Rare): a ring of meadow grass and little mushrooms on a summer
 * evening, and four big fireflies that drift round over it, their lamps
 * swelling and dimming in turn.
 */
const GRASS = {
  ink: 0x17382b,
  dark: 0x2b6a43,
  base: 0x4b9a4d,
  lit: 0x9bd35e,
};
const CAP = { ink: 0x5d2412, shade: 0xd9743a, base: 0xf59c4c, lit: 0xffd08a };
const STEM = { ink: 0x5b4636, base: 0xf7ead0 };
const LAMP = { edge: 0x8fae1c, base: 0xe9ff6a, heart: 0xffffe2 };
const BUG = { ink: 0x2b1a10, base: 0x6b3f22, head: 0xc2542e };
const WING = 0xe4fbff;
/** How far out the meadow grows, from and to. */
const MEADOW = [41, 55] as const;

function tuft(g: G, p: Pt, tall: number, seed: number) {
  const lean = (hash(seed) - 0.5) * 5,
    blade = (x: number, dx: number, h: number, w: number, color: number) =>
      shape(
        g,
        put(p, [
          [x - w, 0.6],
          [x + w, 0.6],
          [x + dx + lean, -tall * h],
        ]),
        color,
      );
  blade(-0.4, 0, 1.12, 4.4, GRASS.ink);
  blade(-2.6, -5, 0.8, 1.9, GRASS.dark);
  blade(-1, -1.6, 0.96, 1.7, GRASS.base);
  blade(1.6, 2.2, 0.84, 1.4, GRASS.lit);
}
function mushroom(g: G, p: Pt, k: number) {
  const cap = (by: number): [number, number][] => [
    [-6.4 - by, -5.6 + by],
    [-5.6 - by, -9.2],
    [-2.8, -12 - by],
    [2.8, -12 - by],
    [5.6 + by, -9.2],
    [6.4 + by, -5.6 + by],
  ];
  const stem = (by: number): [number, number][] => [
    [-1.9 - by, -6],
    [1.9 + by, -6],
    [2.5 + by, 0.4 + by],
    [-2.5 - by, 0.4 + by],
  ];
  shape(g, put(p, stem(1.1), k), STEM.ink);
  shape(g, put(p, stem(0), k), STEM.base);
  shape(g, put(p, cap(1.2), k), CAP.ink);
  shape(g, put(p, cap(0), k), CAP.base);
  shape(
    g,
    put(
      p,
      [
        [1.6, -5.6],
        [3.4, -11.4],
        [5.6, -9.2],
        [6.4, -5.6],
      ],
      k,
    ),
    CAP.shade,
  );
  for (const [x, y, w] of [
    [-3, -9.3, 1.5],
    [1, -7.6, 1.2],
  ])
    shape(
      g,
      put(
        p,
        [
          [x - w, y],
          [x, y - w * 0.8],
          [x + w, y],
          [x, y + w * 0.8],
        ],
        k,
      ),
      0xfff3da,
    );
}

const TUFTS = 30;
const MUSHROOMS = [
  { a: 0.14, r: 50, k: 1 },
  { a: 0.2, r: 45, k: 0.68 },
  { a: 0.42, r: 51, k: 0.85 },
  { a: 0.6, r: 49, k: 1.2 },
  { a: 0.66, r: 44, k: 0.8 },
  { a: 0.93, r: 51, k: 1.05 },
];
/** What grows on one half, the farthest first. */
function drawMeadow(g: G, s: AuraStage, near: boolean) {
  const grown = [
    ...Array.from({ length: TUFTS }, (_, i) => ({
      a: (i + 0.5 * hash(i + 9)) / TUFTS,
      r: mix(...MEADOW, hash(i * 2 + 3)),
      k: 0,
    })),
    ...MUSHROOMS,
  ]
    .map((p, i) => ({ ...p, a: p.a * TAU, i }))
    .filter(({ a }) => nearness(a) > 0 === near)
    .sort((p, q) => nearness(p.a) * p.r - nearness(q.a) * q.r);
  for (const { a, r, k, i } of grown) {
    const p = spot(s, a, r);
    if (k) mushroom(g, p, k);
    // Taller behind, where it stands clear of the fighter.
    else tuft(g, p, mix(17, 9, (nearness(a) + 1) / 2) + 3 * hash(i), i);
  }
}
const ground = still((g, s) => {
  const [from, to] = MEADOW;
  floorShade(s, to + 3);
  flatRing(g, s, [to - 0.4, to + 2], 0, GRASS.ink);
  flatRing(g, s, [from - 1, from + 0.4], 0, GRASS.ink, { n: 18 });
  flatRing(g, s, [from, to + 0.8], 0.6, GRASS.dark, { n: 18 });
});
const MEADOWS = HALVES.map(({ near }) => ({
  near,
  draw: still((g, s) => drawMeadow(g, s, near)),
}));

const ROUND = { small: circle(6), large: circle(8) };
/** An oval round `p`, its long half `long` along the unit way (ux, uy). */
const oval = (
  p: Pt,
  [ux, uy]: readonly [number, number],
  long: number,
  wide: number,
  of = ROUND.small,
): Pt[] =>
  of.map((c) => {
    const x = c.x * long,
      y = c.y * wide;
    return { x: p.x + x * ux - y * uy, y: p.y + x * uy + y * ux };
  });

function firefly(s: AuraStage, i: number, a: number) {
  const g = layerAt(s, a),
    near = (nearness(a) + 1) / 2,
    size = passerSize(s),
    // Up beside the shoulders behind the fighter, over the grass in front.
    h = mix(50, 22 * size - 7, near) + 3 * swing(s, 2300, i * 0.31),
    p = spot(s, a, 51, h),
    lamp = 0.62 + 0.38 * swing(s, 2800, i * 0.27),
    // It flies along the ring: sideways in front, away from us at the side.
    ahead = [-Math.sin(a), Math.cos(a) * s.flat] as const,
    far = Math.hypot(...ahead),
    way = [ahead[0] / far, ahead[1] / far - 0.25] as const,
    long = 0.55 + 0.45 * far,
    on = (d: number): Pt => ({
      x: p.x + way[0] * d * long * size,
      y: p.y + way[1] * d * long * size,
    }),
    part = (
      at: Pt,
      way: Parameters<typeof oval>[1],
      r: number,
      w: number,
      of?: Pt[],
    ) => oval(at, way, r * size, w * size, of),
    tail = on(-5);
  glow(g, tail, (s.lavish ? 15 : 10) * size, LAMP.base, 0.55 * lamp);
  // Its light on the grass below.
  if (s.lavish)
    shape(
      g,
      oval(spot(s, a, 49, 2), [1, 0], 12, 12 * Math.max(0.3, s.flat)),
      LAMP.base,
      0.22 * lamp,
    );
  const wing = (side: number) => {
    const beat = s.reduced ? 0.4 : Math.sin(s.t / 90 + i),
      up = 0.85 + 0.3 * beat,
      root = on(1.5),
      tip = [side * 0.5 - way[0] * 0.55, -up] as const,
      l = Math.hypot(...tip),
      u = [tip[0] / l, tip[1] / l] as const,
      middle = { x: root.x + u[0] * 7 * size, y: root.y + u[1] * 7 * size };
    shape(g, part(middle, u, 8.4, 3.9), BUG.ink, 0.75);
    shape(g, part(middle, u, 7.4, 2.9), WING, 0.92);
  };
  wing(1);
  shape(g, part(tail, way, 6.6 * long + 1.2, 5.4, ROUND.large), BUG.ink);
  shape(g, part(tail, way, 5.6 * long + 1, 4.3, ROUND.large), LAMP.edge);
  shape(g, part(tail, way, 5 * long + 0.8, 3.7, ROUND.large), LAMP.base, lamp);
  shape(g, part(on(-5.6), way, 2.6 * long, 1.8), LAMP.heart, lamp);
  shape(g, part(on(2.6), way, 5.2 * long, 4.2), BUG.ink);
  shape(g, part(on(2.6), way, 4.2 * long, 3.1), BUG.base);
  shape(g, part(on(7.4), way, 3.2, 3), BUG.ink);
  shape(g, part(on(7.4), way, 2.2, 2), BUG.head);
  wing(-1);
}
export function drawFirefly(s: AuraStage) {
  ground(s.back, s);
  for (const { near, draw } of MEADOWS) draw(near ? s.front : s.back, s);
  for (const { i, a } of spread(4, turnAt(s) + 0.5)) firefly(s, i, a);
}
