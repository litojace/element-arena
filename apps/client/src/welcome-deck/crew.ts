/**
 * Who is on the airship of the front door, and the places they stand
 * (docs/welcome-deck.md). Content only: figure.ts draws them, deck.ts puts
 * them on the page, brain.ts has them choose what to do.
 *
 * A place is in deck units: 844 x 390 of them fill a phone's screen. `x` is
 * from the middle of the screen (or from its edge, where `from` says so) and
 * `up` from the bottom to the feet. Nearer feet are lower and the figure
 * bigger: size = 0.0052 x (188 - up). The four in front leave gaps the four
 * behind look through, so no face is hidden.
 */
import type { CharacterId } from "@arena/shared";

export interface Place {
  x: number;
  up: number;
  size: number;
}
export interface Spot {
  at: Place;
  from?: "left" | "right";
  /** On the boards; in the air; or perched on the back rail. */
  stands: "deck" | "air" | "rail";
  /** Its place on a screen held upright; without one it isn't seen there. */
  upright?: Place;
}
export interface CrewMember {
  id: CharacterId;
  spot: Spot;
  /** The arms it can hold up without hiding its own face. */
  waves?: "left" | "right" | "both";
  /** Already waving when the screen opens, and where nothing moves. */
  greets?: boolean;
}

const FRONT = { up: 16, size: 0.9 };
const BACK = { up: 78, size: 0.58 };
/** Held upright, they stand above "Tap to start". */
const UPRIGHT_FRONT = { up: 118, size: 1 };
const UPRIGHT_BACK = { up: 152, size: 0.76 };

const front = (x: number, upright?: number): Spot => ({
  at: { x, ...FRONT },
  stands: "deck",
  ...(upright ? { upright: { x: upright, ...UPRIGHT_FRONT } } : {}),
});
const back = (x: number, upright?: number): Spot => ({
  at: { x, ...BACK },
  stands: "deck",
  ...(upright ? { upright: { x: upright, ...UPRIGHT_BACK } } : {}),
});

/** Where Lumoth can hover: at first the one, then either side of the name. */
export const SKY: readonly Spot[] = [
  { at: { x: -198, up: 216, size: 0.56 }, stands: "air" },
  { at: { x: 186, up: 224, size: 0.52 }, stands: "air" },
];
/** The rail's top bar, 152 up in the deck's picture. */
const RAIL: Spot = { at: { x: 114, up: 152, size: 0.52 }, stands: "rail" };

/** The title screen: friends on both sides of the name. */
export const TITLE_CREW: readonly CrewMember[] = [
  { id: "lumoth", spot: SKY[0]!, waves: "both" },
  { id: "halcyra", spot: RAIL },
  { id: "terradon", spot: back(-384), waves: "both" },
  { id: "pyranda", spot: back(-250, -46), waves: "both" },
  { id: "mystowl", spot: back(256, 46) },
  { id: "astrabun", spot: back(380), waves: "both" },
  { id: "mossloth", spot: front(-324) },
  { id: "voltkit", spot: front(-176, -112), waves: "both", greets: true },
  { id: "tidefin", spot: front(184, 112), waves: "both", greets: true },
  { id: "shadopus", spot: front(322) },
];

const beside = (from: "left" | "right", spot: Spot): Spot => ({
  ...spot,
  from,
});
/** Log in and create account: two on each side of the form. */
export const SIGN_IN_CREW: readonly CrewMember[] = [
  { id: "astrabun", spot: beside("left", back(48)), waves: "both" },
  { id: "pyranda", spot: beside("right", back(54)), waves: "both" },
  {
    id: "voltkit",
    spot: beside("left", front(132, -96)),
    waves: "both",
    greets: true,
  },
  {
    id: "tidefin",
    spot: beside("right", front(132, 96)),
    waves: "both",
    greets: true,
  },
];
