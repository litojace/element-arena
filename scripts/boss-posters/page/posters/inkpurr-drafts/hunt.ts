// Draft "after the moon": he pours himself out of his pot, tipped on the roof's
// ridge, in one long arc of ink, a paw a finger from the full moon.
//
// Far to near: the night, the moon, its clouds, the hills, the yard's next
// roof, the ridge and its tiles, his pot and tail, himself,
// the tiles and the drops he has kicked up.
import type { Picture, Poster, Stood, Vec } from "../../poster";
import { flung } from "../inkpurr/drops";
import { COLORS } from "../inkpurr/scene";
import { OWN_LIGHT } from "./night";

const LOOSE = 7;
const SCENE = /* glsl */ `${COLORS}
/** The full moon on the sky: across, up, how large. */
uniform vec3 uMoon;
/** Tiles he has kicked loose: where, and how each is turned. */
uniform vec4 uLoose[${LOOSE}];
vec2 nearer(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
/** A roof of round tiles, its ridge along x at y 0, swept up at its ends: 3 tiles, 2 the ridge. */
vec2 roof(vec3 p) {
  p.y -= 0.010 * p.x * p.x;
  float down = abs(p.z), course = fract(down * 0.72), wave = abs(sin(p.x * 2.5));
  float slope = (p.y + down * 0.62 + 0.42 - 0.24 * wave - 0.10 * (1.0 - course)) * 0.62;
  float seg = abs(fract(p.x * 0.55) - 0.5);
  float ridge = length(vec2(p.y - 0.10, p.z)) - 0.40 - 0.06 * smoothstep(0.40, 0.46, seg);
  ridge = min(ridge, box(vec3(0.0, p.y + 0.22, p.z), vec3(1.0, 0.16, 0.62), 0.05));
  return nearer(vec2(slope, 3.0), vec2(ridge * 0.9, 2.0));
}
vec2 loose(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < ${LOOSE}; i++) {
    vec3 q = p - uLoose[i].xyz; float away = length(q) - 0.9; if (away > 0.3) { d = min(d, away); continue; }
    float a = uLoose[i].w; q.xy = turn(a) * q.xy; q.yz = turn(a * 1.7) * q.yz;
    d = min(d, max(max(abs(length(q.xy + vec2(0.0, 0.20)) - 0.40) - 0.055, abs(q.z) - 0.52), -q.y - 0.12) * 0.8);
  }
  return vec2(d, 4.0);
}
vec3 inRoof(vec3 p) { p.xz = turn(0.16) * p.xz; return p; }
/** The yard's next roof, further off. */
const vec3 BACK = vec3(4.0, 0.2, 20.0);
vec2 near_(vec3 p) {
  vec2 d = nearer(roof(inRoof(p)), loose(p)); vec3 q = (p - BACK) / 1.15; vec2 far = roof(q); far.x = max(far.x * 1.15, abs(q.z) - 6.0);
  return nearer(d, far);
}
vec3 nearFacing(vec3 p, float e) {
  vec2 h = vec2(e, -e);
  return normalize(h.xyy * near_(p + h.xyy).x + h.yyx * near_(p + h.yyx).x + h.yxy * near_(p + h.yxy).x + h.xxx * near_(p + h.xxx).x);
}
float tucked(vec3 p, vec3 n) {
  float shut = 0.0;
  for (int i = 1; i < 5; i++) { float h = 0.06 * float(i * i); shut += (h - near_(p + n * h).x) / float(i * i); }
  return clamp(1.0 - 1.3 * shut, 0.0, 1.0);
}
const vec3 PALE = vec3(1.0, 0.92, 0.72);
vec3 beyond(vec3 way) {
  vec2 at = way.xy / max(way.z, 0.05), to = (at - uMoon.xy) / uMoon.z; float r = length(to);
  vec3 c = mix(vec3(0.20, 0.17, 0.52), vec3(0.055, 0.045, 0.19), smoothstep(-0.05, 0.75, at.y));
  c += vec3(0.62, 0.52, 0.86) * 0.62 * exp(-max(r - 1.0, 0.0) * 1.9) + PALE * 0.32 * exp(-max(r - 1.0, 0.0) * 6.0);
  vec2 cell = at * 24.0, in_ = fract(cell) - 0.5; float s = hash2(floor(cell));
  c += vec3(0.85, 0.80, 1.0) * step(0.88, s) * smoothstep(0.09, 0.0, length(in_ - 0.5 * (vec2(fract(s * 71.0), fract(s * 37.0)) - 0.5))) * smoothstep(1.2, 2.0, r);
  // Its seas, and the round it is.
  float sea = smoothstep(0.50, 0.60, fbm2(to * 1.7 + vec2(4.0, 2.4))), ball_ = sqrt(max(1.0 - r * r, 0.0));
  vec3 moon = mix(PALE, vec3(0.93, 0.76, 0.52), 0.55 * sea) * (0.86 + 0.20 * ball_);
  for (float i = 0.0; i < 7.0; i++) {
    vec2 o = 0.72 * (vec2(hash1(i + 4.0), hash1(i + 37.0)) * 2.0 - 1.0); float R = 0.05 + 0.09 * hash1(i + 5.0), d = length(to - o) / R;
    moon = mix(moon, vec3(0.90, 0.72, 0.48), 0.6 * smoothstep(1.0, 0.86, d)); moon += 0.10 * smoothstep(0.16, 0.0, abs(length(to - o - vec2(0.012, -0.012)) / R - 1.0));
  }
  c = mix(c, moon, smoothstep(1.006, 0.994, r));
  // Thin clouds, drawn out across its foot.
  for (float i = 0.0; i < 3.0; i++) {
    float high = uMoon.y - uMoon.z * (0.55 + 0.36 * i), bend = 0.05 * sin(at.x * 3.0 + i * 2.0), thick = 0.045 * smoothstep(0.30, 0.72, noise2(vec2(at.x * 2.6 + i * 9.0, i)));
    float y = at.y - high - bend, lump = 0.022 * abs(sin(at.x * 21.0 + i * 3.0 + 2.0 * noise2(vec2(at.x * 8.0, i))));
    float on = smoothstep(0.006, -0.006, y - thick - lump * smoothstep(0.0, 0.03, thick)) * smoothstep(-0.02, 0.0, y + thick * 0.4);
    c = mix(c, mix(vec3(0.30, 0.24, 0.62), vec3(0.95, 0.80, 0.86), smoothstep(-0.01, thick + 0.02, y) * exp(-max(r - 1.0, 0.0) * 1.6)), on * smoothstep(0.0, 0.010, thick) * 0.92);
  }
  for (float i = 0.0; i < 3.0; i++) {
    float ridge = 0.05 - 0.055 * i + 0.13 * noise2(vec2(at.x * (2.4 + i * 1.6) + i * 7.0, i));
    c = mix(c, mix(vec3(0.36, 0.29, 0.70), vec3(0.17, 0.13, 0.42), i * 0.5), smoothstep(0.004, -0.004, at.y - ridge));
  }
  return c;
}
vec3 nearColor(vec3 p, vec3 n, vec3 way, float thing, out float glow) {
  glow = 0.0;
  float open_ = tucked(p, n), rim = pow(1.0 - clamp(-dot(n, way), 0.0, 1.0), 3.0);
  // The moon is behind the roof: it skims what faces it.
  vec3 to = normalize(vec3(uMoon.xy, 1.0)); float skims = stepped(clamp(dot(n, to) * 0.75 + 0.30, 0.0, 1.0), 6.0);
  vec3 c = thing == 2.0 ? TILE * 1.5 : TILE * (0.95 + 0.4 * hash2(floor(vec2(inRoof(p).x * 0.80, abs(inRoof(p).z) * 0.72))));
  vec3 light = vec3(0.52, 0.46, 0.92) * (0.42 + 0.5 * clamp(n.y, 0.0, 1.0)) * open_ + PALE * skims * 1.5 * (0.2 + 0.8 * open_);
  return c * light * 1.25 + PALE * rim * 0.08 * open_;
}
Seen scene(vec3 from, vec3 way) {
  Seen s = Seen(beyond(way), 0.0, vec3(0.0), 90.0, -1.0); float t = 0.4;
  for (int i = 0; i < 230; i++) {
    vec3 p = from + way * t; if (t > 46.0) break;
    vec2 d = near_(p);
    if (d.x < 0.0005 * t + 0.001) {
      vec3 n = nearFacing(p, 0.005 + 0.0006 * t); float glow; vec3 c = nearColor(p, n, way, d.y, glow);
      // His pot and his arc of ink lie dark on the tiles under them.
      vec2 under = (p.xz - uBossAt[0].xz) / vec2(1.7, 1.1); if (d.y < 4.0 && t < 20.0) c *= 1.0 - 0.6 * smoothstep(1.3, 0.3, length(under));
      c = mix(c, vec3(0.34, 0.28, 0.68), glow > 0.4 ? 0.0 : 0.62 * (1.0 - exp(-max(t - 15.0, 0.0) * 0.09)));
      return Seen(c, glow, vec3(dot(n, normalize(uRight)), dot(n, normalize(uUp)), 0.0), t, d.y);
    }
    t += d.x * 0.85;
  }
  return s;
}
`;
/** Nearly a silhouette: the moon behind him draws his edge, on the side it is. */
const LIT = /* glsl */ `${OWN_LIGHT}
vec3 lit(int i, vec3 own, vec3 n, vec2 uv, float edge, float shines) {
  float rim = pow(1.0 - n.z, 1.3); vec2 to = normalize(vec2(0.86, 0.50));
  vec3 c = own * mix(vec3(0.50, 0.46, 0.86), vec3(0.92, 0.84, 1.00), stepped(clamp(dot(n, normalize(vec3(to, 0.4))) * 0.5 + 0.5, 0.0, 1.0), 6.0));
  c += vec3(1.0, 0.90, 0.66) * rim * clamp(dot(n.xy, to) * 1.2 + 0.05, 0.0, 1.0) * 1.05;
  c += vec3(0.42, 0.36, 0.86) * rim * clamp(-dot(n.xy, to), 0.0, 1.0) * 0.35;
  return mix(c, own * 1.16, max(shines, golden(own) * (1.0 - float(i == 0 ? 1 : 0))));
}
`;
const cut = (pose: string, at: Vec, tall: number, tilt: number): Stood => ({
  pose,
  at,
  tall,
  tilt,
});
/** On the sky: across, up, how large. */
const MOON = [0.5, 0.36, 0.33];
const HERO: Picture = {
  size: [1536, 1024],
  eye: { from: [0, 2.8, -13], to: [0, 3.75, 0], tall: 43, roll: -5 },
  bosses: [
    cut("ink-hunt-pot", [-5.1, 1.78, 0.1], 4.1, -12),
    cut("ink-hunt", [-0.93, 5.06, -0.2], 6.76, 0),
  ],
  places: { down: [2.6, -2, 0], back: [-9, 8, 0] },
};
export const HUNT: Poster = {
  boss: "gloomshade",
  scene: SCENE,
  bossLight: LIT,
  uniforms: () => ({
    uAir: 34,
    uMoon: MOON,
    uLoose: [
      [-7.6, 0.2, -2.0, 0.7],
      [0.4, 2.5, -0.8, 2.1],
      [-1.9, 1.3, -1.6, 1.2],
      [-1.0, 0.7, -3.4, 2.7],
      [-8.0, 4.2, -0.6, 3.4],
      [1.1, 1.5, -1.0, 4.4],
      [2.9, 0.9, -2.6, 5.1],
    ],
  }),
  pictures: { hero: HERO },
  over(c, { places }, see, on) {
    for (const [at, toward, many] of [
      [[0.83, 0.27], "down", 2],
      [[0.45, 0.5], "back", 4],
    ] as const) {
      const paw = see(on(1, at[0], at[1])),
        there = see(places[toward]);
      flung(c, paw, [there.x - paw.x, there.y - paw.y], many);
    }
  },
};
