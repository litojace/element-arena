import type { RigBoundsFile } from "./files";

/** What a branch measured: each look's fingerprint and its boxes, filled in. */
export interface MeasuredLooks {
  prints: Record<string, string>;
  looks: RigBoundsFile["looks"];
}

/**
 * Join what two branches measured, for the art as it is now (`now`: each
 * look's fingerprint). A look comes whole, boxes and fingerprint together,
 * from a side that measured this very drawing, so the two are never mixed.
 * `stale` are the looks neither side did: they keep a side's old boxes and
 * fingerprint, which rig-bounds-fresh.test.ts refuses until they are measured.
 */
export function joinMeasured(
  now: Record<string, string>,
  sides: readonly MeasuredLooks[],
): MeasuredLooks & { stale: string[] } {
  const prints: MeasuredLooks["prints"] = {},
    looks: MeasuredLooks["looks"] = {},
    stale: string[] = [];
  for (const [key, print] of Object.entries(now)) {
    const measured = sides.find((s) => s.prints[key] === print);
    if (!measured) stale.push(key);
    const from = measured ?? sides.find((s) => key in s.prints);
    if (!from) continue;
    prints[key] = from.prints[key];
    looks[key] = from.looks[key];
  }
  return { prints, looks, stale };
}
