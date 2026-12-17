import { RAID_ATTACKS, type RaidState, type RaidWarning } from "./raid.js";

/**
 * What answers a court-wide raid attack (`view: "court"` in RAID_ATTACKS):
 * the pieces of the court a raider has to reach. A phone's raid camera keeps
 * one zoom whatever is marked (owner, 16 Dec 2026), so these pieces can lie
 * off its screen; the client points at the nearest with an arrow at the
 * screen's edge (docs/raid-viewport.md).
 *
 * - `islands`: the islands above water (Tidelotl's High Tide, Dive).
 * - `high-islands`: the same, but only for a high wave (a low one is jumped).
 * - `unlit-braziers`: braziers not burning yet (Lumiwick's Brazier Lighting).
 * - `warned-braziers`: the brazier the warning names, or the ones it ties
 *   (Snuffing Gale, Bound Wicks).
 * - `mirrors`: Prismell's mirrors (Light Relay, Umbral Prism).
 * - `light`: lit lanterns and the warning's pools of moonlight (Nightfall).
 * - `quiet-zone`: Snoozaku's moving Quiet Zone (Thunder Snore).
 * - `polarity-pad`: the Storm Twins' polarity pad (Polarity).
 */
export type RaidAnswer =
  | "islands"
  | "high-islands"
  | "unlit-braziers"
  | "warned-braziers"
  | "mirrors"
  | "light"
  | "quiet-zone"
  | "polarity-pad";

export interface AnswerSpot {
  x: number;
  y: number;
}

/** Where the pieces answering `warning` stand now (court px). */
export function raidAnswerSpots(
  raid: RaidState,
  warning: RaidWarning,
  answer: RaidAnswer,
  now: number,
): AnswerSpot[] {
  const at = (p: AnswerSpot): AnswerSpot => ({ x: p.x, y: p.y });
  const islands = () =>
    (raid.islands ?? []).filter((i) => !i.sunk && !i.gone).map(at);
  const braziers = raid.braziers ?? [];
  switch (answer) {
    case "islands":
      return islands();
    case "high-islands":
      return warning.high ? islands() : [];
    case "unlit-braziers":
      return braziers.filter((b) => b.litUntil <= now).map(at);
    case "warned-braziers": {
      const named = [
        ...(warning.brazier !== undefined ? [warning.brazier] : []),
        ...(warning.braziers ?? []),
      ];
      return named.flatMap((i) => (braziers[i] ? [at(braziers[i])] : []));
    }
    case "mirrors":
      return (raid.mirrors ?? []).map(at);
    case "light":
      return [
        ...(raid.lanterns ?? []).filter((l) => l.lit).map(at),
        ...(warning.pools ?? []).map(at),
      ];
    case "quiet-zone":
      return raid.quietZone && raid.quietZone.until > now
        ? [at(raid.quietZone)]
        : [];
    case "polarity-pad":
      return raid.polarityPad && raid.polarityPad.until > now
        ? [at(raid.polarityPad)]
        : [];
  }
}

/**
 * The answer piece to point at from `from`: of every court-wide warning still
 * to land, the pieces answering it (RAID_ATTACKS' `answer`); none when one of
 * them is already in view (`seen`), else the nearest.
 */
export function offScreenAnswer(
  raid: RaidState,
  now: number,
  from: AnswerSpot,
  seen: (spot: AnswerSpot) => boolean,
): AnswerSpot | undefined {
  const spots = raid.warnings.flatMap((w) => {
    const answer = w.at > now ? RAID_ATTACKS[w.kind]?.answer : undefined;
    return answer ? raidAnswerSpots(raid, w, answer, now) : [];
  });
  if (!spots.length || spots.some(seen)) return undefined;
  return spots.reduce((best, s) =>
    Math.hypot(s.x - from.x, s.y - from.y) <
    Math.hypot(best.x - from.x, best.y - from.y)
      ? s
      : best,
  );
}
