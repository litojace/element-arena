/**
 * The pond's fish: the table (PLAZA_FISH, in Fish book order), how rare each
 * is, how it is drawn, and which one bites. Read through plaza.ts, which
 * passes all of it on. How fishing goes (the bite, the window, the day's
 * cap) is PLAZA_FISHING there; the fight to land a fish is plaza-fight.ts.
 */
/** Each rarity's name, its colour, and `firstCoins`: shop coins for the first
 * catch of each fish of that rarity, once per player (the database caps one
 * at PLAZA_FISH_FIRST_MAX). How often a rarity bites: PLAZA_PONDS. */
export const PLAZA_FISH_RARITY = {
  common: { name: "Common", color: "#b9c4d6", firstCoins: 5 },
  uncommon: { name: "Uncommon", color: "#6fdc8c", firstCoins: 10 },
  rare: { name: "Rare", color: "#5fb3ff", firstCoins: 25 },
  legendary: { name: "Legendary", color: "#ffc83d", firstCoins: 50 },
} as const;
/** The most a first catch pays (migration 20261120180000_plaza_fishing). */
export const PLAZA_FISH_FIRST_MAX = 50;
export type PlazaFishRarity = keyof typeof PLAZA_FISH_RARITY;
export interface PlazaFish {
  id: string;
  name: string;
  /** The element it is themed on. */
  element: string;
  rarity: PlazaFishRarity;
  /** Only bites at this time of day (the player's own clock); any time if unset. */
  time?: "day" | "night";
  /** Body and fin colours (the Fish book and the catch). */
  color: string;
  fin: string;
  /** The first pond's fish: a body (PLAZA_FISH_SHAPES) and its markings. */
  shape?: PlazaFishShape;
  mark?: PlazaFishMark;
  /** The batch it came with (PLAZA_FISH_KNOWN); unset: the first pond. */
  since?: number;
}
/** The bodies the first pond's fish share (plaza-fish-art.ts). A fish of a
 * later batch has a drawing of its own, by its id (plaza/fish-art/). */
export const PLAZA_FISH_SHAPES = [
  "minnow",
  "guppy",
  "carp",
  "perch",
  "eel",
  "koi",
  "catfish",
  "betta",
  "angel",
  "lantern",
  "sturgeon",
  "trout",
  "puffer",
  "ray",
  "marlin",
] as const;
export type PlazaFishShape = (typeof PLAZA_FISH_SHAPES)[number];
/** Markings over the body. */
export type PlazaFishMark =
  "lateral" | "bars" | "spots" | "scales" | "zigzag" | "sparkle";
/**
 * The pond's fish, the first pond's first. A new one goes at the end with
 * the next `since` (raise PLAZA_FISH_KNOWN), so apps already out are never
 * handed a fish they can't draw. The database takes any id of the right
 * shape, but the title sets it keeps are its own (arena_fish_titles, the
 * twin of PLAZA_FISH_TITLES: tests/integration/plaza-fish-titles.test.ts).
 * Ids are kept for good once shipped (players' books store them).
 */
