// The Sky Terrace at dusk (GLSL): polished obsidian, broken basalt columns,
// three braziers, and over the edge the volcano erupting, its fire leaning to the
// marshmallow held up over it. Its light is the crater's, and Lumiwick's coals.
import { BEADS, LUMP_COUNT } from "./plume";

const MANY = { columns: 8, braziers: 3 };

/** Colors as they show, not as light adds. */
const COLORS = /* glsl */ `
const vec3 DUSK_TOP = vec3(0.10, 0.045, 0.17), DUSK_HIGH = vec3(0.27, 0.065, 0.23), DUSK_MID = vec3(0.70, 0.15, 0.21),
  DUSK_LOW = vec3(1.0, 0.50, 0.22), HAZE = vec3(0.80, 0.27, 0.23);
const vec3 FIRE = vec3(1.0, 0.56, 0.18), FIRE_HOT = vec3(1.0, 0.90, 0.52), FIRE_DEEP = vec3(0.88, 0.22, 0.10);
const vec3 BASALT = vec3(0.235, 0.145, 0.235), SMOKE_LIT = vec3(0.78, 0.58, 0.74), SMOKE_SHADE = vec3(0.17, 0.09, 0.24);
`;
const SKY = /* glsl */ `
/** The evening sky, its high cloud drawn out by the wind. */
vec3 sky(vec3 way) {
  float up = way.y / length(way.xz);
  vec3 c = mix(DUSK_LOW, DUSK_MID, smoothstep(0.0, 0.13, up));
  c = mix(c, DUSK_HIGH, smoothstep(0.09, 0.27, up));
  c = mix(c, DUSK_TOP, smoothstep(0.24, 0.52, up));
  // Along the wind, and across it.
  vec2 at = vec2(way.x / way.z, up);
  at.y -= 0.16 * at.x * at.x - 0.12 * at.x;
  float stroke = fbm2(vec2(at.x * 2.2 + 4.0, at.y * 21.0 + noise2(at * 5.0) * 1.4)),
    thick = smoothstep(0.42, 0.72, stroke) * smoothstep(0.07, 0.2, up);
  c = mix(c, mix(vec3(1.0, 0.44, 0.28), vec3(0.50, 0.11, 0.27), smoothstep(0.10, 0.36, up)), thick * 0.7);
  // Two ridges far off, the nearer one darker.
  float a = way.x / way.z;
  for (int i = 0; i < 2; i++) {
    float n = float(i), ridge = 0.085 - 0.03 * n + (fbm2(vec2(a * (4.0 + 3.0 * n) + 11.0 * n, 2.0 + n)) - 0.5) * 0.13;
    float in_ = smoothstep(ridge + 0.0025, ridge - 0.0025, up);
    c = mix(c, mix(vec3(0.62, 0.17, 0.25), vec3(0.36, 0.09, 0.21), n) + 0.22 * smoothstep(ridge, ridge - 0.1, up) * vec3(1.0, 0.5, 0.2), in_);
  }
  return c;
}
`;
const FAR = /* glsl */ `
uniform vec3 uVolcano;
uniform float uPlume;
uniform vec4 uBeads[${BEADS}];
uniform vec4 uLumps[${LUMP_COUNT}];
uniform vec4 uTails[${LUMP_COUNT}];
const float FOOT = 34.0;

/** How high the cone is, r from its middle, at this angle round it. */
float coneAt(float r, float a, float rim) {
  float torn = (noise2(vec2(a * 5.0, 3.0)) - 0.5) * 3.2 + (noise2(vec2(a * 17.0, 9.0)) - 0.5) * 1.3;
  float out_ = max(r - rim, 0.0) / FOOT;
  float down = 23.0 * pow(out_, 0.66);
  float gully = (noise2(vec2(a * 9.0 + 2.0, r * 0.05)) - 0.5) * 3.4 + (noise2(vec2(a * 26.0, r * 0.12)) - 0.5) * 1.5;
  float lip = exp(-out_ * 26.0);
  return uVolcano.y - down + gully * smoothstep(0.0, 0.16, out_) + torn * lip - smoothstep(rim, rim * 0.55, r) * 7.0;
}
float cone(vec3 p) {
  vec3 q = p - vec3(uVolcano.x, 0.0, uVolcano.z);
  return (q.y - coneAt(length(q.xz), atan(q.x, -q.z), 0.40 * uPlume)) * 0.42;
}
/** A place in the smoke, for its heads: drawn a little long the way the smoke runs. */
vec3 combed(vec3 p, vec3 runs) { vec3 q = (p - uVolcano) / uPlume; return q - runs * dot(q, runs) * 0.16; }
/** The smoke's body, before it piles up in heads: how far along a lock, and which way it runs there. */
float locks(vec3 p, out float along, out vec3 runs) {
  float d = 1e3; along = 0.0; runs = vec3(0.0001, 0.0, 0.0);
  for (int i = 0; i < ${BEADS} - 1; i++) {
    vec4 a = uBeads[i], b = uBeads[i + 1];
    if (a.w <= 0.0 || b.w <= 0.0) continue;
    float one = taper(p, a.xyz, b.xyz, a.w, b.w);
    if (one < d) along = 1.0 - mix(a.w, b.w, along_(p, a.xyz, b.xyz)) / (0.38 * uPlume);
    d = smin(d, one, 0.022 * uPlume);
    runs += normalize(b.xyz - a.xyz) * exp(-14.0 * one / uPlume);
  }
  runs = normalize(runs);
  return d;
}
float plume(vec3 p) {
  vec3 c = uVolcano + vec3(0.75, 1.3, 0.3) * uPlume;
  float round_ = box(p - c, vec3(2.4, 1.6, 0.9) * uPlume, 0.0);
  if (round_ > 0.25 * uPlume) return round_ + 0.1 * uPlume;
  float along; vec3 runs; float d = locks(p, along, runs);
  if (d > 0.14 * uPlume) return d - 0.09 * uPlume;
  float k = 1.0;
  vec3 q = combed(p, runs);
  return (d - uPlume * k * (0.125 * heads(q * 3.7) + 0.050 * heads(q * 8.5) + 0.012 * heads(q * 19.0) - 0.085)) * 0.66;
}
/** The crater's fire: one great tongue and its side ones, all leaning left. */
float fountain(vec3 p) {
  vec3 q = (p - uVolcano) / uPlume;
  if (length(q - vec3(-0.12, 0.5, 0.0)) > 1.3) return (length(q - vec3(-0.12, 0.5, 0.0)) - 1.1) * uPlume;
  float d = 1e3;
  d = smin(d, taper(q, vec3(0.02, -0.25, 0.0), vec3(0.05, 0.15, 0.0), 0.27, 0.23), 0.05);
  d = smin(d, taper(q, vec3(0.05, 0.15, 0.0), vec3(-0.02, 0.45, 0.0), 0.23, 0.18), 0.05);
  d = smin(d, taper(q, vec3(-0.02, 0.45, 0.0), vec3(-0.17, 0.72, 0.0), 0.18, 0.12), 0.05);
  d = smin(d, taper(q, vec3(-0.17, 0.72, 0.0), vec3(-0.4, 0.93, 0.0), 0.12, 0.065), 0.05);
  d = smin(d, taper(q, vec3(-0.4, 0.93, 0.0), vec3(-0.66, 1.02, 0.0), 0.065, 0.006), 0.05);
  d = smin(d, taper(q, vec3(-0.16, -0.1, -0.06), vec3(-0.24, 0.18, -0.06), 0.16, 0.13), 0.05);
  d = smin(d, taper(q, vec3(-0.24, 0.18, -0.06), vec3(-0.42, 0.38, -0.06), 0.13, 0.08), 0.05);
  d = smin(d, taper(q, vec3(-0.42, 0.38, -0.06), vec3(-0.7, 0.45, -0.06), 0.08, 0.006), 0.05);
  d = smin(d, taper(q, vec3(0.18, -0.1, -0.06), vec3(0.27, 0.22, -0.06), 0.16, 0.12), 0.05);
  d = smin(d, taper(q, vec3(0.27, 0.22, -0.06), vec3(0.27, 0.48, -0.06), 0.12, 0.07), 0.05);
  d = smin(d, taper(q, vec3(0.27, 0.48, -0.06), vec3(0.14, 0.72, -0.06), 0.07, 0.006), 0.05);
  d = smin(d, taper(q, vec3(0.05, 0.35, 0.04), vec3(0.1, 0.66, 0.04), 0.13, 0.09), 0.05);
  d = smin(d, taper(q, vec3(0.1, 0.66, 0.04), vec3(0.02, 0.95, 0.04), 0.09, 0.05), 0.05);
  d = smin(d, taper(q, vec3(0.02, 0.95, 0.04), vec3(-0.16, 1.2, 0.04), 0.05, 0.006), 0.05);
  return d * uPlume * 0.8;
}
float lumps(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < ${LUMP_COUNT}; i++) d = min(d, taper(p, uLumps[i].xyz, uTails[i].xyz, uLumps[i].w, uTails[i].w));
  return d;
}
float fire(vec3 p) { return min(fountain(p), lumps(p)); }
/** Hot low in its heart, orange up its tongues, red at their rims and tips. */
vec3 fireColor(vec3 p, vec3 n, vec3 way) {
  vec3 q = (p - uVolcano) / uPlume;
  float high = clamp(q.y + 0.42 * length(vec2(q.x + 0.12 * q.y, 0.0)), 0.0, 1.2),
    lick = noise2(vec2(q.x * 7.0 + q.y * 2.0, q.y * 2.6)) - 0.5;
  float heat = stepped(0.28 + 0.86 * clamp(-dot(n, way), 0.0, 1.0) - 0.62 * high + 0.30 * lick, 7.0);
  return mix(mix(FIRE_DEEP, vec3(1.0, 0.44, 0.11), smoothstep(0.02, 0.30, heat)), FIRE_HOT, smoothstep(0.40, 0.92, heat));
}
float far_(vec3 p) { return min(min(cone(p), plume(p)), fire(p)); }
vec3 farFacing(vec3 p) {
  vec2 e = vec2(0.11, -0.11);
  return normalize(e.xyy * far_(p + e.xyy) + e.yyx * far_(p + e.yyx) + e.yxy * far_(p + e.yxy) + e.xxx * far_(p + e.xxx));
}
vec3 smokeColor(vec3 p, vec3 n) {
  vec3 mouth = uVolcano + vec3(-0.1, 0.4, -0.1) * uPlume, to = mouth - p;
  float near = length(to) / uPlume;
  // The crater's fire on its underside, dying out as it climbs.
  float under = clamp(dot(n, normalize(to + vec3(0.0, -0.35, -0.25) * uPlume)) * 0.62 + 0.38, 0.0, 1.0) * exp(-near * near * 0.55);
  float day = clamp(dot(n, normalize(vec3(0.35, 0.8, -0.45))) * 0.6 + 0.4, 0.0, 1.0);
  vec3 c = mix(SMOKE_SHADE, SMOKE_LIT, mix(day * day * 1.15, stepped(day * day * 1.15, 5.0), 0.45));
  c = mix(c, vec3(1.0, 0.33, 0.12), clamp(mix(under * 1.75 - 0.14, stepped(under * 1.75 - 0.14, 5.0), 0.45), 0.0, 1.0) * 0.94);
  c = mix(c, vec3(1.0, 0.72, 0.30), smoothstep(0.46, 0.80, under));
  float along; vec3 runs; locks(p, along, runs);
  float crease = heads(combed(p, runs) * 3.7) * 0.6 + heads(combed(p, runs) * 8.5) * 0.4;
  return c * (0.60 + 0.52 * smoothstep(0.2, 0.75, crease));
}
vec3 coneColor(vec3 p, vec3 n, out float glow) {
  vec3 q = p - uVolcano; float r = length(q.xz), a = atan(q.x, -q.z), rim = 0.40 * uPlume;
  float side = clamp(dot(n, normalize(vec3(-0.55, 0.55, -0.45))), 0.0, 1.0);
  vec3 c = mix(vec3(0.12, 0.045, 0.15), vec3(0.40, 0.15, 0.25), stepped(side, 4.0));
  c *= 0.82 + 0.36 * fbm2(vec2(a * 14.0, r * 0.35));
  float below = max(uVolcano.y - p.y, 0.0);
  c += vec3(0.75, 0.24, 0.06) * exp(-below * 0.42) * 0.75;
  // Lava runs down three gullies.
  float hot = 0.0;
  for (int i = 0; i < 3; i++) {
    float n_ = float(i), mid = -0.62 + 0.66 * n_ + (noise2(vec2(r * 0.16, 5.0 + n_ * 7.0)) - 0.5) * 0.42, long_ = 17.0 - 4.5 * abs(n_ - 1.0);
    float wide = (0.62 + 0.05 * below) * smoothstep(long_, long_ * 0.35, below);
    hot = max(hot, smoothstep(wide, wide * 0.35, abs(a - mid) * r) * step(rim * 0.8, r) * step(0.01, wide));
  }
  c = mix(c, mix(FIRE_DEEP, FIRE_HOT, smoothstep(0.45, 1.0, hot) * exp(-below * 0.06)), smoothstep(0.05, 0.5, hot));
  glow = hot * 0.9;
  return c;
}
`;
const NEAR = /* glsl */ `
uniform vec3 uKey;
uniform vec3 uBrazier[${MANY.braziers}];
uniform vec4 uColumns[${MANY.columns}];

/** What is nearest in y: 1 column, 2 plinth, 3 iron, 4 flame. */
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
float column(vec3 p, float r, float h, float n) {
  float round_ = length(p.xz) - r * 1.5;
  if (max(round_, p.y - h - 1.0) > 1.0) return max(round_, p.y - h - 1.0) - 0.3;
  p.xz = turn(n * 1.7) * p.xz;
  float shaft = hexagon(p.xz, r * (1.0 - 0.012 * p.y));
  // Drums, with worn joints.
  float joint = abs(fract(p.y / 1.55 + n * 0.3) - 0.5) * 1.55;
  shaft += 0.07 * smoothstep(0.10, 0.0, joint) + (noise3(p * 2.3 + n) - 0.5) * 0.12;
  // Broken on a slant.
  float top = p.y - h + (p.x * sin(n * 3.1) + p.z * cos(n * 2.3)) * 0.55 + (noise3(p * 1.7 + n * 5.0) - 0.5) * 0.9;
  float body = smax(shaft, top, 0.12);
  float base = box(p - vec3(0.0, 0.2, 0.0), vec3(r * 1.32, 0.26, r * 1.32), 0.06);
  return min(body, base) * 0.8;
}
float flame(vec3 p, float n) {
  // Blown the way the ribbons are.
  float lick = sin(n * 2.4) * 0.09;
  float d = taper(p, vec3(0.0, 1.52, 0.0), vec3(0.06, 1.95 + lick, 0.0), 0.36, 0.33);
  d = smin(d, taper(p, vec3(0.06, 1.95 + lick, 0.0), vec3(-0.22, 2.36 + lick, 0.0), 0.33, 0.21), 0.16);
  d = smin(d, taper(p, vec3(-0.22, 2.36 + lick, 0.0), vec3(-0.82, 2.60 + lick * 2.0, 0.0), 0.21, 0.015), 0.10);
  d = smin(d, taper(p, vec3(-0.1, 1.72, 0.0), vec3(-0.74, 2.02, 0.0), 0.24, 0.015), 0.12);
  return d;
}
vec2 brazier(vec3 p, float n) {
  float round_ = length(p - vec3(0.0, 1.3, 0.0)) - 1.75;
  if (round_ > 0.6) return vec2(round_, 2.0);
  float stone = min(drum(p, 0.95, 0.24, 0.05), drum(p - vec3(0, 0.24, 0), 0.72, 0.2, 0.05));
  stone = min(stone, smax(drum(p - vec3(0, 0.4, 0), 0.30 + 0.12 * abs(p.y - 0.85), 0.85, 0.03), -1.0, 0.01));
  vec3 q = p - vec3(0.0, 1.72, 0.0);
  float bowl = smax(length(q * vec3(1.0, 1.15, 1.0)) - 0.70, q.y + 0.14, 0.03);
  bowl = max(bowl, -(length(q * vec3(1.0, 1.15, 1.0)) - 0.60));
  bowl = min(bowl, ring(p - vec3(0, 1.57, 0), 0.68, 0.065));
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + 0.3; bowl = min(bowl, taper(p, vec3(cos(a) * 0.68, 1.55, sin(a) * 0.68), vec3(cos(a) * 0.86, 1.92, sin(a) * 0.86), 0.055, 0.02)); }
  vec2 d = nearer(vec2(stone, 2.0), vec2(bowl, 3.0));
  return nearer(d, vec2(flame(p, n), 4.0));
}
vec2 near_(vec3 p) {
  vec2 d = vec2(1e3, 0.0);
  for (int i = 0; i < ${MANY.columns}; i++) { vec4 c = uColumns[i]; d = nearer(d, vec2(column(p - vec3(c.x, 0.0, c.y), c.z, c.w, float(i) + 1.0), 1.0)); }
  for (int i = 0; i < ${MANY.braziers}; i++) d = nearer(d, brazier(p - uBrazier[i], float(i)));
  return d;
}
vec3 nearFacing(vec3 p) {
  vec2 e = vec2(0.012, -0.012);
  return normalize(e.xyy * near_(p + e.xyy).x + e.yyx * near_(p + e.yyx).x + e.yxy * near_(p + e.yxy).x + e.xxx * near_(p + e.xxx).x);
}
/** Lumiwick's coals and the braziers on something at p. */
vec3 fires(vec3 p, vec3 n) {
  vec3 to = uKey - p; float far = length(to);
  float key = stepped(clamp(dot(n, to / far), 0.0, 1.0) * 26.0 / (12.0 + far * far), 5.0);
  vec3 c = FIRE * key * 1.25;
  for (int i = 0; i < ${MANY.braziers}; i++) {
    to = uBrazier[i] + vec3(-0.1, 2.1, 0.0) - p; far = length(to);
    c += FIRE * stepped(clamp(dot(n, to / far) * 0.8 + 0.2, 0.0, 1.0) * 1.5 / (0.9 + far * far), 4.0);
  }
  return c;
}
vec3 nearColor(vec3 p, vec3 n, vec3 way, float thing, out float glow) {
  glow = 0.0;
  if (thing > 3.5) {
    float thick = clamp(-dot(n, way), 0.0, 1.0), high = 0.0;
    for (int i = 0; i < ${MANY.braziers}; i++) { vec3 q = p - uBrazier[i]; if (length(q.xz) < 1.6) high = clamp((q.y - 1.5) / 1.2, 0.0, 1.0); }
    glow = 1.0;
    float heat = stepped(0.25 + 0.8 * thick - 0.5 * high, 5.0);
    return mix(mix(FIRE_DEEP, FIRE, smoothstep(0.0, 0.5, heat)), FIRE_HOT, smoothstep(0.45, 1.0, heat));
  }
  vec3 own = thing > 2.5 ? vec3(0.20, 0.12, 0.17) : BASALT * worn(p);
  // The sky's rose from above, the horizon's coral from behind.
  float above = n.y * 0.5 + 0.5, behind = clamp(dot(n, normalize(vec3(0.5, 0.15, 0.9))), 0.0, 1.0);
  vec3 c = own * mix(vec3(0.62, 0.42, 0.72), vec3(1.35, 0.72, 0.88), stepped(above, 4.0));
  c += vec3(0.95, 0.34, 0.26) * pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 2.2) * (0.18 + 0.75 * behind);
  c += fires(p, n) * mix(own * 2.6, vec3(1.0), 0.18);
  // Seams of ember in the stone, low down.
  float seam = abs(noise3(p * 1.15 + 3.0) - 0.5);
  if (thing < 1.5) { float hot = smoothstep(0.022, 0.0, seam) * smoothstep(3.6, 0.0, p.y); c = mix(c, FIRE, hot * 0.85); glow = hot * 0.5; }
  return c;
}
`;
const WORLD = /* glsl */ `
/** Everything but the floor. */
Seen world(vec3 from, vec3 way, float start) {
  float t = start;
  for (int i = 0; i < 150; i++) {
    vec3 p = from + way * t; vec2 d = near_(p);
    if (d.x < 0.0008 * t + 0.0015) {
      vec3 n = nearFacing(p); float glow; vec3 c = nearColor(p, n, way, d.y, glow);
      // What stands nearest is a dark frame.
      c *= mix(0.50, 1.0, max(smoothstep(9.0, 17.0, t), glow));
      // Air between: rose, and most at the foot.
      float air = (1.0 - exp(-max(t - 12.0, 0.0) * 0.028)) * (1.0 - glow);
      return Seen(mix(c, HAZE, air * mix(0.95, 0.55, clamp(p.y / 7.0, 0.0, 1.0))), glow, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, d.y + uFold(p));
    }
    t += d.x;
    if (t > 46.0 || p.y > 16.0) break;
  }
  t = 48.0;
  for (int i = 0; i < 170; i++) {
    vec3 p = from + way * t; float a = cone(p), b = plume(p), f = fire(p), d = min(min(a, b), f);
    if (d < 0.0007 * t) {
      vec3 n = farFacing(p); float glow = 0.0; bool smoke = b < a;
      if (f <= min(a, b)) return Seen(fireColor(p, n, way), 1.0, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, 12.0);
      vec3 c = smoke ? smokeColor(p, n) : coneColor(p, n, glow);
      float air = smoke ? 0.04 : mix(0.72, 0.04, smoothstep(-3.0, 11.0, p.y));
      return Seen(mix(c, HAZE, air * (1.0 - glow)), glow, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, smoke ? 11.0 : 10.0);
    }
    t += d;
    if (t > 170.0) break;
  }
  return Seen(sky(way), 0.0, vec3(0.0), 1000.0, -1.0);
}
/** The floor's slabs: dark lines between them, and two rings of gold let in. */
vec3 slabs(vec2 at, float px, out float line) {
  float r = length(at), a = atan(at.x, at.y), row = floor(r / 2.7), many = 8.0 + 4.0 * row;
  float across = abs(fract(a / 6.28318 * many + row * 0.5) - 0.5) / many * 6.28318 * r, along = abs(fract(r / 2.7) - 0.5) * 2.7;
  float gap = min(6.28318 * r / many * 0.5 - across, 1.35 - along);
  line = smoothstep(0.035 + px, 0.012, gap) * min(1.0, 0.03 / px);
  float gold = min(abs(r - 5.4), abs(r - 6.0));
  float tooth = abs(r - 5.7) - 0.17 * abs(fract(a * 7.639) - 0.5) * 2.0;
  float inlay = max(smoothstep(0.05 + px, 0.03, gold), smoothstep(0.01 + px, -0.01, tooth)) * min(1.0, 0.05 / px);
  vec3 own = vec3(0.045, 0.02, 0.055) * (0.8 + 0.5 * hash2(vec2(row, floor(a / 6.28318 * many + row * 0.5))));
  return mix(own, vec3(0.62, 0.32, 0.12), inlay);
}
const float EDGE = 27.0;
Seen scene(vec3 from, vec3 way) {
  float far = way.y < 0.0 ? -from.y / way.y : 1e4;
  vec3 p = from + way * far;
  vec2 at = p.xz - vec2(uBossAt[0].x * 0.6, 2.0);
  bool onFloor = far < 1e3 && length(at) < EDGE;
  Seen s = world(from, way, 1.0);
  if (!onFloor || s.far < far) return s;
  float line; vec3 own = slabs(at, far * 0.0012 / max(-way.y, 0.02) * 0.4, line);
  // Hand polished: the mirror waves a little, more further off.
  vec2 wave = vec2(noise2(p.xz * vec2(1.3, 0.5)) - 0.5, noise2(p.xz * vec2(1.1, 0.6) + 9.0) - 0.5) * 0.028;
  vec3 n = normalize(vec3(wave.x, 1.0, wave.y)), back = reflect(way, n);
  back.y = abs(back.y);
  Seen m = world(p + vec3(0.0, 0.02, 0.0), back, 0.05);
  vec3 mirrored = m.color;
  vec3 on = meetBoss(0, p, back);
  if (on.z > 0.0 && on.z < m.far) { vec4 b = bossPixel(0, on.xy); mirrored = mirrored * (1.0 - b.a) + b.rgb * 1.04; }
  float shine = mix(0.30, 0.74, pow(1.0 - clamp(-way.y, 0.0, 1.0), 5.0));
  vec3 c = own + mirrored * shine * mix(vec3(0.80, 0.56, 0.68), vec3(1.0), 0.3);
  // Its own light pools under it, and its body's shade in the middle of the pool.
  vec2 under = p.xz - uBossAt[0].xz; float r = length(under * vec2(1.0, 0.8));
  c += FIRE * 0.42 * exp(-r * r * 0.055) * vec3(1.0, 0.72, 0.6);
  c *= 1.0 - 0.30 * exp(-r * r * 0.5);
  for (int i = 0; i < ${MANY.braziers}; i++) { float b = length(p.xz - uBrazier[i].xz); c += FIRE * 0.34 * exp(-b * b * 0.35); }
  c = mix(c, c * 0.45, line);
  c = mix(c, HAZE, 0.42 * smoothstep(16.0, 40.0, far));
  return Seen(c, 0.0, vec3(0.0, 1.0, 0.0), far, 20.0);
}
`;
export const SCENE =
  COLORS + SKY + FAR + "float uFold(vec3 p) { return 0.0; }\n" + NEAR + WORLD;

/** The eruption is its light from the right, its own coals from below; dusk is on its back. */
export const LIT = /* glsl */ `
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  vec3 light = normalize(vec3(0.72, 0.42, 0.55));
  float key = stepped(dot(n, light) * 0.5 + 0.5, 6.0);
  vec3 c = own * mix(vec3(0.46, 0.30, 0.56), vec3(1.14, 1.06, 0.96), smoothstep(0.10, 0.78, key));
  float rim = pow(1.0 - n.z, 1.5);
  c += vec3(1.0, 0.52, 0.22) * rim * max(n.x, 0.0) * 0.8;
  c += vec3(0.46, 0.22, 0.70) * rim * max(-n.x, 0.0) * 0.55;
  // Its coals under the paper.
  c += vec3(1.0, 0.45, 0.14) * max(-n.y, 0.0) * smoothstep(0.35, 0.6, uv.y) * (1.0 - smoothstep(0.7, 0.8, uv.y)) * 0.3;
  return mix(c, own * 1.06, shines);
}
`;
