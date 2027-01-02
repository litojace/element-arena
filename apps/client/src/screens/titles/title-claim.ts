import {
  achievementClaimedSchema,
  type AchievementClaimed,
} from "../../../../../packages/shared/src/achievements/api";
import { t } from "../../i18n";

/**
 * Claims one title's gift (POST /api/achievements/claim), the same claim the
 * Achievements tab makes: the server checks it and pays once. What can't be
 * paid now throws words for the player.
 */
export async function claimTitle(
  ref: string,
  post: (path: string, body: unknown) => Promise<unknown>,
): Promise<AchievementClaimed> {
  const path = "/api/achievements/claim";
  const answer = achievementClaimedSchema.parse(
    await post(path, { refs: [ref] }),
  );
  const outcome = answer.claims.find((c) => c.ref === ref)?.outcome;
  // `already`: an earlier try was paid, and its answer lost on the way.
  if (outcome === "paid" || outcome === "already") return answer;
  console.warn(`POST ${path} ${ref}: ${outcome ?? "no receipt"}`);
  throw new Error(t("titles.claimLater"));
}
