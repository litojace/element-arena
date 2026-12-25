/**
 * What the account got from a finished fight, the same way in every mode:
 * the rewards row, the medals, the Details' slow bars and how the saving
 * goes.
 */
import type { Rating } from "../../../../../packages/shared/src/accounts";
import type { Journey } from "../../../../../packages/shared/src/journey";
import { xpAward } from "./xp-award";
import { t } from "../../i18n";
import { levelUpGains, momentsOf } from "./moments";
import {
  coinsProgress,
  masteryProgress,
  rankProgress,
  seasonProgress,
  xpProgress,
  xpSources,
  type MasteryFact,
} from "./progress";
import type { Moment, Progress, Status } from "./view";

export interface EarnedFacts {
  journey?: Journey;
  /** "match:<id>" or "raid:<id>", once the fight has one. */
  ref?: string;
  saving?: "saving" | "saved" | "unavailable";
  /** You played long enough to earn XP. */
  eligible: boolean;
  /** Coins this fight paid, once known. */
  coins?: number;
  rating?: Rating;
  mastery?: MasteryFact;
  achievements?: readonly string[];
}
export interface Earned {
  rewards: Progress[];
  moments: Moment[];
  /** For Details: what a match moves too slowly for the front. */
  slow: Progress[];
  lines: string[];
  /** While the XP isn't here. */
  status?: Status;
}

function waiting(f: EarnedFacts): Status {
  if (f.saving === "saved" && !f.eligible)
    return { tone: "plain", text: t("results.pending.noXp") };
  if (f.saving === "unavailable")
    return { tone: "error", text: t("results.pending.unavailable") };
  return { tone: "busy", text: t("results.pending.updating") };
}

export function earned(f: EarnedFacts): Earned {
  const { journey } = f,
    award = xpAward(journey, f.ref),
    xp = award ? xpProgress(award) : null,
    rank = f.rating ? rankProgress(f.rating) : null,
    sources = award ? xpSources(award) : "";
  return {
    rewards: [
      ...(f.coins ? [coinsProgress(f.coins)] : []),
      ...(xp ? [xp] : []),
      ...(rank ? [rank] : []),
    ],
    moments: momentsOf({ ...f, award }),
    slow: [
      ...(award && journey ? [seasonProgress(journey, award)] : []),
      ...(f.mastery && f.mastery.matches > 0
        ? [masteryProgress(f.mastery)]
        : []),
    ],
    lines: [
      ...(award && award.after > award.before
        ? [
            [
              t("results.levelup.title", { level: award.after }),
              ...levelUpGains(award),
            ].join(" · "),
          ]
        : []),
      // How far into the level, or that it is the last one.
      ...(xp?.count ? [`${xp.name} · ${xp.count}`] : []),
      ...(sources ? [t("results.end.xpFrom", { list: sources })] : []),
      ...(rank
        ? [[rank.name ?? rank.label, rank.count, rank.note].join(" · ")]
        : []),
    ],
    status: award || !journey || !f.ref ? undefined : waiting(f),
  };
}
