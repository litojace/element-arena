/**
 * What a chapter writes for its Keeper's phase on screen (story/
 * keeper-phase.ts reads it by the raid's boss): what the boss bar reads
 * while it holds, and, if the phase has them, where the answer arrow points,
 * what the camera keeps in view and which pips a circle lights beyond the raiders in it. Everything is
 * read live from the snapshot (`raid.story`), never stored.
 *
 * What the phase paints on the court is a KeeperDrawing (keeper-drawings.ts),
 * apart from this so the HUD's code doesn't carry the effects'.
 */
import type {
  RaidState,
  RaidWarning,
} from "../../../../../packages/shared/src/raid";
import type { MessageKey } from "../../i18n";
import type { RaidStage } from "../../raid-camera";

/** A part of the court (raid-camera.ts, RaidStage). */
export type StageBox = Omit<RaidStage, "tag">;

export interface KeeperView {
  /** The boss bar's title while it holds, with `{title}` ("{title} · HOLDING"). */
  holding: MessageKey;
  /** Where the answer arrow points from `from`, or none. */
  answer?: (
    raid: RaidState,
    from: { x: number; y: number },
  ) => { x: number; y: number } | undefined;
  /** What a phone's camera holds in view while it lasts, whole (world px), or none. */
  stage?: StageBox;
  /** Pips lit on a Shared Meteor beyond one for each raider in it. */
  extraPips?: (raid: RaidState, w: RaidWarning) => number;
}
