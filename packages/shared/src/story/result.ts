/**
 * A story stage's result as the server tells the player's game
 * (`story-result`, apps/server/src/story/story-finish.ts), here so the
 * server and the client read one shape.
 */
import type { StoryStageRecorded } from "./rewards.js";

/**
 * Where the stage's result stands: fighting; lost (nothing is saved); won
 * and waiting to be saved, being saved, saved (with what the database
 * paid), or not saved.
 */
export type StoryRunStatus =
  | "fighting"
  | "lost"
  | "won"
  | "saving"
  | "saved"
  | "unavailable";

/** What the player's game is sent when a stage's result is known. */
export interface StoryResultMessage {
  stageId: string;
  encore: boolean;
  status: StoryRunStatus;
  /** The stars this fight earned. */
  stars: number;
  seconds: number;
  /** The database's answer for a saved win: the stage's stars now, and what was paid. */
  recorded?: StoryStageRecorded;
}
