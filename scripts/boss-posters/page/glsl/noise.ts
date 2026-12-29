/** Noise the scenes are textured with. */
export const NOISE = /* glsl */ `
float hash1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 hash33(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}
float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm2(vec2 p) {
  float sum = 0.0, high = 0.5;
  for (int i = 0; i < 5; i++) { sum += high * noise2(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; high *= 0.5; }
  return sum;
}
float fbm3(vec3 p) {
  float sum = 0.0, high = 0.5;
  for (int i = 0; i < 4; i++) { sum += high * noise3(p); p = p * 2.03 + 7.1; high *= 0.5; }
  return sum;
}
/** Round heads packed together, as smoke and storm clouds pile up: 1 on a head, 0 in the creases. */
float heads(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  float sum = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 cell = vec3(x, y, z), to = cell + 0.15 + 0.7 * hash33(i + cell) - f;
    sum += exp(-20.0 * dot(to, to));
  }
  // Melted together, or the creases would be cut like a gem's facets.
  return 1.0 - clamp(-log(sum) / 20.0 * 1.35 + 0.05, 0.0, 1.0);
}
`;
