import { fxFor } from "./fx-engine";
import { TAU, type FxKit } from "./fx-kits";
/**
 * Ultimate set pieces, layered on top of each fighter's kit. Every ultimate
 * gets a screen-wide "moment" and a signature beat of its own. Hit areas are
 * unchanged: every size still comes from the ability.
 */
type CastFn = NonNullable<FxKit["cast"]>[string];
type ImpactFn = NonNullable<FxKit["impact"]>[string];
const then =
  <A extends unknown[]>(
    base: ((...a: A) => void) | undefined,
    extra: (...a: A) => void,
  ) =>
  (...a: A) => {
    base?.(...a);
    extra(...a);
  };

// ───────────── Mystowl · Mind Maze: the great eye, weightless debris ─────────────

// ───────────── Second pass: the physical side of every older ultimate ─────────────
// Each set piece above gets what it would really throw about: debris that
// falls and bounces, smoke and dust that roll and settle, marks left on the
// floor, things pulled in or blown away.
type BeamFn = NonNullable<FxKit["beam"]>[string];
type Fx = ReturnType<typeof fxFor>;
const ring = (n: number, f: (a: number, i: number) => void) => {
  for (let i = 0; i < n; i++) f((i / n) * TAU, i);
};
const rocks = (
  fx: Fx,
  x: number,
  y: number,
  n: number,
  speed: [number, number],
  size: [number, number] = [2.5, 5],
  color = [0x8a7a64, 0x6b5a48, 0xa8957a],
) =>
  fx.burst({
    x,
    y,
    z: 6,
    count: n,
    kind: "debris",
    color,
    speed,
    up: [200, 460],
    life: [0.7, 1.2],
    size,
    grav: 1100,
    bounce: 0.35,
  });
const dustRing = (
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color = [0xc4a678, 0xd9bf8f],
) =>
  ring(18, (a) =>
    fx.burst({
      x: x + Math.cos(a) * 30,
      y: y + Math.sin(a) * 15,
      z: 4,
      count: 1,
      kind: "smoke",
      color,
      angle: a,
      spread: 0.1,
      speed: [r * 0.9, r * 1.3],
      up: [5, 30],
      life: [0.7, 1.1],
      size: [14, 22],
      drag: 2.2,
    }),
  );

/** Landslide: dirt sprays from the burrow, then the eruption flings boulders. */
const landslideDig: CastFn = (scene, _a, x, y, angle) => {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y,
    z: 4,
    count: 14,
    kind: "debris",
    color: [0x5a4330, 0x8a7a64],
    angle: angle + Math.PI,
    spread: 0.7,
    speed: [80, 220],
    up: [120, 280],
    life: [0.5, 0.8],
    size: [1.8, 3.2],
    grav: 1100,
    bounce: 0.3,
  });
  fx.burst({
    x,
    y,
    z: 4,
    count: 6,
    kind: "smoke",
    color: [0xc4a678, 0xd9bf8f],
    angle: angle + Math.PI,
    spread: 0.6,
    speed: [40, 120],
    up: [10, 40],
    life: [0.6, 1],
    size: [12, 18],
    drag: 2,
  });
};
const landslidePhysics: ImpactFn = (scene, a, x, y) => {
  const fx = fxFor(scene),
    r = a.explosion ?? 130;
  fx.decal({ kind: "crack", x, y, r: r * 0.8, color: 0x6b5640, life: 5 });
  rocks(fx, x, y, 22, [60, r * 1.6], [3, 6.5]);
  fx.burst({
    x,
    y,
    z: 10,
    count: 10,
    kind: "smoke",
    color: [0xc4a678, 0xd9bf8f, 0x8a7a64],
    speed: [20, 80],
    up: [80, 180],
    life: [1, 1.6],
    size: [18, 28],
    grav: -10,
    drag: 1.2,
  });
  dustRing(fx, x, y, r);
};
/** Skyline Lance: the shock along the lane kicks up dust and grit and scars it. */
const lancePhysics: BeamFn = (scene, _a, x, y, tx, ty) => {
  const fx = fxFor(scene),
    len = Math.hypot(tx - x, ty - y),
    ang = Math.atan2(ty - y, tx - x);
  for (let d = 30; d < len; d += 60) {
    const px = x + Math.cos(ang) * d,
      py = y + Math.sin(ang) * d;
    fx.burst({
      x: px,
      y: py,
      z: 4,
      count: 2,
      kind: "debris",
      color: [0x8a7a64, 0xdff4ff],
      angle: ang + (Math.random() < 0.5 ? 1.57 : -1.57),
      spread: 0.5,
      speed: [60, 160],
      up: [120, 260],
      life: [0.4, 0.7],
      size: [1.4, 2.6],
      grav: 1100,
      bounce: 0.35,
    });
    fx.burst({
      x: px,
      y: py,
      z: 4,
      count: 1,
      kind: "smoke",
      color: [0xd9cbb4, 0xdff4ff],
      speed: [10, 40],
      up: [10, 30],
      life: [0.6, 1],
      size: [12, 18],
      drag: 2,
    });
  }
  rocks(fx, tx, ty, 10, [80, 240], [2, 3.6], [0xdff4ff, 0x8ff6ff, 0x8a7a64]);
};
export function withUltimates(kit: Required<FxKit>): Required<FxKit> {
  const cast = { ...kit.cast },
    zone = { ...kit.zone },
    windup = { ...kit.windup },
    impact = { ...kit.impact },
    beam = { ...kit.beam },
    projectile = { ...kit.projectile };
  // The physical side of every older ultimate.
  cast.landslide = then(cast.landslide, landslideDig);
  impact.landslide = then(impact.landslide, landslidePhysics);
  beam["skyline-lance"] = then(beam["skyline-lance"], lancePhysics);
  return { ...kit, cast, zone, windup, impact, beam, projectile };
}
