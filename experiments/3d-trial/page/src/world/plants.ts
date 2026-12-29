import * as THREE from "three";
import { toonMaterial } from "../render/toon";
import { dice, layout } from "./layout";
import { WIND, windUniforms } from "./moment";
import { Sprout, tint, type Tint } from "./sprout";
import type { Terrain } from "./terrain";

const V = THREE.Vector3,
  UP = new V(0, 1, 0),
  { pond, levels, field } = layout;
type Roll = () => number;
const flat = (a: number) => new V(Math.cos(a), 0, Math.sin(a));

const REED = [tint("#3f6d2a"), tint("#6f9c38"), tint("#a9c757")] as const;
const rampOf = (c: readonly Tint[], t: number) => {
  const s = Math.min(0.9999, Math.max(0, t)) * (c.length - 1),
    i = Math.floor(s);
  return c[i]!.clone().lerp(c[i + 1]!, s - i);
};

function reed(s: Sprout, at: THREE.Vector3, tall: number, roll: Roll) {
  const a = roll() * 6.28,
    lean = flat(a),
    side = flat(a + Math.PI / 2 + roll() * 0.8 - 0.4),
    bow = 0.08 + 0.3 * roll(),
    warm = 0.85 + 0.3 * roll(),
    line = [0, 0.3, 0.62, 0.86, 1].map((t) => ({
      at: at.clone().addScaledVector(UP, tall * t * (1 - 0.18 * bow * t * t)).addScaledVector(lean, bow * tall * t * t),
      wide: 0.024 * (1 - t ** 2.2) + 0.001,
      tint: rampOf(REED, t).multiplyScalar(warm),
      swing: 0.16 * t * t * tall,
    }));
  s.strip(line, side, new V(lean.x * -0.3, 0.9, lean.z * -0.3).normalize(), roll() * 6.28);
}

function cattail(s: Sprout, at: THREE.Vector3, tall: number, roll: Roll) {
  const axis = new V(roll() * 0.16 - 0.08, 1, roll() * 0.16 - 0.08).normalize(),
    phase = roll() * 6.28,
    swing = (h: number) => 0.13 * (h / tall) ** 2 * tall;
  s.spindle(at, axis, [[0, 0.013], [tall * 0.75, 0.009]], (t) => rampOf(REED, 0.2 + t * 0.6), swing, phase, 4);
  const brown = [tint("#5c3114"), tint("#8c4d20"), tint("#b06c33")];
  const h = tall * 0.7;
  s.spindle(at, axis, [[h, 0.008], [h + 0.02, 0.034], [h + 0.09, 0.042], [h + 0.19, 0.04], [h + 0.23, 0.028], [h + 0.245, 0.007], [h + 0.34, 0.003]], (t) => rampOf(brown, t), swing, phase, 7);
}

/** Reeds round the pond's back and all along the lake's shore. */
function shores(s: Sprout, land: Terrain, roll: Roll) {
  const clump = (x: number, z: number, n: number, tall: number) => {
    for (let i = 0; i < n; i++) {
      const p = new V(x + (roll() - 0.5) * 0.55, 0, z + (roll() - 0.5) * 0.4);
      p.y = land.height(p.x, p.z) - 0.03;
      if (roll() < 0.16) cattail(s, p, tall * (1 + 0.35 * roll()), roll);
      else reed(s, p, tall * (0.6 + 0.6 * roll()), roll);
    }
  };
  for (const a of [-2.75, -2.35, -1.95, -1.5, -1.05, -0.62, -0.2]) clump(pond.x + Math.cos(a) * (pond.r + 0.12), pond.z + Math.sin(a) * (pond.r + 0.12), 12, 0.72);
  for (let i = 0; i < 34; i++) {
    const t = roll(),
      which = Math.floor(roll() * 3),
      x = which === 0 ? (t * 2 - 1) * 9.4 : (which === 1 ? -1 : 1) * (field.x + 1.12),
      z = which === 0 ? field.south + 1.12 : field.north + 1 + t * 13.5;
    // Low at the near edge, so nothing stands between the camera and the fight.
    clump(x, z, 9, which === 0 ? 0.42 : 0.62);
  }
  for (let i = 0; i < 26; i++) clump(-12 + (i / 25) * 24 + roll() * 0.5, -11.15 - roll() * 0.5, 11, 1.25);
}

