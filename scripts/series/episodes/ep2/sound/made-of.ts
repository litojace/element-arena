/** What each sound of the plan (plan/sounds.ts) is made of: by the plan's own
 *  words, so that what is written there is what is heard. */
import { LAMPS_BACK, stays, wakes } from "../plan/lamps-back";
import { FOOTFALLS } from "./footfalls";

/** One of the makers of sound/foley.ts or a bed, from `at` on in the sound's
 *  own seconds. */
export interface Part {
  kind: string;
  at?: number;
  /** For so long; `true`: as long as the plan says. */
  for?: number | true;
  every?: number;
  /** What scrapes along: so many times as fast. */
  quick?: number;
  /** Which of several alike. */
  nth?: number;
  /** When each foot comes down, in the sound's own seconds. */
  lands?: readonly number[];
  /** So many dB beside what the plan says. */
  db?: number;
}
const one = (kind: string, more: Omit<Part, "kind"> = {}): Part[] => [
  { kind, ...more },
];
/** The same one more than once. */
const at = (kind: string, times: readonly number[], db = 0): Part[] =>
  times.map((it) => ({ kind, at: it, db }));
const all = true;
/** Each lamp of shot 63 that comes back, either way (plan/lamps-back.ts). */
const LAMPS_WAKE = Object.fromEntries(
  LAMPS_BACK.names.flatMap((name, nth) => [
    [wakes(name, "soft"), one("lamp-tinks", { nth })],
    [wakes(name, "clear"), one("lamp-clunks", { nth })],
    [stays(name), one("lamp-stays", { nth, for: all })],
  ]),
);
/** In 40, between its words: none on one. */
const IRON_TICKS = [0.12, 0.6, 3.7] as const;

