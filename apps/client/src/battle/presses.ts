/** Everything pressed or held right now, on whatever the player plays with. */
import type { Presses } from "../training/input-gate";
import { heldAction, heldAxis, touch, type pollPad } from "./scene-deps";

/** `actions`: what was pressed since the last input (arena-scene.ts). */
export function pressedNow(
  actions: Pick<Presses, "skill" | "dash" | "jump" | "basic">,
  pad: ReturnType<typeof pollPad>,
): Presses {
  const held = touch.enabled
    ? touch.basic
    : heldAction("basic") || !!pad?.held.has("basic");
  return {
    ...actions,
    basic: held || actions.basic,
    basicNow: actions.basic,
    dx: touch.enabled ? touch.dx : heldAxis("left", "right") || (pad?.dx ?? 0),
    dy: touch.enabled ? touch.dy : heldAxis("up", "down") || (pad?.dy ?? 0),
  };
}