function bloom(s: Sprout, at: THREE.Vector3, r: number, petals: number, paint: [Tint, Tint], heart: Tint, roll: Roll, cup = 0.25) {
  const phase = roll() * 6.28,
    turn = roll() * 6.28,
    tilt = new V(roll() * 0.5 - 0.25, 1, roll() * 0.3 + 0.12).normalize(),
    swing = 0.03;
  for (let i = 0; i < petals; i++) {
    const d = flat(turn + (i / petals) * Math.PI * 2),
      side = new V().crossVectors(UP, d),
      wide = (r * 2.5) / petals;
    s.strip(
      [
        { at: at.clone(), wide: wide * 0.25, tint: paint[0], swing },
        { at: at.clone().addScaledVector(d, r * 0.62).addScaledVector(UP, r * cup * 0.5), wide, tint: paint[1], swing },
        { at: at.clone().addScaledVector(d, r).addScaledVector(UP, r * cup), wide: wide * 0.42, tint: paint[1], swing },
      ],
      side,
      tilt,
      phase,
    );
  }
  const c = s.corner(at.clone().addScaledVector(UP, r * 0.34), tilt, heart, swing, phase),
    ring = [0, 1, 2, 3, 4, 5].map((i) => s.corner(at.clone().addScaledVector(flat(-i * 1.047), r * 0.3).addScaledVector(UP, r * 0.14), tilt, heart.clone().multiplyScalar(0.82), swing, phase));
  ring.forEach((k, i) => s.face(c, k, ring[(i + 1) % 6]!));
}

const BLOOMS: { petals: number; r: number; paint: [Tint, Tint]; heart: Tint }[] = [
  { petals: 8, r: 0.075, paint: [tint("#f2ead2"), tint("#ffffff")], heart: tint("#ffc62e") },
  { petals: 5, r: 0.052, paint: [tint("#5d8fd8"), tint("#a9d2ff")], heart: tint("#fff0a0") },
  { petals: 5, r: 0.058, paint: [tint("#f0a516"), tint("#ffdf4a")], heart: tint("#e08a12") },
  { petals: 6, r: 0.06, paint: [tint("#e27aa8"), tint("#ffc3d9")], heart: tint("#ffe27a") },
];

/** Wild flowers, in little families, where the turf is thick. */
function meadow(s: Sprout, land: Terrain, roll: Roll) {
  for (let i = 0, tries = 0; i < 46 && tries < 900; tries++) {
    const x = (roll() * 2 - 1) * (field.x + 0.3),
      z = roll() < 0.25 ? -7.9 - roll() * 2.6 : field.north + 0.5 + roll() * 14,
      kind = BLOOMS[Math.floor(roll() ** 1.4 * BLOOMS.length)]!;
    if (land.grass(x, z) < 0.42) continue;
    i++;
    for (let k = 0; k < 3 + roll() * 4; k++) {
      const p = new V(x + (roll() - 0.5) * 0.7, 0, z + (roll() - 0.5) * 0.6);
      if (land.grass(p.x, p.z) < 0.2) continue;
      const foot = Math.max(land.height(p.x, p.z), z < field.north ? levels.plateau : -1),
        tall = 0.15 + 0.12 * roll();
      p.y = foot + tall;
      s.strip([0, 1].map((t) => ({ at: new V(p.x, foot + tall * t, p.z), wide: 0.006, tint: REED[0], swing: 0.03 * t })), flat(0.6), UP, 0);
      bloom(s, p, kind.r * (0.85 + 0.4 * roll()), kind.petals, kind.paint, kind.heart, roll);
    }
  }
}

function pad(s: Sprout, at: THREE.Vector3, r: number, roll: Roll) {
  const notch = roll() * 6.28,
    phase = roll() * 6.28,
    green = [tint("#4f8a35"), tint("#86b944"), tint("#c0dc70")],
    N = 22,
    heart = s.corner(at, UP, green[2]!, 0.012, phase);
  const rings = [0.55, 0.93, 1].map((q, ring) =>
    Array.from({ length: N + 1 }, (_, i) => {
      const a = notch + 0.17 + (i / N) * (Math.PI * 2 - 0.34),
        d = flat(-a),
        vein = i % 3 === 0 ? 0.32 : 0;
      return s.corner(
        at.clone().addScaledVector(d, r * q).setY(at.y + (ring === 2 ? 0.018 : ring === 1 ? 0.002 : 0)),
        new V(-d.x * 0.12 * ring, 1, -d.z * 0.12 * ring).normalize(),
        ring === 2 ? tint("#a7c45a") : rampOf(green, (ring === 0 ? 0.55 : 0.32) + vein + 0.1 * roll()),
        0.012,
        phase,
      );
    }),
  );
  for (let i = 0; i < N; i++) {
    s.face(heart, rings[0]![i]!, rings[0]![i + 1]!);
    for (let k = 0; k < 2; k++) s.face(rings[k]![i]!, rings[k + 1]![i]!, rings[k + 1]![i + 1]!, rings[k]![i + 1]!);
  }
}

