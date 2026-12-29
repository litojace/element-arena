/**
 * Pets (owner, 3 Dec 2026; docs/pets.md): a small companion that follows
 * your champion. Three species, each with one power that can go off in a
 * fight, and twenty skins each to buy for coins.
 *
 * - **Companion, kept:** the first time you wake a species (its free trial
 *   or a paid plan), it is yours to keep as a companion: it follows you, and
 *   its skins can be worn, whatever happens later.
 * - **Power, on time:** the power is what runs out. A plan (a day, a week,
 *   a month) keeps it awake until then; buying again adds to what is left.
 *   Each species has one free day, once.
 * - **Fair fights:** a pet's power only answers bots, bosses and the Spire.
 *   In a match against another person (every such match is rated), the pet
 *   is company and nothing else. In a match with bots, each bot brings a
 *   pet of the same species while yours is awake (`botPetLoadout`).
 *
 * The database sells, charges and checks (migration
 * 20261203100000_pets.sql); these lists are what the client shows and the
 * game server fights with, and tests/integration/pets.test.ts holds the two
 * together.
 */
import type { Rarity } from "./shop.js";
import { drawnSpireItems } from "./spire-items.js";

export const PET_SPECIES_IDS = ["sproutling", "quillpup", "shellkin"] as const;
export type PetSpecies = (typeof PET_SPECIES_IDS)[number];
export const isPetSpecies = (v: unknown): v is PetSpecies =>
  typeof v === "string" && (PET_SPECIES_IDS as readonly string[]).includes(v);

export type PetPower = "mend" | "thorns" | "guard";

export interface PetSpeciesInfo {
  name: string;
  power: PetPower;
  /** One line under the name. */
  blurb: string;
  /**
   * How it gets about (owner, 5 Dec 2026): a flier takes off while its
   * person moves and lands when they stop, feet on the ground and its
   * shadow under them; a walker walks on the ground always.
   */
  flies: boolean;
}
export const PETS: Record<PetSpecies, PetSpeciesInfo> = {
  sproutling: {
    name: "Sproutling",
    power: "mend",
    blurb: "A seedling sprite that hums you back to health.",
    flies: true,
  },
  quillpup: {
    name: "Quillpup",
    power: "thorns",
    blurb: "A prickly pup that bites back for you.",
    // It flew for a day; then the owner (6 Dec): "nhím sao mà bay đc", a
    // hedgehog can't fly. It trots along on the ground, as Shellkin does.
    flies: false,
  },
  shellkin: {
    name: "Shellkin",
    power: "guard",
    blurb: "A tiny tortoise that takes the big blows on its shell.",
    flies: false,
  },
};

/**
 * The powers. Every one wakes only on a real hit from an enemy (at least
 * `PET_RULES.minHit` of your health: burn ticks and slivers don't count),
 * with `chance`, and then rests `cooldown` seconds.
 *
 * Tuned with the Expert bot (3 Dec, scripts/balance/pet-edge.ts, docs/pets.md
 * "Balance"): each wins about 3-4 points more of the duels it is in
 * against Expert, 5-10 against Hard.
 *
 * The owner's third idea was to stop critical hits, but the game has none
 * (every hit deals what its skill says). Guard keeps the idea: it stops
 * the heavy blows, the hits a critical hit would have been.
 */
export const PET_POWERS = {
  mend: {
    name: "Mend",
    word: "MEND",
    chance: 0.1,
    cooldown: 8,
    /** Health restored, as a share of your health. */
    heal: 0.05,
    text: "When you're hit: 10% chance to heal 5% of your health.",
  },
  thorns: {
    name: "Thorns",
    word: "THORNS",
    chance: 0.06,
    cooldown: 12,
    /** The hit is blocked whole; this share of it goes back to the attacker. */
    reflect: 0.3,
    text: "When you're hit: 6% chance to block the hit and send 30% of it back.",
  },
  guard: {
    name: "Guard",
    word: "GUARD",
    chance: 0.3,
    cooldown: 6,
    /** A heavy blow: at least this share of your health in one hit. */
    heavy: 0.1,
    /** What is left of a guarded blow. */
    cut: 0.5,
    text: "A heavy blow (10%+ of your health): 30% chance to halve it.",
  },
} as const satisfies Record<
  PetPower,
  {
    name: string;
    word: string;
    chance: number;
    cooldown: number;
    text: string;
    heal?: number;
    reflect?: number;
    heavy?: number;
    cut?: number;
  }
>;
export const PET_RULES = {
  /** The smallest hit that wakes a power, as a share of your health. */
  minHit: 0.025,
} as const;

/**
 * What a pet's power answers: anything but another person. Bots you fight
 * bring a pet of the same species (`botPetLoadout`), so the Shop says so.
 */
export const PET_FAIR_NOTE =
  "Powers work against bots, bosses and the Spire, and bots bring a pet of the same kind. Against people your pet is company only.";

/** Plans that keep a species' power awake (coins; the database sells them). */
export const PET_PLANS = [
  { id: "day", name: "1 day", days: 1, price: 120 },
  { id: "week", name: "7 days", days: 7, price: 600 },
  { id: "month", name: "30 days", days: 30, price: 1800 },
] as const;
export type PetPlanId = (typeof PET_PLANS)[number]["id"];
export const PET_PLAN_BY_ID = Object.fromEntries(
  PET_PLANS.map((p) => [p.id, p]),
) as Record<PetPlanId, (typeof PET_PLANS)[number]>;
/** The free try, once per species, in hours. */
export const PET_TRIAL_HOURS = 24;
/** Power can't be bought further ahead than this many days. */
export const PET_MAX_DAYS = 120;

