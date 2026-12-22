/**
 * What each small Keeper is like (docs/den-keepers.md, "A mind of their
 * own"): how fast its four needs grow, what it likes of what a room offers,
 * how long it stays, how often it does something, how it takes being poked,
 * and what it is to the others. Data only; the minds decide with it, the
 * same way for all eight.
 */
import type { Offer } from "../rooms/types";
import type { BodyId } from "../who";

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

type Seconds = readonly [least: number, most: number];
export interface Nature {
  /** How much each need grows in a minute (0 to 1 is all of it). */
  grows: Needs;
  /** How much it likes a thing: 1 as anyone, 0 not at all. */
  likes: Partial<Record<Offer, number>>;
  /** How long it stays where it is. */
  stays: Seconds;
  /** How long it is quiet between two of its acts. */
  quiet: Seconds;
  /** Taps within a few seconds that are one too many. */
  patience: number;
  /** Its act (habits/) for a thing it came for. */
  uses?: Partial<Record<Offer, string>>;
  /** How much it likes a long way over a short one. */
  roams?: number;
  /** It never calls on anyone: they come to it. */
  shy?: true;
  /** It goes out and back; elsewhere only with the place it keeps. */
  homely?: true;
  /** Between two places it is itself for so long, in sight (./stops.ts). */
  sits?: Seconds;
  /** Whom it likes to be near. */
  fond?: BodyId;
}

const LIVELY: Seconds = [2, 4.2];

export const NATURES: Record<BodyId, Nature> = {
  // Grumpy: likes to butt what makes a noise, and to be let alone.
  grumblecrag: {
    grows: { rest: 0.5, play: 0.8, curiosity: 0.3, company: 0.1 },
    likes: { noise: 1.3, warm: 0.8, soft: 0.4, electric: 0.7 },
    stays: [14, 28],
    quiet: [2.4, 5],
    patience: 3,
    uses: { noise: "butts", electric: "butts" },
  },
  // A small king: its tub is its throne; a tour of the court now and then.
  tidewyrm: {
    grows: { rest: 0.6, play: 0.7, curiosity: 0.5, company: 0.5 },
    likes: { water: 1.4, shiny: 1, view: 0.6, warm: 0.4 },
    stays: [20, 40],
    quiet: [2.2, 4.8],
    patience: 3,
  },
  gloomshade: {
    grows: { rest: 0.3, play: 0.9, curiosity: 0.9, company: 0.3 },
    likes: { hide: 1.3, noise: 1.1, warm: 0.7, soft: 0.8, light: 0.3 },
    stays: [10, 20],
    sits: [14, 20],
    quiet: [2, 4.6],
    patience: 2,
  },
  // Asleep; it walks in its sleep, and its cloud drifts to where it is warm.
  somnara: {
    grows: { rest: 1, play: 0.05, curiosity: 0.1, company: 0.2 },
    likes: { warm: 1.5, soft: 1.4, light: 0.3 },
    homely: true,
    stays: [26, 48],
    quiet: [6, 12],
    patience: 3,
  },
  // Vain: to the light, and to whatever shows it itself.
  prismatail: {
    grows: { rest: 0.3, play: 0.2, curiosity: 0.9, company: 0.3 },
    likes: { shiny: 1.5, warm: 1.1, light: 1, view: 0.8 },
    stays: [14, 28],
    quiet: [2.2, 4.8],
    patience: 2,
    uses: { shiny: "admires", warm: "glistens", light: "poses" },
  },
  // A lantern: a friend to every light, and a show-off.
  emberwing: {
    grows: { rest: 0.3, play: 0.6, curiosity: 0.8, company: 0.8 },
    likes: { light: 1.6, warm: 0.9, view: 0.5 },
    stays: [8, 16],
    roams: 0.9,
    quiet: [1.6, 3.6],
    patience: 3,
  },
  // Bold: it goes and sees, and calls the other to come too.
  fizz: {
    grows: { rest: 0.1, play: 1, curiosity: 0.8, company: 0.6 },
    likes: { electric: 1.6, noise: 1, light: 0.6 },
    stays: [8, 18],
    roams: 0.6,
    quiet: LIVELY,
    patience: 4,
    uses: { electric: "bounces", noise: "giggles" },
    fond: "crackle",
  },
  // Careful: it stays where it knows, and wants to be let alone. Mostly.
  crackle: {
    grows: { rest: 0.8, play: 0.4, curiosity: 0.2, company: 0.2 },
    likes: { electric: 1.2, soft: 0.6, light: 0.3 },
    stays: [16, 32],
    quiet: [2.2, 4.4],
    patience: 2,
    uses: { electric: "checks" },
    shy: true,
    fond: "fizz",
  },
};

/** What two do when they come near each other; the first named starts it. */
export interface Meeting {
  first: BodyId;
  second: BodyId;
  /** Their acts for it; else each one's hello. */
  does?: readonly [first: string, second: string];
  /** The second has had enough: the first goes off. */
  scatters?: true;
  /** How long the first stays by the other, ms (else as long as a hello). */
  stays?: number;
}
export const MEETINGS: readonly Meeting[] = [
  // It buzzes the ram; the ram snorts, and it is gone.
  {
    first: "fizz",
    second: "grumblecrag",
    does: ["teases", "snorts"],
    scatters: true,
  },
  { first: "gloomshade", second: "somnara" },
  // Its light in the snail's shell.
  {
    first: "emberwing",
    second: "prismatail",
    does: ["beams", "shines"],
    stays: 3600,
  },
  // Look what I can do.
  { first: "emberwing", second: "fizz", does: ["showsOff", "bounces"] },
  { first: "emberwing", second: "crackle", does: ["showsOff", "refuses"] },
];
const ownMeeting = (a: BodyId, b: BodyId) =>
  MEETINGS.find(
    (m) =>
      (m.first === a && m.second === b) || (m.first === b && m.second === a),
  );
export const isOwnMeeting = (a: BodyId, b: BodyId) =>
  ownMeeting(a, b) !== undefined;
/** Any other two nod to each other. */
export const meetingOf = (a: BodyId, b: BodyId): Meeting =>
  ownMeeting(a, b) ?? { first: a, second: b };

/** What one does when it sees another do something. */
export interface Reaction {
  to: BodyId;
  does: string;
  who: BodyId;
  answers: string;
  /** No further apart than this, units. */
  within: number;
}
export const REACTIONS: readonly Reaction[] = [
  // A snort, and the snail is in its shell.
  {
    to: "grumblecrag",
    does: "snorts",
    who: "prismatail",
    answers: "hides",
    within: 460,
  },
];
/** Who lights up for whoever comes by. */
export const LIGHTS_UP: readonly { who: BodyId; answers: string }[] = [
  { who: "emberwing", answers: "beams" },
];
