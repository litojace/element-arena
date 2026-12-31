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
/** A tablet's: a hand grows no more with the screen. */
const TABLET_CONTROLS: ControlGrowth = {
  size: 1.35,
  gap: 1.1,
  lift: 88,
  inset: 30,
};
/** The short side (CSS px) growth starts from: over every phone's (440 at most on an iPhone). */
const PHONE_SHORT = 480;
/**
 * What a screen gets at each short side (CSS px), with a straight line between
 * two: nothing over a phone's up to PHONE_SHORT, then an open fold's, then a
 * tablet's, where it stops, for a hand grows no more with the screen. A fold
 * has its own numbers: as many px as a small tablet, but its glass is only
 * some 150 mm wide, and both hands' controls share it. The limit is the
 * thumb: docs/mobile-combat-layout.md, "Bigger screens", has the reach in mm.
 * `wholeCourt` is for a fight that shows its whole court there (a raid): the
 * court's corners lie under the controls, and a bigger, higher pad would hide
 * what a raider must see or stand on (tests/visual/raid-pad-clear.spec.ts).
 */
const GROWTH_STOPS: readonly {
  short: number;
  growth: ControlGrowth;
  wholeCourt: ControlGrowth;
}[] = [
  { short: PHONE_SHORT, growth: PHONE_CONTROLS, wholeCourt: PHONE_CONTROLS },
  {
    short: 700,
    growth: { size: 1.22, gap: 1, lift: 50, inset: 14 },
    wholeCourt: { size: 1.14, gap: 1, lift: 0, inset: 14 },
  },
  {
    short: 744,
    growth: TABLET_CONTROLS,
    wholeCourt: { size: 1.14, gap: 1, lift: 0, inset: 14 },
  },
  {
    short: 820,
    growth: TABLET_CONTROLS,
    wholeCourt: { size: 1.2, gap: 1, lift: 0, inset: 26 },
  },
  {
    short: 1000,
    growth: TABLET_CONTROLS,
    wholeCourt: { size: 1.3, gap: 1, lift: 20, inset: 30 },
  },
];
/** The short side (CSS px) the Plaza's controls stop growing at. */
const PLAZA_LARGE_SHORT = 900;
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
      (Math.min(width, height) - PHONE_SHORT) /
        (PLAZA_LARGE_SHORT - PHONE_SHORT),
    ),
  );
/** `share` of the way from one growth to another. */
function between(
  from: ControlGrowth,
  to: ControlGrowth,
  share: number,
): ControlGrowth {
  const at = (key: keyof ControlGrowth) =>
    from[key] + (to[key] - from[key]) * share;
  return {
    size: at("size"),
    gap: at("gap"),
    lift: at("lift"),
    inset: at("inset"),
  };
}
/**
 * The growth for a screen `width` by `height` (CSS px), from its short side
 * alone: no jump at any size and no device to name. A narrow Split View has a
 * phone's short side, and gets a phone's controls. `wholeCourt`: the fight
 * shows its whole court (GROWTH_STOPS).
 */
export function controlGrowth(
  width: number,
  height: number,
  wholeCourt = false,
): ControlGrowth {
  const pad = wholeCourt ? "wholeCourt" : "growth",
    short = Math.min(width, height),
    next = GROWTH_STOPS.findIndex((stop) => short < stop.short);
  if (next === 0) return PHONE_CONTROLS;
  if (next < 0) return GROWTH_STOPS[GROWTH_STOPS.length - 1][pad];
  const from = GROWTH_STOPS[next - 1],
    to = GROWTH_STOPS[next];
  return between(
    from[pad],
    to[pad],
    (short - from.short) / (to.short - from.short),
  );
}
