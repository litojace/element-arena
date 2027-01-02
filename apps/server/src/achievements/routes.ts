/**
 * The achievements' routes (docs/achievements-server.md):
 *
 * - GET  /api/achievements        how far the player is;
 * - POST /api/achievements/claim  {refs} or {all: true}: checks and pays each, once.
 *
 * The database counts, checks and pays. These check shapes, keep the secrets
 * a player hasn't found, log, and tell the player's open games what changed.
 */
import type { Express, NextFunction, Request, Response } from "express";
import {
  achievementClaimSchema,
  achievementClaimedSchema,
  achievementStateSchema,
} from "../../../../packages/shared/src/achievements/api.js";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import { AccountError, authorize, type AccountProvider } from "../accounts.js";
import {
  achievementPlan,
  CATALOGUE,
  type AchievementCatalogue,
} from "./plan.js";
import { shownReceipts, shownState } from "./state.js";
import type { AchievementStore } from "./store.js";

export interface AchievementHooks {
  /** A claim paid something: the account's coins and things changed. */
  onPlayerChanged(accountId: string): void;
  log(event: string, details: Record<string, unknown>): void;
}

export function installAchievementRoutes(
  app: Express,
  provider: AccountProvider,
  store: AchievementStore | undefined,
  hooks: AchievementHooks,
  catalogue: AchievementCatalogue = CATALOGUE,
) {
  const plan = achievementPlan(catalogue);
  const route =
    (
      action: (
        req: Request,
        res: Response,
        account: Account,
        store: AchievementStore,
      ) => Promise<void>,
    ) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const header = req.get("authorization") ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        const account = await authorize(provider, token);
        if (!store)
          throw new AccountError(503, "Achievements aren't ready yet.");
        res.setHeader("Cache-Control", "no-store");
        await action(req, res, account, store);
      } catch (error) {
        next(error);
      }
    };

  app.get(
    "/api/achievements",
    route(async (_req, res, account, db) => {
      const standing = await db.standing(account.id, plan);
      res.json(achievementStateSchema.parse(shownState(standing, catalogue)));
    }),
  );
  app.post(
    "/api/achievements/claim",
    route(async (req, res, account, db) => {
      const asked = achievementClaimSchema.parse(req.body);
      const refs = "refs" in asked ? asked.refs : null;
      const answer = await db.claim(account.id, refs, plan);
      const paid = answer.claims.filter((c) => c.outcome === "paid");
      const stuck = answer.claims.filter((c) => c.outcome === "unavailable");
      // What was paid, or can't be (no account: the claim's own row says who).
      if (paid.length || stuck.length)
        hooks.log("arena-achievement-claim", {
          paid: paid.map((c) => c.ref),
          coins: answer.coins,
          ...(stuck.length ? { unavailable: stuck.map((c) => c.ref) } : {}),
        });
      if (paid.length) hooks.onPlayerChanged(account.id);
      res.json(
        achievementClaimedSchema.parse({
          ...answer,
          claims: shownReceipts(answer.claims, catalogue),
          state: shownState(answer.state, catalogue),
        }),
      );
    }),
  );
}
