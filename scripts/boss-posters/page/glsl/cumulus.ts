/** One heaped part of a cloud: its middle on the sky (the way's turn to the right, its height), how large, and which bank it belongs to (0 the farthest). */
export type Heap = readonly [x: number, y: number, large: number, bank: number];

/**
 * Towering cumulus: banks of heaps a poster sets by hand, melted together and
 * swollen into smaller and smaller lobes, with the sun's light and their own
 * shade on them. The scene names its colors: `CLOUD_SUN` (which way the sun is),
 * `CLOUD_LIT`, `CLOUD_ROSE`, `CLOUD_SHADE`, `CLOUD_DEEP` from the light to the
 * shade, `CLOUD_SHRINK`, how much smaller the lobes of each farther bank are,
 * `CLOUD_TURN`, how each layer of lobes is turned from the last, `CLOUD_HALO`,
 * how thick the thin edge round a bank is, `CLOUD_FILL`, if the gaps between
 * lobes are filled, and sets `uHeaps`.
 */
export const cumulus = (heaps: number) => /* glsl */ `
uniform vec4 uHeaps[${heaps}];
/** Lobes: round heads packed side by side, a sharp crease where two meet. 1 on a head's top. */
float lobes(vec3 p) {
  vec3 i = floor(p - 0.5), f = p - i; float close = 1.0;
  for (int k = 0; k < 8; k++) {
    vec3 cell = vec3(k & 1, (k >> 1) & 1, k >> 2), to = cell + 0.25 + 0.5 * hash33(i + cell) - f; close = min(close, dot(to, to));
  }
  return 1.0 - close;
}
/** The same with a second set of heads in the gaps of the first, or a gap sinks in like a crater. */
float filled(vec3 p) { return CLOUD_FILL ? max(lobes(p), lobes(p * 1.13 + vec3(5.5, 2.5, 7.5))) : lobes(p); }
/** The bank, ten times as large as on the sky. */
float bankAt(vec3 p, float bank, float fine) {
  float d = 1e3, large = 1.0;
  for (int i = 0; i < ${heaps}; i++) {
    vec4 heap = uHeaps[i]; if (abs(heap.w - bank) > 0.5) continue;
    float r = heap.z * 10.0; vec3 q = p - vec3(heap.xy * 10.0, (hash1(float(i) + 3.0) - 0.5) * r * 1.4);
    // Flat under, heaped above.
    q.y *= q.y < 0.0 ? 1.7 : 0.95;
    d = smin(d, length(q) - r, 0.42 * r);
  }
  if (d > 1.1) return d - 0.6;
  float size = 1.0 - CLOUD_SHRINK * (2.0 - bank); vec3 s = CLOUD_TURN * p / size + bank * 17.0;
  d -= size * (0.80 * filled(s * 0.95) + 0.40 * filled(CLOUD_TURN * s * 2.1 + 4.0) + fine * (0.13 * lobes(s * 4.6 + 9.0) + 0.03 * lobes(s * 10.0)));
  return d + 0.95 * size;
}
/** The bank's color and cover at a place on the sky. */
vec4 cumulus(vec2 at, float bank) {
  vec3 p = vec3(at * 10.0, -3.4); float close = 1e3, d = 0.0; bool met = false;
  for (int i = 0; i < 46; i++) {
    d = bankAt(p, bank, 1.0); close = min(close, d);
    if (d < 0.012) { met = true; break; }
    p.z += max(d * 0.62, 0.012); if (p.z > 2.6) break;
  }
  // Torn, soft edges, softest where the wind takes them.
  float torn = mix(0.03, 0.20, smoothstep(0.45, 0.70, noise2(at * 26.0 + bank * 7.0)));
  if (!met) return vec4(mix(CLOUD_ROSE, CLOUD_LIT, 0.4), CLOUD_HALO * smoothstep(torn, 0.0, close) * smoothstep(0.0, 0.03, torn));
  vec2 e = vec2(0.035, -0.035);
  vec3 n = normalize(e.xyy * bankAt(p + e.xyy, bank, 0.8) + e.yyx * bankAt(p + e.yyx, bank, 0.8) + e.yxy * bankAt(p + e.yxy, bank, 0.8) + e.xxx * bankAt(p + e.xxx, bank, 0.8));
  vec3 sun = normalize(CLOUD_SUN); float open_ = 1.0;
  for (float t = 0.12; t < 2.6; t *= 1.75) open_ = min(open_, 0.62 + 0.85 * bankAt(p + n * 0.10 + sun * t, bank, 0.0) / t);
  // Only a soft share of it: light goes on inside a cloud, and hard shade runs down it like wax.
  open_ = mix(0.52, 1.0, smoothstep(-0.1, 0.8, open_));
  // Heads turn from the sun one by one, the whole bank slowly toward its foot.
  float broad = 0.0; vec2 to = normalize(sun.xy);
  broad = clamp(0.5 + 0.30 * (bankAt(p - vec3(to * 0.9, 0.0), bank, 0.0) - bankAt(p + vec3(to * 0.9, 0.0), bank, 0.0)) * -1.0, 0.0, 1.0);
  float crease = clamp(0.5 + 1.6 * bankAt(p + n * 0.30, bank, 1.0) / 0.30 - 0.8, 0.0, 1.0);
  float light = clamp(dot(n, sun) * 0.70 + 0.34 * broad + 0.04, 0.0, 1.0) * open_, up = 0.5 + 0.5 * n.y;
  light = mix(light, stepped(light, 6.0), 0.35);
  vec3 c = mix(CLOUD_DEEP, CLOUD_SHADE, up) * (0.86 + 0.14 * crease);
  c = mix(c, CLOUD_ROSE, smoothstep(0.04, 0.30, light)); c = mix(c, CLOUD_LIT, smoothstep(0.24, 0.56, light));
  return vec4(c + 0.10 * smoothstep(0.62, 0.9, light), 1.0);
}
/** Ice drawn out thin and high, one way. */
float wisps(vec2 at) {
  vec2 p = turn(-0.16) * at; p.y += 0.05 * noise2(p * 5.0);
  float drawn = fbm2(p * vec2(3.4, 26.0) + 3.0), where_ = noise2(p * vec2(2.6, 6.0) + 11.0);
  return smoothstep(0.50, 0.80, drawn) * smoothstep(0.42, 0.75, where_);
}
`;
