/**
 * A story stage's result as the server tells the player's game
 * (`story-result`, apps/server/src/story/story-finish.ts), here so the
 * server and the client read one shape, and the client checks what it is
 * sent against it (story/story-results.ts).
 */
import { z } from "zod";
import { storyStageRecordedSchema } from "./rewards.js";

/**
 * Where the stage's result stands: fighting; lost (nothing is saved); won
 * and waiting to be saved, being saved, saved (with what the database
 * paid), or not saved.
 */
export const storyRunStatusSchema = z.enum([
  "fighting",
  "lost",
  "won",
  "saving",
  "saved",
  "unavailable",
]);
export type StoryRunStatus = z.infer<typeof storyRunStatusSchema>;

/** What the player's game is sent when a stage's result is known. */
export const storyResultMessageSchema = z
  .object({
    stageId: z.string().max(32),
    encore: z.boolean(),
    status: storyRunStatusSchema,
    /** The stars this fight earned (bits: 0b001 the clear, then goals 2 and 3). */
    stars: z.number().int().min(0).max(7),
    seconds: z.number().nonnegative(),
    /** The database's answer for a saved win: the stage's stars now, and what was paid. */
    recorded: storyStageRecordedSchema.optional(),
  })
  .strict();
export type StoryResultMessage = z.infer<typeof storyResultMessageSchema>;