/** Pet skin prices by rarity (coins). */
export const PET_SKIN_PRICES: Record<Rarity, number> = {
  common: 300,
  rare: 800,
  epic: 1600,
  legendary: 2800,
  mythical: 4500,
};

/**
 * Accessories, each made for one species (pet-art.ts draws them). Only the
 * climber's kit comes in all three sizes (pets/tiny-climber.ts).
 */
export const PET_ACCESSORIES = {
  sproutling: [
    "climbing-kit",
    "twig-fork",
    "flower-crown",
    "acorn-cap",
    "mushroom-cap",
    "petal-scarf",
    "dew-pendant",
    "straw-hat",
    "bee-wings",
    "lotus-crown",
    "vine-cape",
    "starlit-halo",
  ],
  quillpup: [
    "climbing-kit",
    "bandana",
    "goggles",
    "knight-helm",
    // Sky Paladin's own (a Legendary): no crest, a pointed brow, a sun.
    "paladin-helm",
    "bow-tie",
    "headphones",
    "hero-cape",
    "star-collar",
    "flame-mane",
    "dragon-horns",
    "comet-crown",
  ],
  shellkin: [
    "climbing-kit",
    "sailor-cap",
    "top-hat",
    "scuba-mask",
    "captain-scarf",
    "pearl-necklace",
    "shell-lantern",
    "coral-crown",
    "wizard-hat",
    "gem-shell",
    "nebula-crown",
  ],
} as const satisfies Record<PetSpecies, readonly string[]>;
export type PetAccessory =
  (typeof PET_ACCESSORIES)[keyof typeof PET_ACCESSORIES][number];

/** Particles a skin gives off (Epic and up). */
export type PetEffect =
  | "sparkle"
  | "hearts"
  | "bubbles"
  | "leaves"
  | "petals"
  | "embers"
  | "snow"
  | "stars"
  | "notes";
/**
 * How a skin idles. "float" (Legendary and Mythical) no longer holds a pet
 * up for good (owner, 5 Dec 2026: the shadow and feet didn't meet the
 * ground): a flier in it flies a little higher while its person moves, and
 * every pet stands on the ground when they stop (PetSpeciesInfo.flies).
 */
export type PetMotion = "bob" | "hop" | "float" | "sway" | "wiggle";

export interface PetColors {
  body: string;
  /** Legendary and Mythical: the body's second colour (a gradient). */
  body2?: string;
  belly: string;
  /** Leaves, quills or shell. */
  accent: string;
  /** The accessory's main colour. */
  trim: string;
  eye: string;
  cheek: string;
}
export interface PetSkin {
  id: string;
  species: PetSpecies;
  name: string;
  rarity: Rarity;
  description: string;
  colors: PetColors;
  accessory?: PetAccessory;
  effect?: PetEffect;
  motion: PetMotion;
  /** Legendary and up: a glow under the pet, this colour. */
  glow?: string;
  /** Legendary and up: a trail while it runs. */
  trail?: boolean;
  /** Mythical: the body's colours shimmer. */
  shimmer?: boolean;
  /**
   * What its story says it carries, painted on it (the client's pet art):
   * a galaxy on its shell, a reef grown over an old shell, the moon in its
   * lantern and the tide on its shell, moss grown over it, stars on its
   * leaves, a firefly's glow, a helm of ice, the moon it howls at. Commons are a
   * palette only, but for moss: Mossy and Moss Stone are named for it
   * (owner, 5 Dec 2026).
   */
  motif?: PetMotif;
  /**
   * Mythical: what sets it apart from a Legendary, beyond the shimmer
   * (docs/pets/mythic.md). Each value is a kind
   * the client draws once for any skin, in that skin's colours.
   */
  mythic?: PetMythic;
  /**
   * Legendary: its own piece, worn by no lower rarity, with a part that
   * moves on its own (pets/legend/: drawn once for any skin that names it,
   * in that skin's colours; docs/pets/legendary.md).
   */
  legend?: { piece: PetLegendPiece };
}
/** A Legendary's own piece (pets/legend/ draws them). */
export type PetLegendPiece =
  | "blossom-pin"
  | "winged-helm"
  | "fortress-turret"
  | "moon-staff"
  | "lure-crown"
  | "sunflower-crown"
  | "moss-crown"
  | "flame-crest"
  | "dragon-wings";
/** A Mythical's own body parts (pets/pet-mythic-forms.ts draws them). */
export type PetMythicForm =
  | "comet-tail"
  | "aurora-veil"
  | "reef-crest"
  | "world-canopy"
  | "void-mane"
  | "nebula-rings";
/** A shaped effect round it, not only a glow (drawn from step 4 of docs/pets/mythic.md). */
export type PetMythicAura =
  | "orbit-comet"
  | "aurora-curtain"
  /** Bubbles rising off its reef (owner, 15 Dec: no fish round it). */
  | "reef-bubbles"
  | "orbit-seeds"
  | "moonlight"
  /** Its two small worlds riding its shell's ring, round and round. */
  | "ring-worlds";
/** Its signature move, idle and on a tap (step 5). */
export type PetMythicSignature =
  "stargaze" | "bloom" | "tide-call" | "seed-shower" | "howl" | "starmap";
/** How it arrives in the Lobby and on the Shop's stage (step 6). */
export type PetMythicEntrance =
  "starfall" | "aurora-rise" | "tide-rise" | "sprout-up" | "eclipse" | "warp";
