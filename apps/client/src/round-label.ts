import { t } from "./i18n";

/**
 * The battle HUD's round line under the clock. Two sides (a duel, 2v2) play
 * a best-of: first to 3 can't take more than 5 rounds, so "R2 · BO5". A
 * free-for-all with 3–4 fighters isn't one: first to 3 can run to 9 rounds
 * with four players, so it says what is true, "R7 · FIRST TO 3".
 * `rounds` is roundsNeeded(): Quick rules and a new player's intro included.
 */
export function roundLabel(
  mode: string | undefined,
  round: number,
  rounds: number,
): string {
  return mode === "ffa"
    ? `R${round} · ${t("match.hud.firstTo", { n: rounds })}`
    : `R${round} · BO${rounds * 2 - 1}`;
}
