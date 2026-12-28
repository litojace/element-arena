// The cotton clouds over Cragmuff's arena: a few big banks set by hand, each of
// round heads melted together, lit on the sun's side and lilac on the other.
export const CLOUDS = /* glsl */ `
/** One bank as color and cover: its foot's middle, half its width, its height. */
vec4 bank(vec2 at, vec2 foot, float wide, float tall, float seed) {
  vec2 p = at - foot;
  p += 0.012 * wide / 0.3 * (vec2(noise2(at * 34.0 + seed), noise2(at * 34.0 + seed + 9.0)) - 0.5);
  float sum = 0.0, most = 0.0; vec3 facing = vec3(0.0);
  for (float i = 0.0; i < 22.0; i++) {
    float row = mod(i, 2.0), t = (i + 0.5) / 11.0 - 1.0, crown = 1.0 - t * t;
    float r = wide * (0.13 + 0.17 * crown) * (0.78 + 0.5 * hash2(vec2(i, seed)));
    vec2 to = (p - vec2(t * wide * 0.86, r * 0.5 + tall * crown * (0.25 + 0.55 * row) * (0.6 + 0.6 * hash2(vec2(seed, i))))) / r;
    float up = 1.0 - dot(to, to), weight = exp(9.0 * up);
    most = max(most, smoothstep(0.0, 0.05, up));
    facing += weight * vec3(to, sqrt(max(up, 0.0))); sum += weight;
  }
  vec3 n = normalize(facing / sum + vec3(0.0, 0.0, 0.05));
  // Each head turns from the sun a little, the whole bank a lot.
  float lit = 0.40 + 0.46 * dot(n, normalize(vec3(-0.70, 0.62, 0.25))) + 0.34 * (p.y / (tall + 0.42 * wide) - 0.58) - 0.12 * p.x / wide;
  vec3 c = mix(vec3(0.60, 0.50, 0.62), vec3(0.88, 0.70, 0.62), smoothstep(0.18, 0.46, lit));
  c = mix(c, vec3(1.0, 0.87, 0.64), smoothstep(0.42, 0.66, lit));
  c = mix(c, vec3(1.0, 0.95, 0.80), smoothstep(0.72, 0.95, lit));
  // Its foot melts into the haze.
  return vec4(c, most * smoothstep(-0.02, 0.22, p.y / tall));
}
/** at: the way's turn to the right and its height, both about radians. */
vec3 clouded(vec3 c, vec2 at) {
  vec4 b = bank(at, vec2(0.14, 0.05), 0.30, 0.10, 11.0); c = mix(c, mix(b.rgb, vec3(1.0, 0.82, 0.56), 0.22), b.a * 0.92);
  b = bank(at, vec2(0.55, 0.10), 0.30, 0.17, 7.0); c = mix(c, b.rgb, b.a * 0.94);
  b = bank(at, vec2(-0.50, 0.13), 0.31, 0.22, 5.0); c = mix(c, b.rgb, b.a * 0.96);
  return c;
}
`;
