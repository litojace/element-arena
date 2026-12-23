/**
 * What each Keeper's phase paints on the court, by its raid boss id: drawn
 * every frame of a story raid through the effects engine (fx-engine.ts),
 * from the snapshot and the scene's clock alone. A chapter adds its
 * Keeper's own effects file beside this one and one line here.
 */
import type { Snapshot } from "@arena/shared";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import type { Fx } from "../../fx-engine";
import { drawKeeperDust } from "./cragmuff-dust-fx";
import { drawGrayIsAColor } from "./prismell-fx";
import { drawOneBeat } from "./storm-twins-fx";
import { drawPlaceToLand } from "./lumiwick-fx";
import { drawRescue } from "./tidelotl-fx";

/**
 * The phase's drawing this frame. `clock` is the scene's time (s); `low`:
 * Low graphics; `reduced`: Reduce motion.
 */
export type KeeperDrawing = (
  fx: Fx,
  state: Snapshot,
  clock: number,
  low: boolean,
  reduced: boolean,
) => void;

const KEEPER_DRAWINGS: Partial<Record<RaidBossId, KeeperDrawing>> = {
  grumblecrag: drawKeeperDust,
  "storm-twins": drawOneBeat,
  emberwing: drawPlaceToLand,
  tidewyrm: drawRescue,
  prismatail: drawGrayIsAColor,
};

/** A story raid's drawing, for its Keeper (nothing for one without). */
export const drawKeeperPhase: KeeperDrawing = (fx, state, ...rest) =>
  state.raid && KEEPER_DRAWINGS[state.raid.boss]?.(fx, state, ...rest);
