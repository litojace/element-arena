/** A controller in one of the training's own panels (the skip question, the
 *  orbs' facts), where the fight's buttons answer nothing. */
import { firstPad } from "../gamepad";

/** The buttons a panel listens to (browsers' "standard" mapping). */
export const PAD = { A: 0, B: 1, LEFT: 14, RIGHT: 15 } as const;
const HEARD: readonly number[] = Object.values(PAD);

/** Calls `onPress` with each button as it goes down, until the returned
 *  function is called. One that is down already counts once it is let go. */
export function watchPad(onPress: (button: number) => void): () => void {
  let frame = 0,
    before: ReadonlySet<number> = new Set(HEARD);
  const poll = () => {
    frame = requestAnimationFrame(poll);
    const pad = firstPad();
    if (!pad) return;
    const now = new Set(HEARD.filter((i) => pad.buttons[i]?.pressed)),
      fresh = [...now].filter((i) => !before.has(i));
    before = now;
    fresh.forEach(onPress);
  };
  poll();
  return () => cancelAnimationFrame(frame);
}
