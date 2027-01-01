/**
 * Who is on the airship of the front door and what each of them is doing
 * (docs/welcome-deck.md). Content only: figure.ts draws them, deck.ts puts
 * them on the page. They wear Sky Pirates, the airship crew's own clothes,
 * hold still in the middle of a job, and nobody stares out at the player;
 * only the ship and the sky move (owner, 29 Dec).
 */
import type { CharacterId } from "@arena/shared";
import type { Pose } from "./figure";
import { FLOOR, type PictureName } from "./layout";

export interface CrewMember {
  id: CharacterId;
  /** Where its feet are, in deck units (layout.ts), and its size. */
  x: number;
  up: number;
  size: number;
  pose: Pose;
  /** The form would hide it, so on the sign-in screens it is never there, or
   *  only where the screen is wide enough to show its whole face. */
  signIn?: "never" | "roomy";
  /** Its feet are inside or behind something: no shade on the boards. */
  afloat?: boolean;
}

/**
 * From far to near: painted pictures, and the crew between them. A few small
 * jokes: the trumpet goes off behind the helmsman's ear, the bell beside the
 * one who naps, and the lookout is afraid of heights.
 */
export const SCENE: readonly (PictureName | CrewMember)[] = [
  "ship",
  "pennant",
  "lantern",
  // Perched on the back rail, facing front (owner, 29 Dec): wings out and
  // eyes shut, enjoying the wind.
  {
    id: "halcyra",
    x: 160,
    up: FLOOR.rail,
    size: 0.5,
    pose: { facing: "down", mood: "happy", farLift: 62, nearLift: 62 },
    signIn: "never",
    afloat: true,
  },
  // On lookout, eyes squeezed shut: afraid of heights.
  {
    id: "lumoth",
    x: 240,
    up: FLOOR.nest + 12,
    size: 0.5,
    pose: { facing: "left", mood: "hurt", farLift: 30, mark: "sweat" },
    afloat: true,
  },
  "nest",
  // Sounds the trumpet for take-off, with all its heart.
  {
    id: "terradon",
    x: -377,
    up: FLOOR.upper,
    size: 0.56,
    pose: { facing: "right", mood: "happy", farLift: 14, mark: "notes" },
  },
  "wheel",
  // Steers, both paws on the rim, and puts up with the trumpet behind.
  {
    id: "tidefin",
    x: -291,
    up: FLOOR.upper,
    size: 0.56,
    pose: {
      facing: "right",
      mood: "determined",
      farLift: 50,
      nearLift: 40,
    },
  },
  // Bends over the chart: which way up does it go?
  {
    id: "mystowl",
    x: -124,
    up: 88,
    size: 0.56,
    pose: {
      facing: "right",
      mood: "worried",
      gaze: "down",
      lean: 9,
      mark: "tangle",
    },
    signIn: "never",
  },
  "chart-table",
  "hammock-back",
  // Naps in the hammock, bell or no bell; the cloth holds all of it, its
  // mossy back too.
  {
    id: "mossloth",
    x: 319,
    up: 129,
    size: 0.56,
    pose: { facing: "right", asleep: true, lying: -42, mark: "bubble" },
    afloat: true,
  },
  "hammock",
  // Has tasted the soup: that was a lot of chili.
  {
    id: "pyranda",
    x: -206,
    up: 32,
    size: 0.66,
    pose: {
      facing: "left",
      mood: "surprised",
      gaze: "down",
      nearLift: 45,
      tool: "ladle",
      mark: "fire",
    },
    signIn: "roomy",
  },
  "galley",
  "chest-lid",
  // In love with a gem.
  {
    id: "shadopus",
    x: 217,
    up: 34,
    size: 0.7,
    pose: {
      facing: "left",
      mood: "listening",
      nearLift: 58,
      tool: "gem",
      mark: "hearts",
    },
    signIn: "roomy",
    afloat: true,
  },
  "chest",
  "bell",
  // Rings the ship's bell, the louder the better.
  {
    id: "astrabun",
    x: 329,
    up: FLOOR.front,
    size: 0.72,
    pose: { facing: "right", mood: "happy", nearLift: 14, mark: "ring" },
  },
  "binnacle",
  // Watched two compasses spin for too long.
  {
    id: "voltkit",
    x: -360,
    up: FLOOR.front,
    size: 0.68,
    pose: { facing: "right", mood: "dizzy", farLift: 6 },
  },
];
