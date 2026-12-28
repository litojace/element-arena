import { softCloud, type Swell } from "../../glsl/soft-cloud";
// The night over the Cloud Deck (GLSL): Snoozaku's snore has wound the cloud lid
// into one great whirl round it, lit from the hole in its middle, with the stars
// behind; and a calm sea of cloud under the deck.

/** Low round the deck, the far bank first, then the near one: the same for every picture. */
const FAR_BANK: Swell[] = [
  [-0.62, 0.1, 0.24, 0.1],
  [-0.2, 0.07, 0.22, 0.06],
  [0.22, 0.08, 0.2, 0.07],
  [0.66, 0.11, 0.24, 0.11],
];
const NEAR_BANK: Swell[] = [
  [-0.44, 0.02, 0.22, 0.09],
  [0.04, 0.0, 0.26, 0.06],
  [0.5, 0.02, 0.22, 0.1],
];
export const SEA = [...FAR_BANK, ...NEAR_BANK];
export const SKY = /* glsl */ `
const vec3 CLOUD_LIT = vec3(0.90, 0.95, 1.0), CLOUD_GLOW = vec3(0.68, 0.74, 0.99), CLOUD_SHADE = vec3(0.42, 0.44, 0.86), CLOUD_DEEP = vec3(0.21, 0.22, 0.60), CLOUD_BOUNCE = vec3(0.10, 0.04, 0.10);
/** The hole: its middle on the sky (across, up), how wide, and how much narrower than tall. */
uniform vec4 uTorn;
const vec3 NIGHT = vec3(0.045, 0.085, 0.33), MIDNIGHT = vec3(0.10, 0.22, 0.62), PALE = vec3(0.62, 0.82, 1.0), DAWN = vec3(0.98, 0.66, 0.72);
${softCloud(SEA.length)}
/**
 * The whirl: long arms of cloud wound round the hole, each a lit crest that
 * melts into its own shade until the next one's crest. They calm down far out.
 */
vec4 whirled(vec2 at) {
  vec2 bent = at + 0.026 * vec2(flow(at * 4.0), flow(at * 4.0 + 31.0)), to = (bent - uTorn.xy) * vec2(uTorn.w, 1.0); float r = length(to) + 0.001, a = atan(to.y, to.x), far = log(r / uTorn.z);
  float puff = puffs(at * 6.5), arm = (3.0 * a + 6.4 * far) / 6.28318 + 0.025 * puff * smoothstep(0.0, 0.6, far) + 0.09 * flow(at * 2.6 + 9.0), f = fract(arm), calm = smoothstep(0.7, 1.9, far);
  // From its crest inward: a clear edge, a broad lit back, a long fall into shade.
  float key = (1.0 - smoothstep(0.10, 0.82, f)) * smoothstep(0.0, 0.085, f);
  key = mix(0.10 + 0.92 * key, 0.30 + 0.26 * key, calm) + 0.07 * puff + 0.25 * exp(-max(far, 0.0) * 5.0);
  // The arms reach into the hole by their crests; between them, far in, the night shows.
  float inner = far + 0.10 - 0.22 * smoothstep(0.75, 0.10, f) * smoothstep(0.0, 0.16, f) + 0.05 * puff, cover = smoothstep(-0.02, 0.20, inner);
  cover *= 1.0 - 0.75 * smoothstep(0.55, 0.92, f) * smoothstep(1.0, 0.93, f) * (1.0 - smoothstep(0.35, 0.95, far)); return vec4(softTone(key), cover);
}
/** Five points, r to a tip. */
float star5(vec2 p, float r) {
  const vec2 k1 = vec2(0.809017, -0.587785), k2 = vec2(-0.809017, -0.587785);
  p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r;
  vec2 ba = 0.50 * vec2(0.587785, 0.809017) * vec2(1.0, 1.0) - vec2(0.0, 1.0); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05), to = at - uTorn.xy; float r = length(to * vec2(uTorn.w, 1.0)), a = atan(to.y, to.x);
  float in_ = smoothstep(uTorn.z * 2.6, 0.0, r);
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
  c += PALE * 0.09 * smoothstep(0.45, 0.8, ray) * exp(-max(r - uTorn.z * 0.5, 0.0) * 2.0);
  // The horizon, warm where the day waits, and the clouds the snore has torn apart.
  c = mix(c, DAWN, 0.62 * exp(-pow((at.y - 0.05) / 0.12, 2.0)));
  // The whirl, going into the haze low down; then the sea of cloud, far and near.
  vec4 b = whirled(at); c = mix(c, mix(b.rgb, vec3(0.52, 0.50, 0.86), 0.5 * smoothstep(0.42, 0.16, at.y)), b.a * smoothstep(0.08, 0.26, at.y));
  b = softly(at, 0, ${FAR_BANK.length}, -0.2, vec2(0.0, 1.0), 0.1); c = mix(c, mix(b.rgb, vec3(0.86, 0.68, 0.90), 0.5), b.a * 0.95);
  b = softly(at, ${FAR_BANK.length}, ${SEA.length}, -0.3, normalize(vec2(0.2, 1.0)), 0.0); return mix(c, mix(b.rgb, vec3(0.60, 0.60, 0.95), 0.2), b.a);
}
`;
