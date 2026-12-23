/**
 * Story mode's routes (docs/story/04-systems.md, section 2):
 *
 * - GET /api/story?content=<n>  the signed-in player's story state, cut to
 *   what an app carrying story content `n` can draw
 *   (packages/shared/src/story/releases.ts). Without `content`, an app
 *   is taken to know none, and is shown no chapter.
 *
 * There is no route that saves a stage: only the game server decides a
 * stage was won, in the stage's room (service.ts, `recordStage`).
 * While story mode is off (STORY_ENABLED, config.ts) the route answers 404,
 * before it looks at the login, as if it weren't there.
 */
import type { Express, NextFunction, Request, Response } from "express";
import {
  STORY_CONTENT_PARAM,
  storyContentOf,
} from "../../../../packages/shared/src/story/releases.js";
import { authorize, type AccountProvider } from "../accounts.js";
import type { StoryService } from "./service.js";

export function installStoryRoutes(
  app: Express,
  provider: AccountProvider,
  story: StoryService,
) {
  app.get(
    "/api/story",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        if (!story.enabled) return next();
        const header = req.get("authorization") ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        await authorize(provider, token);
        res.setHeader("Cache-Control", "no-store");
        res.json(
          await story.state(
            token,
            storyContentOf(req.query[STORY_CONTENT_PARAM]),
          ),
        );
      } catch (error) {
        next(error);
      }
    },
  );
}
