// The Conductor Ring in the storm (GLSL): a wheel of cloud, half of it gold
// and half blue, turning round the current between the two tips; wet slate
// under it, copper let into the stone, and four conductors drawing lightning.
import { JOINTS } from "./bolts";
import { WHEEL } from "./wheel";

const PYLONS = 4;

const COLORS = /* glsl */ `
const vec3 GOLD_LIT = vec3(1.0, 0.76, 0.30), GOLD_MID = vec3(0.70, 0.41, 0.10), GOLD_DEEP = vec3(0.21, 0.105, 0.075);
const vec3 BLUE_LIT = vec3(0.42, 0.74, 1.0), BLUE_MID = vec3(0.13, 0.32, 0.74), BLUE_DEEP = vec3(0.045, 0.075, 0.23);
const vec3 WHITE_HOT = vec3(1.0, 0.985, 0.90);
const vec3 SLATE = vec3(0.25, 0.27, 0.34), COPPER = vec3(0.80, 0.42, 0.24);
/** The middle of the current between the two tips. */
uniform vec3 uGap;
uniform vec3 uWheel;
/** On the floor: the middle of Fizz's shade, and where Crackle's crook stands. */
uniform vec3 uShade, uFoot;
vec3 sided(float g, vec3 gold, vec3 blue) { return mix(blue, gold, g); }
`;
const BOLTS = /* glsl */ `
uniform vec4 uJoints[${JOINTS}];
uniform vec2 uSides[${JOINTS}];
/** Lightning in front of what the ray hits: its color, and how solid it is there. */
vec4 lightning(vec3 from, vec3 way, float far, out vec3 halo) {
  vec4 c = vec4(0.0); halo = vec3(0.0); float heart = 0.0;
  for (int i = 0; i < ${JOINTS} - 1; i++) {
    vec4 a = uJoints[i], b = uJoints[i + 1];
    if (a.w <= 0.0 || b.w <= 0.0) continue;
    // Nearest approach of the ray and this stretch.
    vec3 u = b.xyz - a.xyz, w = from - a.xyz;
    float uu = dot(u, u), uv_ = dot(u, way), uw = dot(u, w), vw = dot(way, w), under = uu - uv_ * uv_;
    float k = clamp((uw - uv_ * vw) / max(under, 1e-5), 0.0, 1.0), t = max(0.0, k * uv_ - vw);
    if (t > far) continue;
    float wide = mix(a.w, b.w, k), d = length(from + way * t - (a.xyz + u * k)), px = t * 0.0006;
    vec3 own = uSides[i].x > 0.0 ? GOLD_LIT : BLUE_LIT;
    float skin = smoothstep(wide * 1.0 + px, wide * 0.86 - px, d), core = smoothstep(wide * 0.56 + px, wide * 0.42 - px, d);
    // One heart through every joint, or each stretch would show its own edge.
    if (skin > c.a) c = vec4(own, skin);
    heart = max(heart, core);
    halo = max(halo, own * 0.80 * exp(-d / (wide * 4.6)));
  }
  return vec4(mix(c.rgb, WHITE_HOT, heart), max(c.a, heart));
}
`;
const RING = /* glsl */ `
uniform vec3 uPylons[${PYLONS}];
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
/** A conductor: 1 stone, 2 copper, 3 the glazed discs that keep it from the stone. */
vec2 pylon(vec3 p) {
  float out_ = max(length(p.xz) - 1.9, p.y - 9.6);
  if (out_ > 0.8) return vec2(out_ - 0.2, 1.0);
  float stone = box(p - vec3(0, 0.22, 0), vec3(1.55, 0.24, 1.55), 0.06);
  stone = min(stone, box(p - vec3(0, 0.62, 0), vec3(1.2, 0.2, 1.2), 0.05));
  vec3 q = p; q.xz *= 1.0 / (1.0 - 0.045 * clamp(p.y - 0.8, 0.0, 6.0));
  float shaft = box(q - vec3(0, 2.7, 0), vec3(0.78, 1.95, 0.78), 0.12);
  // A groove down each face, and worn stone.
  shaft = max(shaft, -box(vec3(abs(q.x) - (abs(q.x) > abs(q.z) ? 0.78 : 0.0), q.y - 2.7, abs(q.z) - (abs(q.x) > abs(q.z) ? 0.0 : 0.78)), vec3(0.16, 1.5, 0.16), 0.02));
  stone = min(stone, shaft + (noise3(p * 3.1) - 0.5) * 0.05);
  float glaze = 1e3, copper = 1e3;
  for (int i = 0; i < 4; i++) { float n = float(i); vec3 at = p - vec3(0, 4.95 + n * 0.36, 0); glaze = min(glaze, length(vec2(max(length(at.xz) - (0.72 - n * 0.07), 0.0), at.y)) - 0.12); }
  copper = min(copper, drum(p - vec3(0, 4.6, 0), 0.24, 3.0, 0.03));
  for (int i = 0; i < 5; i++) copper = min(copper, ring(p - vec3(0, 6.5 + float(i) * 0.20, 0), 0.34, 0.095));
  for (int i = 0; i < 2; i++) copper = min(copper, box(p - vec3(0, 1.45 + 2.6 * float(i), 0), vec3(0.90 - 0.1 * float(i), 0.10, 0.90 - 0.1 * float(i)), 0.03));
  copper = min(copper, length(p - vec3(0, 8.05, 0)) - 0.62);
  copper = min(copper, ring(p - vec3(0, 8.05, 0), 0.68, 0.07));
  return nearer(vec2(stone, 1.0), nearer(vec2(copper, 2.0), vec2(glaze, 3.0)));
}
vec2 near_(vec3 p) {
  vec2 d = vec2(1e3, 0.0);
  for (int i = 0; i < ${PYLONS}; i++) d = nearer(d, pylon(p - uPylons[i]));
  return d;
}
vec3 nearFacing(vec3 p) {
  vec2 e = vec2(0.01, -0.01);
  return normalize(e.xyy * near_(p + e.xyy).x + e.yyx * near_(p + e.yyx).x + e.yxy * near_(p + e.yxy).x + e.xxx * near_(p + e.xxx).x);
}
/** What the spark, the two skies and the conductors' own fire throw on something. */
vec3 thrown(vec3 p, vec3 n) {
  float g = smoothstep(2.0, -2.0, p.x);
  vec3 to = uGap - p; float far = length(to);
  vec3 c = WHITE_HOT * stepped(clamp(dot(n, to / far), 0.0, 1.0) * 40.0 / (26.0 + far * far), 5.0);
  c += sided(g, vec3(0.75, 0.48, 0.24), vec3(0.22, 0.36, 0.72)) * stepped(n.y * 0.5 + 0.5, 4.0) * 0.8;
  // Each half's light reaches round the other's edges.
  c += vec3(0.95, 0.60, 0.20) * pow(clamp(-n.x, 0.0, 1.0), 2.0) * 0.45 + vec3(0.20, 0.48, 1.0) * pow(clamp(n.x, 0.0, 1.0), 2.0) * 0.5;
  return c;
}
vec3 nearColor(vec3 p, vec3 n, vec3 way, float thing) {
  vec3 own = thing < 1.5 ? SLATE * worn(p) : thing < 2.5 ? COPPER : vec3(0.88, 0.90, 0.92);
  vec3 c = own * (0.20 + thrown(p, n));
  // Wet: a hard glint of the spark.
  vec3 back = reflect(way, n);
  float glint = pow(clamp(dot(back, normalize(uGap - p)), 0.0, 1.0), thing < 1.5 ? 12.0 : 34.0);
  c += WHITE_HOT * smoothstep(0.25, 0.6, glint) * (thing < 1.5 ? 0.16 : 0.6);
  if (thing > 1.5) c += sided(smoothstep(2.0, -2.0, p.x), GOLD_LIT, BLUE_LIT) * pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 2.0) * 0.5;
  return c;
}
`;
const WORLD = /* glsl */ `
vec3 horizon(vec3 way) {
  float g = smoothstep(0.35, -0.35, way.x / max(way.z, 0.05));
  return mix(sided(g, vec3(0.74, 0.44, 0.17), vec3(0.20, 0.42, 0.82)), sided(g, GOLD_MID, BLUE_MID), smoothstep(-0.02, 0.16, way.y));
}
Seen world(vec3 from, vec3 way, float start) {
  Seen s = Seen(horizon(way), 0.0, vec3(0.0), 1000.0, -1.0);
  float t = start; bool met = false;
  for (int i = 0; i < 120; i++) {
    vec3 p = from + way * t; vec2 d = near_(p);
    if (d.x < 0.0006 * t + 0.0015) {
      vec3 n = nearFacing(p);
      vec3 c = nearColor(p, n, way, d.y);
      c *= mix(0.6, 1.0, smoothstep(8.0, 15.0, t));
      float air = 0.5 * (1.0 - exp(-max(t - 14.0, 0.0) * 0.035));
      s = Seen(mix(c, horizon(vec3(way.x, 0.02, way.z)) * 0.72, air), 0.0, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, d.y);
      met = true; break;
    }
    t += d.x;
    if (t > 40.0) break;
  }
  if (!met && way.z > 0.02) {
    t = (uWheel.z - from.z) / way.z;
    vec3 p = from + way * t;
    s = Seen(mix(wheel(p.xy - uWheel.xy), horizon(way), 0.70 * smoothstep(8.0, -4.0, p.y)), 0.0, vec3(0.0), t, -1.0);
  }
  vec3 halo; vec4 bolt = lightning(from, way, s.far, halo);
  s.color = screened(s.color, halo);
  s.color = mix(s.color, bolt.rgb, bolt.a);
  if (bolt.a > 0.3) { s.glow = max(s.glow, bolt.a); s.thing = -1.0; }
  return s;
}
/** Rain rings on standing water: which way they tip it. */
vec2 rings(vec2 at) {
  vec2 tip = vec2(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 q = at * (0.75 + 0.5 * float(k)) + 7.3 * float(k), cell = floor(q);
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
      vec2 c = cell + vec2(x, y), mid = c + 0.2 + 0.6 * vec2(hash2(c), hash2(c + 41.0)) - q;
      float age = hash2(c + 17.0), r = length(mid), wide = 0.08 + 0.62 * age;
      tip += normalize(mid + 1e-4) * sin((r - wide) * 46.0) * exp(-abs(r - wide) * 16.0) * (1.0 - age);
    }
  }
  return tip;
}
const float EDGE = 23.0;
Seen scene(vec3 from, vec3 way) {
  float far = way.y < 0.0 ? -from.y / way.y : 1e4;
  vec3 p = from + way * far;
  vec2 at = p.xz - vec2(0.0, 5.0); float r = length(at);
  Seen s = world(from, way, 1.0);
  if (far > 1e3 || r > EDGE || s.far < far) return s;
  float px = far * 0.0006 / max(-way.y, 0.02), a = atan(at.x, at.y) + 0.17;
  // Slabs round the ring, copper let in, and pools where the stone has sunk.
  float row = floor(r / 2.4), many = 10.0 + 4.0 * row, across = abs(fract(a / 6.28318 * many + row * 0.5) - 0.5);
  float gap = min((0.5 - across) / many * 6.28318 * r, 1.2 - abs(fract(r / 2.4) - 0.5) * 2.4);
  float line = smoothstep(0.03 + px, 0.012, gap) * min(1.0, 0.03 / px);
  float copper = min(min(abs(r - 6.3), abs(r - 7.0)), abs(r - 14.2) - 0.05);
  copper = min(copper, max(abs(abs(at.x) - abs(at.y)) * 0.707 - 0.03, 7.0 - r));
  copper = min(copper, max(abs(r - 6.65) - 0.2, (abs(fract(a * 5.7296) - 0.5) - 0.12) * r * 0.17));
  float inlay = smoothstep(0.07 + px, 0.04, copper) * min(1.0, 0.09 / px);
  float pool = smoothstep(0.47, 0.53, fbm2(p.xz * 0.34 + 3.0));
  vec2 out_ = p.xz - uFoot.xz, wide = p.xz - uFoot.xz - vec2(0.15, -0.35);
  float shore = length(wide * vec2(1.0, 1.05)) - 2.25 - 0.55 * (fbm2(p.xz * 0.9 + 6.0) - 0.5), wet = smoothstep(0.05, -0.05, shore);
  float ripple = 0.5 + 0.5 * sin(length(out_) * 11.0);
  pool = max(pool, wet);
  float g = smoothstep(1.6, -1.6, p.x + 0.8 * (fbm2(p.zz * 0.6) - 0.5));
  vec3 own = SLATE * 0.62 * (0.7 + 0.5 * hash2(vec2(row, mod(floor(a / 6.28318 * many + row * 0.5), many)))) * (0.8 + 0.4 * fbm2(p.xz * 2.5));
  own = mix(own, COPPER * 0.8, inlay);
  vec2 tip = rings(p.xz) * 0.035 * pool + normalize(out_ + 1e-4) * cos(length(out_) * 11.0) * 0.014 * exp(-length(out_) * 0.7) * wet + (vec2(noise2(p.xz * 3.0), noise2(p.xz * 3.0 + 9.0)) - 0.5) * mix(0.16, 0.012, pool);
  vec3 n = normalize(vec3(tip.x, 1.0, tip.y)), back = reflect(way, n); back.y = abs(back.y);
  Seen m = world(p + vec3(0, 0.02, 0), back, 0.05);
  vec3 mirrored = m.color;
  for (int i = 0; i < 2; i++) {
    vec3 on = meetBoss(i, p, back);
    if (on.z > 0.0 && on.z < m.far) { vec4 b = bossPixel(i, on.xy); mirrored = mirrored * (1.0 - b.a) + b.rgb; }
  }
  vec3 to = uGap - p; float near = length(to);
  vec3 c = own * (sided(g, vec3(0.95, 0.62, 0.30), vec3(0.26, 0.42, 0.90)) + mix(WHITE_HOT, sided(g, GOLD_LIT, BLUE_LIT), 0.5) * 4.6 * 26.0 / (12.0 + near * near));
  float shine = mix(0.16, 0.66, pool) * mix(0.75, 1.0, pow(1.0 + way.y, 4.0));
  c = mix(c, mirrored * 0.92, shine);
  c = mix(c, c * 0.4, line * (1.0 - 0.6 * pool));
  // His own puddle: bluer than the rest, a bright lip round it, rings where he drips.
  c = mix(c, c * 0.55 + vec3(0.07, 0.26, 0.62), 0.55 * wet);
  c += BLUE_LIT * 0.55 * smoothstep(0.075, 0.0, abs(shore)) * (0.5 + 0.5 * smoothstep(0.3, -0.6, tip.y * 20.0));
  c += BLUE_LIT * wet * (0.10 + 0.40 * pow(clamp(ripple, 0.0, 1.0), 3.0) * smoothstep(-0.02, -0.4, shore));
  c *= 1.0 - 0.80 * smoothstep(0.62, 0.12, length(out_ * vec2(1.0, 1.7)));
  // Fizz is in the air: his shade lies apart from him, soft.
  vec2 under = (p.xz - uShade.xz) / vec2(3.3, 1.55);
  float beneath = length(under);
  c += vec3(0.30, 0.15, 0.03) * smoothstep(1.5, 1.0, beneath) * smoothstep(0.75, 1.0, beneath) * g;
  c *= 1.0 - 0.88 * smoothstep(1.0, 0.45, beneath);
  c = mix(c, horizon(vec3(way.x, 0.0, way.z)) * 0.8, 0.5 * smoothstep(14.0, 34.0, far));
  return Seen(c, m.glow * shine * 0.5, vec3(0.0, 1.0, 0.0), far, 20.0);
}
`;
export const SCENE = COLORS + BOLTS + WHEEL + RING + WORLD;

