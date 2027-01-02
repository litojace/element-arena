/**
 * What a Spire zone's court is made of on the stage, read from its files: for
 * the specs that look for its stones and its sky.
 */
import { readFileSync } from "node:fs";

/** What cut.py notes of a zone: its stones ("cover"), what its sky shows
 * sharply ("near"). */
const noted = <T>(zone: number, part: "cover" | "near"): T[] =>
  JSON.parse(
    readFileSync(
      new URL(
        `../../apps/client/src/courts/painted/spire-zone-${zone}-${part}.json`,
        import.meta.url,
      ),
      "utf8",
    ),
  );
/** What the stairs are called on a zone's court: its stones are all "cover",
 * the stairs the one that lights. */
export const stairsName = (zone: number) =>
  `spire-cover-${noted<{ lit?: object }>(zone, "cover").findIndex(({ lit }) => lit)}`;
/** The pieces of a zone's sky: one each side of the platform, and its sharp
 * ones on top of them. */
export const skyPieces = (zone: number) => 4 + noted(zone, "near").length;