export interface PetMythic {
  form: PetMythicForm;
  aura: PetMythicAura;
  signature: PetMythicSignature;
  entrance: PetMythicEntrance;
}
export type PetMotif =
  | "galaxy"
  | "reef"
  | "moon"
  | "moss"
  | "leaf-coat"
  | "stars"
  | "firefly"
  | "frost"
  | "voidmoon";

/**
 * What each rarity buys, the same way skins for champions do
 * (tests/unit/pets.test.ts):
 * - Common: a new palette.
 * - Rare: a palette and an accessory made for the species.
 * - Epic: plus a particle effect.
 * - Legendary: plus a glow, a trail and a two-tone body.
 * - Mythical: plus a shimmering body.
 */
type SkinSeed = Omit<PetSkin, "species" | "id" | "colors"> & {
  key: string;
  colors: Omit<PetColors, "eye" | "cheek"> &
    Partial<Pick<PetColors, "eye" | "cheek">>;
};
const C = (
  name: string,
  key: string,
  description: string,
  colors: SkinSeed["colors"],
  motion: PetMotion = "bob",
): SkinSeed => ({ key, name, rarity: "common", description, colors, motion });
const R = (
  name: string,
  key: string,
  description: string,
  colors: SkinSeed["colors"],
  accessory: PetAccessory,
  motion: PetMotion = "bob",
): SkinSeed => ({
  key,
  name,
  rarity: "rare",
  description,
  colors,
  accessory,
  motion,
});
const E = (
  name: string,
  key: string,
  description: string,
  colors: SkinSeed["colors"],
  accessory: PetAccessory,
  effect: PetEffect,
  motion: PetMotion = "hop",
): SkinSeed => ({
  key,
  name,
  rarity: "epic",
  description,
  colors,
  accessory,
  effect,
  motion,
});
const L = (
  name: string,
  key: string,
  description: string,
  colors: SkinSeed["colors"],
  accessory: PetAccessory,
  effect: PetEffect,
  glow: string,
  motion: PetMotion = "float",
): SkinSeed => ({
  key,
  name,
  rarity: "legendary",
  description,
  colors,
  accessory,
  effect,
  glow,
  trail: true,
  motion,
});
const M = (
  name: string,
  key: string,
  description: string,
  colors: SkinSeed["colors"],
  accessory: PetAccessory,
  effect: PetEffect,
  glow: string,
): SkinSeed => ({
  key,
  name,
  rarity: "mythical",
  description,
  colors,
  accessory,
  effect,
  glow,
  trail: true,
  shimmer: true,
  motion: "float",
});