function lotus(s: Sprout, at: THREE.Vector3, r: number, roll: Roll) {
  const phase = roll() * 6.28;
  for (const [n, out, rise, wide, turn] of [[9, 1, 0.34, 0.24, 0], [8, 0.78, 0.66, 0.22, 0.3], [6, 0.48, 0.86, 0.17, 0.1]] as const)
    for (let i = 0; i < n; i++) {
      const d = flat(turn + (i / n) * Math.PI * 2),
        k = r * out;
      s.strip(
        [
          { at: at.clone(), wide: r * 0.06, tint: tint("#ffe9d6"), swing: 0.012 },
          { at: at.clone().addScaledVector(d, k * 0.5).addScaledVector(UP, r * rise * 0.38), wide: r * wide, tint: tint("#ffd3e2"), swing: 0.012 },
          { at: at.clone().addScaledVector(d, k * 0.86).addScaledVector(UP, r * rise * 0.82), wide: r * wide * 0.72, tint: tint("#ff9fc4"), swing: 0.012 },
          { at: at.clone().addScaledVector(d, k).addScaledVector(UP, r * rise), wide: 0.002, tint: tint("#ef6da2"), swing: 0.012 },
        ],
        new V().crossVectors(UP, d),
        new V(-d.x * 0.45, 0.9, -d.z * 0.45).normalize(),
        phase,
      );
    }
  s.spindle(at, UP, [[0, r * 0.16], [r * 0.3, r * 0.2], [r * 0.36, 0.001]], () => tint("#ffd23f"), () => 0.012, phase, 8);
}

/** Lily pads and lotus on the pond and the near lake. */
function lilies(s: Sprout, roll: Roll) {
  const y = levels.pond + 0.012;
  const pads = [[-1.2, -0.75, 0.3], [-0.55, -1.25, 0.24], [0.35, -1.3, 0.2], [1.25, -0.6, 0.31], [1.4, 0.15, 0.2], [0.9, 0.85, 0.34], [-0.15, 1.05, 0.36], [-0.85, 1.2, 0.25], [-1.55, 0.3, 0.19], [0.45, 0.35, 0.17]] as const;
  for (const [x, z, r] of pads) pad(s, new V(pond.x + x, y, pond.z + z), r, roll);
  for (const [x, z, r] of [[-0.12, 1.02, 0.25], [1.22, -0.62, 0.2]] as const) lotus(s, new V(pond.x + x, y + 0.02, pond.z + z), r, roll);
  for (let i = 0; i < 38; i++) {
    const west = i % 3,
      x = west === 2 ? (roll() * 2 - 1) * 10 : (west ? 1 : -1) * (11.6 + roll() * 3),
      z = west === 2 ? 9.6 + roll() * 2.2 : -5 + roll() * 14,
      p = new V(x, levels.lake + 0.012, z);
    pad(s, p, 0.18 + 0.24 * roll(), roll);
    if (roll() < 0.2) lotus(s, p.clone().setY(p.y + 0.02), 0.22, roll);
  }
}

/** The willows' leaves: cords laid over the crown, then hanging, a leaf to each side all the way. */
function strands(s: Sprout, roll: Roll) {
  const green = [tint("#456e2a"), tint("#6f9a37"), tint("#a5bf55"), tint("#c9d873")];
  for (const w of layout.willows) {
    const k = w.size ?? 1;
    for (let i = 0; i < 150; i++) {
      const a = (i / 150) * 6.28 * 13 + roll() * 0.4,
        d = flat(a),
        rim = 1.55 + 0.42 * Math.sin(a * 3 + w.turn) * 0.5 + 0.3 * roll(),
        // Where on the crown it starts: 0 its top, 1 its rim.
        start = 0.25 + 0.72 * Math.sqrt(roll()),
        hang = 0.95 + 1.35 * roll(),
        phase = a * 2 + roll(),
        tone = 0.8 + 0.36 * roll();
      const over = rim * 1.25 * (1 - start),
        long = over + hang;
      const on = (t: number) => {
        const run = t * long,
          c = Math.min(1, start + (1 - start) * (run / Math.max(over, 0.01))),
          fall = Math.max(0, run - over);
        return new V(w.x + d.x * rim * c * k, levels.plateau + (3.12 + 1.42 * Math.sqrt(Math.max(0, 1 - c * c)) - fall) * k, w.z + d.z * rim * c * k);
      };
      const side = flat(a + Math.PI / 2 + roll() * 0.7 - 0.35),
        lit = (t: number) => new V(d.x * 0.75, 0.35 + 0.65 * (1 - t), d.z * 0.75).normalize(),
        swing = (t: number) => 0.4 * Math.max(0, t * long - over) ** 1.4 * 0.5,
        leaves = Math.round(long * 6.4);
      s.strip([0, 0.25, 0.5, 0.75, 1].map((t) => ({ at: on(t), wide: 0.009, tint: rampOf(green, 0.1 + 0.4 * t), swing: swing(t) })), side, lit(0.5), phase);
      for (let j = 0; j < leaves; j++) {
        const t = (j + 0.6) / leaves,
          at = on(t),
          size = 0.23 * (1.12 - 0.4 * t) * k,
          way = side.clone().multiplyScalar(j % 2 ? 1 : -1).addScaledVector(d, 0.25 + roll() * 0.4).normalize(),
          c = rampOf(green, 0.12 + 0.62 * t + 0.3 * (roll() - 0.4)).multiplyScalar(tone),
          down = on(Math.min(1, t + 0.12)).sub(at).normalize(),
          tip = at.clone().addScaledVector(way, size * 0.5).addScaledVector(down, size),
          mid = at.clone().lerp(tip, 0.42),
          wide = new V().crossVectors(tip.clone().sub(at), d).normalize().multiplyScalar(size * 0.19),
          n = lit(t);
        s.face(...[at, mid.clone().add(wide), tip, mid.clone().sub(wide)].map((p, m) => s.corner(p, n, m === 2 ? c.clone().multiplyScalar(1.18) : c, swing(t), phase)));
      }
    }
  }
}

