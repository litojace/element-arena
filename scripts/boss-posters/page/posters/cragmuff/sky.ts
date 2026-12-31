import { softCloud, type Swell } from "../../glsl/soft-cloud";
import { FAR, SHAFTS, aqueductOf } from "./far";
// The sky over the Raid Coliseum (GLSL): the sun breaks through on Cragmuff's
// left, where his own light comes from, and the clouds it lights frame him. The
// cloud right behind his crown lies in shade, so its points stand out.

/** Clouds of a wide picture, back to front: behind his crown, on his right, on the sun's side. */
const WIDE: Swell[] = [
  [0.03, 0.42, 0.12, 0.1],
  [0.14, 0.45, 0.1, 0.075],
  [0.26, 0.4, 0.1, 0.065],
  [0.1, 0.34, 0.12, 0.06],
  [0.36, 0.345, 0.11, 0.06],
  [0.52, 0.38, 0.15, 0.1],
  [-0.62, 0.43, 0.09, 0.085],
  [-0.49, 0.385, 0.075, 0.07],
  [-0.38, 0.32, 0.1, 0.045],
];
/** The same clouds in a tall picture: narrower, and reaching up over him. */
const TALL: Swell[] = [
  [0.02, 0.42, 0.1, 0.1],
  [0.11, 0.47, 0.09, 0.085],
  [0.2, 0.41, 0.08, 0.06],
  [0.06, 0.34, 0.1, 0.06],
  [0.24, 0.36, 0.09, 0.07],
  [0.33, 0.4, 0.09, 0.085],
  [-0.4, 0.44, 0.07, 0.1],
  [-0.32, 0.37, 0.06, 0.06],
  [-0.24, 0.31, 0.08, 0.04],
];
if (WIDE.length !== TALL.length)
  throw new Error(
    `Cragmuff: ${WIDE.length} and ${TALL.length} swells of cloud`,
  );

/** What the sky needs to know of a picture. */
export const skyOf = ([wide, tall]: [number, number]) => ({
  uSwells: wide > tall ? WIDE : TALL,
  /** Where the sun breaks through. */
  uGap: wide > tall ? [-0.29, 0.4] : [-0.19, 0.44],
  uAqueduct: aqueductOf([wide, tall]),
});

export const SKY = /* glsl */ `
const vec3 HORIZON = vec3(1.0, 0.82, 0.50), PEACH = vec3(1.0, 0.72, 0.50);
const vec3 CLOUD_LIT = vec3(1.0, 0.94, 0.74), CLOUD_GLOW = vec3(1.0, 0.76, 0.52), CLOUD_SHADE = vec3(0.62, 0.52, 0.68), CLOUD_DEEP = vec3(0.32, 0.42, 0.62), CLOUD_BOUNCE = vec3(0.12, 0.06, 0.02);
uniform vec2 uGap;
${softCloud(WIDE.length)}${FAR}
/** The mesas and the aqueduct, the cloud's shadow over their far side. */
vec3 grounds(vec3 c, vec2 at, vec3 shadow) {
  vec3 bare = c; c = mesas(c, at, 2.0, 0.13, 0.12, vec3(0.98, 0.70, 0.52), vec3(0.74, 0.56, 0.62), 0.55);
  c = mesas(c, at + vec2(0.31, 0.0), 8.0, 0.11, 0.11, vec3(0.95, 0.62, 0.40), vec3(0.64, 0.44, 0.48), 0.8); c = aqueduct(c, at);
  float own = step(0.004, length(c - bare)); return c * mix(vec3(1.0), shadow, own * smoothstep(0.10, 0.36, at.x + 0.05 * noise2(at * 30.0)));
}
vec3 sky(vec3 way) {
  vec2 at = vec2(atan(way.x, way.z), way.y), to = at - uGap, sun = normalize(uGap - at + vec2(-0.001, 0.001)); float r = length(to), a = atan(-to.x, to.y);
  vec3 c = mix(HORIZON, vec3(0.42, 0.68, 0.76), smoothstep(0.22, 0.42, at.y)); c = mix(c, vec3(0.06, 0.34, 0.56), smoothstep(0.36, 0.58, at.y));
  c = mix(c, vec3(1.0, 0.84, 0.70), 0.8 * exp(-r * r * 26.0)); c = mix(c, vec3(1.0, 0.86, 0.54), 0.95 * exp(-r * r * 70.0)); c += vec3(0.35, 0.28, 0.16) * exp(-r * r * 320.0);
  c = mix(c, vec3(1.0, 0.92, 0.78), 0.45 * veil(at, normalize(vec2(1.0, 0.12)), 0.18) * smoothstep(0.1, 0.3, r));
  float dusk = clamp(0.95 * smoothstep(1.2, 0.4, length((at - vec2(0.0, 0.42)) / vec2(0.17, 0.17))) + 0.30 * smoothstep(0.35, 0.70, r) + 0.45 * smoothstep(0.30, 0.42, at.x), 0.0, 1.0);
  vec4 b = softly(at, 0, 3, 0.31, sun, dusk); c = mix(c, b.rgb, b.a);
  b = softly(at, 3, 6, 0.28, sun, dusk); c = mix(c, b.rgb, b.a); b = softly(at, 6, 9, 0.27, sun, 0.05); c = mix(c, b.rgb, b.a);
  // A few broad rays, no two alike.
  float ray = smoothstep(0.05, 0.75, flow(vec2(a * 1.9 + 0.7, 2.0)) + 0.35 * flow(vec2(a * 4.6, 6.0))); c += vec3(1.0, 0.76, 0.40) * ray * 0.30 * exp(-r * 3.2) * smoothstep(0.02, 0.12, r);
  return grounds(c, at, vec3(0.86, 0.82, 0.92));
}
${SHAFTS}`;