export const MADE_OF: Readonly<Record<string, readonly Part[]>> = {
  ...FOOTFALLS,
  // The box.
  "the box slides on marble and flour": one("box-slides", { for: all }),
  "the box slides, farther off": one("box-slides", { for: all }),
  "the box is off, quicker and quicker": [
    { kind: "box-slides", for: 0.32, quick: 1.12 },
    { kind: "box-slides", at: 0.24, for: 0.5, quick: 1.35, db: 1.5 },
  ],
  // (Away from us: each stretch softer than the one before, one into the next.)
  "the box slides away, quick, farther and farther off": [
    { kind: "box-slides", for: 0.8, quick: 1.4, db: 6 },
    { kind: "box-slides", at: 0.7, for: 0.9, quick: 1.45, db: 2.5 },
    { kind: "box-slides", at: 1.5, for: 1.4, quick: 1.4 },
  ],
  "the box slides, one shove": one("box-slides", { for: all }),
  "the flour rolls over the floor and lies down": one("flour-falls", {
    for: all,
  }),
  "the iron ticks as it cools, further and further apart": at(
    "iron-tick",
    IRON_TICKS,
  ),
  "the box starts to slide": one("box-slides", { for: all }),
  "box set down on marble": one("box-down"),
  "box torn off the bench": [
    ...one("box-slides", { for: 0.25 }),
    ...one("swish", { at: 0.05 }),
  ],
  "paws and scales on the box's wood": at("pats", [0, 0.16, 0.38]),
  KNOCK: one("box-knock"),
  "knock, smaller": one("box-knock"),
  "knock, smallest": one("box-knock"),
  "the box turns twice": at("swish", [0, 0.5]),
  "the box lands in two arms": one("soft-thud"),
  "stamp: one dry thud on wood": one("stamp"),
  // Feet, paws, heads.
  "heels plow through flour": one("flour-plowed", { for: all }),
  "heels plow": one("flour-plowed", { for: all }),
  "tiptoe steps, one pluck of wood each": one("tiptoe-plucks", {
    ...{ for: all, every: 0.37 },
  }),
  "Mossloth's slow step": one("slow-step"),
  "Mossloth's slow step, once": one("slow-step"),
  "Mossloth's slow step, once, small, below": one("slow-step"),
  "Mossloth's slow step, the last": one("slow-step"),
  "one long skid under the white": one("flour-plowed", { for: all }),
  "a soft bump under the white": one("soft-thud", { db: -8 }),
  "scaly feet shift": at("pats", [0, 0.17]),
  "heels hit iron": one("lid-rap", { db: -4 }),
  "paw takes hold of the tail: small squeak": one("squeak", { for: 0.12 }),
  "paw takes paw, twice": at("pats", [0, 0.58]),
  "knees knock, very soft": one("knees-knock", { for: all }),
  "knees knock": one("knees-knock", { for: all }),
  "head tilts: a slow wooden creak": one("slow-creak", { for: all }),
  "the head turns: one long slow creak": one("slow-creak", { for: all }),
  "the arm starts up: a slow creak": one("slow-creak", { for: all }),
  "swish of the arm": one("swish"),
  "a pat on the chest, and flour off it": [
    ...one("pats"),
    ...one("puff", { for: 0.3, db: -6 }),
  ],
  "three heads turn: cloth and fur": one("rustle", { for: all }),
  "sneeze: a puff of flour": one("puff", { for: all }),
  "one sniff": one("sniff", { for: 0.35 }),
  // Looks and moods.
  "ears drop: a small falling slide whistle": one("slide-down", { for: all }),
  "shadow shrinks: a slide whistle down": one("slide-down", { for: all }),
  "sinks behind the box: a slow slide whistle down": one("slide-down", {
    for: all,
  }),
  "eyes left, right, up: three wood ticks": at("wood-ticks", [0, 0.3, 0.6]),
  "eyes left, eyes right: two wood ticks": at("wood-ticks", [0, 0.5]),
  "stiff grin: a tiny ting": one("ting"),
  "star eyes: two high tings": one("star-eyes"),
  "a sweat drop: one plink": one("plink"),
  "one wood tick a door as the paw counts": one("wood-ticks", {
    ...{ for: all, every: 0.4 },
  }),
  "one eye opens: a tiny pop": one("tiny-pop"),
  // The kitchen.
  "wooden door opens": one("shop-door"),
  "shop bell, one ring": one("shop-bell"),
  "bulb ticks as it cools": one("bulb-tick"),
  "bulb ticks, nearer": one("bulb-tick"),
  "very faint: its power falls": one("lamp-out"),
  "a lamp's power falls, far": one("lamp-out"),
  "a lamp's power falls, nearer": one("lamp-out"),
  "a lamp's power falls, lower and nearer": one("lamp-out"),
  "a lamp's power falls, the lowest, right over them": one("lamp-out"),
  "bulb over the box hums on": one("bulb-on"),
  ...LAMPS_WAKE,
  chop: one("chop"),
  "chop, the hardest": one("chop-hard"),
  "paper bag drops": one("bag-drops"),
  "paper bag taken up": one("paper-bag", { for: all }),
  "the bag taken off the floor: paper": one("paper-bag", { for: all }),
  "the bag put down: paper": one("bag-drops", { db: -8 }),
  "two lamps come back: a tiny tink": one("ting", { db: -8 }),
  "one small step back": one("soft-paw"),
  "small feet turn round in the dark": at("soft-paw", [0, 0.09, 0.2]),
  "cream onto a spoon, off: one soft splat": one("plop", { db: -6 }),
  "quick feet, and a hop onto wood": at("soft-paw", [0, 0.13, 0.24, 0.48]),
  "Voltkit trots past: soft paws": at("soft-paw", [0, 0.14, 0.31, 0.44, 0.6]),
  "down on its knees: scales on marble": one("pats"),
  "one chestnut rolls and stops": one("nut-rolls", { for: all }),
  "flour sack bursts: deep soft whump": one("flour-whump"),
  "flour settles": one("flour-falls", { for: all }),
  "last flour trickles down": one("flour-falls", { for: all }),
  "Voltkit lands in the drift: poof": [
    ...one("soft-thud"),
    ...one("puff", { for: 0.6, db: -2 }),
  ],
  // Spoon and cakes.
  "spoon cuts the air, twice": at("swish", [0, 0.5]),
  "spoon cuts the air": one("swish"),
  "spoon goes up": one("swish"),
  "spoon whirls up; thunk in the beam": [
    ...one("swish", { for: 0.17, db: -4 }),
    ...one("thunk", { at: 0.17 }),
  ],
  "one rap of the spoon on the lid": one("lid-rap"),
  "the spoon slips a little: a creak": one("slow-creak", { for: all }),
  "the box goes up before its face: a swish": one("swish"),
  "the spoon creaks loose": one("slow-creak", { for: all }),
  "spoon on tile: clonk, one small bounce": [
    ...one("spoon-clonk"),
    ...one("spoon-clonk", { at: 0.26, db: -11 }),
  ],
  // The street.
  "the chimney hiccups: a soft hollow pof": [
    ...one("tiny-pop", { db: -8 }),
    ...one("soft-thud", { db: -4 }),
    ...one("puff", { for: 0.5, db: -2 }),
  ],
  "the spoon laid on marble: one small tap": one("spoon-clonk", { db: -9 }),
  "the spoon taken off marble: a small tap": one("spoon-clonk", { db: -13 }),
  "up onto the bench: soft paws": at("soft-paw", [0, 0.09]),
  "down off the bench: soft paws": at("soft-paw", [0, 0.07]),
  "spoon snatched off the tile": one("swish", { for: 0.2 }),
  "one crunch of roasted chestnut": one("crunch"),
  crunch: one("crunch"),
  chews: one("chews"),
  "one small gulp": one("plop", { db: -7 }),
  "the chestnut lands on the cake: a soft plop": one("plop"),
  // Fire.
  "fire rolls up as we reach it": one("fire-swells", { for: all }),
  "stitches jump: three small pops": at("tiny-pop", [0, 0.12, 0.22]),
  "a flame pops out of the flour: fwp": one("flame-pop"),
  "the flames come back: a tiny breath": one("flame-pop", { db: -4 }),
  "snort: a spit of sparks": one("spark", { for: all }),
  "the orb charges: a hum that climbs": one("orb-hums", { for: all }),
  "the bolt flies: one bright zip": one("bolt-flies", { for: all }),
  "the bolt goes into the sack: zap, and a thud": [
    ...one("zap"),
    ...one("soft-thud", { db: -3 }),
  ],
  "the box catches on a joint: one soft bump": one("soft-thud"),
  "leap: whoosh up": one("jump"),
  "lands on marble, the bench hums": one("bench-hums"),
  // (Whole when the blaze is, 1 s after the spark; it burns until the throw.)
  "the chestnut catches fire: a spark, then more and more": [
    ...one("flame-pop", { db: -14 }),
    ...one("fire", { for: all, db: -4 }),
    ...one("fire-swells", { for: all }),
  ],
  "throw: whoosh": one("jump"),
  "burning chestnut flies past": one("fire-flies", { for: all }),
  "the oven blows: a deep fire burst that rolls out": [
    ...one("fire-burst"),
    ...one("flour-whump", { db: -7 }),
    ...one("fire-swells", { for: 0.75, db: -5 }),
  ],
  "the oven draws its breath: one gulp": one("fire-gulp"),
  "iron door slams and rings": one("iron-door"),
  "flame roars up twice as tall": one("fire-swells", { for: all }),
  "Cindrake's flame gutters": one("flame-gutters", { for: all }),
  // Slow time.
  "a whistle sinks with it": one("whistle-sinking", { for: 3.3 }),
  "Sloth Time: a bubble swells": one("bubble", { for: all }),
  "the bubble hums lower and lower": one("bubble", { for: all }),
  // The ink.
  "wet tick, behind": one("ink"),
  "wet ink creeps down the wall": one("ink-creeps"),
  "scritch: chalk on wood, very close": one("chalk-down"),
  "scritch: chalk on wood, the second stroke": one("chalk-round"),
  "the eye opens: one wet click": one("eye-opens"),
  "the eye's string slides down": one("eye-string"),
};
/** What goes on over the cuts. `falls`: from when in its seconds it is so much
 *  of what it was (the lamps of shot 57). */
