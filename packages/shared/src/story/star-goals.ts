/**
 * A story stage's three star goals, as data (docs/story/02-chapters.md,
 * "Stars"): the first is to clear it, the second a skill goal, the third a
 * story goal. The game server judges each from what it counted in the
 * fight (time, health, downs, ultimates and skills used, hazard hits, time
 * in a ring, pillars broken, the champion picked), never from what a
 * client says (04-systems.md, section 3, `story-goals.ts`).
 *
 * Stars are kept as three bits (bit 0 the first star) and only ever added:
 * they need not come from one run.
 */
import type { CharacterId } from "../index.js";

export type StarGoal =
  /** Clear the stage (always the first star). */
  | { kind: "clear" }
  /** Finish within this many seconds of fight. */
  | { kind: "under"; seconds: number }
  /** Clear the last wave within this many seconds of its start. */
  | { kind: "last-wave-under"; seconds: number }
  /** Clear every wave within this many seconds of its start. */
  | { kind: "each-wave-under"; seconds: number }
  /** Never go down. */
  | { kind: "no-down" }
  /** Nobody on your side goes down, allies included (a dizzy spell counts). */
  | { kind: "team-no-down" }
  /** These allies never go down. */
  | { kind: "ally-no-down"; allies: readonly CharacterId[] }
  /** Win every round played (no round lost). */
  | { kind: "every-round" }
  /** Win a round with more than this share of health left (0.5: above half). */
  | { kind: "round-above"; health: number }
  /** Win a round after losing more than this share of health (0.7: under 30% left). */
  | { kind: "round-from-below"; health: number }
  /** Knock out every opponent yourself in one round. */
  | { kind: "all-kos-in-round" }
  /** Win every round on the circle (a room rule's objective), none by knockouts. */
  | { kind: "rounds-on-circle" }
  /** Land your ultimate at least this many times. */
  | { kind: "ultimate"; times: number }
  /** Win a round in which you and every ally each land an ultimate. */
  | { kind: "team-ultimates-in-round" }
  /** Win without casting your ultimate. */
  | { kind: "no-ultimate" }
  /** Be hit by the stage's hazard (a rule's meteors, the court's own ponds, burners and rails) at most this many times. */
  | { kind: "hazard-hits"; most: number }
  /** The stage's hazard hits your opponents at least this many times. */
  | { kind: "hazard-on-enemy"; times: number }
  /**
   * Be hit by a foe's skill (an ability's id) at most this many times: in
   * the stage, or (`inRound`) in a round you win. Each shot of a skill that
   * throws several counts.
   */
  | { kind: "skill-hits"; skill: string; most: number; inRound?: true }
  /** Orb Rush: bank this many gems yourself in one round; `kept`, with none knocked loose. */
  | { kind: "bank-gems"; times: number; kept?: true }
  /** Pick up this many orbs, in the stage or (`inRound`) in one round. */
  | { kind: "orbs-taken"; times: number; inRound?: true }
  /** Win the stage, or (`inRound`) a round, without a dash. */
  | { kind: "no-dash"; inRound?: true }
  /** This many foes go down within this many seconds of each other, by your side. */
  | { kind: "kos-within"; kos: number; seconds: number }
  /** Win rounds as fighters of this many different elements (Fighter roulette). */
  | { kind: "round-elements"; times: number }
  /**
   * Do the Keeper's signature move yourself this many times, as its raid
   * counts it for each raider: a charge baited into a pillar, a dive
   * stranded, a lantern relit, a rune stepped, a beam relayed, a brazier
   * lit, a polarity mark cancelled.
   */
  | { kind: "pillars"; times: number }
  /** Never be hit by the elite's borrowed move. */
  | { kind: "dodge-borrowed" }
  /** Let Fawnfare's headbutt land within this many seconds (First Tussle). */
  | { kind: "lands-under"; seconds: number }
  /** Miss no note (the Octave). */
  | { kind: "no-note-missed" }
  /** Swing at Fawnfare within this many seconds of its headbutt (First Tussle). */
  | { kind: "bump-back"; seconds: number }
  /**
   * Give the elite's borrowed move its own answer this many times yourself:
   * a bubble popped, a mark cancelled beside an ally, the captain hit just
   * after its dive lands (goal-fit.ts lists the moves that have one).
   */
  | { kind: "answer-borrowed"; times: number }
  /** The Keeper's own raid feat (every charge into a pillar, no copy hit, …). */
  | { kind: "keeper-feat" }
  /** Win the Keeper's story phase at the first go. */
  | { kind: "first-try" }
  /** The escort never drops to this share of its health or below (0.5: half). */
  | { kind: "escort-above"; health: number }
  /** Win as one of these champions. */
  | { kind: "champion-of"; ids: readonly CharacterId[] };

export type StarGoalKind = StarGoal["kind"];

/** All three stars. */
export const ALL_STARS = 0b111;
/** The first star: the stage is cleared. */
export const CLEAR_STAR = 0b001;

/** How many stars a set of star bits holds. */
export const starCount = (bits: number) =>
  (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);

/**
 * The stars a win earns: the first star always, then each goal the fight
 * met. `met` is one answer per goal (the first is ignored: a win clears).
 */
export const starsOf = (met: readonly [boolean, boolean, boolean]) =>
  CLEAR_STAR | (met[1] ? 0b010 : 0) | (met[2] ? 0b100 : 0);

/** Whether a number is a valid set of star bits for a win (the first star set). */
export const isWinStars = (bits: number) =>
  Number.isInteger(bits) && bits >= 1 && bits <= ALL_STARS && (bits & 1) === 1;
