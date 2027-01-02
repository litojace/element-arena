/**
 * How loud a comic plays each cue (docs/story-audio/direction.md, "The
 * mix"). With so few on a panel, each has to be heard, and none may startle:
 * so every one stands on a rung, however loud its recording is. The other
 * places that play these cues (the Octave's moves, the premiere, the
 * Plaza's fountain) mix them on their own.
 *
 * A cue with no trim plays at its own level: the Hum, the sour note, the
 * "mm" and the finale's notes are as the owner chose them by ear. A bubble's
 * pop has a level of its own (bubble-pops.ts).
 */
import type { ComicCue } from "./index";
import { GESTURE_CUES } from "./gestures";

/** A rung's level: the loudest 50 ms in a phone's range, at the default
 *  sliders, as sounds/files/*.levels.json measures it (dB; the Lobby's song
 *  averages -37 so). The mix table in docs/story-audio/direction.md is read
 *  off a film, on a meter 2.6 dB lower: -29, -30, -34 and -40 there. */
export const RUNG_DB = {
  /** A blow the panel is about: the KRUMP. */
  hit: -26.4,
  /** The clean note a Keeper gives back. */
  note: -27.4,
  /** The ground shaking underfoot, a load of rocks coming down: a deep
   *  sound, which a phone plays less of than it is measured at. */
  shake: -28.9,
  /** Everything else that happens. */
  effect: -31.4,
  /** A gesture's cartoon sound: low notes, which a phone plays softer than
   *  this says; in a comic it is well under the bubbles' pop. */
  light: -31.5,
  /** What goes on and on (rain, a fountain): it is heard for longer. */
  steady: -37.4,
} as const;
export type Rung = keyof typeof RUNG_DB;

/** The notes given back, and the one the newcomer answers with. */
const NOTES: readonly ComicCue[] = [
  "keeperNote",
  ...(["givesDo", "givesRe", "givesMi", "givesFa"] as const),
  ...(["givesSol", "givesLa", "givesTi"] as const),
];

const HITS: readonly ComicCue[] = [
  "burst",
  "bonk",
  "gateBonk",
  "greatSplash",
  "quakeBig",
  "thunder",
];

const SHAKES: readonly ComicCue[] = ["quake", "rockfall"];

const STEADY: readonly ComicCue[] = [
  ...(["chew", "clothWipes", "current", "fires", "flame"] as const),
  ...(["flameFlutters", "fountain", "hotAir", "lap", "muffled"] as const),
  ...(["pencilWrites", "purrs", "rainEnds", "shimmer", "sizzle"] as const),
  ...(["stoneDust", "stoneLoose", "stonePebble"] as const),
  ...(["surge", "trickle"] as const),
];

const LIGHT: readonly ComicCue[] = Object.keys(
  GESTURE_CUES,
) as (keyof typeof GESTURE_CUES)[];

/** The rung a cue stands on in a comic. */
export function rungOf(cue: ComicCue): Rung {
  if (NOTES.includes(cue)) return "note";
  if (SHAKES.includes(cue)) return "shake";
  if (HITS.includes(cue)) return "hit";
  if (LIGHT.includes(cue)) return "light";
  return STEADY.includes(cue) ? "steady" : "effect";
}

/**
 * What brings each cue's recording to its rung (dB), as measured;
 * `scripts/story-audio/levels.ts` prints them,
 * tests/unit/story-comic-rungs.test.ts holds them.
 */
export const TRIM_DB: Readonly<Partial<Record<ComicCue, number>>> = {
  band: 6.0,
  bandChord: 6.0,
  bleat: 12.5,
  blip: 8.2,
  boing: 6.6,
  bonk: 4.9,
  breaker: 13.1,
  breath: 12.1,
  breathOut: 12.3,
  bump: 7.0,
  burst: 5.2,
  cackle: 4.9,
  cackleFar: 12.8,
  cardTurn: 3.9,
  chair: 14.0,
  chew: 11.7,
  chime: 11.7,
  clang: 2.8,
  clothStir: 7.0,
  clothWipes: 6.1,
  columnTips: 8.9,
  cork: 8.7,
  corkPop: 6.6,
  creak: 14.1,
  crowdGasp: 6.9,
  crystalChime: 11.2,
  cup: 14.8,
  current: 9.3,
  drip: 11.6,
  farCrow: 3.4,
  fireCatch: 7.4,
  fires: 4.5,
  flame: 10.1,
  flameFlutters: 5.6,
  flutter: 14.8,
  fountain: 8.6,
  fray: 8.1,
  gasp: 16.1,
  gateBonk: 12.0,
  gateRises: 9.1,
  givesDo: -0.2,
  givesFa: -0.2,
  givesLa: -0.2,
  givesMi: -0.2,
  givesRe: -0.2,
  givesSol: -0.2,
  givesTi: -0.2,
  glassChime: 11.1,
  glassRise: 6.6,
  glassTink: 12.4,
  greatSnore: 5.2,
  greatSplash: 7.5,
  grumble: 10.9,
  handBell: 9.3,
  hop: 13.3,
  hotAir: -2.2,
  iceCrack: 3.6,
  iceSlide: 8.3,
  keeperNote: -0.2,
  kettleSings: 9.0,
  knockLeaves: 7.6,
  knot: 12.7,
  lanternCatch: 6.6,
  lanternCreak: 10.8,
  lap: 7.7,
  leavesStir: 4.5,
  lever: 7.9,
  logs: 9.3,
  longBubble: 9.9,
  muffled: 7.8,
  nut: 14.8,
  oars: 12.4,
  onTheWire: 5.4,
  paddle: 5.1,
  paper: 13.2,
  patter: 11.8,
  pencilWrites: 3.8,
  pop: 8.7,
  pops: 6.9,
  pound: 11.6,
  powerDown: 5.3,
  puff: 8.5,
  purrs: 2.3,
  pyrandaSqueak: 9.7,
  quake: 7.1,
  quakeBig: 6.8,
  quakeFar: 7.8,
  rainEnds: 8.4,
  rockfall: 7.3,
  settle: 10.6,
  shellScrape: 13.3,
  shimmer: 10.0,
  shutters: 10.2,
  sitDown: 5.0,
  sizzle: 6.8,
  smallYawn: 9.5,
  snore: 7.8,
  snort: 3.0,
  softBump: 9.6,
  softLanding: 9.3,
  sparkCatch: 7.8,
  sparkThrow: 10.1,
  splash: 5.6,
  sproing: 2.3,
  squeak: 13.3,
  static: 14.2,
  stepStone: 5.9,
  stepsAway: 15.4,
  stoneLands: 2.9,
  stoneCrack: 7.8,
  stoneDust: 6.6,
  stoneKnock: 6.6,
  stoneLoose: 3.0,
  stonePebble: 5.6,
  strum: 7.0,
  surge: 8.7,
  swallow: 9.6,
  tailSlide: 14.0,
  teaBell: 6.5,
  thunder: 9.6,
  tinyBump: 9.2,
  touchDown: 3.6,
  tramBell: 6.6,
  trickle: 9.3,
  water: 9.7,
  wave: 6.9,
  wetPop: 5.5,
  whistle: 9.3,
  whoosh: 6.6,
  wobble: 10.7,
  yawn: 7.2,
  yawnNear: 7.6,
};

/** What a comic multiplies a cue's volume by. */
export const rungGain = (cue: ComicCue) => 10 ** ((TRIM_DB[cue] ?? 0) / 20);
