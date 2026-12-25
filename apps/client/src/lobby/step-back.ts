import type { PieceSlot } from "../skins/still-piece";
import { ownScene } from "../skins/own-scene";
import type { StagePoint } from "./stage-aside";

/** From a fighter's middle to its floor, effect units (WORLD_ART.fighterFeet). */
const FEET = 21;
/** The tab bar's foot, with a little air (px): a scene stands under it. */
const CLEAR = 54;

/**
 * The Lobby's camera steps back while your fighter plays a scene of its skin
 * that is taller than the room over it (a Mythical's great moment), so the
 * scene shows whole, and comes near again as it leaves. The fighter and its
 * scene shrink as one, from the floor they stand on, by `scale` alone, so
 * the browser only resizes the finished picture.
 */
export function stepBack(
  figure: HTMLElement,
  at: StagePoint,
  slot: PieceSlot | undefined,
  skin: string | null | undefined,
  worn: string | null | undefined,
) {
  const scene = slot && ownScene(slot, skin, worn);
  if (!scene) return;
  const floor = at.y + FEET * at.unit,
    top = scene.reach.h * scene.reach.feet * at.unit,
    back = Math.min(1, (floor - CLEAR) / top);
  if (back > 0.95) return;
  const box = figure.getBoundingClientRect(),
    far = { scale: String(back), easing: "linear" },
    ms = scene.length * 1000;
  figure.style.transformOrigin = `${at.x - box.left}px ${floor - box.top}px`;
  figure.animate(
    [
      { scale: "1", offset: 0, easing: "ease-in-out" },
      { ...far, offset: 0.16 },
      { ...far, offset: 0.84, easing: "ease-in-out" },
      { scale: "1", offset: 1 },
    ],
    { duration: ms, id: "step-back" },
  );
}
