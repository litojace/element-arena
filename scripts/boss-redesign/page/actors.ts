// The bosses whose moves can be drawn as film strips: their moves, and how
// the battle's own rig shows one at a moment.
import type Phaser from "phaser";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { paintCragmuff } from "../../../apps/client/src/boss-cragmuff-rig";
import { paintInkpurr } from "../../../apps/client/src/boss-inkpurr-rig";
import { paintTidelotl } from "../../../apps/client/src/boss-tidelotl-rig";
import { paintLumiwick } from "../../../apps/client/src/boss-lumiwick-rig";
import { paintPrismell } from "../../../apps/client/src/boss-prismell-rig";
import { paintSnoozaku } from "../../../apps/client/src/boss-snoozaku-rig";
import { paintVectorTwin } from "../../../apps/client/src/boss-vector-twins-rig";
import * as cragmuff from "./cragmuff-moves";
import * as inkpurr from "./inkpurr-moves";
import * as lumiwick from "./lumiwick-moves";
import * as prismell from "./prismell-moves";
import * as snoozaku from "./snoozaku-moves";
import * as tidelotl from "./tidelotl-moves";
import * as twins from "./twins-moves";
import type { Move } from "./moves";

/** Where it is and in what form, whatever its move. */
export interface Stance {
  x: number;
  y: number;
  angle: number;
  /** Seconds on the battle's clock. */
  time: number;
  phase: 1 | 2 | 3;
  gilded: boolean;
  ascendant: boolean;
}
export interface Actor {
  /** From its place on the battle's floor down to its feet. */
  feet: number;
  moves: Record<string, Move<unknown>>;
  show(g: Phaser.GameObjects.Graphics, stance: Stance, cue: object): void;
}
export const ACTORS: Partial<Record<RaidBossId, Actor>> = {
  grumblecrag: {
    feet: 51,
    moves: cragmuff.MOVES,
    show: (g, { ascendant, ...stance }, cue) =>
      paintCragmuff(g, {
        ...cragmuff.AT_REST,
        ...stance,
        exposed: stance.phase === 3,
        look: ascendant ? "ascendant" : "raid",
        ...cue,
      }),
  },
  tidewyrm: {
    feet: 0,
    moves: tidelotl.MOVES,
    show: (g, { time, ascendant, ...stance }, cue) =>
      paintTidelotl(g, {
        ...tidelotl.AT_REST,
        ...stance,
        clock: time,
        look: ascendant ? "ascendant" : "raid",
        ...cue,
      }),
  },
  gloomshade: {
    feet: 0,
    moves: inkpurr.MOVES,
    show: (g, { time, ...stance }, cue) =>
      paintInkpurr(g, "strip", {
        ...inkpurr.AT_REST,
        ...stance,
        clock: time,
        ...cue,
      }),
  },
  somnara: {
    feet: 26,
    moves: snoozaku.MOVES,
    show: (g, stance, cue) =>
      paintSnoozaku(g, { ...snoozaku.AT_REST, ...stance, ...cue }),
  },
  prismatail: {
    feet: 0,
    moves: prismell.MOVES,
    show: (g, { time, speed, ...stance }, cue) =>
      paintPrismell(g, {
        ...prismell.AT_REST,
        ...stance,
        clock: time,
        walk: Math.min(1, (speed ?? 0) / 60),
        ...cue,
      }),
  },
  emberwing: {
    feet: 0,
    moves: lumiwick.MOVES,
    show: (g, { time, ...stance }, cue) =>
      paintLumiwick(g, {
        ...lumiwick.AT_REST,
        ...stance,
        clock: time,
        ...cue,
      }),
  },
  "storm-twins": {
    feet: 0,
    moves: twins.MOVES,
    show(g, { time, x, ...stance }, cue) {
      for (const twin of [0, 1] as const)
        paintVectorTwin(g, {
          ...twins.AT_REST,
          ...stance,
          twin,
          x: x + (twin ? twins.APART : -twins.APART),
          clock: time,
          ...cue,
        });
    },
  },
};
/** A boss's actor, or an error that names those there are. */
export function actorOf(boss: RaidBossId): Actor {
  const actor = ACTORS[boss];
  if (!actor)
    throw Error(`no moves for "${boss}": one of ${Object.keys(ACTORS)}`);
  return actor;
}
