// The redesigns by the letter the owner knows them by.
import { useBossRedesign } from "../../../apps/client/src/boss-redesign/registry";
import { CRAGMUFF_A } from "../../../apps/client/src/boss-redesign/cragmuff/design-a";

const DESIGNS: Record<string, () => void> = {
  a: () => useBossRedesign("grumblecrag", CRAGMUFF_A),
};
/** Draw the bosses in this redesign (none: today's). */
export function showDesign(look = "") {
  useBossRedesign("grumblecrag", null);
  if (!look) return;
  if (!DESIGNS[look]) throw Error(`no boss redesign "${look}"`);
  DESIGNS[look]();
}
