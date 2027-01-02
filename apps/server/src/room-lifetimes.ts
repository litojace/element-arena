import type { Fighter } from "../../../packages/shared/src/index.js";
import type { RoomRecord } from "./room-record.js";
import type { Arena } from "./simulation.js";

/*
 * When each piece of a room's state is reset (docs/code-health-plan.md,
 * section 4, and step S1). Every field of `Fighter`, every field of
 * `Arena` and every per-room side table in server.ts has a lifetime here,
 * so "who resets this?" has an answer. `Record<keyof …>` fails to compile
 * when a field is added without one; the private fields, and that no side
 * table lives outside the room record, are checked against the source text by
 * tests/unit/room-lifetimes.test.ts.
 *
 * This records what the code does today, not what it should do. Where the
 * two may differ, the note says so; changing that is a separate PR with a
 * failing test first. Step S4 (room-phases.ts) resets fields by these
 * lifetimes, and its test checks every one.
 */
export type Lifetime =
  /** As long as the room: its settings, counters that only grow. */
  | "room"
  /** As long as a player holds the seat: who they are and what they wear. */
  | "seat"
  /**
   * Until the way back to the pick (finished → lobby, the `lobby`
   * handler): the pick itself, and what a match leaves on a seat until then.
   */
  | "pick"
  /** Reset when a match starts (`Arena.start()`, `startArena()`). */
  | "match"
  /** Reset when a round starts (`Arena.resetRound()`). */
  | "round"
  /**
   * Never reset on its own: rewritten every tick or snapshot, read only
   * while its own timer or another field says it is live, or bookkeeping
   * that empties itself.
   */
  | "derived";

/** The data fields of a type (its methods and function-valued fields left out). */
type DataKeys<T> = {
  [K in keyof T]-?: T[K] extends (...args: never[]) => unknown ? never : K;
}[keyof T];

export const FIGHTER_LIFETIME: Record<keyof Fighter, Lifetime> = {
  id: "seat",
  name: "seat",
  connected: "seat",
  title: "seat",
  titleColor: "seat",
  rank: "seat",
  avatar: "seat",
  pet: "seat",
  raidLook: "seat",
  championLooks: "seat",
  raidClears: "seat",
  /** A raid boss, a Spire Echo or elite: what the seat is, from its creation. */
  raidBoss: "seat",
  echo: "seat",
  elite: "seat",
  healthScale: "seat",
  /** Story mode's Fawnfare: seated by its room (story/floor/). */
  body: "seat",
  /** Kept across matches (2v2 sides stay); Free-for-all reassigns it at start. */
  team: "seat",
  /** The Spire's Fleet blessing: set when a blessing is picked, kept for the climb. */
  dashCd: "seat",
  /** The input sequence answered: only grows. */
  ack: "seat",
  /**
   * The ring `character` has earned: `Arena.wear()` sets it from `flairs`
   * whenever the fighter changes (#1179).
   */
  flair: "derived",
  /**
   * Read from the database when the client asks and again after each
   * match in the room (server.ts readStreak/readStreaks, #1178).
   */
  streak: "seat",
  character: "pick",
  locked: "pick",
  browse: "pick",
  ready: "pick",
  /** Left the match for good: out until the way back to the pick. */
  out: "pick",
  ult: "match",
  stats: "match",
  rites: "match",
  riteOffer: "match",
  x: "round",
  y: "round",
  hp: "round",
  vx: "round",
  vy: "round",
  angle: "round",
  cooldowns: "round",
  gems: "round",
  basicAt: "round",
  dashAt: "round",
  jumpAt: "round",
  dashUntil: "round",
  jumpUntil: "round",
  statuses: "round",
  immuneUntil: "round",
  recoveryUntil: "round",
  charge: "round",
  channel: "round",
  clone: "round",
  plates: "round",
  plateAt: "round",
  moss: "round",
  mossAt: "round",
  mossStill: "round",
  burrow: "round",
  cyclone: "round",
  tether: "round",
  pound: "round",
  grab: "round",
  lastInput: "round",
  /** Read only while `dashUntil` runs. */
  dashX: "derived",
  dashY: "derived",
  /** Carries its own `until` (the end of its dash); not reset by resetRound. */
  ricochet: "derived",
  /** Written per snapshot for one viewer, never kept. */
  veiled: "derived",
  /** Ticks waiting on held inputs; dropped with the input queue. */
  held: "derived",
};

