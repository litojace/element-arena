// The wave Tidelotl calls (GLSL): glass with the sun in it, foam boiling on its
// lip and crest and streaming up its hollow.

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
vec2 wave(vec3 p) {
  vec4 q = inWave(p); vec2 cut = q.xy / q.w; float fray = 0.10 * (noise2(vec2(q.z * 0.9, 2.0)) - 0.5) + 0.07 * (noise2(vec2(q.z * 2.7, 5.0)) - 0.5);
  float d = curling(cut, fray) * q.w * 0.62; if (d > 1.6) return vec2(d - 0.8, 4.0);
  d += 0.10 * (noise2(vec2(q.z * 0.9, length(cut) * 3.0)) - 0.5);
  // Its lip and its crest boil over.
  float boil = smoothstep(0.42, 0.72, cut.x) + 0.8 * smoothstep(0.92, 1.0, cut.y) * smoothstep(-0.5, 0.0, cut.x) + smoothstep(0.10, 0.0, cut.y) * 0.6; boil = clamp(boil, 0.0, 1.0);
  float foam = d - boil * (1.05 * heads(p * 0.62) + 0.42 * heads(p * 1.5) - 0.30); return foam < d - 0.10 ? vec2(foam, 11.0) : vec2(d, 4.0);
}
/** The water and the foam streaming up its hollow. */
vec3 waveColor(vec3 p, vec3 n, vec3 way) {
  vec4 q = inWave(p); vec2 cut = q.xy / q.w; float round_ = atan(cut.y - 0.42, 0.52 - cut.x), streak = fbm2(vec2(q.z * 0.95 + 0.6 * round_, round_ * 0.8));
  float inner = step(-0.02, cut.x); vec3 c = waterLit(n, way, 0.10 + 0.95 * cut.y * (0.65 + 0.6 * streak), streak * 1.2);
  float net = lace(vec2(q.z * 0.95, round_ * 1.7 + q.z * 0.12), 0.16 + 0.75 * smoothstep(0.30, 0.0, cut.y) + 0.35 * smoothstep(0.75, 0.95, cut.y)) * smoothstep(0.34, 0.62, noise2(vec2(q.z * 0.42 + 3.0, round_ * 1.5)) + 0.5 * smoothstep(0.3, 0.0, cut.y)); return mix(c, FOAM * mix(vec3(0.62, 0.90, 0.96), vec3(1.0), cut.y), net * 0.75 * inner);
}
`;
