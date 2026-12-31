/**
 * One friendly wave for everyone, drawn from the shape alone
 * (AnimationPose.noEffects): a shadow that says hi in a story comic. A
 * champion's own entrance won't do there: one hides, one flies off, and
 * none of them has to look like waving.
 */
import { ease, type Move } from "./champion-moves";

/** Radians an arm is raised, and how far it swings to each side of that. */
const RAISED = 1.9;
const SWING = 0.45;
/** Radians the whole of it leans with each swing. */
const LEAN = 0.11;
/** Back and forth about one and a half times a second. */
const SPEED = 9.5;

export const plainWave: Move = (s) => {
  const up = ease(s.t, 0, 0.25);
  const swing = s.sway(SPEED) * up;
  s.p.armR.rotation = -(RAISED * up + SWING * swing);
  // The rest of it sways along: some arms are small, and Tidefin's holds a
  // blade.
  s.p.ears.rotation += 0.05 * swing;
  s.spin(LEAN * swing);
};
