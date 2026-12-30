/**
 * Pyranda on its belly: one arm goes ahead with the leg of the other side, then
 * both push the floor back and it comes on; then the other two. Told by its
 * pulls, so that nothing slides without a limb that moves it.
 */
import { arm } from "../../../engine/arm-poses";

import type { LegPose } from "../../../engine/legs";
import { between, type Bones } from "../../../engine/skeleton";
import { bump, ease, mix } from "../../../engine/time";
import type { Actor } from "../cast/roof-actors";

/** One pull: when it starts, for how long, and how far the paw got before it,
 *  1 all the way: one that slips gets less. */
export interface Pull {
  at: number;
  long: number;
  reaches: number;
}
/** It reaches out for so long before a pull. */
export const GATHERS = 0.6;
/** On all fours, facing right and laid over by so many degrees: its own "ahead"
 *  is down to the floor, its own "up" is where its head goes. */
export const LAID_OVER = 78;
/** A paw is on the floor at both ends of its way, and over it between. */
const ARMS = {
  armL: { ahead: { upper: 142, fore: 136 }, back: { upper: 82, fore: 96 } },
  armR: { ahead: { upper: 138, fore: 132 }, back: { upper: 76, fore: 92 } },
} as const satisfies Record<string, Record<string, Bones>>;
const PAW_LIFTS = 20;
const HIPS = { legL: { x: 3.4, y: -9.4 }, legR: { x: 1.6, y: -9 } } as const;
/** From its foot's line: pushed out behind, and drawn up under it. */
const FOOT = {
  behind: { x: 6, y: 0.4 },
  under: { x: 6.6, y: -13 },
  lifts: 2.6,
  /** Flat on the floor, as the floor is to one laid over. */
  sole: (-LAID_OVER * Math.PI) / 180,
  onToes: 0.5,
} as const;

interface Limb {
  /** 1 as far ahead as it goes, 0 pushed back. */
  ahead: number;
  /** 1 at its highest, on its way ahead. */
  lifted: number;
}
/** How a limb is at `t` that has a part in these pulls. */
function limbAt(t: number, pulls: readonly Pull[]): Limb {
  let ahead = 0.25,
    lifted = 0;
  for (const { at, long, reaches } of pulls) {
    ahead = mix(ahead, reaches, ease(t, at - GATHERS, at - 0.05));
    ahead = mix(ahead, 0, ease(t, at, at + long));
    lifted += reaches * bump(t, at - GATHERS, at - 0.05);
  }
  return { ahead, lifted };
}
const armAt = (which: keyof typeof ARMS, { ahead, lifted }: Limb) => {
  const { upper, fore } = between(ARMS[which].back, ARMS[which].ahead, ahead);
  return arm(which, { upper, fore: fore + PAW_LIFTS * lifted });
};
const legAt = (leg: "legL" | "legR", { ahead, lifted }: Limb): LegPose => ({
  ...{ leg, hip: HIPS[leg], knee: -1, near: leg === "legR", toes: 1 },
  foot: {
    x: mix(FOOT.behind.x, FOOT.under.x, ahead) - FOOT.lifts * lifted,
    y: mix(FOOT.behind.y, FOOT.under.y, ahead),
  },
  sole: FOOT.sole + FOOT.onToes * (1 - ahead),
});
/** Its limbs give way under it, and lie where they slide to: 1 is flat. */
const SLIDES_TO = 0.4;
const givesWay = ({ ahead, lifted }: Limb, lies: number): Limb => ({
  ahead: mix(ahead, SLIDES_TO, lies),
  lifted,
});
/** The near arm goes with the far leg, and at every other pull the other two. */
export function crawling(
  t: number,
  pulls: readonly Pull[],
  lies = 0,
): Required<Pick<Actor, "arms" | "legs" | "tilt">> {
  const [first, second] = [0, 1].map((odd) =>
    givesWay(
      limbAt(
        t,
        pulls.filter((_, i) => i % 2 === odd),
      ),
      lies,
    ),
  );
  return {
    tilt: LAID_OVER,
    arms: [armAt("armL", second), armAt("armR", first)],
    legs: [legAt("legL", first), legAt("legR", second)],
  };
}
