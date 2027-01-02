/** The achievements as the server uses them: the routes, and the counting. */
import type { Express } from "express";
import type { AccountProvider } from "../accounts.js";
import type { DeedReceipt } from "./deeds.js";
import { installAchievementRoutes, type AchievementHooks } from "./routes.js";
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
  return {
    /** Counts what just ended. Nothing waits for it, and nothing fails with it. */
    count(receipt: DeedReceipt | null) {
      if (!store || !receipt?.players.length) return;
      store.count(receipt).catch((error: unknown) =>
        hooks.log("arena-deeds-uncounted", {
          receipt: receipt.id,
          error: error instanceof Error ? error.message : String(error),
        }),
      );
    },
  };
}
