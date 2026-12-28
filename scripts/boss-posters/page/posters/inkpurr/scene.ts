// The Lantern Yard after its lights went out (GLSL): a garden wall with a round
// moon gate, faint night mist, dead lamp posts and paper lanterns, wet
// flagstones, and one last lantern burning on them. In every pot a pair of eyes.
/** Points along the two strings: each has this many. */
export const KNOTS = 4;
/** How many of each thing are in the yard. */
export const POSTS = 2,
  HUNG = 5,
  POTS = 8;

const COLORS = /* glsl */ `
#define POSTS ${POSTS}
#define HUNG ${HUNG}
#define POTS ${POTS}
#define KNOTS ${KNOTS}
/** How far the dead lanterns lean, in radians. */
const float SWING = 0.62;
/** A paper lantern's ribs. */
const float RIBS = 26.0;
const vec3 MIST = vec3(0.60, 0.58, 0.98), NIGHT = vec3(0.075, 0.055, 0.20), DEEP = vec3(0.16, 0.12, 0.42);
const vec3 STONE = vec3(0.50, 0.44, 0.66), PLASTER = vec3(0.42, 0.34, 0.62), RIM = vec3(0.78, 0.74, 0.92), TILE = vec3(0.20, 0.17, 0.40);
const vec3 IRON = vec3(0.17, 0.14, 0.26), FLAME = vec3(1.0, 0.66, 0.24), PAPER = vec3(0.92, 0.36, 0.16), GOLD = vec3(1.0, 0.72, 0.26);
const vec3 HAZE = vec3(0.38, 0.33, 0.78);
const vec3 LEAF = vec3(0.13, 0.22, 0.30), BLOOM = vec3(0.66, 0.42, 0.92), CHINA = vec3(0.80, 0.80, 0.96), BLUE = vec3(0.20, 0.24, 0.66);
`;
const PLACES = /* glsl */ `
/** The gate: its middle and its radius. */
uniform vec4 uGate;
/** Lamp posts: x, z, how tall, and how brightly it burns. */
uniform vec4 uPosts[POSTS];
/** Paper lanterns: their middles, and 1 if they burn. The first is the last one lit, set down on the floor. */
uniform vec4 uHung[HUNG];
/** The strings they hang on, one after the other. */
uniform vec3 uKnots[KNOTS * 2];
/** The pots of his copies: x, z, how large, how far the lid is up. */
uniform vec4 uPots[POTS];
/** How dark the yard is: 0 in moonlight, 1 with no light but its lanterns. */
uniform float uDark;
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
`;
const SHAPES = /* glsl */ `
/** 1 plaster, 2 the gate's pale rim, 3 roof tiles, 4 leaves. */
vec2 wall(vec3 p) {
  float z = p.z - uGate.z; if (z < -2.6) return vec2(-z - 2.0, 1.0);
  float hole = length(p.xy - uGate.xy) - uGate.w;
  float d = max(box(p - vec3(0.0, 5.0, uGate.z), vec3(40.0, 5.6, 0.55), 0.05), -hole);
  vec2 all = vec2(d, 1.0);
  all = nearer(all, vec2(length(vec2(hole - 0.18, max(abs(z) - 0.62, 0.0))) - 0.34, 2.0));
  all = nearer(all, vec2(box(p - vec3(0, 0.3, uGate.z), vec3(40.0, 0.5, 0.85), 0.08), 2.0));
  // A little roof along its top: rows of round tiles, down each side.
  float slope = p.y - 11.55 + abs(z) * 0.62, round_ = 0.16 * abs(sin(p.x * 4.2));
  all = nearer(all, vec2(max(max(slope - round_, 10.5 - p.y), abs(z) - 1.55) * 0.7, 3.0));
  all = nearer(all, vec2(length(vec2(p.y - 11.72, z)) - 0.26, 3.0));
  // Leaves hang over it in clumps, less toward the gate.
  float much = noise2(vec2(p.x * 0.33 + 3.0, 2.0)), hang = 10.9 - 6.4 * much * smoothstep(uGate.w * 0.75, uGate.w * 1.7, abs(p.x - uGate.x));
  float leaves = max(abs(z + 0.95) - 0.40, hang - p.y); leaves = max(leaves, p.y - 11.6);
  if (leaves < 0.7) all = nearer(all, vec2((leaves + 0.42 - 0.85 * heads(p * 1.7)) * 0.55, 4.0));
  return all;
}
/** A lamp on its post: 5 iron, 6 its glass. */
vec2 lamp(vec3 p, vec4 at) {
  vec3 q = p - vec3(at.x, 0.0, at.y); float out_ = length(q.xz) - 1.0; if (out_ > 0.8) return vec2(out_, 5.0);
  float tall = at.z, d = drum(q, 0.52, 0.22, 0.05);
  d = smin(d, drum(q - vec3(0, 0.2, 0), 0.34, 0.3, 0.06), 0.1);
  d = min(d, drum(q, 0.12, tall, 0.02));
  d = min(d, ring(q - vec3(0, tall * 0.55, 0), 0.12, 0.07));
  vec3 c = q - vec3(0, tall, 0);
  // The cage flares upward, under a pointed roof.
  float half_ = 0.40 + 0.13 * c.y;
  float cage = max(hexagon(c.xz, half_), abs(c.y - 0.62) - 0.60);
  float a = atan(c.z, c.x), side = 1.0472, bar = (mod(a + side * 0.5, side) - side * 0.5) * length(c.xz);
  d = min(d, max(max(abs(bar) - 0.05, hexagon(c.xz, half_ + 0.05)), abs(c.y - 0.62) - 0.64));
  d = min(d, max(hexagon(c.xz, half_ + 0.10), abs(c.y - 0.02) - 0.07));
  d = min(d, max(max(hexagon(c.xz, 0.74 - 0.92 * (c.y - 1.22)), 1.20 - c.y), c.y - 1.95) * 0.72);
  d = min(d, length(c - vec3(0, 1.98, 0)) - 0.11);
  return nearer(vec2(d, 5.0), vec2(cage, 6.0));
}
/** A paper lantern: 7 paper, 5 its caps and tassel. */
vec2 paper(vec3 p, vec4 at) {
  vec3 q = p - at.xyz; q.xy = turn(at.w < 0.5 ? SWING : 0.0) * q.xy; float out_ = length(q) - 1.4; if (out_ > 0.6) return vec2(out_, 7.0);
  float ribs = 0.012 * abs(sin(q.y * RIBS));
  float body = (length(q * vec3(1.0, 1.28, 1.0)) - 0.86 + ribs) * 0.75;
  float caps = min(drum(q - vec3(0, 0.58, 0), 0.34, 0.16, 0.03), drum(q - vec3(0, -0.74, 0), 0.30, 0.14, 0.03));
  caps = min(caps, taper(q, vec3(0, -0.7, 0), vec3(0, -1.2, 0), 0.035, 0.10));
  return nearer(vec2(body, 7.0), vec2(caps, 5.0));
}
/** One of his copies, still in its pot: 8 porcelain, 9 gold, 10.5 the dark in it. */
vec2 pot(vec3 p, vec4 at) {
  vec3 q = (p - vec3(at.x, 0.0, at.y)) / at.z; float out_ = length(q - vec3(0, 0.9, 0)) - 1.7; if (out_ > 0.5) return vec2(out_ * at.z, 8.0);
  float body = (length((q - vec3(0, 0.80, 0)) * vec3(1.0, 1.55, 1.0)) - 1.12) * 0.68; body = max(body, q.y - 1.34);
  float gold = min(drum(q, 0.76, 0.18, 0.07), ring(q - vec3(0, 1.34, 0), 0.72, 0.09));
  float ink = length((q - vec3(0, 1.36, 0)) * vec3(1.0, 1.0, 1.0)) - 0.62;
  vec3 l = q - vec3(0.0, 1.46 + at.w, 0.0); l.xy = turn((0.42 - at.w) * 0.9) * l.xy;
  float lid = max(length(l * vec3(1.0, 1.9, 1.0) + vec3(0, 0.25, 0)) - 0.92, -l.y) * 0.62;
  gold = min(gold, min(ring(l, 0.84, 0.07), length(l - vec3(0, 0.44, 0)) - 0.13));
  return nearer(nearer(vec2(min(body, lid) * at.z, 8.0), vec2(gold * at.z, 9.0)), vec2(ink * at.z, 10.5));
}
float strung(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < KNOTS * 2 - 1; i++) if (i != KNOTS - 1) d = min(d, taper(p, uKnots[i], uKnots[i + 1], 0.035, 0.035));
  return d;
}
vec2 near_(vec3 p) {
  vec2 d = nearer(wall(p), vec2(strung(p), 5.0));
  for (int i = 0; i < POSTS; i++) d = nearer(d, lamp(p, uPosts[i]));
  for (int i = 0; i < HUNG; i++) d = nearer(d, paper(p, uHung[i]));
  for (int i = 0; i < POTS; i++) d = nearer(d, pot(p, uPots[i]));
  return d;
}
vec3 nearFacing(vec3 p, float e) {
  vec2 h = vec2(e, -e);
  return normalize(h.xyy * near_(p + h.xyy).x + h.yyx * near_(p + h.yyx).x + h.yxy * near_(p + h.yxy).x + h.xxx * near_(p + h.xxx).x);
}
float tucked(vec3 p, vec3 n) {
  float shut = 0.0;
  for (int i = 1; i < 5; i++) { float h = 0.08 * float(i * i); shut += (h - near_(p + n * h).x) / float(i * i); }
  return clamp(1.0 - 1.2 * shut, 0.0, 1.0);
}
`;
const PAINT = /* glsl */ `
/** What a small light at \`at\` gives to p facing n. */
float shone(vec3 at, vec3 p, vec3 n, float reach) {
  vec3 to = at - p; float far = length(to);
  return clamp(dot(n, to / far) * 0.75 + 0.25, 0.0, 1.0) / (1.0 + far * far / (reach * reach));
}
/** The lanterns that burn, and the moon on his tail. */
vec3 lamplight(vec3 p, vec3 n) {
  float sum = 0.0;
  for (int i = 0; i < POSTS; i++) sum += uPosts[i].w * shone(vec3(uPosts[i].x, uPosts[i].z + 0.6, uPosts[i].y), p, n, 3.4) * 2.3;
  for (int i = 0; i < HUNG; i++) sum += uHung[i].w * shone(uHung[i].xyz, p, n, 2.2) * 1.3;
  vec3 moon = uBossAt[0] - uBossRight[0] * 0.80 + uBossUp[0] * 0.80 - vec3(0, 0, 0.8);
  return FLAME * stepped(clamp(sum, 0.0, 1.6) / 1.6, 9.0) * 1.6 + GOLD * shone(moon, p, n, 2.4) * 0.8;
}
`;
const BEYOND = /* glsl */ `
/** Beyond the gate: moonlit mist over dark hills and bamboo; over the wall, the night. */
vec3 beyond(vec3 way) {
  float gate = 1.0 - smoothstep(0.0, 0.46, length(way.xy / way.z - vec2(0.0, 0.12)));
  vec3 c = mix(NIGHT, DEEP, smoothstep(0.75, 0.15, way.y));
  c = mix(c, MIST, 0.30 * smoothstep(0.6, 0.0, way.y) + 0.72 * gate);
  c = mix(c, vec3(0.90, 0.86, 1.0), 0.55 * gate * gate);
  vec2 at = way.xy / way.z;
  // Hills, paler the further off.
  for (float i = 0.0; i < 3.0; i++) {
    float ridge = 0.02 - 0.065 * i + 0.10 * noise2(vec2(at.x * (3.0 + i * 1.6) + i * 7.0, i)) + 0.02 * noise2(vec2(at.x * 17.0, i));
    c = mix(c, mix(vec3(0.60, 0.56, 0.95), vec3(0.30, 0.25, 0.66), i * 0.5), smoothstep(0.006, -0.006, at.y - ridge) * 0.85);
  }
  vec2 cell = way.xy / way.z * 26.0, in_ = fract(cell) - 0.5; float s = hash2(floor(cell));
  c += vec3(0.85, 0.80, 1.0) * step(0.86, s) * smoothstep(0.09, 0.0, length(in_ - 0.5 * (vec2(fract(s * 71.0), fract(s * 37.0)) - 0.5))) * smoothstep(0.30, 0.55, way.y);
  return c * (1.0 - uDark);
}
`;
const SEEN = /* glsl */ `
vec3 glazed(vec3 c, vec3 q, vec3 n) {
  // Blue clouds and stars, as on his own pot, too small to read as more.
  vec2 at = vec2(atan(q.x, -q.z), (q.y - 0.72) * 1.1); float turn_ = 1.05; at.x = mod(at.x + turn_ * 0.5, turn_) - turn_ * 0.5;
  float moon = max(length(at) - 0.27, 0.23 - length(at - vec2(0.13, 0.04)));
  float line = min(abs(q.y - 0.30), abs(q.y - 1.16)) - 0.025;
  return mix(c, BLUE, smoothstep(0.02, -0.01, min(moon, line)) * step(q.y, 1.3));
}
vec3 nearColor(vec3 p, vec3 n, vec3 way, float thing, out float glow) {
  glow = 0.0;
  float open_ = tucked(p, n), back = clamp(n.z, 0.0, 1.0);
  vec3 moon = (1.0 - uDark) * MIST * (0.30 + 0.40 * clamp(n.y, 0.0, 1.0) + 0.16 * n.x);
  // The mist comes through the gate and round what stands before it.
  vec3 light = moon * open_ + lamplight(p, n) * (0.35 + 0.65 * open_);
  float rim = pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 2.5);
  vec3 c = PLASTER;
  if (thing == 1.0) {
    float brick = smoothstep(0.52, 0.60, fbm3(p * 0.55 + 4.0)); vec2 b = vec2(p.x / 0.95 + 0.5 * mod(floor(p.y / 0.42), 2.0), p.y / 0.42), f = fract(b);
    c *= 0.80 + 0.36 * fbm3(p * 1.2);
    c = mix(c, STONE * (0.62 + 0.4 * hash2(floor(b))) * (1.0 - 0.45 * max(step(f.x, 0.05), step(f.y, 0.10))), brick);
    c *= 0.62 + 0.38 * smoothstep(11.0, 2.0, p.y);
  } else if (thing == 2.0) {
    float a = atan(p.y - uGate.y, p.x - uGate.x); c = RIM * worn(p) * (p.y > 1.0 ? 1.0 - 0.3 * step(fract(a * 3.5), 0.03) : 0.8);
  } else if (thing == 3.0) c = TILE * (0.8 + 0.5 * step(0.5, fract(p.z * 1.6)));
  else if (thing == 4.0) {
    float leaf = heads(p * 5.0); c = mix(LEAF * 0.55, LEAF * 1.7, smoothstep(0.45, 0.85, leaf));
    c = mix(c, BLOOM, smoothstep(0.60, 0.66, noise3(p * 1.5 + 5.0)) * smoothstep(0.62, 0.74, heads(p * 6.5 + 3.0)));
  } else if (thing == 5.0) { c = IRON * 1.3; light += MIST * rim * 0.9; }
  else if (thing == 6.0 || thing == 7.0) {
    float lit_ = 0.0, high = 0.0;
    for (int i = 0; i < POSTS; i++) if (thing == 6.0 && length(p.xz - uPosts[i].xy) < 0.9) { lit_ = uPosts[i].w; high = (p.y - uPosts[i].z) / 1.2; }
    for (int i = 0; i < HUNG; i++) if (thing == 7.0 && length(p - uHung[i].xyz) < 1.3) { lit_ = uHung[i].w; high = (p.y - uHung[i].y) / 1.3 + 0.5; }
    float heart = clamp(-dot(n, way), 0.0, 1.0);
    vec3 burns = mix(thing == 6.0 ? vec3(1.0, 0.58, 0.16) : vec3(0.96, 0.36, 0.10), vec3(1.0, 0.93, 0.62), smoothstep(0.35, 1.0, heart) * smoothstep(1.15, 0.25, high));
    vec3 cold = (thing == 6.0 ? vec3(0.22, 0.20, 0.42) : PAPER * 0.55) * light * 1.2 + MIST * rim * 0.45;
    if (thing == 7.0) burns *= 0.86 + 0.14 * abs(sin((p.y - uHung[0].y) * RIBS));
    glow = lit_ * 0.85; return mix(cold, burns, lit_);
  } else {
    vec3 q = p; vec2 to = vec2(0.0, -1.0); for (int i = 0; i < POTS; i++) if (length(p.xz - uPots[i].xy) < 1.7 * uPots[i].z) {
      q = (p - vec3(uPots[i].x, 0.0, uPots[i].y)) / uPots[i].z; to = normalize(uEye.xz - uPots[i].xy);
    }
    vec3 shine = reflect(way, n); float spark = pow(clamp(shine.y * 0.8 + 0.3, 0.0, 1.0), 9.0);
    if (thing == 8.0) c = glazed(CHINA, q, n) + 0.25 * spark;
    else if (thing == 9.0) c = GOLD * (0.6 + 0.8 * spark);
    else {
      // Two gold eyes in the dark of the pot, looking at us.
      q.xz = vec2(-q.x * to.y + q.z * to.x, -q.x * to.x - q.z * to.y);
      vec2 e = vec2(abs(q.x) - 0.24, q.y - 1.62); e = turn(0.35) * e; float eye = smoothstep(0.02, 0.0, length(e * vec2(1.0, 1.5)) - 0.115) * step(e.y, 0.045) * step(q.z, 0.0);
      float slit = smoothstep(0.034, 0.02, abs(e.x)); glow = eye * (1.0 - slit) * 0.8;
      return mix(vec3(0.05, 0.03, 0.13) + MIST * rim * 0.25, GOLD * 1.1, eye * (1.0 - slit));
    }
  }
  return c * light * 1.25;
}
/** Mist that lies in the yard: more of it further off and low down. */
vec3 hazed(vec3 c, float far, float y) { return mix(c, HAZE * (1.0 - uDark), 0.50 * (1.0 - exp(-max(far - 13.0, 0.0) * 0.060)) * mix(1.0, 0.55, smoothstep(0.0, 9.0, y))); }
Seen looked(vec3 from, vec3 way, int steps) {
  Seen s = Seen(beyond(way), 0.0, vec3(0.0), 90.0, -1.0); float t = 0.4;
  for (int i = 0; i < steps; i++) {
    vec3 p = from + way * t; if (t > 44.0) break;
    vec2 d = near_(p);
    if (d.x < 0.0005 * t + 0.001) {
      vec3 n = nearFacing(p, 0.005 + 0.0006 * t); float glow; vec3 c = nearColor(p, n, way, d.y, glow);
      return Seen(glow > 0.4 ? c : hazed(c, t, p.y), glow, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, d.y);
    }
    t += d.x * 0.85;
  }
  return s;
}
/** Flagstones, each a little askew, wet from the ink and the night. */
vec3 floorSeen(vec3 p, vec3 way, float far) {
  vec2 at = turn(0.12) * p.xz / vec2(2.5, 1.9); at.x += 0.5 * mod(floor(at.y), 2.0) + 0.3 * hash1(floor(at.y)); vec2 cell = floor(at), f = abs(fract(at) - 0.5);
  float px = far * 0.0016, joint = smoothstep(0.482 - px, 0.496, max(f.x, f.y + 0.004)), tone = hash2(cell);
  vec3 c = STONE * (0.66 + 0.36 * tone) * worn(vec3(p.x, 0.0, p.z) * 0.8);
  c = mix(c, LEAF * 1.1, smoothstep(0.52, 0.62, fbm2(p.xz * 1.7)) * smoothstep(0.36, 0.49, max(f.x, f.y)) * 0.8);
  float open_ = tucked(p, vec3(0, 1, 0));
  vec3 color = c * ((1.0 - uDark) * MIST * 0.46 * open_ + lamplight(p, vec3(0, 1, 0)) * 1.5 * (0.3 + 0.7 * open_));
  // The last lantern stands on it: dark right under it, a warm pool round it.
  float beside = length(p.xz - uHung[0].xz);
  color = color * smoothstep(0.16, 0.62, beside) + c * FLAME * 1.1 * smoothstep(0.35, 0.7, beside) * exp(-beside * beside * 0.16);
  // Its puddles mirror the yard; the dry stone only its lights.
  float wet = smoothstep(0.44, 0.58, fbm2(p.xz * 0.62 + 5.0)); vec2 tremble = (vec2(noise2(p.xz * 6.0), noise2(p.xz * 6.0 + 9.0)) - 0.5) * mix(0.10, 0.018, wet);
  vec3 up = normalize(vec3(tremble.x + (tone - 0.5) * 0.02, 1.0, tremble.y)), back = reflect(way, up);
  Seen m = looked(p + vec3(0, 0.02, 0), back, 70); vec3 mirrored = m.color, on = meetMirrored(0, p, back);
  if (on.z > 0.0 && on.z < m.far) { vec4 b = bossPixel(0, on.xy); mirrored = mirrored * (1.0 - b.a) + b.rgb; }
  float glance = pow(1.0 - clamp(-way.y, 0.0, 1.0), 3.0);
  color = mix(color, mirrored, mix(0.16, 0.62, wet) * mix(0.35, 1.0, glance));
  return mix(color, vec3(0.07, 0.05, 0.16), joint * 0.75);
}
Seen scene(vec3 from, vec3 way) {
  Seen s = looked(from, way, 190); float floor_ = way.y < 0.0 ? -from.y / way.y : 1e4;
  if (floor_ > s.far) return s;
  vec3 p = from + way * floor_; vec2 beside = besideFoot(0, way);
  vec3 c = floorSeen(p, way, floor_) * (1.0 - 0.45 * beside.y) * (1.0 - 0.6 * beside.x);
  return Seen(hazed(c, floor_, 0.0), 0.0, vec3(0.0, 1.0, 0.0), floor_, 20.0);
}
`;
export const SCENE = COLORS + PLACES + SHAPES + PAINT + BEYOND + SEEN;

