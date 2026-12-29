/**
 * The fishing guide's small icons, each a thing the player meets at the
 * pond. The game's own drawings where it has one; the bite sign and the
 * gauge, which the pond paints on its canvas, are drawn here as icons.
 */
import { PLAZA_FISH } from "../../../../../packages/shared/src/plaza";
import { hubIcon } from "../../hub-art/icons";
import { menuIcon } from "../../menu-icons";
import { ROD_ICON } from "../fish-hud-parts";
import { fishArt } from "../plaza-fish-art";
import type { GuideCardId } from "./cards";

/** The fish on the last card's picture (scripts/fishing-guide/paint.spec.ts). */
export const GUIDE_FISH = "sunscale-koi";

/** The "!" over the angler at a bite (plaza-fishing.ts, drawSignal). */
const BITE_SIGN = `<svg viewBox="-18 -18 36 45" aria-hidden="true"><path class="sign" d="M-5.6 15A16 16 0 1 1 5.6 15L0 25Z"/><path class="bang" d="M0-9.5V2.5"/><circle class="dot" cy="9" r="3"/></svg>`;

/** The reel-in's gauge (fight/gauge.ts): red on top, the green, the marker. */
const GAUGE = `<svg viewBox="0 0 24 28" aria-hidden="true"><rect class="tube" x="9" y="1" width="11" height="26" rx="5.5"/><path class="red" d="M10.5 7V6.5a4 4 0 0 1 8 0V7Z"/><path class="green" d="M10.5 9.5h8v10h-8z"/><path class="mark" d="M10.5 14.5h8"/><path class="pointer" d="M2.5 10.5 9 14.5 2.5 18.5Z"/></svg>`;

function caughtFish() {
  const fish = PLAZA_FISH.find((f) => f.id === GUIDE_FISH);
  if (!fish) throw new Error(`the guide's fish "${GUIDE_FISH}" isn't a fish`);
  return fishArt(fish, true);
}

/** Before each card's heading. */
export const CARD_ICONS: Record<GuideCardId, () => string> = {
  cast: () => ROD_ICON,
  bite: () => BITE_SIGN,
  fight: () => GAUGE,
  day: caughtFish,
};

/** What the day's fish count for: coins, XP and Void Shards, the Plaza's
 * quest, the Fish book (its button's own icon). */
export const countsForIcons = () =>
  [
    hubIcon("coin", "coin"),
    menuIcon("sparkle"),
    '<i class="ui-shard"></i>',
    hubIcon("quests"),
    hubIcon("fish"),
  ].join("");
