import { softCloud, type Swell } from "../../glsl/soft-cloud";
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { spray } from "./spray";
import { BEHIND } from "../../glsl/behind";
import { MARCH, WATER } from "./water";
import { type Foam, FROTH } from "./foam";
import { WAVE } from "./wave";
// "The tide takes orders": the crab king in its sandcastle kingdom, both claws
// up, conducting. The wave it has called stands over the castle's wall from
// the left, the sun shining through, and curls right over its flag.
// Far to near: sky, clouds, the wave, the castle's wall, the crab, spray.

/** Clouds far over the sea, all on the sun's side: back to front, for the wide shapes. */
const WIDE: Swell[] = [
  [0.43, 0.15, 0.08, 0.09],
  [0.56, 0.12, 0.1, 0.06],
  [0.36, 0.07, 0.07, 0.05],
  [0.5, 0.08, 0.075, 0.065],
  [0.66, 0.11, 0.08, 0.075],
];
/** The same for the tall one, which sees less of the sea across. */
const TALL: Swell[] = [
  [0.27, 0.17, 0.09, 0.08],
  [0.38, 0.22, 0.1, 0.09],
  [0.2, 0.07, 0.07, 0.05],
  [0.3, 0.09, 0.08, 0.06],
  [0.4, 0.12, 0.09, 0.08],
];
if (TALL.length !== WIDE.length)
  throw new Error("Tidelotl: the scene reads as many swells for each shape");
const SCENE = /* glsl */ `
const vec3 SUN = normalize(vec3(0.52, 0.60, 0.50));
${WATER}${MARCH}
const vec3 CLOUD_LIT = vec3(1.0, 0.98, 0.90), CLOUD_GLOW = vec3(1.0, 0.86, 0.74), CLOUD_SHADE = vec3(0.60, 0.74, 0.94), CLOUD_DEEP = vec3(0.38, 0.60, 0.88), CLOUD_BOUNCE = vec3(0.04, 0.10, 0.10);
${softCloud(WIDE.length)}
${WAVE}${FROTH}
vec3 far_(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05); vec3 c = mix(vec3(0.98, 0.95, 0.84), vec3(0.34, 0.76, 0.92), smoothstep(0.0, 0.50, at.y)); c = mix(c, vec3(0.10, 0.44, 0.80), smoothstep(0.45, 1.1, at.y));
  float sun = max(dot(way, SUN), 0.0); c += vec3(1.0, 0.82, 0.48) * (0.55 * pow(sun, 24.0) + 0.25 * pow(sun, 5.0)); vec4 b = softly(at, 0, 2, -0.04, normalize(vec2(-0.75, 0.66)), 0.0); c = mix(c, mix(b.rgb, vec3(0.80, 0.92, 0.98), 0.15), b.a * 0.95);
  b = softly(at, 2, ${WIDE.length}, -0.06, normalize(vec2(-0.75, 0.66)), 0.0); return mix(c, mix(b.rgb, vec3(0.92, 0.94, 0.94), 0.10), b.a);
}
vec2 near_(vec3 p) { return wave(p); }
vec3 hazed(vec3 c, float far) { return mix(c, vec3(0.80, 0.93, 0.92), 0.70 * (1.0 - exp(-max(far - 18.0, 0.0) * 0.035))); }
/** What stands over the castle's wall: the wave, its white water, and the sky. It is painted on its own, so its places are not the castle's. */
vec3 beyond(vec3 way) {
  vec2 m = met(uEye, way, 240, 60.0); vec3 c = far_(way);
  if (m.y != -1.0) { vec3 p = uEye + way * m.x; c = hazed(waveColor(p, nearFacing(p, 0.02 + 0.001 * m.x), way), m.x); }
  vec4 f = frothOn(uEye, way, m.x, 0.6 * hash2(gl_FragCoord.xy)); return c * (1.0 - f.a) + f.rgb;
}
/** Where its feet touch, across and up its cutout: each presses a dark touch into the sand. */
const int FEET_ = 4; const vec2 FEET[FEET_] = vec2[FEET_](vec2(0.095, 0.268), vec2(0.327, 0.262), vec2(0.703, 0.304), vec2(0.896, 0.293));
vec3 onArena(vec3 c, vec3 p, vec3 way) {
  float touch = 0.0;
  for (int i = 0; i < FEET_; i++) {
    vec3 on = uBossAt[0] + uBossRight[0] * (2.0 * FEET[i].x - 1.0) + uBossUp[0] * (2.0 * FEET[i].y - 1.0), off = p - on;
    touch = max(touch, smoothstep(0.95, 0.10, length(off.xz * vec2(1.0, 0.75) / 1.5)));
  }
  float low = smoothstep(0.5, 0.1, p.y);
  return c * mix(vec3(1.0), vec3(0.50, 0.50, 0.62), 0.85 * bossShade(p)) * (1.0 - 0.45 * touch * low);
}
${BEHIND}
Seen scene(vec3 from, vec3 way) { return arena(from, way); }
`;
/** The sun behind it on its left, sea light from under. */
export const LIT = /* glsl */ `
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float key = stepped(dot(n, normalize(vec3(0.60, 0.66, 0.45))) * 0.5 + 0.52, 6.0), rim = pow(1.0 - n.z, 1.5);
  vec3 c = own * mix(vec3(0.66, 0.78, 0.92), vec3(1.20, 1.12, 0.98), key);
  c += vec3(1.0, 0.82, 0.48) * rim * clamp(n.x * 0.7 + n.y * 0.6, 0.0, 1.0) * 0.75; c += vec3(0.16, 0.80, 0.78) * rim * clamp(-n.x * 0.7 - n.y * 0.4, 0.0, 1.0) * 0.55;
  return mix(c, own * mix(vec3(0.80, 0.84, 0.96), vec3(1.0), key), shines);
}
`;
/** The eye's height and how far before the middle of the scene it is, in every picture. */
const EYE: Vec = [0, 1.5, -13];
/**
 * The king, `x` across and `tall` as if it stood in the scene's middle, and
 * `back` times as far off and as large: the same on the picture, but there the
 * tips of its feet touch the sand.
 */
