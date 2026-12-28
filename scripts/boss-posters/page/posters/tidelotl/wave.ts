// The wave Tidelotl calls (GLSL): glass with the sun in it, its lip one curling
// sheet torn into a few great claws, foam streaming down its face.

/** After WATER and MARCH (water.ts). */
export const WAVE = /* glsl */ `
/** Where its foot is (x, z), how it lies, how tall; then along it, where its crest is and how far that reaches. */
uniform vec4 uWave; uniform vec2 uCrest;
/** In the wave's own ways: x how it falls, y up, z along it; its height there in w. */
vec4 inWave(vec3 p) {
  vec3 q = p - vec3(uWave.x, 0.0, uWave.y); q.xz = turn(uWave.z) * q.xz; float s = q.z;
  // Tallest at its crest, lower where it has yet to rise.
  float tall = uWave.w * (0.30 + 0.70 * exp(-pow((s - uCrest.x) / uCrest.y, 2.0))); return vec4(q, tall);
}
/** How far the lip reaches at a place along it: great claws, no two alike, and small ones on their sides. */
float claws(float s) {
  float at = s * 0.42 + 0.55 * noise2(vec2(s * 0.22, 3.0)), i = floor(at), f = fract(at), size = 0.55 + 0.45 * hash1(i + 4.0);
  float great = pow(1.0 - abs(f - 0.62) / (f < 0.62 ? 0.62 : 0.38), 1.6) * size; float g = fract(at * 3.0 + 0.3), small = pow(1.0 - abs(g - 0.6) / (g < 0.6 ? 0.6 : 0.4), 1.4);
  return 0.50 * great + 0.06 * small - 0.18;
}
/** Under 0 inside the water. */
float waterAt(vec4 q) { vec2 cut = q.xy / q.w; return curling(cut, claws(q.z)) * q.w * 0.62; }
vec2 wave(vec3 p) {
  vec4 q = inWave(p); float d = waterAt(q); if (d > 1.6) return vec2(d - 0.8, -4.0);
  return vec2(d + 0.10 * (noise2(vec2(q.z * 0.9, length(q.xy / q.w) * 3.0)) - 0.5), -4.0);
}
/** The water, and the foam that streams along its hollow. */
vec3 waveColor(vec3 p, vec3 n, vec3 way) {
  vec4 q = inWave(p); vec2 cut = q.xy / q.w; float round_ = atan(cut.y - 0.42, 0.52 - cut.x), streak = fbm2(vec2(q.z * 0.95 + 0.6 * round_, round_ * 0.8));
  float inner = step(-0.02, cut.x), high = smoothstep(0.15, 0.95, cut.y); vec3 c = waterLit(n, way, 0.10 + 0.95 * cut.y * (0.65 + 0.6 * streak), streak * 1.2);
  // Long threads that part and meet as the water is drawn up, thicker toward the lip.
  vec2 along = vec2(q.z * 1.5 + 0.9 * noise2(vec2(q.z * 0.5, round_ * 1.6)), round_ * 0.55); float threads = 1.0 - abs(2.0 * fbm2(along * 1.7 + 5.0) - 0.95);
  threads = smoothstep(0.90 - 0.10 * high, 0.99, threads) * (0.35 + 0.65 * noise2(vec2(q.z * 0.8, round_ * 2.2))) + 0.5 * smoothstep(0.28, 0.0, cut.y);
  // The lip itself is white water.
  float lip = smoothstep(-0.26, -0.02, cut.x - 0.74 - claws(q.z) + 0.10 * (fbm2(vec2(q.z * 1.3, cut.x * 7.0)) - 0.5)) + smoothstep(0.90, 1.0, cut.y) * 0.8;
  return mix(c, FOAM * mix(vec3(0.62, 0.90, 0.96), vec3(1.0), high), clamp(threads * 0.8 * inner + lip, 0.0, 0.94));
}
`;
/** After WAVE: its foam and mist, soft all through, with no line of its own. */
export const FROTH = /* glsl */ `
/** How thick the foam is at a place: over 0 in it. */
float froth(vec3 p) {
  vec4 q = inWave(p); vec2 cut = q.xy / q.w; float d = max(waterAt(q), 0.0), lip = smoothstep(-0.16, 0.0, cut.x - 0.74 - claws(q.z)), crest = 0.55 * smoothstep(0.88, 1.0, cut.y) * smoothstep(-0.6, 0.0, cut.x);
  float rough = fbm3(p * vec3(0.75, 0.75, 0.75)) - 0.5, on = max(lip, crest) * 0.46 - d + 0.75 * rough * max(lip, crest);
  // Where it breaks out of the sea: a long low bank.
  float bank = 1.9 + 1.9 * noise2(vec2(q.z * 0.30, 7.0)), low = (1.0 - pow((q.x - 1.8) / 3.0, 2.0)) * bank - p.y + 1.5 * rough; return max(max(lip, crest) > 0.01 ? on : -1.0, 0.5 * low);
}
/** The foam between the eye and \`far\`: its color, and how much it hides. */
vec4 frothOn(vec3 from, vec3 way, float far, float start) {
  const int STEPS = 110; float near = 3.0, step_ = (min(far, 34.0) - near) / float(STEPS), t = near + step_ * start, clear_ = 1.0; vec3 sum = vec3(0.0); if (step_ <= 0.0) return vec4(0.0);
  for (int i = 0; i < STEPS && clear_ > 0.02; i++, t += step_) {
    vec3 p = from + way * t; if (p.y < -0.1) break; float thick = froth(p); if (thick <= 0.0) continue;
    float sunny = exp(-2.6 * max(0.0, froth(p + SUN * 0.6)) - 1.8 * max(0.0, froth(p + SUN * 1.6))), hides = 1.0 - exp(-smoothstep(0.0, 0.42, thick) * step_ * 5.5);
    sum += clear_ * hides * mix(FOAM_SHADE * vec3(0.66, 0.84, 0.96), FOAM * 1.06, sunny); clear_ *= 1.0 - hides;
  }
  return vec4(sum, 1.0 - clear_);
}
`;
