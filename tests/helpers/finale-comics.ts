/**
 * The finale's comics, written before their stages are in the catalog, so
 * not in comics.ts yet: the tests every comic has hold these to the same
 * rules. They move to comics.ts with the finale's chapter, and this file goes.
 */
import { FINALE_BUMP } from "../../apps/client/src/story/comic/chapters/finale-bump";
import { FINALE_EVENING } from "../../apps/client/src/story/comic/chapters/finale-evening";
import { FINALE_OPENING } from "../../apps/client/src/story/comic/chapters/finale-opening";
import { FINALE_REVEAL } from "../../apps/client/src/story/comic/chapters/finale-reveal";
import { FINALE_SEED } from "../../apps/client/src/story/comic/chapters/finale-seed";
import { FINALE_SHY } from "../../apps/client/src/story/comic/chapters/finale-shy";
import { FINALE_TUNNEL } from "../../apps/client/src/story/comic/chapters/finale-tunnel";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";

export const FINALE_COMICS: readonly Comic[] = [
  FINALE_OPENING,
  FINALE_TUNNEL,
  FINALE_REVEAL,
  FINALE_SEED,
  FINALE_SHY,
  FINALE_BUMP,
  FINALE_EVENING,
];
