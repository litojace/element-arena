/**
 * Pyranda on its belly: one arm goes ahead with the leg of the other side, then
 * both push the floor back and it comes on; then the other two. Told by when
 * each pull starts, so that nothing slides without a limb that moves it.
 */
import { arm } from "../../../engine/arm-poses";

import type { LegPose } from "../../../engine/legs";
import { between, type Bones } from "../../../engine/skeleton";
import { bump, ease, mix } from "../../../engine/time";
import type { Actor } from "../cast/roof-actors";

/** It gathers itself so long before a pull, and pulls so long. */
export const PULL = { gathers: 0.4, long: 0.55 } as const;
/** On all fours, facing right and laid over by so many degrees: its own "ahead"
 *  is down to the floor, its own "up" is where its head goes. */
export const LAID_OVER = 78;
/** A paw is on the floor at both ends of its way, and over it between. */
const ARMS = {
  armL: { ahead: { upper: 128, fore: 100 }, back: { upper: 68, fore: 92 } },
  armR: { ahead: { upper: 122, fore: 98 }, back: { upper: 58, fore: 86 } },
} as const satisfies Record<string, Record<string, Bones>>;
const PAW_LIFTS = 34;
const HIPS = { legL: { x: 3.4, y: -9.4 }, legR: { x: 1.6, y: -9 } } as const;
/** From its foot's line: pushed out behind, and drawn up under it. */
const FOOT = {
  behind: { x: 10.4, y: -3.4 },
  under: { x: 10.8, y: -11.4 },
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
function limbAt(t: number, pulls: readonly number[]): Limb {
  let ahead = 0.25,
    lifted = 0;
  for (const at of pulls) {
    ahead = mix(ahead, 1, ease(t, at - PULL.gathers, at));
    ahead = mix(ahead, 0, ease(t, at, at + PULL.long));
    lifted += bump(t, at - PULL.gathers, at);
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
/** The far arm goes with the near leg, at every other pull. */
export function crawling(
  t: number,
  pulls: readonly number[],
): Required<Pick<Actor, "arms" | "legs" | "tilt">> {
  const [first, second] = [0, 1].map((odd) =>
    limbAt(
      t,
      pulls.filter((_, i) => i % 2 === odd),
    ),
  );
  return {
    tilt: LAID_OVER,
    arms: [armAt("armL", second), armAt("armR", first)],
    legs: [legAt("legL", first), legAt("legR", second)],
  };
}
