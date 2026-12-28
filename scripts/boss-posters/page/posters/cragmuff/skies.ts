import { billows, boiled, type Billow } from "../../glsl/billows";
import { softCloud, type Swell } from "../../glsl/soft-cloud";
import { FAR, SHAFTS, aqueductOf } from "./far";
// Three skies for Cragmuff (GLSL), each one large shape: the thunderhead, the
// sunburst and the dust storm. The sun is the scene's own, low on the left.

export interface Sky {
  glsl: string;
  uniforms(
    size: [number, number],
  ): Record<string, readonly number[] | Billow[]>;
}
/** The way to the sun on the sky, in degrees. */
const SUNWARD = 148;
function skyWith(
  colors: string,
  paint: string,
  masses: Billow[],
  seed: number,
): Sky {
  const clouds = boiled(masses, SUNWARD, seed);
  return {
    glsl: `${colors}
const vec3 CLOUD_SUN = vec3(-0.80, 0.50, 0.34);
${billows(clouds.length)}${FAR}${paint}${SHAFTS}`,
    uniforms: (size) => ({ uBillows: clouds, uAqueduct: aqueductOf(size) }),
  };
}
/** The mesas and the aqueduct, the same under each sky but for its shadow on them. */
const GROUND = /* glsl */ `
vec3 grounds(vec3 c, vec2 at, vec3 shadow) {
  vec3 bare = c; c = mesas(c, at, 2.0, 0.13, 0.12, vec3(0.98, 0.70, 0.52), vec3(0.74, 0.56, 0.62), 0.55);
  c = mesas(c, at + vec2(0.31, 0.0), 8.0, 0.11, 0.11, vec3(0.95, 0.62, 0.40), vec3(0.64, 0.44, 0.48), 0.8); c = aqueduct(c, at);
  float own = step(0.004, length(c - bare)); return c * mix(vec3(1.0), shadow, own * smoothstep(0.10, 0.36, at.x + 0.05 * noise2(at * 30.0)));
}
`;

/** 1, "Thunderhead": one tower behind his crown, its anvil spread by the wind. */
export const THUNDERHEAD = skyWith(
  /* glsl */ `
const vec3 HORIZON = vec3(1.0, 0.78, 0.45), PEACH = vec3(0.98, 0.66, 0.46);
const vec3 CLOUD_LIT = vec3(1.0, 0.91, 0.70), CLOUD_GLOW = vec3(1.0, 0.68, 0.46), CLOUD_SHADE = vec3(0.60, 0.44, 0.62), CLOUD_DEEP = vec3(0.34, 0.28, 0.50);
`,
  /* glsl */ `${GROUND}
vec3 sky(vec3 way) {
  vec2 at = vec2(atan(way.x, way.z), way.y); vec3 c = mix(HORIZON, vec3(0.86, 0.72, 0.58), smoothstep(0.18, 0.34, at.y)); c = mix(c, vec3(0.26, 0.44, 0.56), smoothstep(0.30, 0.44, at.y)); c = mix(c, vec3(0.08, 0.20, 0.36), smoothstep(0.40, 0.56, at.y));
  c += vec3(0.40, 0.24, 0.08) * exp(-dot((at - vec2(-0.75, 0.34)) * vec2(1.6, 2.6), (at - vec2(-0.75, 0.34)) * vec2(1.6, 2.6)) * 2.6);
  // The anvil: a sheet of ice blown off its top to the right, lit under its edge.
  float along = (at.x + 0.10) / (at.x > -0.10 ? 0.50 : 0.24), fray = fbm2(vec2(at.x * 11.0, at.y * 70.0)) - 0.45, q = (at.y - 0.507 - 0.012 * along * along) / (0.036 * (1.0 - 0.72 * along * along)) + 0.7 * fray * abs(along);
  float sheet = smoothstep(1.0, 0.80, abs(along) + 0.5 * fray * abs(along)) * smoothstep(1.0, 0.55, abs(q)); c = mix(c, cloudTone(0.42 + 0.34 * q - 0.42 * along + 0.25 * fray), sheet);
  vec4 b = billowed(at, 0.0); c = mix(c, mix(b.rgb, PEACH, 0.45 * smoothstep(0.40, 0.22, at.y)), b.a);
  b = billowed(at, 1.0); c = mix(c, mix(b.rgb, PEACH, 0.35), b.a * 0.95); return grounds(c, at, vec3(0.70, 0.66, 0.84));
}
`,
  [
    [-0.077, 0.463, 0.06, 0.5],
    [-0.1815, 0.467, 0.065, 0.9],
    [-0.001, 0.433, 0.073, 0.32],
    [-0.115, 0.426, 0.086, 0.62],
    [-0.248, 0.422, 0.073, 1],
    [0.056, 0.389, 0.077, 0.25],
    [-0.039, 0.381, 0.095, 0.4],
    [-0.1815, 0.378, 0.099, 0.78],
    [-0.3145, 0.374, 0.073, 1],
    [0.113, 0.341, 0.077, 0.22],
    [-0.02, 0.333, 0.095, 0.3],
    [-0.1625, 0.326, 0.099, 0.55],
    [-0.2955, 0.322, 0.086, 0.86],
    [-0.4095, 0.326, 0.065, 1],
    [-0.495, 0.307, 0.043, 1],
  ],
  3,
);

