/**
 * Clouds as a background painter's soft brush leaves them. A cloud starts from
 * a few large swells laid by hand on a flat base, fused into one flowing
 * outline and bent by slow noise. How thick it is at each place decides both
 * its edge, which feathers into the sky, and how far the sun gets into it.
 */
/** Across, up, half its width, half its height. */
export type Swell = [x: number, y: number, wide: number, tall: number];

/**
 * GLSL for clouds of up to `count` swells (`uSwells`). The scene names the
 * tones CLOUD_LIT, CLOUD_GLOW, CLOUD_SHADE and CLOUD_DEEP, and `CLOUD_SUN`, the
 * way to the light across the picture.
 */
export const softCloud = (count: number) => /* glsl */ `
uniform vec4 uSwells[${count}];
/** Gradient noise, smooth in every direction: -1 to 1. */
vec2 slope(vec2 i) { float a = 6.28318 * hash2(i + 0.5); return vec2(cos(a), sin(a)); }
float flow(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return 1.5 * mix(mix(dot(slope(i), f), dot(slope(i + vec2(1, 0)), f - vec2(1, 0)), u.x), mix(dot(slope(i + vec2(0, 1)), f - vec2(0, 1)), dot(slope(i + 1.0), f - 1.0), u.x), u.y);
}
/** Soft round puffs with gentle folds between them, large ones carrying smaller. */
float puffs(vec2 p) {
  float sum = 0.0, much = 0.54; vec2 q = p;
  for (int k = 0; k < 4; k++) { float n = flow(q); sum += much * (sqrt(n * n + 0.012) * 1.7 - 0.45); q = mat2(1.62, 1.18, -1.18, 1.62) * q + 7.3; much *= 0.47; }
  return sum;
}
/** How thick the cloud is here, in the sky's own measure: over 0 inside it. */
float thick(vec2 at, int from, int to, float base, float detail) {
  vec2 bent = at + 0.022 * vec2(flow(at * 7.0), flow(at * 7.0 + 31.0)) + 0.008 * vec2(flow(at * 19.0), flow(at * 19.0 + 11.0)); float d = -1.0;
  for (int i = from; i < to; i++) { vec4 s = uSwells[i]; vec2 q = (bent - s.xy) / s.zw; float own = (1.0 - length(q)) * min(s.z, s.w); float h = clamp(0.5 + 0.5 * (own - d) / 0.05, 0.0, 1.0); d = mix(d, own, h) + 0.05 * h * (1.0 - h); }
  float up = at.y - base + 0.010 * flow(vec2(at.x * 16.0, at.y * 40.0)); d = min(d, up * 0.9);
  return d + detail * 0.034 * puffs(at * 11.0) * smoothstep(-0.05, 0.03, d);
}
/** Four tones, each running softly into the next. */
vec3 softTone(float key) {
  vec3 c = mix(CLOUD_DEEP, CLOUD_SHADE, smoothstep(0.0, 0.36, key)); c = mix(c, CLOUD_GLOW, smoothstep(0.28, 0.62, key)); return mix(c, CLOUD_LIT, smoothstep(0.52, 0.92, key));
}
/** One cloud, of the swells \`from\` up to \`to\` over a flat base: color and cover. */
vec4 softly(vec2 at, int from, int to, float base) {
  float here = thick(at, from, to, base, 1.0); if (here < -0.03) return vec4(0.0);
  vec2 sun = normalize(CLOUD_SUN);
  // What the sun must come through: near folds first, then the whole mass.
  float through = 0.0;
  for (int k = 1; k <= 7; k++) { float far = 0.0045 * pow(1.62, float(k)); through += max(0.0, thick(at + sun * far, from, to, base, 1.0) - here * 0.55) * (1.0 / pow(1.36, float(k))); }
  float open_ = exp(-through * 15.0), high = clamp((at.y - base) / 0.20, 0.0, 1.0);
  float key = 0.74 * open_ + 0.30 * high - 0.02;
  // Thin edges let the light through; the belly takes some back from the ground.
  key += 0.22 * exp(-max(here, 0.0) * 90.0) * open_; key = key * 0.94 + 0.03 * flow(at * vec2(60.0, 90.0));
  float crown = smoothstep(0.25, 0.8, open_) * smoothstep(0.0, 0.05, at.y - base), feather = mix(0.034, 0.0085, crown);
  return vec4(softTone(key) + vec3(0.12, 0.06, 0.02) * (1.0 - high) * (1.0 - open_), smoothstep(-0.25 * feather, feather, here));
}
/** A thin veil swept by the wind. */
float veil(vec2 at, vec2 wind, float much) {
  vec2 q = vec2(dot(at, wind), dot(at, vec2(-wind.y, wind.x))); q.y += 0.03 * flow(q * 4.0);
  return smoothstep(0.15, 0.95, 0.5 + 0.6 * flow(q * vec2(2.2, 9.0)) + 0.32 * flow(q * vec2(5.0, 34.0) + 3.0) - 0.5 + much);
}
`;
