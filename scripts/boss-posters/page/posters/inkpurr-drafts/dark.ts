// Draft "watching in the dark": close and from ahead, up over his rim with both
// paws hooked on it, lit from below by the last paper lantern. Behind him pairs
// of eyes open in the dark pots.
//
// Far to near: the wall, its gate, dead lanterns, the pots, his pool and pot,
// himself, the lantern.
import type { Picture, Poster, Vec } from "../../poster";
import { POOL, string } from "../inkpurr";
import { yard } from "../inkpurr/scene";
import { OWN_LIGHT } from "./night";

/** The pots behind him: x, z, how large, how far the lid is up. */
const POTS = [
  [-3.9, 3.2, 1.05, 0.42],
  [4.2, 3.6, 1.05, 0.34],
  [-7.2, 6.4, 1.15, 0.3],
  [7.4, 6.2, 1.15, 0.44],
  [-3.0, 8.6, 1.1, 0.4],
  [3.4, 8.8, 1.1, 0.28],
  [-11, 9, 1.2, 0.4],
  [11.2, 9, 1.2, 0.4],
] as const;
const GATE: Vec = [0, 5.4, 11];
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 2.3, -10], to: [0.15, 3.2, 0], tall: 44, roll: 2 },
  bosses: [
    {
      pose: "ink-stalk",
      at: [-0.1, 0, 0],
      tall: 7.2,
      tilt: 0,
      stands: { floor: 0, foot: POOL },
    },
  ],
  places: { lantern: [2.35, 0.86, -2.5] },
};
/** Lantern light from below and in front; the dark takes the rest. */
const LIT = /* glsl */ `${OWN_LIGHT}
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float from = stepped(clamp(dot(n, normalize(vec3(0.16, -0.72, 0.62))) * 0.62 + 0.40, 0.0, 1.0), 7.0), near_ = smoothstep(1.02, 0.02, uv.y);
  vec3 c = own * (vec3(0.30, 0.25, 0.52) + vec3(1.75, 1.02, 0.46) * from * (0.22 + 0.95 * near_));
  float rim = pow(1.0 - n.z, 1.5);
  c += vec3(1.0, 0.52, 0.16) * rim * clamp(-n.y * 0.9 + 0.15, 0.0, 1.0) * (0.25 + 0.75 * near_) * 0.85;
  c += vec3(0.36, 0.30, 0.80) * rim * clamp(n.y, 0.0, 1.0) * 0.55;
  return mix(c, own * 1.12, max(shines * 0.8, golden(own) * step(0.42, uv.y)));
}
`;
export const DARK: Poster = {
  boss: "gloomshade",
  scene: yard({ posts: 2, hung: 5, pots: POTS.length }),
  bossLight: LIT,
  uniforms({ places }) {
    const knots = [
      string([-12, 10.4, 7], [0, 10.6, 9.5], 1),
      string([0, 10.6, 9.5], [12, 10.4, 7], 1),
    ];
    return {
      uAir: 30,
      uDark: 0.66,
      uGate: [...GATE, 4.6],
      uPosts: [
        [-6.4, 2.2, 3.7, 0],
        [6.9, 1.6, 3.7, 0],
      ],
      uHung: [
        [...places.lantern, 1],
        ...knots
          .flatMap((line) => line.slice(1, -1))
          .map(([x, y, z]) => [x + 0.42, y - 0.59, z, 0]),
      ],
      uKnots: knots.flat(),
      uPots: POTS,
    };
  },
  pictures: { hero: HERO },
};
