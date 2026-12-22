// Lumiwick's anger, chapter by chapter.
import type { LumiCue, LumiPose } from "../../boss-lumiwick";

export interface LumiTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: LumiPose, cue: LumiCue): void;
}
