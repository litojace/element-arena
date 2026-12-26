/**
 * How much the touch controls grow on a screen bigger than a phone's
 * (owner, 22 Dec 2026: phones stay as they are; on an open fold or an iPad
 * the joystick and the skills spread out and get a little bigger). The one
 * place that says so: the battle's controls read it (touch-controls.ts), and
 * any other screen with a joystick or round buttons should too.
 */
export interface ControlGrowth {
  /** Times a phone's size: buttons, joystick, icons and their words. */
  size: number;
  /** Times a phone's gap between buttons (more than `size`: they spread). */
  gap: number;
  /** CSS px the controls stand higher than a phone's. */
  lift: number;
  /** CSS px they stand further in from each side than a phone's. */
  inset: number;
}
/** A phone's controls: nothing added. */
export const PHONE_CONTROLS: ControlGrowth = {
  size: 1,
  gap: 1,
  lift: 0,
  inset: 0,
};
/** The short side (CSS px) growth starts from: over every phone's (440 at most on an iPhone). */
const PHONE_SHORT = 480;
/**
 * The short side it stops at, between an 11 and a 13-inch iPad's: there the
 * farthest buttons are as far as a thumb reaches, and a hand grows no more
 * with the screen.
 */
const LARGE_SHORT = 900;
/**
 * What the largest screen gets. The limit is the thumb, not the screen:
 * docs/mobile-combat-layout.md, "Bigger screens", has the reach in mm.
 */
const LARGE_CONTROLS: ControlGrowth = {
  size: 1.22,
  gap: 1.6,
  lift: 64,
  inset: 4,
};
/**
 * How much of the growth is left where a boss puts its own two buttons on the
 * pad: they stand outside every other, so a pad grown in full would push them
 * past a thumb's reach.
 */
const PAIR_SHARE = 0.5;
/**
 * How far a screen `width` by `height` (CSS px) is from a phone's controls (0)
 * to the largest screen's (1), by its short side. For a screen whose two ends
 * the owner picked themselves (the Plaza's, plaza/plaza.css `--pz-grow`).
 */
export const controlShare = (width: number, height: number) =>
  Math.max(
    0,
    Math.min(
      1,
      (Math.min(width, height) - PHONE_SHORT) / (LARGE_SHORT - PHONE_SHORT),
    ),
  );
/**
 * The growth for a screen `width` by `height` (CSS px): a straight line in
 * its short side, so there is no jump at any size and no device to name. A
 * narrow Split View has a phone's short side, and gets a phone's controls.
 * `pair`: a boss's two buttons are on the pad.
 */
export function controlGrowth(
  width: number,
  height: number,
  pair = false,
): ControlGrowth {
  const share = (pair ? PAIR_SHARE : 1) * controlShare(width, height);
  const at = (key: keyof ControlGrowth) =>
    PHONE_CONTROLS[key] + (LARGE_CONTROLS[key] - PHONE_CONTROLS[key]) * share;
  return {
    size: at("size"),
    gap: at("gap"),
    lift: at("lift"),
    inset: at("inset"),
  };
}
