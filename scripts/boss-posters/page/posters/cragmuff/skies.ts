import { softCloud, type Swell } from "../../glsl/soft-cloud";
import type { Vec } from "../../poster";
import { FAR, SHAFTS, aqueductOf } from "./far";
// Three skies for Cragmuff (GLSL), each one large shape: the thunderhead, the
// sunburst and the dust wave. The sun is the scene's own, low on the left; the
// cloud right behind his crown always lies in shade, so its points stand out.

export interface Sky {
  glsl: string;
  /** Where its birds fly: clear of the clouds' edges. */
  birds: Vec;
  uniforms(size: [number, number]): Record<string, readonly number[] | Swell[]>;
}
/** Clouds from back to front, each a few swells. */
function skyWith(
  colors: string,
  paint: string,
  clouds: Swell[][],
  birds: Vec,
): Sky {
  const swells = clouds.flat();
  return {
    glsl: `${colors}${softCloud(swells.length)}${FAR}${GROUND}${paint}${SHAFTS}`,
    birds,
    uniforms: (size) => ({ uSwells: swells, uAqueduct: aqueductOf(size) }),
  };
}
const GROUND = /* glsl */ `
const vec2 SUNWARD = vec2(-0.75, 0.66);
vec2 onSky(vec3 way) { return vec2(atan(way.x, way.z), way.y); }
/** The mesas and the aqueduct, the same under each sky but for the cloud's shadow on them. */
vec3 grounds(vec3 c, vec2 at, vec3 shadow) {
  vec3 bare = c; c = mesas(c, at, 2.0, 0.13, 0.12, vec3(0.98, 0.70, 0.52), vec3(0.74, 0.56, 0.62), 0.55);
  c = mesas(c, at + vec2(0.31, 0.0), 8.0, 0.11, 0.11, vec3(0.95, 0.62, 0.40), vec3(0.64, 0.44, 0.48), 0.8); c = aqueduct(c, at);
  float own = step(0.004, length(c - bare)); return c * mix(vec3(1.0), shadow, own * smoothstep(0.10, 0.36, at.x + 0.05 * noise2(at * 30.0)));
}
/** The shade behind his crown and horns, and on the side away from the sun. */
float dusked(vec2 at) {
  vec2 to = (at - vec2(-0.03, 0.42)) / vec2(0.20, 0.17); return clamp(0.95 * smoothstep(1.15, 0.45, length(to + 0.12 * flow(at * 9.0))) + 0.38 * smoothstep(0.02, 0.22, at.x), 0.0, 1.0);
}
`;

/** 1, "Thunderhead": one tower at his back, its anvil drawn out by the flag's wind. */
export const THUNDERHEAD = skyWith(
  /* glsl */ `
const vec3 HORIZON = vec3(1.0, 0.80, 0.50), PEACH = vec3(1.0, 0.70, 0.50);
const vec3 CLOUD_LIT = vec3(1.0, 0.94, 0.80), CLOUD_GLOW = vec3(1.0, 0.76, 0.60), CLOUD_SHADE = vec3(0.62, 0.52, 0.72), CLOUD_DEEP = vec3(0.38, 0.38, 0.62);
`,
  /* glsl */ `
vec3 sky(vec3 way) {
  vec2 at = onSky(way); vec3 c = mix(HORIZON, vec3(0.88, 0.78, 0.66), smoothstep(0.18, 0.34, at.y)); c = mix(c, vec3(0.32, 0.54, 0.68), smoothstep(0.28, 0.45, at.y)); c = mix(c, vec3(0.09, 0.26, 0.46), smoothstep(0.40, 0.60, at.y));
  // The anvil: its top flat, its lower edge sagging, frayed along the wind.
  float along = (at.x + 0.30) / 0.95, sway = 0.012 * flow(at * vec2(5.0, 9.0)), wide = 0.062 * smoothstep(0.0, 0.22, along) * (1.0 - 0.72 * smoothstep(0.3, 1.0, along)), up = (at.y - 0.530 + 0.050 * along + sway) / max(wide, 0.002);
  float fray = flow(at * vec2(5.0, 42.0)) * 0.6 + 0.4 * flow(at * vec2(11.0, 95.0)), sheet = smoothstep(1.05, 0.25, abs(up) + fray * (0.08 + 1.1 * along)) * smoothstep(1.0, 0.72, along) * smoothstep(0.04, 0.30, along);
  c = mix(c, softTone(0.50 + 0.34 * up - 0.50 * smoothstep(0.1, 0.8, along) + 0.12 * fray), sheet * 0.95);
  float dusk = dusked(at);
  vec4 b = softly(at, 0, 4, 0.29, SUNWARD, dusk); c = mix(c, b.rgb, b.a); b = softly(at, 4, 7, 0.275, SUNWARD, dusk); c = mix(c, b.rgb, b.a);
  b = softly(at, 7, 9, 0.262, SUNWARD, dusk); c = mix(c, mix(b.rgb, PEACH, 0.15), b.a); return grounds(c, at, vec3(0.74, 0.70, 0.86));
}
`,
  [
    [
      [-0.17, 0.46, 0.11, 0.08],
      [-0.08, 0.42, 0.14, 0.085],
      [-0.28, 0.4, 0.09, 0.06],
      [0.09, 0.39, 0.11, 0.07],
    ],
    [
      [-0.38, 0.345, 0.12, 0.075],
      [-0.22, 0.335, 0.12, 0.055],
      [0.17, 0.335, 0.11, 0.05],
    ],
    [
      [-0.54, 0.3, 0.11, 0.045],
      [-0.12, 0.3, 0.15, 0.035],
    ],
  ],
  [6, 18.6, 20],
);

