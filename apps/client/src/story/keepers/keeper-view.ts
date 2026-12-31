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
import type { Snapshot } from "@arena/shared";
import type {
  RaidState,
  RaidWarning,
} from "../../../../../packages/shared/src/raid";
import type { MessageKey } from "../../i18n";
import type { RaidStage } from "../../raid-camera";

/** A part of the court (raid-camera.ts, RaidStage). */
export type StageBox = Omit<RaidStage, "tag">;

interface Point {
  x: number;
  y: number;
}
/** Where the player stands, and who they are. */
export interface AnswerFrom extends Point {
  id?: string;
}

/** Where a name plate's fighter and you are drawn on the court. */
export interface PlateSpot {
  fighter: Point;
  /** You, unless the plate is your own. */
  me?: Point;
  /** How much of the court a pixel of a plate covers. */
  px: number;
}

export interface KeeperView {
  /** The boss bar's title while it holds, with `{title}` ("{title} · HOLDING"). */
  holding: MessageKey;
  /** The title it has instead once the phase's worst is over, still holding. */
  settled?: { title: MessageKey; when: (raid: RaidState) => boolean };
  /**
   * What the callout says once the phase's last line has been read, or none
   * (then the line stays).
   */
  cue?: (state: Snapshot, myId: string) => string | undefined;
  /** What can't wait for that line to be read: said at once, over it. */
  urgent?: (raid: RaidState) => string | undefined;
  /**
   * How far over the Keeper's feet the phase draws what players must read
   * (px): a phone's camera keeps it below the HUD while you still fit.
   */
  headroom?: (raid: RaidState) => number | undefined;
  /** How much of a fighter's name plate shows (0 to 1; none: all of it). */
  plate?: (state: Snapshot, id: string, on: PlateSpot) => number | undefined;
  /** Whether a fighter's name plate shows under their feet, not over their head. */
  plateBelow?: (state: Snapshot, id: string, on: PlateSpot) => boolean;
  /**
   * How long the court stays in view once the phase is won, before the
   * results (ms), for a last moment worth seeing (battle/knockout-pause.ts).
   */
  ending?: number;
  /** Where the answer arrow points from `from` (you), or none. */
  answer?: (
    raid: RaidState,
    from: AnswerFrom,
  ) => { x: number; y: number } | undefined;
  /** What a phone's camera holds in view while it lasts, whole (world px), or none. */
  stage?: StageBox;
  /** Pips lit on a Shared Meteor beyond one for each raider in it. */
  extraPips?: (raid: RaidState, w: RaidWarning) => number;
}
