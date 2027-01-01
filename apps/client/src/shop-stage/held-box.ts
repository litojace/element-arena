/** How far something reaches each way from the fighter's middle (rig units). */
export interface StageBox {
  left: number;
  right: number;
  up: number;
  down: number;
}
/** The room a scene takes over its whole run, and the room it `held`: what
 *  shows there for a moment alone (a leap, a wave's crest) is left out. */
export interface SceneBox extends StageBox {
  held: StageBox;
}

/** What shows no longer than this in all is a moment (seconds). */
export const HELD_S = 0.3;
const SIDES = ["left", "right", "up", "down"] as const;

const eachSide = (reach: (side: keyof StageBox) => number): StageBox => {
  const [left, right, up, down] = SIDES.map(reach);
  return { left, right, up, down };
};

/** The box round every one of `boxes`. */
export const roundAll = (boxes: readonly StageBox[]) =>
  eachSide((side) => Math.max(...boxes.map((b) => b[side])));

/** The room of a scene from its `frames`, `step` seconds apart. */
export function sceneBoxOf(
  frames: readonly StageBox[],
  step: number,
): SceneBox {
  const brief = Math.min(frames.length - 1, Math.round(HELD_S / step));
  return {
    ...roundAll(frames),
    held: eachSide(
      (side) => frames.map((f) => f[side]).sort((a, b) => b - a)[brief],
    ),
  };
}
