/**
 * What a Spire zone's court is made of on the stage, read from its files: for
 * the specs that look for its stones and its sky.
 */
import { existsSync, readFileSync } from "node:fs";

/** What cut.py notes of a zone modeled in Blender: its stones ("cover"), what
 * its sky shows sharply ("near"). A zone painted by code has no such files. */
const paintedOf = (zone: number, part: "cover" | "near") =>
  new URL(
    `../../apps/client/src/courts/painted/spire-zone-${zone}-${part}.json`,
    import.meta.url,
  );
export const isModeledZone = (zone: number) =>
  existsSync(paintedOf(zone, "near"));
/** What the stairs are called on a zone's court: a modeled zone's stones are
 * all "cover", the stairs the one that lights. */
export function stairsName(zone: number) {
  if (!isModeledZone(zone)) return "spire-stairs";
  const cover: { lit?: object }[] = JSON.parse(
    readFileSync(paintedOf(zone, "cover"), "utf8"),
  );
  return `spire-cover-${cover.findIndex(({ lit }) => lit)}`;
}
/** The pieces of a zone's sky: one each side of the platform, and a modeled
 * zone's sharp ones on top of them. */
export const skyPieces = (zone: number): number =>
  4 +
  (isModeledZone(zone)
    ? JSON.parse(readFileSync(paintedOf(zone, "near"), "utf8")).length
    : 0);
