// Draft "the cat paints": his tail is the brush. One stroke of ink swings from
// it over the whole evening sky and down to us, and small cats of ink peel off
// it and run for the lanterns.
//
// Far to near: the paper sky and the ink bleeding into it, the wall and its
// gate, the stroke's far half, the lamp posts, himself, its near half, the cats.
import type { Picture, Poster, Vec } from "../../poster";
import { POOL, string } from "../inkpurr";
import { COLORS, yard } from "../inkpurr/scene";
import { runningCat } from "./cats";
import { along, paintStroke, splatter } from "./stroke";

/** The yard's own colors, in the last light of the day. */
const EVENING = [
  ["MIST = vec3(0.60, 0.58, 0.98)", "MIST = vec3(1.16, 0.98, 0.84)"],
  ["PLASTER = vec3(0.42, 0.34, 0.62)", "PLASTER = vec3(0.66, 0.54, 0.62)"],
  ["TILE = vec3(0.20, 0.17, 0.40)", "TILE = vec3(0.25, 0.20, 0.40)"],
  ["HAZE = vec3(0.38, 0.33, 0.78)", "HAZE = vec3(0.98, 0.86, 0.72)"],
].reduce((all, [night, evening]) => {
  if (!all.includes(night))
    throw new Error(`Inkpurr's evening: the yard has no color ${night}`);
  return all.replace(night, evening);
}, COLORS);
const PAPER_SKY = /* glsl */ `
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05);
  vec3 c = mix(vec3(1.0, 0.80, 0.60), vec3(0.98, 0.92, 0.80), smoothstep(0.0, 0.55, at.y));
  c *= 0.965 + 0.05 * noise2(at * vec2(60.0, 220.0)) + 0.03 * noise2(at * vec2(240.0, 50.0));
  // Hills, as one wash of thin ink each.
  for (float i = 0.0; i < 3.0; i++) {
    float ridge = 0.10 - 0.05 * i + 0.17 * noise2(vec2(at.x * (2.6 + i * 1.5) + i * 7.0, i)), y = ridge - at.y;
    c = mix(c, mix(vec3(0.72, 0.58, 0.70), vec3(0.42, 0.33, 0.58), i * 0.5), smoothstep(-0.003, 0.004, y) * (0.80 - 0.55 * smoothstep(0.0, 0.16, y)));
  }
  // The night bleeds in from above, darkest at its very edge as ink dries.
  float bleeds = at.y + 0.22 * (fbm2(at * 3.6 + 2.0) - 0.5) + 0.07 * (fbm2(at * 15.0) - 0.5) - 0.60 + 0.38 * at.x * at.x + 0.10 * at.x;
  float wash = smoothstep(0.0, 0.015, bleeds); c = mix(c, mix(vec3(0.38, 0.29, 0.62), vec3(0.15, 0.10, 0.36), smoothstep(0.0, 0.30, bleeds)), wash * 0.90);
  return mix(c, vec3(0.20, 0.13, 0.42), 0.5 * wash * smoothstep(0.02, 0.0, abs(bleeds - 0.012)));
}
`;
const LIT = /* glsl */ `
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float key = stepped(dot(n, normalize(vec3(0.45, 0.62, 0.55))) * 0.5 + 0.52, 6.0), rim = pow(1.0 - n.z, 1.5);
  vec3 c = own * mix(vec3(0.82, 0.72, 0.94), vec3(1.22, 1.10, 0.98), key);
  c += vec3(1.0, 0.76, 0.50) * rim * clamp(n.x * 0.7 + n.y * 0.7 + 0.1, 0.0, 1.0) * 0.70;
  return mix(c, own * 1.16, shines);
}
`;
/** His moon on his cutout: where the stroke leaves it. */
const BRUSH = [0.085, 0.09] as const;
/** The stroke from there on: places on the picture (of its size), half its width (of its height). */
const SWINGS = [
  [0.115, 0.13, 0.035],
  [0.24, 0.045, 0.085],
  [0.45, 0.075, 0.12],
  [0.66, 0.155, 0.085],
  [0.83, 0.13, 0.075],
  [0.935, 0.31, 0.13],
  [0.88, 0.62, 0.17],
  [0.7, 0.84, 0.19],
  [0.44, 0.945, 0.17],
  [0.17, 0.95, 0.15],
  [-0.08, 0.86, 0.12],
] as const;
/** Up to here it is behind him, from here before him. */
const TURNS = 0.5;
/** Cats off it: where, how large (of the picture's height), how they lean, which way they run. */
const CATS = [
  [0.815, 0.335, 0.062, -0.5, -1],
  [0.735, 0.47, 0.078, -0.12, -1],
  [0.8, 0.66, 0.095, -0.2, -1],
  [0.13, 0.74, 0.1, -0.25, -1],
] as const;
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 3.2, -13], to: [0, 3.9, 0], tall: 42, roll: 0 },
  bosses: [
    {
      pose: "ink-paint",
      at: [-1.6, 0, 1],
      tall: 7.0,
      tilt: 0,
      stands: { floor: 0, foot: POOL },
    },
  ],
  places: { gate: [2.6, 5.05, 18] },
};
const swung = (c: CanvasRenderingContext2D, from: { x: number; y: number }) => {
  const { width, height } = c.canvas;
  return along([
    { ...from, r: height * 0.02 },
    ...SWINGS.map(([x, y, r]) => ({
      x: x * width,
      y: y * height,
      r: r * height * 0.62,
    })),
  ]);
};
export const PAINTS: Poster = {
  boss: "gloomshade",
  scene: yard({
    posts: 3,
    hung: 4,
    pots: 1,
    colors: EVENING,
    beyond: PAPER_SKY,
  }),
  bossLight: LIT,
  uniforms({ places }) {
    const knots = [
      string([-15, 11, 12], [2, 11.4, 17.2], 1.4),
      string([2, 11.4, 17.2], [17, 11, 12], 1.4),
    ];
    return {
      uAir: 40,
      uGate: [...places.gate, 4.9],
      uPosts: [
        [-7.0, 1.6, 3.4, 1],
        [4.6, 4.2, 3.2, 1],
        [8.6, 11, 3.4, 1],
      ],
      uHung: knots
        .flatMap((line) => line.slice(1, -1))
        .map(([x, y, z]) => [x, y - 0.72, z, 1]),
      uKnots: knots.flat() as Vec[],
      uPots: [[0, 40, 0.5, 0]],
    };
  },
  pictures: { hero: HERO },
  under(c, _picture, see, on) {
    paintStroke(c, swung(c, see(on(0, ...BRUSH))), { to: TURNS, dries: 0.7 });
  },
  over(c, _picture, see, on) {
    const { width, height } = c.canvas;
    const spots = swung(c, see(on(0, ...BRUSH)));
    splatter(c, spots, 0.42, 0.7);
    paintStroke(c, spots, { from: TURNS, dries: 0.7 });
    for (const [x, y, size, lean, way] of CATS)
      runningCat(c, { x: x * width, y: y * height }, size * height, lean, way);
  },
};
