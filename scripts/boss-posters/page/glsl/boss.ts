/**
 * The boss in its scene: a picture standing in the world at a place, a size
 * and a tilt. The scene can ask what a ray sees of it (a mirror does), and it
 * takes the scene's light on a form worked out from its outline.
 */
export const BOSS = /* glsl */ `
#define BOSSES 2
uniform int uBosses;
uniform vec3 uBossAt[BOSSES];
/** From its middle to its right edge and to its top edge. */
uniform vec3 uBossRight[BOSSES];
uniform vec3 uBossUp[BOSSES];
uniform sampler2D uBoss0, uBoss1, uForm0, uForm1;

vec4 bossPixel(int i, vec2 uv) { return i == 0 ? texture(uBoss0, uv) : texture(uBoss1, uv); }
/** Its outline blurred a little, blurred a lot, and where it shines. */
vec4 bossForm(int i, vec2 uv) { return i == 0 ? texture(uForm0, uv) : texture(uForm1, uv); }

/** Where a ray meets boss i: its picture's place in xy, how far in z (under 0: not at all). */
vec3 meetBoss(int i, vec3 from, vec3 way) {
  vec3 right = uBossRight[i], up = uBossUp[i], n = normalize(cross(right, up));
  float far = dot(uBossAt[i] - from, n) / dot(way, n);
  vec3 on = from + way * far - uBossAt[i];
  vec2 uv = vec2(dot(on, right) / dot(right, right), dot(on, up) / dot(up, up)) * 0.5 + 0.5;
  if (far < 0.0 || any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) far = -1.0;
  return vec3(uv, far);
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
