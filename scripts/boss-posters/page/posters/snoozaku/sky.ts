import { cumulus, type Heap } from "../../glsl/cumulus";
// The night over the Cloud Deck (GLSL): towers of cloud torn open round where
// Snoozaku snores, lit on their inner sides by the pale light in the hole, stars
// behind them, and a sea of cloud under the deck.

/** Low round the deck: the same for every picture. */
const SEA: Heap[] = [
  -0.75, -0.6, -0.46, -0.32, -0.18, -0.05, 0.08, 0.22, 0.36, 0.5, 0.64, 0.78,
].map((x, i) => [
  x,
  0.0 + 0.03 * ((i * 7) % 3),
  0.075 + 0.012 * ((i * 5) % 3),
  0,
]);
/** The torn towers of a wide picture, and of a tall one. */
const WIDE: Heap[] = [
  [-0.5, 0.14, 0.09, 1],
  [-0.4, 0.2, 0.08, 1],
  [-0.3, 0.13, 0.07, 1],
  [0.34, 0.12, 0.07, 1],
  [0.44, 0.18, 0.09, 1],
  [-0.62, 0.4, 0.13, 2],
  [-0.5, 0.5, 0.1, 2],
  [-0.44, 0.62, 0.1, 2],
  [-0.34, 0.74, 0.09, 2],
  [-0.22, 0.84, 0.08, 2],
  [-0.5, 0.8, 0.16, 2],
  [0.3, 0.84, 0.08, 2],
  [0.42, 0.74, 0.1, 2],
  [0.54, 0.6, 0.12, 2],
  [0.62, 0.8, 0.18, 2],
];
const TALL: Heap[] = [
  [-0.42, 0.14, 0.08, 1],
  [-0.32, 0.2, 0.07, 1],
  [-0.24, 0.12, 0.06, 1],
  [0.3, 0.12, 0.07, 1],
  [0.4, 0.19, 0.08, 1],
  [-0.42, 0.38, 0.1, 2],
  [-0.36, 0.5, 0.07, 2],
  [-0.36, 0.66, 0.09, 2],
  [-0.28, 0.8, 0.08, 2],
  [-0.16, 0.9, 0.08, 2],
  [-0.34, 0.94, 0.15, 2],
  [0.16, 0.94, 0.08, 2],
  [0.28, 0.84, 0.09, 2],
  [0.38, 0.68, 0.09, 2],
  [0.42, 0.5, 0.08, 2],
];
if (WIDE.length !== TALL.length)
  throw new Error(`Snoozaku: ${WIDE.length} and ${TALL.length} heaps of cloud`);
export const heapsOf = ([wide, tall]: [number, number]) => [
  ...SEA,
  ...(wide > tall ? WIDE : TALL),
];
export const SKY = /* glsl */ `
const float CLOUD_SHRINK = 0.06, CLOUD_HALO = 0.30;
const bool CLOUD_FILL = true;
const mat3 CLOUD_TURN = mat3(0.36, 0.48, -0.80, -0.80, 0.60, 0.0, 0.48, 0.64, 0.60);
/** Which way the light in the hole is, from the cloud being drawn. */
const vec3 CLOUD_LIT = vec3(0.80, 0.83, 0.99), CLOUD_ROSE = vec3(0.68, 0.68, 0.97), CLOUD_SHADE = vec3(0.50, 0.51, 0.90), CLOUD_DEEP = vec3(0.34, 0.36, 0.78);
#define CLOUD_SUN vec3((uTorn.xy - at) * 1.7, -0.20)
/** The hole: its middle on the sky (across, up) and how wide. */
uniform vec4 uTorn;
const vec3 NIGHT = vec3(0.045, 0.085, 0.33), MIDNIGHT = vec3(0.10, 0.22, 0.62), PALE = vec3(0.62, 0.82, 1.0), DAWN = vec3(0.98, 0.66, 0.72);
${cumulus(SEA.length + WIDE.length)}
/** Five points, r to a tip. */
float star5(vec2 p, float r) {
  const vec2 k1 = vec2(0.809017, -0.587785), k2 = vec2(-0.809017, -0.587785);
  p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r;
  vec2 ba = 0.50 * vec2(0.587785, 0.809017) * vec2(1.0, 1.0) - vec2(0.0, 1.0); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05), to = at - uTorn.xy; float r = length(to * vec2(1.0, 1.12)), a = atan(to.y, to.x);
  float in_ = smoothstep(uTorn.z * 1.5, 0.0, r);
  vec3 c = mix(MIDNIGHT, NIGHT, smoothstep(0.0, 0.9, at.y));
  c = mix(c, PALE, 0.62 * in_ * in_ + 0.16 * in_);
  // A band of far starlight across the night.
  float band = exp(-pow(dot(at - vec2(0.0, 0.62), normalize(vec2(-0.45, 1.0))) / 0.16, 2.0));
  c += vec3(0.30, 0.30, 0.62) * band * fbm2(at * 5.0 + 3.0) * 0.7;
  // Stars, a few of them large enough to have points.
  vec2 cell = at * 15.0, f = fract(cell) - 0.5; float s = hash2(floor(cell));
  f -= 0.5 * (vec2(fract(s * 71.0), fract(s * 37.0)) - 0.5);
  c += vec3(1.0, 0.95, 0.80) * step(0.60, s) * smoothstep(0.018, -0.018, star5(turn(s * 6.0) * f, 0.05 + 0.10 * step(0.86, s)));
  vec2 dot_ = at * 46.0, g = fract(dot_) - 0.5; float t = hash2(floor(dot_) + 7.0);
  c += vec3(0.80, 0.88, 1.0) * step(0.80, t) * smoothstep(0.10, 0.02, length(g - 0.5 * (vec2(fract(t * 53.0), fract(t * 91.0)) - 0.5))) * (0.35 + 0.6 * band);
  // Rays that fall out of the hole.
  float ray = noise2(vec2(a * 7.0, 1.0)) * 0.6 + noise2(vec2(a * 17.0, 4.0)) * 0.4;
  c += PALE * 0.16 * smoothstep(0.45, 0.8, ray) * exp(-max(r - uTorn.z * 0.5, 0.0) * 2.0);
  // The horizon, warm where the day waits, and the clouds the snore has torn apart.
  c = mix(c, DAWN, 0.62 * exp(-pow((at.y - 0.05) / 0.12, 2.0)));
  vec4 b = cumulus(at, 0.0); c = mix(c, mix(b.rgb, vec3(0.78, 0.68, 0.95), 0.55), b.a * 0.92);
  b = cumulus(at, 1.0); c = mix(c, mix(b.rgb, vec3(0.58, 0.60, 0.96), 0.32), b.a * 0.96);
  b = cumulus(at, 2.0); return mix(c, b.rgb, b.a);
}
`;
