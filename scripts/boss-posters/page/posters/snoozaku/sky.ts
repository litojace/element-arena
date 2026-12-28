// The night over the Cloud Deck (GLSL): a lid of cloud torn open round where
// Snoozaku snores, its edges curling away from the hole, stars and a pale light
// behind it, and a sea of cloud under the deck.
export const SKY = /* glsl */ `
/** The hole: its middle on the sky (across, up), how wide, how far its edge is wound round. */
uniform vec4 uTorn;
const vec3 NIGHT = vec3(0.045, 0.085, 0.33), MIDNIGHT = vec3(0.10, 0.22, 0.62), PALE = vec3(0.62, 0.82, 1.0), DAWN = vec3(0.98, 0.66, 0.72);
float piled(vec2 at) { return heads(vec3(at, 2.0)) * 0.62 + heads(vec3(at * 2.3, 5.0)) * 0.38; }
/** Five points, r to a tip. */
float star5(vec2 p, float r) {
  const vec2 k1 = vec2(0.809017, -0.587785), k2 = vec2(-0.809017, -0.587785);
  p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r;
  vec2 ba = 0.50 * vec2(0.587785, 0.809017) * vec2(1.0, 1.0) - vec2(0.0, 1.0); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
/** The lid: rounds of cotton heads about the hole, the outer ones first, each round wound a little further. */
vec4 lidOver(vec2 to, float r) {
  vec3 c = vec3(0.0); float cover = 0.0;
  for (float k = 7.0; k >= 0.0; k--) {
    float R = uTorn.z + 0.03 + 0.115 * k + 0.012 * k * k, many = 17.0 + 3.0 * k, size = 0.105 + 0.017 * k; if (r < R - size * 1.9) continue;
    vec2 p = turn(uTorn.w * k * 0.4 + k) * to; float a = atan(p.y, p.x), one = 6.28318 / many, at = floor(a / one), sum = 0.0, most = 0.0; vec3 facing = vec3(0.0); float bright = 0.0;
    for (float n = -2.0; n <= 2.0; n++) for (float m = 0.0; m < 2.0; m++) {
      float id = mod(at + n + many, many), s = hash2(vec2(id + 3.0 * m, k + 7.0 * m)), b = (at + n + 0.5 + 0.5 * m + 0.5 * (s - 0.5)) * one;
      float w = size * (m < 0.5 ? 0.80 + 0.55 * s : 0.45 + 0.4 * s); vec2 o = (p - (R + size * (m < 0.5 ? 0.45 * (s - 0.3) : -0.35 - 0.5 * s)) * vec2(cos(b), sin(b))) / w;
      float up = 1.0 - dot(o, o), weight = exp(20.0 * up); most = max(most, smoothstep(0.0, 0.035, up)); facing += weight * vec3(o, sqrt(max(up, 0.0))); sum += weight;
    }
    float brim = most; if (r > R) most = 1.0;
    vec3 f = normalize(facing / sum + vec3(0.0, 0.0, 0.05)); float toHole = dot(f.xy, -normalize(p));
    float light = 0.60 + 0.50 * toHole + 0.14 * f.z - 0.095 * k; light = mix(light, stepped(light, 6.0), 0.5);
    vec3 own = mix(vec3(0.10, 0.12, 0.42), vec3(0.34, 0.40, 0.84), smoothstep(-0.10, 0.42, light));
    own = mix(own, vec3(0.74, 0.79, 1.0), smoothstep(0.42, 0.74, light)); own = mix(own, vec3(1.0, 0.95, 0.90), smoothstep(0.80, 1.0, light));
    c = mix(c, own, most); cover = max(cover, most);
  }
  return vec4(c, cover);
}
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05), to = at - uTorn.xy; float r = length(to * vec2(1.0, 1.12)), a = atan(to.y, to.x);
  float in_ = smoothstep(uTorn.z * 1.3, 0.0, r);
  vec3 c = mix(MIDNIGHT, NIGHT, smoothstep(0.0, 0.9, at.y));
  c = mix(c, PALE, 0.62 * in_ * in_ + 0.16 * in_);
  // Stars, a few of them large enough to have points.
  vec2 cell = at * 15.0, f = fract(cell) - 0.5; float s = hash2(floor(cell));
  f -= 0.5 * (vec2(fract(s * 71.0), fract(s * 37.0)) - 0.5);
  c += vec3(1.0, 0.95, 0.80) * step(0.60, s) * smoothstep(0.018, -0.018, star5(turn(s * 6.0) * f, 0.05 + 0.10 * step(0.86, s)));
  // Rays that fall out of the hole.
  float ray = noise2(vec2(a * 7.0, 1.0)) * 0.6 + noise2(vec2(a * 17.0, 4.0)) * 0.4;
  vec4 lid = lidOver(to, r);
  c = mix(c, lid.rgb, lid.a);
  c += PALE * 0.16 * smoothstep(0.45, 0.8, ray) * exp(-max(r - uTorn.z * 0.5, 0.0) * 2.0);
  // The horizon, warm where the day waits, and the sea of cloud before it.
  c = mix(c, DAWN, 0.62 * exp(-pow((at.y - 0.05) / 0.10, 2.0)));
  for (float i = 0.0; i < 3.0; i++) {
    vec2 g = vec2(at.x * (9.0 - 2.4 * i) + i * 5.0, at.y * (12.0 - 3.0 * i)); float b = piled(g), top = 0.085 - 0.055 * i + 0.075 * (b - 0.5) + 0.03 * noise2(vec2(at.x * 3.0, i));
    float l = clamp((b - piled(g + vec2(-0.1, 0.34))) * 1.3 + 0.52, 0.0, 1.0); l = stepped(l, 4.0);
    vec3 sea = mix(vec3(0.34, 0.36, 0.78), vec3(0.96, 0.82, 0.92), l); sea = mix(sea, vec3(0.70, 0.66, 0.96), 0.45 - 0.15 * i);
    c = mix(c, sea, smoothstep(0.008, -0.008, at.y - top));
  }
  return c;
}
`;