const SEEDS: Record<PetSpecies, { classic: SkinSeed; skins: SkinSeed[] }> = {
  sproutling: {
    classic: C(
      "Sproutling",
      "classic",
      "Fresh out of the seed tray.",
      {
        body: "#8fd36b",
        belly: "#eaf8cf",
        accent: "#4e9a3a",
        trim: "#ffd84d",
      },
      "float",
    ),
    skins: [
      C("Mint Bud", "mint", "Cool, crisp and a little shy.", {
        body: "#9fe8c8",
        belly: "#effff7",
        accent: "#3fae86",
        trim: "#ffffff",
      }),
      C("Sakura Bud", "sakura", "Pink as the first spring blossom.", {
        body: "#ffb7cf",
        belly: "#fff0f5",
        accent: "#e0668f",
        trim: "#fff6a8",
        cheek: "#ff7fa6",
      }),
      C("Lemon Zest", "lemon", "Sunny, sour and full of beans.", {
        body: "#ffe066",
        belly: "#fff9d6",
        accent: "#7cbf3a",
        trim: "#ffffff",
      }),
      C("Lavender Puff", "lavender", "Smells faintly of a summer field.", {
        body: "#c3a6f2",
        belly: "#f4edff",
        accent: "#7c5bc4",
        trim: "#ffe6f7",
      }),
      C("Autumn Maple", "maple", "Turns red when the days get short.", {
        body: "#f28b4b",
        belly: "#ffe7d2",
        accent: "#b5401f",
        trim: "#ffd36b",
      }),
      C("Frost Sprout", "frost", "Grew up under the snow.", {
        body: "#bfe6ff",
        belly: "#ffffff",
        accent: "#5aa5d6",
        trim: "#e6f6ff",
        eye: "#21456b",
      }),
      R(
        "Tea Garden",
        "tea",
        "Matcha green, with a hat for long harvest days.",
        {
          body: "#a7c95a",
          belly: "#f3f6dc",
          accent: "#5f7f2a",
          trim: "#e8c77a",
        },
        "straw-hat",
      ),
      R(
        "Acorn Scout",
        "acorn",
        "Never leaves the den without its cap.",
        {
          body: "#c9a26b",
          belly: "#f6e8cf",
          accent: "#6f9a3f",
          trim: "#8a5a2b",
        },
        "acorn-cap",
      ),
      R(
        "Toadstool",
        "toadstool",
        "A red cap with white spots. Not a snack.",
        {
          body: "#f6e1c6",
          belly: "#fffaf1",
          accent: "#7bb04a",
          trim: "#e5383b",
        },
        "mushroom-cap",
        "wiggle",
      ),
      R(
        "Rose Waltz",
        "rose",
        "Twirls a petal scarf on every turn.",
        {
          body: "#ff8fa3",
          belly: "#fff0f3",
          accent: "#3f9a5a",
          trim: "#c9184a",
          cheek: "#ff4d6d",
        },
        "petal-scarf",
        "sway",
      ),
      R(
        "Morning Dew",
        "dew",
        "Wears the first drop of the day.",
        {
          body: "#7fdcd2",
          belly: "#eafffb",
          accent: "#2f9e8f",
          trim: "#9fd8ff",
        },
        "dew-pendant",
      ),
      E(
        "Honeybee",
        "honeybee",
        "Buzzes flower to flower, leaving pollen sparkles.",
        {
          body: "#ffd23f",
          belly: "#fff4c2",
          accent: "#3d2c1e",
          trim: "#e8f6ff",
        },
        "bee-wings",
        "sparkle",
      ),
      E(
        "Lotus Dream",
        "lotus",
        "Floats on a pond that isn't there.",
        {
          body: "#ffc8e3",
          belly: "#ffffff",
          accent: "#5fbf8f",
          trim: "#ff7eb6",
        },
        "lotus-crown",
        "bubbles",
        "float",
      ),
      E(
        "Fairy Ring",
        "fairy",
        "Dances in a circle of falling leaves.",
        {
          body: "#6fd6a8",
          belly: "#e6fff3",
          accent: "#2b8a5e",
          trim: "#ffb3e6",
        },
        "flower-crown",
        "leaves",
      ),
      {
        ...E(
          "Firefly Night",
          "firefly",
          "Glows softly after sundown.",
          {
            body: "#3b4d8f",
            belly: "#c7d2ff",
            accent: "#9bf26b",
            trim: "#fff38a",
            eye: "#fff38a",
            cheek: "#7a8bff",
          },
          "dew-pendant",
          "sparkle",
          "float",
        ),
        motif: "firefly",
      },
      {
        ...L(
          "Ancient Grove",
          "grove",
          "A thousand years old and still sprouting. Wears the forest.",
          {
            body: "#3f8f4f",
            body2: "#a7d86b",
            belly: "#e9f5c8",
            accent: "#1f5e33",
            trim: "#e6c35a",
          },
          "vine-cape",
          "leaves",
          "#c8f06b",
        ),
        legend: { piece: "moss-crown" },
      },
      {
        ...L(
          "Spring Festival",
          "festival",
          "Blossoms fall wherever it skips.",
          {
            body: "#ff9ec7",
            body2: "#ffd6a5",
            belly: "#fff4f8",
            accent: "#ff5fa2",
            trim: "#ffd166",
          },
          "flower-crown",
          "petals",
          "#ffb3d9",
          "hop",
        ),
        // Its crown was Fairy Ring's (an Epic): its own blossom pin instead.
        accessory: undefined,
        legend: { piece: "blossom-pin" },
      },
      {
        ...L(
          "Sunflower Sovereign",
          "sunflower",
          "Turns to face you like the sun.",
          {
            body: "#ffc533",
            body2: "#ff8f1f",
            belly: "#fff3c4",
            accent: "#6b8e23",
            trim: "#7a4a12",
          },
          "lotus-crown",
          "sparkle",
          "#ffd24d",
        ),
        // Its crown was Lotus Dream's lotus (an Epic): its own sunflower.
        accessory: undefined,
        legend: { piece: "sunflower-crown" },
      },
      {
        ...M(
          "World Seed",
          "worldseed",
          "The seed every forest came from. Stars grow on its leaves.",
          {
            body: "#5b3fd1",
            body2: "#33d1a6",
            belly: "#e6dcff",
            accent: "#7cf2c4",
            trim: "#fff2a8",
            eye: "#ffffff",
            cheek: "#ff9be0",
          },
          "starlit-halo",
          "stars",
          "#9b8cff",
        ),
        // Its halo and its leaves' stars are its canopy's now.
        accessory: undefined,
        mythic: {
          form: "world-canopy",
          aura: "orbit-seeds",
          signature: "seed-shower",
          entrance: "sprout-up",
        },
      },
      {
        ...M(
          "Aurora Bloom",
          "aurora",
          "Opens only under the northern lights.",
          {
            body: "#4ad7d1",
            body2: "#b56cff",
            belly: "#f1fbff",
            accent: "#3fe08f",
            trim: "#ff9bf2",
          },
          "lotus-crown",
          "petals",
          "#7ff7e8",
        ),
        // Its bloom was Sunflower Sovereign's lotus (a Legendary): it
        // grows its own (pet-mythic-forms.ts).
        accessory: undefined,
        mythic: {
          form: "aurora-veil",
          aura: "aurora-curtain",
          signature: "bloom",
          entrance: "aurora-rise",
        },
      },
    ],
  },
  quillpup: {
    classic: C("Quillpup", "classic", "All bark, some bite.", {
      body: "#d9935a",
      belly: "#f7dfbd",
      accent: "#7a4a2a",
      trim: "#e5383b",
    }),
    skins: [
      C("Cocoa", "cocoa", "Dark, sweet and stubborn.", {
        body: "#8b5a3c",
        belly: "#e8c9a8",
        accent: "#4a2c1a",
        trim: "#f2c14e",
      }),
      C("Snowball", "snowball", "Disappears in winter. Reappears for snacks.", {
        body: "#f4f6fb",
        belly: "#ffffff",
        accent: "#b9c3d6",
        trim: "#6fa8dc",
        eye: "#2b2d42",
      }),
      C("Ash", "ash", "Quiet, gray and always watching.", {
        body: "#8d939e",
        belly: "#d6dae1",
        accent: "#4b5058",
        trim: "#f4a261",
      }),
      C("Blueberry", "blueberry", "Rolled in a berry patch once. Stayed.", {
        body: "#6c8cf5",
        belly: "#dfe6ff",
        accent: "#3346a8",
        trim: "#ffd166",
      }),
      C("Cinnamon", "cinnamon", "Warm, spicy and a bit of a snack thief.", {
        body: "#c2573a",
        belly: "#f6d2bd",
        accent: "#7a2e1d",
        trim: "#ffe08a",
      }),
      {
        ...C("Mossy", "mossy", "Naps in the forest so long it grew moss.", {
          body: "#7fa65a",
          belly: "#e4f0cf",
          accent: "#4a6b30",
          trim: "#f2d16b",
        }),
        motif: "moss",
      },
      R(
        "Desert Bandit",
        "bandit",
        "Rides the dunes with a dusty bandana.",
        {
          body: "#e0b07a",
          belly: "#fbe8cc",
          accent: "#9a6a3a",
          trim: "#d62828",
        },
        "bandana",
      ),
      R(
        "Sky Pilot",
        "pilot",
        "Goggles on, ears back, ready for take-off.",
        {
          body: "#b98b5e",
          belly: "#f1dfc8",
          accent: "#5d4128",
          trim: "#8a5a2b",
        },
        "goggles",
        "hop",
      ),
      R(
        "Little Knight",
        "knight",
        "Sworn to guard one champion. Yours.",
        {
          body: "#c7a27a",
          belly: "#f6e7d4",
          accent: "#6e5038",
          trim: "#c0c7d1",
        },
        "knight-helm",
      ),
      R(
        "Party Pup",
        "party",
        "Always dressed for a party, invited or not.",
        {
          body: "#f2a7c3",
          belly: "#fff0f6",
          accent: "#b5517a",
          trim: "#7b2cbf",
        },
        "bow-tie",
        "wiggle",
      ),
      R(
        "DJ Spike",
        "dj",
        "Drops the beat. Also drops snacks.",
        {
          body: "#4d4d63",
          belly: "#c9c9de",
          accent: "#1f1f2e",
          trim: "#00e5ff",
          eye: "#00e5ff",
        },
        "headphones",
        "sway",
      ),
      E(
        "Superpup",
        "super",
        "Cape out. Stars everywhere.",
        {
          body: "#e9a15b",
          belly: "#fde8cf",
          accent: "#8a4f22",
          trim: "#e63946",
        },
        "hero-cape",
        "stars",
      ),
      E(
        "Rocket Pup",
        "rocket",
        "Leaves a puff of embers on every sprint.",
        {
          body: "#f0f0f0",
          belly: "#ffffff",
          accent: "#ff6b35",
          trim: "#2b2d42",
        },
        "goggles",
        "embers",
      ),
      {
        ...E(
          "Frost Knight",
          "frostknight",
          "Its helm never thaws.",
          {
            body: "#a9d6f5",
            belly: "#f1faff",
            accent: "#3c7fb1",
            trim: "#e8f4ff",
            eye: "#18324d",
          },
          "knight-helm",
          "snow",
        ),
        motif: "frost",
      },
      E(
        "Rockstar",
        "rockstar",
        "Every bark is a power chord.",
        {
          body: "#2b2d42",
          belly: "#8d99ae",
          accent: "#ef233c",
          trim: "#ffd60a",
          eye: "#ffd60a",
        },
        "headphones",
        "notes",
      ),
      {
        ...L(
          "Inferno Mane",
          "inferno",
          "A mane of living fire. Mind the quills.",
          {
            body: "#d9480f",
            body2: "#ffb703",
            belly: "#ffe8cc",
            accent: "#7a1e05",
            trim: "#ffd166",
          },
          "flame-mane",
          "embers",
          "#ff8c42",
          "hop",
        ),
        legend: { piece: "flame-crest" },
      },
      {
        ...L(
          "Dragonling",
          "dragonling",
          "Probably a dragon. Definitely a good pup.",
          {
            body: "#2a9d8f",
            body2: "#8ad37f",
            belly: "#fff3c4",
            accent: "#1d5e57",
            trim: "#f4a261",
          },
          "dragon-horns",
          "embers",
          "#6ee7b7",
        ),
        legend: { piece: "dragon-wings" },
      },
      {
        ...L(
          "Sky Paladin",
          "paladin",
          "Gold helm, white fur, a vow to the light.",
          {
            body: "#fff8e7",
            body2: "#ffd98a",
            belly: "#ffffff",
            accent: "#c9a227",
            trim: "#ffcf40",
            eye: "#355c9a",
          },
          // Its own helm, not Little Knight's or Frost Knight's.
          "paladin-helm",
          "sparkle",
          "#ffe599",
        ),
        legend: { piece: "winged-helm" },
      },
      {
        ...M(
          "Comet King",
          "cometking",
          "Crowned by a falling star. Leaves stardust where it runs.",
          {
            body: "#283593",
            body2: "#00b4d8",
            belly: "#d6e4ff",
            accent: "#90e0ef",
            trim: "#ffd60a",
            eye: "#ffffff",
            cheek: "#ff8fab",
          },
          "comet-crown",
          "stars",
          "#7fdbff",
        ),
        mythic: {
          form: "comet-tail",
          aura: "orbit-comet",
          signature: "stargaze",
          entrance: "starfall",
        },
      },
      {
        ...M(
          "Void Howler",
          "voidhowler",
          "Howls at a moon from another sky.",
          {
            body: "#240046",
            body2: "#9d4edd",
            belly: "#e0c3fc",
            accent: "#c77dff",
            trim: "#f72585",
            eye: "#f72585",
            cheek: "#7b2cbf",
          },
          "dragon-horns",
          "stars",
          "#c77dff",
        ),
        // Its horns were Dragonling's (a Legendary): it grows its own, and
        // its moon is its form's now.
        accessory: undefined,
        mythic: {
          form: "void-mane",
          aura: "moonlight",
          signature: "howl",
          entrance: "eclipse",
        },
      },
    ],
  },
  shellkin: {
    classic: C(
      "Shellkin",
      "classic",
      "Slow, steady and very hard to dent.",
      {
        body: "#79cdb8",
        belly: "#f3e9c6",
        accent: "#3d8c7c",
        trim: "#f6bd60",
      },
      "sway",
    ),
    skins: [
      C("Sandy", "sandy", "Lives its best life on warm beaches.", {
        body: "#e9c98b",
        belly: "#fff3d6",
        accent: "#b0894a",
        trim: "#ffffff",
      }),
      C("Lagoon", "lagoon", "The color of a still lagoon.", {
        body: "#5fb3e8",
        belly: "#e3f4ff",
        accent: "#2b6fa8",
        trim: "#ffd166",
      }),
      C("Coral", "coral", "Pink, warm and a big reef fan.", {
        body: "#ff9e8a",
        belly: "#fff0ea",
        accent: "#d1495b",
        trim: "#ffe6a7",
      }),
      {
        ...C(
          "Moss Stone",
          "mossstone",
          "Has sat still so long it grew a garden.",
          {
            body: "#93a85b",
            belly: "#eef2d6",
            accent: "#5a6b2e",
            trim: "#d4a373",
          },
        ),
        motif: "moss",
      },
      C("Plum", "plum", "Ripe, round and in no hurry.", {
        body: "#a56cc1",
        belly: "#f3e6fb",
        accent: "#6a3d85",
        trim: "#ffd6a5",
      }),
      C("Pebble", "pebble", "Looks like a stone. Isn't.", {
        body: "#a7a9b4",
        belly: "#eceef3",
        accent: "#5f6270",
        trim: "#9ad1d4",
      }),
      R(
        "Sailor",
        "sailor",
        "Ahoy. Has never seen the sea.",
        {
          body: "#86d0c0",
          belly: "#ffffff",
          accent: "#1d3557",
          trim: "#f1faee",
        },
        "sailor-cap",
      ),
      R(
        "Gentleman",
        "gentleman",
        "A top hat for a very slow stroll.",
        {
          body: "#8fbf9f",
          belly: "#f5efe0",
          accent: "#4a5d4f",
          trim: "#2b2d42",
        },
        "top-hat",
      ),
      R(
        "Deep Diver",
        "diver",
        "Mask on, bubbles up.",
        {
          body: "#4fb6c2",
          belly: "#e6fbff",
          accent: "#f4a261",
          trim: "#ffd23f",
        },
        "scuba-mask",
        "wiggle",
      ),
      R(
        "Captain",
        "captain",
        "Commands a fleet of one.",
        {
          body: "#6fb3a2",
          belly: "#f8f1e0",
          accent: "#264653",
          trim: "#e63946",
        },
        "captain-scarf",
      ),
      R(
        "Pearl Belle",
        "pearl",
        "Wears the pearl it found itself.",
        {
          body: "#f3c4d6",
          belly: "#fff7fb",
          accent: "#b5838d",
          trim: "#fdfcf7",
        },
        "pearl-necklace",
        "sway",
      ),
      E(
        "Lantern Keeper",
        "lantern",
        "Carries a little light on its back for anyone lost.",
        {
          body: "#4c6e8c",
          belly: "#dce8f2",
          accent: "#2b4257",
          trim: "#ffcf56",
        },
        "shell-lantern",
        "sparkle",
      ),
      E(
        "Reef Royal",
        "reef",
        "Rules a coral kingdom the size of a puddle.",
        {
          body: "#4ecdc4",
          belly: "#f7fff7",
          accent: "#ff6b6b",
          trim: "#ff8fa3",
        },
        "coral-crown",
        "bubbles",
      ),
      E(
        "Bubble Wizard",
        "bubblewizard",
        "Knows one spell. It's bubbles.",
        {
          body: "#7b8cde",
          belly: "#eef0ff",
          accent: "#3d348b",
          trim: "#5e60ce",
        },
        "wizard-hat",
        "bubbles",
        "sway",
      ),
      E(
        "Treasure Shell",
        "treasure",
        "Gems grew on its shell. Pirates are jealous.",
        {
          body: "#e9c46a",
          belly: "#fff6d6",
          accent: "#a47148",
          trim: "#2ec4b6",
        },
        "gem-shell",
        "sparkle",
      ),
      {
        ...L(
          "Abyssal Emperor",
          "abyssal",
          "Rose from the deep, lit by a crown of anglerfish lures.",
          {
            body: "#14213d",
            body2: "#1b998b",
            belly: "#cfe8ef",
            accent: "#0b1320",
            trim: "#2ef2e0",
            eye: "#2ef2e0",
          },
          "coral-crown",
          "bubbles",
          "#2ef2e0",
        ),
        // Its crown was Reef Royal's coral (an Epic): its own lures.
        accessory: undefined,
        legend: { piece: "lure-crown" },
      },
      {
        ...L(
          "Golden Fortress",
          "fortress",
          "A shell of solid gold, set with gems. Iconic.",
          {
            body: "#e9b949",
            body2: "#fff1a8",
            belly: "#fff8e1",
            accent: "#d29a1c",
            trim: "#e63946",
          },
          "gem-shell",
          "sparkle",
          "#ffd447",
        ),
        // Its gems were Treasure Shell's (an Epic): a turret instead.
        accessory: undefined,
        legend: { piece: "fortress-turret" },
      },
      {
        ...L(
          "Moon Tide",
          "moontide",
          "Its moon staff pulls the tide in and out.",
          {
            body: "#5a6fd6",
            body2: "#b8c4ff",
            belly: "#eef1ff",
            accent: "#2b3a8c",
            trim: "#f1f5ff",
          },
          "shell-lantern",
          "bubbles",
          "#b8c4ff",
        ),
        motif: "moon",
        // Its lantern was Lantern Keeper's (an Epic): its own moon staff.
        accessory: undefined,
        legend: { piece: "moon-staff" },
      },
      {
        ...M(
          "Nebula Shell",
          "nebula",
          "Carries a galaxy on its back, and a crown of stars.",
          {
            body: "#3a0ca3",
            body2: "#f72585",
            belly: "#f1e4ff",
            accent: "#4cc9f0",
            trim: "#fff3b0",
            eye: "#ffffff",
            cheek: "#ff99c8",
          },
          "nebula-crown",
          "stars",
          "#b5179e",
        ),
        motif: "galaxy",
        mythic: {
          form: "nebula-rings",
          aura: "ring-worlds",
          signature: "starmap",
          entrance: "warp",
        },
      },
      {
        ...M(
          "Ancient Leviathan",
          "leviathan",
          "The oldest turtle in the sea. Its shell is a reef of jewels.",
          {
            body: "#0f4c5c",
            body2: "#5fd3bc",
            belly: "#e0fbfc",
            accent: "#9bf6ff",
            trim: "#ffb703",
            eye: "#ffe66d",
          },
          "gem-shell",
          "bubbles",
          "#5fd3bc",
        ),
        motif: "reef",
        // Its gems were Golden Fortress's (a Legendary): its own reef
        // crest takes their place.
        accessory: undefined,
        mythic: {
          form: "reef-crest",
          aura: "reef-bubbles",
          signature: "tide-call",
          entrance: "tide-rise",
        },
      },
    ],
  },
};

