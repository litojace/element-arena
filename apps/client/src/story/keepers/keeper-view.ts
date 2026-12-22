/**
 * What a chapter writes for its Keeper's phase on screen (story/
 * keeper-phase.ts reads it by the raid's boss): what the boss bar reads
 * while it holds, and, if the phase has them, where the answer arrow points
 * and which pips a circle lights beyond the raiders in it. Everything is
 * read live from the snapshot (`raid.story`), never stored.
 *
 * What the phase paints on the court is a KeeperDrawing (keeper-drawings.ts),
 * apart from this so the HUD's code doesn't carry the effects'.
 */
import type { Snapshot } from "@arena/shared";
import type {
  RaidState,
  RaidWarning,
} from "../../../../../packages/shared/src/raid";
import type { MessageKey } from "../../i18n";

interface Point {
  x: number;
  y: number;
}
/** Where the player stands, and who they are. */
export interface AnswerFrom extends Point {
  id?: string;
}

export interface KeeperView {
  /** The boss bar's title while it holds, with `{title}` ("{title} · HOLDING"). */
  holding: MessageKey;
  /**
   * What the callout says once the phase's last line has been read, or none
   * (then the line stays).
   */
  cue?: (state: Snapshot, myId: string) => string | undefined;
  /**
   * How much of an ally's name plate shows (0–1), for a phase whose court is
   * too full for all of them (their health is in the HUD's corner too).
   * `px`: how much of the court a plate's pixel covers.
   */
  allyPlate?: (state: Snapshot, ally: Point, me: Point, px: number) => number;
  /** Where the answer arrow points from `from` (you), or none. */
  answer?: (
    raid: RaidState,
    from: AnswerFrom,
  ) => { x: number; y: number } | undefined;
  /** Pips lit on a Shared Meteor beyond one for each raider in it. */
  extraPips?: (raid: RaidState, w: RaidWarning) => number;
}
