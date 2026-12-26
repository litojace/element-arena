/**
 * Story mode's routes (docs/story/04-systems.md, section 2):
 *
 * - GET /api/story?content=<n>  the signed-in player's story state, cut to
 *   what an app carrying story content `n` can draw
 *   (packages/shared/src/story/releases.ts). Without `content`, an app
 *   is taken to know none, and is shown no chapter.
 * - GET /api/story/stamps?player=<id>  the chapter stamps on a player's
 *   card: yours, or a friend's (the database refuses anyone else).
 *
 * There is no route that saves a stage: only the game server decides a
 * stage was won, in the stage's room (service.ts, `recordStage`).
 * While story mode is off (STORY_ENABLED, config.ts) both answer 404,
 * before they look at the login, as if they weren't there.
 */
import type { Express, NextFunction, Request, Response } from "express";
import { z } from "zod";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import {
  STORY_CONTENT_PARAM,
  storyContentOf,
} from "../../../../packages/shared/src/story/releases.js";
import { AccountError, authorize, type AccountProvider } from "../accounts.js";
import type { StoryService } from "./service.js";

const stampsQuery = z.object({ player: z.string().uuid().optional() });

export function installStoryRoutes(
  app: Express,
  provider: AccountProvider,
  story: StoryService,
) {
  /** A signed-in read, missing (404) while story mode is off. */
  const read = (
    path: string,
    answer: (req: Request, token: string, account: Account) => Promise<unknown>,
  ) =>
    app.get(path, async (req: Request, res: Response, next: NextFunction) => {
      try {
        if (!story.enabled) return next();
        const header = req.get("authorization") ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        const account = await authorize(provider, token);
        res.setHeader("Cache-Control", "no-store");
        res.json(await answer(req, token, account));
      } catch (error) {
        next(error);
      }
    });

  read("/api/story", (req, token) =>
    story.state(token, storyContentOf(req.query[STORY_CONTENT_PARAM])),
  );
  read("/api/story/stamps", async (req, _token, account) => {
    const query = stampsQuery.safeParse(req.query);
    if (!query.success) throw new AccountError(400, "Invalid player.");
    return {
      stamps: await story.stamps(account.id, query.data.player ?? account.id),
    };
  });
}
