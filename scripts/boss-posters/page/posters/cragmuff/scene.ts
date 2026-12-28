import { RUINS } from "./ruins";
// The Raid Coliseum in the late sun (GLSL): its broken rows and arches, a
// cracked floor under blown sand, the pillar Cragmuff broke with its top gone
// and its stone still in the air, and the dust he raised. One late sun, on the
// left before him.
const PILLARS = 3;
/** How many stones are in the air. */
export const THROWN = 19;
/** Clusters of amber grown through the floor: x, z, how large, how turned. */
const AMBER = [
  [-5.0, 2.2, 1.0, 0.4],
  [6.2, -1.2, 0.72, 2.1],
  [3.9, 7.0, 0.9, 4.0],
];

const COLORS = /* glsl */ `
const vec3 SUN = vec3(-0.70, 0.52, -0.42);
const vec3 HONEY = vec3(0.90, 0.71, 0.46), PALE = vec3(0.92, 0.82, 0.62), GREY = vec3(0.52, 0.52, 0.52), MOSS = vec3(0.40, 0.58, 0.20);
const vec3 GOLD = vec3(1.0, 0.70, 0.18), AMBER = vec3(1.0, 0.62, 0.14), CLOTH = vec3(0.10, 0.42, 0.52), SAND = vec3(0.92, 0.74, 0.48);
const vec3 WARM = vec3(1.28, 0.95, 0.56), COOL = vec3(0.30, 0.38, 0.58), HAZE = vec3(1.0, 0.80, 0.52);
/** Each pillar's foot (its height left in y), and how it is turned. */
uniform vec3 uPillars[${PILLARS}];
uniform vec3 uTurned;
/** The shaft on the floor: its middle, and how it is turned. */
uniform vec4 uFallen;
/** Where he put his front hoof down. */
uniform vec2 uStamp;
/** How far out to each side the dust reaches. */
uniform float uDust;
/** Stone in the air: where, and how large. */
uniform vec4 uThrown[${THROWN}];
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
`;
const SHAPES = /* glsl */ `
const vec3 MIDDLE = vec3(0.0, 0.0, 4.0);
const float ROUND = 27.0, BAYS = 40.0;
/** How high its wall still stands, going round it. */
float leftOf(float a) {
  float n = noise2(vec2(a * 3.1 + 4.0, 1.0)), chip = noise2(vec2(floor(a * 34.0), 5.0));
  return mix(9.4, 14.2, smoothstep(0.30, 0.62, n)) + (chip - 0.5) * 1.1;
}
/** 1 honey stone. */
vec2 stands(vec3 p) {
  vec3 q = p - MIDDLE; float r = length(q.xz);
  if (r < ROUND - 9.6) return vec2(ROUND - 9.0 - r, 1.0);
  float a = atan(q.x, q.z);
  // The wall round the floor, then rows of seats, then the arches.
  float d = max(ROUND - 8.0 - r, p.y - 2.9);
  d = min(d, max(ROUND - 8.25 - r, abs(p.y - 2.95) - 0.16));
  float deep = 1.6, in_ = r - ROUND + 8.0, row = clamp(floor(in_ / deep), 0.0, 4.0);
  // The row under p, and the one that rises before it.
  for (float k = 0.0; k < 2.0; k++) {
    float at = row + k, gone = 0.42 * smoothstep(0.55, 0.75, noise2(vec2(a * 13.0 + at * 7.0, at)));
    d = min(d, max(p.y - (2.55 + 0.98 * (at + 1.0)) + gone, at * deep - in_));
  }
  float step_ = 6.28318 / BAYS, across = (mod(a, step_) - step_ * 0.5) * ROUND;
  float arch = p.y < 10.3 ? max(abs(across) - 1.22, 7.9 - p.y) : length(vec2(across, p.y - 10.3)) - 1.22;
  float wall = max(max(ROUND - r, r - ROUND - 2.6), p.y - leftOf(a));
  wall = max(wall, -arch);
  d = min(d, wall);
  // A half column between the arches, and the ledge over them.
  float side = (step_ * 0.5 - abs(mod(a, step_) - step_ * 0.5)) * ROUND;
  d = min(d, max(length(vec2(side, r - ROUND)) - 0.42, p.y - min(leftOf(a), 12.2)));
  d = min(d, max(max(ROUND - 0.45 - r, abs(p.y - 12.45) - 0.24), p.y - leftOf(a)));
  return vec2(d * 0.82, 1.0);
}
/** Broken off in teeth, as the crown it became. */
float teeth(vec2 at, float seed) {
  vec2 q = turn(0.5 + seed) * at;
  float ridge = abs(fract(q.x * 0.72 + seed) - 0.5) * 2.0, cross_ = abs(fract(q.y * 0.61 + seed * 1.7) - 0.5) * 2.0;
  return 0.95 * ridge + 0.55 * cross_ - 0.5 + 0.10 * noise2(at * 4.0 + seed);
}
/** A square pillar of the ring: 3 pale stone, 4 its grey foot, 2 the gold disk. */
vec2 pillar(vec3 p, vec3 foot, float turned, float seed) {
  vec3 q = p - vec3(foot.x, 0.0, foot.z); q.xz = turn(turned) * q.xz;
  float round_ = length(q.xz) - 2.8; if (round_ > 1.0) return vec2(round_, 3.0);
  float chip = 0.05 * smoothstep(0.55, 0.75, noise3(q * 2.3 + seed));
  float shaft = max(box(q - vec3(0, 5.0, 0), vec3(1.06, 6.0, 1.06), 0.07) + chip, (q.y - foot.y - teeth(q.xz, seed)) * 0.55);
  float joint = abs(fract(q.y / 1.7 - 0.55) - 0.5) * 1.7;
  shaft += 0.05 * smoothstep(0.06, 0.0, joint) + carved(q, 1.62) + carved(q, 8.35);
  float base = min(box(q - vec3(0, 0.32, 0), vec3(1.62, 0.34, 1.62), 0.07), box(q - vec3(0, 0.92, 0), vec3(1.34, 0.30, 1.34), 0.07)) + chip;
  vec3 disk = q - vec3(0.0, 2.55, -1.08);
  float gold = max(length(disk.xy) - 0.46, abs(disk.z) - 0.14);
  gold = min(gold, length(vec2(length(disk.xy) - 0.44, disk.z + 0.08)) - 0.10);
  return nearer(vec2(ivy(q, 1.06, foot.y, seed), 8.0), nearer(vec2(gold, 2.0), nearer(vec2(shaft, 3.0), vec2(base, 4.0))));
}
/** What lay between stump and crown: a length of shaft, and its crumbs. */
vec2 fallen(vec3 p) {
  vec3 q = p - uFallen.xyz; float round_ = length(q) - 4.0; if (round_ > 1.0) return vec2(round_, 3.0);
  q.xz = turn(uFallen.w) * q.xz; q.xy = turn(0.10) * q.xy;
  float chip = 0.05 * smoothstep(0.55, 0.75, noise3(q * 2.3 + 3.0));
  float d = box(q, vec3(2.6, 0.98, 1.0), 0.08) + chip;
  float ends = max((q.x - 1.75 - teeth(q.yz, 2.3) * 0.7) * 0.42, (-q.x - 1.9 - teeth(q.yz, 5.1) * 0.6) * 0.42);
  d = max(d, ends);
  d += 0.05 * smoothstep(0.06, 0.0, abs(fract(q.x / 1.7) - 0.5) * 1.7);
  return vec2(d, 3.0);
}
/** Crumbs of stone, more by the stump, by the shaft and round his feet. */
vec2 crumbs(vec3 p) {
  if (p.y > 0.75) return vec2(p.y - 0.6, 3.0);
  vec2 cell = floor(p.xz / 1.5), at = (fract(p.xz / 1.5) - 0.5) * 1.5;
  float n = hash2(cell + 3.0), much = smoothstep(9.0, 2.0, min(length(p.xz - uPillars[0].xz), length(p.xz - uFallen.xz)));
  // None under his feet: they would hide how he stands.
  if (n > 0.10 + 0.40 * much || length(p.xz - uBossAt[0].xz) < 2.7) return vec2(0.42, 3.0);
  float size = 0.09 + 0.24 * hash2(cell + 11.0) * (0.4 + 0.6 * much);
  vec3 q = vec3(at.x - (hash2(cell + 5.0) - 0.5) * 0.7, p.y - size * 0.55, at.y - (hash2(cell + 7.0) - 0.5) * 0.7);
  q.xz = turn(n * 40.0) * q.xz; q.xy = turn(0.35 + n * 3.0) * q.xy;
  float d = box(q, vec3(size, size * 0.62, size * 0.8), 0.02);
  // Two corners knocked off, each its own way.
  d = max(d, dot(q, normalize(vec3(0.7, 0.6, n * 2.0))) - size * 0.72);
  d = max(d, dot(q, normalize(vec3(-0.6, 0.5 + n, -0.7))) - size * 0.66);
  return vec2(min(d * 0.85, 0.42), 7.0);
}
/** Stone thrown out of the broken pillar and up from under him. */
vec2 thrown(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < ${THROWN}; i++) {
    vec3 q = p - uThrown[i].xyz; float size = uThrown[i].w, n = float(i), away = length(q) - size * 1.5;
    if (away > 0.6) { d = min(d, away); continue; }
    q.xz = turn(n * 2.4) * q.xz; q.xy = turn(n * 1.7 + 0.4) * q.xy;
    float rock = box(q, vec3(size, size * 0.7, size * 0.8), 0.02);
    rock = max(rock, dot(q, normalize(vec3(0.7, 0.6, sin(n * 3.0)))) - size * 0.74);
    rock = max(rock, dot(q, normalize(vec3(-0.6, cos(n * 5.0), -0.7))) - size * 0.70);
    d = min(d, rock * 0.85);
  }
  return vec2(d, 7.0);
}
/** 5: spikes of amber, leaning out of one root. */
vec2 amber(vec3 p) {
  float d = 1e3;
  ${AMBER.map(
    ([x, z, size, turned]) =>
      `{ vec3 q = (p - vec3(${x.toFixed(2)}, 0.0, ${z.toFixed(2)})) / ${size.toFixed(2)}; if (length(q) < 2.4) { q.xz = turn(${turned.toFixed(2)}) * q.xz; for (int i = 0; i < 5; i++) { float n = float(i); vec3 s = q; s.xz = turn(n * 1.9) * s.xz; s.x -= i == 0 ? 0.0 : 0.24; s.xy = turn(i == 0 ? 0.08 : 0.42 + 0.08 * n) * s.xy; float high = i == 0 ? 1.75 : 1.25 - 0.13 * n, wide = i == 0 ? 0.30 : 0.21; d = min(d, max(max(hexagon(s.xz, wide), s.y - high + length(s.xz) * 1.5), -s.y - 0.3) * ${(size * 0.6).toFixed(2)}); } } else d = min(d, (length(q) - 1.9) * ${size.toFixed(2)}); }`,
  ).join("\n  ")}
  return vec2(d, 5.0);
}
vec2 near_(vec3 p) {
  vec2 d = nearer(stands(p), nearer(fallen(p), nearer(crumbs(p), nearer(thrown(p), nearer(amber(p), banner(p))))));
  for (int i = 0; i < ${PILLARS}; i++) d = nearer(d, pillar(p, uPillars[i], uTurned[i], float(i) * 1.37 + 0.2));
  return d;
}
vec3 nearFacing(vec3 p, float e_) {
  vec2 e = vec2(e_, -e_);
  return normalize(e.xyy * near_(p + e.xyy).x + e.yyx * near_(p + e.yyx).x + e.yxy * near_(p + e.yxy).x + e.xxx * near_(p + e.xxx).x);
}
`;
const PAINT = /* glsl */ `
/** How much of the sun gets to p: past the stones, and past Cragmuff. */
float sunAt(vec3 p) {
  vec3 to = normalize(SUN); float open_ = 1.0, t = 0.12;
  for (int i = 0; i < 26; i++) {
    float d = near_(p + to * t).x;
    open_ = min(open_, 0.5 + 9.0 * d / t);
    if (open_ < 0.02 || t > 16.0) break;
    t += clamp(d, 0.10, 1.4);
  }
  open_ = smoothstep(0.0, 1.0, open_);
  // His picture is flat, his body isn't: it shades as deep as he is wide.
  // (Read at its full size: in a loop the painter would guess another.)
  float his = 0.0;
  for (float k = -1.0; k < 1.1; k += 0.5) {
    vec3 on = meetBoss(0, p - vec3(0.0, 0.0, 1.5 * k), to);
    if (on.z > 0.0) his = max(his, smoothstep(0.34, 0.62, textureLod(uForm0, on.xy, 0.0).r));
  }
  return open_ * (1.0 - his);
}
float tucked(vec3 p, vec3 n) {
  float shut = 0.0;
  for (int i = 1; i < 5; i++) { float h = 0.14 * float(i * i) * 0.5; shut += (h - near_(p + n * h).x) / float(i * i); }
  return clamp(1.0 - 1.1 * shut, 0.0, 1.0);
}
vec3 stoneColor(vec3 p, vec3 n, float thing) {
  float used = worn(p * 0.8);
  if (thing == 1.5) return vec3(0.34, 0.20, 0.12) * used;
  vec3 c = thing < 1.5 ? HONEY : PALE;
  if (thing == 4.0) c = GREY;
  c *= used;
  if (thing < 1.5) {
    // Laid in courses, each stone with a tone of its own.
    vec3 q = p - MIDDLE; float a = atan(q.x, q.z) * ROUND, course = floor(p.y / 0.72);
    vec2 in_ = vec2(fract(a / 1.7 + 0.5 * mod(course, 2.0)), fract(p.y / 0.72)); float tone = hash2(vec2(floor(a / 1.7 + 0.5 * mod(course, 2.0)), course));
    c *= 0.86 + 0.24 * tone;
    c *= 1.0 - 0.26 * max(step(in_.x, 0.035), step(in_.y, 0.07));
  }
  if (thing < 1.5 && length(p.xz - MIDDLE.xz) < ROUND - 0.6 && p.y > 2.6) {
    // Each row of seats has a pale worn edge, and shade under it.
    float up = fract((p.y - 2.55) / 0.98 + 0.02 * noise2(p.xz * 2.0));
    c *= mix(1.0, 0.56, smoothstep(0.50, 0.78, up) * step(up, 0.80)); c = mix(c, PALE * 1.08, step(0.80, up) * 0.75);
  }
  float green = smoothstep(0.50, 0.60, fbm3(p * 1.6 + 8.0) + 0.16 * n.y - (thing == 4.0 ? 0.02 : 0.05 * p.y + 0.02));
  if (thing == 7.0) green = 0.0;
  return mix(c, MOSS * (0.75 + 0.5 * fbm3(p * 6.0)), green * (thing == 4.0 ? 0.95 : 0.75));
}
vec3 nearColor(vec3 p, vec3 n, vec3 way, float thing, float t_, out float glow) {
  glow = 0.0;
  float face = dot(n, normalize(SUN)), open_ = tucked(p, n), sun = face > 0.02 ? sunAt(p + n * 0.09) * smoothstep(0.02, 0.18, face) : 0.0;
  vec3 light = WARM * stepped(clamp(face, 0.0, 1.0) * sun, 5.0) * 1.0 + COOL * (0.55 + 0.45 * n.y) * open_ + vec3(0.42, 0.28, 0.14) * clamp(0.4 - n.y, 0.0, 1.0) * open_;
  if (thing == 5.0) {
    float edge = pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 2.0); glow = 0.22;
    vec3 c = mix(vec3(0.70, 0.24, 0.03), vec3(1.0, 0.60, 0.13), stepped(clamp(face * 0.7 + 0.42, 0.0, 1.0), 4.0));
    return c * (0.72 + 0.34 * sun) + vec3(1.0, 0.62, 0.20) * (edge * 0.22 + 0.16 * smoothstep(0.8, 0.0, p.y));
  }
  if (thing == 2.0) {
    vec3 back = reflect(way, n);
    return mix(vec3(0.46, 0.22, 0.05), GOLD, stepped(0.5 + 0.5 * back.y, 4.0)) * (0.45 + 0.6 * light) + vec3(1.0, 0.94, 0.7) * pow(clamp(dot(back, normalize(SUN)), 0.0, 1.0), 14.0) * sun;
  }
  if (thing == 8.0) { float tone = 0.65 * noise2(p.xy * 2.6) + 0.35 * noise2(p.xy * 9.0); return mix(vec3(0.16, 0.36, 0.13), vec3(0.50, 0.62, 0.20), tone) * (0.35 + 0.95 * light); }
  if (thing == 9.0) {
    // Thin cloth: the sun comes through its folds. A pale border along both sides.
    vec3 q = p - uBanner.xyz; float up = q.y + 0.34 * clamp((q.x - 0.13) / uBanner.w, 0.0, 1.0) - 2.18;
    vec3 c = mix(CLOTH * 1.35, PALE * 0.95, smoothstep(0.02, 0.0, abs(abs(up) - 0.52) - 0.05)); return c * (0.9 + 0.2 * noise2(p.xy * 9.0)) * (light + 0.22 * WARM);
  }
  vec3 c = stoneColor(p, n, thing) * light;
  // Worn edges catch the sun.
  float edge = smoothstep(0.012, 0.045, 0.07 + near_(p - n * 0.07).x) * step(t_, 34.0);
  return c + vec3(1.0, 0.78, 0.44) * edge * (0.10 + 0.34 * sun);
}
vec3 hazed(vec3 c, float far) { return mix(c, HAZE, 0.62 * (1.0 - exp(-max(far - 17.0, 0.0) * 0.042))); }
/** The nearest crack between slabs that have split on their own lines, and which slab it is. */
vec3 slabs(vec2 at) {
  vec2 i = floor(at), f = fract(at), best = vec2(9.0), mine = vec2(0.0);
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    vec2 c = vec2(x, y), o = c + 0.12 + 0.76 * vec2(hash2(i + c), hash2(i + c + 19.0)) - f; float d = dot(o, o);
    if (d < best.x) { best = vec2(d, best.x); mine = i + c; } else best.y = min(best.y, d);
  }
  return vec3(sqrt(best.y) - sqrt(best.x), mine);
}
/** How far a crack has strayed from its straight way out: a new corner every step. */
float jag(float r, float which) {
  float step_ = r * 1.3 + 7.0 * hash1(which), i = floor(step_);
  return mix(hash1(i + which * 13.0), hash1(i + 1.0 + which * 13.0), fract(step_)) - 0.5;
}
/** Cracks that run out from where he stamped, each on its own jagged way. */
float stamped(vec2 at, float px) {
  const float WAYS = 11.0;
  float r = length(at), one = atan(at.y, at.x) / 6.28318 * WAYS, which = mod(floor(one), WAYS) + 1.0;
  float reach = 4.2 + 5.4 * hash1(which + 2.0), middle = 0.5 + 0.62 * jag(r, which) * smoothstep(0.0, 1.2, r);
  float off = abs(fract(one) - middle) / WAYS * 6.28318 * r;
  // Seen this low a thin one falls between pixels: it is drawn wider and paler.
  float wide = 0.34 * (1.0 - r / reach), least = px * 3.6, drawn = max(wide, least);
  return smoothstep(drawn, 0.0, off) * clamp(wide / least, 0.0, 1.0) * smoothstep(reach, reach * 0.8, r);
}
vec3 floorColor(vec3 p, float far, out float glow) {
  vec2 bent = p.xz + (vec2(noise2(p.xz * 1.7), noise2(p.xz * 1.7 + 9.0)) - 0.5) * 0.7;
  vec3 slab = slabs(bent / 2.7), fine = slabs(bent / 0.95 + 4.0);
  float px = far * 0.0016, near = length(p.xz - uStamp.xy);
  float crack = smoothstep(0.050 + px, 0.012, slab.x), small = smoothstep(0.055 + px, 0.010, fine.x) * smoothstep(6.0, 1.5, near + 3.0 * hash2(slab.yz));
  vec3 c = PALE * vec3(0.93, 0.88, 0.80) * (0.82 + 0.26 * hash2(slab.yz + 2.0)) * worn(vec3(p.x, 0.0, p.z) * 0.7);
  // Sand blown over it, in long drifts.
  float drift = smoothstep(0.46, 0.60, fbm2(p.xz * vec2(0.22, 0.55) + 2.0) + 0.12 * fbm2(p.xz * 3.0));
  float split = stamped(p.xz - uStamp.xy, px);
  float cut = max(max(crack, small * 0.35) * (1.0 - 0.75 * drift), split);
  c = mix(c, SAND * (0.90 + 0.18 * noise2(p.xz * vec2(2.0, 7.0))), drift * 0.85);
  // The broken ring lets the low sun in by its gaps: pools of light, the widest round him.
  float pool = smoothstep(0.40, 0.58, fbm2(turn(0.6) * p.xz * vec2(0.13, 0.30) + 7.0) + 0.30 * smoothstep(9.0, 2.0, length((p.xz - uStamp.xy) * vec2(0.8, 1.2))));
  float sun = sunAt(p + vec3(0, 0.03, 0)) * mix(0.42, 1.0, pool), open_ = tucked(p, vec3(0, 1, 0));
  c *= WARM * 0.80 * sun + COOL * 1.05 * open_;
  c = mix(c, vec3(0.22, 0.11, 0.06), min(cut * 1.6, 1.0) * 0.88);
  // The floor split where he put his foot down: amber shines out of the cracks.
  float hot = smoothstep(0.45, 1.0, split);
  glow = smoothstep(0.35, 0.85, hot) * 0.9; c = mix(c, vec3(1.0, 0.66, 0.18), smoothstep(0.30, 0.75, hot) * 0.95);
  return c + AMBER * 0.16 * smoothstep(5.5, 0.5, near) * open_;
}
/** The dust he raised: a bank of round heads behind him, lit on the sun's side. */
vec4 raised(vec3 from, vec3 way, float far) {
  float t = (uBossAt[0].z + 4.4 - from.z) / way.z; if (t < 0.0 || t > far) return vec4(0.0);
  vec3 p = from + way * t; if (p.y < -0.2) return vec4(0.0);
  float x = (p.x - uBossAt[0].x) / uDust, high = 5.0 * exp(-pow(abs(abs(x) - 3.3) / 2.1, 2.0)) + 1.5 * exp(-x * x / 40.0);
  vec2 at = vec2(p.x, p.y) * 0.62; float body = heads(vec3(at, 2.0)) * 0.6 + heads(vec3(at * 2.2, 5.0)) * 0.4;
  float thick = smoothstep(0.0, 1.5, high - p.y + 2.8 * (body - 0.58));
  vec2 to = vec2(-0.20, 0.16); float toSun = heads(vec3(at + to, 2.0)) * 0.6 + heads(vec3((at + to) * 2.2, 5.0)) * 0.4;
  float light = clamp((body - toSun) * 1.1 + 0.42 + 0.42 * p.y / max(high, 1.0), 0.0, 1.0);
  light = mix(light, stepped(light, 5.0), 0.6);
  return vec4(mix(vec3(0.84, 0.58, 0.32), vec3(1.0, 0.94, 0.74), light), thick * 0.86 * smoothstep(-0.2, 1.3, p.y + 0.9 * body));
}
Seen before(vec3 from, vec3 way) {
  Seen s = Seen(sky(way), 0.0, vec3(0.0), 90.0, -1.0);
  float floor_ = way.y < 0.0 ? -from.y / way.y : 1e4, t = 1.0;
  for (int i = 0; i < 190; i++) {
    vec3 p = from + way * t;
    if (t > floor_ || t > 62.0) break;
    vec2 d = near_(p);
    if (d.x < 0.0006 * t + 0.0012) {
      vec3 n = nearFacing(p, 0.006 + 0.0006 * t); float glow; vec3 c = nearColor(p, n, way, d.y, t, glow);
      return Seen(hazed(c, t), glow, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, d.y);
    }
    t += d.x * 0.84;
  }
  if (floor_ < 62.0) {
    vec3 p = from + way * floor_; float glow; vec3 c = floorColor(p, floor_, glow);
    vec2 beside = besideFoot(0, way) * step(on_(way), 0.0);
    c *= (1.0 - 0.34 * beside.y) * (1.0 - 0.72 * beside.x);
    return Seen(hazed(c, floor_), glow, vec3(0.0, 1.0, 0.0), floor_, 20.0);
  }
  return s;
}
Seen scene(vec3 from, vec3 way) {
  Seen s = before(from, way); vec4 dust = raised(from, way, s.far);
  s.color = shafts(mix(s.color, dust.rgb, dust.a), way, s.far); s.glow = dust.a > 0.02 ? -min(dust.a * 1.12, 1.0) : s.glow;
  return s;
}
`;
/** Above his hooves the floor behind him takes no shade from his outline. */
const HOOVES = /* glsl */ `
float on_(vec3 way) { vec3 on = meetPlane(0, uEye, way); return on.y - 0.085; }
`;
/** The coliseum under a sky: GLSL with `sky(way)` and `shafts(color, way, far)`. */
export const sceneUnder = (sky: string) =>
  COLORS + RUINS + SHAPES + HOOVES + sky + PAINT;

/** The late sun from low on the left, the teal sky in his shade, the warm floor from below. */
export const LIT = /* glsl */ `
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float key = stepped(dot(n, normalize(vec3(-0.60, 0.70, 0.45))) * 0.5 + 0.52, 6.0);
  vec3 c = own * mix(vec3(0.46, 0.42, 0.62), vec3(1.24, 1.06, 0.78), key);
  float rim = pow(1.0 - n.z, 1.4);
  c += vec3(1.0, 0.70, 0.30) * rim * clamp(-n.x * 0.85 + n.y * 0.5, 0.0, 1.0) * 0.75;
  c += vec3(0.24, 0.62, 0.74) * rim * clamp(n.x * 0.8 + n.y * 0.4, 0.0, 1.0) * 0.42;
  c += vec3(0.95, 0.52, 0.18) * rim * clamp(-n.y, 0.0, 1.0) * 0.34;
  return mix(c, own * 1.12, shines);
}
`;
