// His ink studio at the evening's end (GLSL): the yard, its paper windows and
// its sky are the painted backdrop (../../../backdrop/places/gloomshade.py);
// here his copies wait in their pots on its slabs, a pair of eyes in each.
import { BEHIND, PAINTED_SKY } from "../../glsl/behind";

/** How many pots are in the yard. */
export const POTS = 4;

const COLORS = /* glsl */ `
#define POTS ${POTS}
const vec3 MIST = vec3(0.60, 0.58, 0.98), FLAME = vec3(1.0, 0.66, 0.24), GOLD = vec3(1.0, 0.72, 0.26);
const vec3 CHINA = vec3(0.80, 0.80, 0.96), BLUE = vec3(0.20, 0.24, 0.66);
/** The pots of his copies: x, z, how large, how far the lid is up. */
uniform vec4 uPots[POTS];
/** The lamp beside him. */
uniform vec3 uLamp;
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
`;
const SHAPES = /* glsl */ `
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
vec2 near_(vec3 p) {
  vec2 d = vec2(p.y + 0.02, 0.0);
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
/** The lamp beside him, the windows behind, and the moon on his tail. */
vec3 lamplight(vec3 p, vec3 n) {
  vec3 moon = uBossAt[0] - uBossRight[0] * 0.80 + uBossUp[0] * 0.80 - vec3(0, 0, 0.8);
  return FLAME * stepped(clamp(shone(uLamp, p, n, 2.2) * 1.3, 0.0, 1.6) / 1.6, 9.0) * 1.6 + GOLD * shone(moon, p, n, 2.4) * 0.8 + FLAME * clamp(n.z, 0.0, 1.0) * 0.9;
}
vec3 glazed(vec3 c, vec3 q, vec3 n) {
  // Blue clouds and stars, as on his own pot, too small to read as more.
  vec2 at = vec2(atan(q.x, -q.z), (q.y - 0.72) * 1.1); float turn_ = 1.05; at.x = mod(at.x + turn_ * 0.5, turn_) - turn_ * 0.5;
  float moon = max(length(at) - 0.27, 0.23 - length(at - vec2(0.13, 0.04)));
  float line = min(abs(q.y - 0.30), abs(q.y - 1.16)) - 0.025;
  return mix(c, BLUE, smoothstep(0.02, -0.01, min(moon, line)) * step(q.y, 1.3));
}
vec3 potColor(vec3 p, vec3 n, vec3 way, float thing, out float glow) {
  glow = 0.0;
  float open_ = tucked(p, n), rim = pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 2.5);
  vec3 light = MIST * (0.34 + 0.40 * clamp(n.y, 0.0, 1.0)) * open_ + lamplight(p, n) * (0.35 + 0.65 * open_), c, q = p; vec2 to = vec2(0.0, -1.0);
  for (int i = 0; i < POTS; i++) if (length(p.xz - uPots[i].xy) < 1.7 * uPots[i].z) { q = (p - vec3(uPots[i].x, 0.0, uPots[i].y)) / uPots[i].z; to = normalize(uEye.xz - uPots[i].xy); }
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
  return c * light * 1.25;
}
vec3 beyond(vec3 way) { return paintedSky(); }
/** His pool and the pots rest on the slabs: dark right under them, softer further out. */
vec3 onArena(vec3 c, vec3 p, vec3 way) {
  vec2 beside = besideFoot(0, way); float low = smoothstep(0.5, 0.1, p.y), under = 0.0;
  for (int i = 0; i < POTS; i++) under = max(under, smoothstep(1.45, 0.85, length(p.xz - uPots[i].xy) / uPots[i].z));
  return c * (1.0 - 0.60 * beside.x * low) * (1.0 - 0.40 * beside.y * low) * (1.0 - 0.60 * under * low);
}
`;
const YARD = /* glsl */ `
Seen scene(vec3 from, vec3 way) {
  Seen s = arena(from, way); float t = 0.4;
  // Oiled paper with a lamp behind it glows.
  s.glow = 0.55 * smoothstep(0.55, 0.85, s.color.r) * smoothstep(0.18, 0.40, s.color.r - s.color.b) * step(s.far, SKY_FROM); s.color *= mix(vec3(1.0), vec3(1.16, 0.90, 0.58), s.glow / 0.55);
  for (int i = 0; i < 160; i++) {
    vec3 p = from + way * t; if (t > s.far) break; vec2 d = near_(p);
    if (d.x < 0.0005 * t + 0.001) {
      if (d.y < 1.0) break;
      vec3 n = nearFacing(p, 0.005 + 0.0006 * t); float glow; vec3 c = potColor(p, n, way, d.y, glow);
      return Seen(c, glow, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, d.y);
    }
    t += d.x * 0.85;
  }
  return s;
}
`;
export const SCENE = COLORS + PAINTED_SKY + SHAPES + PAINT + BEHIND + YARD;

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
