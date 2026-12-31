/**
 * How loud a comic plays each cue (docs/story-audio/direction.md, "The
 * mix"). With one sound a panel, each has to be heard, and none may startle:
 * so every one stands on a rung, however loud its recording is. The other
 * places that play these cues (the Octave's moves, the premiere, the
 * Plaza's fountain) mix them on their own.
 *
 * A cue with no trim plays at its own level: the "mm" and the finale's notes
 * are as the owner chose them by ear.
 */
import type { ComicCue } from "./index";

/** A rung's level: the loudest 50 ms in a phone's range, at the default
 *  sliders, as sounds/files/*.levels.json measures it (dB; the Lobby's song
 *  averages -37 so). The film the owner chose from was mixed on another
 *  meter, which reads 2.6 dB lower: -29, -30, -34, -36 and -40 there. */
export const RUNG_DB = {
  /** A blow the panel is about: the KRUMP. */
  hit: -26.4,
  /** The clean note a Keeper gives back. */
  note: -27.4,
  /** The Hum and the sour note: under a Keeper's clean one, over the rest. */
  plot: -31.4,
  /** Everything else that happens. */
  effect: -33.4,
  /** What goes on and on (rain, a fountain): it is heard for longer. */
  steady: -37.4,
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

const PLOT: readonly ComicCue[] = ["hum", "sour"];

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
  if (PLOT.includes(cue)) return "plot";
  return STEADY.includes(cue) ? "steady" : "effect";
}

/**
 * What brings each cue's recording to its rung (dB), as measured;
 * `scripts/story-audio/levels.ts` prints them,
 * tests/unit/story-comic-rungs.test.ts holds them.
 */
export const TRIM_DB: Readonly<Partial<Record<ComicCue, number>>> = {
  aww: 2.4,
  band: 4.0,
  bandChord: 4.0,
  bleat: 10.5,
  blip: 6.2,
  boing: 4.6,
  bonk: 4.9,
  boo: 4.4,
  breaker: 11.1,
  breath: 10.1,
  breathOut: 10.3,
  breeze: 1.2,
  bump: 5.0,
  burst: 5.2,
  buzz: 4.7,
  cackle: 2.9,
  cardTurn: 1.9,
  chair: 12.0,
  cheer: 6.9,
  chew: 11.7,
  chime: 9.7,
  clang: 0.8,
  clothStir: 5.0,
  copyGiggle: 6.5,
  cork: 6.7,
  creak: 12.1,
  crowdGasp: 4.9,
  crystalChime: 9.2,
  cup: 12.8,
  current: 9.3,
  drip: 9.6,
  fanfare: 2.9,
  fires: 4.5,
  flame: 10.1,
  flameFlutters: 5.6,
  flap: 8.3,
  flutter: 12.8,
  fountain: 8.6,
  fray: 6.1,
  frog: 12.1,
  gasp: 14.2,
  gateBonk: 12.0,
  glassChime: 9.1,
  glassRise: 4.6,
  glassTink: 10.4,
  greatSnore: 3.2,
  greatSplash: 7.5,
  grumble: 8.9,
  handBell: 7.3,
  hop: 11.3,
  hotAir: -2.2,
  hum: 7.0,
  iceCrack: 1.6,
  keeperNote: -0.2,
  kettleSings: 7.0,
  knot: 10.7,
  lanternCatch: 4.6,
  lanternCreak: 8.8,
  lap: 7.7,
  leavesStir: 2.5,
  lever: 5.9,
  logs: 7.3,
  longBubble: 7.9,
  muffled: 7.6,
  nut: 12.8,
  oars: 10.4,
  onTheWire: 3.4,
  paper: 11.2,
  patter: 9.8,
  polish: 7.3,
  pops: 4.9,
  pound: 9.6,
  powerDown: 3.3,
  puff: 6.5,
  purrs: 2.3,
  pyrandaSqueak: 7.7,
  rain: 8.6,
  rainEnds: 8.4,
  rumble: 6.3,
  scuffle: 15.9,
  settle: 8.6,
  shellHum: 8.6,
  shellScrape: 11.3,
  shimmer: 10.0,
  shutters: 8.2,
  sigh: 13.8,
  sitDown: 3.0,
  sizzle: 6.8,
  slide: 7.5,
  smallYawn: 7.5,
  snore: 5.8,
  snort: 1.0,
  softCheer: 8.4,
  softLanding: 7.3,
  sour: 7.0,
  sparkCatch: 5.8,
  sparkThrow: 8.1,
  splash: 3.6,
  sproing: 0.3,
  squeak: 11.3,
  static: 12.2,
  stepPlanks: 4.9,
  stepStone: 3.9,
  stepsAway: 13.4,
  strum: 5.0,
  surge: 8.7,
  swallow: 7.6,
  tailSlide: 12.0,
  teaBell: 4.5,
  thunder: 9.6,
  tinyBump: 7.2,
  touchDown: 1.6,
  tramBell: 4.6,
  trickle: 9.3,
  water: 7.7,
  wave: 4.9,
  wetPop: 3.5,
  wetSteps: 9.8,
  whistle: 7.3,
  whoosh: 4.6,
  wobble: 8.7,
  yawn: 5.4,
};

/** What a comic multiplies a cue's volume by. */
export const rungGain = (cue: ComicCue) => 10 ** ((TRIM_DB[cue] ?? 0) / 20);
