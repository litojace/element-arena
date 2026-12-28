import { cumulus, type Heap } from "../../glsl/cumulus";
import type { Poster, Stood } from "../../poster";
import { spray } from "./spray";
import { COLUMN, MARCH, WATER } from "./water";
import { WAVE } from "./wave";
// Draft A, "The tide takes orders": the crab king on its drowned terrace, both
// claws up, conducting. The wave it has called stands over it from the left,
// the sun shining through, and curls right over its flag.

const HEAPS: Heap[] = [
  [0.34, 0.1, 0.09, 1],
  [0.46, 0.16, 0.12, 1],
  [0.6, 0.12, 0.13, 1],
  [0.22, 0.05, 0.07, 1],
  [0.8, 0.16, 0.14, 1],
];
const SCENE = /* glsl */ `
const vec3 SUN = normalize(vec3(0.52, 0.60, 0.50));
${WATER}${MARCH}${COLUMN}
const float CLOUD_SHRINK = -0.7, CLOUD_HALO = 0.40; const bool CLOUD_FILL = true; const mat3 CLOUD_TURN = mat3(0.36, 0.48, -0.80, -0.80, 0.60, 0.0, 0.48, 0.64, 0.60);
const vec3 CLOUD_SUN = vec3(0.6, 0.7, -0.25), CLOUD_LIT = vec3(1.0, 0.97, 0.88), CLOUD_ROSE = vec3(1.0, 0.80, 0.70), CLOUD_SHADE = vec3(0.60, 0.72, 0.92), CLOUD_DEEP = vec3(0.44, 0.60, 0.86);
${cumulus(HEAPS.length)}
${WAVE}
uniform vec3 uColumns[3];
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05); vec3 c = mix(vec3(1.0, 0.90, 0.68), vec3(0.34, 0.76, 0.92), smoothstep(0.0, 0.55, at.y)); c = mix(c, vec3(0.10, 0.44, 0.80), smoothstep(0.45, 1.1, at.y));
  float sun = max(dot(way, SUN), 0.0); c += vec3(1.0, 0.82, 0.48) * (0.55 * pow(sun, 24.0) + 0.25 * pow(sun, 5.0)); vec4 b = cumulus(at, 1.0); return mix(c, b.rgb, b.a);
}
vec2 near_(vec3 p) { vec2 d = wave(p); for (int i = 0; i < 3; i++) d = nearer(d, column(p - vec3(uColumns[i].x, 0.0, uColumns[i].y), uColumns[i].z)); return d; }
vec3 hazed(vec3 c, float far) { return mix(c, vec3(0.80, 0.93, 0.92), 0.70 * (1.0 - exp(-max(far - 18.0, 0.0) * 0.035))); }
Seen looked(vec3 from, vec3 way, int steps) {
  vec2 m = met(from, way, steps, 60.0); if (m.y < 0.0) return Seen(beyond(way), 0.0, vec3(0.0), 90.0, -1.0);
  vec3 p = from + way * m.x, n = nearFacing(p, 0.02 + 0.001 * m.x), c; float open_ = tucked(p, n);
  if (m.y > 10.0) c = foamLit(n) * (0.72 + 0.28 * open_);
  else if (m.y == 4.0) {
    c = waveColor(p, n, way);
  } else { vec3 light = vec3(0.42, 0.62, 0.72) * open_ + vec3(1.0, 0.84, 0.58) * stepped(max(dot(n, SUN), 0.0), 4.0) * 1.1; c = (m.y == 2.0 ? vec3(1.0, 0.70, 0.22) : stoneColor(p)) * light; }
  return Seen(hazed(c, m.x), 0.0, facingEye(n), m.x, m.y);
}
/** The terrace under a hand of water: slabs, the net of light on them, foam where things stand. */
vec3 shallows(vec3 p, vec3 way, float far) {
  vec2 rippled = p.xz + 0.22 * (vec2(noise2(p.xz * 1.6), noise2(p.xz * 1.6 + 7.0)) - 0.5); vec2 at = rippled / 2.4, f = abs(fract(at) - 0.5);
  float seam = smoothstep(0.455, 0.49, max(f.x, f.y)), lights = lace(p.xz * 0.75, 0.22);
  vec3 c = mix(vec3(0.24, 0.72, 0.70), vec3(0.10, 0.52, 0.62), fbm2(p.xz * 0.5)) * (0.86 + 0.22 * hash2(floor(at))); c *= 1.0 - 0.45 * seam; c += vec3(0.42, 0.40, 0.22) * lights;
  float shade = bossShade(p); c *= 1.0 - 0.58 * shade;
  vec3 n = normalize(vec3((noise2(p.xz * vec2(1.4, 3.2)) - 0.5) * 0.10, 1.0, (noise2(p.xz * vec2(1.4, 3.2) + 5.0) - 0.5) * 0.10)); vec3 back = reflect(way, n); Seen m = looked(p + vec3(0, 0.03, 0), back, 60);
  vec3 held = m.color, on = meetMirrored(0, p, reflect(way, vec3(n.x * 0.6, 1.0, 0.0))); if (on.z > 0.0 && on.z < m.far) { vec4 b = bossPixel(0, on.xy); held = held * (1.0 - b.a) + b.rgb * 0.85; }
  c = mix(c, held, 0.10 + 0.55 * pow(1.0 - clamp(-way.y, 0.0, 1.0), 2.5));
  vec2 beside = besideFoot(0, way); float wash = max(smoothstep(0.35, 0.6, beside.x) * 0.9, lace(p.xz * 1.1 + 3.0, 0.20) * 0.55 * smoothstep(9.0, 2.0, abs(length(p.xz - uBossAt[0].xz) - 6.5) * 2.2));
  float close = near_(p).x; wash = max(wash, smoothstep(0.55, 0.15, close + 0.35 * (noise2(p.xz * 2.5) - 0.5))); return mix(c, FOAM * (1.0 - 0.35 * shade), wash);
}
Seen scene(vec3 from, vec3 way) {
  Seen s = looked(from, way, 240); float floor_ = way.y < 0.0 ? -from.y / way.y : 1e4; if (floor_ > s.far || floor_ > 80.0) return s;
  vec3 p = from + way * floor_; return Seen(hazed(shallows(p, way, floor_), floor_), 0.0, vec3(0, 1, 0), floor_, 20.0);
}
`;
/** The sun behind it on its left, sea light from under. */
export const LIT = /* glsl */ `
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float key = stepped(dot(n, normalize(vec3(0.60, 0.66, 0.45))) * 0.5 + 0.52, 6.0), rim = pow(1.0 - n.z, 1.5);
  vec3 c = own * mix(vec3(0.66, 0.78, 0.92), vec3(1.20, 1.12, 0.98), key);
  c += vec3(1.0, 0.82, 0.48) * rim * clamp(n.x * 0.7 + n.y * 0.6, 0.0, 1.0) * 0.75; c += vec3(0.16, 0.80, 0.78) * rim * clamp(-n.x * 0.7 - n.y * 0.4, 0.0, 1.0) * 0.55;
  return mix(c, own * 1.14, shines);
}
`;
const king: Stood = {
  pose: "tidelotl-leads",
  at: [1.0, 0, 0],
  tall: 11,
  tilt: 3,
  stands: { floor: -0.4, foot: { down: 0.9, deep: 1.2 } },
};
export const LEADS: Poster = {
  boss: "tidewyrm-a",
  scene: SCENE,
  bossLight: LIT,
  uniforms: () => ({
    uAir: 60,
    uHeaps: HEAPS,
    uWave: [-7.6, 6.6, 0.62, 14.5],
    uCrest: [3, 13],
    uColumns: [
      [10.5, 10, 7.5],
      [15.5, 17, 9.5],
      [-9.0, 1.6, 3.4],
    ],
  }),
  pictures: {
    hero: {
      size: [1536, 1024],
      eye: { from: [0, 1.5, -13], to: [0, 4.7, 0], tall: 47.5, roll: -4 },
      bosses: [king],
      places: { lip: [-1, 10.5, 1] },
    },
  },
  over: (c, { places }, see) => spray(c, see, places.lip, 5, 60),
};
