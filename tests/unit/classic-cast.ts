import { CHARACTERS, type CharacterId } from "@arena/shared";
import { designInUse } from "../../apps/client/src/champion-redesign/in-use";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";

/**
 * Draw version 1's champions from here on, all or the ones named: for a test
 * of those drawings (they stay in the game, for one that is brought back), or
 * one that puts them beside the 2.0 ones. Without it a test draws what the
 * game draws (champion-redesign/in-use.ts). Vitest gives each file its own
 * registry, so nothing leaks into another file.
 */
export function drawClassic(
  ids: readonly CharacterId[] = Object.keys(CHARACTERS) as CharacterId[],
) {
  for (const id of ids) useRedesign(id, null);
}

/** Back to the champions the game draws. */
export function drawInUse() {
  for (const id of Object.keys(CHARACTERS) as CharacterId[])
    useRedesign(id, designInUse(id) ?? null);
}

/** Both casts, for a rule each must keep: name, and how to draw it. */
export const CASTS = [
  ["2.0", drawInUse],
  ["version 1", () => drawClassic()],
] as const;
