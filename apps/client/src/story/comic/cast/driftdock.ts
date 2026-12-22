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
  held: { x: 3, y: -9, r: -0.5 },
  at: { front: { x: 66, y: 66, w: 21 }, side: { x: 30, y: 66, w: 21 } },
};
const BUBBLE: Carried = {
  picture: "shallows-bubble",
  at: { front: { x: -9, y: -1, w: 118 }, side: { x: -9, y: -1, w: 118 } },
};
const captain = (...carries: Carried[]) =>
  villager("Captain Barnacle", "water", "pet-shellkin-captain", carries);

export const DRIFTDOCK = {
  barnacle: captain(TEACUP),
  barnacleAdrift: captain(TEACUP, BUBBLE),
  bosun: villager("Bosun", "water", "pet-shellkin-sailor"),
  coral: villager("Coral", "water", "pet-shellkin-coral"),
  puddle: villager("Puddle", "water", "pet-shellkin-reef"),
  flurry: villager("Flurry", "water", "pet-sproutling-frost"),
  snowball: villager("Snowball", "water", "pet-quillpup-snowball"),
} satisfies Record<string, Guest>;
