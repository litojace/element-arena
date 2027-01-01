/**
 * The story state an app is sent (GET /api/story, `StoryState` in
 * progress.ts), checked where it arrives on the client: the world map
 * (apps/client/src/story/world/) reads only what passed this schema.
 * It matches buildStoryState's answer; the test holds the two together
 * (tests/unit/story-state-schema.test.ts).
 */
import { z } from "zod";
import type { StoryState } from "./progress.js";

const stageState = z.object({
  id: z.string().max(32),
  open: z.boolean(),
  stars: z.number().int().min(0).max(7),
  bestSeconds: z.number().nonnegative().nullable(),
  clears: z.number().int().nonnegative(),
  claimed: z.boolean(),
  encore: z.boolean(),
});

const chapterState = z.object({
  id: z.string().max(32),
  open: z.boolean(),
  done: z.boolean(),
  stars: z.number().int().nonnegative(),
  stages: z.array(stageState),
  chests: z.array(
    z.object({ stars: z.number().int().positive(), claimed: z.boolean() }),
  ),
});

export const storyStateSchema = z.object({
  content: z.number().int().nonnegative(),
  chapters: z.array(chapterState),
  // A server from before friendship sends none.
  friends: z
    .array(
      z.object({
        champion: z.string().max(32),
        hearts: z.number().int().min(0).max(7),
      }),
    )
    .default([]),
  needsUpdate: z.array(z.object({ order: z.number().int().positive() })),
  upcoming: z.array(
    z.object({
      order: z.number().int().positive(),
      date: z.string().max(32).nullable(),
    }),
  ),
  anyLevel: z.boolean().optional(),
}) satisfies z.ZodType<StoryState>;
