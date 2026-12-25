import { ease, type Move } from "./champion-moves";

/**
 * Beaten but fine, for the end of a lost match: the head sinks, the ears
 * and arms hang, and a slow breath goes on. The same for every champion;
 * the face is the one it makes when hit (expression.ts).
 */
export const beatenMove: Move = (s) => {
  const down = ease(s.t, 0, 0.5);
  s.p.head.y += (6 + s.sway(1.6) * 0.8) * down;
  s.p.head.rotation = -0.07 * down;
  s.p.ears.y += 3 * down;
  s.p.armL.rotation = -0.12 * down;
  s.p.armR.rotation = 0.12 * down;
  s.p.tail.rotation = 0.35 * down;
  s.squash(1 + 0.03 * down, 1 - 0.05 * down);
};
