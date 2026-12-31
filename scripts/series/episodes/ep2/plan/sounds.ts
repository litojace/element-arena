/** What is heard in each shot beside the voices: sound-script.mts writes it out
 *  with the film's times. */

/** Against a voice, in dB. */
export const LEVELS = {
  front: 0,
  beside: -6,
  under: -12,
  far: -18,
  barely: -24,
} as const;
export type Level = keyof typeof LEVELS;
/** What, from and to in seconds of its shot, how loud: one of those, or its own dB. */
export type Sound = readonly [
  what: string,
  from: number,
  to: number,
  level: Level | number,
];

/** By shot. A shot that isn't here has no sound of its own. */
export const SOUNDS: Readonly<Record<number, readonly Sound[]>> = {
  1: [
    ["the box slides on marble and flour", 0, 2.7, "beside"],
    ["heels plow through flour", 0, 2.7, "under"],
  ],
  2: [["stamp: one dry thud on wood", 0, 0.4, "front"]],
  3: [
    ["steps on cobbles, three pairs", 0, 1, "far"],
    ["wooden door opens", 1.2, 2, "under"],
    ["shop bell, one ring", 1.5, 2, "beside"],
  ],
  4: [
    ["tiptoe steps, one pluck of wood each", 0, 1.6, "under"],
    ["Mossloth's slow step", 1.4, 1.7, "far"],
  ],
  5: [["swish of the arm", 0, 0.3, "under"]],
  6: [
    ["bulb ticks as it cools", 0.3, 0.7, "beside"],
    ["very faint: its power falls", 0.3, 0.6, -16],
    ["ears drop: a small falling slide whistle", 0.9, 1.15, "under"],
    ["bulb ticks, nearer", 1.1, 1.5, "beside"],
    ["very faint: its power falls", 1.1, 1.4, -16],
  ],
  7: [["paw takes hold of the tail: small squeak", 0, 0.2, "under"]],
  8: [
    ["one pair of steps stops", 0, 1.4, "far"],
    ["one pair of steps goes on", 1.4, 5, "far"],
  ],
  9: [
    ["eyes left, right, up: three wood ticks", 0.2, 0.9, "under"],
    ["stiff grin: a tiny ting", 2.2, 2.4, "under"],
  ],
  10: [
    ["chop", 0.3, 0.8, "front"],
    ["the bag put down: paper", 0.3, 0.65, "far"],
    ["paw takes paw, twice", 0.6, 1.4, "far"],
    ["chop", 1.4, 1.9, "front"],
    ["chop, the hardest", 2.5, 3, "front"],
  ],
  11: [["knees knock, very soft", 0, 2.4, "far"]],
  12: [["head tilts: a slow wooden creak", 0.15, 0.55, "under"]],
  13: [
    ["shadow shrinks: a slide whistle down", 0, 0.6, "beside"],
    ["Cindrake's quick little steps", 0.62, 1.3, "under"],
    ["two lamps come back: a tiny tink", 0.77, 0.95, "far"],
    ["one small step back", 1.1, 1.3, "far"],
  ],
  14: [["spoon cuts the air, twice", 0, 1, "under"]],
  15: [
    ["star eyes: two high tings", 0, 0.4, "under"],
    ["the bag taken off the floor: paper", 1, 1.4, "far"],
  ],
  16: [
    ["spoon cuts the air", 0.05, 0.3, "under"],
    ["quick feet, and a hop onto wood", 1.5, 2.05, "far"],
    // (It stands when the cut shows it.)
    ["box set down on marble", 2.12, 2.52, "beside"],
  ],
  17: [["Mossloth's slow step", 0.8, 1.1, "under"]],
  18: [
    ["one wood tick a door as the paw counts", 0.3, 1.4, "under"],
    ["fire rolls up as we reach it", 1.2, 2, "beside"],
  ],
  19: [
    ["a sweat drop: one plink", 0, 0.3, "under"],
    ["Voltkit trots past: soft paws", 1.3, 2, "far"],
  ],
  20: [
    ["spoon cuts the air", 0, 0.3, "under"],
    ["down on its knees: scales on marble", 3.86, 4.05, "far"],
  ],
  21: [["paws and scales on the box's wood", 0.55, 1, "under"]],
  22: [
    ["KNOCK", 0.3, 0.6, 3],
    ["KNOCK", 0.8, 1.1, 3],
    ["knock, smaller", 1.25, 1.45, "beside"],
    ["knock, smallest", 1.55, 1.75, "under"],
  ],
  23: [["scaly feet shift", 0.1, 0.4, "far"]],
  24: [
    ["box torn off the bench", 0.44, 0.74, "beside"],
    ["Cindrake is off with the box: soft paws", 0.49, 1.4, -15],
  ],
  25: [["Voltkit runs after it: soft paws", 0, 0.6, "far"]],
  25.5: [
    ["Cindrake runs on: soft paws", 0, 1.6, "far"],
    ["one rap of the spoon on the lid", 1.82, 2, "beside"],
  ],
  26: [
    ["paper bag drops", 0.52, 0.82, "beside"],
    ["one chestnut rolls and stops", 0.82, 1.27, "beside"],
    ["Pyranda backs away: soft paws", 0.3, 1.3, "far"],
  ],
  27: [
    ["the box slides, farther off", 0, 0.54, "far"],
    ["the box catches on a joint: one soft bump", 0.54, 0.7, "far"],
    ["the orb charges: a hum that climbs", 0.1, 1.1, "under"],
    ["the bolt flies: one bright zip", 1.1, 1.52, "beside"],
    ["the bolt goes into the sack: zap, and a thud", 1.5, 1.7, "beside"],
    ["stitches jump: three small pops", 1.68, 1.9, "under"],
    ["flour sack bursts: deep soft whump", 2.2, 2.7, -4],
  ],
  28: [
    ["flour settles", 0.45, 2.1, "under"],
    ["one long skid under the white", 0.52, 1.16, "under"],
    ["a soft bump under the white", 1.16, 1.4, "under"],
  ],
  29: [
    ["last flour trickles down", 0, 0.6, "far"],
    ["sneeze: a puff of flour", 2.23, 2.73, "beside"],
  ],
  29.5: [
    ["a flame pops out of the flour: fwp", 0.05, 0.5, "beside"],
    ["last flour trickles down", 0.2, 1.2, "far"],
  ],
  30: [
    ["leap: whoosh up", 0, 0.4, "beside"],
    ["lands on marble, the bench hums", 0.45, 0.85, "beside"],
    ["the box starts to slide", 0.55, 1.4, "beside"],
  ],
  31: [
    ["the box slides on marble and flour", 0, 2.95, "under"],
    ["the box is off, quicker and quicker", 2.9, 3.63, "under"],
    ["heels plow", 0.5, 3.63, "under"],
  ],
  32: [
    ["the box slides away, quick, farther and farther off", 0, 2.9, "far"],
    ["eyes left, eyes right: two wood ticks", 0.2, 0.9, "under"],
  ],
  33: [
    ["the box slides, one shove", 0.9, 1.3, "under"],
    ["the box slides, one shove", 1.75, 2.1, "beside"],
    ["snort: a spit of sparks", 1.75, 2.1, "under"],
    ["heels hit iron", 1.93, 2.2, "beside"],
  ],
  34: [
    ["Mossloth's slow step, once", 0, 0.3, "beside"],
    ["the arm starts up: a slow creak", 0.2, 0.75, "under"],
  ],
  35: [
    ["knees knock", 0, 0.8, "under"],
    [
      "the chestnut catches fire: a spark, then more and more",
      1.2,
      3.04,
      "under",
    ],
    ["throw: whoosh", 3.04, 3.44, "beside"],
  ],
  36: [
    ["burning chestnut flies past", 0, 1, "beside"],
    ["Mossloth's slow step, once, small, below", 0.4, 0.7, "under"],
  ],
  37: [
    ["the oven blows: a deep fire burst that rolls out", 0.01, 0.9, -3.5],
    ["the oven draws its breath: one gulp", 0.62, 1, "under"],
    ["iron door slams and rings", 1, 1.4, "front"],
  ],
  38: [["spoon whirls up; thunk in the beam", 0, 0.5, "beside"]],
  39: [
    ["the flour rolls over the floor and lies down", 0, 0.5, "far"],
    ["the box turns twice", 0, 1, "under"],
    ["Voltkit lands in the drift: poof", 0.5, 1, "beside"],
    ["Mossloth's slow step", 0.9, 1.2, "far"],
    ["the box lands in two arms", 1.2, 1.5, "beside"],
  ],
  40: [
    ["one eye opens: a tiny pop", 0.3, 0.45, "under"],
    ["one eye opens: a tiny pop", 0.7, 0.85, "under"],
    ["the iron ticks as it cools, further and further apart", 0, 3.9, "far"],
  ],
  41: [
    ["Mossloth's slow step, the last", 0.3, 0.6, "beside"],
    ["the spoon slips a little: a creak", 2.1, 2.4, "beside"],
  ],
  42: [["the spoon creaks loose", 0.05, 0.6, "beside"]],
  42.5: [
    ["Sloth Time: a bubble swells", 0.25, 1.5, "beside"],
    ["a whistle sinks with it", 0.35, 1.5, "under"],
  ],
  43: [
    ["the bubble hums lower and lower", 0, 1.6, "under"],
    ["spoon on tile: clonk, one small bounce", 1.6, 2.1, "front"],
    ["Cindrake is up and off: soft paws", 2.05, 2.5, "far"],
  ],
  43.5: [["the chimney hiccups: a soft hollow pof", 0.3, 0.9, "beside"]],
  44: [
    ["spoon snatched off the tile", 0, 0.2, "under"],
    ["flame roars up twice as tall", 0.3, 2.6, "under"],
    ["one sniff", 3.2, 3.6, "beside"],
  ],
  45: [
    ["up onto the bench: soft paws", 0.3, 0.55, "far"],
    ["the spoon laid on marble: one small tap", 0.58, 0.78, "under"],
    ["one crunch of roasted chestnut", 1.3, 1.8, "beside"],
    ["star eyes: two high tings", 2.3, 2.6, "under"],
    ["the chestnut lands on the cake: a soft plop", 3.5, 3.75, "beside"],
  ],
  47: [
    ["Voltkit trots past: soft paws", 0.05, 0.75, "far"],
    ["the spoon taken off marble: a small tap", 1, 1.2, "far"],
    ["a pat on the chest, and flour off it", 1.3, 1.6, "under"],
    ["down off the bench: soft paws", 1.62, 1.9, "far"],
    ["a pat on the chest, and flour off it", 1.95, 2.25, "under"],
  ],
  48: [["spoon goes up", 0, 0.3, "far"]],
  49: [["the head turns: one long slow creak", 0.4, 1.2, "under"]],
  50: [
    ["the box goes up before its face: a swish", 0.1, 0.4, "far"],
    ["sinks behind the box: a slow slide whistle down", 1.7, 2.15, "under"],
  ],
  51: [
    ["box set down on marble", 0.94, 1.2, "beside"],
    ["paper bag taken up", 1.23, 1.62, "under"],
    ["cream onto a spoon, off: one soft splat", 1.95, 2.1, "far"],
  ],
  52: [
    ["crunch", 0.46, 0.67, "under"],
    ["wet tick, behind", 2.9, 3.1, "barely"],
  ],
  54: [["chews", 3.7, 4.38, "under"]],
  55: [
    ["three heads turn: cloth and fur", 0.3, 1.3, "far"],
    ["one small gulp", 1.6, 1.77, "under"],
  ],
  56: [["wet ink creeps down the wall", 0, 2.2, "under"]],
  57: [
    ["a lamp's power falls, far", 0.3, 0.7, -16],
    ["a lamp's power falls, nearer", 0.95, 1.3, -13],
    ["a lamp's power falls, lower and nearer", 1.35, 1.75, -10],
    ["a lamp's power falls, the lowest, right over them", 1.95, 2.6, -7],
  ],
  58: [["small feet turn round in the dark", 0, 0.2, "under"]],
  59: [
    ["scritch: chalk on wood, very close", 0.45, 1.25, -3],
    ["small feet turn round in the dark", 0.6, 0.95, "far"],
    ["scritch: chalk on wood, the second stroke", 1.65, 2.55, -3],
  ],
  60: [
    ["the flames come back: a tiny breath", 0.2, 0.6, "far"],
    ["bulb over the box hums on", 0.7, 1.3, "far"],
  ],
  62: [["Cindrake's flame gutters", 1, 2.4, "far"]],
  63: [
    ["bulbs hum on, one by one, away from us", 0.35, 2.1, "far"],
    ["the last bulb ticks and stays dead", 2.4, 2.65, "under"],
    ["the eye opens: one wet click", 2.6, 2.95, "under"],
    ["the eye's string slides down", 2.6, 3.5, -10],
  ],
  64: [
    ["Did you see it?: breath, soft hit", 0.1, 1.2, "beside"],
    ["Not the ink.: breath, bigger hit", 1, 1.9, "beside"],
    ["PART 3 →: breath, biggest hit", 1.6, 4.2, "front"],
  ],
};

