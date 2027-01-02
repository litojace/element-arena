/**
 * What a player may see of where they stand: the database's answer without
 * the secrets they haven't found.
 */
import type {
  AchievementReceipt,
  AchievementState,
  FoundSecret,
} from "../../../../packages/shared/src/achievements/api.js";
import { stepRef } from "../../../../packages/shared/src/achievements/refs.js";
import type { AchievementCatalogue } from "./plan.js";
import type { Standing } from "./store.js";

/** Every secret step, by its ref. */
function secretSteps(catalogue: AchievementCatalogue) {
  return new Map<string, FoundSecret>(
    catalogue.secrets.flatMap((card) =>
      card.steps.map((step) => {
        const ref = stepRef(card, step);
        return [
          ref,
          {
            ref,
            tier: step.tier,
            coins: step.coins,
            titles: [...(step.gift?.titles ?? [])],
            items: [...(step.gift?.items ?? [])],
            words: card.words,
          },
        ] as const;
      }),
    ),
  );
}

export function shownState(
  standing: Standing,
  catalogue: AchievementCatalogue,
): AchievementState {
  const secrets = secretSteps(catalogue);
  const done = new Set(standing.done);
  const shownMetrics = new Set(catalogue.cards.map((c) => c.metric));
  return {
    counts: Object.fromEntries(
      Object.entries(standing.counts).filter(([m]) => shownMetrics.has(m)),
    ),
    done: standing.done,
    claimed: standing.claimed,
    medals: standing.medals,
    secrets: {
      total: secrets.size,
      found: [...secrets.values()].filter((s) => done.has(s.ref)),
      hidden: catalogue.secrets
        .filter((card) => !card.steps.some((s) => done.has(stepRef(card, s))))
        .map((card) => card.hint),
    },
  };
}

/** A secret asked for before it is found answers as if there were none. */
export function shownReceipts(
  receipts: readonly AchievementReceipt[],
  catalogue: AchievementCatalogue,
): AchievementReceipt[] {
  const secrets = secretSteps(catalogue);
  return receipts.map((r) =>
    r.outcome === "not-yet" && secrets.has(r.ref)
      ? { ...r, outcome: "unknown" }
      : r,
  );
}