const king = (x: number, tall: number, back: number): Stood => ({
  pose: "tidelotl",
  at: [x * back, 0, EYE[2] * (1 - back)],
  tall: tall * back,
  tilt: 3,
  stands: {
    floor: EYE[1] - (EYE[1] + 0.4) * back,
    foot: { down: 0.792, deep: 1.2 * back },
  },
});
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: EYE, to: [0, 4.7, 0], tall: 47.5, roll: -4 },
  bosses: [king(1, 12.78, 1.47)],
  places: {
    wave: [-10.2, 12.7, 6.6],
    crest: [-9.5, 10.9, 3],
    lip: [-3.2, 9.6, 1],
  },
};
/** Its crest: a thick roll of foam along the whole lip, the owner's choice. */
const foam: Foam = { roll: 1.0, falls: 0.4, torn: 0.35, churn: 1.8 };
export const TIDELOTL: Poster = {
  boss: "tidewyrm",
  scene: SCENE,
  bossLight: LIT,
  backdrop: { sky: false },
  uniforms: ({ size: [across, down], places: { wave } }) => ({
    uAir: 60,
    uFoam: [foam.roll, foam.falls, foam.torn, foam.churn],
    uSwells: across > down ? WIDE : TALL,
    // A place is across, tall and deep; the scene takes the foot, then how tall.
    uWave: [wave[0], wave[2], 0.62, wave[1]],
    uCrest: [3, 13],
  }),
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 5.15, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: EYE, to: [0, 4.0, 0], tall: 58, roll: -4 },
      bosses: [king(0.1, 10.88, 1.3)],
      places: {
        wave: [-8.6, 16.5, 7.4],
        crest: [-6, 13.9, 3],
        lip: [-0.6, 11.7, 1],
      },
    },
    thumb: {
      ...HERO,
      size: [320, 213],
      eye: { ...HERO.eye, to: [0.3, 4.8, 0], tall: 44.5 },
      pen: 0.45,
    },
  },
  over: (c, { places }, see) =>
    spray(c, see, {
      crest: [places.crest, places.lip],
      wind: [2.6, 0.5, 0],
      mist: 90,
      drops: 110 + Math.round(120 * foam.torn),
    }),
};