/** What goes on over the cuts: from the start of one shot to the end of
 *  another. */
export interface Span {
  what: string;
  from: number;
  to: number;
  level: Level;
}
export const AMBIENCE: readonly Span[] = [
  { what: "a trace of air", from: 1, to: 63, level: "barely" },
  { what: "oven fire, close", from: 1, to: 1, level: "under" },
  { what: "evening street, a light wind", from: 3, to: 3, level: "far" },
  {
    what: "kitchen at night, a low room tone, and the oven far off",
    ...{ from: 4, to: 17, level: "barely" },
  },
  {
    what: "the lamps hum on the tune's last note",
    ...{ from: 1, to: 1, level: "barely" },
  },
  {
    // (Only where no music plays; and back before they die, to be missed.)
    what: "the lamps hum on the tune's last note",
    ...{ from: 21, to: 23, level: "barely" },
  },
  {
    what: "the lamps hum on the tune's last note",
    ...{ from: 28, to: 29.5, level: "barely" },
  },
  {
    what: "the lamps hum on the tune's last note",
    ...{ from: 53, to: 56, level: "barely" },
  },
  { what: "room tone; oven fire, nearer", from: 18, to: 29, level: "far" },
  {
    what: "oven fire, louder with each shot",
    from: 30,
    to: 36,
    level: "under",
  },
  { what: "iron ticks as it cools", from: 38, to: 39, level: "far" },
  {
    what: "night street, one cricket far off",
    from: 43.5,
    to: 43.5,
    level: "far",
  },
  { what: "room tone", from: 38, to: 43, level: "barely" },
  { what: "room tone", from: 44, to: 56, level: "barely" },
  {
    what: "room tone and the lamps' hum, less with every lamp",
    ...{ from: 57, to: 57, level: "barely" },
  },
  { what: "room tone", from: 60, to: 63, level: "barely" },
];
/** A moment of the film: so many seconds into a shot. */
export type Moment = readonly [shot: number, seconds: number];
export interface Music extends Span {
  /** Its name in sound/music.ts; the end cards bring their own. */
  piece?: string;
  /** Exactly from when to when; the whole of its shots if it says nothing. */
  starts?: Moment;
  ends?: Moment;
  /** It rings out before its end; the others are cut off. */
  ringsOut?: true;
  /** It drops to almost nothing for so long. */
  holds?: readonly [Moment, Moment];
  /** Where a falling tune lands: its last note's place. */
  lands?: Moment;
  comes: string;
  goes: string;
}
export const MUSIC: readonly Music[] = [
  {
    what: "the chase: the series' tune at a run",
    ...{ piece: "kitchen-chase", from: 1, to: 1, level: "under" },
    ...{ comes: "at once", goes: "cut by the stamp" },
  },
  {
    what: "sneaking: the tune on tiptoe, plucked",
    ...{ piece: "on-tiptoe", from: 3, to: 9, level: "under" },
    ...{ starts: [3, 1.5], ringsOut: true },
    ...{
      comes: "with the shop bell",
      goes: "its last note, a half step low, hangs under …Yes., then nothing",
    },
  },
  {
    what: "two low moving bows, the second a half step up, a new one after each chop",
    ...{ piece: "low-bows", from: 10, to: 12, level: "far" },
    ...{ starts: [10, 0.7], ends: [12, 0.5] },
    ...{
      comes: "after the first chop",
      goes: "dead just before …Spoon.: the joke stands bare",
    },
  },
  {
    what: "cooking show: the tune, quick and bright",
    ...{ piece: "cooking-show", from: 13, to: 20, level: "under" },
    ...{ starts: [13, 0.8], ends: [20, 3.05] },
    ...{ comes: "with Cindrake's first step", goes: "dead at …BAKING!" },
  },
  {
    what: "the chase",
    ...{ piece: "kitchen-chase", from: 24, to: 27, level: "under" },
    ...{ ends: [27, 1.9] },
    ...{ comes: "on Into the oven!", goes: "cut by the flour's whump" },
  },
  {
    what: "the chase, higher and quicker",
    ...{ piece: "kitchen-chase-high", from: 30, to: 36, level: "under" },
    holds: [
      [32, 0],
      [32, 1.2],
    ],
    ...{ comes: "on the leap", goes: "cut by the blast" },
  },
  {
    what: "Sloth Time: the tune, falling slowly, as in episode 1",
    ...{ piece: "slow-fall", from: 42.5, to: 43, level: "under" },
    ...{ starts: [42.5, 0.6], ends: [43, 1.6], lands: [43, 1.6] },
    ...{
      comes: "with the bubble",
      goes: "the clonk comes where its last note would",
    },
  },
  {
    what: "cooking show, slower",
    ...{ piece: "cooking-slower", from: 44, to: 51, level: "far" },
    holds: [
      [49, 0],
      [49, 1.2],
    ],
    ...{ comes: "on My OVEN!", goes: "goes on, sick, into the next" },
  },
  {
    what: "cooking show running down like a music box: half as fast, a whole step lower, the band out, the bell last",
    ...{ piece: "cooking-runs-down", from: 52, to: 52, level: "far" },
    ...{
      comes: "unnoticed, with the second ink line",
      goes: "it doesn't finish: the last note is missing",
    },
  },
  {
    what: "the ink tune: the tune's four notes from last to first, four long even bows, never the knocks' rhythm",
    ...{ piece: "ink-tune", from: 55, to: 57, level: "far" },
    ...{ starts: [55, 1.05], ends: [57, 1.35] },
    ...{
      comes: "as Mossloth turns, last; a thin string joins with the ink",
      goes: "each lamp that dies takes a part away; none in the dark",
    },
  },
  {
    what: "the box tune, once, on a music box alone, in the knocks' rhythm",
    ...{ piece: "box-tune", from: 60, to: 60, level: "far" },
    ...{ starts: [60, 0.6], ends: [61, 0.15] },
    ...{
      comes: "with the lamp over the 8",
      goes: "its fourth note is missing: …Number eight. comes there",
    },
  },
  {
    what: "low strings under a still thinner bell, growing",
    ...{ piece: "suspense", from: 63, to: 63, level: "far" },
    holds: [
      [63, 2.65],
      [63, 3.8],
    ],
    ...{
      comes: "after the butter line, never under it",
      goes: "makes room for the eye, at its fullest as the freeze cuts it",
    },
  },
  {
    what: "the whole signature tune, its last note rung out",
    ...{ from: 64, to: 64, level: "under" },
    ...{ comes: "after PART 3", goes: "to the film's end" },
  },
];

/** Where nothing is played on purpose, and why. */
export const SILENCE: Readonly<Record<number, string>> = {
  9: "a second before …Yes.: it has never thought that far",
  12: "0.6 s after …Spoon.: the joke lands before the shadow shrinks",
  21: "the music is dead before the box is touched",
  22: "no music and no room tone round the four knocks; a second of nothing after the last",
  23: "no music under …Angry butter.",
  29: "no music: the clue gets the quiet, the sneeze the noise",
  32: "the chase drops to a hush for 1.2 s before …Which one?",
  40: "no music under Was I brave?: only the iron ticks",
  43: "0.4 s after the clonk with nothing but its bounce: only eyes move",
  43.5: "the clonk is cut dead; nothing but the night before and after the pof",
  49: "the tune holds its breath for 1.2 s before Pyranda?",
  50: "0.6 s after …It was melting.",
  53: "bare room tone from here",
  54: "0.6 s after Way too many arms.",
  58: "no music, no room tone: two whispers",
  59: "the strongest fright: the chalk and a trace of air, no note, no hum; half a second of nothing after it",
  57: "the last lamp is dead before Nobody move.",
  63: "the music makes room as the eye opens",
  64: "0.2 s between the words' hits",
};
