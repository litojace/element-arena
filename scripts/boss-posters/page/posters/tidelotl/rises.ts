import { cumulus, type Heap } from "../../glsl/cumulus";
import type { Poster, See, Vec } from "../../poster";
import { spray } from "./spray";
import { COLUMN, LACE, MARCH, WATER } from "./water";
// Draft C, "Half of it is under": our eye is at the waterline. Above it the
// castle stands against a low evening sun like an island of its own; under it
// its legs stand on the drowned terrace, in shafts of green light.

const HEAPS: Heap[] = [
  [-0.6, 0.16, 0.13, 1],
  [-0.44, 0.1, 0.09, 1],
  [-0.74, 0.3, 0.13, 1],
  [0.54, 0.12, 0.11, 1],
  [0.7, 0.24, 0.15, 1],
  [0.4, 0.07, 0.07, 1],
  [-0.3, 0.05, 0.06, 1],
];
/** The terrace under the water, and where on the picture the water cuts it (of its height). */
const BED = -2.9;
const LINE = /* glsl */ `
/** Up from the water's edge on the glass before us, in picture heights. */
float overWater(vec2 px) {
  vec2 at = px / uSize.y; return at.y - (0.295 + 0.020 * sin(at.x * 5.2 + 0.6) + 0.010 * sin(at.x * 13.0 + 2.0));
}
`;
const SCENE = /* glsl */ `
const vec3 SUN = normalize(vec3(0.05, 0.30, 0.95));
${WATER}${MARCH}${COLUMN}${LINE}
const float CLOUD_SHRINK = -0.7, CLOUD_HALO = 0.40; const bool CLOUD_FILL = true; const mat3 CLOUD_TURN = mat3(0.36, 0.48, -0.80, -0.80, 0.60, 0.0, 0.48, 0.64, 0.60);
#define CLOUD_SUN vec3(-at.x * 1.6, 0.5 - at.y, 0.10)
const vec3 CLOUD_LIT = vec3(1.0, 0.90, 0.66), CLOUD_ROSE = vec3(1.0, 0.62, 0.56), CLOUD_SHADE = vec3(0.68, 0.48, 0.76), CLOUD_DEEP = vec3(0.44, 0.38, 0.72);
${cumulus(HEAPS.length)}
uniform vec3 uColumns[4];
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05); vec3 c = mix(vec3(1.0, 0.76, 0.42), vec3(1.0, 0.56, 0.50), smoothstep(0.0, 0.28, at.y)); c = mix(c, vec3(0.42, 0.36, 0.72), smoothstep(0.22, 0.95, at.y));
  vec2 to = at - vec2(0.05, 0.34); float r = length(to), a = atan(to.y, to.x); float ray = noise2(vec2(a * 6.0, 1.0)) * 0.6 + noise2(vec2(a * 15.0, 4.0)) * 0.4;
  c += vec3(1.0, 0.78, 0.40) * (0.75 * exp(-r * r * 9.0) + 0.24 * smoothstep(0.45, 0.8, ray) * exp(-r * 1.6)); vec4 b = cumulus(at, 1.0); return mix(c, b.rgb, b.a);
}
vec2 near_(vec3 p) { vec2 d = vec2(1e3, 1.0); for (int i = 0; i < 4; i++) d = nearer(d, column(p - vec3(uColumns[i].x, ${BED.toFixed(1)}, uColumns[i].y), uColumns[i].z)); return d; }
vec3 thingLit(vec3 p, vec3 n, float thing, vec3 sky, vec3 sun) { return (thing == 2.0 ? vec3(1.0, 0.70, 0.22) : stoneColor(p)) * (sky * tucked(p, n) + sun * stepped(max(dot(n, SUN), 0.0), 4.0)); }
Seen above(vec3 from, vec3 way) {
  vec2 m = met(from, way, 160, 60.0); float sea = way.y < 0.0 ? -from.y / way.y : 1e4;
  if (sea < m.x && sea < 200.0) {
    vec3 p = from + way * sea; vec3 n = normalize(vec3((noise2(p.xz * vec2(0.7, 2.4)) - 0.5) * 0.35, 1.0, (noise2(p.xz * vec2(0.7, 2.4) + 5.0) - 0.5) * 0.35)); vec3 held = beyond(normalize(reflect(way, n) + vec3(0, 0.02, 0)));
    float path = exp(-pow((p.x - 0.8 - p.z * 0.05) / (2.0 + p.z * 0.10), 2.0)) * smoothstep(0.45, 0.7, noise2(p.xz * vec2(1.0, 4.0))); return Seen(mix(mix(SEA, held, 0.62), vec3(1.0, 0.92, 0.66), path * 0.9), 0.0, vec3(0, 1, 0), min(sea, 80.0), 20.0);
  }
  if (m.y < 0.0) return Seen(beyond(way), 0.0, vec3(0.0), 90.0, -1.0);
  vec3 p = from + way * m.x, n = nearFacing(p, 0.02); return Seen(mix(thingLit(p, n, m.y, vec3(0.62, 0.50, 0.74), vec3(1.0, 0.70, 0.40)), vec3(1.0, 0.72, 0.52), 0.6 * (1.0 - exp(-max(m.x - 14.0, 0.0) * 0.05))), 0.0, facingEye(n), m.x, m.y);
}
Seen under(vec3 from, vec3 way) {
  from.y = -0.5; vec2 m = met(from, way, 160, 40.0); float bed = way.y < 0.0 ? (${BED.toFixed(1)} - from.y) / way.y : 1e4, far = min(m.x, bed); vec3 c = SEA, facing = vec3(0, 1, 0); float thing = -1.0; vec3 p = from + way * far;
  if (bed < m.x) {
    vec2 at = p.xz / 2.4, f = abs(fract(at) - 0.5); thing = 20.0; c = vec3(0.80, 0.86, 0.66) * (0.75 + 0.25 * hash2(floor(at))) * (1.0 - 0.5 * smoothstep(0.45, 0.49, max(f.x, f.y))); c *= 0.62 + 0.75 * lace(p.xz * 0.9, 0.30);
    c *= 1.0 - 0.55 * smoothstep(1.2, 0.3, length((p.xz - uBossAt[0].xz) / vec2(5.5, 3.0)));
  } else if (m.y > 0.0) { vec3 n = nearFacing(p, 0.02); facing = facingEye(n); thing = m.y; c = thingLit(p, n, m.y, vec3(0.70, 0.95, 0.90), vec3(0.2)); }
  float fog = 1.0 - exp(-far * 0.055); vec2 at = way.xy / way.z; vec3 water = mix(vec3(0.02, 0.36, 0.48), vec3(0.20, 0.80, 0.72), smoothstep(-0.42, -0.02, at.y)); c = mix(c * vec3(0.42, 0.92, 0.90), water, fog);
  float slant = at.x - 0.35 * at.y, shaft = smoothstep(0.50, 0.78, noise2(vec2(slant * 7.0, 3.0)) * 0.65 + noise2(vec2(slant * 19.0, 8.0)) * 0.35); return Seen(c + vec3(0.40, 0.62, 0.40) * shaft * smoothstep(-0.50, 0.0, at.y) * 0.7, 0.0, facing, far, thing);
}
Seen scene(vec3 from, vec3 way) { if (overWater(gl_FragCoord.xy) > 0.0) return above(from, way); return under(from, way); }
`;
/** The low sun behind it, and the water over its legs. */
const LIT = /* glsl */ `${LACE}${LINE}
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float up = overWater(gl_FragCoord.xy), key = stepped(dot(n, normalize(vec3(0.0, 0.75, 0.62))) * 0.5 + 0.52, 6.0), rim = pow(1.0 - n.z, 1.5);
  vec3 c = own * mix(vec3(0.74, 0.62, 0.92), vec3(1.16, 1.02, 0.90), key) + vec3(1.0, 0.72, 0.34) * rim * clamp(n.y * 0.6 + 0.5, 0.0, 1.0) * 0.75; c = mix(c, own * 1.14, shines);
  vec3 wet = mix(own * vec3(1.02, 0.90, 0.90), vec3(0.10, 0.62, 0.62), 0.09) + vec3(0.30, 0.42, 0.30) * lace(uv * vec2(22.0, 17.0), 0.16) * 0.5 * smoothstep(0.13, 0.20, abs(uv.x - 0.5)); return up > 0.0 ? c : wet;
}
`;
/** The right corner of its mouth on its cutout, across and down it. */
const MOUTH = [0.57, 0.77] as const;
/** The water's edge on the glass: a dark line under a bright one. */
function edge(c: CanvasRenderingContext2D) {
  const { width: w, height: h } = c.canvas,
    at = (x: number) =>
      h -
      (0.295 +
        0.02 * Math.sin((x / h) * 5.2 + 0.6) +
        0.01 * Math.sin((x / h) * 13 + 2)) *
        h;
  for (const [down, wide, color] of [
    [0.006, 0.016, "rgba(6,80,104,0.55)"],
    [0, 0.0085, "#e9fff6"],
  ] as const) {
    c.beginPath();
    for (let x = -10; x <= w + 10; x += 6) c.lineTo(x, at(x) + down * h);
    c.lineWidth = wide * h;
    c.strokeStyle = color;
    c.stroke();
  }
}
/** It laughs under water: bubbles up from its mouth, larger as they rise. */
const BUBBLES = [
  [0.02, 0.1, 0.1],
  [0.3, 0.45, 0.15],
  [-0.12, 0.6, 0.08],
  [0.5, 0.85, 0.12],
  [0.18, 1.05, 0.2],
  [-0.25, 1.2, 0.11],
] as const;
function bubbles(c: CanvasRenderingContext2D, see: See, mouth: Vec) {
  for (const [across, up, size] of BUBBLES) {
    const { x, y, unit } = see([mouth[0] + across, mouth[1] + up, mouth[2]]),
      r = size * unit;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = "rgba(190,255,240,0.30)";
    c.fill();
    c.lineWidth = r * 0.16;
    c.strokeStyle = "rgba(235,255,250,0.95)";
    c.stroke();
    c.beginPath();
    c.arc(x - r * 0.35, y - r * 0.35, r * 0.2, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
  }
}
export const RISES: Poster = {
  boss: "tidewyrm-c",
  scene: SCENE,
  bossLight: LIT,
  uniforms: () => ({
    uAir: 60,
    uHeaps: HEAPS,
    uColumns: [
      [-9.5, 6, 7.5],
      [11, 9, 9.5],
      [-15, 16, 11],
      [6.6, 15, 5],
    ],
  }),
  pictures: {
    hero: {
      size: [1536, 1024],
      eye: { from: [0, 0.5, -13], to: [0, 2.6, 0], tall: 46 },
      bosses: [
        {
          pose: "tidelotl-rises",
          at: [0, 0, 0],
          tall: 10.4,
          tilt: 0,
          stands: { floor: BED, foot: { down: 0.9, deep: 1.5 } },
        },
      ],
      places: { edge: [0, 2.6, -1] },
    },
  },
  over(c, { places }, see, on) {
    bubbles(c, see, on(0, ...MOUTH));
    edge(c);
    spray(c, see, places.edge, 5, 30);
  },
};
