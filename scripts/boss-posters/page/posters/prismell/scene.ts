// The Sun Atrium (GLSL), the glasshouse palace its raid is fought in: a round
// hall of pale marble columns and round-headed windows in green iron, orange
// trees in clay tubs, a glass dome, a low stage, two of the light relay's
// crystal mirrors, two door leaves thrown open. Morning sun falls through the
// dome in gold shafts, on the floor and on the mirror ball, and the ball throws
// it back in colors.
// The colors are the court's (scripts/court-blender/raid_sun_atrium/palette.py).
import { DOORS } from "./doors";

export const BEAMS = 5;
const MIRRORS = 2;

const COLORS = /* glsl */ `
const vec3 MARBLE = vec3(1.0, 0.95, 0.87), GOLD = vec3(0.90, 0.69, 0.35), IRON = vec3(0.25, 0.62, 0.43);
const vec3 CLAY = vec3(0.76, 0.46, 0.29), LEAF = vec3(0.30, 0.50, 0.22), ORANGE = vec3(0.98, 0.58, 0.20);
const vec3 HAZE = vec3(0.97, 0.89, 0.76), SKY_HIGH = vec3(0.20, 0.55, 0.94), SKY_LOW = vec3(0.62, 0.84, 1.0), TREES = vec3(0.40, 0.68, 0.34);
/** To the sun, over the dome's left. */
const vec3 SUN = vec3(-0.42, 0.84, -0.34);
/** The mirror ball: its middle and its reach. */
uniform vec4 uBall;
/** Each beam: where from and how wide there, where to and how wide there. */
uniform vec4 uBeams[${BEAMS}];
uniform vec4 uEnds[${BEAMS}];
uniform vec3 uTints[${BEAMS}];
uniform vec3 uMirrors[${MIRRORS}];
/** How far from the middle the open doors reach. */
uniform float uDoors;
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
/** The colored glass in a round head, pane by pane: rose, honey, green, blue, straw. */
vec3 stained(float pane) {
  pane = mod(pane, 5.0);
  return pane < 0.5 ? vec3(0.93, 0.50, 0.56) : pane < 1.5 ? vec3(0.97, 0.75, 0.30) : pane < 2.5 ? vec3(0.42, 0.76, 0.56) : pane < 3.5 ? vec3(0.40, 0.68, 0.90) : vec3(0.97, 0.84, 0.52);
}
`;
const SPOTS = /* glsl */ `
/** The color a mirror of the ball throws. */
vec3 thrownTint(float n) {
  return n < 0.26 ? vec3(1.0, 0.36, 0.74) : n < 0.50 ? vec3(0.30, 0.86, 1.0) : n < 0.72 ? vec3(1.0, 0.80, 0.36) : n < 0.88 ? vec3(0.68, 0.50, 1.0) : vec3(1.0, 0.95, 0.98);
}
/** The ball's spots on something at p that faces n: each mirror of it throws one, row on row. */
vec3 spots(vec3 p, vec3 n) {
  const float ROWS = 23.0;
  vec3 to = p - uBall.xyz; float far = length(to); to /= far;
  float up = acos(clamp(to.y, -1.0, 1.0)) / 3.14159 * ROWS, row = floor(up);
  float many = max(3.0, floor(2.0 * ROWS * sin((row + 0.5) / ROWS * 3.14159) * 0.86));
  float across = (atan(to.x, to.z) / 6.28318 + 0.5 + hash1(row) * 0.3) * many, col = floor(across);
  float n_ = hash2(vec2(row + 3.0, col + 7.0));
  if (n_ < 0.36) return vec3(0.0);
  vec2 at = abs(vec2(fract(across), fract(up)) - 0.5);
  float soft = 0.05 + 0.004 * far, d = length(max(at - 0.13, 0.0)) - 0.11;
  float is = smoothstep(soft, -soft, d) * smoothstep(0.02, 0.35, dot(n, -to));
  return thrownTint(hash2(vec2(col, row))) * is * mix(0.6, 1.0, hash2(vec2(row, col + 31.0)));
}
`;
const HALL = /* glsl */ `
const float SIDES = 14.0, WALL = 16.5;
const vec3 MIDDLE = vec3(0.0, 0.0, 5.0);
/** A pane's edge, in a wall's own flat: under 0 in the window. */
float windowOf(vec2 at) { return at.y < 6.3 ? max(abs(at.x) - 1.75, 1.7 - at.y) : length(at - vec2(0.0, 6.3)) - 1.75; }
/** Where p is in its bay: across from the column, across from the window's middle, and how far from the wall. */
vec3 bay(vec3 q) {
  float bays = 6.28318 / SIDES, r = length(q.xz), a = abs(mod(atan(q.x, q.z), bays) - bays * 0.5), b = bays * 0.5 - a;
  // Columns stand between the windows, one window straight ahead.
  return vec3(r * sin(b), r * sin(a), WALL - r * cos(a));
}
vec2 orangeTree(vec3 q, float which) {
  float near_ = length(q - vec3(0.0, 1.6, 0.0)) - 2.2;
  if (near_ > 0.6) return vec2(near_, 11.0);
  float round_ = length(q.xz), tub = max(round_ - 0.42 - 0.16 * q.y, abs(q.y - 0.45) - 0.45) * 0.9;
  tub = min(tub, max(abs(round_ - 0.56) - 0.09, abs(q.y - 0.88) - 0.09));
  float trunk = taper(q, vec3(0.0, 0.8, 0.0), vec3(0.03, 2.0, 0.0), 0.10, 0.07);
  vec3 up = q - vec3(0.0, 2.55, 0.0); float crown = length(up * vec3(1.0, 1.06, 1.0)) - 0.98;
  if (crown < 0.4) crown += 0.24 * (1.0 - heads(up * 3.1 + which * 5.0)) - 0.10;
  float fruit = 9.0;
  for (int i = 0; i < 7; i++) {
    float a = float(i) * 2.4 + which, h = 0.55 - 0.19 * float(i);
    fruit = min(fruit, length(up - vec3(sin(a) * sqrt(1.0 - h * h), h, cos(a) * sqrt(1.0 - h * h)) * 0.95) - 0.135);
  }
  return nearer(nearer(vec2(tub, 9.0), vec2(trunk, 9.0)), nearer(vec2(crown * 0.7, 11.0), vec2(fruit, 12.0)));
}
/** 1 marble, 2 bronze, 3 window, 4 dome, 8 iron, 9 clay, 11 leaves, 12 an orange. */
vec2 bays(vec3 p) {
  vec3 q = p - MIDDLE; float r = length(q.xz);
  float inside = min(WALL * 0.86 - 3.9 - r, 10.0 - p.y);
  if (inside > 1.0) return vec2(inside, 1.0);
  vec3 at = bay(q); float pane = windowOf(vec2(at.y, p.y));
  float wall = max(at.z, -pane);
  vec2 d = vec2(wall, 1.0);
  d = nearer(d, vec2(at.z + 0.45, 3.0));
  d = nearer(d, vec2(length(vec2(pane - 0.16, at.z)) - 0.15, 8.0));
  // The column, a little out from the wall.
  float half_ = 3.14159 / SIDES;
  vec2 c = vec2(at.x, r * cos(asin(clamp(at.x / max(r, 0.01), -1.0, 1.0))) - (WALL - 2.0));
  float round_ = length(c), shaft = round_ - 0.72 + 0.03 * cos(atan(c.x, c.y) * 14.0) + 0.012 * p.y;
  shaft = min(shaft, max(round_ - 1.12, p.y - 0.42));
  shaft = min(shaft, max(round_ - 0.60 - 0.50 * smoothstep(8.0, 8.9, p.y), 8.0 - p.y));
  // Its capital ends in a slab right under what the columns carry.
  shaft = min(max(shaft, p.y - 8.85), max(round_ - 1.22, abs(p.y - 8.97) - 0.13));
  d = nearer(d, vec2(shaft, 1.0));
  float trim = min(length(vec2(round_ - 0.84, p.y - 0.56)), length(vec2(round_ - 0.74, p.y - 7.95))) - 0.15;
  trim = min(trim, length(vec2(round_ - 0.78, p.y - 1.9)) - 0.07);
  d = nearer(d, vec2(trim, 2.0));
  // In front of each column an orange tree in its tub.
  d = nearer(d, orangeTree(vec3(c.x, p.y, c.y + 2.1), floor(atan(q.x, q.z) / (2.0 * half_))));
  // What the columns carry, and the dome on it.
  float beam = max(WALL - 2.9 - r, abs(p.y - 9.95) - 0.75);
  d = nearer(d, vec2(beam, 1.0));
  d = nearer(d, vec2(min(length(vec2(r - WALL + 2.9, p.y - 9.25)), length(vec2(r - WALL + 2.9, p.y - 10.65))) - 0.17, 2.0));
  // Over each column a gilt ball, where the dome's rib springs from the cornice.
  d = nearer(d, vec2(length(vec3(at.x, p.y - 10.86, r - WALL + 2.95)) - 0.36, 2.0));
  vec3 up = q - vec3(0, 10.6, 0); float dome = (WALL - 2.4 - length(up * vec3(1.0, 1.35, 1.0))) / 1.35;
  if (p.y > 10.0) {
    d = nearer(d, vec2(dome, 4.0));
    d = nearer(d, vec2(length(vec2(at.x, dome)) - 0.19, 8.0));
    float high = atan(up.y * 1.35, r);
    for (int i = 0; i < 3; i++) d = nearer(d, vec2(length(vec2((high - 0.36 - 0.36 * float(i)) * 11.0, dome)) - 0.10, 8.0));
  }
  return d;
}
/** Without its near side, or we would stand in the wall. */
vec2 hall(vec3 p) { vec2 d = bays(p); return vec2(max(d.x, MIDDLE.z - 11.0 - p.z), d.y); }
/** Prismell sits forward on it, so there is stage behind it too. */
vec2 stageMid() { return uBossAt[0].xz + vec2(0.0, 0.5); }
/** The stage: two steps of marble, edged with gold. */
vec2 stage(vec3 p) {
  vec3 q = p - vec3(stageMid().x, 0.0, stageMid().y);
  float d = min(drum(q, 5.3, 0.24, 0.04), drum(q, 4.55, 0.5, 0.04));
  return nearer(vec2(d, 7.0), vec2(min(ring(q - vec3(0, 0.45, 0), 4.55, 0.06), ring(q - vec3(0, 0.20, 0), 5.3, 0.05)), 2.0));
}
/** A crystal mirror on its plinth, turned to throw the dome's light at the ball: 5 crystal. */
vec3 crystalAt(vec3 foot) { return foot + vec3(0.0, 3.35, 0.0); }
mat3 crystalWays(vec3 foot) {
  vec3 at = crystalAt(foot), n = normalize(normalize(uBall.xyz - at) + 0.75 * normalize(vec3(at.x * 0.4, 16.0, 6.0) - at));
  vec3 right = normalize(cross(vec3(0, 1, 0), n));
  return mat3(right, cross(n, right), n);
}
vec2 crystal(vec3 p, vec3 foot) {
  vec3 q = p - foot; float round_ = length(q - vec3(0, 2.4, 0)) - 3.2;
  if (round_ > 0.8) return vec2(round_, 2.0);
  float stone = min(drum(q, 1.05, 0.3, 0.05), drum(q - vec3(0, 0.3, 0), 0.72, 1.35, 0.05));
  stone = min(stone, drum(q - vec3(0, 1.6, 0), 0.95, 0.2, 0.05));
  float gold = min(ring(q - vec3(0, 0.36, 0), 0.76, 0.09), ring(q - vec3(0, 1.55, 0), 0.76, 0.09));
  // A fork holds it by its two sides.
  mat3 ways = crystalWays(foot); vec3 at = (p - crystalAt(foot)) * ways;
  vec3 side = ways[0] * 1.13;
  vec3 up = vec3(0.0, 3.35, 0.0);
  gold = min(gold, taper(q, vec3(0, 1.8, 0), vec3(0, 2.02, 0), 0.16, 0.13));
  for (int i = 0; i < 2; i++) {
    float s = float(i) * 2.0 - 1.0; vec3 tip = up + side * s, bend = vec3(tip.x * 0.92, 2.25, tip.z * 0.92);
    gold = min(gold, min(taper(q, vec3(0, 2.0, 0), bend, 0.11, 0.09), taper(q, bend, tip, 0.09, 0.08)));
  }
  float cut = (abs(at.x) + abs(at.y) * 0.72 - 1.02) * 0.80, thick = abs(at.z) - 0.05 - 0.13 * smoothstep(0.0, -0.45, cut);
  float glass = max(cut, thick) * 0.8;
  gold = min(gold, max(abs(cut) - 0.085, abs(at.z) - 0.13) * 0.9);
  return nearer(vec2(stone, 7.0), nearer(vec2(gold, 2.0), vec2(glass, 5.0)));
}
${DOORS}vec2 near_(vec3 p) {
  vec2 d = nearer(hall(p), nearer(stage(p), doors(p)));
  for (int i = 0; i < ${MIRRORS}; i++) d = nearer(d, crystal(p, uMirrors[i]));
  return d;
}
vec3 nearFacing(vec3 p, float e_) {
  vec2 e = vec2(e_, -e_);
  return normalize(e.xyy * near_(p + e.xyy).x + e.yyx * near_(p + e.yyx).x + e.yxy * near_(p + e.yxy).x + e.xxx * near_(p + e.xxx).x);
}
`;
const PAINT = /* glsl */ `
/** The light shafts in front of what the ray hits. */
vec3 beams(vec3 from, vec3 way, float far) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < ${BEAMS}; i++) {
    vec3 a = uBeams[i].xyz, u = uEnds[i].xyz - a, w = from - a;
    float uu = dot(u, u), uv_ = dot(u, way), uw = dot(u, w), vw = dot(way, w), under = uu - uv_ * uv_;
    float k = clamp((uw - uv_ * vw) / max(under, 1e-4), 0.0, 1.0), t = max(0.0, k * uv_ - vw);
    if (t > far) continue;
    float wide = mix(uBeams[i].w, uEnds[i].w, k), d = length(from + way * t - (a + u * k));
    float is = smoothstep(wide, wide * 0.86, d) * 0.72 + smoothstep(wide * 0.62, 0.0, d) * 0.28;
    // Dust turns over slowly in it.
    float dust = 0.72 + 0.56 * fbm3((from + way * t) * vec3(0.7, 0.35, 0.7) + float(i) * 9.0);
    c += uTints[i] * is * dust * mix(1.05, 0.70, k);
  }
  return c;
}
/** Where a shaft lands on the floor: its pool of light. */
vec3 pools(vec3 p) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < ${BEAMS}; i++) {
    vec3 a = uBeams[i].xyz, u = uEnds[i].xyz - a;
    float k = dot(p - a, u) / dot(u, u);
    if (k < 0.9) continue;
    float wide = uEnds[i].w, d = length(p - a - u * k);
    c += uTints[i] * smoothstep(wide * 1.05, wide * 0.80, d);
  }
  return c;
}
/** All the light on something at p facing n, but the ball's spots. */
vec3 fall(vec3 p, vec3 n) {
  vec3 to = uBall.xyz - p; float far = length(to);
  // The sun down through the dome, the sky all round, the warm floor from below, and the ball's own glow.
  vec3 c = vec3(0.72, 0.64, 0.60) * (0.74 + 0.28 * stepped(n.y * 0.5 + 0.5, 4.0));
  c += vec3(0.70, 0.56, 0.34) * stepped(dot(n, SUN), 5.0);
  c += vec3(0.20, 0.13, 0.07) * clamp(-n.y, 0.0, 1.0);
  c += vec3(1.0, 0.86, 0.62) * stepped(clamp(dot(n, to / far) * 0.7 + 0.3, 0.0, 1.0) * 46.0 / (52.0 + far * far), 5.0) * 0.55;
  return c;
}
/** The morning sky at a height of 0 to 1, a soft cloud or two in it. */
vec3 morning(vec2 at, float high) {
  float cloud = smoothstep(0.50, 0.74, fbm2(at * vec2(1.0, 2.2) + 4.0) * 0.72 + fbm2(at * vec2(3.1, 5.0) + 11.0) * 0.28);
  return mix(mix(SKY_LOW, SKY_HIGH, high), vec3(1.0, 0.985, 0.95), cloud * 0.72);
}
/** The garden outside, out of focus: trees along the foot, sky over them. */
vec3 outside(float a, float y) {
  float tops = 3.4 + 1.5 * fbm2(vec2(a * 7.0, 3.0)) + 0.5 * fbm2(vec2(a * 30.0, 8.0));
  vec3 green = mix(TREES * 0.72, TREES * 1.25, fbm2(vec2(a * 26.0, y * 1.7)));
  return mix(green, morning(vec2(a * 4.0, y * 0.3), smoothstep(3.0, 11.0, y)), smoothstep(-0.45, 0.45, y - tops));
}
/** A window's panes and its bars: clear glass, colored in its round head. */
vec3 windowGlass(vec3 q, vec2 at, float y, out float bar) {
  vec2 up = at - vec2(0.0, 6.3); float r = length(up);
  vec3 c = outside(atan(q.x, q.z), y);
  if (up.y > 0.0) {
    float part = 3.14159 / 5.0, a = atan(up.y, up.x), in_ = mod(a, part);
    bar = min(r * sin(min(in_, part - in_)), abs(r - 0.55));
    c = mix(c, stained(floor(a / part) + (r < 0.55 ? 2.0 : 0.0)), 0.80) * 1.08;
  } else bar = min(abs(abs(at.x) - 0.58), abs(mod(up.y, 1.15) - 0.575));
  bar = smoothstep(0.09, 0.055, min(bar, abs(up.y)));
  // A slanting gleam, still and faint.
  return screened(c, vec3(0.20, 0.19, 0.15) * smoothstep(0.02, 0.0, abs(fract((at.x + at.y) * 0.19) - 0.5) - 0.07));
}
vec3 nearColor(vec3 p, vec3 n, vec3 way, float thing, out float glow) {
  glow = 0.0;
  vec3 q = p - MIDDLE, light = fall(p, n), thrown = spots(p, n);
  float edge = pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 2.5);
  if (thing > 4.5 && thing < 5.5) {
    // Crystal: big flat cuts, each with a tone of its own.
    vec3 foot = p.x < uBall.x ? uMirrors[0] : uMirrors[1], at = (p - crystalAt(foot)) * crystalWays(foot);
    float a = floor((atan(at.y, at.x) + 0.4) * 1.2732), in_ = step(length(at.xy), 0.42), tone = hash2(vec2(a, in_ + 2.0));
    glow = 0.35 + 0.4 * in_;
    return mix(mix(vec3(0.50, 0.78, 0.84), vec3(1.0, 0.82, 0.62), tone), vec3(1.0, 0.98, 0.90), 0.35 + 0.5 * in_) * (0.80 + 0.3 * tone);
  }
  if (thing > 2.5 && thing < 4.5) {
    float bar; vec3 at = bay(q), c;
    if (thing < 3.5) c = windowGlass(q, vec2(at.y, p.y), p.y, bar);
    else {
      float high = atan((p.y - 10.6) * 1.35, length(q.xz)), a = atan(q.x, q.z);
      vec2 cell = vec2(a * 14.0 / 6.28318 * 3.0, high * 8.4), in_ = abs(fract(cell) - 0.5);
      bar = smoothstep(0.458, 0.482, max(in_.x, in_.y));
      c = morning(vec2(a * 3.0, high * 2.4), smoothstep(-0.1, 0.6, high)) * (0.96 + 0.07 * hash2(floor(cell)));
      // Brightest where the sun stands behind it.
      c += vec3(0.42, 0.30, 0.10) * smoothstep(0.5, 1.0, dot(normalize(vec3(q.x, (p.y - 6.0), q.z)), normalize(vec3(-0.55, 0.62, 0.56))));
    }
    c = mix(c, IRON * 0.72, bar * 0.9);
    return c + thrown * 0.18;
  }
  if (thing > 7.5) {
    // Iron, clay, leaves and oranges: their own color in the hall's light.
    vec3 own = thing < 8.5 ? IRON : thing < 9.5 ? CLAY * (0.9 + 0.2 * fbm3(p * 3.0)) : thing < 11.5 ? LEAF * (0.70 + 0.75 * noise3(p * 9.0)) : ORANGE;
    vec3 c = own * light * 1.28 + vec3(0.95, 0.90, 0.66) * edge * (thing < 8.5 ? 0.16 : 0.05);
    return c + thrown * own * 0.6;
  }
  if (thing > 1.5 && thing < 2.5) {
    vec3 back = reflect(way, n);
    float shine = stepped(0.5 + 0.5 * back.y, 4.0), hot = pow(clamp(dot(back, normalize(uBall.xyz - p)), 0.0, 1.0), 8.0);
    vec3 c = mix(vec3(0.42, 0.25, 0.10), GOLD, shine) * (0.40 + 0.62 * light) + vec3(1.0, 0.86, 0.62) * smoothstep(0.3, 0.7, hot) * 0.55;
    return c + thrown * 0.45;
  }
  // Marble, veined.
  float vein = abs(fbm3(p * vec3(0.55, 0.35, 0.55) + 3.0 * fbm3(p * 0.4)) - 0.48);
  vec3 own = MARBLE * (0.86 + 0.22 * fbm3(p * 1.1)) * mix(0.85, 1.0, smoothstep(0.0, 0.055, vein));
  vec3 c = own * light * 0.92 + vec3(1.0, 0.92, 0.70) * edge * 0.10;
  return c + thrown * (0.45 + own) * 0.92;
}
Seen world(vec3 from, vec3 way, float start) {
  float t = start; Seen s = Seen(HAZE, 0.0, vec3(0.0), 60.0, -1.0);
  for (int i = 0; i < 190; i++) {
    vec3 p = from + way * t; vec2 d = near_(p);
    if (d.x < 0.0006 * t + 0.0012) {
      vec3 n = nearFacing(p, 0.008 + 0.0006 * t); float glow; vec3 c = nearColor(p, n, way, d.y, glow);
      float air = (1.0 - exp(-max(t - 15.0, 0.0) * 0.034)) * (1.0 - glow) * mix(1.0, 0.55, smoothstep(1.0, 11.0, p.y));
      s = Seen(mix(c, HAZE, air), glow, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, d.y == 4.0 ? 10.0 : d.y);
      break;
    }
    t += d.x * 0.86;
    if (t > 60.0) break;
  }
  s.color = screened(throughDoors(from, way, s.far, s.color), beams(from, way, s.far));
  return s;
}
/** Polished marble laid in rings, two near tones by turns, honey between: how it looks from above. */
vec3 laid(vec2 at, float px, out float line) {
  float r = length(at), a = atan(at.x, at.y), row = floor(r / 2.2), many = 14.0;
  float across = abs(fract(a / 6.28318 * many + row * 0.5) - 0.5), along = abs(fract(r / 2.2) - 0.5) * 2.2;
  float gap = min((0.5 - across) / many * 6.28318 * r, 1.1 - along);
  line = smoothstep(0.05 + px, 0.02, gap) * min(1.0, 0.05 / px);
  float odd = mod(floor(a / 6.28318 * many + row * 0.5) + row, 2.0);
  return mix(vec3(0.72, 0.63, 0.50), vec3(0.88, 0.81, 0.68), odd);
}
/** The stage's border, as the floor of its raid has: small stones of honey, ivory, sage and teal in a zigzag. */
vec3 mosaic(vec2 at, vec3 marble) {
  float r = length(at), a = atan(at.x, at.y) * 48.0 / 6.28318;
  if (r < 3.62 || r > 4.22) return marble;
  vec2 cell = vec2(a * 4.0, (r - 3.62) / 0.1), stone = floor(cell), in_ = abs(fract(cell) - 0.5);
  float zig = abs(mod(stone.x, 8.0) - 3.5), n = mod(floor(stone.y + zig), 4.0);
  vec3 c = stone.y < 1.0 || stone.y > 4.5 ? vec3(0.49, 0.42, 0.30) : n < 0.5 ? vec3(0.78, 0.60, 0.31) : n < 1.5 ? vec3(0.86, 0.81, 0.70) : n < 2.5 ? vec3(0.56, 0.62, 0.45) : vec3(0.40, 0.58, 0.57);
  return c * (0.90 + 0.2 * hash2(stone)) * mix(1.0, 0.78, smoothstep(0.36, 0.46, max(in_.x, in_.y)));
}
Seen atrium(vec3 from, vec3 way) {
  Seen s = world(from, way, 1.0);
  float far = way.y < 0.0 ? -from.y / way.y : 1e4;
  bool onStage = false;
  // The stage's top is polished too; a ray that grazes it stops a little short.
  float high = way.y < 0.0 ? (0.5 - from.y) / way.y : 1e4;
  vec2 mid = stageMid();
  if (high > 0.0 && high < 1e3 && length((from + way * high).xz - mid) < 4.5 && s.far > high - 0.6) { onStage = true; far = high; }
  if (far > 1e3 || (!onStage && s.far < far)) return s;
  vec3 p = from + way * far;
  float line, px = far * 0.0006 / max(-way.y, 0.03);
  vec3 own = laid(p.xz - (onStage ? mid : MIDDLE.xz), px, line);
  if (onStage) own = mosaic(p.xz - mid, mix(own, vec3(0.86, 0.79, 0.67), 0.62));
  vec2 wave = vec2(noise2(p.xz * vec2(1.2, 0.5)) - 0.5, noise2(p.xz * vec2(1.0, 0.6) + 9.0) - 0.5) * 0.022;
  vec3 up = normalize(vec3(wave.x, 1.0, wave.y)), back = reflect(way, up); back.y = abs(back.y);
  Seen m = world(p + vec3(0.0, 0.03, 0.0), back, 0.05);
  vec3 mirrored = m.color, on = onStage ? meetMirrored(0, p, back) : meetBoss(0, p, back);
  if (on.z > 0.0 && on.z < m.far) { vec4 b = bossPixel(0, on.xy); mirrored = mirrored * (1.0 - b.a) + b.rgb * 0.96; }
  vec3 c = own * fall(p, vec3(0.0, 1.0, 0.0)) * 1.05;
  c = mix(c, GOLD * 0.62, line * 0.8);
  c = mix(c, mirrored, mix(0.26, 0.62, pow(1.0 - clamp(-way.y, 0.0, 1.0), 4.0)));
  c += pools(p) * own * 0.85;
  c += spots(p, vec3(0.0, 1.0, 0.0)) * (0.50 + own) * 1.0;
  // Prismell's foot shades what it lies on: soft and wide away from the beams, dark right at its hem.
  if (onStage) {
    vec2 under = (p.xz - uBossAt[0].xz - vec2(0.35 - uBossUp[0].y * 0.17, -0.5)) / vec2(uBossUp[0].y * 0.80, uBossDeep[0].x * 1.1);
    vec2 beside = besideFoot(0, way);
    c *= 1.0 - 0.62 * smoothstep(1.25, 0.55, length(under));
    c *= (1.0 - 0.45 * beside.y) * (1.0 - 0.8 * beside.x);
  }
  c = mix(c, HAZE, 0.45 * smoothstep(15.0, 34.0, far));
  c = screened(c, beams(from, way, far));
  return Seen(c, m.glow * 0.25, vec3(0.0, 1.0, 0.0), far, onStage ? 21.0 : 20.0);
}
/** Deeper toward the picture's upper corners, so the light stays on its star. */
Seen scene(vec3 from, vec3 way) {
  Seen s = atrium(from, way);
  vec3 star = normalize(uBall.xyz + vec3(1.2, 0.0, 0.0) - from);
  s.color *= mix(vec3(1.0), vec3(0.80, 0.80, 0.86), smoothstep(0.20, 0.62, length(way - star)));
  return s;
}
`;
export const SCENE = COLORS + SPOTS + HALL + PAINT;

/** Cyan from high on its left, pink from high on its right, the mirrors' gold low on both. */
export const LIT = /* glsl */ `
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float key = stepped(dot(n, normalize(vec3(-0.25, 0.8, 0.65))) * 0.5 + 0.55, 6.0);
  vec3 c = own * mix(vec3(0.66, 0.50, 0.74), vec3(1.10, 1.06, 1.08), key);
  float rim = pow(1.0 - n.z, 1.4);
  c += vec3(0.20, 0.72, 1.0) * rim * clamp(-n.x * 0.8 + n.y * 0.5, 0.0, 1.0) * 0.62;
  c += vec3(1.0, 0.26, 0.66) * rim * clamp(n.x * 0.9 + n.y * 0.3, 0.0, 1.0) * 0.70;
  c += vec3(1.0, 0.52, 0.30) * rim * clamp(-n.y, 0.0, 1.0) * 0.34;
  return mix(c, own * 1.08, shines);
}
`;
