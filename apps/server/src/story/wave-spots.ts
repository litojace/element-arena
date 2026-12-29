/**
 * Where a story stage's Echoes may start. The Spire's own spots go right up
 * to the court's far edge, and two of them may stand side by side; a phone
 * follows the player down the court, so that put names behind the wave bar
 * and on each other ("Shh", LEAD, 27 Dec 2026). So an Echo starts where the
 * player sees it whole: under the bar, its name plate clear of the others',
 * and out from under the touch buttons where there is room.
 */
import type { Vec } from "../../../../packages/shared/src/index.js";

/**
 * How far above the player an Echo's plate still shows whole under the wave
 * bar and its line, in court units: measured at 667x375, 844x390 and
 * 852x393 (844x390 has the least room).
 */
export const SEEN_ABOVE = 235;
/** No start is lower than this for it: the view stops at the court's near edge. */
const LOWEST = 455;
/**
 * A name plate's room in court units at 667x375, where a CSS pixel is 2.37
 * of them: the longest name's width (99 px) and a plate's height (29 px).
 */
export const PLATE_ROOM = { w: 235, h: 72 };

/** The highest start a player standing at `playerY` sees whole. */
export const highestSeen = (playerY: number) =>
  Math.min(LOWEST, playerY - SEEN_ABOVE);

/** The Spire's own spots, from the far edge to the near one (spireEchoSpawnCandidate). */
const FAR = 120,
  NEAR = 780;

/**
 * The spot, brought into the player's view: the whole reach of the Spire's
 * spots squeezed under the bar, so they don't pile up on one line there.
 */
export const underTheBar = (spot: Vec, playerY: number): Vec => {
  const top = Math.max(FAR, highestSeen(playerY));
  return {
    x: spot.x,
    y: top + ((spot.y - FAR) * (NEAR - top)) / (NEAR - FAR),
  };
};

/** Two fighters standing here would have their name plates on each other. */
export const platesMeet = (a: Vec, b: Vec) =>
  Math.abs(a.x - b.x) < PLATE_ROOM.w && Math.abs(a.y - b.y) < PLATE_ROOM.h;

/**
 * Where the touch buttons cover the view, as steps to the player's right: from
 * `from` on, everything lower than `below` under the highest start seen
 * (court units at 667x375, the tightest phone). First the skills' lower
 * rows, then Dash above them.
 */
const BUTTONS = [
  { from: 170, below: 230 },
  { from: 400, below: 110 },
];
/** The buttons end at the screen's edge. */
const SCREEN_EDGE = 880;
export const underTheButtons = (spot: Vec, player: Vec) => {
  const right = spot.x - player.x,
    down = spot.y - highestSeen(player.y);
  return (
    right < SCREEN_EDGE &&
    BUTTONS.some(({ from, below }) => right > from && down > below)
  );
};

/** A name on a name is worse than a start under a button, which fades for a fighter. */
const FAULT = { plates: 1500, buttons: 1000 };

/** How bad it is to start here (SpireRules.spotFault). */
export const waveSpotFault = (
  spot: Vec,
  others: readonly Vec[],
  player: Vec | undefined,
) =>
  (others.some((other) => platesMeet(spot, other)) ? FAULT.plates : 0) +
  (player && underTheButtons(spot, player) ? FAULT.buttons : 0);
