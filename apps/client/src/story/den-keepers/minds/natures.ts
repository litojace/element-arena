/**
 * What each small Keeper is like (docs/den-keepers.md, "A mind of their
 * own"): how fast its four needs grow, what it likes of what a room offers,
 * how long it stays, and how it takes being poked. Data only; world.ts
 * decides with it, the same way for all seven.
 */
import type { RaidBossId } from "../../../../../../packages/shared/src/raid-roster";
import type { Offer } from "../rooms/types";

export const NEEDS = ["rest", "play", "curiosity", "company"] as const;
export type Need = (typeof NEEDS)[number];
export type Needs = Record<Need, number>;

/** What a thing gives whoever likes it. */
export const GIVES: Record<Offer, Partial<Needs>> = {
  warm: { rest: 0.9 },
  soft: { rest: 0.8 },
  light: { rest: 0.3, company: 0.4 },
  electric: { play: 0.9, curiosity: 0.2 },
  noise: { play: 0.5, curiosity: 0.4 },
  water: { play: 0.8 },
  shiny: { curiosity: 0.7 },
  glass: { curiosity: 0.5 },
  view: { curiosity: 0.5, rest: 0.2 },
  hide: { play: 0.8 },
};
/** Any place gives a little rest; a friend or the player near by, company. */
export const BARE: Partial<Needs> = { rest: 0.35 };
export const FRIEND: Partial<Needs> = { company: 0.6 };

export interface Nature {
  /** How much each need grows in a minute (0 to 1 is all of it). */
  grows: Needs;
  /** How much it likes a thing: 1 as anyone, 0 not at all. */
  likes: Partial<Record<Offer, number>>;
  /** How long it stays where it is, seconds. */
  stays: readonly [least: number, most: number];
  /** Taps within a few seconds that are one too many. */
  patience: number;
}

export const NATURES: Record<RaidBossId, Nature> = {
  // Grumpy: likes to butt what makes a noise, and to be let alone.
  grumblecrag: {
    grows: { rest: 0.5, play: 0.8, curiosity: 0.3, company: 0.1 },
    likes: { noise: 1.3, warm: 0.8, soft: 0.4, electric: 0.7 },
    stays: [16, 34],
    patience: 3,
  },
  // A small king: its tub is its throne; a tour of the court now and then.
  tidewyrm: {
    grows: { rest: 0.6, play: 0.7, curiosity: 0.5, company: 0.5 },
    likes: { water: 1.4, shiny: 1, view: 0.6, warm: 0.4 },
    stays: [22, 44],
    patience: 3,
  },
  gloomshade: {
    grows: { rest: 0.3, play: 0.9, curiosity: 0.9, company: 0.3 },
    likes: { hide: 1.3, noise: 1.1, warm: 0.7, soft: 0.8, light: 0.3 },
    stays: [12, 26],
    patience: 2,
  },
  // Asleep; it walks in its sleep to where it is warm.
  somnara: {
    grows: { rest: 1, play: 0.05, curiosity: 0.1, company: 0.2 },
    likes: { warm: 1.5, soft: 1.4, light: 0.3 },
    stays: [36, 70],
    patience: 3,
  },
  prismatail: {
    grows: { rest: 0.3, play: 0.2, curiosity: 0.9, company: 0.3 },
    likes: { glass: 1.4, view: 1.4, shiny: 1.2, light: 0.7 },
    stays: [26, 48],
    patience: 2,
  },
  // A lantern: a friend to every light.
  emberwing: {
    grows: { rest: 0.3, play: 0.3, curiosity: 0.6, company: 0.8 },
    likes: { light: 1.6, warm: 0.9, view: 0.5 },
    stays: [16, 32],
    patience: 3,
  },
  "storm-twins": {
    grows: { rest: 0.2, play: 1, curiosity: 0.5, company: 0.4 },
    likes: { electric: 1.6, noise: 0.8, light: 0.4 },
    stays: [12, 26],
    patience: 3,
  },
};

/** What two do when they come near each other; the first named starts it. */
export interface Meeting {
  first: RaidBossId;
  second: RaidBossId;
  /** The second has had enough: the first goes off. */
  scatters?: true;
  /** The first's light plays in the second. */
  lights?: true;
}
export const MEETINGS: readonly Meeting[] = [
  // They buzz the ram; it snorts, and they are gone.
  { first: "storm-twins", second: "grumblecrag", scatters: true },
  { first: "gloomshade", second: "somnara" },
  // Its light in the snail's shell.
  { first: "emberwing", second: "prismatail", lights: true },
];
const ownMeeting = (a: RaidBossId, b: RaidBossId) =>
  MEETINGS.find(
    (m) =>
      (m.first === a && m.second === b) || (m.first === b && m.second === a),
  );
export const isOwnMeeting = (a: RaidBossId, b: RaidBossId) =>
  ownMeeting(a, b) !== undefined;
/** Any other two nod to each other. */
export const meetingOf = (a: RaidBossId, b: RaidBossId): Meeting =>
  ownMeeting(a, b) ?? { first: a, second: b };
