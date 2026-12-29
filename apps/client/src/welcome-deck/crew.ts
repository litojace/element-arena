/**
 * Who stands on the airship of the front door, and where (docs/welcome-deck.md).
 * Content only: figure.ts draws them, deck.ts puts them on the page,
 * themes/poster/welcome-deck.css moves them.
 *
 * A place is in deck units: 844 x 390 of them fill a phone's screen. `x` is
 * from the middle of the screen (or from its edge, where `from` says so) and
 * `up` from the bottom to the feet. Nearer feet are lower and the figure
 * bigger: size = 0.0058 x (188 - up).
 */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";

export interface Place {
  x: number;
  from?: "left" | "right";
  up: number;
  size: number;
}
export interface CrewMember {
  id: CharacterId;
  at: Place;
  /** Its place on a screen held upright; without one it stays below deck. */
  upright?: Place;
  facing?: Facing;
  /** Eyes open, blinking; otherwise it laughs with its eyes shut. */
  blinks?: boolean;
  /** Arms held up, waving. */
  waves?: "left" | "right" | "both";
  /** In the air, or perched on the back rail (`up` is then the rail's). */
  stands?: "deck" | "air" | "rail";
}

const FRONT = { up: 16, size: 1 };
const BACK = { up: 74, size: 0.66 };
/** Held upright, they stand above "Tap to start". */
const UPRIGHT_FRONT = { up: 128, size: 1 };
const UPRIGHT_BACK = { up: 176, size: 0.72 };

/** The title screen: friends on both sides of the name, far to near. */
export const TITLE_CREW: readonly CrewMember[] = [
  {
    id: "lumoth",
    facing: "right",
    stands: "air",
    at: { x: -198, up: 216, size: 0.56 },
  },
  {
    id: "halcyra",
    stands: "rail",
    blinks: true,
    at: { x: 114, up: 0, size: 0.52 },
  },
  { id: "terradon", at: { x: -380, ...BACK } },
  {
    id: "pyranda",
    waves: "right",
    at: { x: -246, ...BACK },
    upright: { x: -46, ...UPRIGHT_BACK },
  },
  {
    id: "mystowl",
    blinks: true,
    at: { x: 384, ...BACK },
    upright: { x: 46, ...UPRIGHT_BACK },
  },
  { id: "mossloth", blinks: true, at: { x: -326, ...FRONT } },
  {
    id: "voltkit",
    waves: "both",
    at: { x: -182, ...FRONT },
    upright: { x: -112, ...UPRIGHT_FRONT },
  },
  {
    id: "tidefin",
    waves: "left",
    at: { x: 200, ...FRONT },
    upright: { x: 112, ...UPRIGHT_FRONT },
  },
  { id: "shadopus", blinks: true, at: { x: 318, ...FRONT } },
];

/** Log in and create account: two on each side of the form. */
export const SIGN_IN_CREW: readonly CrewMember[] = [
  { id: "astrabun", blinks: true, at: { from: "left", x: 60, ...BACK } },
  { id: "pyranda", at: { from: "right", x: 60, ...BACK } },
  {
    id: "voltkit",
    waves: "both",
    at: { from: "left", x: 134, ...FRONT },
    upright: { x: -96, ...FRONT },
  },
  {
    id: "tidefin",
    waves: "left",
    at: { from: "right", x: 134, ...FRONT },
    upright: { x: 96, ...FRONT },
  },
];
