/**
 * Driftdock's people (chapter 2), in looks of the Shop's pets. Captain
 * Barnacle never puts his teacup down; at first he is adrift in one of
 * Tidelotl's bubbles, tea and all.
 */
import type { Carried } from "./carried";
import type { Guest } from "./guest";
import { villager } from "./villagers";

const TEACUP: Carried = {
  picture: "shallows-teacup",
  on: "footR",
  held: { x: 1, y: 2, r: -1.35 },
  turn: 1.35,
  at: { front: { x: 60, y: 74, w: 20 } },
};
const BUBBLE: Carried = {
  picture: "shallows-bubble",
  // Its feet a little above the curve they sink towards.
  at: { front: { x: -9, y: -11, w: 118 }, side: { x: -9, y: -11, w: 118 } },
};
const captain = (...carries: Carried[]) =>
  villager(
    { line: "story.ch2.captainBarnacle" },
    "water",
    "pet-shellkin-captain",
    carries,
  );

export const DRIFTDOCK = {
  barnacle: captain(TEACUP),
  barnacleAdrift: captain(TEACUP, BUBBLE),
  bosun: villager("Bosun", "water", "pet-shellkin-sailor"),
  newcomer: villager("Newcomer", "water", "pet-shellkin-classic"),
  coral: villager("Coral", "water", "pet-shellkin-coral"),
  puddle: villager("Puddle", "water", "pet-shellkin-reef"),
  flurry: villager("Flurry", "water", "pet-sproutling-frost"),
  snowball: villager("Snowball", "water", "pet-quillpup-snowball"),
} satisfies Record<string, Guest>;
