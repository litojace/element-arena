// What the pictures for the owner say about each boss.
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

/** The five pictures of a boss's ladder, as boss-form.ts names them. */
export const RUNGS = ["1", "2", "3", "3gilded", "3ascendant"] as const;
export type Rung = (typeof RUNGS)[number];
export const RUNG_NAMES: Record<Rung, string> = {
  1: "Phase 1: calm",
  2: "Phase 2: annoyed",
  3: "Phase 3: furious",
  "3gilded": "Gilded, phase 3",
  "3ascendant": "Ascendant, phase 3",
};
export interface BossWords {
  name: string;
  /** What the new drawing brings from the painting. */
  design: string;
  /** A rung it has no drawing of its own for is left out. */
  ladder: Partial<Record<Rung, string>>;
}
export const WORDS: Partial<Record<RaidBossId, BossWords>> = {
  grumblecrag: {
    name: "Cragmuff",
    design:
      "Cream wool in curled locks, amber spiral horns, a heavy brow, a woolly topknot, split hooves. The crescent on its chest stays where it is.",
    ladder: {
      1: "Neat wool, amber horns.",
      2: "Brow down, one corner of the mouth up. The seams in its rock wake and it snorts steam.",
      3: "Teeth bared, wool on end, horns cracked through with embers, molten seams.",
      "3gilded": "The same temper in golden fleece.",
      "3ascendant": "The same temper in the Ascendant's fight, with its ring.",
    },
  },
  gloomshade: {
    name: "Inkpurr",
    design:
      "Glossy ink with light turning in it, gold along the edges, tall lilac ears, sleepy eyes, a fanged grin, a thick tail that pours up to the moon.",
    ladder: {
      1: "Sleepy eyes, a smug grin.",
      2: "Ears going back, narrow pupils, one fang out. The first tongues of ink climb off his back.",
      3: "Ears flat, slit pupils, a hiss. A crest of boiling ink, and hot light rising inside him.",
      "3gilded":
        "The same temper, molten gold welling up through his tail and crest.",
      "3ascendant": "The same temper in the Ascendant's fight, with its ring.",
    },
  },
  tidewyrm: {
    name: "Tidelotl",
    design:
      "Wet turquoise skin with a few soft freckles and light playing over it, feathery coral gills, a cream belly, a pearl in a shell on its brow, a leaf-shaped tail fin.",
    ladder: {
      1: "A wide, easy smile.",
      2: "A pout and one narrowed look. The gills lift and quiver, the skin darkens, drops leap from the water.",
      3: "Slit pupils and a snarl. The gills flare to coral fire, the skin turns deep blue and its spots light up.",
      "3gilded": "The same temper in gold.",
      "3ascendant":
        "The same temper in the Ascendant's deep-sea colors, with its coral crown.",
    },
  },
  somnara: {
    name: "Snoozaku",
    design:
      "Short violet fur in sunlight, a cream saddle, a trunk that grows from its brow, plump sleepy lids, a knitted nightcap of stars with a wool brim and pompom.",
    ladder: {
      1: "Half asleep, smiling.",
      2: "One eye opens: somebody woke it. Its hackles rise and a dream cloud turns to storm.",
      3: "Wide awake and cross: teeth bared, fur on end along its back, a constellation burning on its coat.",
      "3gilded":
        "The same temper in a nightcap of cloth of gold, with gold claws.",
    },
  },
  prismatail: {
    name: "Prismell",
    design:
      "A shell of cut opal with gold seams and a crystal heart, pearly skin, a ruffled foot, purple glass beads on its feelers, big violet eyes.",
    ladder: {
      1: "Pleased with itself.",
      2: "A pout, feelers back. The gold seams light up and crystals bud along the shell.",
      3: "A tantrum: the shell burns hot pink and gold, and the crystals stand on end.",
      "3gilded": "The same temper in gold.",
    },
  },
  emberwing: {
    name: "Lumiwick",
    design:
      "A lantern of crumpled paper lit from inside, a gold cap with its flame on it, a red band of gold studs, a glowing heart under it with a tassel, long red ribbons edged in gold.",
    ladder: {
      1: "A warm, fanged smile.",
      2: "Brows down, a pout. Its paper scorches along the rims and the flame spreads.",
      3: "It burns through: glowing cracks, a crown of fire, embers rising off it.",
      "3gilded":
        "The same temper in gold: ribs, chain, band and tassel, over deeper paper lit from inside.",
      "3ascendant": "The same temper in the Ascendant's fight, with its ring.",
    },
  },
  "storm-twins": {
    name: "Fizz and Crackle",
    design:
      "Clear jelly with lightning running inside. Fizz is round and honey gold and laughs with its eyes shut; Crackle is tall and sea blue, under heavy lids. A curled cloud on each head.",
    ladder: {
      1: "Fizz laughs. Crackle can't be bothered.",
      2: "Fizz stops smiling, Crackle scowls. Their jelly deepens and sparks jump off it.",
      3: "Slit eyes, bared teeth, the clouds on end, a storm in the jelly.",
      "3gilded": "The same temper in gold.",
      "3ascendant":
        "The same temper in the Ascendant's fight, with its own rings.",
    },
  },
};
export function wordsOf(boss: string): BossWords {
  const words = WORDS[boss as RaidBossId];
  if (!words)
    throw Error(`no words for "${boss}": one of ${Object.keys(WORDS)}`);
  return words;
}
