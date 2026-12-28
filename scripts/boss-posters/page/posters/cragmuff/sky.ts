import { cumulus, type Heap } from "../../glsl/cumulus";
// Late gold over the Raid Coliseum (GLSL): the sun is low, out of the picture on
// the left before it, where Cragmuff's own light comes from. Under a teal
// height: thin ice, three banks of cumulus, and far off a broken aqueduct
// before mesas, each paler than the one in front of it.

/** The clouds of a wide picture: they rise at its sides and stay low behind him. */
const WIDE: Heap[] = [
  // Far, low along the horizon.
  [-0.3, 0.27, 0.06, 0],
  [-0.2, 0.25, 0.05, 0],
  [-0.1, 0.24, 0.05, 0],
  [0.02, 0.25, 0.05, 0],
  [0.12, 0.27, 0.05, 0],
  [0.2, 0.3, 0.05, 0],
  [0.28, 0.27, 0.05, 0],
  // The middle ones.
  [0.34, 0.24, 0.07, 1],
  [0.42, 0.27, 0.08, 1],
  [0.5, 0.34, 0.09, 1],
  [0.49, 0.44, 0.06, 1],
  [0.58, 0.3, 0.1, 1],
  [-0.3, 0.3, 0.07, 1],
  // The tower on the sun's side.
  [-0.6, 0.28, 0.13, 2],
  [-0.48, 0.3, 0.1, 2],
  [-0.38, 0.26, 0.07, 2],
  [-0.53, 0.41, 0.09, 2],
  [-0.45, 0.42, 0.05, 2],
  [-0.62, 0.48, 0.07, 2],
  [-0.55, 0.5, 0.045, 2],
];
/** The clouds of a tall picture: one tower over his back, a low bank before him. */
const TALL: Heap[] = [
  [-0.3, 0.27, 0.06, 0],
  [-0.2, 0.25, 0.05, 0],
  [-0.1, 0.24, 0.05, 0],
  [0.02, 0.26, 0.05, 0],
  [0.1, 0.3, 0.05, 0],
  [0.18, 0.33, 0.05, 0],
  [0.28, 0.28, 0.05, 0],
  [0.2, 0.24, 0.07, 1],
  [0.3, 0.28, 0.08, 1],
  [0.36, 0.36, 0.08, 1],
  [0.33, 0.45, 0.05, 1],
  [0.42, 0.3, 0.1, 1],
  [-0.16, 0.28, 0.06, 1],
  [-0.4, 0.28, 0.1, 2],
  [-0.3, 0.3, 0.08, 2],
  [-0.22, 0.27, 0.05, 2],
  [-0.34, 0.4, 0.075, 2],
  [-0.27, 0.42, 0.04, 2],
  [-0.4, 0.47, 0.06, 2],
  [-0.35, 0.5, 0.04, 2],
];
if (WIDE.length !== TALL.length)
  throw new Error(`Cragmuff: ${WIDE.length} and ${TALL.length} heaps of cloud`);

/** What the sky needs to know of a picture. */
export const skyOf = ([wide, tall]: [number, number]) => ({
  uHeaps: wide > tall ? WIDE : TALL,
  /** The aqueduct: from here to there, how high its deck is, how far apart its arches. */
  uAqueduct: wide > tall ? [0.12, 0.42, 0.262, 0.03] : [0.06, 0.4, 0.262, 0.03],
});

