import { softBody } from "../../glsl/soft-body";
// The white water of Tidelotl's wave (GLSL): a thick, uneven roll along its
// whole lip, torn curtains and fingers falling from it, and the churn where
// it breaks out of the sea. Soft all through, with no line of its own.

/** How a crest breaks. */
export interface Foam {
  /** How thick the roll along the lip is. */
  roll: number;
  /** How far its curtains fall, in the wave's heights. */
  falls: number;
  /** How torn it all is, 0 to 1. */
  torn: number;
  /** How high the sea is thrown at the foot. */
  churn: number;
}
/** After WAVE. */
export const FROTH = /* glsl */ `
/** Roll, falls, torn, churn. */
uniform vec4 uFoam;
/** Fingers along the crest, no two alike: 1 at a tip, 0 between two. */
float fingers(float s, float each, float seed) {
  float at = s * each + 0.5 * noise2(vec2(s * each * 0.6, seed)), i = floor(at), f = fract(at), mid = 0.30 + 0.40 * hash1(i + seed);
  return pow(1.0 - abs(f - mid) / (f < mid ? mid : 1.0 - mid), 1.3) * (0.35 + 0.65 * hash1(i + seed + 3.0));
}
/** How thick the foam is at a place: over 0 in it, and about minus the way to it outside. */
float froth(vec3 p) {
  vec4 q = inWave(p);
  // It leans the way the wave falls, the more the higher it stands.
  q.xz -= 0.75 * max(q.y - 0.90 * q.w, 0.0) * vec2(0.81, 0.58); vec2 cut = q.xy / q.w; float s = q.z, reach = 0.74 + claws(s), edge = crownAt(reach), down = edge - cut.y;
  float pile = smoothstep(0.25, 0.80, noise2(vec2(s * 0.42, 11.0))), big = uFoam.x * (0.40 + 0.85 * pile);
  // The roll at the lip, and the thin foam that covers the crown behind it.
  float best = big - length((cut - vec2(reach - 0.03, edge + 0.005)) * q.w);
  best = max(best, 0.35 * big * smoothstep(-0.10, reach, cut.x) - length(vec2(max(max(cut.x - reach, -0.10 - cut.x), 0.0), cut.y - crownAt(min(cut.x, reach)))) * q.w);
  // What falls from it: thin, thrown forward, longest at the fingers' tips.
  // The wind carries it along as it goes, so no side of it hangs straight.
  float drift = s - 0.45 * max(down, 0.0) * q.w + 0.9 * (noise2(vec2(down * q.w * 0.7, s * 0.6 + 3.0)) - 0.5);
  float hang = uFoam.y * (0.20 + 0.10 * noise2(vec2(drift * 1.7, 5.0)) + 0.60 * fingers(drift, 0.34, 2.0) + 0.36 * fingers(drift, 1.05, 7.0)), k = clamp(down / hang, 0.0, 1.0);
  float sheet = (0.38 + 0.16 * uFoam.z) * (1.0 - 0.8 * k) - length(vec2(cut.x - reach - 0.01 - sqrt(0.16 * max(down, 0.0) + 0.0009) + 0.03, max(max(down - hang, -down), 0.0))) * q.w; best = max(best, sheet - uFoam.z * 0.55 * k * smoothstep(0.45, 0.70, fbm2(vec2(drift * 2.2, down * q.w * 0.5 + 3.0))));
  // Where it falls into the sea: thrown up in tongues, not a flat bank.
  float across = (q.x - 1.8) / 3.0, high = uFoam.w * (0.30 + 0.9 * pow(noise2(vec2(s * 0.55, 7.0)), 2.0) + 0.8 * fingers(s, 0.8, 31.0)), low = 0.6 * ((1.0 - across * across) * high - p.y);
  best = max(best, low); if (best < -1.6) return best + 0.8;
  // Torn: heaps, then crumbs, drawn long down what falls.
  vec3 stir = vec3(s, down * q.w * mix(1.0, 0.45, k), q.x); stir += 0.7 * (vec3(noise3(stir * 0.9), noise3(stir * 0.9 + 5.0), noise3(stir * 0.9 + 9.0)) - 0.5);
  float torn = 0.65 * (fbm3(stir * 1.5) - 0.5) + 0.42 * (fbm3(stir * 4.2 + 3.0) - 0.5); // The ends of what falls go to lace and crumbs.
  torn += 0.75 * k * (fbm3(stir * vec3(5.5, 7.0, 5.5) + 9.0) - 0.5); best += torn * (1.1 + 0.9 * uFoam.z);
  return best;
}
/** How much of the sky foam sees where it is: less under the lip and down in the churn. */
float open_(vec3 p) {
  vec4 q = inWave(p); vec2 cut = q.xy / q.w; float down = crownAt(0.74 + claws(q.z)) - cut.y;
  float under = 1.0 - 0.62 * smoothstep(0.0, 0.30, down), foot = 0.35 + 0.65 * smoothstep(0.2, 0.9, p.y / (uFoam.w * 1.1)); return mix(foot, under, smoothstep(0.24, 0.40, cut.y));
}
${softBody({
  name: "froth",
  thick: "froth",
  lit: "mix(vec3(0.62, 0.89, 0.95), FOAM * 1.10, open_(p))",
  shade: "mix(vec3(0.16, 0.54, 0.68), vec3(0.42, 0.76, 0.87), open_(p))",
  // The sun is behind it: this is where the sky lights it from.
  sun: "normalize(vec3(0.45, 0.80, -0.38))",
  past: 40,
  stride: 0.09,
})}`;