function ferns(s: Sprout, land: Terrain, roll: Roll) {
  const green = [tint("#3f7430"), tint("#6ba23c"), tint("#a5cf5a")];
  const homes = [...Array.from({ length: 16 }, (_, i) => [-11 + i * 1.45 + roll(), -7.75 - roll() * 1.2]), [-7.0, -4.3], [-8.5, -5.3], [1.9, -5.6], [-1.1, -5.7], [8.9, 5.1], [7.7, 4.6], [-8.8, 5.4]];
  for (const [x, z] of homes as [number, number][]) {
    const foot = z < field.north ? levels.plateau : land.height(x, z),
      size = 0.42 + 0.25 * roll(),
      turn = roll() * 6;
    for (let f = 0; f < 8; f++) {
      const d = flat(turn + (f / 8) * 6.28 + roll() * 0.4),
        side = new V().crossVectors(UP, d),
        phase = roll() * 6.28,
        on = (t: number) => new V(x, foot, z).addScaledVector(d, size * t).addScaledVector(UP, size * (1.7 * t - 1.45 * t * t));
      for (let j = 1; j < 9; j++) {
        const t = j / 9,
          p = on(t),
          leaf = size * 0.34 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.86) + 0.01,
          c = rampOf(green, 0.2 + 0.7 * t);
        for (const e of [-1, 1]) {
          const tip = p.clone().addScaledVector(side, e * leaf).addScaledVector(d, leaf * 0.35).addScaledVector(UP, -leaf * 0.15),
            q = [p.clone().addScaledVector(d, -size * 0.035), tip, p.clone().addScaledVector(d, size * 0.075)].map((v, m) => s.corner(v, new V(d.x * 0.25, 0.95, d.z * 0.25).normalize(), m === 1 ? c.clone().multiplyScalar(1.2) : c, 0.05 * t, phase));
          s.face(...q);
        }
      }
    }
  }
}

/** Everything that grows, in one draw. */
export function plants(land: Terrain) {
  const s = new Sprout();
  shores(s, land, dice(5));
  meadow(s, land, dice(8));
  lilies(s, dice(13));
  strands(s, dice(21));
  ferns(s, land, dice(34));
  const mesh = new THREE.Mesh(
    s.geometry(),
    toonMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      leaf: true,
      rim: 0.1,
      warm: 0.15,
      uniforms: windUniforms,
      vertexHead: `attribute vec2 sway;${WIND}`,
      vertexBody: /* glsl */ `
	{
		vec2 at = position.xz;
		vec2 push = wind( at ) + vec2( sin( time * 1.9 + sway.y ), cos( time * 1.5 + sway.y ) ) * 0.35 + blown( at ) * 2.2;
		vec2 away = at - heroAt.xz;
		push += normalize( away + 0.0001 ) * ( 1.0 - smoothstep( 0.15, 0.6, length( away ) ) ) * 2.4;
		transformed.xz += push * sway.x;
		transformed.y -= dot( push, push ) * sway.x * 0.16;
	}`,
    }),
  );
  (mesh.material as THREE.Material).shadowSide = THREE.DoubleSide;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
