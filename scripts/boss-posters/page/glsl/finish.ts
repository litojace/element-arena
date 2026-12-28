/**
 * The finish: the pen round the scene's things, thinner and paler with
 * distance, then the boss set at its depth in the scene's light.
 */
export const FINISH = /* glsl */ `
out vec4 oPixel;
uniform sampler2D uColor, uThing;
/** What the poster paints on the scene, behind the bosses. */
uniform sampler2D uUnder;
/** The pen's width in pixels, and how far off it is at its thinnest. */
uniform float uPen, uAir;
/** 0: the picture; 1: only what glows, for the bloom; 2: only the boss. */
uniform float uShow;
/** The bosses' warm dark brown (story/comic/scenery/paint/brush.ts, INK_WARM). */
const vec3 INK = vec3(52.0, 32.0, 20.0) / 255.0;

float pressed(float far) { return mix(1.0, 0.36, smoothstep(6.0, uAir, far)); }
/** How much of a line is on this pixel. Things under 0 take none among themselves; from 10 on (cloud, smoke) their folds take none. */
float penAt(ivec2 px, out float near) {
  vec4 here = texelFetch(uThing, px, 0);
  near = here.z;
  float line = 0.0;
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 0.392699, reach = i % 2 == 0 ? 1.0 : 0.55;
    ivec2 at = clamp(px + ivec2(round(vec2(cos(a), sin(a)) * reach * uPen * 2.7)), ivec2(0), ivec2(uSize) - 1);
    vec4 there = texelFetch(uThing, at, 0);
    float closest = min(here.z, there.z);
    if (reach > pressed(closest) + 0.02) continue;
    if (here.w < 0.0 && there.w < 0.0) continue;
    bool other = abs(here.w - there.w) > 0.5,
      jump = abs(here.z - there.z) > 0.035 * closest + 0.12,
      fold = here.w > 0.0 && there.w > 0.0 && here.w < 9.5 && dot(here.xy, there.xy) + sqrt(max(0.0, 1.0 - dot(here.xy, here.xy))) * sqrt(max(0.0, 1.0 - dot(there.xy, there.xy))) < 0.35;
    if (other || jump || fold) { line += fold && !other && !jump ? 0.5 : 1.0; near = min(near, closest); }
  }
  return clamp(line / 4.0, 0.0, 1.0);
}
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec4 seen = texelFetch(uColor, px, 0);
  vec3 color = seen.rgb;
  // Under 0 it tells how much dust or haze hides the pen here.
  float boss = 0.0, glow = max(seen.a, 0.0), veil = max(-seen.a, 0.0), far = texelFetch(uThing, px, 0).z, near;
  float line = penAt(px, near) * mix(0.88, 0.4, smoothstep(6.0, uAir, near)) * (1.0 - glow * 0.75) * (1.0 - veil);
  color = mix(color, mix(INK, color * 0.3, 0.45), line);
  vec4 under = texture(uUnder, vUv);
  color = color * (1.0 - under.a) + under.rgb; glow *= 1.0 - under.a;
  vec3 way = rayAt(vUv);
  for (int i = 0; i < uBosses; i++) {
    vec3 on = meetBoss(i, uEye, way);
    if (on.z < 0.0 || on.z - uBossDeep[i].x > far) continue;
    vec4 pixel = bossPixel(i, on.xy);
    if (pixel.a < 0.003) continue;
    vec4 form = bossForm(i, on.xy);
    vec3 own = pixel.rgb / pixel.a;
    // Its own ink stays ink: light falls on what is painted inside it.
    float painted = smoothstep(0.10, 0.34, max(own.r, max(own.g, own.b)));
    vec3 inLight = lit(i, own, bossFacing(i, on.xy), on.xy, form.r, form.b);
    color = mix(color, mix(own, inLight, painted), pixel.a);
    boss = max(boss, pixel.a);
    glow = mix(glow, form.b * 0.42 * painted, pixel.a);
  }
  // A grain of pigment, so no wide tone is dead flat.
  color *= 1.0 + (noise2(gl_FragCoord.xy * 0.5) - 0.5) * 0.035;
  color = rolled(color);
  oPixel = uShow < 0.5 ? vec4(color, 1.0) : uShow < 1.5 ? vec4(color * glow, 1.0) : vec4(color, boss);
}
`;