/** 2, "Sunburst": the sun breaks through on his left, and the clouds it lights frame him. */
export const SUNBURST = skyWith(
  /* glsl */ `
const vec3 HORIZON = vec3(1.0, 0.82, 0.50), PEACH = vec3(1.0, 0.72, 0.50);
const vec3 CLOUD_LIT = vec3(1.0, 0.94, 0.74), CLOUD_GLOW = vec3(1.0, 0.76, 0.52), CLOUD_SHADE = vec3(0.62, 0.52, 0.68), CLOUD_DEEP = vec3(0.32, 0.42, 0.62);
const vec2 GAP = vec2(-0.29, 0.40);
`,
  /* glsl */ `
vec3 sky(vec3 way) {
  vec2 at = onSky(way), to = at - GAP, sun = normalize(GAP - at + vec2(-0.001, 0.001)); float r = length(to), a = atan(-to.x, to.y);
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
`,
  [
    [
      [0.03, 0.42, 0.12, 0.1],
      [0.14, 0.45, 0.1, 0.075],
      [0.26, 0.4, 0.1, 0.065],
    ],
    [
      [0.1, 0.34, 0.12, 0.06],
      [0.36, 0.345, 0.11, 0.06],
      [0.52, 0.38, 0.15, 0.1],
    ],
    [
      [-0.62, 0.43, 0.09, 0.085],
      [-0.49, 0.385, 0.075, 0.07],
      [-0.38, 0.32, 0.1, 0.045],
    ],
  ],
  [8.6, 20.2, 20],
);

/** 3, "Dust wave": one long wave of dust leans over the wall, its crest curling forward. */
export const DUST_WAVE = skyWith(
  /* glsl */ `
const vec3 HORIZON = vec3(1.0, 0.80, 0.48), PEACH = vec3(1.0, 0.68, 0.42);
const vec3 CLOUD_LIT = vec3(1.0, 0.88, 0.64), CLOUD_GLOW = vec3(0.98, 0.66, 0.40), CLOUD_SHADE = vec3(0.66, 0.40, 0.42), CLOUD_DEEP = vec3(0.42, 0.27, 0.42);
`,
  /* glsl */ `
vec3 sky(vec3 way) {
  vec2 at = onSky(way); vec3 c = mix(HORIZON, vec3(0.66, 0.80, 0.76), smoothstep(0.22, 0.40, at.y)); c = mix(c, vec3(0.10, 0.44, 0.64), smoothstep(0.36, 0.58, at.y));
  c = mix(c, vec3(1.0, 0.92, 0.78), 0.45 * veil(at, normalize(vec2(1.0, 0.18)), 0.2));
  // Under the crest the wave's face falls back into shade, and thins to the open sky.
  float hollow = 0.29 + 0.12 * smoothstep(0.08, 0.20, at.x) - 0.11 * smoothstep(0.23, 0.29, at.x), dusk = dusked(at) * smoothstep(0.50, 0.44, at.y);
  vec4 b = softly(at, 0, 3, 0.27, SUNWARD, 1.0); c = mix(c, mix(b.rgb, PEACH, 0.18), b.a);
  b = softly(at, 3, 10, hollow, SUNWARD, dusk * 0.85); c = mix(c, b.rgb, b.a); b = softly(at, 10, 13, 0.265, SUNWARD, 0.5 * dusk); c = mix(c, b.rgb, b.a); return grounds(c, at, vec3(0.80, 0.68, 0.76));
}
`,
  [
    [
      [0.04, 0.37, 0.15, 0.1],
      [0.12, 0.33, 0.1, 0.07],
      [0.2, 0.3, 0.12, 0.035],
    ],
    [
      [-0.4, 0.33, 0.13, 0.07],
      [-0.26, 0.38, 0.12, 0.08],
      [-0.1, 0.425, 0.13, 0.085],
      [0.06, 0.455, 0.13, 0.07],
      [0.19, 0.455, 0.1, 0.06],
      [0.285, 0.425, 0.065, 0.06],
      [0.315, 0.375, 0.035, 0.045],
    ],
    [
      [-0.54, 0.3, 0.13, 0.055],
      [-0.3, 0.3, 0.14, 0.04],
      [-0.1, 0.3, 0.14, 0.035],
    ],
  ],
  [-13, 21, 20],
);
