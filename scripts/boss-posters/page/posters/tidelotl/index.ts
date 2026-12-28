import { softCloud, type Swell } from "../../glsl/soft-cloud";
import type { Picture, Poster, Stood } from "../../poster";
import { spray } from "./spray";
import { COLUMN, MARCH, WATER } from "./water";
import { type Foam, FROTH } from "./foam";
import { WAVE } from "./wave";
// "The tide takes orders": the crab king on its drowned terrace, both
// claws up, conducting. The wave it has called stands over it from the left,
// the sun shining through, and curls right over its flag.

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
${WATER}${MARCH}${COLUMN}
const vec3 CLOUD_LIT = vec3(1.0, 0.98, 0.90), CLOUD_GLOW = vec3(1.0, 0.86, 0.74), CLOUD_SHADE = vec3(0.60, 0.74, 0.94), CLOUD_DEEP = vec3(0.38, 0.60, 0.88), CLOUD_BOUNCE = vec3(0.04, 0.10, 0.10);
${softCloud(WIDE.length)}
${WAVE}${FROTH}
/** Where its feet touch, across and up its cutout: their rings lie on the water. */
const int FEET_ = 4; const vec2 FEET[FEET_] = vec2[FEET_](vec2(0.156, 0.150), vec2(0.355, 0.143), vec2(0.678, 0.191), vec2(0.843, 0.179));
uniform vec3 uColumns[3];
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05); vec3 c = mix(vec3(0.98, 0.95, 0.84), vec3(0.34, 0.76, 0.92), smoothstep(0.0, 0.50, at.y)); c = mix(c, vec3(0.10, 0.44, 0.80), smoothstep(0.45, 1.1, at.y));
  float sun = max(dot(way, SUN), 0.0); c += vec3(1.0, 0.82, 0.48) * (0.55 * pow(sun, 24.0) + 0.25 * pow(sun, 5.0)); vec4 b = softly(at, 0, 2, -0.04, normalize(vec2(-0.75, 0.66)), 0.0); c = mix(c, mix(b.rgb, vec3(0.80, 0.92, 0.98), 0.15), b.a * 0.95);
  b = softly(at, 2, ${WIDE.length}, -0.06, normalize(vec2(-0.75, 0.66)), 0.0); return mix(c, mix(b.rgb, vec3(0.92, 0.94, 0.94), 0.10), b.a);
}
vec2 near_(vec3 p) { vec2 d = wave(p); for (int i = 0; i < 3; i++) d = nearer(d, column(p - vec3(uColumns[i].x, 0.0, uColumns[i].y), uColumns[i].z)); return d; }
vec3 hazed(vec3 c, float far) { return mix(c, vec3(0.80, 0.93, 0.92), 0.70 * (1.0 - exp(-max(far - 18.0, 0.0) * 0.035))); }
Seen looked(vec3 from, vec3 way, int steps) {
  vec2 m = met(from, way, steps, 60.0); if (m.y == -1.0) return Seen(beyond(way), 0.0, vec3(0.0), 90.0, -1.0);
  vec3 p = from + way * m.x, n = nearFacing(p, 0.02 + 0.001 * m.x), c; float open_ = tucked(p, n);
  if (m.y == -4.0) {
    c = waveColor(p, n, way);
  } else { vec3 light = vec3(0.42, 0.62, 0.72) * open_ + vec3(1.0, 0.84, 0.58) * stepped(max(dot(n, SUN), 0.0), 4.0) * 1.1; c = (m.y == 2.0 ? vec3(1.0, 0.70, 0.22) : stoneColor(p)) * light; }
  return Seen(hazed(c, m.x), 0.0, facingEye(n), m.x, m.y);
}
/** The boss in the water before it: folded where its feet stand, so each foot meets its own mirror. */
vec4 mirrored(vec3 way, vec2 ripple) {
  vec2 on = meetPlane(0, uEye, way).xy + ripple; float t = on.x, fold = FEET[0].y; for (int i = 1; i < FEET_; i++) fold = mix(fold, FEET[i].y, clamp((t - FEET[i - 1].x) / (FEET[i].x - FEET[i - 1].x), 0.0, 1.0));
  on.y = 2.0 * fold - on.y; return on.y < fold || on.y > 1.0 || t < 0.0 || t > 1.0 ? vec4(0.0) : bossPixel(0, on) * smoothstep(0.42, 0.10, on.y - fold);
}
/** The terrace under a hand of water: slabs, the net of light on them, foam where things stand. */
vec3 shallows(vec3 p, vec3 way, float far) {
  vec2 rippled = p.xz + 0.22 * (vec2(noise2(p.xz * 1.6), noise2(p.xz * 1.6 + 7.0)) - 0.5); vec2 at = rippled / 2.4, f = abs(fract(at) - 0.5);
  float seam = smoothstep(0.455, 0.49, max(f.x, f.y)), clear_ = smoothstep(30.0, 12.0, far), lights = lace(p.xz * 0.75, 0.22) * clear_;
  vec3 c = mix(vec3(0.24, 0.72, 0.70), vec3(0.10, 0.52, 0.62), fbm2(p.xz * 0.5)) * (0.86 + 0.22 * hash2(floor(at))); c *= 1.0 - 0.45 * seam * clear_; c += vec3(0.42, 0.40, 0.22) * lights;
  float shade = bossShade(p); c *= 1.0 - 0.58 * shade;
  vec3 n = normalize(vec3((noise2(p.xz * vec2(1.4, 3.2)) - 0.5) * 0.10, 1.0, (noise2(p.xz * vec2(1.4, 3.2) + 5.0) - 0.5) * 0.10)); vec3 back = reflect(way, n); Seen m = looked(p + vec3(0, 0.03, 0), back, 60);
  vec4 b = mirrored(way, n.xz * vec2(0.5, 0.3)); vec3 held = m.color * (1.0 - b.a) + b.rgb * 0.85;
  c = mix(c, held, 0.10 + 0.55 * pow(1.0 - clamp(-way.y, 0.0, 1.0), 2.5));
  // A ring of foam and a dark touch where each foot stands in the water.
  float wash = lace(p.xz * 1.1 + 3.0, 0.20) * 0.55 * clear_ * smoothstep(9.0, 2.0, abs(length(p.xz - uBossAt[0].xz) - 6.5) * 2.2), touch = 0.0;
  for (int i = 0; i < FEET_; i++) {
    vec3 on = uBossAt[0] + uBossRight[0] * (2.0 * FEET[i].x - 1.0) + uBossUp[0] * (2.0 * FEET[i].y - 1.0), to = on - uEye; vec2 off = p.xz - (uEye - to * uEye.y / min(to.y, -0.05)).xz; float r = length(off) / max(1.0, length(off - p.xz + uEye.xz) / 11.0), wob = 0.16 * (noise2(off * 2.6 + float(i) * 9.0) - 0.5);
    wash = max(wash, 0.95 * smoothstep(0.17, 0.05, abs(r + wob - 0.72)) + 0.45 * smoothstep(0.12, 0.03, abs(r + wob * 1.6 - 1.30))); touch = max(touch, smoothstep(0.75, 0.15, r));
  }
  c *= 1.0 - 0.55 * touch;
  float close = near_(p).x; wash = max(wash, smoothstep(0.55, 0.15, close + 0.35 * (noise2(p.xz * 2.5) - 0.5))); return mix(c, FOAM * (1.0 - 0.35 * shade), wash);
}
Seen scene(vec3 from, vec3 way) {
  Seen s = looked(from, way, 240); float floor_ = way.y < 0.0 ? -from.y / way.y : 1e4;
  if (floor_ < s.far && floor_ < 80.0) { vec3 p = from + way * floor_; s = Seen(hazed(shallows(p, way, floor_), floor_), 0.0, vec3(0, 1, 0), floor_, -20.0); }
  // Foam hides the pen of what it lies over.
  vec4 f = frothOn(from, way, s.far, 0.6 * hash2(gl_FragCoord.xy)); s.color = s.color * (1.0 - f.a) + f.rgb; s.glow = -f.a; return s;
}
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
const king: Stood = {
  pose: "tidelotl",
  at: [1.0, 0, 0],
  tall: 11.4,
  tilt: 3,
  stands: { floor: -0.4, foot: { down: 0.9, deep: 1.2 } },
};
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 1.5, -13], to: [0, 4.7, 0], tall: 47.5, roll: -4 },
  bosses: [king],
  places: {
    wave: [-10.2, 12.7, 6.6],
    crest: [-9.5, 10.9, 3],
    lip: [-3.2, 9.6, 1],
    column0: [13.4, 7.0, 11],
    column1: [19.5, 9.5, 18],
    column2: [-9.0, 3.4, 1.6],
  },
};
/** The two ways its crest can break. The owner is choosing (28 Dec 2026). */
const CRESTS = {
  /** A: a thick roll of foam along the whole lip. */
  full: { roll: 1.0, falls: 0.4, torn: 0.35, churn: 1.8 },
  /** B: torn curtains, thrown far. */
  wild: { roll: 0.75, falls: 0.74, torn: 0.85, churn: 2.6 },
} satisfies Record<string, Foam>;
const foam: Foam = CRESTS.full;
export const TIDELOTL: Poster = {
  boss: "tidewyrm",
  scene: SCENE,
  bossLight: LIT,
  uniforms: ({ size: [across, down], places: { wave, ...rest } }) => ({
    uAir: 60,
    uFoam: [foam.roll, foam.falls, foam.torn, foam.churn],
    uSwells: across > down ? WIDE : TALL,
    // A place is across, tall and deep; the scene takes the foot, then how tall.
    uWave: [wave[0], wave[2], 0.62, wave[1]],
    uCrest: [3, 13],
    uColumns: [rest.column0, rest.column1, rest.column2].map(([x, tall, z]) => [
      x,
      z,
      tall,
    ]),
  }),
  pictures: {
    hero: HERO,
    lower: { ...HERO, eye: { ...HERO.eye, to: [0, 5.15, 0] } },
    portrait: {
      size: [600, 900],
      eye: { from: [0, 1.5, -13], to: [0, 4.0, 0], tall: 58, roll: -4 },
      bosses: [{ ...king, at: [0.1, 0, 0], tall: 9.7 }],
      places: {
        wave: [-8.6, 16.5, 7.4],
        crest: [-6, 13.9, 3],
        lip: [-0.6, 11.7, 1],
        column0: [8.6, 6.4, 13],
        column1: [12.4, 8.6, 19],
        column2: [-5.6, 2.6, 2.4],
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
