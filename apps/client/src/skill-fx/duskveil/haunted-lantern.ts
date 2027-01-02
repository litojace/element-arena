import type { Zone } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import { lightPool } from "../../fx-bits/light-pool";
import { ribbon } from "../../fx-bits/ribbon";
import { floorEdge } from "../../ultimate-fx/floor-edge";
import { hold } from "../../ultimate-fx/held";
import { footShade, type Pt } from "../../ultimate-fx/solids";
import { WRAITH } from "../../ultimate-fx/wraith-figure";
import type { MoveFx } from "../move";
import { coldFlame, coldOf, soot } from "./cold-flame";

/**
 * Haunted Lantern: an iron lantern on a crooked hook, swinging a little, a
 * cold flame behind its bars and its light on the floor as far as it shoots.
 * What it shoots are the paper bats that live in it (paper-bat.ts).
 */
const IRON = { ink: WRAITH.ink, dark: 0x2c2440, mid: 0x4d4169, lit: 0x9a8cc4 };
/** The post grows out of the floor. At the end its flame dies down, and goes
 * out as the server takes the lantern away, with the sound of it: the drawing's
 * clock runs a little ahead, so it can't say when that is. The whole lantern
 * then fades as it stands (seconds; OUT is a share of FADES). */
const GROWS = 0.22,
  DIES_DOWN = 0.15,
  LOW_FLAME = 0.5,
  FADES = 0.2,
  OUT = 0.2;
const HIGH = 62;

/** The post's line from its foot, up and over into the hook, `up` 0 to 1. */
const post = (x: number, y: number, up: number): Pt[] =>
  (
    [
      [0, 0],
      [2, 0.2],
      [-3, 0.45],
      [-1, 0.7],
      [2, 0.88],
      [10, 1],
      [19, 0.97],
      [22, 0.88],
    ] as const
  ).map(([dx, h]) => ({ x: x + dx * up, y: y - HIGH * h * up }));

/** The lantern hanging from (x, y), swung by `swing` (radians). */
function lantern(
  g: G,
  x: number,
  y: number,
  size: number,
  swing: number,
  flame: () => void,
  /** The flame's light on the lantern's base. */
  onBase: number,
  alpha: number,
) {
  const put = (u: number, v: number): Pt => ({
      x: x + (u * Math.cos(swing) - v * Math.sin(swing)) * size,
      y: y + (u * Math.sin(swing) + v * Math.cos(swing)) * size,
    }),
    poly = (pts: [number, number][], color: number, a = alpha) =>
      g.fillStyle(color, a).fillPoints(
        pts.map(([u, v]) => put(u, v)),
        true,
      ),
    line = (
      pts: [number, number][],
      w: number,
      color: number,
      closed = false,
    ) =>
      g.lineStyle(w, color, alpha).strokePoints(
        pts.map(([u, v]) => put(u, v)),
        closed,
        closed,
      ),
    glass: [number, number][] = [
      [-8, 11],
      [8, 11],
      [10, 27],
      [-10, 27],
    ],
    roof: [number, number][] = [
      [-2.5, 4],
      [2.5, 4],
      [11.5, 11.5],
      [-11.5, 11.5],
    ],
    base: [number, number][] = [
      [-11, 27],
      [11, 27],
      [8, 32],
      [-8, 32],
    ];
  line(
    [
      [0, 0],
      [0, 5],
    ],
    2.4,
    IRON.ink,
  );
  poly(glass, 0x17332f);
  flame();
  // The bars in front of the flame, the near corners thicker.
  line(glass, 2.6, IRON.ink, true);
  line(
    [
      [0, 11],
      [0, 27],
    ],
    2,
    IRON.ink,
  );
  for (const [shape, tone] of [
    [roof, IRON.mid],
    [base, IRON.mid],
  ] as const) {
    poly(shape, tone);
    line(shape, 2, IRON.ink, true);
  }
  // Light from the upper left on the roof, the flame's own on the base.
  poly(
    [
      [-2, 5],
      [0, 5],
      [-3, 10.5],
      [-9, 10.5],
    ],
    IRON.lit,
  );
  line(
    [
      [-8, 28.3],
      [8, 28.3],
    ],
    1.4,
    onBase,
  );
}