/** `Arena`'s public data fields. */
export const ARENA_LIFETIME: Record<DataKeys<Arena>, Lifetime> = {
  code: "room",
  mode: "room",
  /** Set with the room; a rotating room draws a new one at each start. */
  arenaId: "room",
  practice: "room",
  bots: "room",
  mutators: "room",
  rotateArenas: "room",
  fixedCourt: "room",
  botPets: "room",
  arcade: "room",
  introWins: "room",
  petSeed: "room",
  /** The seats themselves. */
  players: "room",
  /** The room's clock and event counters: only grow. */
  time: "room",
  serial: "room",
  lockSerial: "room",
  /** The phase itself: what room-phases.ts (S4) will own. */
  phase: "room",
  /** Each player's verified mastery rings, by fighter (#1179). */
  flairs: "seat",
  /** First picks, kept for rematches; `restoreChosen()` clears them. */
  chosen: "pick",
  lockOrder: "pick",
  round: "match",
  scores: "match",
  winner: "match",
  roundWinner: "match",
  teamScores: "match",
  winnerTeam: "match",
  roundWinnerTeam: "match",
  roundLog: "match",
  playTime: "match",
  matchId: "match",
  matchTag: "match",
  activityStatus: "match",
  activityEligible: "match",
  engaged: "match",
  /** Casts and hits per ability, for the match summary. */
  skillLog: "match",
  legacyCourts: "match",
  instructionsReady: "match",
  overtime: "round",
  crown: "round",
  gems: "round",
  banked: "round",
  courtGoals: "round",
  projectiles: "round",
  zones: "round",
  orbs: "round",
  nextOrb: "round",
  petReady: "round",
  petReflects: "round",
  /** Set by each phase change and pause. */
  previousPhase: "derived",
  deadline: "derived",
  roundEndedAt: "derived",
  hazardClock: "derived",
  nextPracticeZone: "derived",
  /** The last 80 events, a ring. */
  events: "derived",
  /** Getters: computed from the fields above. */
  crownZone: "derived",
  introRounds: "derived",
  roundsToWin: "derived",
  orbInterval: "derived",
  size: "derived",
  minPlayers: "derived",
  sides: "derived",
};

/**
 * `Arena`'s fields that hold a function (the type above can't tell them from
 * methods): the room's seeded dice and each seat's courts version, set
 * when the room is made.
 */
export const ARENA_HOOK_LIFETIME: Record<"random" | "courtsVersion", Lifetime> =
  {
    random: "room",
    courtsVersion: "room",
  };

/**
 * `Arena`'s private fields, by name (`keyof` can't see them): the test
 * checks this list against simulation.ts.
 */
export const ARENA_PRIVATE_LIFETIME: Record<string, Lifetime> = {
  lastCourt: "room",
  botPetGiven: "seat",
  inputTally: "match",
  /** Dashes and orbs, for the achievements (simulation.ts movesOf). */
  moves: "match",
  courtSent: "match",
  practiceCourt: "match",
  bufferedSkills: "round",
  heldNow: "round",
  lateSteps: "round",
  inputQueues: "round",
  rushes: "round",
  ambushes: "round",
  cycloneHits: "round",
  zips: "round",
  trail: "round",
  rayHits: "round",
  surfs: "round",
  leaps: "round",
  carried: "round",
  waveFollowed: "round",
  coneStreak: "round",
  restBursts: "round",
  nextGem: "round",
  orbTurn: "round",
  orbWave: "round",
  nextDrain: "round",
  /**
   * Keyed by zone ids and times that only grow, so old entries are never
   * read; resetRound doesn't clear them (a small leak for a room's life,
   * plan section 4).
   */
  quakes: "derived",
  rodHits: "derived",
  trampled: "derived",
  /** Guards against a reflection reflecting. */
  petReflecting: "derived",
  /** True only while overtime's drain takes its health. */
  draining: "derived",
};

/**
 * What server.ts keeps about a room beside it: the fields of its
 * `RoomRecord` (room-record.ts, step S8), once 16 side tables. The
 * compiler checks every field has a lifetime here.
 */
export const SIDE_TABLE_LIFETIME: Record<keyof RoomRecord, Lifetime> = {
  quickRooms: "room",
  fillLevels: "room",
  listings: "room",
  customRooms: "room",
  partyFills: "room",
  noBots: "room",
  /** Which account holds each seat. */
  fighterAccounts: "seat",
  /** Only the first pick after matchmaking runs on it; cleared at start. */
  pickClocks: "match",
  /** The result last saved (a sentinel against saving twice). */
  raidSaves: "match",
  /** What each room's snapshots last sent. */
  eventCursors: "derived",
  metaTrackers: "derived",
  idleSent: "derived",
  deltaRooms: "derived",
  fullWanted: "derived",
  metaWanted: "derived",
  /** A climb being checked against storage. */
  spireChecks: "derived",
};
