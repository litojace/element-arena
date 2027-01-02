/** The achievements as the server uses them: the routes, and the counting. */
import type { Express } from "express";
import type { ActivityReceipt } from "../../../../packages/shared/src/shop.js";
import type { AccountProvider } from "../accounts.js";
import { catchDeeds, fightDeeds, type DeedReceipt } from "./deeds.js";
import { installAchievementRoutes, type AchievementHooks } from "./routes.js";
import { achievementPlan } from "./plan.js";
import { supabaseAchievementStore, type AchievementStore } from "./store.js";

export function createAchievements(
  app: Express,
  provider: AccountProvider,
  /** Undefined: Supabase's. Null: none. */
  given: AchievementStore | null | undefined,
  hooks: AchievementHooks,
) {
  const store =
    given === undefined ? supabaseAchievementStore() : (given ?? undefined);
  installAchievementRoutes(app, provider, store, hooks);
  const plan = achievementPlan();
  const reason = (error: unknown) =>
    error instanceof Error ? error.message : String(error);
  /** Counts what just ended. Nothing waits for it, and nothing fails with it. */
  function count(receipt: DeedReceipt | null) {
    if (!store || !receipt?.players.length) return;
    store.count(receipt).catch((error: unknown) =>
      hooks.log("arena-deeds-uncounted", {
        receipt: receipt.id,
        error: reason(error),
      }),
    );
  }
  return {
    /**
     * How many medals and gifts wait for the player, for the Lobby. Undefined
     * when it can't be told: what it goes out with never fails for it.
     */
    async waiting(accountId: string) {
      if (!store) return undefined;
      try {
        const { done, claimed } = await store.standing(accountId, plan);
        return done.length - claimed.length;
      } catch (error) {
        hooks.log("arena-achievements-uncounted", { error: reason(error) });
        return undefined;
      }
    },
    /** A match or a raid ended. */
    fought: (receipt: ActivityReceipt) => count(fightDeeds(receipt)),
    /** Something happened in the Plaza: a catch may count. */
    caught: (accountId: string, event: Parameters<typeof catchDeeds>[1]) =>
      count(catchDeeds(accountId, event)),
  };
}