const DEFAULT_EYE = "#1d2333";
const DEFAULT_CHEEK = "#ff9fb2";
const skinFrom = (species: PetSpecies, s: SkinSeed): PetSkin => {
  const { key, colors, ...rest } = s;
  return {
    ...rest,
    id: `pet-${species}-${key}`,
    species,
    colors: {
      ...colors,
      eye: colors.eye ?? DEFAULT_EYE,
      cheek: colors.cheek ?? DEFAULT_CHEEK,
    },
  };
};
/** Each species' own look, free with it (never sold). */
export const PET_CLASSIC_SKINS = Object.fromEntries(
  PET_SPECIES_IDS.map((sp) => [sp, skinFrom(sp, SEEDS[sp].classic)]),
) as Record<PetSpecies, PetSkin>;
/** The skins on sale, twenty a species. */
export const PET_SKINS: readonly PetSkin[] = PET_SPECIES_IDS.flatMap((sp) =>
  SEEDS[sp].skins.map((s) => skinFrom(sp, s)),
);
/** Looks only Story mode gives (docs/story-rewards.md): never on sale. */
export const FIRST_NOTE = skinFrom("sproutling", {
  ...E(
    "First Note",
    "first-note",
    "A fork of twigs, a coat of new leaves and a tune stuck in its head.",
    {
      body: "#dba878",
      belly: "#fff1dc",
      accent: "#5fae4c",
      trim: "#a9e07e",
    },
    "twig-fork",
    "notes",
  ),
  motif: "leaf-coat",
});
export const STORY_PET_SKINS: readonly PetSkin[] = [FIRST_NOTE];
/** Tiny Climber's colors: the Spire's violet stone, with its lamps' gold. */
const CLIMBER_COLORS: Record<PetSpecies, SkinSeed["colors"]> = {
  sproutling: {
    body: "#c4b0f4",
    belly: "#f8f2ff",
    accent: "#58a94f",
    trim: "#ffd65b",
  },
  quillpup: {
    body: "#cdbcf2",
    belly: "#fbf5ff",
    accent: "#6b52b0",
    trim: "#ffd65b",
  },
  shellkin: {
    body: "#d9c8f7",
    belly: "#fbf5ff",
    accent: "#8467cf",
    trim: "#ffd65b",
  },
};
/** Looks only the Spire gives (spire-items.ts), once each is drawn. */
export const SPIRE_PET_SKINS: readonly PetSkin[] = drawnSpireItems().flatMap(
  (i) =>
    i.slot === "pet-look"
      ? [
          skinFrom(
            i.species,
            E(
              i.name,
              "tiny-climber",
              i.description,
              CLIMBER_COLORS[i.species],
              "climbing-kit",
              "stars",
              "bob",
            ),
          ),
        ]
      : [],
);
/** Every look that is won and never on sale. */
export const PRIZE_PET_SKINS: readonly PetSkin[] = [
  ...STORY_PET_SKINS,
  ...SPIRE_PET_SKINS,
];
export const PET_SKIN_BY_ID: Readonly<Record<string, PetSkin>> =
  Object.fromEntries(
    [...Object.values(PET_CLASSIC_SKINS), ...PET_SKINS, ...PRIZE_PET_SKINS].map(
      (s) => [s.id, s],
    ),
  );
