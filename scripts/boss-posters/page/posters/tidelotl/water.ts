// The sea in Tidelotl's posters (GLSL): a breaking wave as a solid, the lace of
// foam on it, and the colors light takes as it comes through.

export const LACE = /* glsl */ `
/** A net of foam: 1 on its threads. More of it with \`much\`, 0 to 1. */
float lace(vec2 p, float much) {
  p += 0.7 * (vec2(noise2(p * 0.7), noise2(p * 0.7 + 9.0)) - 0.5); vec2 i = floor(p), f = fract(p); float a = 8.0, b = 8.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    vec2 c = vec2(x, y); float n = hash2(i + c); vec2 to = c + 0.15 + 0.7 * vec2(n, fract(n * 57.0)) - f; float d = dot(to, to);
    if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  float wide = 0.02 + 0.30 * much * (0.45 + 0.9 * noise2(p * 1.3 + 4.0)); return smoothstep(wide, wide * 0.35, sqrt(b) - sqrt(a));
}
`;
/** The scene sets `SUN`, the way to the sun, and what is beyond everything (`beyond`). */
export const WATER = /* glsl */ `
const vec3 DEEP = vec3(0.01, 0.20, 0.36), SEA = vec3(0.02, 0.46, 0.58), AQUA = vec3(0.24, 0.86, 0.80), GLASS = vec3(0.72, 1.0, 0.82), FOAM = vec3(1.0, 0.99, 0.95), FOAM_SHADE = vec3(0.60, 0.83, 0.95);
${LACE}/** A wave about to fall, cut across: u the way it falls, y up, both in its heights. Under 0 inside. */
float curling(vec2 q, float fray) {
  float u = q.x, y = q.y + 0.34 * pow(max(u - 0.10, 0.0), 2.0);
  float back = 1.0 / (1.0 + 1.7 * u * u), top = u < 0.0 ? back : 1.0 - 0.10 * u, lip = 0.74 + fray;
  float body = smax((y - top) * 0.75, u - lip, 0.10);
  // The hollow under its lip, open the way it falls.
  vec2 e = vec2(min(u - 0.52, 0.0) / 0.50, (y - 0.42) / (0.43 + 0.10 * u)); float hollow = (length(e) - 1.0) * 0.40;
  return smax(body, -hollow, 0.05);
}
/** Foam piled on a lip or a crest: shaded like a cloud, in soft steps. */
vec3 foamLit(vec3 n) { float key = stepped(clamp(dot(n, SUN) * 0.55 + 0.52, 0.0, 1.0), 4.0); return mix(FOAM_SHADE, FOAM, smoothstep(0.15, 0.8, key)); }
/** Water with the light behind it: \`thin\` 1 where it is thinnest. */
vec3 waterLit(vec3 n, vec3 way, float thin, float streak) {
  vec3 c = mix(DEEP, SEA, smoothstep(0.0, 0.35, thin)); c = mix(c, AQUA, smoothstep(0.25, 0.80, thin)); c = mix(c, GLASS, smoothstep(0.75, 1.05, thin) * 0.8);
  c *= 0.80 + 0.42 * stepped(streak, 5.0);
  float grazing = pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 3.0); return c + vec3(0.55, 0.80, 0.95) * grazing * 0.30;
}
`;
/** How a scene is walked through: its things' distances in `near_`, found by a ray. */
export const MARCH = /* glsl */ `
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
vec2 near_(vec3 p);
vec3 nearFacing(vec3 p, float e) {
  vec2 h = vec2(e, -e); return normalize(h.xyy * near_(p + h.xyy).x + h.yyx * near_(p + h.yyx).x + h.yxy * near_(p + h.yxy).x + h.xxx * near_(p + h.xxx).x);
}
float tucked(vec3 p, vec3 n) {
  float shut = 0.0; for (int i = 1; i < 5; i++) { float h = 0.09 * float(i * i); shut += (h - near_(p + n * h).x) / float(i * i); } return clamp(1.0 - 1.1 * shut, 0.0, 1.0);
}
/** How far a ray goes until it meets something in x, and what in y (-1 nothing). */
vec2 met(vec3 from, vec3 way, int steps, float most) {
  float t = 0.4;
  for (int i = 0; i < steps; i++) { vec2 d = near_(from + way * t); if (d.x < 0.0006 * t + 0.001) return vec2(t, d.y); t += d.x * 0.8; if (t > most) break; }
  return vec2(most, -1.0);
}
/** What the boss's own shape keeps the sun off, on whatever lies before it. */
float bossShade(vec3 p) { vec3 on = meetBoss(0, p, SUN); return on.z > 0.0 ? bossPixel(0, on.xy).a : 0.0; }
vec3 facingEye(vec3 n) { return vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0); }
`;
/** A ruin's column, broken off, with a gold ring and weed at the waterline. */
export const COLUMN = /* glsl */ `
/** 1 stone, 2 gold. */
vec2 column(vec3 p, float tall) {
  float out_ = length(p.xz) - 2.0; if (out_ > 0.8) return vec2(out_, 1.0);
  float a = atan(p.z, p.x), flute = 0.06 * abs(sin(a * 7.0)), top = tall + 0.5 * (noise2(p.xz * 1.7) - 0.5) + 0.35 * p.x;
  float shaft = max(length(p.xz) - 0.95 + 0.010 * p.y - flute, p.y - top) * 0.8; float drums = abs(mod(p.y, 1.9) - 0.95); shaft += 0.05 * smoothstep(0.90, 0.95, drums);
  return nearer(vec2(min(shaft, drum(p + vec3(0, 1.0, 0), 1.5, 1.5, 0.08)), 1.0), vec2(ring(p - vec3(0, tall - 1.2, 0), 0.93, 0.11), 2.0));
}
vec3 stoneColor(vec3 p) { vec3 c = vec3(0.98, 0.90, 0.72) * worn(p); return mix(c, vec3(0.16, 0.42, 0.30) * (0.8 + 0.5 * noise3(p * 6.0)), smoothstep(0.35, 0.65, noise3(p * 1.6) + 0.55 - 0.45 * p.y)); }
`;