export const PLAZA_FISH: readonly PlazaFish[] = [
  {
    id: "ember-minnow",
    name: "Ember Minnow",
    element: "Fire",
    rarity: "common",
    color: "#ff7a45",
    fin: "#ffd65b",
    shape: "minnow",
    mark: "lateral",
  },
  {
    id: "tide-guppy",
    name: "Tide Guppy",
    element: "Water",
    rarity: "common",
    color: "#4fb3ff",
    fin: "#bfe8ff",
    shape: "guppy",
    mark: "spots",
  },
  {
    id: "pebble-carp",
    name: "Pebble Carp",
    element: "Earth",
    rarity: "common",
    color: "#b08a5a",
    fin: "#e3c99a",
    shape: "carp",
    mark: "scales",
  },
  {
    id: "reed-perch",
    name: "Reed Perch",
    element: "Nature",
    rarity: "common",
    color: "#6fbf4a",
    fin: "#d4f59a",
    shape: "perch",
    mark: "bars",
  },
  {
    id: "volt-shiner",
    name: "Volt Shiner",
    element: "Electric",
    rarity: "common",
    color: "#ffd84a",
    fin: "#5fb3ff",
    shape: "trout",
    mark: "lateral",
  },
  {
    id: "dawn-dace",
    name: "Dawn Dace",
    element: "Light",
    rarity: "common",
    time: "day",
    color: "#ffc98a",
    fin: "#fff1b0",
    shape: "minnow",
    mark: "scales",
  },
  {
    id: "dusk-loach",
    name: "Dusk Loach",
    element: "Shadow",
    rarity: "common",
    time: "night",
    color: "#6b5a8a",
    fin: "#b99bff",
    shape: "eel",
    mark: "bars",
  },
  {
    id: "dream-darter",
    name: "Dream Darter",
    element: "Psychic",
    rarity: "common",
    color: "#e48bd8",
    fin: "#ffd0f4",
    shape: "perch",
    mark: "spots",
  },
  {
    id: "zap-eel",
    name: "Zap Eel",
    element: "Electric",
    rarity: "uncommon",
    color: "#ffd84a",
    fin: "#fff3a8",
    shape: "eel",
    mark: "zigzag",
  },
  {
    id: "sunscale-koi",
    name: "Sunscale Koi",
    element: "Light",
    rarity: "uncommon",
    time: "day",
    color: "#fff1c2",
    fin: "#ff9f43",
    shape: "koi",
    mark: "spots",
  },
  {
    id: "gloom-catfish",
    name: "Gloom Catfish",
    element: "Shadow",
    rarity: "uncommon",
    time: "night",
    color: "#5a4a7a",
    fin: "#a48bd6",
    shape: "catfish",
    mark: "spots",
  },
  {
    id: "bubble-puffer",
    name: "Bubble Puffer",
    element: "Water",
    rarity: "uncommon",
    color: "#7fd3ff",
    fin: "#ffffff",
    shape: "puffer",
    mark: "spots",
  },
  {
    id: "rust-trout",
    name: "Rust Trout",
    element: "Earth",
    rarity: "uncommon",
    color: "#c9774a",
    fin: "#ffcf8a",
    shape: "trout",
    mark: "spots",
  },
  {
    id: "thorn-puffer",
    name: "Thorn Puffer",
    element: "Nature",
    rarity: "uncommon",
    color: "#7fcf5a",
    fin: "#e8ff9a",
    shape: "puffer",
    mark: "bars",
  },
  {
    id: "glow-tetra",
    name: "Glow Tetra",
    element: "Aura",
    rarity: "uncommon",
    time: "night",
    color: "#5fe0c8",
    fin: "#fff5a0",
    shape: "guppy",
    mark: "lateral",
  },
  {
    id: "mindfin-betta",
    name: "Mindfin Betta",
    element: "Psychic",
    rarity: "rare",
    color: "#ff6fae",
    fin: "#c47dff",
    shape: "betta",
    mark: "scales",
  },
  {
    id: "aura-angelfish",
    name: "Aura Angelfish",
    element: "Aura",
    rarity: "rare",
    color: "#7fe7ff",
    fin: "#e8fbff",
    shape: "angel",
    mark: "bars",
  },
  {
    id: "moon-lanternfish",
    name: "Moon Lanternfish",
    element: "Shadow",
    rarity: "rare",
    time: "night",
    color: "#2f3a6a",
    fin: "#ffe58f",
    shape: "lantern",
    mark: "sparkle",
  },
  {
    id: "tidal-ray",
    name: "Tidal Ray",
    element: "Water",
    rarity: "rare",
    color: "#3f8fd0",
    fin: "#bfe8ff",
    shape: "ray",
    mark: "spots",
  },
  {
    id: "storm-ray",
    name: "Storm Ray",
    element: "Electric",
    rarity: "rare",
    time: "night",
    color: "#2e3a7a",
    fin: "#ffe25a",
    shape: "ray",
    mark: "zigzag",
  },
  {
    id: "starlight-sturgeon",
    name: "Starlight Sturgeon",
    element: "Light",
    rarity: "legendary",
    time: "night",
    color: "#1e2a5a",
    fin: "#fff6c8",
    shape: "sturgeon",
    mark: "sparkle",
  },
  {
    id: "solar-marlin",
    name: "Solar Marlin",
    element: "Fire",
    rarity: "legendary",
    time: "day",
    color: "#ff7a2e",
    fin: "#ffd65b",
    shape: "marlin",
    mark: "sparkle",
  },
  // The second batch (owner, 26 Dec 2026): 30 more, each a body of its own.
  {
    id: "pancake-flounder",
    name: "Pancake Flounder",
    element: "Earth",
    rarity: "common",
    color: "#e0a45c",
    fin: "#ffe08a",
    since: 2,
  },
  {
    id: "puddle-polliwog",
    name: "Puddle Polliwog",
    element: "Water",
    rarity: "common",
    color: "#4fa8d8",
    fin: "#c4f0ff",
    since: 2,
  },
  {
    id: "twig-pipefish",
    name: "Twig Pipefish",
    element: "Nature",
    rarity: "common",
    color: "#8a6a3e",
    fin: "#8fd05a",
    since: 2,
  },
  {
    id: "plug-shrimp",
    name: "Plug Shrimp",
    element: "Electric",
    rarity: "common",
    color: "#ff9a6a",
    fin: "#ffe25a",
    since: 2,
  },
  {
    id: "hotpot-crab",
    name: "Hotpot Crab",
    element: "Fire",
    rarity: "common",
    color: "#e8553a",
    fin: "#ffb25a",
    since: 2,
  },
  {
    id: "dozy-blobfish",
    name: "Dozy Blobfish",
    element: "Psychic",
    rarity: "common",
    time: "night",
    color: "#f2a3b8",
    fin: "#8f7be0",
    since: 2,
  },
  {
    id: "acorn-boxfish",
    name: "Acorn Boxfish",
    element: "Nature",
    rarity: "uncommon",
    color: "#d9a441",
    fin: "#8a5a2e",
    since: 2,
  },
  {
    id: "teapot-hermit",
    name: "Teapot Hermit",
    element: "Earth",
    rarity: "uncommon",
    color: "#e9e2d0",
    fin: "#e0714a",
    since: 2,
  },
  {
    id: "cinder-snail",
    name: "Cinder Snail",
    element: "Fire",
    rarity: "uncommon",
    color: "#6a4a48",
    fin: "#ff8a3a",
    since: 2,
  },
  {
    id: "static-urchin",
    name: "Static Urchin",
    element: "Electric",
    rarity: "uncommon",
    color: "#4a4f9a",
    fin: "#ffe25a",
    since: 2,
  },
  {
    id: "ribbon-seahorse",
    name: "Ribbon Seahorse",
    element: "Aura",
    rarity: "uncommon",
    color: "#59cdb8",
    fin: "#ffe9a8",
    since: 2,
  },
  {
    id: "blushing-clam",
    name: "Blushing Clam",
    element: "Light",
    rarity: "uncommon",
    color: "#f3b6b0",
    fin: "#fff6e2",
    since: 2,
  },
  {
    id: "mallet-pup",
    name: "Mallet Pup",
    element: "Earth",
    rarity: "uncommon",
    color: "#8f9aa8",
    fin: "#e6ddc8",
    since: 2,
  },
  {
    id: "sunny-starfish",
    name: "Sunny Starfish",
    element: "Light",
    rarity: "uncommon",
    time: "day",
    color: "#ffb347",
    fin: "#fff0b0",
    since: 2,
  },
  {
    id: "kite-flyingfish",
    name: "Kite Flyingfish",
    element: "Aura",
    rarity: "uncommon",
    time: "day",
    color: "#4f9be8",
    fin: "#c8f4ec",
    since: 2,
  },
  {
    id: "inkdrop-squid",
    name: "Inkdrop Squid",
    element: "Shadow",
    rarity: "uncommon",
    time: "night",
    color: "#7a5fc0",
    fin: "#d8c4ff",
    since: 2,
  },
  {
    id: "daydream-jelly",
    name: "Daydream Jelly",
    element: "Psychic",
    rarity: "uncommon",
    time: "night",
    color: "#f08fd0",
    fin: "#b8a4ff",
    since: 2,
  },
  {
    id: "swirlmind-nautilus",
    name: "Swirlmind Nautilus",
    element: "Psychic",
    rarity: "rare",
    color: "#f6e3d2",
    fin: "#b45fd0",
    since: 2,
  },
  {
    id: "bonfire-lionfish",
    name: "Bonfire Lionfish",
    element: "Fire",
    rarity: "rare",
    color: "#d8402e",
    fin: "#ffb84a",
    since: 2,
  },
  {
    id: "buzzsaw-sawfish",
    name: "Buzzsaw Sawfish",
    element: "Electric",
    rarity: "rare",
    color: "#4a7fb8",
    fin: "#ffe25a",
    since: 2,
  },
  {
    id: "geode-lobster",
    name: "Geode Lobster",
    element: "Earth",
    rarity: "rare",
    color: "#5a5f78",
    fin: "#a77bf0",
    since: 2,
  },
  {
    id: "boba-octopus",
    name: "Boba Octopus",
    element: "Water",
    rarity: "rare",
    color: "#e88a6a",
    fin: "#8fd8f0",
    since: 2,
  },
  {
    id: "mirror-mola",
    name: "Mirror Mola",
    element: "Light",
    rarity: "rare",
    time: "day",
    color: "#dfe8f2",
    fin: "#ffe9a0",
    since: 2,
  },
  {
    id: "lotus-seadragon",
    name: "Lotus Seadragon",
    element: "Nature",
    rarity: "rare",
    time: "day",
    color: "#e8b84a",
    fin: "#5fb85a",
    since: 2,
  },
  {
    id: "phantom-oarfish",
    name: "Phantom Oarfish",
    element: "Shadow",
    rarity: "rare",
    time: "night",
    color: "#aab4dc",
    fin: "#e0406a",
    since: 2,
  },
  {
    id: "wishhorn-narwhal",
    name: "Wishhorn Narwhal",
    element: "Aura",
    rarity: "rare",
    time: "night",
    color: "#7fa8c8",
    fin: "#fff0c0",
    since: 2,
  },
  {
    id: "thundercrown-dragonfish",
    name: "Thundercrown Dragonfish",
    element: "Electric",
    rarity: "legendary",
    color: "#2f8fb8",
    fin: "#ffd84a",
    since: 2,
  },
  {
    id: "crowned-coelacanth",
    name: "Crowned Coelacanth",
    element: "Earth",
    rarity: "legendary",
    color: "#3f6a7a",
    fin: "#ffc94a",
    since: 2,
  },
  {
    id: "island-turtle",
    name: "Island Turtle",
    element: "Nature",
    rarity: "legendary",
    time: "day",
    color: "#5fae7a",
    fin: "#ffe08a",
    since: 2,
  },
  {
    id: "galaxy-dreamwhale",
    name: "Galaxy Dreamwhale",
    element: "Psychic",
    rarity: "legendary",
    time: "night",
    color: "#3a2f8a",
    fin: "#c89bff",
    since: 2,
  },
];
export const PLAZA_FISH_BY_ID: Record<string, PlazaFish> = Object.fromEntries(
  PLAZA_FISH.map((f) => [f.id, f]),
);
/**
 * The newest batch of fish this build knows (`since`), sent with
 * `plaza-join` as `fish`. Apps 1.0, 1.1 and 1.2 say nothing and keep the
 * first pond: its 22 fish at its own odds, and no prize with a catch, since
 * they can show neither. A newer client on an older server is not told apart
 * from them, and simply finds the first pond.
 */
