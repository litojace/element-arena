/**
 * Clouds as a painter lays them: a few large masses from back to front, each
 * with a lit crest that melts away into its own shade, so the next one's crest
 * stands against it. Small knobs only grow on the side of the light.
 */
/** Across, up, how large, and how much of the sun reaches it (0 to 1), plus 2 for each bank nearer us. */
export type Billow = [x: number, y: number, size: number, sun: number];

const random = (seed: number) => {
  const v = Math.sin(seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/**
 * A cloud from its masses, back to front: after each come the billows that
 * boil out of it toward `sun` (degrees, 90 up), few and of unequal size.
 */
export function boiled(masses: Billow[], sun: number, seed = 1): Billow[] {
  return masses.flatMap(([x, y, size, lit], i): Billow[] => {
    const bank = Math.floor(lit / 2) * 2,
      own = lit - bank;
    const grown = [0, 1, 2, 3].map((k): Billow => {
      const n = random(seed + i * 7.1 + k * 3.3),
        m = random(seed + i * 2.7 + k * 9.1),
        a = ((sun + 95 - k * 58 + 34 * (n - 0.5)) * Math.PI) / 180,
        r = size * (0.24 + 0.3 * m * m + (k === 1 ? 0.14 : 0));
      return [
        x + Math.cos(a) * size * (0.94 - 0.35 * m),
        y + Math.sin(a) * size * (0.9 - 0.35 * m),
        r,
        bank + Math.min(1, Math.max(0, own * (1.12 - 0.13 * k))),
      ];
    });
    return [...grown, [x, y, size, lit]];
  });
}

/**
 * GLSL for up to `count` billows (`uBillows`). The scene names CLOUD_LIT,
 * CLOUD_GLOW (where light turns), CLOUD_SHADE and CLOUD_DEEP, and `CLOUD_SUN`,
 * the way to the light: across, up, toward us.
 */
export const billows = (count: number) => /* glsl */ `
uniform vec4 uBillows[${count}];
/** Round heads side by side: 1 on one, 0 between. */
float knobs(vec2 p) {
  vec2 i = floor(p), f = fract(p); float best = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    vec2 c = vec2(x, y); float n = hash2(i + c), m = hash2(i + c + 31.0); vec2 to = c + 0.2 + 0.6 * vec2(n, m) - f; float r = 0.55 + 0.55 * fract(n * 17.0);
    best = max(best, sqrt(max(0.0, 1.0 - dot(to, to) / (r * r))) * r / 1.1);
  }
  return best;
}
/** Three tones, the light one and the deep one broad, the turn between them narrow and warm. */
vec3 cloudTone(float key) {
  vec3 c = mix(CLOUD_DEEP, CLOUD_SHADE, smoothstep(0.02, 0.34, key));
  c = mix(c, CLOUD_GLOW, smoothstep(0.36, 0.52, key)); return mix(c, CLOUD_LIT, smoothstep(0.50, 0.72, key));
}
/** The clouds of one bank at a place on the sky: color, and how much of it they cover. */
vec4 billowed(vec2 at, float bank) {
  vec4 sum = vec4(0.0); vec3 sun = normalize(CLOUD_SUN); vec2 toSun = normalize(sun.xy);
  vec2 drift = vec2(fbm2(at * 12.0 + bank * 9.0), fbm2(at * 12.0 + 21.0 + bank * 9.0)) - 0.48;
  float coarse = knobs(at * 26.0 + drift * 1.6), fine = knobs(at * 64.0 + drift * 3.4), grain = fbm2(at * 44.0);
  // The body they all grow out of, in shade: paler where more sun reaches it.
  float body = 1e3, near = 0.0, light = 0.0;
  for (int i = 0; i < ${count}; i++) {
    vec4 b = uBillows[i]; if (abs(floor(b.w * 0.5) - bank) > 0.1) continue; float d = length(at + drift * b.z * 0.7 - b.xy) - b.z * 0.80; body = smin(body, d, 0.022);
    float w = exp(-max(d + b.z, 0.0) / b.z * 2.5); near += w; light += w * fract(b.w * 0.5) * 2.0;
  }
  if (body < 0.03) { light /= max(near, 0.0001); sum = vec4(cloudTone(0.02 + 0.34 * light + 0.10 * (grain - 0.45) + 0.06 * (coarse - 0.5)), smoothstep(0.010, -0.014, body + 0.030 * (grain - 0.45))); }
  for (int i = 0; i < ${count}; i++) {
    vec4 b = uBillows[i]; if (abs(floor(b.w * 0.5) - bank) > 0.1) continue;
    vec2 d = (at + drift * b.z * 0.55 - b.xy) / b.z; float far = length(d); if (far > 1.5) continue;
    float side = dot(d / max(far, 0.001), toSun), lit_ = smoothstep(-0.25, 0.75, side);
    // Knobs lift its edge toward the sun; the lee side is only drawn out by the wind.
    float lift = lit_ * (0.20 * coarse * smoothstep(0.015, 0.05, b.z) + 0.11 * fine) + (1.0 - lit_) * 0.34 * (grain - 0.45), edge = far - lift;
    float soft = mix(0.13, 0.022, lit_), cover = smoothstep(0.92 + soft, 0.92 - soft, edge);
    // It melts into what hangs under it.
    cover *= 1.0 - 0.94 * smoothstep(0.05, 0.95, -dot(d, normalize(toSun + vec2(0.0, 0.9)))); if (cover < 0.004) continue;
    float high = sqrt(max(0.0, 1.0 - min(edge * edge, 1.0))); vec3 n = normalize(vec3(d * (0.92 - lift), high + 0.12));
    // Where light turns to shade its surface shows; the broad planes stay calm.
    float key = dot(n, sun) * 0.62 + 0.30; float turn_ = exp(-pow((key - 0.42) / 0.16, 2.0));
    key += turn_ * (0.20 * (coarse - 0.45) + 0.10 * (fine - 0.45)) + 0.05 * (grain - 0.45); key = key * (0.35 + 0.75 * fract(b.w * 0.5) * 2.0) + 0.05 * smoothstep(0.80, 0.96, edge) * lit_;
    vec3 c = cloudTone(key); sum.rgb = mix(sum.rgb, c, cover); sum.a = sum.a + cover * (1.0 - sum.a);
  }
  return sum;
}
/**
 * One long bank as a single stroke: t across it (-1 to 1, 1 the side of the
 * sun), s along it in widths, sun how much light reaches it.
 */
vec4 stroke(float t, float s, float sun) {
  float big = knobs(vec2(s * 0.62, t * 0.8 + 3.0)), small = knobs(vec2(s * 1.9, t * 2.2 + 9.0)), fray = fbm2(vec2(s * 0.9, t * 3.0)) - 0.45;
  float lit_ = smoothstep(-0.2, 0.6, t), edge = abs(t) - lit_ * (0.42 * (big - 0.55) + 0.14 * (small - 0.5)) + (1.0 - lit_) * 0.9 * fray;
  float cover = smoothstep(0.80 + mix(0.22, 0.03, lit_), 0.80 - mix(0.30, 0.03, lit_), edge);
  float key = 0.40 + 0.46 * t + 0.30 * (big - 0.5) * exp(-t * t * 3.0) + 0.12 * (small - 0.5) * exp(-pow(t - 0.2, 2.0) * 8.0) + 0.14 * fray; return vec4(cloudTone(key * (0.4 + 0.7 * sun)), cover);
}
/** Torn cloud drawn out along the wind, thin enough for the sky to show. */
float torn(vec2 at, vec2 wind, float much) {
  vec2 q = vec2(dot(at, wind), dot(at, vec2(-wind.y, wind.x))); q.y += 0.05 * (fbm2(q * 3.0) - 0.5);
  float n = fbm2(q * vec2(3.2, 21.0)), wide = fbm2(q * vec2(1.6, 5.0) + 7.0); return smoothstep(1.0 - much, 1.25 - much, n * 0.62 + wide * 0.62);
}
`;