/** 2, "Sunburst": long banks swept out from behind his crown, the sun through the gap. */
export const SUNBURST = skyWith(
  /* glsl */ `
const vec3 HORIZON = vec3(1.0, 0.80, 0.42), PEACH = vec3(1.0, 0.70, 0.46);
const vec3 CLOUD_LIT = vec3(1.0, 0.90, 0.62), CLOUD_GLOW = vec3(1.0, 0.66, 0.40), CLOUD_SHADE = vec3(0.66, 0.46, 0.56), CLOUD_DEEP = vec3(0.32, 0.34, 0.50);
`,
  /* glsl */ `${GROUND}
/** Which way each bank goes out (radians), its half width, how near the gap it starts, how it bends. */
const vec4 LANES[6] = vec4[6](vec4(0.12, 0.10, 0.22, 0.3), vec4(0.60, 0.19, 0.15, 0.35), vec4(1.22, 0.13, 0.17, 0.3), vec4(1.95, 0.17, 0.15, -0.3), vec4(2.52, 0.17, 0.13, -0.3), vec4(2.95, 0.10, 0.19, -0.2));
vec3 sky(vec3 way) {
  vec2 at = vec2(atan(way.x, way.z), way.y), to = at - vec2(-0.10, 0.36); float r = length(to * vec2(0.85, 1.0)), a = atan(-to.x, to.y) + 1.5708;
  vec3 c = mix(vec3(1.0, 0.90, 0.60), vec3(0.98, 0.76, 0.46), smoothstep(0.0, 0.18, r)); c = mix(c, vec3(0.36, 0.66, 0.66), smoothstep(0.15, 0.36, r)); c = mix(c, vec3(0.04, 0.30, 0.46), smoothstep(0.30, 0.62, r));
  float ray = smoothstep(0.40, 0.72, noise2(vec2(a * 5.0, 2.0)) * 0.7 + noise2(vec2(a * 13.0, 6.0)) * 0.3); c += vec3(1.0, 0.74, 0.34) * ray * 0.34 * exp(-r * 2.4);
  // The banks run out from the gap and widen as they come toward us.
  for (int i = 0; i < 6; i++) {
    vec4 lane = LANES[i]; float t = (a + 0.10 * (fbm2(at * 5.0 + float(i) * 3.0) - 0.5) + lane.w * (r - 0.3) - lane.x) / (lane.y * (0.75 + 0.5 * noise2(vec2(r * 9.0, float(i) * 5.0)))), side = lane.x > 1.5 ? -1.0 : 1.0;
    vec4 b = stroke(t * side, log(r + 0.04) * 2.6 / lane.y * 0.42 + float(i) * 7.0, 1.0 - 0.45 * smoothstep(-0.1, 0.6, at.x)); float start = smoothstep(lane.z, lane.z + 0.10, r + 0.10 * (fbm2(at * 18.0) - 0.5)); c = mix(c, mix(b.rgb, CLOUD_LIT, 0.5 * exp(-(r - lane.z) * 9.0)), b.a * start);
  }
  vec4 b = billowed(at, 0.0); c = mix(c, b.rgb, b.a); return grounds(c, at, vec3(0.92, 0.86, 0.90));
}
`,
  [
    [-0.6, 0.33, 0.06, 0.95],
    [0.56, 0.34, 0.07, 0.8],
    [0.66, 0.37, 0.09, 0.6],
  ],
  5,
);

