/**
 * The secret achievements: counted and paid like every other, but the app
 * never hears of one before its player finds it (state.ts). So they live
 * here and not in packages/shared, which the app's build takes in
 * (tests/unit/achievements-secrets.test.ts).
 */
import type {
  AchievementLanguage,
  FoundSecret,
} from "../../../../packages/shared/src/achievements/api.js";
import type { AchievementCard } from "../../../../packages/shared/src/achievements/types.js";

export interface SecretCard extends Omit<AchievementCard, "section"> {
  /** Its name and what it took, in every language. */
  words: Record<AchievementLanguage, FoundSecret["words"]["en"]>;
}

export const SECRETS: readonly SecretCard[] = [];