/** How much of it lies over a fighter behind it who is shown, 0 to 1. */
function covers(fx: Fx, x: number, y: number) {
  let most = 0;
  for (const f of fx.fighters()) {
    const behind = y - f.y;
    most = Math.max(
      most,
      (1 - smoothstep(16, 34, Math.abs(f.x - x - 8))) *
        smoothstep(-22, -12, behind) *
        (1 - smoothstep(44, 62, behind)),
    );
  }
  return most;
}

/** `gone`: 0 while the server keeps it, then 0 to 1 as it fades. */
function hangs(fx: Fx, z: Zone, progress: number, gone: number) {
  const lasts = z.ability.duration ?? 4,
    age = progress * lasts + gone * FADES,
    { x, y } = z,
    reach = z.ability.turret?.range ?? 330,
    tones = coldOf(z.color),
    up = fx.reduced ? 1 : pop(clamp01(age / GROWS)),
    alpha = clamp01(age / 0.08) * (1 - smoothstep(0, 1, gone)),
    lit =
      (LOW_FLAME +
        (1 - LOW_FLAME) * smoothstep(0, DIES_DOWN, lasts * (1 - progress))) *
      (1 - smoothstep(0, OUT, gone)),
    seconds = fx.reduced ? 0 : fx.time / 1000,
    // It rocks as it is hung, then only a little.
    swing =
      Math.sin(age * 5.2) *
      (0.05 + 0.3 * Math.exp(-age * 2.4)) *
      (fx.reduced ? 0 : 1),
    breath = 1 + 0.03 * Math.sin(seconds * 2.6);
  // How far it sees: pale light on the floor, stronger towards its foot. It
  // goes with the flame.
  lightPool(fx.floorSolid, x, y, tones.flame, [
    { r: reach, alpha: 0.045 * alpha * lit },
    { r: reach * 0.66 * breath, alpha: 0.045 * alpha * lit },
    { r: reach * 0.34 * breath, alpha: 0.06 * alpha * lit },
  ]);
  fx.essential(() =>
    floorEdge(
      fx,
      x,
      y,
      reach,
      { width: 3.5, color: tones.flame, ink: tones.ink },
      0.9 * alpha * lit,
    ),
  );
  const foot = fx.resting(z, 9),
    under = fx.shadeLayer(foot);
  footShade(fx, foot.x, foot.y, 15, alpha, under);
  // Earth pushed up round its foot.
  under
    .fillStyle(IRON.dark, 0.9 * alpha)
    .fillEllipse(foot.x, foot.y + 1, 17 * up, 8 * up);
  if (up <= 0.02) return;
  const at = fx.restLayer(foot),
    // Whoever stands behind it is seen through it.
    solid = alpha * (1 - 0.6 * covers(fx, x, y)),
    line = post(foot.x, foot.y, up),
    hook = line[line.length - 1];
  fx.hidesShots({ x: foot.x, y: foot.ground, half: 4, high: HIGH * up });
  at.fillStyle(IRON.ink, solid).fillPoints(ribbon(line, 3.7), true);
  at.fillStyle(IRON.dark, solid).fillPoints(ribbon(line, 2), true);
  at.lineStyle(1.5, IRON.lit, solid).strokePoints(
    line.slice(0, 6).map((p) => ({ x: p.x - 1, y: p.y - 0.4 })),
  );
  const flameAt = {
    x: hook.x - Math.sin(swing) * 24 * up,
    y: hook.y + Math.cos(swing) * 24 * up,
  };
  if (!fx.reduced)
    fx.glow(flameAt.x, flameAt.y - 4, 34, tones.flame, 0.3 * solid * lit);
  lantern(
    at,
    hook.x,
    hook.y,
    up,
    swing,
    () =>
      coldFlame(
        at,
        flameAt.x,
        flameAt.y,
        4.4 * up,
        -Math.PI / 2 - swing,
        seconds + z.id,
        z.color,
        solid * lit,
        // In its glass: over the back of it, and the bars are too thin to miss.
        "over",
      ),
    mixColour(IRON.mid, tones.light, lit),
    solid,
  );
}

function zone(g: G, z: Zone, progress: number) {
  hold(g.scene, `haunted-lantern:${z.id}`, z, FADES, (fx, { gone }) =>
    hangs(fx, z, progress, gone),
  );
}

export const hauntedLantern: MoveFx = {
  zone,
  cast: (scene, _a, x, y) => soot(fxFor(scene), x, y, 2),
};