/** The current is their key light; each takes the other's half on its far edge. */
export const LIT = /* glsl */ `
uniform vec3 uGap;
/** On Fizz's dome and Crackle's cone: how far round it is (-1 to 1), and 1 on its cloth, clear of its face. */
vec2 onCloth(int i, vec2 uv) {
  bool gold = i == 0;
  vec2 to = gold ? (uv - vec2(0.55, 0.58)) / vec2(0.33, 0.24) : (uv - vec2(0.60, 0.50)) / vec2(0.34, 0.17);
  float up = gold ? (uv.y - 0.36) / 0.49 : (uv.y - 0.28) / 0.60, wide = gold ? 0.5 * sqrt(max(0.02, 1.0 - up * up)) : 0.06 + 0.42 * pow(max(0.0, 1.0 - up), 0.62);
  return vec2(clamp((uv.x - (gold ? 0.5 : 0.54)) / wide, -1.0, 1.0), smoothstep(0.85, 1.2, length(to)) * smoothstep(0.0, 0.1, up) * smoothstep(1.0, 0.92, up));
}
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  vec3 here = uBossAt[i] + uBossRight[i] * (uv.x * 2.0 - 1.0) + uBossUp[i] * (uv.y * 2.0 - 1.0);
  vec3 to = uGap + vec3(0.0, 0.0, -1.2) - here; float far = length(to);
  vec2 onPicture = vec2(dot(to, normalize(uRight)), dot(to, normalize(uUp))), toward2 = normalize(onPicture);
  float toward = dot(n, normalize(vec3(onPicture, 1.6)));
  float key = clamp(toward * 0.5 + 0.5, 0.0, 1.0) * (0.60 + 0.62 * exp(-far * 0.30));
  bool gold = i == 0;
  vec3 shade = gold ? vec3(0.80, 0.58, 0.46) : vec3(0.44, 0.50, 0.86);
  vec3 c = own * mix(shade, gold ? vec3(1.12, 1.10, 1.06) : vec3(1.42, 1.38, 1.22), smoothstep(0.12, 0.92, key));
  // Its cloth gives between the ribs, and Crackle's is wet: a shine runs down two of his panels.
  vec2 cloth = onCloth(i, uv); float round_ = asin(cloth.x) * 1.2732, fold = cos(round_ * 6.28318), cool = gold ? step(own.b, own.r) : step(own.r + 0.12, own.b);
  c *= 1.0 + (gold ? 0.085 : 0.13) * fold * cloth.y * cool;
  if (!gold) {
    float run = 0.05 * (noise2(uv * vec2(3.0, 9.0)) - 0.5), wet = smoothstep(0.075, 0.0, abs(round_ + 0.92 + run)) + 0.6 * smoothstep(0.05, 0.0, abs(round_ - 0.52 + run));
    c += vec3(0.62, 0.84, 1.0) * wet * smoothstep(0.30, 0.62, noise2(uv * vec2(5.0, 7.0) + 2.0)) * cloth.y * cool * 0.55;
  }
  float rim = pow(1.0 - n.z, 1.4);
  c += vec3(0.30, 0.62, 1.0) * rim * clamp(gold ? -n.y * 0.8 + n.x * 0.5 : n.x, 0.0, 1.0) * 0.55;
  c += vec3(1.0, 0.70, 0.26) * rim * clamp(gold ? -n.x * 0.9 : -n.x * 0.4 - n.y * 0.7, 0.0, 1.0) * 0.5;
  // The edge that faces the current.
  c += (gold ? vec3(1.0, 0.95, 0.78) : vec3(0.72, 0.90, 1.0)) * rim * pow(clamp(dot(normalize(n.xy + 1e-4), toward2), 0.0, 1.0), 1.5) * exp(-far * 0.26) * 1.7;
  return mix(c, own * 1.12, shines * 0.7);
}
`;
