/**
 * Chapter 3's phase, "Lights On", on screen (docs/story/chapter-3.md,
 * section 8; the server's apps/server/src/story/keepers/inkpurr/):
 *
 * - the boss bar's title reads "· HIDING", over the seconds in the light;
 * - once the phase's last line has been read, the callout says what to do
 *   with the lantern: fetch it, carry it, hang it, stay in its light;
 * - after a lost go, the green answer arrow points at the lantern while it
 *   isn't in the player's hands.
 *
 * What it paints on the court, the Lantern Yard draws on its own layers: the
 * lantern and its posts (inkpurr-lantern-art.ts), the bodies
 * (inkpurr-bodies.ts).
 */
import type { Snapshot } from "@arena/shared";
import { GLOOMSHADE } from "../../../../../packages/shared/src/raid";
import { t } from "../../i18n";
import type { KeeperView } from "./keeper-view";

/** The lost goes after which the answer arrow shows. */
export const LANTERN_ARROW_AFTER = 1;
/** The real one's shadow comes up from the light's edge to this far inside (px). */
export const TELL_IN = 28;

/** Whether the lantern lights them, at least `inside` px from its light's edge. */
const lights = (
  lantern: { x: number; y: number },
  p?: { x: number; y: number },
  inside = 0,
) =>
  !!p &&
  Math.hypot(p.x - lantern.x, p.y - lantern.y) <
    GLOOMSHADE.lightRadius - inside;

function cue({ raid, players }: Snapshot, myId: string) {
  const lantern = raid?.story?.lantern;
  if (!raid || !lantern) return undefined;
  if (lantern.hung)
    return lights(
      lantern,
      players.find((p) => p.id === myId),
    )
      ? t("story.keeper.light.stay")
      : t("story.keeper.light.back");
  if (lantern.held === undefined) return t("story.keeper.light.fetch");
  return lights(
    lantern,
    players.find((p) => p.id === raid.bossId),
    // Not before its shadow can be seen.
    TELL_IN / 2,
  )
    ? t("story.keeper.light.hang")
    : t("story.keeper.light.carry");
}

export const INKPURR_VIEW: KeeperView = {
  holding: "story.keeper.hiding",
  cue,
  answer: ({ story }, from) => {
    const lantern = story?.lantern;
    if (!lantern || lantern.hung || lantern.held === from.id) return undefined;
    return (story.tries ?? 0) < LANTERN_ARROW_AFTER
      ? undefined
      : { x: lantern.x, y: lantern.y };
  },
};
