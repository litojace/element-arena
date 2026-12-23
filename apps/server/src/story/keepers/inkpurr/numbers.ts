/**
 * The numbers of "Lights On" (docs/story/chapter-3.md, section 8), and the
 * two settings that change some of them: the Encore, and the easier one a
 * go plays after three lost.
 */
import { GLOOMSHADE } from "../../../../../../packages/shared/src/raid.js";

export const LIGHTS_ON = {
  /** It begins at this share of Inkpurr's health. */
  at: 0.05,
  /** Seconds in the hung lantern's light, the real one untouched, that win it. */
  hold: 6,
  /** The lantern's light: the raid's own. */
  light: GLOOMSHADE.lightRadius,

  // The opening, on the first go's clock (s).
  /** The yard's four lanterns take this long to go out. */
  dark: 1,
  /** When each line is said: the copies' three, "stop hitting", "you carry it". */
  says: [0, 0.9, 1.8, 2.5, 5],
  /** Duskveil lights its lantern, and brings it over. */
  lit: [3, 1],

  // The lantern.
  /** Standing this close picks it up, or takes it from an ally's hands. */
  touch: 46,
  /** Standing still this long by the post hangs it, this close to the post. */
  hang: 1,
  hangReach: 60,
  /** How far a swipe knocks it. */
  knock: 90,
  /** After picking it up, it can't be knocked loose for this long (s). */
  grip: 1.2,

  // The copies.
  /** A swipe's lane: how long, how wide each side, its damage. */
  reach: 260,
  width: 30,
  damage: 10,
  /** How many close in on the lantern; the others drift. */
  hunters: 3,
  hunterRing: 190,
  /**
   * Bodies keep this far apart, and this far from the player, the lantern,
   * whoever has it and the real one's shadow: farther below them, where a body as tall as theirs would
   * hide whoever stands behind it.
   */
  apart: 105,
  clear: 140,
  clearBelow: 175,
  /** How far from the real one its shadow's head falls (client: SHADOW). */
  shadow: 120,
  drift: 90,
  hunt: 150,
  /** A copy fades in and out over this long, and one that burst is back after (s). */
  fade: 0.6,
  back: 1.4,
  /** The count's share by which every copy has turned to walk into the light. */
  calledBy: 0.65,
  /** How long that walk takes, wherever it starts (s). */
  walkIn: 1.6,
} as const;

/** What a setting changes. */
export interface LightsOnSetting {
  /** Copies in the yard. */
  copies: number;
  /** Seconds a dropped lantern burns on the ground. */
  fallen: number;
  /** A swipe's warning (s): never under the raid's own lunge. */
  windup: number;
  /** Seconds between two swipes. */
  every: number;
}
const TRAIL: LightsOnSetting = {
  copies: 12,
  fallen: 5,
  windup: 1.4,
  every: 1.8,
};
const ENCORE: LightsOnSetting = {
  copies: 16,
  fallen: 4,
  windup: GLOOMSHADE.lunge.delay,
  every: 1.4,
};
const EASED = { fallen: 8, windup: 1.9, every: 2.4 };

export const lightsOnSetting = (
  encore: boolean,
  eased: boolean,
): LightsOnSetting => ({
  ...(encore ? ENCORE : TRAIL),
  ...(eased ? EASED : {}),
});
