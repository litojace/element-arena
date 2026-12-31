import type {
  SpireFloorResult,
  SpireState,
} from "../../../packages/shared/src/spire.js";

type Claims = NonNullable<SpireState["saves"][number]["claims"]>;
/**
 * What a saved floor newly paid, for the room's screens: the database's
 * accounts become the room's fighters. An account no longer in the room is
 * left out, and no account id is ever sent to the players.
 */
export function roomClaims(
  { newClaims }: SpireFloorResult,
  owners: ReadonlyMap<string, string> | undefined,
): Claims {
  const fighterOf = new Map(
    [...(owners ?? [])].map(([fighter, account]) => [account, fighter]),
  );
  return newClaims.flatMap(({ accountId, coins, titles, items }) => {
    const playerId = fighterOf.get(accountId);
    return playerId
      ? [{ playerId, coins, titles, ...(items?.length ? { items } : {}) }]
      : [];
  });
}
