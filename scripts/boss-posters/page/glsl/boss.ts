import { MOST } from "../sheets";

/** `i == 0 ? of(0) : i == 1 ? …`: a sampler can only be named, not counted to. */
const which = (of: (i: number) => string) =>
  Array.from({ length: MOST - 1 }, (_, i) => `i == ${i} ? ${of(i)} : `).join(
    "",
  ) + of(MOST - 1);
const named = (name: string) =>
  Array.from({ length: MOST }, (_, i) => `${name}${i}`).join(", ");

/**
 * The boss in its scene: a picture standing in the world at a place, a size
 * and a tilt. The scene can ask what a ray sees of it (a mirror does), and it
 * takes the scene's light on a form worked out from its outline.
 */
export const BOSS = /* glsl */ `
#define BOSSES ${MOST}
uniform int uBosses;
uniform vec3 uBossAt[BOSSES];
/** From its middle to its right edge and to its top edge. */
uniform vec3 uBossRight[BOSSES];
uniform vec3 uBossUp[BOSSES];
/** How far its foot comes toward us on the floor (x). */
uniform vec2 uBossDeep[BOSSES];
/** How far its hem hangs under the middle of its foot, in 64 places along it. */
uniform vec4 uHem[BOSSES * 16];
uniform sampler2D ${named("uBoss")}, ${named("uForm")};

vec4 bossPixel(int i, vec2 uv) { return ${which((i) => `texture(uBoss${i}, uv)`)}; }
/** Its outline blurred a little, blurred a lot, and where it shines. */
vec4 bossForm(int i, vec2 uv) { return ${which((i) => `texture(uForm${i}, uv)`)}; }

float hemAt(int i, float x) {
  float at = clamp(x * 64.0 - 0.5, 0.0, 63.0); int a = int(at), b = min(a + 1, 63);
  return mix(uHem[i * 16 + a / 4][a % 4], uHem[i * 16 + b / 4][b % 4], fract(at));
}
/** Where a ray meets the plane boss i is on: its picture's place in xy, how far in z. */
vec3 meetPlane(int i, vec3 from, vec3 way) {
  vec3 right = uBossRight[i], up = uBossUp[i], n = normalize(cross(right, up));
  float far = dot(uBossAt[i] - from, n) / dot(way, n);
  vec3 on = from + way * far - uBossAt[i];
  return vec3(vec2(dot(on, right) / dot(right, right), dot(on, up) / dot(up, up)) * 0.5 + 0.5, far);
}
vec3 inPicture(vec3 on) {
  if (any(lessThan(on.xy, vec2(0.0))) || any(greaterThan(on.xy, vec2(1.0)))) on.z = -1.0;
  return on;
}
/** Where a ray meets boss i itself (z under 0: not at all). */
vec3 meetBoss(int i, vec3 from, vec3 way) { return inPicture(meetPlane(i, from, way)); }
/** The same off the floor it stands on: folded at its hem, so the two touch. */
vec3 meetMirrored(int i, vec3 from, vec3 way) {
  vec3 on = meetPlane(i, from, way);
  on.y -= 2.0 * hemAt(i, clamp(on.x, 0.0, 1.0));
  return inPicture(on);
}
/** On the floor beside its foot, as the eye sees it: 1 at its very edge, gone a little way out (x tight, y wide). */
vec2 besideFoot(int i, vec3 way) {
  vec3 on = meetBoss(i, uEye, way);
  if (on.z < 0.0) return vec2(0.0);
  vec4 form = bossForm(i, on.xy);
  return vec2(smoothstep(0.02, 0.42, form.r), smoothstep(0.02, 0.46, form.g));
}
/** Which way its surface faces, on the picture: from how its outline falls away. */
vec3 bossFacing(int i, vec2 uv) {
  vec2 px = vec2(0.006);
  vec4 l = bossForm(i, uv - vec2(px.x, 0)), r = bossForm(i, uv + vec2(px.x, 0)),
    d = bossForm(i, uv - vec2(0, px.y)), u = bossForm(i, uv + vec2(0, px.y));
  vec2 fine = vec2(l.r - r.r, d.r - u.r), broad = vec2(l.g - r.g, d.g - u.g);
  vec2 slope = fine * 1.6 + broad * 7.0;
  vec2 onScreen = slope.x * normalize(uBossRight[i].xy) + slope.y * normalize(uBossUp[i].xy);
  return normalize(vec3(onScreen, 0.55));
}
`;