export const classicPetSkin = (species: PetSpecies) =>
  PET_CLASSIC_SKINS[species].id;
/** A skin's price in coins (0: the free classic look). */
export const petSkinPrice = (id: string) => {
  const skin = PET_SKIN_BY_ID[id];
  if (!skin) return undefined;
  return skin.id === classicPetSkin(skin.species)
    ? 0
    : PET_SKIN_PRICES[skin.rarity];
};
/** The look a species shows: the chosen skin if it is its own, else its classic. */
export function petLook(species: PetSpecies, skin?: string | null) {
  const s = skin ? PET_SKIN_BY_ID[skin] : undefined;
  return s && s.species === species ? s : PET_CLASSIC_SKINS[species];
}

/** A pet in a match (Fighter.pet): what it looks like and if its power is awake. */
export interface PetLoadout {
  species: PetSpecies;
  skin: string;
  /** Its power was awake when the server read it. */
  power: boolean;
  /** When the power falls asleep (ms since 1970); the server stops it then. */
  until?: number;
}
/** Read a pet loadout from the server or the database (anything else: none). */
export function petLoadoutOf(v: unknown): PetLoadout | undefined {
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  if (!isPetSpecies(o.species)) return undefined;
  const until =
    typeof o.until === "number"
      ? o.until
      : typeof o.until === "string"
        ? Date.parse(o.until)
        : NaN;
  return {
    species: o.species,
    skin: petLook(o.species, typeof o.skin === "string" ? o.skin : null).id,
    power: o.power === true,
    ...(Number.isFinite(until) ? { until } : {}),
  };
}