/** 3, "Dust-storm crown": a rolling front over the wall, its crest curled like his horns. */
export const DUST_FRONT = skyWith(
  /* glsl */ `
const vec3 HORIZON = vec3(1.0, 0.76, 0.42), PEACH = vec3(0.98, 0.62, 0.38);
const vec3 CLOUD_LIT = vec3(1.0, 0.84, 0.54), CLOUD_GLOW = vec3(0.98, 0.58, 0.30), CLOUD_SHADE = vec3(0.60, 0.33, 0.34), CLOUD_DEEP = vec3(0.34, 0.19, 0.32);
`,
  /* glsl */ `${GROUND}
vec3 sky(vec3 way) {
  vec2 at = vec2(atan(way.x, way.z), way.y); vec3 c = mix(HORIZON, vec3(0.56, 0.74, 0.74), smoothstep(0.24, 0.44, at.y)); c = mix(c, vec3(0.08, 0.40, 0.60), smoothstep(0.38, 0.56, at.y));
  c = mix(c, vec3(1.0, 0.88, 0.70), torn(at, normalize(vec2(-1.0, 0.22)), 0.46) * 0.5 * smoothstep(0.34, 0.5, at.y));
  vec4 b = billowed(at, 0.0); c = mix(c, b.rgb, b.a);
  // Its crest hangs over like a breaking wave, dark in its hollow, thin at its tip.
  vec2 to = (at - vec2(0.145, 0.405)) * vec2(0.72, 1.0); float r = length(to), a = atan(to.y, to.x), gone = clamp((2.5 - a) / 3.1, 0.0, 1.0), wide = mix(0.056, 0.014, gone) * (0.82 + 0.5 * noise2(vec2(a * 3.4, 2.0))), arm = mix(0.108, 0.070, gone * gone);
  c = mix(c, cloudTone(0.06 + 0.16 * fbm2(at * 12.0)), smoothstep(0.034, 0.004, r - arm + 0.03 * (fbm2(at * 22.0) - 0.5)) * step(-0.02, at.y - 0.30)); b = stroke((r - arm) / wide, gone * 15.0 + 0.4 * fbm2(at * 9.0), 1.0 - 0.4 * gone); c = mix(c, b.rgb, b.a * step(a, 2.9) * smoothstep(1.0, 0.94, gone));
  b = billowed(at, 1.0); c = mix(c, b.rgb, b.a); return grounds(c, at, vec3(0.74, 0.62, 0.72));
}
`,
  [
    [0.01, 0.472, 0.081, 0.6],
    [-0.13, 0.456, 0.09, 0.95],
    [0.02, 0.394, 0.108, 0.36],
    [-0.27, 0.413, 0.09, 1],
    [-0.11, 0.378, 0.117, 0.6],
    [-0.4, 0.37, 0.081, 1],
    [-0.25, 0.339, 0.108, 0.8],
    [-0.08, 0.323, 0.117, 0.42],
    [-0.53, 0.335, 0.068, 1],
    [-0.41, 0.308, 0.081, 0.9],
    [-0.65, 0.316, 0.054, 1],
    [0.12, 0.29, 0.08, 2.3],
    [0.26, 0.3, 0.072, 2.45],
    [0.4, 0.29, 0.064, 2.5],
    [0.54, 0.285, 0.056, 2.6],
    [0.2, 0.335, 0.055, 2.5],
    [0.11, 0.34, 0.07, 2.7],
    [0.29, 0.325, 0.05, 2.6],
    [0.38, 0.32, 0.045, 2.75],
  ],
  8,
);

const TEST: Swell[] = [
  // The far, tall part.
  [-0.2, 0.42, 0.13, 0.12],
  [-0.06, 0.4, 0.12, 0.09],
  [-0.33, 0.37, 0.1, 0.07],
  // The middle swell before it.
  [-0.36, 0.34, 0.12, 0.085],
  [-0.22, 0.32, 0.1, 0.06],
  [0.1, 0.33, 0.13, 0.06],
  // The near, low one.
  [-0.5, 0.3, 0.12, 0.055],
  [-0.12, 0.3, 0.13, 0.04],
];
/** One plain bank, to try the soft brush on. */
export const SOFT_TEST: Sky = {
  glsl: `
const vec3 HORIZON = vec3(1.0, 0.80, 0.50), PEACH = vec3(1.0, 0.72, 0.52);
const vec3 CLOUD_LIT = vec3(1.0, 0.95, 0.82), CLOUD_GLOW = vec3(1.0, 0.80, 0.64), CLOUD_SHADE = vec3(0.72, 0.62, 0.76), CLOUD_DEEP = vec3(0.50, 0.50, 0.70);
const vec2 CLOUD_SUN = vec2(-0.75, 0.66);
${softCloud(TEST.length)}${FAR}${GROUND}
vec3 sky(vec3 way) {
  vec2 at = vec2(atan(way.x, way.z), way.y); vec3 c = mix(HORIZON, vec3(0.80, 0.80, 0.70), smoothstep(0.18, 0.34, at.y)); c = mix(c, vec3(0.30, 0.62, 0.72), smoothstep(0.28, 0.46, at.y)); c = mix(c, vec3(0.08, 0.36, 0.58), smoothstep(0.40, 0.62, at.y));
  c = mix(c, vec3(1.0, 0.93, 0.82), 0.5 * veil(at, normalize(vec2(1.0, 0.18)), 0.25));
  vec4 b = softly(at, 0, 3, 0.29); c = mix(c, mix(b.rgb, PEACH, 0.12), b.a);
  b = softly(at, 3, 6, 0.275); c = mix(c, b.rgb, b.a); b = softly(at, 6, 8, 0.262); c = mix(c, b.rgb, b.a); return grounds(c, at, vec3(1.0));
}
${SHAFTS}`,
  uniforms: (size) => ({ uSwells: TEST, uAqueduct: aqueductOf(size) }),
};
