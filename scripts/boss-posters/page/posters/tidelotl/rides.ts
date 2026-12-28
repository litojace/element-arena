import { cumulus, type Heap } from "../../glsl/cumulus";
import type { Poster } from "../../poster";
import { spray } from "./spray";
import { COLUMN, MARCH, WATER } from "./water";
import { WAVE } from "./wave";
// Draft B, "Coming through": seen from the foot of the wave, the crab king
// rides its lip down at us, one claw flung out for balance, the castle high
// against a sky full of towering cloud.

const HEAPS: Heap[] = [
  [-0.62, 0.42, 0.17, 1],
  [-0.46, 0.3, 0.13, 1],
  [-0.72, 0.66, 0.15, 1],
  [0.62, 0.36, 0.17, 1],
  [0.78, 0.58, 0.16, 1],
  [0.45, 0.24, 0.12, 1],
  [0.3, 0.2, 0.1, 1],
];
const SCENE = /* glsl */ `
const vec3 SUN = normalize(vec3(-0.55, 0.62, -0.30));
${WATER}${MARCH}${COLUMN}
const float CLOUD_SHRINK = -0.7, CLOUD_HALO = 0.40; const bool CLOUD_FILL = true; const mat3 CLOUD_TURN = mat3(0.36, 0.48, -0.80, -0.80, 0.60, 0.0, 0.48, 0.64, 0.60);
const vec3 CLOUD_SUN = vec3(-0.6, 0.6, -0.45), CLOUD_LIT = vec3(1.0, 0.98, 0.92), CLOUD_ROSE = vec3(1.0, 0.86, 0.80), CLOUD_SHADE = vec3(0.62, 0.74, 0.96), CLOUD_DEEP = vec3(0.44, 0.60, 0.90);
${cumulus(HEAPS.length)}
${WAVE}
uniform vec3 uColumns[2];
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05); vec3 c = mix(vec3(0.80, 0.95, 0.92), vec3(0.16, 0.62, 0.92), smoothstep(0.0, 0.6, at.y)); c = mix(c, vec3(0.04, 0.34, 0.74), smoothstep(0.5, 1.2, at.y));
  vec4 b = cumulus(at, 1.0); return mix(c, b.rgb, b.a);
}
vec2 near_(vec3 p) { vec2 d = wave(p); for (int i = 0; i < 2; i++) d = nearer(d, column(p - vec3(uColumns[i].x, 0.0, uColumns[i].y), uColumns[i].z)); return d; }
vec3 hazed(vec3 c, float far) { return mix(c, vec3(0.70, 0.90, 0.96), 0.6 * (1.0 - exp(-max(far - 20.0, 0.0) * 0.03))); }
Seen scene(vec3 from, vec3 way) {
  vec2 m = met(from, way, 260, 70.0); float floor_ = way.y < 0.0 ? -from.y / way.y : 1e4;
  if (floor_ < m.x) {
    vec3 p = from + way * floor_, n = normalize(vec3((noise2(p.xz * vec2(0.8, 1.8)) - 0.5) * 0.4, 1.0, (noise2(p.xz * vec2(0.8, 1.8) + 5.0) - 0.5) * 0.4)); float net = lace(p.xz * 0.6, 0.42);
    vec3 c = mix(waterLit(n, way, 0.42 + 0.3 * fbm2(p.xz * 0.6), fbm2(p.xz * vec2(0.6, 1.6))), FOAM, net * 0.85); c = mix(c, FOAM, smoothstep(0.7, 0.2, near_(p).x)); return Seen(hazed(c, floor_), 0.0, vec3(0, 1, 0), floor_, 20.0);
  }
  if (m.y < 0.0) return Seen(beyond(way), 0.0, vec3(0.0), 90.0, -1.0);
  vec3 p = from + way * m.x, n = nearFacing(p, 0.02 + 0.001 * m.x), c; float open_ = tucked(p, n), shade = bossShade(p);
  if (m.y > 10.0) c = foamLit(n) * (0.72 + 0.28 * open_); else if (m.y == 4.0) c = waveColor(p, n, way);
  else c = (m.y == 2.0 ? vec3(1.0, 0.70, 0.22) : stoneColor(p)) * (vec3(0.42, 0.62, 0.72) * open_ + vec3(1.0, 0.88, 0.66) * stepped(max(dot(n, SUN), 0.0), 4.0));
  return Seen(hazed(c * (1.0 - 0.35 * shade), m.x), 0.0, facingEye(n), m.x, m.y);
}
`;
/** High sun on its right, sea light from the wave under it. */
const LIT = /* glsl */ `
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float key = stepped(dot(n, normalize(vec3(-0.50, 0.62, 0.55))) * 0.5 + 0.54, 6.0), rim = pow(1.0 - n.z, 1.5);
  vec3 c = own * mix(vec3(0.64, 0.80, 0.98), vec3(1.18, 1.11, 0.98), key);
  c += vec3(1.0, 0.94, 0.74) * rim * clamp(-n.x * 0.6 + n.y * 0.6, 0.0, 1.0) * 0.55; c += vec3(0.16, 0.84, 0.82) * rim * clamp(-n.y * 0.9 + 0.1, 0.0, 1.0) * 0.60;
  return mix(c, own * 1.14, shines);
}
`;
export const RIDES: Poster = {
  boss: "tidewyrm-b",
  scene: SCENE,
  bossLight: LIT,
  uniforms: () => ({
    uAir: 60,
    uHeaps: HEAPS,
    // It falls toward us, and a little to the left.
    uWave: [0.5, 3.4, 1.35, 6.2],
    uCrest: [0, 9],
    uColumns: [
      [-12, 13, 8],
      [13, 17, 10],
    ],
  }),
  pictures: {
    hero: {
      size: [1536, 1024],
      eye: { from: [0, 2.2, -14.5], to: [0, 7.4, 0], tall: 52, roll: 7 },
      bosses: [
        { pose: "tidelotl-rides", at: [0.5, 9.9, 0.4], tall: 11.4, tilt: -10 },
      ],
      places: { lip: [-2, 6, -2.5] },
    },
  },
  over: (c, { places }, see) => spray(c, see, places.lip, 5, 90),
};
