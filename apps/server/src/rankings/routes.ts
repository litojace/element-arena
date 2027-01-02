/**
 * GET /api/rankings (docs/rankings-2-0.md): the signed-in player's counts on
 * every ladder, and their friends' for the Friends boards. Read only.
 */
import type { Express, NextFunction, Request, Response } from "express";
import { AccountError, authorize, type AccountProvider } from "../accounts.js";
import { supabaseRankingStore, type RankingStore } from "./store.js";

export function installRankingRoutes(
  app: Express,
  provider: AccountProvider,
  /** Undefined: Supabase's. Null: none (tests). */
  given?: RankingStore | null,
) {
  const store =
    given === undefined ? supabaseRankingStore() : (given ?? undefined);
  app.get(
    "/api/rankings",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const header = req.get("authorization") ?? "";
        const account = await authorize(
          provider,
          header.startsWith("Bearer ") ? header.slice(7) : "",
        );
        if (!store)
          throw new AccountError(
            503,
            "The server is busy right now. Please try again in a moment.",
            "GET /api/rankings: no SUPABASE_SERVICE_ROLE_KEY, so nothing to count from.",
          );
        res.setHeader("Cache-Control", "no-store");
        res.json(await store.of(account.id));
      } catch (error) {
        next(error);
      }
    },
  );
}
