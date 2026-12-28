// Draft "a wave of ink": the yard is flooded, and he rides his pot on the wave
// that rears up behind him, the lanterns he has swept up going out in its crest.
//
// Far to near: the night, the wall and its gate, half drowned, the wave and the
// lanterns in it, himself, the swell before his pot, the spray.
import type { Picture, Poster, Vec } from "../../poster";
import { flung } from "../inkpurr/drops";
import { LIT, yard } from "../inkpurr/scene";

const MORE = /* glsl */ `
/** The hollow of the wave: its middle (x, y), and how wide; then the wave's own round. */
const vec3 HOLLOW = vec3(2.3, 5.0, 5.0), ROUND = vec3(-0.5, 3.7, 7.3);
float swell(vec3 p) { return 0.95 + 0.42 * sin(p.x * 0.55 - p.z * 0.35 + 0.6) + 0.26 * sin(p.x * 1.3 + p.z * 0.9) + 0.10 * sin(p.z * 2.6 - p.x * 1.9) - 0.03 * p.x; }
/** Round the hollow, from its lip over its back to its foot, with no seam. */
float round_(vec2 q) { float a = atan(q.y - HOLLOW.y, q.x - HOLLOW.x); return a < -1.3 ? a + 6.28318 : a; }
float reared(vec3 p) {
  // It leans away from us, and thins toward both its ends.
  float ends = 0.10 * pow(max(2.6 - p.z, 0.0), 2.0) + 0.018 * pow(max(p.z - 5.0, 0.0), 2.0); vec2 q = p.xy - vec2(0.16 * (p.z - 3.0), 0.0);
  float in_ = length(q - HOLLOW.xy) - HOLLOW.z, out_ = length(q - ROUND.xy) - ROUND.z + ends, a = round_(q);
  // Its lip breaks into claws.
  float lip = smoothstep(1.9, 0.6, a) * smoothstep(-0.4, 0.3, a); in_ += lip * 0.30 * pow(abs(sin(a * 7.0 + p.z * 0.5)), 5.0);
  out_ += 0.16 * sin(a * 9.0 + p.z) + 0.10 * sin(p.z * 3.2);
  return smax(out_, -in_, 0.35);
}
vec2 more(vec3 p) { float sea = (p.y - swell(p)) * 0.72; return vec2(smin(sea, reared(p) * 0.62, 1.7), 11.0); }
vec3 moreColor(vec3 p, vec3 n, vec3 way, float thing, out float glow) {
  glow = 0.0; vec2 q = p.xy - vec2(0.16 * (p.z - 3.0), 0.0); float r = length(q - HOLLOW.xy) - HOLLOW.z, a = round_(q), high = smoothstep(1.7, 4.4, p.y);
  // Its streaks run up the hollow and over, as a brush would pull them.
  float across = mix(p.z * 1.1 + 0.5 * sin(p.x * 0.7), p.z * 1.5 + 0.35 * sin(a * 4.0) * high, high), streak = noise2(vec2(across * 3.2, a * 1.1 * high)) * 0.65 + noise2(vec2(across * 8.0, a * 2.0 * high)) * 0.35;
  vec3 c = mix(vec3(0.045, 0.025, 0.125), vec3(0.16, 0.09, 0.42), smoothstep(0.42, 0.62, streak)); c = mix(c, vec3(0.42, 0.30, 0.86), smoothstep(0.66, 0.74, streak) * (0.35 + 0.65 * high));
  float key = stepped(clamp(dot(n, normalize(vec3(0.35, 0.75, -0.35))) * 0.6 + 0.4, 0.0, 1.0), 6.0); c *= 0.55 + 1.0 * key;
  c += lamplight(p, n) * 0.14;
  // Wet: it holds the sky, and one clean light.
  vec3 back = reflect(way, n); float glance = pow(1.0 - clamp(-dot(way, n), 0.0, 1.0), 3.0);
  c += MIST * glance * 0.55 * smoothstep(-0.2, 0.5, back.y) + vec3(0.96, 0.92, 1.0) * smoothstep(0.955, 0.985, dot(back, normalize(vec3(-0.35, 0.72, -0.35)))) * 0.85;
  // Where it breaks it is thin, and pale.
  float lip = smoothstep(1.5, 0.75, a) * step(-0.3, a) * high; return mix(c, vec3(0.66, 0.58, 1.0), lip * 0.55);
}
`;
/** Swept up in the crest: where, and 1 for those that still burn. */
const SWEPT = [
  [-2.0, 6.1, 1.3, 1],
  [-2.1, 8.5, 1.5, 1],
  [1.5, 9.25, 1.6, 0],
  [-6.6, 2.4, -0.2, 1],
  [3.9, 8.5, 2.0, 0],
  [6.9, 1.6, 0.8, 1],
  [9.8, 1.4, 5.4, 1],
] as const;
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 2.2, -13], to: [0.2, 5.0, 0], tall: 47, roll: 8 },
  bosses: [{ pose: "ink-ride", at: [1.45, 3.95, -0.6], tall: 6.4, tilt: 15 }],
  places: { gate: [5.2, 5.6, 13], spray: [6, 13, 0], wake: [-9, 6, 0] },
};
export const WAVE: Poster = {
  boss: "gloomshade",
  scene: yard({
    posts: 2,
    hung: SWEPT.length,
    pots: 1,
    more: MORE,
    leans: "(0.9 * sin(float(i) * 2.1 + 0.8))",
  }),
  bossLight: LIT,
  uniforms({ places }) {
    // The strings have gone with the flood.
    const gone: Vec[] = Array.from({ length: 8 }, () => [0, -30, 40]);
    return {
      uAir: 36,
      uGate: [...places.gate, 5],
      uPosts: [
        [8.2, 6, 3.4, 1],
        [11.4, 11, 3.2, 1],
      ],
      uHung: SWEPT,
      uKnots: gone,
      uPots: [[0, 40, 0.5, 0]],
    };
  },
  pictures: { hero: HERO },
  over(c, { places }, see, on) {
    for (const [across, down, toward, many] of [
      [0.92, 0.2, "spray", 4],
      [0.2, 0.86, "wake", 4],
      [0.05, 0.62, "wake", 3],
      [0.7, 0.98, "spray", 2],
    ] as const) {
      const from = see(on(0, across, down)),
        there = see(places[toward]);
      flung(c, from, [there.x - from.x, there.y - from.y], many);
    }
  },
};
