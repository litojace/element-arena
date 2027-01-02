// How each beaten boss rests in a raid's results, where that isn't how the
// fight leaves it: what its rig is asked for, and how it holds itself.
// A fight never sees any of it.
import type { CragmuffPose } from "../../../apps/client/src/boss-cragmuff";
import type { InkPose } from "../../../apps/client/src/boss-inkpurr";
import type { LumiPose } from "../../../apps/client/src/boss-lumiwick";
import type { LotlPose } from "../../../apps/client/src/boss-tidelotl";
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";

type Boss = keyof BossDesigns;
interface Rest<Pose> {
  /** Down for good as the fight has it, or only tired: it keeps its colors. */
  down: boolean;
  /** What its rig is told besides. */
  cue?: object;
  pose?: Partial<Pose>;
}
const DOWN: Rest<object> = { down: true };
/** How each boss rests, if not as the fight leaves it. */
const RESTS: {
  grumblecrag: Rest<CragmuffPose>;
  tidewyrm: Rest<LotlPose>;
  gloomshade: Rest<InkPose>;
  emberwing: Rest<LumiPose>;
} = {
  // Flat on his belly: the fight leaves him half seated.
  grumblecrag: { down: true, pose: { sit: 0, flop: 1, foldF: 1, foldB: 1 } },
  // Under its bucket, as the fight leaves it, on a dry floor.
  tidewyrm: { down: true, cue: { wet: () => false } },
  // Slumped over the rim, worn out: its lid over one eye, a paw hanging down.
  gloomshade: {
    down: false,
    cue: { flicker: false },
    pose: {
      brot: 0.36,
      // The pot itself stands level.
      tilt: -0.125,
      ears: 0,
      look: "closed",
      mouth: "flat",
      al: "slump",
      ar: "rest",
      tail: -1.2,
      lid: { x: 20, y: 30, turn: 0.36, over: true },
    },
  },
  // Folded down on itself, as the fight leaves it, but keeping its colors.
  emberwing: {
    down: false,
    pose: { crumple: 1, h: 56, sy: 0.7, sx: 1, brot: 0, lean: 0, pitch: 0 },
  },
};
const restOf = (boss: Boss): Rest<object> =>
  (RESTS as Partial<Record<Boss, Rest<object>>>)[boss] ?? DOWN;

/** Seconds into its defeat: down, and past any last move. */
const PAST = 9;
/** What its rig is told when it rests beaten. */
export const restingCue = (boss: Boss) => ({
  ...(restOf(boss).down ? { dead: true, deathAge: PAST, deadAge: PAST } : {}),
  ...restOf(boss).cue,
});

interface Settles {
  settle(pose: object, cue: object): void;
}
/** From here on the boss is drawn at rest, beaten. */
export function layToRest(boss: Boss) {
  const { pose: rested } = restOf(boss);
  // Held as the fight holds it: the design serves as it is.
  if (!rested) return;
  const design = bossRedesignOf(boss) as unknown as {
      build: { temper?: Settles };
    },
    { temper } = design.build;
  if (!temper) throw Error(`${boss}: a design without a temper`);
  useBossRedesign(boss, {
    ...design,
    build: {
      ...design.build,
      temper: {
        ...temper,
        settle(pose: object, cue: object) {
          temper.settle(pose, cue);
          Object.assign(pose, rested);
        },
      },
    },
  } as unknown as BossDesigns[Boss]);
}