export interface Behind extends Part {
  falls?: readonly (readonly [at: number, k: number])[];
}
const WITH_THE_LAMPS = [
  [0.2, 0.8],
  [0.8, 0.5],
  [1.3, 0.25],
  [1.8, 0],
] as const;
export const BEHIND: Readonly<Record<string, readonly Behind[]>> = {
  "a trace of air": one("trace-of-air", { db: -14 }),
  "oven fire, close": one("oven-fire"),
  "evening street, a light wind": one("wind"),
  "kitchen at night, a low room tone, and the oven far off": [
    ...one("night-kitchen"),
    ...one("oven-fire", { db: -4 }),
  ],
  "the lamps hum on the tune's last note": one("lamp-hum", { db: -6 }),
  "room tone; oven fire, nearer": [
    ...one("night-kitchen", { db: -6 }),
    ...one("oven-fire"),
  ],
  "night street, one cricket far off": [
    ...one("wind", { db: -9 }),
    ...one("crickets", { db: -2 }),
  ],
  "oven fire, louder with each shot": one("oven-fire"),
  "iron ticks as it cools": one("iron-ticks", { for: all }),
  "room tone": one("night-kitchen"),
  "room tone and the lamps' hum, less with every lamp": [
    { kind: "night-kitchen", falls: WITH_THE_LAMPS },
    { kind: "lamp-hum", db: -6, falls: WITH_THE_LAMPS },
  ],
};
