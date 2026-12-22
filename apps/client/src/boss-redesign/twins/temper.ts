// The Storm Twins' anger, chapter by chapter.
import type { TwinCue, TwinPose } from "../../boss-vector-twins";

export interface TwinTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: TwinPose, cue: TwinCue): void;
}
