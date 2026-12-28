// How each beaten boss rests in a raid's results, where that isn't how the
// fight leaves it: what its rig is asked for, how it holds itself, and the
// pieces drawn for this picture alone. A fight never sees any of it.
import type { CragmuffPose } from "../../../apps/client/src/boss-cragmuff";
import type { InkPose } from "../../../apps/client/src/boss-inkpurr";
import type { LumiPose } from "../../../apps/client/src/boss-lumiwick";
import type { PrismellPose } from "../../../apps/client/src/boss-prismell";
import type { LotlPose } from "../../../apps/client/src/boss-tidelotl";
import {
  MOLTEN,
  NIGHT,
} from "../../../apps/client/src/boss-redesign/inkpurr/palette";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import { LANTERN } from "../../../apps/client/src/boss-redesign/lumiwick/palette";
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import type { BUILD } from "../../../apps/client/src/boss-redesign/prismell/build";
import { paintPeekingCat } from "./peek-inkpurr";
import { paintPeekingLantern } from "./peek-lumiwick";
import {
  SUNK,
  VIEW,
  faded,
  feelerIn,
  headOut,
  bodyOut,
  paintSleepyEyes,
} from "./peek-prismell";

type Boss = keyof BossDesigns;
interface Rest<Pose> {
  /** Down for good as the fight has it, or only tired: it keeps its colors. */
  down: boolean;
  /** What its rig is told besides. */
  cue?: object;
  pose?: Partial<Pose>;
  /** Parts of its skeleton that hang elsewhere. */
  build?(build: object): object;
  /** Pieces drawn anew, by name; `painted` is how the fight draws one. */
  pieces?(
    gilded: boolean,
    painted: (name: string) => PieceSpec["paint"],
  ): Record<string, Partial<PieceSpec>>;
}
const DOWN: Rest<object> = { down: true };
const RESTS: {
  grumblecrag: Rest<CragmuffPose>;
  tidewyrm: Rest<LotlPose>;
  gloomshade: Rest<InkPose>;
  prismatail: Rest<PrismellPose>;
  emberwing: Rest<LumiPose>;
} = {
  // Flat on his belly: the fight leaves him half seated.
  grumblecrag: { down: true, pose: { sit: 0, flop: 1, foldF: 1, foldB: 1 } },
  // Flat on hers, on a dry floor: the fight has her standing in the water.
  tidewyrm: {
    down: true,
    cue: { wet: () => false },
    pose: {
      h: 10,
      sy: 0.88,
      sx: 1.08,
      legF: "splay",
      legB: "splay",
      expr: "closed",
      mouth: "smile",
    },
  },
  // Melted, but for its ears and its sleepy eyes.
  gloomshade: {
    down: false,
    cue: { flicker: false },
    pose: { melt: 0.42 },
    pieces: (gilded) => ({
      melt_1: {
        box: [-160, -140, 160, 60],
        paint: (c) => paintPeekingCat(c, gilded ? MOLTEN : NIGHT),
      },
    }),
  },
  // Half back in its shell, whose light is only just coming back.
  prismatail: {
    down: true,
    pose: {
      ...SUNK,
      tuck: 0,
      dim: 0,
      alpha: 1,
      lift: 0,
      srot: 0.03,
      look: "idle",
      mouth: "flat",
      antLen: 0.8,
      antL: -0.3,
      antR: 0.5,
    },
    build: (build) => feelerIn(build as typeof BUILD),
    pieces: (_, painted) => ({
      [`neck_${VIEW}`]: { paint: bodyOut(painted(`neck_${VIEW}`)) },
      [`eyes_${VIEW}_idle`]: { paint: headOut(paintSleepyEyes) },
      ...Object.fromEntries(
        [`head_${VIEW}`, `mouth_${VIEW}_flat`].map((name) => [
          name,
          { paint: headOut(painted(name)) },
        ]),
      ),
      ...Object.fromEntries(
        [`shell_${VIEW}_calm`, `shell_${VIEW}_gilded`, "heart_shut"].map(
          (name) => [name, { paint: faded(painted(name)) }],
        ),
      ),
    }),
  },
  // Folded down on itself, the lid lifted to look out.
  emberwing: {
    down: false,
    pose: { crumple: 1, h: 56, sy: 0.7, sx: 1, brot: 0, lean: 0, pitch: 0 },
    pieces: () => ({
      crumple: {
        box: [-100, -112, 100, 44],
        paint: (c) => paintPeekingLantern(c, LANTERN),
      },
    }),
  },
};
/** Designs that rest otherwise than their boss does above, by `<boss>-<design>`. */
const OWN_RESTS: Record<string, Rest<object>> = {
  // As the fight leaves it: curled up in the dark ball, its sunglasses on that.
  "prismatail-disco": DOWN,
  // Slumped over the rim, worn out: its lid over one eye, a paw hanging down.
  "gloomshade-pot": {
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
  } satisfies Rest<InkPose>,
};
const restOf = (boss: Boss): Rest<object> =>
  OWN_RESTS[`${boss}-${bossRedesignOf(boss)?.name}`] ??
  (RESTS as Partial<Record<Boss, Rest<object>>>)[boss] ??
  DOWN;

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
export function layToRest(boss: Boss, gilded: boolean) {
  const rest = restOf(boss);
  if (rest === DOWN) return;
  const design = bossRedesignOf(boss) as unknown as {
      build: { temper?: Settles };
      pieces(...asked: unknown[]): PieceSpec[];
    },
    { temper } = design.build;
  if (!temper) throw Error(`${boss}: a design without a temper`);
  useBossRedesign(boss, {
    ...design,
    pieces: (...asked: unknown[]) => {
      const pieces = design.pieces(...asked),
        painted = (name: string) => {
          const piece = pieces.find((p) => p.name === name);
          if (!piece) throw Error(`${boss}: no piece "${name}" to draw anew`);
          return piece.paint;
        },
        drawn = rest.pieces?.(gilded, painted) ?? {};
      Object.keys(drawn).forEach(painted);
      return pieces.map((p) => ({ ...p, ...drawn[p.name] }));
    },
    build: {
      ...(rest.build?.(design.build) ?? design.build),
      temper: {
        ...temper,
        settle(pose: object, cue: object) {
          temper.settle(pose, cue);
          Object.assign(pose, rest.pose);
        },
      },
    },
  } as unknown as BossDesigns[Boss]);
}
