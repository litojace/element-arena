// The wave Tidelotl calls (GLSL): glass with the sun in it, its lip one curling
// sheet, foam drawn up its face. Its white water is foam.ts.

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
  return 0.24 * great + 0.04 * small - 0.08;
}
/** How high its crown is, u along the way it falls, in its own height. */
float crownAt(float u) { return (u < 0.0 ? 1.0 / (1.0 + 1.7 * u * u) : 1.0 - 0.10 * u) - 0.34 * pow(max(u - 0.10, 0.0), 2.0); }
/** Under 0 inside the water. */
float waterAt(vec4 q) { vec2 cut = q.xy / q.w; return curling(cut, claws(q.z)) * q.w * 0.62; }
vec2 wave(vec3 p) {
  vec4 q = inWave(p); float d = waterAt(q); if (d > 1.6) return vec2(d - 0.8, -4.0);
  return vec2(d + 0.10 * (noise2(vec2(q.z * 0.9, length(q.xy / q.w) * 3.0)) - 0.5), -4.0);
}
/** The water, and the foam that streams along its hollow. */
vec3 waveColor(vec3 p, vec3 n, vec3 way) {
  vec4 q = inWave(p); vec2 cut = q.xy / q.w; float round_ = atan(cut.y - 0.42, 0.52 - cut.x), streak = fbm2(vec2(q.z * 0.95 + 0.6 * round_, round_ * 0.8));
  float inner = step(-0.02, cut.x), high = smoothstep(0.15, 0.95, cut.y), reach = 0.74 + claws(q.z);
  vec3 c = waterLit(n, way, 0.10 + 0.95 * cut.y * (0.65 + 0.6 * streak), streak * 1.2);
  // Light comes through the thin water at the top; the hollow under the lip lies in its shade.
  c += vec3(0.30, 0.42, 0.16) * smoothstep(0.62, 0.86, cut.y) * smoothstep(0.75, 0.30, cut.x) * inner;
  // It runs the lip's whole length, deeper here and shallower there, and the water's own streaks run into it.
  float drawn = fbm2(vec2(q.z * 2.1 + 1.2 * noise2(vec2(q.z * 0.5, round_ * 1.6)), round_ * 0.7) + 11.0), deep_ = 0.16 + 0.30 * noise2(vec2(q.z * 0.55, 21.0));
  c *= 1.0 - 0.62 * inner * smoothstep(deep_, 0.0, reach - cut.x + 0.30 * (drawn - 0.5)) * smoothstep(0.30, 0.62, cut.y) * (0.45 + 1.1 * drawn);
  // Foam drawn up the face: a net pulled long, closer and thicker toward the lip.
  vec2 along = vec2(q.z * 1.9 + 0.9 * noise2(vec2(q.z * 0.5, round_ * 1.6)), round_ * 2.4);
  float net = lace(along + 1.1 * (vec2(fbm2(along * 0.8), fbm2(along * 0.8 + 7.0)) - 0.5), 0.06 + 0.60 * high * high) * smoothstep(0.25, 0.65, fbm2(vec2(q.z * 0.35, round_ * 0.9)) + 0.40 * high);
  float threads = 1.0 - abs(2.0 * fbm2(vec2(q.z * 2.5 + 1.5 * noise2(vec2(q.z * 0.5, round_ * 1.6)), round_ * 0.94) + 5.0) - 0.95);
  threads = smoothstep(0.92 - 0.08 * high, 0.99, threads) * (0.35 + 0.65 * noise2(vec2(q.z * 0.8, round_ * 2.2)));
  float top = smoothstep(0.90, 1.0, cut.y) * 0.8 + 0.5 * smoothstep(0.28, 0.0, cut.y);
  return mix(c, FOAM * mix(vec3(0.62, 0.90, 0.96), vec3(1.0), high), clamp(max(net * 0.85, threads * 0.6) * inner + top, 0.0, 0.94));
}
`;
