// The Sun Atrium at night (GLSL): a round hall of marble columns and tall
// windows under a glass dome, a low stage, two of the light relay's crystal
// mirrors, a velvet curtain. Its light is the beams on the mirror ball, and
// what the ball throws back.
export const BEAMS = 4;
const MIRRORS = 2;

const COLORS = /* glsl */ `
const vec3 MARBLE = vec3(0.86, 0.62, 0.78), GOLD = vec3(0.98, 0.66, 0.26), VELVET = vec3(0.66, 0.05, 0.24);
const vec3 HAZE = vec3(0.68, 0.17, 0.46), NIGHT = vec3(0.13, 0.05, 0.31), DUSK = vec3(0.42, 0.13, 0.54);
/** The mirror ball: its middle and its reach. */
uniform vec4 uBall;
uniform vec4 uBeams[${BEAMS}];
uniform vec3 uTints[${BEAMS}];
uniform vec3 uMirrors[${MIRRORS}];
/** How far from the middle the curtain hangs. */
uniform float uCurtain;
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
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
/** 1 marble, 2 gold, 3 window, 4 dome. */
vec2 bays(vec3 p) {
  vec3 q = p - MIDDLE; float r = length(q.xz);
  float inside = min(WALL * 0.86 - 1.9 - r, 10.0 - p.y);
  if (inside > 1.0) return vec2(inside, 1.0);
  vec3 at = bay(q); float pane = windowOf(vec2(at.y, p.y));
  float wall = max(at.z, -pane);
  vec2 d = vec2(wall, 1.0);
  d = nearer(d, vec2(at.z + 0.45, 3.0));
  d = nearer(d, vec2(length(vec2(pane - 0.16, at.z)) - 0.15, 2.0));
  // The column, a little out from the wall.
  float half_ = 3.14159 / SIDES;
  vec2 c = vec2(at.x, r * cos(asin(clamp(at.x / max(r, 0.01), -1.0, 1.0))) - (WALL - 2.0));
  float round_ = length(c), shaft = round_ - 0.72 + 0.03 * cos(atan(c.x, c.y) * 14.0) + 0.012 * p.y;
  shaft = min(shaft, max(round_ - 1.12, p.y - 0.42));
  shaft = min(shaft, max(round_ - 0.60 - 0.55 * smoothstep(8.0, 9.2, p.y), 8.0 - p.y));
  d = nearer(d, vec2(shaft, 1.0));
  float trim = min(length(vec2(round_ - 0.84, p.y - 0.56)), length(vec2(round_ - 0.74, p.y - 7.95))) - 0.15;
  trim = min(trim, length(vec2(round_ - 0.78, p.y - 1.9)) - 0.07);
  d = nearer(d, vec2(trim, 2.0));
  // What the columns carry, and the dome on it.
  float beam = max(WALL - 2.9 - r, abs(p.y - 9.95) - 0.75);
  d = nearer(d, vec2(beam, 1.0));
  d = nearer(d, vec2(min(length(vec2(r - WALL + 2.9, p.y - 9.25)), length(vec2(r - WALL + 2.9, p.y - 10.65))) - 0.17, 2.0));
  vec3 up = q - vec3(0, 10.6, 0); float dome = (WALL - 2.4 - length(up * vec3(1.0, 1.35, 1.0))) / 1.35;
  if (p.y > 10.0) {
    d = nearer(d, vec2(dome, 4.0));
    d = nearer(d, vec2(length(vec2(at.x, dome)) - 0.19, 2.0));
    float high = atan(up.y * 1.35, r);
    for (int i = 0; i < 3; i++) d = nearer(d, vec2(length(vec2((high - 0.36 - 0.36 * float(i)) * 11.0, dome)) - 0.10, 2.0));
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
/** The velvet, caught back at the sides: 6; its fringe is gold. */
float hem(float y) { return uCurtain + 1.0 * smoothstep(9.0, 2.9, y) - 0.85 * smoothstep(2.6, 0.2, y); }
vec2 curtain(vec3 p) {
  // Drawn as if by the stage, then brought toward the eye to hang clear of it.
  const float NEARER = 1.62;
  p = uEye + (p - uEye) * NEARER;
  float in_ = abs(p.x) - hem(p.y), deep = p.z + 3.2;
  if (abs(deep) > 1.6) return vec2((abs(deep) - 0.9) / NEARER, 6.0);
  float tied = 0.45 + 0.55 * smoothstep(0.1, 2.4, abs(p.y - 2.75));
  deep -= (sin((in_ / tied) * 4.6 + 0.5 * sin(p.y * 0.55)) * 0.24 + sin((in_ / tied) * 10.3 + 1.0) * 0.07) * tied;
  float cloth = max(abs(deep) - 0.10, -in_) * 0.42;
  float fringe = (length(vec2(in_, deep)) - 0.13 - 0.03 * sin(p.y * 24.0)) * 0.6;
  float band = max(max(abs(deep) - 0.19, -in_ - 0.12), abs(p.y - 2.75 - 0.22 * in_) - 0.17) * 0.42;
  return nearer(vec2(cloth / NEARER, 6.0), vec2(min(fringe, band) / NEARER, 2.0));
}
vec2 near_(vec3 p) {
  vec2 d = nearer(hall(p), nearer(stage(p), curtain(p)));
  for (int i = 0; i < ${MIRRORS}; i++) d = nearer(d, crystal(p, uMirrors[i]));
  return d;
}
vec3 nearFacing(vec3 p, float e_) {
  vec2 e = vec2(e_, -e_);
  return normalize(e.xyy * near_(p + e.xyy).x + e.yyx * near_(p + e.yyx).x + e.yxy * near_(p + e.yxy).x + e.xxx * near_(p + e.xxx).x);
}
`;
const PAINT = /* glsl */ `
/** Beams on their way to the ball, in front of what the ray hits. */
vec3 beams(vec3 from, vec3 way, float far) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < ${BEAMS}; i++) {
    vec3 a = uBeams[i].xyz, to = uBall.xyz - a; float long_ = length(to);
    vec3 b = uBall.xyz - to / long_ * uBall.w * 0.9;
    vec3 u = b - a, w = from - a;
    float uu = dot(u, u), uv_ = dot(u, way), uw = dot(u, w), vw = dot(way, w), under = uu - uv_ * uv_;
    float k = clamp((uw - uv_ * vw) / max(under, 1e-4), 0.0, 1.0), t = max(0.0, k * uv_ - vw);
    if (t > far) continue;
    float wide = mix(uBeams[i].w, uBall.w * 0.72, k), d = length(from + way * t - (a + u * k));
    float is = smoothstep(wide, wide * 0.80, d) * 0.55 + smoothstep(wide * 0.62, 0.0, d) * 0.45;
    // Dust turns over slowly in it.
    float dust = 0.72 + 0.56 * fbm3((from + way * t) * vec3(0.7, 0.35, 0.7) + float(i) * 9.0);
    c += uTints[i] * is * dust * mix(0.95, 0.55, k);
  }
  return c;
}
/** All the light on something at p facing n, but the ball's spots. */
vec3 fall(vec3 p, vec3 n) {
  vec3 to = uBall.xyz - p; float far = length(to);
  // The ball's own glow, the dome's night from above, the warm floor from below.
  vec3 c = vec3(1.0, 0.70, 0.92) * stepped(clamp(dot(n, to / far) * 0.7 + 0.3, 0.0, 1.0) * 60.0 / (52.0 + far * far), 5.0) * 1.25;
  c += vec3(0.36, 0.25, 0.72) * stepped(n.y * 0.5 + 0.5, 4.0) * 0.8 + vec3(0.62, 0.16, 0.40) * clamp(-n.y, 0.0, 1.0) * 0.5;
  // Each side of the hall takes its own beam's color.
  c += uTints[0] * clamp(-n.x, 0.0, 1.0) * 0.16 + uTints[1] * clamp(n.x, 0.0, 1.0) * 0.22;
  return c;
}
vec3 nightGlass(vec3 p, vec3 q, vec2 at, out float lead) {
  // Panes in diamonds, a few lit by a moon outside.
  vec2 d = vec2(at.x + at.y, at.x - at.y) * 0.86, cell = floor(d), in_ = abs(fract(d) - 0.5);
  lead = smoothstep(0.455, 0.48, max(in_.x, in_.y));
  float n = hash2(cell + floor(atan(q.x, q.z) * 2.2));
  vec3 c = mix(NIGHT, DUSK, 0.25 + 0.6 * n);
  c = mix(c, vec3(0.62, 0.30, 0.86), step(0.86, n) * 0.6);
  return c + vec3(0.20, 0.10, 0.26) * smoothstep(1.0, 8.0, at.y);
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
    return mix(mix(vec3(0.56, 0.44, 0.92), vec3(1.0, 0.82, 0.62), tone), vec3(1.0, 0.98, 0.90), 0.35 + 0.5 * in_) * (0.80 + 0.3 * tone);
  }
  if (thing > 2.5 && thing < 4.5) {
    float lead; vec3 at = bay(q), c;
    if (thing < 3.5) c = nightGlass(p, q, vec2(at.y, p.y), lead);
    else {
      float high = atan((p.y - 10.6) * 1.35, length(q.xz)), a = atan(q.x, q.z);
      vec2 cell = vec2(a * 14.0 / 6.28318 * 3.0, high * 8.4);
      vec2 in_ = abs(fract(cell) - 0.5); lead = smoothstep(0.462, 0.485, max(in_.x, in_.y));
      c = mix(NIGHT * 0.85, DUSK, 0.55 * hash2(floor(cell)) + 0.25 * smoothstep(0.9, 0.0, high));
      vec2 star = fract(cell * 5.0) - 0.5; float s = hash2(floor(cell * 5.0));
      c += vec3(0.95, 0.88, 1.0) * smoothstep(0.10, 0.03, length(star)) * step(0.955, s);
    }
    c = mix(c, vec3(0.30, 0.13, 0.20), lead * 0.85);
    return c + thrown * 0.66;
  }
  if (thing > 5.5 && thing < 6.5) {
    // Velvet: dark where it faces us, bright at the turn of each fold.
    vec3 c = VELVET * (0.16 + 0.55 * light) + vec3(1.0, 0.22, 0.46) * pow(1.0 - abs(n.z), 1.6) * 0.42;
    return c * mix(0.50, 1.0, smoothstep(-1.0, 7.0, p.y)) + thrown * 0.25;
  }
  if (thing > 1.5 && thing < 2.5) {
    vec3 back = reflect(way, n);
    float shine = stepped(0.5 + 0.5 * back.y, 4.0), hot = pow(clamp(dot(back, normalize(uBall.xyz - p)), 0.0, 1.0), 8.0);
    vec3 c = mix(vec3(0.34, 0.12, 0.16), GOLD, shine) * (0.40 + 0.62 * light) + vec3(1.0, 0.86, 0.62) * smoothstep(0.3, 0.7, hot) * 0.55;
    return c + thrown * 0.45;
  }
  // Marble, veined.
  float vein = abs(fbm3(p * vec3(0.55, 0.35, 0.55) + 3.0 * fbm3(p * 0.4)) - 0.48);
  vec3 own = MARBLE * (0.86 + 0.22 * fbm3(p * 1.1)) * mix(0.74, 1.0, smoothstep(0.0, 0.055, vein));
  vec3 c = own * light * 0.92 + vec3(1.0, 0.55, 0.85) * edge * 0.10;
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
  s.color = screened(s.color, beams(from, way, s.far));
  return s;
}
/** Polished marble laid in rings, plum and rose by turns, gold between: how it looks from above. */
vec3 laid(vec2 at, float px, out float line) {
  float r = length(at), a = atan(at.x, at.y), row = floor(r / 2.2), many = 14.0;
  float across = abs(fract(a / 6.28318 * many + row * 0.5) - 0.5), along = abs(fract(r / 2.2) - 0.5) * 2.2;
  float gap = min((0.5 - across) / many * 6.28318 * r, 1.1 - along);
  line = smoothstep(0.05 + px, 0.02, gap) * min(1.0, 0.05 / px);
  float odd = mod(floor(a / 6.28318 * many + row * 0.5) + row, 2.0);
  return mix(vec3(0.25, 0.11, 0.30), vec3(0.50, 0.27, 0.45), odd);
}
Seen scene(vec3 from, vec3 way) {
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
  if (onStage) own = mix(own, vec3(0.74, 0.56, 0.74), 0.62);
  vec2 wave = vec2(noise2(p.xz * vec2(1.2, 0.5)) - 0.5, noise2(p.xz * vec2(1.0, 0.6) + 9.0) - 0.5) * 0.022;
  vec3 up = normalize(vec3(wave.x, 1.0, wave.y)), back = reflect(way, up); back.y = abs(back.y);
  Seen m = world(p + vec3(0.0, 0.03, 0.0), back, 0.05);
  vec3 mirrored = m.color, on = onStage ? meetMirrored(0, p, back) : meetBoss(0, p, back);
  if (on.z > 0.0 && on.z < m.far) { vec4 b = bossPixel(0, on.xy); mirrored = mirrored * (1.0 - b.a) + b.rgb * 0.96; }
  vec3 c = own * fall(p, vec3(0.0, 1.0, 0.0)) * 1.05;
  c = mix(c, GOLD * 0.62, line * 0.8);
  c = mix(c, mirrored, mix(0.26, 0.62, pow(1.0 - clamp(-way.y, 0.0, 1.0), 4.0)));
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
