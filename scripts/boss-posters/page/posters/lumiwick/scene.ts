// Its campsite on the volcano's rim at dusk (GLSL): the camp and its sky are
// the painted backdrop (../../../backdrop/places/emberwing.py); here the
// crater's fire leaps up behind it, leaning to the marshmallow held in it.
import { BEHIND, PAINTED_SKY } from "../../glsl/behind";
import { ERUPTION } from "./eruption";

const CRATER = /* glsl */ `
uniform vec3 uCrater;
/** How large its fire is. */
uniform float uPlume;
/** Which way the wind leans it: -1 left, 1 right. */
uniform float uLean;
vec3 beyond(vec3 way) {
  vec3 c = paintedSky(); float sheet = (uCrater.z - uEye.z) / way.z; if (way.z <= 0.0) return c;
  vec2 q = (uEye.xy + way.xy * sheet - uCrater.xy) / uPlume; vec4 f = eruption(vec2(q.x * uLean, q.y));
  return c * (1.0 - f.a) + f.rgb;
}
/** It hangs over the stone: its body's shade lies soft in the pool of its own light. */
vec3 onArena(vec3 c, vec3 p, vec3 way) {
  vec2 under = (p.xz - uBossAt[0].xz) * vec2(1.0, 0.8);
  return c * (1.0 - 0.45 * exp(-dot(under, under) * 0.22) * smoothstep(0.6, 0.1, p.y));
}
`;
const GLOW = /* glsl */ `
Seen scene(vec3 from, vec3 way) {
  Seen s = arena(from, way);
  // What burns behind the camp glows; the camp before it does not.
  s.glow = (1.0 - texture(uBehind, vUv).a) * smoothstep(0.75, 1.0, s.color.r) * smoothstep(0.15, 0.55, s.color.r - s.color.b);
  return s;
}
`;
export const SCENE = PAINTED_SKY + ERUPTION + CRATER + BEHIND + GLOW;

/** The eruption is its light from the right, its own coals from below; dusk is on its back. */
export const LIT = /* glsl */ `
/** The way from it to the eruption, on the picture. */
uniform vec3 uFireward;
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  vec3 light = uFireward;
  float key = stepped(dot(n, light) * 0.5 + 0.5, 6.0);
  vec3 c = own * mix(vec3(0.46, 0.30, 0.56), vec3(1.14, 1.06, 0.96), smoothstep(0.10, 0.78, key));
  float rim = pow(1.0 - n.z, 1.5);
  c += vec3(1.0, 0.52, 0.22) * rim * max(dot(n.xy, normalize(uFireward.xy)), 0.0) * 0.8;
  c += vec3(0.46, 0.22, 0.70) * rim * max(-dot(n.xy, normalize(uFireward.xy)), 0.0) * 0.55;
  // The eruption on the side that faces it.
  c += own * vec3(1.0, 0.42, 0.10) * pow(max(dot(n, light), 0.0), 2.0) * 0.55; c *= mix(vec3(0.84, 0.76, 0.98), vec3(1.0), smoothstep(-0.55, 0.15, dot(n.xy, normalize(uFireward.xy))));
  // Its coals under the paper.
  c += vec3(1.0, 0.45, 0.14) * max(-n.y, 0.0) * smoothstep(0.35, 0.6, uv.y) * (1.0 - smoothstep(0.7, 0.8, uv.y)) * 0.3;
  return mix(c, own * 1.06, shines);
}
`;
