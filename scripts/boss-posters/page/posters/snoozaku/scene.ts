import { BEHIND } from "../../glsl/behind";
import { SKY } from "./sky";
// Its giant bed above the clouds (GLSL): the bed is the painted backdrop
// (../../../backdrop/places/somnara.py); here the torn sky stands behind it,
// and the stars shaken out of Snoozaku's lamp tumble over the blanket.
export const STARS = 11;

const SHAKEN = /* glsl */ `
/** The stars it has shaken out: where, and how large. */
uniform vec4 uStars[${STARS}];
const vec3 LAMP = vec3(1.0, 0.78, 0.36);
/** Gold stars, each on its own tumble. */
float stars(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < ${STARS}; i++) {
    vec3 q = p - uStars[i].xyz; float r = uStars[i].w, n = float(i), away = length(q) - r * 1.1; if (away > 0.4) { d = min(d, away); continue; }
    q.xz = turn(0.9 * sin(n * 2.3)) * q.xz; q.yz = turn(0.5 * cos(n * 1.7)) * q.yz; q.xy = turn(n * 1.3) * q.xy;
    d = min(d, (star5(q.xy, r) + abs(q.z) * 1.5) * 0.52);
  }
  return d;
}
vec3 starFacing(vec3 p) {
  vec2 h = vec2(0.006, -0.006);
  return normalize(h.xyy * stars(p + h.xyy) + h.yyx * stars(p + h.yyx) + h.yxy * stars(p + h.yxy) + h.xxx * stars(p + h.xxx));
}
`;
const BED = /* glsl */ `
/** It hangs over the bed: its shadow lies clear of it, and soft; its stars shine on the cloth. */
vec3 onArena(vec3 c, vec3 p, vec3 way) {
  float low = smoothstep(1.6, 0.2, p.y), shade = smoothstep(1.25, 0.45, length((p.xz - uBossAt[0].xz - vec2(0.0, 0.3)) / vec2(3.3, 2.3)));
  for (int i = 1; i < uBosses; i++) shade = max(shade, 0.5 * smoothstep(1.3, 0.3, length((p.xz - uBossAt[i].xz) / (length(uBossRight[i]) * vec2(1.0, 0.6)))));
  c *= 1.0 - 0.55 * shade * low;
  for (int i = 0; i < ${STARS}; i++) { float far = length(uStars[i].xyz - p); c += c * LAMP * 0.8 * uStars[i].w / (0.2 + far * far * 1.6); }
  return c;
}
`;
const TUMBLING = /* glsl */ `
Seen scene(vec3 from, vec3 way) {
  Seen s = arena(from, way); float t = 0.4;
  for (int i = 0; i < 120; i++) {
    vec3 p = from + way * t; float d = stars(p); if (t > min(s.far, 30.0)) break;
    if (d < 0.0005 * t + 0.001) {
      vec3 n = starFacing(p); float key = stepped(clamp(dot(n, normalize(vec3(-0.4, 0.8, -0.5))) * 0.5 + 0.5, 0.0, 1.0), 4.0), rim = pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 2.5);
      return Seen(mix(vec3(0.93, 0.50, 0.10), vec3(1.0, 0.93, 0.58), key) + 0.2 * rim, 0.55, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, 3.0);
    }
    t += d * 0.85;
  }
  return s;
}
`;
export const SCENE = SKY + SHAKEN + BED + BEHIND + TUMBLING;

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