/**
 * The last lantern lights him from below, on its side; the dark takes the rest,
 * but for a thin cool rim along his top and his far edge.
 */
export const LIT = /* glsl */ `
/** 1 on the gold of his eyes and his moon, 0 on ink, porcelain and paint: they keep their own light. */
float golden(vec3 own) { return smoothstep(0.55, 0.80, own.r) * smoothstep(0.05, 0.28, own.r - own.b); }
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float from = stepped(clamp(dot(n, normalize(vec3(0.40, -0.66, 0.62))) * 0.62 + 0.40, 0.0, 1.0), 7.0), near_ = smoothstep(1.02, 0.02, uv.y);
  vec3 c = own * (vec3(0.32, 0.27, 0.55) + vec3(1.75, 1.02, 0.46) * from * (0.24 + 0.95 * near_) * (0.80 + 0.36 * smoothstep(0.3, 0.9, uv.x)));
  float rim = pow(1.0 - n.z, 1.5);
  c += vec3(1.0, 0.52, 0.16) * rim * clamp(n.x * 0.6 - n.y * 0.8 + 0.1, 0.0, 1.0) * (0.25 + 0.75 * near_) * 0.85;
  c += vec3(0.46, 0.50, 1.0) * pow(1.0 - n.z, 2.2) * clamp(n.y * 0.9 - n.x * 0.55 + 0.05, 0.0, 1.0) * 1.5;
  // A white glint stays white.
  c = mix(c, own, 0.8 * smoothstep(0.88, 0.97, min(own.r, min(own.g, own.b))));
  return mix(c, own * 1.12, max(shines * 0.8, golden(own) * step(0.42, uv.y)));
}
`;