export const PLAZA_FISH_KNOWN = 2;
/**
 * How often each rarity bites (percent of bites), for what the angler's
 * browser knows. The chance is the rarity's, shared equally by its fish
 * that bite at that hour, so more fish of a rarity never make it bite more.
 */
export const PLAZA_PONDS = {
  /** Apps from before the second batch: what the first 22 bit at (a weight
   * a fish of 30, 14, 5 and 1, day and night averaged). */
  first: { common: 68, uncommon: 25, rare: 6.67, legendary: 0.33 },
  /** Everyone else. With these the whole book of 52 takes as long as the
   * first 22 did (docs/plaza-economy.md, "Fifty-two fish"). */
  full: { common: 55, uncommon: 30, rare: 13, legendary: 2 },
} as const satisfies Record<string, Record<PlazaFishRarity, number>>;
/** The batch a browser says it knows, 1 (the first pond) for anything odd. */
export const plazaFishKnown = (said?: unknown): number =>
  typeof said === "number" && Number.isInteger(said) && said >= 2
    ? Math.min(said, PLAZA_FISH_KNOWN)
    : 1;
/** The fish that can bite now, for a browser that knows batch `known`. */
export const plazaFishFor = (night: boolean, known = PLAZA_FISH_KNOWN) =>
  PLAZA_FISH.filter(
    (f) =>
      (f.since ?? 1) <= known &&
      (!f.time || f.time === (night ? "night" : "day")),
  );
/** Which fish bites, for a random number `r` in [0, 1): its rarity by
 * PLAZA_PONDS, then any fish of it that bites now, equally. */
export function plazaFishPick(
  r: number,
  night: boolean,
  known = PLAZA_FISH_KNOWN,
): PlazaFish {
  const pool = plazaFishFor(night, known),
    odds = known >= 2 ? PLAZA_PONDS.full : PLAZA_PONDS.first,
    rarities = (Object.keys(odds) as PlazaFishRarity[]).filter((k) =>
      pool.some((f) => f.rarity === k),
    ),
    total = rarities.reduce((s, k) => s + odds[k], 0);
  let left = Math.min(Math.max(r, 0), 0.999999) * total;
  for (const k of rarities) {
    if (left < odds[k]) {
      const fish = pool.filter((f) => f.rarity === k);
      return fish[Math.floor((left / odds[k]) * fish.length)];
    }
    left -= odds[k];
  }
  return pool[pool.length - 1];
}
/** What the server tells the angler (socket "plaza-fish"). */
export type PlazaFishNote =
  { state: "bite" } | { state: "gone"; why: "late" | "moved" };