/**
 * A bot's pet (owner, 4 Dec 2026: fights against bots stay even). When a
 * person's pet power is awake in a match with bots, each bot there brings
 * one of the same species, power awake (`Arena.syncBotPets`). Its look is
 * one of the species' looks, picked from the bot's id, never the person's
 * own skin, so the two pets can be told apart.
 */
export function botPetLoadout(
  species: PetSpecies,
  botId: string,
  personSkin?: string,
): PetLoadout {
  const looks = [
    PET_CLASSIC_SKINS[species],
    ...PET_SKINS.filter((s) => s.species === species),
  ].filter((s) => s.id !== personSkin);
  let h = 2166136261;
  for (const c of botId) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
  return {
    species,
    skin: looks[((h ^ (h >>> 15)) >>> 0) % looks.length].id,
    power: true,
  };
}

/** One species, as the Shop knows it (arena_pet_state). */
export interface PetOwned {
  /** Kept as a companion (woken once). */
  adopted: boolean;
  /** The free day has been used. */
  trialUsed: boolean;
  /** When its power falls asleep (ISO), or null. */
  powerUntil: string | null;
}
export interface PetState {
  pets: Record<PetSpecies, PetOwned>;
  /** Pet skins bought. */
  skins: string[];
  /** The pet that follows you (null: none). */
  active: PetSpecies | null;
  /** The skin each species wears. */
  wearing: Partial<Record<PetSpecies, string>>;
  /** The database's clock (ISO) when it answered. */
  now: string;
  balance: number;
}
/** Read arena_pet_state's answer, filling what is missing. */
export function petStateOf(v: unknown): PetState {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const pets = (o.pets && typeof o.pets === "object" ? o.pets : {}) as Record<
    string,
    Record<string, unknown> | undefined
  >;
  const wearing = (
    o.wearing && typeof o.wearing === "object" ? o.wearing : {}
  ) as Record<string, unknown>;
  return {
    pets: Object.fromEntries(
      PET_SPECIES_IDS.map((sp) => {
        const p = pets[sp] ?? {};
        return [
          sp,
          {
            adopted: p.adopted === true,
            trialUsed: p.trialUsed === true,
            powerUntil: typeof p.powerUntil === "string" ? p.powerUntil : null,
          },
        ];
      }),
    ) as Record<PetSpecies, PetOwned>,
    skins: Array.isArray(o.skins)
      ? o.skins.filter((s): s is string => typeof s === "string")
      : [],
    active: isPetSpecies(o.active) ? o.active : null,
    wearing: Object.fromEntries(
      PET_SPECIES_IDS.flatMap((sp) =>
        typeof wearing[sp] === "string" ? [[sp, wearing[sp] as string]] : [],
      ),
    ),
    now: typeof o.now === "string" ? o.now : new Date().toISOString(),
    balance: typeof o.balance === "number" ? o.balance : 0,
  };
}
/** Milliseconds of power left (0: asleep), measured on the database's clock. */
export function petPowerLeft(
  owned: PetOwned,
  now: string | number,
  elapsedMs = 0,
) {
  if (!owned.powerUntil) return 0;
  const until = Date.parse(owned.powerUntil);
  const at = (typeof now === "number" ? now : Date.parse(now)) + elapsedMs;
  return Number.isFinite(until) && Number.isFinite(at)
    ? Math.max(0, until - at)
    : 0;
}
/** "6d 23h", "5h 12m", "12m" (rounded down; under a minute: "<1m"). */
export function petTimeLeft(ms: number) {
  const m = Math.floor(ms / 60_000);
  if (m < 1) return "<1m";
  const d = Math.floor(m / 1440),
    h = Math.floor((m % 1440) / 60),
    min = m % 60;
  return d ? `${d}d ${h}h` : h ? `${h}h ${min}m` : `${min}m`;
}
