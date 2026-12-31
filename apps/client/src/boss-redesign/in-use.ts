import { CRAGMUFF_CROWNED } from "./cragmuff-crowned/design";
import { INKPURR_POT } from "./inkpurr-pot/design";
import { LUMIWICK_BALLOON } from "./lumiwick-balloon/design";
import { PRISMELL_DISCO } from "./prismell-disco/design";
import type { BossDesigns } from "./registry";
import { SNOOZAKU_MOON } from "./snoozaku-moon/design";
import { TIDELOTL_CASTLE } from "./tidelotl-castle/design-castle";
import { TWINS_UMBRELLA } from "./twins-umbrella/design-umbrella";

/** The 2.0 design of each raid boss. */
export const BOSSES_2_0: Readonly<BossDesigns> = {
  grumblecrag: CRAGMUFF_CROWNED,
  tidewyrm: TIDELOTL_CASTLE,
  gloomshade: INKPURR_POT,
  somnara: SNOOZAKU_MOON,
  prismatail: PRISMELL_DISCO,
  emberwing: LUMIWICK_BALLOON,
  "storm-twins": TWINS_UMBRELLA,
};
/**
 * How each boss is drawn: its 2.0 design, or "classic", the drawing of
 * version 1. Change one line to bring a boss back.
 */
export const BOSS_CAST: Readonly<Record<keyof BossDesigns, "2.0" | "classic">> =
  {
    grumblecrag: "2.0",
    tidewyrm: "2.0",
    gloomshade: "2.0",
    somnara: "2.0",
    prismatail: "2.0",
    emberwing: "2.0",
    "storm-twins": "2.0",
  };

/** The design the game draws a boss in, if not the classic one. */
export const bossDesignInUse = <Id extends keyof BossDesigns>(
  id: Id,
): BossDesigns[Id] | undefined =>
  BOSS_CAST[id] === "2.0" ? BOSSES_2_0[id] : undefined;

/** The name of each boss's design in use, or "classic": for the painters, which run outside the client. */
export const designNamesInUse = (): Record<string, string> =>
  Object.fromEntries(
    (Object.keys(BOSS_CAST) as (keyof BossDesigns)[]).map((id) => [
      id,
      bossDesignInUse(id)?.name ?? "classic",
    ]),
  );
