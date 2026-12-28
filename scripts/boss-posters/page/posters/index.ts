import { CRAGMUFF } from "./cragmuff";
import type { Poster } from "../poster";
import { INKPURR } from "./inkpurr";
import { DARK } from "./inkpurr-drafts/dark";
import { HUNT } from "./inkpurr-drafts/hunt";
import { PAINTS } from "./inkpurr-drafts/paint-night";
import { WAVE } from "./inkpurr-drafts/wave";
import { LUMIWICK } from "./lumiwick";
import { PRISMELL } from "./prismell";
import { SNOOZAKU, SNOOZAKU_CASTS } from "./snoozaku";
import { STORM_TWINS } from "./storm-twins";

/** The posters painted here, by the boss's id. */
export const POSTERS: Record<string, Poster> = {
  grumblecrag: CRAGMUFF,
  gloomshade: INKPURR,
  "gloomshade-hunt": HUNT,
  "gloomshade-dark": DARK,
  "gloomshade-wave": WAVE,
  "gloomshade-paint": PAINTS,
  emberwing: LUMIWICK,
  prismatail: PRISMELL,
  somnara: SNOOZAKU,
  "somnara-casts": SNOOZAKU_CASTS,
  "storm-twins": STORM_TWINS,
};
