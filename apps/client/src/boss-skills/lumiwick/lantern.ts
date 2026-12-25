// What Lumiwick's attacks share: where its lantern is drawn, a candle's
// flame, drops of wax and scraps of burning paper.
import { lumiwickPoints } from "../../lumiwick-attack-fx";
import { clamp, hash, smooth } from "../kit/motion";
import type { Put, Stage } from "../kit/stage";
import { flight, type Throw } from "../kit/thrown";

/** Its foot under its middle (px). */
export const FOOT = 21;
/** How far across half of the poured wax is, as painted (px). */
export const POOL = 96;

/** Its open hem, where its fire is, as it is drawn just now. */
export function hemOf(stage: Stage) {
  const { x, y } = stage.boss;
  return lumiwickPoints(stage.fx.scene)?.hem ?? { x, y: y - 40 };
}
export interface FlameLook extends Pick<Put, "alpha" | "tall" | "depth"> {
  size?: number;
  /** How far it bows, to the right (radians). */
  lean?: number;
  seed: number;
}
/** A flame on its wick, standing on the floor at (x, y), `up` px off it. */
export function drawFlame(
  stage: Stage,
  x: number,
  y: number,
  up: number,
  { size = 1, lean = 0, seed, ...look }: FlameLook,
) {
  if (size > 0.05 && stage.sees(x, y, 40, 110))
    stage.put(
      `flame-${Math.floor(stage.sway * 9 + hash(seed) * 6) % 6}`,
      x,
      y,
      up,
      {
        ...look,
        scale: size,
        turn: lean,
      },
    );
}
/** Drops of wax thrown up: they cool in the air and lie where they land. */
export function drawBeads(
  stage: Stage,
  thrown: readonly Throw[],
  age: number,
  left = 1,
  size = 1,
) {
  if (age <= 0 || left <= 0.01) return;
  for (const t of thrown) {
    const at = flight(t, age);
    stage.put(`bead-${at.landed ? 1 : 0}`, at.x, at.y, at.up, {
      scale: size * (0.8 + 0.7 * hash(t.seed + 5)),
      // Flat once it is down.
      tall: at.landed ? 0.6 : 1,
      alpha: left,
      clear: true,
    });
  }
}
/** Scraps of paper: up on the heat, then rocking down as they burn away. */
export function drawScraps(
  stage: Stage,
  thrown: readonly Throw[],
  age: number,
  life: number,
  up = 0,
) {
  if (age <= 0 || age >= life) return;
  const k = age / life,
    show = smooth(k * 12) * smooth((1 - k) / 0.35);
  for (const t of thrown) {
    // Air stops it soon.
    const far = (t.speed * (1 - Math.exp(-3.2 * age))) / 3.2,
      rise = (t.up * (1 - Math.exp(-4 * age))) / 4,
      rock = Math.sin(age * 5 + t.seed);
    stage.put(
      `scrap-${Math.floor(hash(t.seed) * 3 + age * 3) % 3}`,
      t.from.x + Math.cos(t.angle) * far + rock * 7 * k,
      t.from.y + Math.sin(t.angle) * far,
      Math.max(2, up + rise - (22 + up * 0.6) * age),
      {
        scale: (1 - 0.5 * k) * (0.8 + 0.6 * hash(t.seed + 1)),
        turn: rock * 0.5 + t.seed,
        alpha: show,
        clear: true,
      },
    );
  }
}
/** Wax set on the floor: hot (0) to set (1), one laid over the other between. */
export const waxFrames = (set: number) =>
  [
    { frame: 0, alpha: set < 1 ? 1 : 0 },
    { frame: 1, alpha: smooth(clamp(set)) },
  ].filter((f) => f.alpha > 0.01);
