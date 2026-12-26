/**
 * The pond's fish: the table (PLAZA_FISH, in Fish book order), how rare each
 * is, how it is drawn, and which one bites. Read through plaza.ts, which
 * passes all of it on. How fishing goes (the bite, the window, the day's
 * cap) is PLAZA_FISHING there; the fight to land a fish is plaza-fight.ts.
 */
/** How common each rarity is (relative weight per fish) and its colour. */
/** `firstCoins`: shop coins for the first catch of each fish of that
 * rarity, once per player (the database caps one at PLAZA_FISH_FIRST_MAX). */
export const PLAZA_FISH_RARITY = {
  common: { name: "Common", weight: 30, color: "#b9c4d6", firstCoins: 5 },
  uncommon: { name: "Uncommon", weight: 14, color: "#6fdc8c", firstCoins: 10 },
  rare: { name: "Rare", weight: 5, color: "#5fb3ff", firstCoins: 25 },
  legendary: { name: "Legendary", weight: 1, color: "#ffc83d", firstCoins: 50 },
} as const;
/** The most a first catch pays (migration 20261120180000_plaza_fishing). */
export const PLAZA_FISH_FIRST_MAX = 50;
/** The title for catching every fish in the Fish book (the same migration). */
export const PLAZA_FISH_TITLE = {
  name: "Master Angler",
  description: "Catch every fish in the Plaza pond's Fish book.",
  color: "#5fb3ff",
} as const;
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
  /** How it is drawn: its body (PLAZA_FISH_SHAPES) and its markings. */
  shape: PlazaFishShape;
  mark: PlazaFishMark;
}
/** Body shapes the browser knows how to draw (plaza-fish-art.ts). */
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
 * The pond's fish, in Fish book order. Add a fish here and it bites, shows
 * in the book and is recorded: the database only checks the id's shape.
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
];
export const PLAZA_FISH_BY_ID: Record<string, PlazaFish> = Object.fromEntries(
  PLAZA_FISH.map((f) => [f.id, f]),
);
/** The fish that can bite now. */
export const plazaFishFor = (night: boolean) =>
  PLAZA_FISH.filter((f) => !f.time || f.time === (night ? "night" : "day"));
/** Which fish bites, for a random number `r` in [0, 1): by rarity weight. */
export function plazaFishPick(r: number, night: boolean): PlazaFish {
  const pool = plazaFishFor(night),
    total = pool.reduce((s, f) => s + PLAZA_FISH_RARITY[f.rarity].weight, 0);
  let left = Math.min(Math.max(r, 0), 0.999999) * total;
  for (const f of pool) {
    left -= PLAZA_FISH_RARITY[f.rarity].weight;
    if (left < 0) return f;
  }
  return pool[pool.length - 1];
}
/** What the server tells the angler (socket "plaza-fish"). */
export type PlazaFishNote =
  { state: "bite" } | { state: "gone"; why: "late" | "moved" };
