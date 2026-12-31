/**
 * How loud a comic plays each cue (docs/story-audio/direction.md, "The
 * mix"). With one sound a panel, each has to be heard, and none may startle:
 * so every one stands on a rung, however loud its recording is. The other
 * places that play these cues (the Octave's moves, the premiere, the
 * Plaza's fountain) mix them on their own.
 *
 * A cue with no trim plays at its own level: the Hum, the sour note, the
 * "mm" and the finale's notes are as the owner chose them by ear.
 */
import type { ComicCue } from "./index";

/** A rung's level: the loudest 50 ms in a phone's range, at the default
 *  sliders (dB; the Lobby's song averages -37). */
export const RUNG_DB = {
  /** A blow the panel is about: the KRUMP. */
  hit: -29,
  /** The clean note a Keeper gives back. */
  note: -30,
  /** Everything else that happens. */
  effect: -36,
  /** What goes on and on (rain, a fountain): it is heard for longer. */
  steady: -40,
} as const;
export type Rung = keyof typeof RUNG_DB;

/** From far away, of an effect's level. */
export const FAR = 0.5;

const HITS: readonly ComicCue[] = [
  "burst",
  "bonk",
  "gateBonk",
  "greatSplash",
  "thunder",
];

const STEADY: readonly ComicCue[] = [
  ...(["breeze", "buzz", "chew", "current", "fires", "flame"] as const),
  ...(["flameFlutters", "fountain", "hotAir", "lap", "muffled"] as const),
  ...(["polish", "purrs", "rain", "rainEnds", "shimmer", "sizzle"] as const),
  ...(["surge", "trickle"] as const),
];

/** The rung a cue stands on in a comic. */
export function rungOf(cue: ComicCue): Rung {
  if (cue === "keeperNote") return "note";
  if (HITS.includes(cue)) return "hit";
  return STEADY.includes(cue) ? "steady" : "effect";
}

/**
 * What brings each cue's recording to its rung (dB), as measured;
 * `scripts/story-audio/levels.ts` prints them,
 * tests/unit/story-comic-rungs.test.ts holds them.
 */
export const TRIM_DB: Readonly<Partial<Record<ComicCue, number>>> = {
  aww: -0.2,
  band: 1.4,
  bandChord: 1.4,
  bleat: 7.9,
  blip: 3.6,
  boing: 2.0,
  bonk: 2.3,
  boo: 1.8,
  breaker: 8.5,
  breath: 7.5,
  breathOut: 7.7,
  breeze: -1.4,
  bump: 2.4,
  burst: 2.6,
  buzz: 2.1,
  cackle: 0.3,
  cardTurn: -0.7,
  chair: 9.4,
  cheer: 4.3,
  chew: 9.1,
  chime: 7.1,
  clang: -1.8,
  clothStir: 2.4,
  copyGiggle: 3.9,
  cork: 4.1,
  creak: 9.5,
  crowdGasp: 2.3,
  crystalChime: 6.6,
  cup: 10.2,
  current: 6.7,
  drip: 7.0,
  fanfare: 0.3,
  fires: 1.9,
  flame: 7.5,
  flameFlutters: 3.0,
  flap: 5.7,
  flutter: 10.2,
  fountain: 6.0,
  fray: 3.5,
  frog: 9.5,
  gasp: 11.6,
  gateBonk: 9.4,
  glassChime: 6.5,
  glassRise: 2.0,
  glassTink: 7.8,
  greatSnore: 0.6,
  greatSplash: 4.9,
  grumble: 6.3,
  handBell: 4.7,
  hop: 8.7,
  hotAir: -4.8,
  iceCrack: -1.0,
  keeperNote: -2.8,
  kettleSings: 4.4,
  knot: 8.1,
  lanternCatch: 2.0,
  lanternCreak: 6.2,
  lap: 5.1,
  leavesStir: -0.1,
  lever: 3.3,
  logs: 4.7,
  longBubble: 5.3,
  muffled: 5.0,
  nut: 10.2,
  oars: 7.8,
  onTheWire: 0.8,
  paper: 8.6,
  patter: 7.2,
  polish: 4.7,
  pops: 2.3,
  pound: 7.0,
  powerDown: 0.7,
  puff: 3.9,
  purrs: -0.3,
  pyrandaSqueak: 5.1,
  rain: 6.0,
  rainEnds: 5.8,
  rumble: 3.7,
  scuffle: 13.3,
  settle: 6.0,
  shellHum: 6.0,
  shellScrape: 8.7,
  shimmer: 7.4,
  shutters: 5.6,
  sigh: 11.2,
  sitDown: 0.4,
  sizzle: 4.2,
  slide: 4.9,
  smallYawn: 4.9,
  snore: 3.2,
  snort: -1.6,
  softCheer: 5.8,
  softLanding: 4.7,
  sparkCatch: 3.2,
  sparkThrow: 5.5,
  splash: 1.0,
  sproing: -2.3,
  squeak: 8.7,
  static: 9.6,
  stepPlanks: 2.3,
  stepStone: 1.3,
  stepsAway: 10.8,
  strum: 2.4,
  surge: 6.1,
  swallow: 5.0,
  tailSlide: 9.4,
  teaBell: 1.9,
  thunder: 7.0,
  tinyBump: 4.6,
  touchDown: -1.0,
  tramBell: 2.0,
  trickle: 6.7,
  water: 5.1,
  wave: 2.3,
  wetPop: 0.9,
  wetSteps: 7.2,
  whistle: 4.7,
  whoosh: 2.0,
  wobble: 6.1,
  yawn: 2.8,
};

/** What a comic multiplies a cue's volume by. */
export const rungGain = (cue: ComicCue) => 10 ** ((TRIM_DB[cue] ?? 0) / 20);
