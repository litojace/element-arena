import { softBody } from "../../glsl/soft-body";
import { SKY } from "./sky";
// The Cloud Deck (GLSL): a terrace of pale marble with gold seams, high over a
// sea of cloud, its columns and its rail, and the stars shaken out of
// Snoozaku's lamp, tumbling over it.
export const COLUMNS = 6,
  STARS = 11,
  BANKS = 3;

const PLACES = /* glsl */ `
/** Columns: x, z, how tall, how much of its top is broken off. */
uniform vec4 uColumns[${COLUMNS}];
/** The stars it has shaken out: where, and how large. */
uniform vec4 uStars[${STARS}];
/** Banks of cloud that spill over the deck: where, and how wide. */
uniform vec4 uBanks[${BANKS}];
/** Where the floor's inlaid ring has its middle. */
uniform vec2 uRing;
const vec3 MARBLE = vec3(0.72, 0.73, 0.96), GOLD = vec3(1.0, 0.72, 0.24), LAMP = vec3(1.0, 0.78, 0.36);
const float RAIL = 15.0;
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
`;
const SHAPES = /* glsl */ `
/** 1 marble, 2 gold. */
vec2 column(vec3 p, vec4 at) {
  vec3 q = p - vec3(at.x, 0.0, at.y); float out_ = length(q.xz) - 2.0; if (out_ > 0.8) return vec2(out_, 1.0);
  float a = atan(q.z, q.x), flute = 0.045 * abs(sin(a * 8.0)), tall = at.z;
  float shaft = max(length(q.xz) - 0.86 + 0.010 * q.y - flute, q.y - tall); shaft = max(shaft, -q.y);
  float d = min(drum(q, 1.45, 0.45, 0.06), drum(q - vec3(0, 0.45, 0), 1.18, 0.35, 0.12));
  d = min(d, shaft * 0.85);
  float gold = min(ring(q - vec3(0, 0.92, 0), 0.92, 0.10), ring(q - vec3(0, tall - 0.1, 0), 0.80, 0.11));
  // Its head: a bell of leaves under a square plate.
  float up = (q.y - tall) / 1.1; float bell = max(length(q.xz) - 0.72 - 0.55 * up * up - 0.05 * abs(sin(a * 6.0)), abs(up - 0.5) * 1.1 - 0.55);
  d = min(d, bell * 0.7); d = min(d, box(q - vec3(0, tall + 1.28, 0), vec3(1.42, 0.20, 1.42), 0.05));
  return nearer(vec2(d, 1.0), vec2(gold, 2.0));
}
/** The rail at the deck's edge: small turned posts under a coping. */
vec2 rail(vec3 p) {
  float z = p.z - RAIL; if (abs(z) > 2.0) return vec2(abs(z) - 1.2, 1.0);
  vec3 q = vec3(mod(p.x + 0.5, 1.0) - 0.5, p.y, z); float belly = 0.13 + 0.10 * exp(-pow((q.y - 0.62) / 0.26, 2.0));
  float d = max(length(q.xz) - belly, abs(q.y - 0.8) - 0.8) * 0.8;
  d = min(d, min(box(vec3(0.0, p.y - 1.62, z), vec3(1.0, 0.14, 0.36), 0.05), box(vec3(0.0, p.y - 0.10, z), vec3(1.0, 0.14, 0.36), 0.05)));
  return vec2(d, 1.0);
}
/** 3: gold stars, each on its own tumble. */
vec2 stars(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < ${STARS}; i++) {
    vec3 q = p - uStars[i].xyz; float r = uStars[i].w, n = float(i), away = length(q) - r * 1.1; if (away > 0.4) { d = min(d, away); continue; }
    q.xz = turn(0.9 * sin(n * 2.3)) * q.xz; q.yz = turn(0.5 * cos(n * 1.7)) * q.yz; q.xy = turn(n * 1.3) * q.xy;
    d = min(d, (star5(q.xy, r) + abs(q.z) * 1.5) * 0.52);
  }
  return vec2(d, 3.0);
}
/** How deep a place is in an oval, from 1 in its middle. */
float inOval(vec3 q, vec3 at, vec3 size) { q = (q - at) / size; return 1.0 - dot(q, q); }
float melt(float a, float b) { return -smin(-a, -b, 0.45); }
/** How thick the banks are at a place: a high swell, a lower one before it, and long thin ends, the longer toward the middle of the deck. */
float banked(vec3 p) {
  float all = -1.0;
  for (int i = 0; i < ${BANKS}; i++) {
    vec3 q = (p - uBanks[i].xyz) / uBanks[i].w; q.x *= -sign(uBanks[i].x); if (abs(q.x - 0.4) > 2.4 || abs(q.y) > 0.9 || abs(q.z) > 0.9) continue;
    // Drawn out of true, a wide slow way.
    q += 0.13 * (vec3(noise3(p * 0.42), noise3(p * 0.42 + 9.0), 0.5) - 0.5) * vec3(1.6, 1.0, 0.0);
    float one = melt(inOval(q, vec3(-0.10, 0.08, 0.0), vec3(0.62, 0.44, 0.46)), inOval(q, vec3(0.62, -0.02, -0.08), vec3(0.62, 0.25, 0.40)));
    one = melt(one, inOval(q, vec3(1.15, -0.09, 0.0), vec3(1.45, 0.085, 0.30))); one = melt(one, inOval(q, vec3(-0.85, -0.09, 0.0), vec3(0.95, 0.085, 0.30))); all = max(all, one);
  }
  // Feathered where it lies on the floor.
  return 0.85 * all - 0.45 * smoothstep(0.35, 0.0, p.y);
}
vec2 near_(vec3 p) {
  vec2 d = nearer(rail(p), stars(p));
  for (int i = 0; i < ${COLUMNS}; i++) d = nearer(d, column(p, uColumns[i]));
  return d;
}
vec3 nearFacing(vec3 p, float e) {
  vec2 h = vec2(e, -e);
  return normalize(h.xyy * near_(p + h.xyy).x + h.yyx * near_(p + h.yyx).x + h.yxy * near_(p + h.yxy).x + h.xxx * near_(p + h.xxx).x);
}
float tucked(vec3 p, vec3 n) {
  float shut = 0.0;
  for (int i = 1; i < 5; i++) { float h = 0.09 * float(i * i); shut += (h - near_(p + n * h).x) / float(i * i); }
  return clamp(1.0 - 1.1 * shut, 0.0, 1.0);
}
`;
const PAINT = /* glsl */ `
/** The light that falls out of the torn cloud, from behind him and above. */
vec3 skylight(vec3 n) { return PALE * (0.42 + 0.58 * stepped(clamp(dot(n, normalize(vec3(uTorn.x * 0.6, 0.85, 0.25))) * 0.6 + 0.4, 0.0, 1.0), 5.0)); }
/** The glow of the moon itself, and of each fallen star. */
vec3 moonlight(vec3 p, vec3 n) {
  vec3 to = uBossAt[0] - vec3(0, 0, 1.0) - p; float far = length(to); vec3 c = LAMP * clamp(dot(n, to / far) * 0.7 + 0.3, 0.0, 1.0) * 1.15 / (1.0 + far * far / 26.0);
  for (int i = 0; i < ${STARS}; i++) { to = uStars[i].xyz - p; far = length(to); c += LAMP * clamp(dot(n, to / far) * 0.6 + 0.4, 0.0, 1.0) * 0.55 * uStars[i].w / (0.2 + far * far * 1.6); }
  return c;
}
vec3 nearColor(vec3 p, vec3 n, vec3 way, float thing, out float glow) {
  glow = 0.0; float open_ = tucked(p, n), rim = pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 2.5);
  if (thing == 3.0) {
    float key = stepped(clamp(dot(n, normalize(vec3(-0.4, 0.8, -0.5))) * 0.5 + 0.5, 0.0, 1.0), 4.0); glow = 0.55;
    return mix(vec3(0.93, 0.50, 0.10), vec3(1.0, 0.93, 0.58), key) + 0.2 * rim;
  }
  vec3 light = skylight(n) * open_ * 0.95 + moonlight(p, n) * (0.3 + 0.7 * open_) + PALE * rim * 0.35;
  if (thing == 2.0) return GOLD * (0.5 + 0.7 * light);
  float vein = smoothstep(0.035, 0.0, abs(fbm3(p * vec3(0.8, 0.4, 0.8) + 3.0) - 0.5));
  return MARBLE * (0.80 + 0.30 * fbm3(p * 1.1)) * (1.0 - 0.25 * vein) * light;
}
vec3 hazed(vec3 c, float far) { return mix(c, vec3(0.62, 0.62, 0.96), 0.62 * (1.0 - exp(-max(far - 14.0, 0.0) * 0.055))); }
Seen looked(vec3 from, vec3 way, int steps) {
  Seen s = Seen(beyond(way), 0.0, vec3(0.0), 90.0, -1.0); float t = 0.4;
  for (int i = 0; i < steps; i++) {
    vec3 p = from + way * t; if (t > 46.0) break;
    vec2 d = near_(p);
    if (d.x < 0.0005 * t + 0.001) {
      vec3 n = nearFacing(p, 0.005 + 0.0006 * t); float glow; vec3 c = nearColor(p, n, way, d.y, glow);
      return Seen(glow > 0.4 ? c : hazed(c, t), glow, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, d.y);
    }
    t += d.x * 0.85;
  }
  return s;
}
/** The deck: square slabs, gold in their seams, a great ring inlaid round him. */
vec3 floorSeen(vec3 p, vec3 way, float far) {
  float px = far * 0.0022; vec2 at = p.xz / 2.6, f = abs(fract(at) - 0.5); float tone = hash2(floor(at));
  float seam = smoothstep(0.487 - px * 0.3, 0.496, max(f.x, f.y)), r = length(p.xz - uRing);
  float inlay = max(smoothstep(0.10 + px, 0.05, abs(r - 6.2)), smoothstep(0.06 + px, 0.02, abs(r - 5.7)));
  float a = atan(p.z - uRing.y, p.x - uRing.x), one = 6.28318 / 12.0; vec2 bead = vec2((mod(a, one) - one * 0.5) * r, r - 5.95);
  inlay = max(inlay, smoothstep(0.02 + px, -0.02, length(bead) - 0.16));
  vec3 c = MARBLE * (0.72 + 0.20 * tone + 0.26 * fbm2(p.xz * 0.9)); c *= 1.0 - 0.22 * smoothstep(0.03, 0.0, abs(fbm2(p.xz * 0.7 + 9.0) - 0.5));
  // He hangs over it: his shadow lies clear of him, and soft.
  vec2 under = (p.xz - uBossAt[0].xz - vec2(0.0, 0.3)) / vec2(3.3, 2.3); float shade = smoothstep(1.2, 0.55, length(under));
  for (int i = 1; i < uBosses; i++) shade = max(shade, 0.6 * smoothstep(1.3, 0.3, length((p.xz - uBossAt[i].xz) / (length(uBossRight[i]) * vec2(1.0, 0.6)))));
  float open_ = tucked(p, vec3(0, 1, 0));
  vec3 color = c * (PALE * 0.70 * open_ + moonlight(p, vec3(0, 1, 0)) * 0.9 * (1.0 - 0.5 * shade)) * (1.0 - 0.72 * shade);
  color = mix(color, GOLD * (0.55 + 0.45 * open_) * (1.0 - 0.45 * shade), max(seam * 0.8, inlay));
  // Polished: it holds a little of what stands on it.
  Seen m = looked(p + vec3(0, 0.02, 0), reflect(way, normalize(vec3((noise2(p.xz * 5.0) - 0.5) * 0.02, 1.0, 0.0))), 60); vec3 mirrored = m.color, on = meetBoss(0, p, reflect(way, vec3(0, 1, 0)));
  if (on.z > 0.0 && on.z < m.far) { vec4 b = bossPixel(0, on.xy) * smoothstep(-6.0, -2.0, p.z - uBossAt[0].z); mirrored = mirrored * (1.0 - b.a) + b.rgb; }
  return mix(color, mirrored, 0.05 + 0.42 * pow(1.0 - clamp(-way.y, 0.0, 1.0), 3.0));
}
const vec3 MOONWARD = normalize(vec3(0.30, 0.90, -0.25));
${softBody({
  name: "bank",
  thick: "banked",
  lit: "vec3(0.95, 0.95, 1.0)",
  shade: "vec3(0.47, 0.46, 0.88)",
  sun: "MOONWARD",
  past: 32,
})}
Seen scene(vec3 from, vec3 way) {
  Seen s = looked(from, way, 180); float floor_ = way.y < 0.0 ? -from.y / way.y : 1e4;
  if (floor_ < s.far && from.z + way.z * floor_ < RAIL) s = Seen(hazed(floorSeen(from + way * floor_, way, floor_), floor_), 0.0, vec3(0.0, 1.0, 0.0), floor_, 20.0);
  // Where a bank lies over a thing it hides the pen too.
  vec4 b = bankOn(from, way, s.far, 0.6 * hash2(gl_FragCoord.xy)); s.color = s.color * (1.0 - b.a) + b.rgb; s.glow = b.a > 0.02 ? -b.a : s.glow; return s;
}
`;
export const SCENE = SKY + PLACES + SHAPES + PAINT;

/** The torn sky's pale light round him from behind, his own warm glow, the lamp on the side it hangs. */
export const LIT = /* glsl */ `
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float key = stepped(dot(n, normalize(vec3(-0.35, 0.75, 0.55))) * 0.5 + 0.52, 6.0);
  vec3 c = own * mix(vec3(0.70, 0.68, 1.02), vec3(1.16, 1.10, 1.00), key);
  float rim = pow(1.0 - n.z, 1.5);
  c += vec3(0.60, 0.82, 1.0) * rim * clamp(n.y * 0.8 - n.x * 0.35 + 0.15, 0.0, 1.0) * 0.65;
  c += vec3(1.0, 0.70, 0.26) * rim * clamp(n.x * 0.9 - n.y * 0.2, 0.0, 1.0) * 0.50;
  return mix(c, own * 1.16, shines);
}
`;