export const SKY = /* glsl */ `
const vec3 CLOUD_SUN = vec3(-0.78, 0.46, -0.42), CLOUD_LIT = vec3(1.0, 0.93, 0.76), CLOUD_ROSE = vec3(0.98, 0.70, 0.55), CLOUD_SHADE = vec3(0.80, 0.62, 0.68), CLOUD_DEEP = vec3(0.60, 0.49, 0.64);
const float CLOUD_SHRINK = 0.28, CLOUD_HALO = 0.55;
const bool CLOUD_FILL = false;
const mat3 CLOUD_TURN = mat3(1.0);
const vec3 HORIZON = vec3(1.0, 0.80, 0.44), PEACH = vec3(1.0, 0.70, 0.48);
uniform vec4 uAqueduct;
${cumulus(WIDE.length)}
vec3 air(vec2 at) {
  // Lower and warmer toward the sun.
  float high = at.y + 0.10 * smoothstep(-0.2, 0.7, at.x) - 0.05 * smoothstep(0.0, -0.6, at.x);
  vec3 c = mix(HORIZON, PEACH, smoothstep(0.16, 0.31, high));
  c = mix(c, vec3(0.62, 0.74, 0.70), smoothstep(0.28, 0.42, high)); c = mix(c, vec3(0.22, 0.58, 0.66), smoothstep(0.38, 0.54, high));
  c = mix(c, vec3(0.05, 0.34, 0.50), smoothstep(0.50, 0.80, high));
  return c + vec3(0.42, 0.24, 0.06) * exp(-dot((at - vec2(-0.85, 0.32)) * vec2(1.7, 2.4), (at - vec2(-0.85, 0.32)) * vec2(1.7, 2.4)) * 2.2);
}
/** Flat-topped hills with steep sides, banded: how high they stand here. */
float mesa(float x, float seed) {
  float n = noise2(vec2(x * 7.0, seed)) * 0.7 + 0.3 * noise2(vec2(x * 19.0, seed + 4.0));
  return smoothstep(0.42, 0.50, n) * 0.6 + smoothstep(0.58, 0.64, n) * 0.4 + 0.05 * noise2(vec2(x * 90.0, seed));
}
vec3 mesas(vec3 c, vec2 at, float seed, float foot, float tall, vec3 lit_, vec3 shade, float air_) {
  float top = foot + tall * mesa(at.x, seed), up = clamp((at.y - foot) / tall, 0.0, 1.0);
  float side = mesa(at.x - 0.012, seed) - mesa(at.x + 0.012, seed);
  vec3 own = mix(lit_, shade, clamp(0.45 + side * 2.4 + 0.3 * (noise2(vec2(at.x * 120.0, at.y * 14.0)) - 0.5), 0.0, 1.0));
  own *= 0.93 + 0.09 * step(0.5, fract(at.y * 95.0 + 0.6 * noise2(at * 30.0)));
  own = mix(mix(HORIZON, PEACH, 0.35), own, air_ * (0.45 + 0.55 * up));
  return mix(c, own, smoothstep(0.0012, -0.0012, at.y - top));
}
/** Two rows of arches, its far end fallen. */
vec3 aqueduct(vec3 c, vec2 at) {
  float from = uAqueduct.x, to = uAqueduct.y, deck = uAqueduct.z - 0.10 * (at.x - from), step_ = uAqueduct.w;
  float in_ = fract((at.x - from) / step_) - 0.5, which = floor((at.x - from) / step_), down = deck - at.y;
  // Each bay past the break stands lower than the last.
  float gone = max(0.0, which - floor((to - from) / step_) * 0.62) * 0.016 + 0.004 * noise2(vec2(at.x * 160.0, 3.0)) * step(0.1, which);
  float stone = step(from, at.x) * step(at.x, to) * smoothstep(0.0, 0.0015, down - gone);
  float small = fract((at.x - from) / step_ * 3.0) - 0.5;
  float upper = max(abs(small) * step_ / 3.0 - 0.0034, down > 0.0125 ? 0.0 : length(vec2(small * step_ / 3.0, 0.0125 - down)) - 0.0034), lower = max(abs(in_) * step_ - 0.0098, down > 0.040 ? 0.0 : length(vec2(in_ * step_, 0.040 - down)) - 0.0098);
  upper = down > 0.022 ? 1.0 : upper;
  float open_ = max(smoothstep(0.0008, -0.0008, upper), smoothstep(0.0010, -0.0010, lower) * step(0.026, down));
  vec3 own = mix(vec3(0.94, 0.68, 0.46), vec3(0.72, 0.50, 0.46), smoothstep(-0.1, 0.45, in_)) * (0.94 + 0.12 * noise2(at * vec2(260.0, 420.0)));
  own = mix(own, vec3(1.0, 0.88, 0.64), step(abs(down - gone - 0.0015), 0.0016) + step(abs(down - 0.0235), 0.0013) * 0.7);
  // Inside each arch, its thickness in the shade.
  float thick = max(smoothstep(0.0008, -0.0008, upper - 0.0012), smoothstep(0.0010, -0.0010, lower - 0.0026) * step(0.026, down));
  own = mix(own, vec3(0.60, 0.42, 0.44), thick);
  own = mix(own, HORIZON, 0.34 + 0.4 * smoothstep(0.03, 0.10, down));
  return mix(c, own, stone * (1.0 - open_));
}
vec3 sky(vec3 way) {
  vec2 at = vec2(atan(way.x, way.z), way.y);
  vec3 c = air(at);
  c = mix(c, vec3(1.0, 0.86, 0.70), wisps(at) * 0.55 * smoothstep(0.30, 0.45, at.y));
  vec4 b = cumulus(at, 0.0); c = mix(c, mix(b.rgb, PEACH, 0.42), b.a * 0.9);
  c = mesas(c, at, 2.0, 0.13, 0.12, vec3(0.98, 0.70, 0.52), vec3(0.74, 0.56, 0.62), 0.55);
  b = cumulus(at, 1.0); c = mix(c, mix(b.rgb, PEACH, 0.16), b.a * 0.96);
  c = mesas(c, at + vec2(0.31, 0.0), 8.0, 0.11, 0.11, vec3(0.95, 0.62, 0.40), vec3(0.64, 0.44, 0.48), 0.8);
  c = aqueduct(c, at);
  b = cumulus(at, 2.0); return mix(c, b.rgb, b.a);
}
/** Shafts of the low sun through the dust: none near us, all from one place off the picture. */
vec3 shafts(vec3 c, vec3 way, float far) {
  vec2 to = vec2(atan(way.x, way.z), way.y) - vec2(-1.05, 0.78); float a = atan(to.y, to.x);
  float ray = smoothstep(0.42, 0.75, noise2(vec2(a * 16.0, 2.0)) * 0.65 + noise2(vec2(a * 41.0, 7.0)) * 0.35);
  return c + vec3(1.0, 0.74, 0.36) * ray * 0.17 * smoothstep(9.0, 34.0, far) * exp(-length(to) * 0.55);
}
`;
