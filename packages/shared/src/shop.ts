/**
 * The Shop's catalog, coin rules and daily missions (see
 * docs/raid-roster-design.md §10). The database (migration 010) is seeded
 * from these lists by scripts/shop-seed.mjs and is what actually sells,
 * pays and checks; a unit test keeps the two identical.
 */
import { z } from "zod";
import type { CharacterId } from "./index.js";
import { type LookSlot, type ShopPriceList } from "./shop-prices.js";

export type Rarity = "common" | "rare" | "epic" | "legendary" | "mythical";
export const RARITY_NAMES: Record<Rarity, string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
  mythical: "Mythical",
};
/** Mythicals: the old trial's wins with the champion (older apps still
 * read them; migration 20261202090000 turned them into Void Shards). */
export const MYTHIC_TRIAL_WINS = 30;
/**
 * Void Shards (owner, 1 Dec 2026; docs/mythic-shards.md): each champion
 * collects them as you play it, from raids, the Spire and matches against
 * people, and `need` of them unlock one of its Mythicals (no coins). It
 * collects while it has a Mythical you don't own (migration 20261212120000).
 * The pace (owner, 12 Dec 2026): about 30 days a Mythical for a regular
 * player, raiding or not, about 10 for a heavy one (docs/mythic-shards.md,
 * §11). Kept equal to the database's arena_mythic_shard_rule
 * (tests/integration/mythic-shards.test.ts).
 */
export const MYTHIC_SHARDS = {
  /** Shards that unlock one Mythical; the bar stops there until you spend them. */
  need: 750,
  /** A raid clear by the boss's stars (1, 2, 3), and more in a party of 2+. */
  raid: [6, 8, 10],
  party: 2,
  /** A raid without a clear that lasted a minute. */
  raidTry: 2,
  /** A match against people: a win, a loss. Bots give none. */
  pvpWin: 4,
  pvpLoss: 2,
  /** A Spire floor the first time you clear it; a zone boss's floor. */
  spireFloor: 2,
  spireBoss: 8,
  /** Most a Pacific day: from raids, from matches. */
  raidPerDay: 50,
  pvpPerDay: 25,
  /** Each old trial win became this many shards. */
  trialWin: 10,
} as const;
/**
 * Win streaks against people and the bounty on them (owner, 1 Dec 2026):
 * from `from` wins in a row, whoever beats you collects `coinsPerWin` coins
 * a win of your streak (at most `coinsMax`, and `coinsPerDay` a day) and as
 * many Void Shards (at most `shardsMax`, and `shardsPerDay` a day: migration
 * 20261206090000, docs/rewards-audit.md). Kept equal to the database's
 * arena_mythic_shard_rule (tests/integration/mythic-shards.test.ts).
 */
export const BOUNTY = {
  from: 3,
  coinsPerWin: 10,
  coinsMax: 50,
  shardsMax: 5,
  coinsPerDay: 150,
  shardsPerDay: 15,
} as const;
/**
 * Rivals (migration 20261202150000): someone who has beaten you `from`
 * times in matches against people. The first win over each pays `coins`
 * (at most `coinsPerDay` a Pacific day), and the first ever the title
 * Rival Slayer. Kept equal to the database's arena_rival_rule
 * (tests/integration/rivals.test.ts).
 */
export const RIVAL = {
  from: 3,
  coins: 50,
  coinsPerDay: 150,
  title: "Rival Slayer",
} as const;
/** The bounty on a streak (0 below `from`). */
export const bountyFor = (streak: number) =>
  streak >= BOUNTY.from
    ? {
        coins: Math.min(BOUNTY.coinsMax, streak * BOUNTY.coinsPerWin),
        shards: Math.min(BOUNTY.shardsMax, streak),
      }
    : { coins: 0, shards: 0 };
export const AWAKENING = { stage2Wins: 25, stage3Wins: 75 } as const;

/** Champion costumes, distinct from the universal Colors/effect bundles. */
export const FASHION_COLLECTIONS = {
  wayfarer: {
    name: "Wayfarer",
    rarity: "rare",
    description:
      "Trail capes and jackets, a compass pin, and a satchel, bedroll or soft hat",
  },
  "moonlit-tea": {
    name: "Moonlit Tea",
    rarity: "rare",
    description: "Crossed cotton robes, blossom hairpins and tied obi bows",
  },
  "astral-court": {
    name: "Astral Court",
    rarity: "rare",
    description:
      "Midnight velvet, constellation embroidery and crystal diadems",
  },
  "abyssal-expedition": {
    name: "Abyssal Expedition",
    rarity: "epic",
    description:
      "One deep-sea crew, each with a job and a small light of its own",
  },
} as const;
export type FashionCollection = keyof typeof FASHION_COLLECTIONS;
export const FASHION_COLLECTION_IDS = Object.keys(
  FASHION_COLLECTIONS,
) as FashionCollection[];

/** Authored names and accent identity for every current champion. */
export const FASHION_ROSTER = {
  voltkit: [
    "Amber Pathfinder",
    "Yuzu Tea",
    "Storm Astronomer",
    "Arc Diver",
    "#e9b654",
  ],
  cindrake: [
    "Ember Scout",
    "Hibiscus Tea",
    "Solar Regent",
    "Thermal Vent",
    "#e77862",
  ],
  tidefin: [
    "Coastal Courier",
    "Seafoam Tea",
    "Tidal Astrologer",
    "Reef Submariner",
    "#60c7c2",
  ],
  auralynx: [
    "Alpine Wayfinder",
    "Lavender Tea",
    "Lunar Paladin",
    "Cryo Naut",
    "#b6a3ef",
  ],
  lumoth: [
    "Meadow Surveyor",
    "Jasmine Tea",
    "Aurora Envoy",
    "Abyssal Lantern",
    "#a6d9a6",
  ],
  mystowl: [
    "Dusk Cartographer",
    "Plum Blossom Tea",
    "Star Archivist",
    "Sonar Owl",
    "#d49ac7",
  ],
  terradon: [
    "Old Trail Keeper",
    "Matcha Tea",
    "World Atlas",
    "Reef Bastion",
    "#a7be73",
  ],
  duskveil: [
    "Lantern Wanderer",
    "Black Sesame Tea",
    "Eclipse Magister",
    "Diving Bell Wisp",
    "#9f91d3",
  ],
  coilemur: [
    "Canopy Messenger",
    "Honey Citrus Tea",
    "Comet Acrobat",
    "Cable Runner",
    "#eac25e",
  ],
  pyranda: [
    "Maple Rambler",
    "Cinnamon Tea",
    "Ember Constellation",
    "Coral Rescuer",
    "#de9570",
  ],
  glacelle: [
    "Glacial Navigator",
    "Blue Peony Tea",
    "Polar Oracle",
    "Bathyal Bell",
    "#99cae8",
  ],
  halcyra: [
    "Skyline Ranger",
    "Lotus Tea",
    "Celestial Falconer",
    "Current Pilot",
    "#79c7d8",
  ],
  sunbara: [
    "Sunset Rambler",
    "Osmanthus Tea",
    "Dawn Consul",
    "Buoy Captain",
    "#e8c080",
  ],
  astrabun: [
    "Clover Courier",
    "Sakura Mochi Tea",
    "Moon Princess",
    "Lunar Aquanaut",
    "#e5abc9",
  ],
  wombolder: [
    "Canyon Explorer",
    "Roasted Chestnut Tea",
    "Meteor Sentinel",
    "Trench Miner",
    "#b7a385",
  ],
  shadopus: [
    "Deepwater Rover",
    "Indigo Tea",
    "Nebula Illusionist",
    "Nautilus Captain",
    "#ab91cc",
  ],
  pangrove: [
    "Fern Waykeeper",
    "Bamboo Tea",
    "Verdant Zodiac",
    "Kelp Bulwark",
    "#8ec59b",
  ],
  mossloth: [
    "Mossy Rambler",
    "Chrysanthemum Tea",
    "Dreaming Equinox",
    "Coral Keeper",
    "#bac294",
  ],
} as const satisfies Record<
  CharacterId,
  readonly [string, string, string, string, string]
>;

export const FASHION_SKINS: ChampionSkin[] = (
  Object.keys(FASHION_ROSTER) as CharacterId[]
).flatMap((champion) =>
  FASHION_COLLECTION_IDS.map((collection, i) => ({
    id: `${champion}-${collection}`,
    champion,
    name: FASHION_ROSTER[champion][i],
    rarity: FASHION_COLLECTIONS[collection].rarity,
    collection,
    description: FASHION_COLLECTIONS[collection].description,
  })),
);

/** Original hero costumes with individual rig-mounted equipment and restrained effects. */
export const VANGUARD_NAMES = {
  voltkit: "Pulse Courier",
  cindrake: "Solar Forger",
  tidefin: "Riptide Ranger",
  auralynx: "Prism Sentinel",
  lumoth: "Lumen Warden",
  mystowl: "Night Cartographer",
  terradon: "Bulwark Grove",
  duskveil: "Echo Beacon",
  coilemur: "Flux Runner",
  pyranda: "Cinder Medic",
  glacelle: "Frost Weaver",
  halcyra: "Gale Captain",
  sunbara: "Dawn Defender",
  astrabun: "Comet Strider",
  wombolder: "Quake Marshal",
  shadopus: "Deepwatch Oracle",
  pangrove: "Briar Bastion",
  mossloth: "Cloud Keeper",
} as const satisfies Record<CharacterId, string>;
export const VANGUARD_SKINS: ChampionSkin[] = (
  Object.keys(VANGUARD_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-nova-vanguard`,
  champion,
  name: VANGUARD_NAMES[champion],
  rarity: "legendary",
  collection: "nova-vanguard",
  description:
    "An original hero suit and gear, a signature effect, plus its own hero landing and victory",
}));

/** The second Legendary collection: a sky-pirate crew, one captain each. */
export const SKY_PIRATE_NAMES = {
  voltkit: "Storm Corsair",
  cindrake: "Cinder Buccaneer",
  tidefin: "Tide Admiral",
  auralynx: "Prism Navigator",
  lumoth: "Lantern Lookout",
  mystowl: "Chart Quartermaster",
  terradon: "Ironhull Captain",
  duskveil: "Ghost Ship Wisp",
  coilemur: "Rigging Runner",
  pyranda: "Spice Raider",
  glacelle: "Frost Privateer",
  halcyra: "Crow's Nest Ace",
  sunbara: "Sunset Skipper",
  astrabun: "Moonsail Bosun",
  wombolder: "Anchor Warden",
  shadopus: "Kraken Captain",
  pangrove: "Jungle Corsair",
  mossloth: "Hammock Pirate",
} as const satisfies Record<CharacterId, string>;
export const SKY_PIRATE_SKINS: ChampionSkin[] = (
  Object.keys(SKY_PIRATE_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-sky-pirates`,
  champion,
  name: SKY_PIRATE_NAMES[champion],
  rarity: "legendary",
  collection: "sky-pirates",
  description:
    "An airship crew outfit with a job of its own, a signature effect, an anchor-drop landing and a sky-ship victory",
}));

/**
 * Hồn Việt (Legendary): Vietnamese heritage, each champion a figure of its
 * own (Trung Thu lanterns, Thánh Gióng, quan họ, Kim Quy, hát bội...), with
 * embroidery, lanterns and lacquer that give off light, props of its story,
 * a drum landing, a water-puppet victory and a motif of its own.
 */
export const HON_VIET_NAMES = {
  voltkit: "Đèn Ông Sao",
  cindrake: "Thánh Gióng",
  tidefin: "Hoa Đăng",
  auralynx: "Võ Sư Vovinam",
  lumoth: "Đèn Lồng Hội An",
  mystowl: "Liền Chị Quan Họ",
  terradon: "Kim Quy",
  duskveil: "Đèn Kéo Quân",
  coilemur: "Nghệ Nhân Đàn Bầu",
  pyranda: "Hạt Dẻ Phố Cổ",
  glacelle: "Sương Sa Pa",
  halcyra: "Chim Lạc Đông Sơn",
  sunbara: "Xuân Hoa Mai",
  astrabun: "Thỏ Ngọc Cung Trăng",
  wombolder: "Mùa Lúa Chín",
  shadopus: "Tướng Hát Bội",
  pangrove: "Đầm Sen Đồng Tháp",
  mossloth: "Ông Đồ",
} as const satisfies Record<CharacterId, string>;
export const HON_VIET_SKINS: ChampionSkin[] = (
  Object.keys(HON_VIET_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-hon-viet`,
  champion,
  name: HON_VIET_NAMES[champion],
  rarity: "legendary",
  collection: "hon-viet",
  description:
    "A beloved figure of Vietnamese heritage in full costume with props from its story, glowing embroidery, a drum landing and a water-puppet victory",
}));

/**
 * Hero Squad (Epic): one squad, and a hero of its own for every champion: the
 * suit and the gear for its power, with one small light on it. Every name and
 * mark is original.
 */
export const HERO_SQUAD_NAMES = {
  voltkit: "Volt Streak",
  cindrake: "Blaze Breaker",
  tidefin: "Tide Guardian",
  auralynx: "Prism Fist",
  lumoth: "Lumina",
  mystowl: "Third Eye",
  terradon: "Iron Bulwark",
  duskveil: "Duskwatch",
  coilemur: "Magnetail",
  pyranda: "Chestnut Comet",
  glacelle: "Frost Sentinel",
  halcyra: "Skysight",
  sunbara: "Solar Flare",
  astrabun: "Moon Blink",
  wombolder: "Bulldozer",
  shadopus: "Inkshade",
  pangrove: "Leaf Ranger",
  mossloth: "Chrono Keeper",
} as const satisfies Record<CharacterId, string>;
export const HERO_SQUAD_SKINS: ChampionSkin[] = (
  Object.keys(HERO_SQUAD_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-hero-squad`,
  champion,
  name: HERO_SQUAD_NAMES[champion],
  rarity: "epic",
  collection: "hero-squad",
  description:
    "An original hero suit with the gear for its own power, one small light shining on it, and a star trail",
}));

/**
 * Neon Campus (Epic): one school, and a club of its own for every champion
 * (gaming, chemistry, swimming, the student council, photography...), its
 * kit carrying something that lights up.
 */
export const NEON_CAMPUS_NAMES = {
  voltkit: "Game Club Ace",
  cindrake: "Lab Prodigy",
  tidefin: "Swim Team Star",
  auralynx: "Council President",
  lumoth: "Photo Club Snap",
  mystowl: "Library Prefect",
  terradon: "Team Captain",
  duskveil: "Drama Club Lead",
  coilemur: "Robotics Whiz",
  pyranda: "Bake Club Chef",
  glacelle: "Choir Soloist",
  halcyra: "Archery Ace",
  sunbara: "Art Club Painter",
  astrabun: "Stargazer",
  wombolder: "Garden Club Keeper",
  shadopus: "Mystery Club Sleuth",
  pangrove: "Band Drummer",
  mossloth: "Nap Club Captain",
} as const satisfies Record<CharacterId, string>;
export const NEON_CAMPUS_SKINS: ChampionSkin[] = (
  Object.keys(NEON_CAMPUS_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-neon-campus`,
  champion,
  name: NEON_CAMPUS_NAMES[champion],
  rarity: "epic",
  collection: "neon-campus",
  description: "Its own school club and kit, with something that lights up",
}));

/**
 * Stars & Stripes (Legendary): American popular culture, a figure of its own
 * for every champion (a space ranger, Lady Liberty, a sheriff, a hot-rod
 * racer, a stage magician...), with a Walk-of-Fame landing, a fireworks
 * victory and a motif of its own.
 */
export const STARS_STRIPES_NAMES = {
  voltkit: "Space Ranger",
  cindrake: "Hot-Rod Racer",
  tidefin: "Malibu Surfer",
  auralynx: "Jazz Cat",
  lumoth: "Neon Diner",
  mystowl: "Lady Liberty",
  terradon: "Sheriff",
  duskveil: "Film Noir",
  coilemur: "Rodeo Rider",
  pyranda: "Ace Pitcher",
  glacelle: "Aurora Alaska",
  halcyra: "Barnstormer",
  sunbara: "Fourth of July",
  astrabun: "Stage Magician",
  wombolder: "Linebacker",
  shadopus: "Times Square DJ",
  pangrove: "Park Ranger",
  mossloth: "Woodstock Folk",
} as const satisfies Record<CharacterId, string>;
export const STARS_STRIPES_SKINS: ChampionSkin[] = (
  Object.keys(STARS_STRIPES_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-stars-stripes`,
  champion,
  name: STARS_STRIPES_NAMES[champion],
  rarity: "legendary",
  collection: "stars-stripes",
  description:
    "An iconic American figure in full costume with glowing pieces, a Walk-of-Fame landing and a star-fireworks victory",
}));

/**
 * Starlight Idol (Epic): one show, a stage act for every champion (a rock
 * frontman, a disco dancer, a crystal soprano, a street beatmaker...), in
 * an outfit of its own with one small light on it. Every name and act is
 * original.
 */
export const STARLIGHT_IDOL_NAMES = {
  voltkit: "Thunder Riff",
  cindrake: "Pyro Headliner",
  tidefin: "Pearl Popstar",
  auralynx: "Prism Soloist",
  lumoth: "Disco Flutter",
  mystowl: "Midnight Enchantress",
  terradon: "Street Beat",
  duskveil: "Phantom Crooner",
  coilemur: "Synth Looper",
  pyranda: "Chestnut MC",
  glacelle: "Crystal Soprano",
  halcyra: "Plume Showstar",
  sunbara: "Sunflower Sweetheart",
  astrabun: "Mochi Starlet",
  wombolder: "Bedrock Drummer",
  shadopus: "Neon Octave",
  pangrove: "Island Serenader",
  mossloth: "Lo-fi Lullaby",
} as const satisfies Record<CharacterId, string>;
export const STARLIGHT_IDOL_SKINS: ChampionSkin[] = (
  Object.keys(STARLIGHT_IDOL_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-starlight-idol`,
  champion,
  name: STARLIGHT_IDOL_NAMES[champion],
  rarity: "epic",
  collection: "starlight-idol",
  description:
    "Its own stage act and the outfit to match, one small light shining on it, and a star trail",
}));

/**
 * Birthstone (Common): a gemstone for every champion, a new palette in the
 * gem's colours. The cheapest collection: a first purchase for any champion.
 */
export const BIRTHSTONE_NAMES = {
  voltkit: "Amethyst",
  cindrake: "Sapphire",
  tidefin: "Citrine",
  auralynx: "Emerald",
  lumoth: "Ruby",
  mystowl: "Topaz",
  terradon: "Turquoise",
  duskveil: "Garnet",
  coilemur: "Peridot",
  pyranda: "Aquamarine",
  glacelle: "Opal",
  halcyra: "Tourmaline",
  sunbara: "Lapis",
  astrabun: "Moonstone",
  wombolder: "Malachite",
  shadopus: "Onyx",
  pangrove: "Tanzanite",
  mossloth: "Carnelian",
} as const satisfies Record<CharacterId, string>;
export const BIRTHSTONE_SKINS: ChampionSkin[] = (
  Object.keys(BIRTHSTONE_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-birthstone`,
  champion,
  name: BIRTHSTONE_NAMES[champion],
  rarity: "common",
  collection: "birthstone",
  description: `The colors of ${/^[AEIOU]/.test(BIRTHSTONE_NAMES[champion]) ? "an" : "a"} ${BIRTHSTONE_NAMES[champion].toLowerCase()}`,
}));

/**
 * Rainy Day (Rare): a raincoat for every champion and its own way of keeping
 * dry (a sou'wester, a frog hood, an umbrella, a lily pad, a toadstool...).
 */
export const RAINY_DAY_NAMES = {
  voltkit: "Puddle Jumper",
  cindrake: "Dry Ember",
  tidefin: "Rain Dancer",
  auralynx: "Drizzle Duelist",
  lumoth: "Dewdrop",
  mystowl: "Storm Watcher",
  terradon: "Lily Pad",
  duskveil: "Gray Skies",
  coilemur: "Puddle Skipper",
  pyranda: "Rubber Ducky",
  glacelle: "Mizzle",
  halcyra: "Squall Rider",
  sunbara: "Froggy Day",
  astrabun: "Cloud Hopper",
  wombolder: "Mudlark",
  shadopus: "Brolly Top",
  pangrove: "Toadstool Shelter",
  mossloth: "Dozy Drizzle",
} as const satisfies Record<CharacterId, string>;
export const RAINY_DAY_SKINS: ChampionSkin[] = (
  Object.keys(RAINY_DAY_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-rainy-day`,
  champion,
  name: RAINY_DAY_NAMES[champion],
  rarity: "rare",
  collection: "rainy-day",
  description:
    "A raincoat and its own trick for staying dry; dashing leaves a trail of raindrops",
}));

/**
 * Grand Prix (Epic): one race day, a part of its own in it for every champion,
 * with one softly glowing detail on each outfit.
 */
export const GRAND_PRIX_NAMES = {
  voltkit: "Lightning Lap",
  cindrake: "Turbo Blaze",
  tidefin: "Slipstream",
  auralynx: "Pole Position",
  lumoth: "Night Rally",
  mystowl: "Rally Navigator",
  terradon: "Off-Road Tank",
  duskveil: "Ghost Lap",
  coilemur: "Drift Spark",
  pyranda: "Pit Crew Chief",
  glacelle: "Ice Track",
  halcyra: "Air Race Ace",
  sunbara: "Sunrise Rally",
  astrabun: "Kart Star",
  wombolder: "Monster Wheel",
  shadopus: "Pit Wall Strategist",
  pangrove: "Jungle Rally",
  mossloth: "Slow Lane",
} as const satisfies Record<CharacterId, string>;
export const GRAND_PRIX_SKINS: ChampionSkin[] = (
  Object.keys(GRAND_PRIX_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-grand-prix`,
  champion,
  name: GRAND_PRIX_NAMES[champion],
  rarity: "epic",
  collection: "grand-prix",
  description:
    "Its own race-day outfit, one softly glowing detail and a trail of tire smoke",
}));

/**
 * Sun Dynasty (Legendary): a desert kingdom in gold and lapis, a figure of
 * its court for every champion (the Sun Sovereign, a falcon herald, a royal
 * astronomer, an obelisk builder, a moon vizier...), with a sun-mosaic
 * landing, a palace-sun victory and a motif of its own.
 */
export const SUN_DYNASTY_NAMES = {
  voltkit: "Storm Charioteer",
  cindrake: "Phoenix Prince",
  tidefin: "River Pilot",
  auralynx: "Temple Cat",
  lumoth: "Lamp Keeper",
  mystowl: "Royal Astronomer",
  terradon: "Obelisk Builder",
  duskveil: "Moon Vizier",
  coilemur: "Dune Caravaneer",
  pyranda: "Spice Healer",
  glacelle: "Mirage Dancer",
  halcyra: "Falcon Herald",
  sunbara: "Sun Sovereign",
  astrabun: "Lotus Sceptre",
  wombolder: "Sphinx Guardian",
  shadopus: "Royal Scribe",
  pangrove: "Oasis Keeper",
  mossloth: "Shade Bearer",
} as const satisfies Record<CharacterId, string>;
export const SUN_DYNASTY_SKINS: ChampionSkin[] = (
  Object.keys(SUN_DYNASTY_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-sun-dynasty`,
  champion,
  name: SUN_DYNASTY_NAMES[champion],
  rarity: "legendary",
  collection: "sun-dynasty",
  description:
    "A figure of the desert court in gold and lapis with glowing pieces, a sun-mosaic landing and a palace-sun victory",
}));

/**
 * Wa no Kokoro (Legendary): Japanese heritage, the set for Japanese
 * players, each champion a figure of its own (a koinobori carp streamer, a
 * maneki-neko, a taiko drummer, a moon-viewing rabbit, a daruma, a tea
 * master...), with paper lanterns, embroidery and lacquer that give off
 * light, props of its story, a landing in a ring of paper lanterns and a
 * hanabi (fireworks) victory. Names in romaji, so Poster's own faces draw
 * them in every language.
 */
export const WA_NO_KOKORO_NAMES = {
  voltkit: "Raiju",
  cindrake: "Wadaiko",
  tidefin: "Koinobori",
  auralynx: "Maneki Neko",
  lumoth: "Hotaru",
  mystowl: "Tanabata",
  terradon: "Yoroi Musha",
  duskveil: "Chochin Obake",
  coilemur: "Karakuri",
  pyranda: "Taiyaki",
  glacelle: "Yukihime",
  halcyra: "Kyudoka",
  sunbara: "Yuzu Onsen",
  astrabun: "Tsukimi Usagi",
  wombolder: "Daruma",
  shadopus: "Shinobi",
  pangrove: "Hanami",
  mossloth: "Matcha Sensei",
} as const satisfies Record<CharacterId, string>;
export const WA_NO_KOKORO_SKINS: ChampionSkin[] = (
  Object.keys(WA_NO_KOKORO_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-wa-no-kokoro`,
  champion,
  name: WA_NO_KOKORO_NAMES[champion],
  rarity: "legendary",
  collection: "wa-no-kokoro",
  description:
    "A beloved figure of Japanese heritage in full costume with props from its story, glowing lanterns and embroidery, a lantern-ring landing and a hanabi victory",
}));

/**
 * Arirang (Legendary): Korean heritage, the set for Korean players, named
 * for the folk song every Korean knows. Each champion is a figure of its
 * own (a Jeju haenyeo diver, a farmers' band sangmo dancer, a Joseon
 * scholar, a dokkaebi, a kimjang day, a fan dancer...), in hanbok with a
 * glowing norigae or lantern, props of its story, a landing on a bojagi
 * patchwork and a victory of knotted silk cords. Names in Revised
 * Romanization, so Poster's own faces draw them in every language.
 */
export const ARIRANG_NAMES = {
  voltkit: "Sangmo",
  cindrake: "Hwarang",
  tidefin: "Haenyeo",
  auralynx: "Taekwondo",
  lumoth: "Cheongsa Chorong",
  mystowl: "Seonbi",
  terradon: "Dol Hareubang",
  duskveil: "Dokkaebi",
  coilemur: "Talchum",
  pyranda: "Gunbam",
  glacelle: "Seollal",
  halcyra: "Pansori",
  sunbara: "Kimjang",
  astrabun: "Buchaechum",
  wombolder: "Ssireum",
  shadopus: "Amhaengeosa",
  pangrove: "Hanok",
  mossloth: "Onggi",
} as const satisfies Record<CharacterId, string>;
export const ARIRANG_SKINS: ChampionSkin[] = (
  Object.keys(ARIRANG_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-arirang`,
  champion,
  name: ARIRANG_NAMES[champion],
  rarity: "legendary",
  collection: "arirang",
  description:
    "A beloved figure of Korean heritage in hanbok with props from its story, a glowing norigae or lantern, a bojagi landing and a silk-knot victory",
}));

/**
 * Hua Yun (Legendary): Chinese heritage, the set for Chinese players, "the
 * charm of Chinese culture". Each champion is a figure of its own (a
 * dragon dancer, a lion dancer, a shadow puppeteer, a Lantern Festival
 * riddle lantern, a tanghulu seller, a bonsai master...), with a glowing
 * Chinese knot or lantern, props of its story, a paper-cut landing and a
 * silk-dragon victory. Names in pinyin without tone marks, so Poster's
 * own faces draw them in every language.
 */
export const HUA_YUN_NAMES = {
  voltkit: "Bianpao",
  cindrake: "Wu Long",
  tidefin: "Longzhou",
  auralynx: "Taiji",
  lumoth: "Yuanxiao",
  mystowl: "Jingju",
  terradon: "Bingmayong",
  duskveil: "Piying",
  coilemur: "Xingshi",
  pyranda: "Tanghulu",
  glacelle: "Bingdeng",
  halcyra: "Fengzheng",
  sunbara: "Hongbao",
  astrabun: "Tuer Ye",
  wombolder: "Cuju",
  shadopus: "Xiake",
  pangrove: "Caicha",
  mossloth: "Penjing",
} as const satisfies Record<CharacterId, string>;
export const HUA_YUN_SKINS: ChampionSkin[] = (
  Object.keys(HUA_YUN_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-hua-yun`,
  champion,
  name: HUA_YUN_NAMES[champion],
  rarity: "legendary",
  collection: "hua-yun",
  description:
    "A beloved figure of Chinese heritage in full costume with props from its story, a glowing Chinese knot or lantern, a paper-cut landing and a silk-dragon victory",
}));

/**
 * Alma Mexicana (Legendary): Mexican heritage, the set for Spanish (the
 * Spanish most of the game's US players speak; the owner kept Mexico, 4
 * Dec). Each champion is a figure of its own (a Xochimilco axolotl, a
 * mariachi, a monarch butterfly, a luchador, an alebrije, a paletero...),
 * with embroidery, papel picado and marigolds that glow, props of its
 * story, a marigold landing and a papel-picado victory. Names in Spanish,
 * whose accents Poster's own faces carry.
 */
export const ALMA_MEXICANA_NAMES = {
  voltkit: "Cohetero",
  cindrake: "Alebrije",
  tidefin: "Xochimilco",
  auralynx: "Mariachi",
  lumoth: "Monarca",
  mystowl: "Lotería",
  terradon: "Talavera",
  duskveil: "Catrina",
  coilemur: "Luchador",
  pyranda: "Elotero",
  glacelle: "Paletero",
  halcyra: "Folklórico",
  sunbara: "Panadero",
  astrabun: "Piñata",
  wombolder: "Olmeca",
  shadopus: "Marimba",
  pangrove: "Nopal",
  mossloth: "Chinampa",
} as const satisfies Record<CharacterId, string>;
export const ALMA_MEXICANA_SKINS: ChampionSkin[] = (
  Object.keys(ALMA_MEXICANA_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-alma-mexicana`,
  champion,
  name: ALMA_MEXICANA_NAMES[champion],
  rarity: "legendary",
  collection: "alma-mexicana",
  description:
    "A beloved figure of Mexican heritage in full costume with props from its story, glowing embroidery and papel picado, a marigold landing and a papel-picado victory",
}));

/** The title for owning both Mythicals of one champion (migration 20261214120000). */
export const TWICE_MYTHIC_TITLE = "Twice Mythic";

export type Collection =
  | FashionCollection
  | "nova-vanguard"
  | "sky-pirates"
  | "hon-viet"
  | "hero-squad"
  | "neon-campus"
  | "stars-stripes"
  | "starlight-idol"
  | "birthstone"
  | "rainy-day"
  | "grand-prix"
  | "sun-dynasty"
  | "wa-no-kokoro"
  | "arirang"
  | "hua-yun"
  | "alma-mexicana"
  | "winter"
  | "festival"
  | "garden"
  | "arcade"
  | "void"
  | "goldmend"
  | "cyber"
  | "candy"
  | "galaxy"
  | "retro"
  | "seaside"
  | "steamworks"
  | "borealis"
  | "singles";
export const COLLECTION_NAMES: Record<Collection, string> = {
  ...(Object.fromEntries(
    Object.entries(FASHION_COLLECTIONS).map(([id, c]) => [id, c.name]),
  ) as Record<FashionCollection, string>),
  "nova-vanguard": "Nova Vanguard",
  "sky-pirates": "Sky Pirates",
  "hon-viet": "Hồn Việt",
  "hero-squad": "Hero Squad",
  "neon-campus": "Neon Campus",
  "stars-stripes": "Stars & Stripes",
  "starlight-idol": "Starlight Idol",
  birthstone: "Birthstone",
  "rainy-day": "Rainy Day",
  "grand-prix": "Grand Prix",
  "sun-dynasty": "Sun Dynasty",
  "wa-no-kokoro": "Wa no Kokoro",
  arirang: "Arirang",
  "hua-yun": "Hua Yun",
  "alma-mexicana": "Alma Mexicana",
  winter: "Winter",
  festival: "Festival",
  garden: "Garden",
  arcade: "Arcade",
  void: "Void Knight",
  goldmend: "Goldmend",
  cyber: "Cyber Mecha",
  candy: "Candy",
  galaxy: "Galaxy",
  retro: "Retro Pixel",
  seaside: "Seaside",
  steamworks: "Steamworks",
  borealis: "Borealis",
  singles: "Singles",
};

export interface ChampionSkin {
  id: string;
  champion: CharacterId;
  name: string;
  rarity: Rarity;
  collection?: Collection;
  description: string;
}
const skin = (
  champion: CharacterId,
  slug: string,
  name: string,
  rarity: Rarity,
  description: string,
  collection?: Collection,
): ChampionSkin => ({
  id: `${champion}-${slug}`,
  champion,
  name,
  rarity,
  description,
  ...(collection ? { collection } : {}),
});

/** 3 Common, 5 Rare, 5 Epic and 2 Mythical per champion, besides the collections. */
/**
 * Goldmend, every champion's second Mythical (owner, 12 Dec 2026; the art
 * redesigned 14 Dec, docs/goldmend.md; no cracks since 15 Dec): an angel in
 * glazed porcelain trimmed in gold, the champion's own colours under a pastel glaze; its own
 * pieces re-made in porcelain and gold, its own parts turned angelic at
 * Awakening II, the gold aglow at III. Unlocked with the champion's Void
 * Shards, like its Void Knight.
 */
export const GOLDMEND_NAMES = {
  voltkit: "Thunderglaze",
  cindrake: "Kilnheart",
  tidefin: "Celadon Tide",
  auralynx: "Prism Reliquary",
  lumoth: "Lumen Relic",
  mystowl: "Oracle Porcelain",
  terradon: "Mended Mountain",
  duskveil: "Crescent Vessel",
  coilemur: "Arcglaze",
  pyranda: "Emberkiln",
  glacelle: "Frostglaze",
  halcyra: "Halo Herald",
  sunbara: "Dawnglaze",
  astrabun: "Starlit Relic",
  wombolder: "Bedrock Relic",
  shadopus: "Inkglaze",
  pangrove: "Bloomglaze",
  mossloth: "Lotus Relic",
} as const satisfies Record<CharacterId, string>;
export const GOLDMEND_SKINS: ChampionSkin[] = (
  Object.keys(GOLDMEND_NAMES) as CharacterId[]
).map((champion) => ({
  id: `${champion}-goldmend`,
  champion,
  name: GOLDMEND_NAMES[champion],
  rarity: "mythical",
  collection: "goldmend",
  description:
    "Glazed porcelain trimmed in gold, somehow even prettier: its own pieces re-made, its own parts turned angelic at Awakening II and the gold aglow at III",
}));

export const CHAMPION_SKINS: ChampionSkin[] = [
  ...FASHION_SKINS,
  ...VANGUARD_SKINS,
  ...SKY_PIRATE_SKINS,
  ...HON_VIET_SKINS,
  ...HERO_SQUAD_SKINS,
  ...NEON_CAMPUS_SKINS,
  ...STARS_STRIPES_SKINS,
  ...STARLIGHT_IDOL_SKINS,
  ...BIRTHSTONE_SKINS,
  ...RAINY_DAY_SKINS,
  ...GRAND_PRIX_SKINS,
  ...SUN_DYNASTY_SKINS,
  ...WA_NO_KOKORO_SKINS,
  ...ARIRANG_SKINS,
  ...HUA_YUN_SKINS,
  ...ALMA_MEXICANA_SKINS,
  skin("voltkit", "midnight", "Midnight", "common", "Navy fur, cyan goggles"),
  skin("voltkit", "peach-fizz", "Peach Fizz", "common", "Peach and pink"),
  skin("voltkit", "mint-static", "Mint Static", "common", "Mint and white"),
  skin(
    "voltkit",
    "snowcap",
    "Snowcap",
    "rare",
    "A puffy ice-blue vest and fleecy earmuffs; dashing leaves snowflakes",
    "winter",
  ),
  skin(
    "voltkit",
    "kite-runner",
    "Kite Runner",
    "rare",
    "Paper-kite stripes and a trailing ribbon; dashing leaves confetti",
    "festival",
  ),
  skin(
    "voltkit",
    "neon-arcade",
    "Neon Arcade",
    "epic",
    "Neon-hemmed bomber, pink shades and a glowing joystick; pixel hit sparks",
    "arcade",
  ),
  skin(
    "voltkit",
    "arc-unit",
    "Arc Unit",
    "epic",
    "A courier robot: cream helmet with a bolt on top, a letterbox chest and a fresh battery on its paw",
    "cyber",
  ),
  skin(
    "voltkit",
    "stormcrown",
    "Storm Revenant",
    "mythical",
    "Black steel crackling with violet lightning: a crown of bolts and a gorget for its goggles and kerchief",
    "void",
  ),

  skin("cindrake", "ashen", "Ashen", "common", "Charcoal body, ember crest"),
  skin("cindrake", "coral", "Coral", "common", "Coral pink and cream"),
  skin("cindrake", "lime-flame", "Lime Flame", "common", "A green flame crest"),
  skin(
    "cindrake",
    "chili-pepper",
    "Chili Pepper",
    "rare",
    "Glossy red with a green stem cap; dashing puffs spice",
    "garden",
  ),
  skin(
    "cindrake",
    "blue-flame",
    "Blue Flame",
    "rare",
    "A cool blue crest, a fleecy jacket and white-hot skills",
    "winter",
  ),
  skin(
    "cindrake",
    "volcano-forge",
    "Volcano Forge",
    "epic",
    "A glassblower's long coat and a blowpipe of glowing molten glass; spark hits",
    "festival",
  ),
  skin(
    "cindrake",
    "reactor",
    "Reactor",
    "epic",
    "A boiler robot: brass helmet with its own flue, fire behind the bars and a gauge to keep it chill",
    "cyber",
  ),
  skin(
    "cindrake",
    "sunforged",
    "Hellforge",
    "mythical",
    "Black-iron horns and a crest of black hellfire",
    "void",
  ),

  skin(
    "tidefin",
    "bubblegum",
    "Bubblegum",
    "common",
    "Classic pink with magenta gills",
  ),
  skin("tidefin", "abyss", "Abyss", "common", "Deep navy with teal gills"),
  skin("tidefin", "sandbar", "Sandbar", "common", "Sand and sea-green"),
  skin(
    "tidefin",
    "koi-pond",
    "Koi Pond",
    "rare",
    "Koi spots; dashing leaves lily pads",
    "garden",
  ),
  skin(
    "tidefin",
    "corsair",
    "Corsair",
    "rare",
    "A tricorn hat; splashes of gold coins",
    "festival",
  ),
  skin(
    "tidefin",
    "glacier",
    "Glacier",
    "epic",
    "A fur-trimmed parka, a crown of ice and a glowing ice toggle; ice and snow skills",
    "winter",
  ),
  skin(
    "tidefin",
    "hydro-frame",
    "Hydro Frame",
    "epic",
    "A tiny submarine with legs: navy cap and headlamp, a porthole chest and a pink paddle on its back",
    "cyber",
  ),
  skin(
    "tidefin",
    "moontide",
    "Abyssal Reaver",
    "mythical",
    "Deep-sea armor with a steel dorsal fin and tide-green runes",
    "void",
  ),

  skin(
    "auralynx",
    "snowshoe",
    "Snowshoe",
    "common",
    "White fur, ice-blue crystals",
  ),
  skin("auralynx", "desert", "Desert", "common", "Tan fur, amber crystals"),
  skin(
    "auralynx",
    "twilight",
    "Twilight",
    "common",
    "Purple fur, rose crystals",
  ),
  skin(
    "auralynx",
    "cherry-blossom",
    "Cherry Blossom",
    "rare",
    "A blossom-pink robe; petals drift as it dashes",
    "garden",
  ),
  skin(
    "auralynx",
    "jade-temple",
    "Jade Temple",
    "rare",
    "Jade fists and red tassels",
    "festival",
  ),
  skin(
    "auralynx",
    "stained-glass",
    "Stained Glass",
    "epic",
    "A glazier's robe edged in leaded panes, a little lit window; glass-shard hits",
    "arcade",
  ),
  skin(
    "auralynx",
    "prism-mech",
    "Prism Mech",
    "epic",
    "A surveyor robot: silver helmet, visor up, a level on its chest and a rainbow prism on its paw",
    "cyber",
  ),
  skin(
    "auralynx",
    "celestial-sage",
    "Spectral Warden",
    "mythical",
    "Night-blue plate and a crown of spectral blades over its gem",
    "void",
  ),

  skin("lumoth", "lunar", "Lunar", "common", "Silver-white fluff"),
  skin("lumoth", "peachy", "Peachy", "common", "Peach and cream"),
  skin("lumoth", "dusk", "Dusk", "common", "Lilac with pale fluff"),
  skin(
    "lumoth",
    "rosy-maple",
    "Rosy Maple",
    "rare",
    "Pink and buttery yellow; soft dust puffs",
    "garden",
  ),
  skin(
    "lumoth",
    "paper-lantern",
    "Paper Lantern",
    "rare",
    "A roomy lantern dress and wings like warm paper lanterns",
    "festival",
  ),
  skin(
    "lumoth",
    "aurora",
    "Aurora",
    "epic",
    "A night-sky shawl woven with northern lights, a glowing star and aurora wings",
    "winter",
  ),
  skin(
    "lumoth",
    "photon",
    "Photon",
    "epic",
    "A signal robot in a mint bell skirt, saying hi to ships with a shuttered lamp",
    "cyber",
  ),
  skin(
    "lumoth",
    "starweaver",
    "Fallen Lightbringer",
    "mythical",
    "Tarnished armor, a crown of blades between its antennae and a gold rune glow",
    "void",
  ),

  skin("mystowl", "snowy", "Snowy", "common", "White feathers, gold eyes"),
  skin("mystowl", "barn", "Barn", "common", "Tan with a heart-shaped face"),
  skin("mystowl", "midnight", "Midnight", "common", "Dark blue, silver eyes"),
  skin(
    "mystowl",
    "scholar",
    "Scholar",
    "rare",
    "A tiny graduation cap; pages flutter as it dashes",
    "festival",
  ),
  skin(
    "mystowl",
    "witchs-familiar",
    "Witch's Familiar",
    "rare",
    "A pointed hat and potion bubbles",
    "garden",
  ),
  skin(
    "mystowl",
    "clockwork",
    "Clockwork",
    "epic",
    "A clockmaker's top hat and glowing pocket watch; a clock-hand Third-Eye Ray",
    "arcade",
  ),
  skin(
    "mystowl",
    "psi-core",
    "Psi Core",
    "epic",
    "A thinking robot: gears turn under its glass dome, and a robot chick takes notes",
    "cyber",
  ),
  skin(
    "mystowl",
    "oracle",
    "Void Inquisitor",
    "mythical",
    "Dark plate, a crown of blades and a third eye that never closes",
    "void",
  ),

  skin("terradon", "mossy", "Mossy", "common", "Moss on the shell"),
  skin(
    "terradon",
    "sandstone",
    "Sandstone",
    "common",
    "Red-orange layered stone",
  ),
  skin("terradon", "granite", "Granite", "common", "Speckled gray"),
  skin(
    "terradon",
    "bonsai",
    "Bonsai",
    "rare",
    "A tiny bonsai tree on its head; leaves drop as it dashes",
    "garden",
  ),
  skin(
    "terradon",
    "snowball",
    "Snowball",
    "rare",
    "A fleece as round as a snowball and a thick knitted scarf",
    "winter",
  ),
  skin(
    "terradon",
    "geode",
    "Geode",
    "epic",
    "A cave explorer's jacket, a shell split open on glowing amethyst; crystal pillars",
    "arcade",
  ),
  skin(
    "terradon",
    "tank-mk2",
    "Tank Mk II",
    "epic",
    "A tank with zero cannons: a dish that only listens, tracks round its shell and one stubborn sprout",
    "cyber",
  ),
  skin(
    "terradon",
    "world-shell",
    "Obsidian Bulwark",
    "mythical",
    "Ram horns, obsidian crystals for a sprout and a spiked shell",
    "void",
  ),

  skin("duskveil", "ember", "Ember", "common", "Orange flame, charcoal hood"),
  skin(
    "duskveil",
    "ghost-white",
    "Ghost White",
    "common",
    "A pale hood and blue flame",
  ),
  skin(
    "duskveil",
    "teal-spirit",
    "Teal Spirit",
    "common",
    "Teal flame, deep teal hood",
  ),
  skin(
    "duskveil",
    "pumpkin-lantern",
    "Pumpkin Lantern",
    "rare",
    "A round pumpkin tunic and a leafy collar; autumn leaves on dash",
    "festival",
  ),
  skin(
    "duskveil",
    "paper-lantern",
    "Paper Lantern",
    "rare",
    "A red paper-lantern glow and tassels",
    "festival",
  ),
  skin(
    "duskveil",
    "candlelight",
    "Candlelight",
    "epic",
    "A robe of dripping wax in a brass dish, a flame on the hood; candle-flame Ghostfire",
    "garden",
  ),
  skin(
    "duskveil",
    "phantom-os",
    "Phantom OS",
    "epic",
    "The ghost in the machine: a screen for a face, a cape of old cables and a little screen pal",
    "cyber",
  ),
  skin(
    "duskveil",
    "eclipse",
    "Crimson Sovereign",
    "mythical",
    "A horned black hood, crimson eyes and a rune gorget",
    "void",
  ),

  // The eight newest champions.
  skin(
    "coilemur",
    "sifaka",
    "Sifaka",
    "common",
    "Snow-white fur, chocolate mask",
  ),
  skin(
    "coilemur",
    "copper-wire",
    "Copper Wire",
    "common",
    "Copper fur, teal sparks",
  ),
  skin(
    "coilemur",
    "blackout",
    "Blackout",
    "common",
    "Charcoal fur, lime sparks",
  ),
  skin(
    "coilemur",
    "firecracker",
    "Firecracker",
    "rare",
    "Lucky red with a gold-banded tail; dashing pops confetti",
    "festival",
  ),
  skin(
    "coilemur",
    "frost-fuse",
    "Frost Fuse",
    "rare",
    "A frosty wool sweater and a pom-pom hat; dashing leaves snowflakes",
    "winter",
  ),
  skin(
    "coilemur",
    "tesla-coil",
    "Tesla Coil",
    "epic",
    "An inventor's rubber apron, goggles and a glowing copper coil; a crackling pulse",
    "arcade",
  ),
  skin(
    "coilemur",
    "tesla-frame",
    "Tesla Frame",
    "epic",
    "An electrician robot: a coil on its hard cap, a socket in its chest and one very big plug",
    "cyber",
  ),
  skin(
    "coilemur",
    "cometcaller",
    "Volt Executioner",
    "mythical",
    "Gunmetal plate, cyan-striped limbs and a crown of bolts",
    "void",
  ),

  skin("pyranda", "snowy", "Snowy", "common", "White fur, smoky markings"),
  skin("pyranda", "cinnamon", "Cinnamon", "common", "Cinnamon brown and cream"),
  skin("pyranda", "plum", "Plum", "common", "Plum fur, peach face"),
  skin(
    "pyranda",
    "chestnut-grove",
    "Chestnut Grove",
    "rare",
    "Chestnut brown under a soft, spiky husk; dashing drops leaves",
    "garden",
  ),
  skin(
    "pyranda",
    "street-vendor",
    "Street Vendor",
    "rare",
    "A folded paper hat and a striped coat; dashing puffs spice",
    "festival",
  ),
  skin(
    "pyranda",
    "fireside-knit",
    "Fireside Knit",
    "epic",
    "A cable sweater, a bobble hat and a steaming cocoa; cocoa-gold skills",
    "winter",
  ),
  skin(
    "pyranda",
    "afterburner",
    "Afterburner",
    "epic",
    "A rocket mechanic under its own nose cone, warming its paws on a glowing engine bell",
    "cyber",
  ),
  skin(
    "pyranda",
    "harvest-moon",
    "Ashen Warlord",
    "mythical",
    "Ash-gray markings, ember runes and a crown of black flame",
    "void",
  ),

  skin("glacelle", "deep-sea", "Deep Sea", "common", "Navy body, cyan glow"),
  skin("glacelle", "lilac-tide", "Lilac Tide", "common", "Lilac and pink"),
  skin("glacelle", "seafoam", "Seafoam", "common", "Mint with apricot fins"),
  skin(
    "glacelle",
    "water-lily",
    "Water Lily",
    "rare",
    "Petal pink with a lotus bloom; dashing scatters petals",
    "garden",
  ),
  skin(
    "glacelle",
    "snow-globe",
    "Snow Globe",
    "rare",
    "A snow-hemmed cape on a glassy body; dashing leaves snowflakes",
    "winter",
  ),
  skin(
    "glacelle",
    "deep-glow",
    "Deep Glow",
    "epic",
    "A deep-sea dancer's gown, kelp-ribbon sleeves and a glowing pearl; magenta skills",
    "arcade",
  ),
  skin(
    "glacelle",
    "cryo-unit",
    "Cryo Unit",
    "epic",
    "A floating freezer: icicles on its helmet, a thermometer in its door and an ice pop for the road",
    "cyber",
  ),
  skin(
    "glacelle",
    "polaris",
    "Rimebane",
    "mythical",
    "A crown of black ice and frost-bright runes",
    "void",
  ),

  skin(
    "halcyra",
    "teal-wing",
    "Teal Wing",
    "common",
    "Teal feathers, buff chest",
  ),
  skin("halcyra", "pied", "Pied", "common", "Black and white feathers"),
  skin("halcyra", "sunset", "Sunset", "common", "Coral and gold"),
  skin(
    "halcyra",
    "fletcher",
    "Fletcher",
    "rare",
    "A feathered archer's cap and striped wings; dashing leaves gold dust",
    "festival",
  ),
  skin(
    "halcyra",
    "winter-plume",
    "Winter Plume",
    "rare",
    "A feather-quilted jacket and knitted earmuffs; dashing leaves snowflakes",
    "winter",
  ),
  skin(
    "halcyra",
    "paper-crane",
    "Paper Crane",
    "epic",
    "A coat of crisp folded paper, a little crane glowing on the brow; crimson skills",
    "festival",
  ),
  skin(
    "halcyra",
    "sniper-drone",
    "Sniper Drone",
    "epic",
    "A lookout drone that only shoots the view: an amber lens on its helmet and four rotors on its back",
    "cyber",
  ),
  skin(
    "halcyra",
    "starfletch",
    "Nightfeather",
    "mythical",
    "Midnight plumage, a crown of blades and a rune-lit monocle",
    "void",
  ),

  skin("sunbara", "cocoa", "Cocoa", "common", "Dark cocoa fur"),
  skin("sunbara", "milk-tea", "Milk Tea", "common", "Milky beige and caramel"),
  skin("sunbara", "rose-quartz", "Rose Quartz", "common", "Soft rose pink"),
  skin(
    "sunbara",
    "bathhouse",
    "Bathhouse",
    "rare",
    "A fluffy bathrobe and a folded towel; dashing blows bubbles",
    "festival",
  ),
  skin(
    "sunbara",
    "snow-day",
    "Snow Day",
    "rare",
    "A camel duffel coat and a wide red scarf; dashing leaves snowflakes",
    "winter",
  ),
  skin(
    "sunbara",
    "sunflower",
    "Sunflower",
    "epic",
    "A straw hat with one big glowing sunflower, a green apron and a sack of seeds",
    "garden",
  ),
  skin(
    "sunbara",
    "solar-mech",
    "Solar Mech",
    "epic",
    "A sunshine farmer: a wide solar-panel hat, a teal core and a watering can for the plants",
    "cyber",
  ),
  skin(
    "sunbara",
    "daybreak",
    "Eclipse Templar",
    "mythical",
    "A black sun with a blade corona where the yuzu sat",
    "void",
  ),

  skin(
    "astrabun",
    "nightfall",
    "Nightfall",
    "common",
    "Navy fur, gold moon and stars",
  ),
  skin(
    "astrabun",
    "sakura-mochi",
    "Sakura Mochi",
    "common",
    "Cherry pink and white",
  ),
  skin("astrabun", "matcha", "Matcha", "common", "Matcha green and cream"),
  skin(
    "astrabun",
    "mochi-maker",
    "Mochi Maker",
    "rare",
    "A twisted headband for pounding mochi; dashing throws confetti",
    "festival",
  ),
  skin(
    "astrabun",
    "clover",
    "Clover",
    "rare",
    "Clover-green spots and a flower crown; dashing drops leaves",
    "garden",
  ),
  skin(
    "astrabun",
    "space-cadet",
    "Space Cadet",
    "epic",
    "A puffy space suit, a moon patch and a glowing antenna; cyan skills",
    "arcade",
  ),
  skin(
    "astrabun",
    "warp-unit",
    "Warp Unit",
    "epic",
    "A space traveler: a suitcase on its back and a mallet with a pink warp ring in its face",
    "cyber",
  ),
  skin(
    "astrabun",
    "full-moon",
    "Rift Duelist",
    "mythical",
    "Violet runes, a rift gem and a crown of blades between its ears",
    "void",
  ),

  skin("wombolder", "sandy", "Sandy", "common", "Pale sand fur"),
  skin(
    "wombolder",
    "coal",
    "Coal",
    "common",
    "Coal-gray fur, bright green moss",
  ),
  skin("wombolder", "ochre", "Ochre", "common", "Ochre and rust"),
  skin(
    "wombolder",
    "mushroom-hollow",
    "Mushroom Hollow",
    "rare",
    "A spotted toadstool cap; dashing drops leaves",
    "garden",
  ),
  skin(
    "wombolder",
    "snowplough",
    "Snowplow",
    "rare",
    "A stout wool coat and a pom-pom hat; dashing kicks up snow",
    "winter",
  ),
  skin(
    "wombolder",
    "gold-rush",
    "Gold Rush",
    "epic",
    "A crumpled felt hat, braces and a river pan of glowing nuggets; gold skills",
    "arcade",
  ),
  skin(
    "wombolder",
    "bulldozer",
    "Bulldozer",
    "epic",
    "The whole bulldozer: a glass cab with a lime roof, a striped blade and treads for feet",
    "cyber",
  ),
  skin(
    "wombolder",
    "saturnine",
    "Iron Juggernaut",
    "mythical",
    "A riveted iron helm with horns and acid-green runes",
    "void",
  ),

  skin(
    "shadopus",
    "coral-reef",
    "Coral Reef",
    "common",
    "Coral orange and cream",
  ),
  skin("shadopus", "deep-blue", "Deep Blue", "common", "Deep blue and teal"),
  skin("shadopus", "mimic", "Mimic", "common", "Sand and brown"),
  skin(
    "shadopus",
    "masquerade",
    "Masquerade",
    "rare",
    "A jeweled masquerade mask; dashing throws confetti",
    "festival",
  ),
  skin(
    "shadopus",
    "tide-pool",
    "Tide Pool",
    "rare",
    "Rock-pool speckles and a starfish clip; dashing blows bubbles",
    "garden",
  ),
  skin(
    "shadopus",
    "anglerlight",
    "Anglerlight",
    "epic",
    "A night fisher's oilskins, a net on the hip and a glowing lure; abyss-teal skills",
    "garden",
  ),
  skin(
    "shadopus",
    "stealth-mk",
    "Stealth Mk",
    "epic",
    "A repair robot nobody hears coming: lilac cap, two feelers, a wrench and a screwdriver",
    "cyber",
  ),
  skin(
    "shadopus",
    "nebula",
    "Abyss Stalker",
    "mythical",
    "Black chitin, a crown of blades and magenta runes",
    "void",
  ),

  skin("pangrove", "autumn", "Autumn", "common", "Russet and gold leaf scales"),
  skin(
    "pangrove",
    "frostleaf",
    "Frostleaf",
    "common",
    "Frosted silver-blue leaves",
  ),
  skin("pangrove", "jade", "Jade", "common", "Deep jade with a touch of gold"),
  skin(
    "pangrove",
    "blossom",
    "Blossom",
    "rare",
    "Cherry-blossom scales and a flower crown; dashing scatters petals",
    "garden",
  ),
  skin(
    "pangrove",
    "lantern-night",
    "Lantern Night",
    "rare",
    "Festival-red scales and lantern tassels; dashing throws confetti",
    "festival",
  ),
  skin(
    "pangrove",
    "golden-sap",
    "Golden Sap",
    "epic",
    "A leaf cap, an amber scarf and a little pail of glowing sap; golden skills",
    "garden",
  ),
  skin(
    "pangrove",
    "scaleroller",
    "Scale Roller",
    "epic",
    "A little road roller in tin scales, waving everybody past with a paw-print paddle",
    "cyber",
  ),
  skin(
    "pangrove",
    "evergrove",
    "Thorn Warden",
    "mythical",
    "Black thorn-plate, a crown of blades and lime runes",
    "void",
  ),

  skin("mossloth", "cinnamon", "Cinnamon", "common", "Warm cinnamon fur"),
  skin("mossloth", "snowy", "Snowy", "common", "Snow-white fur, pale moss"),
  skin("mossloth", "dusk", "Dusk", "common", "Lilac-gray fur, violet moss"),
  skin(
    "mossloth",
    "acorn-nap",
    "Acorn Nap",
    "rare",
    "An acorn cap, perfect for naps; dashing drops leaves",
    "garden",
  ),
  skin(
    "mossloth",
    "cozy-knit",
    "Cozy Knit",
    "rare",
    "A big comfy cardigan and a long red scarf; dashing leaves snowflakes",
    "winter",
  ),
  skin(
    "mossloth",
    "bonsai-keeper",
    "Bonsai Keeper",
    "epic",
    "A gardener's apron and shears, a blooming bonsai on its head; blossom skills",
    "garden",
  ),
  skin(
    "mossloth",
    "treehugger",
    "Treehugger Mk",
    "epic",
    "A gardener robot: a sprout on its helmet, a trough of plants behind and a sapling under glass",
    "cyber",
  ),
  skin(
    "mossloth",
    "moonbloom",
    "Blight Sentinel",
    "mythical",
    "Rotwood armor, ram horns, crystal crest and mint runes",
    "void",
  ),
  // Each champion's second Mythical, after its Void Knight in the catalogue.
  ...GOLDMEND_SKINS,
];

/** All-fighter collection pieces for the five appearance slots. */
export interface LookItem {
  id: string;
  slot: LookSlot;
  name: string;
  rarity: Rarity;
  collection: Collection;
  description: string;
  /** Standard, premium or showcase: its price in its slot's row (lookPrice). */
  tier: 0 | 1 | 2;
}
/**
 * The slots a Look set fills, in its order. Colors (the "skin" slot) are no
 * longer sold (owner, 16 Dec 2026): a champion skin already changes the
 * colours. Migration 20261217120000 takes them off sale and out of the sets.
 */
const LOOK_SLOTS: [LookSlot, Rarity][] = [
  ["aura", "rare"],
  ["entrance", "rare"],
  ["frame", "rare"],
  ["victory", "epic"],
];
const LOOK_SETS: [Collection, [string, string][]][] = [
  [
    "candy",
    [
      ["Sprinkle aura", "A giant pink donut to stand in, sprinkles and all"],
      ["Gift-box entrance", "The box unwraps itself. The gift? You."],
      ["Cookie frame", "A frosted-cookie border"],
      ["Cake victory", "A confetti cake bursts behind you"],
    ],
  ],
  [
    "galaxy",
    [
      ["Nebula aura", "Your own spiral galaxy, planet and moon included"],
      ["Star-tunnel entrance", "Warp in through a tunnel of stars"],
      ["Planet-ring frame", "A border with a ringed planet"],
      ["Supernova victory", "A supernova blooms behind you"],
    ],
  ],
  [
    "retro",
    [
      ["Pixel-heart aura", "Chunky pixel hearts hop around you, one by one"],
      ["Player One entrance", "A blocky pixel spawn"],
      ["Cartridge frame", "A game-cartridge border"],
      ["Level Up victory", "LEVEL UP! in big pixels"],
    ],
  ],
  [
    "festival",
    [
      ["Lantern aura", "Four silk lanterns float around you, glowing warm"],
      ["Firecracker entrance", "Arrive with a firecracker pop"],
      ["Tassel frame", "A knot-and-tassel border"],
      ["Fireworks victory", "A fireworks finale"],
    ],
  ],
  [
    "garden",
    [
      ["Petal aura", "Two blossoming branches curl around your feet"],
      ["Bloom entrance", "Bloom out of a flower"],
      ["Vine frame", "A leafy vine border"],
      ["Flower-shower victory", "Flowers rain down around you"],
    ],
  ],
  [
    "winter",
    [
      [
        "Snowflake aura",
        "One giant ice crystal, little snowflakes circling above",
      ],
      ["Flurry entrance", "Arrive in a snow flurry"],
      ["Icicle frame", "An icicle border"],
      ["Snow-globe victory", "A snow globe shakes around you"],
    ],
  ],
  [
    "seaside",
    [
      [
        "Seashell aura",
        "A little wave at your feet, shells and starfish aboard",
      ],
      ["Sandcastle entrance", "Burst out of a sandcastle"],
      ["Shell frame", "A rope border of shells and a starfish"],
      ["Sunset victory", "The sun sets over the waves behind you"],
    ],
  ],
  [
    "steamworks",
    [
      ["Gear aura", "A brass clock on the floor, cogs rolling around its rim"],
      ["Wind-up entrance", "Arrive in a puff of steam and cogs"],
      ["Cog frame", "A toothed brass border with a wind-up key"],
      ["Clock-tower victory", "A great clock strikes twelve beside you"],
    ],
  ],
  [
    "borealis",
    [
      [
        "Northern-lights aura",
        "An ice floe wrapped in a curtain of northern lights",
      ],
      ["Skyfall entrance", "Ribbons of light fall from the sky"],
      ["Polar-star frame", "A night-sky border under a ribbon of light"],
      ["Sky-curtain victory", "The whole sky ripples with light behind you"],
    ],
  ],
];
/**
 * Collection tiers (migration 031): Candy, Garden, Retro and Seaside are the
 * standard sets; Winter, Festival and Steamworks are premium (Epic pieces);
 * Galaxy and Borealis are the showcase sets (Mythical pieces). A piece's
 * price is its slot's and tier's in shop-prices.ts. Pricier, rarer pieces
 * get grander effects.
 */
export const COLLECTION_TIER: Record<Collection, 0 | 1 | 2> = {
  "nova-vanguard": 1,
  "sky-pirates": 1,
  "hon-viet": 1,
  "hero-squad": 1,
  "neon-campus": 1,
  "stars-stripes": 1,
  "starlight-idol": 1,
  birthstone: 0,
  "rainy-day": 0,
  "grand-prix": 1,
  "sun-dynasty": 1,
  "wa-no-kokoro": 1,
  arirang: 1,
  "hua-yun": 1,
  "alma-mexicana": 1,
  wayfarer: 0,
  "moonlit-tea": 0,
  "astral-court": 0,
  "abyssal-expedition": 1,
  candy: 0,
  garden: 0,
  retro: 0,
  arcade: 0,
  void: 0,
  goldmend: 0,
  cyber: 0,
  winter: 1,
  festival: 1,
  galaxy: 2,
  seaside: 0,
  steamworks: 1,
  borealis: 2,
  // Each single has its own tier (LOOK_SINGLES); this one is never read.
  singles: 0,
};
const lookRarity = (base: Rarity, tier: 0 | 1 | 2): Rarity =>
  tier === 0 ? base : tier === 1 ? "epic" : "mythical";
/**
 * Look pieces sold on their own, outside any set (docs/shop-new-items.md,
 * item 9): each has a theme, a slot and a tier of its own, and is priced
 * like a set's piece of that slot and tier. No set means no 20% bundle.
 * Their collection, "singles", has no champion skins, so
 * arena_collection_bonus never gives its frames away.
 */
const LOOK_SINGLES: [
  id: string,
  slot: LookSlot,
  tier: 0 | 1 | 2,
  name: string,
  description: string,
][] = [
  [
    "firefly-aura",
    "aura",
    0,
    "Firefly aura",
    "A ring of meadow grass, mushrooms and fireflies",
  ],
  [
    "crystal-aura",
    "aura",
    1,
    "Crystal aura",
    "A crown of violet and ice-blue crystals at your feet",
  ],
  [
    "bubble-entrance",
    "entrance",
    0,
    "Bubble entrance",
    "Float in inside a bubble, then pop out",
  ],
  [
    "portal-entrance",
    "entrance",
    1,
    "Portal entrance",
    "Step out of a swirling portal",
  ],
  [
    "laurel-frame",
    "frame",
    0,
    "Laurel frame",
    "A wreath of gold laurel leaves",
  ],
  [
    "crown-frame",
    "frame",
    1,
    "Crown frame",
    "A jeweled ring under a gold crown",
  ],
  [
    "trophy-victory",
    "victory",
    0,
    "Trophy victory",
    "A gold trophy rises in a shower of sparkles",
  ],
  [
    "meteor-victory",
    "victory",
    2,
    "Meteor victory",
    "Meteors streak across the sky behind you",
  ], // 26 Nov: six more, each a theme of its own.
  [
    "music-aura",
    "aura",
    0,
    "Music aura",
    "A record spins under you, notes hopping to the beat",
  ],
  [
    "rune-aura",
    "aura",
    1,
    "Rune aura",
    "Floating stone tiles, their runes lighting up in turn",
  ],
  [
    "smoke-entrance",
    "entrance",
    0,
    "Smoke-bomb entrance",
    "Appear in a puff of ninja smoke and whirling leaves",
  ],
  [
    "rainbow-entrance",
    "entrance",
    1,
    "Rainbow entrance",
    "Land at the foot of a rainbow",
  ],
  [
    "balloon-victory",
    "victory",
    0,
    "Balloon victory",
    "Balloons float up beside you",
  ],
  [
    "disco-victory",
    "victory",
    1,
    "Disco victory",
    "A disco ball spins and lights sweep the floor",
  ],
];
const LOOK_SET_ITEMS: LookItem[] = LOOK_SETS.flatMap(([collection, items]) =>
  items.map(([name, description], i) => {
    const [slot, rarity] = LOOK_SLOTS[i];
    const tier = COLLECTION_TIER[collection] ?? 0;
    return {
      id: `${collection}-${slot}`,
      slot,
      name,
      rarity: lookRarity(rarity, tier),
      collection,
      description,
      tier,
    };
  }),
);
/** Every Look piece on sale: the sets' pieces, then the singles. */
export const LOOK_ITEMS: LookItem[] = [
  ...LOOK_SET_ITEMS,
  ...LOOK_SINGLES.map(([id, slot, tier, name, description]): LookItem => {
    const [, rarity] = LOOK_SLOTS.find(([s]) => s === slot)!;
    return {
      id,
      slot,
      name,
      rarity: lookRarity(rarity, tier),
      collection: "singles",
      description,
      tier,
    };
  }),
];
export interface ShopBundle {
  id: string;
  collection: Collection;
  name: string;
  items: string[];
  /** 20% off the full set (owned pieces are taken off the price). */
  discount: number;
}
export const SHOP_BUNDLES: ShopBundle[] = LOOK_SETS.map(([collection]) => ({
  id: `${collection}-set`,
  collection,
  name: `${COLLECTION_NAMES[collection]} set`,
  items: LOOK_ITEMS.filter((i) => i.collection === collection).map((i) => i.id),
  discount: 0.2,
}));

/**
 * Full-roster skin sets: the collections that dress all 18 champions in one
 * design at one rarity. The Void Knight Mythicals are never bundled: each
 * opens with its own champion's Mythic Trial, and a set would skip it.
 */
export const SKIN_SET_COLLECTIONS = [
  "wayfarer",
  "moonlit-tea",
  "astral-court",
  "cyber",
  "abyssal-expedition",
  "nova-vanguard",
  "sky-pirates",
  "hon-viet",
  "hero-squad",
  "neon-campus",
  "stars-stripes",
  "starlight-idol",
  "birthstone",
  "rainy-day",
  "grand-prix",
  "sun-dynasty",
  "wa-no-kokoro",
  "arirang",
  "hua-yun",
  "alma-mexicana",
] as const satisfies readonly Collection[];
export const SKIN_BUNDLES: ShopBundle[] = SKIN_SET_COLLECTIONS.map(
  (collection) => ({
    id: `${collection}-skins`,
    collection,
    name: `${COLLECTION_NAMES[collection]} skins`,
    items: CHAMPION_SKINS.filter((s) => s.collection === collection).map(
      (s) => s.id,
    ),
    discount: 0.2,
  }),
);
/** Every set the Shop sells: Look sets and full-roster skin sets. */
export const ALL_BUNDLES: ShopBundle[] = [...SHOP_BUNDLES, ...SKIN_BUNDLES];
export const BUNDLE_BY_ID = Object.fromEntries(
  ALL_BUNDLES.map((b) => [b.id, b]),
) as Record<string, ShopBundle>;
/** A skin set: every piece is a champion skin. */
export const isSkinBundle = (id: string) =>
  SKIN_BUNDLES.some((b) => b.id === id);

/** What a skin or a Look piece costs on a price list, before any discount. */
export const skinPrice = (s: ChampionSkin, list: ShopPriceList) =>
  list.skin[s.rarity];
export const lookPrice = (i: LookItem, list: ShopPriceList) =>
  list.look[i.slot][i.tier];
export const CHAMPION_SKIN_BY_ID = Object.fromEntries(
  CHAMPION_SKINS.map((s) => [s.id, s]),
) as Record<string, ChampionSkin>;
/**
 * A champion's Mythicals, in catalog order: the Void Knight, then the
 * Goldmend once it is in the Shop. A champion can have more than one, so
 * read this list, never the first match.
 */
export const mythicalsOf = (champion: CharacterId): ChampionSkin[] =>
  CHAMPION_SKINS.filter(
    (s) => s.champion === champion && s.rarity === "mythical",
  );
export const LOOK_ITEM_BY_ID = Object.fromEntries(
  LOOK_ITEMS.map((i) => [i.id, i]),
) as Record<string, LookItem>;

/**
 * XP for a match against people, as COINS' PvP pay (migration
 * 20261206120000, docs/rewards-audit.md 6.2; was 100/60/75 from
 * 20261201120000). A bot match is 25, win or lose.
 */
export const PVP_XP = { win: 130, loss: 80, ffaRound: 100, bot: 25 } as const;
/**
 * Raid XP (migration 20261206120000, docs/rewards-audit.md 6.2): a clear
 * by the boss's stars (1, 2, 3), in full for the first `fullPerDay` clears
 * a Pacific day and half after; a raid without a clear `tryPerPhase` a
 * phase reached. Kept equal to arena_raid_xp_rule
 * (tests/integration/raid-pvp-xp.test.ts).
 */
export const RAID_XP = {
  clear: [120, 160, 200],
  fullPerDay: 10,
  tryPerPhase: 20,
} as const;

/** Daily slots: two missions per tier; the database owns assignment and rewards. */
export const DAILY_MISSION_COUNT = 6;

/** Coins (all granted by the game server, never the browser). */
export const COINS = {
  /** Raid clear by Peril (index = Peril; raids are always Peril 3 now). */
  raidClear: [0, 30, 45, 60],
  dailyFirstClear: 50,
  /**
   * A match against people (at least two humans, no bots), any mode:
   * win, loss, and a free-for-all loss that took at least one round.
   * Migration 20261201120000 (docs/pvp-rewards.md); the database pays it.
   */
  pvpWin: 20,
  pvpLoss: 10,
  pvpFfaRound: 14,
  /** Quick Match's stand-in bot: a win, under its own daily cap
   * (migration 20261206130000; it used the PvP matches' cap before). */
  quickBotWin: 5,
  quickBotPerDay: 5,
  raidClearsPaidPerDay: 5,
  pvpMatchesPaidPerDay: 15,
  /** Shorter matches (mostly idle) pay nothing. */
  minActiveSeconds: 20,
  allMissionsBonus: 50,
  /** Every 7 days in a row with all six missions done. */
  streakBonus: 300,
  /** Today's Picks: one non-Mythical pick is this much off. */
  pickDiscount: 0.2,
} as const;

export type MissionTier = "easy" | "medium" | "hard";
export type MissionMetric =
  | "play"
  | "pvp-wins"
  | "skill-uses"
  | "ults"
  | "raid-clear"
  | "revives"
  | "raid-peril3"
  | "raid-flawless"
  | "feat"
  | "hard-bot-win"
  | "wins-with"
  | "teams-unharmed"
  // Added with migration 014.
  | "wins"
  | "bot-wins"
  | "minutes"
  | "raid-play"
  | "raid-solo"
  | "raid-solo-p2"
  | "raid-party"
  | "ffa-wins";
export interface Mission {
  id: string;
  tier: MissionTier;
  text: string;
  metric: MissionMetric;
  target: number;
  coins: number;
  /** wins-with: the champions that count. */
  champions?: CharacterId[];
  /**
   * Can be done alone (against bots or in a solo raid). Players who haven't
   * played anyone else this week are only given these.
   */
  solo: boolean;
}
export const MISSION_COINS: Record<MissionTier, number> = {
  easy: 40,
  medium: 70,
  hard: 120,
};
const mission = (
  id: string,
  tier: MissionTier,
  text: string,
  metric: MissionMetric,
  target: number,
  champions?: CharacterId[],
): Mission => ({
  id,
  tier,
  text,
  metric,
  target,
  coins: MISSION_COINS[tier],
  solo: true,
  ...(champions ? { champions } : {}),
});
/** A mission that needs other people (a real match, a 2v2, a party raid). */
const together = (m: Mission): Mission => ({ ...m, solo: false });
export const MISSIONS: Mission[] = [
  // Easy
  mission("play-2", "easy", "Play 2 matches", "play", 2),
  mission("raid-1", "easy", "Clear any raid", "raid-clear", 1),
  mission("skills-30", "easy", "Use 30 skills", "skill-uses", 30),
  mission("ults-3", "easy", "Use your ultimate 3 times", "ults", 3),
  mission("win-1", "easy", "Win a match", "wins", 1),
  mission("raid-play-1", "easy", "Finish a raid, win or lose", "raid-play", 1),
  mission("minutes-10", "easy", "Play for 10 minutes", "minutes", 10),
  // Medium
  together(
    mission(
      "pvp-wins-2",
      "medium",
      "Win 2 matches against players",
      "pvp-wins",
      2,
    ),
  ),
  mission(
    "daily-1",
    "medium",
    "Clear a raid as Voltkit or Auralynx",
    "raid-clear",
    1,
    ["voltkit", "auralynx"],
  ),
  together(
    mission(
      "revives-3",
      "medium",
      "Help revive 3 allies in raids",
      "revives",
      3,
    ),
  ),
  mission(
    "earth-water",
    "medium",
    "Win a match as Terradon or Tidefin",
    "wins-with",
    1,
    ["terradon", "tidefin"],
  ),
  mission(
    "fire-light",
    "medium",
    "Win a match as Cindrake or Lumoth",
    "wins-with",
    1,
    ["cindrake", "lumoth"],
  ),
  mission(
    "electric-aura",
    "medium",
    "Win a match as Voltkit or Auralynx",
    "wins-with",
    1,
    ["voltkit", "auralynx"],
  ),
  mission(
    "psychic-shadow",
    "medium",
    "Win a match as Mystowl or Duskveil",
    "wins-with",
    1,
    ["mystowl", "duskveil"],
  ),
  mission("hard-bot", "medium", "Beat a Hard bot", "hard-bot-win", 1),
  mission("bot-wins-3", "medium", "Win 3 matches against bots", "bot-wins", 3),
  mission("raids-2", "medium", "Clear 2 raids", "raid-clear", 2),
  mission("raid-solo-1", "medium", "Clear a raid on your own", "raid-solo", 1),
  mission("ults-8", "medium", "Use your ultimate 8 times", "ults", 8),
  together(
    mission(
      "raid-party",
      "medium",
      "Clear a raid with a friend",
      "raid-party",
      1,
    ),
  ),
  // Hard
  // Migration 030 retargets these two: raids have one difficulty now.
  mission("raid-p3", "hard", "Clear 2 raids on your own", "raid-solo", 2),
  mission(
    "raid-flawless",
    "hard",
    "Clear a raid with no downs",
    "raid-flawless",
    1,
  ),
  together(
    mission(
      "teams-unharmed",
      "hard",
      "Win a 2v2 without being knocked out",
      "teams-unharmed",
      1,
    ),
  ),
  mission("feat-1", "hard", "Complete a boss feat", "feat", 1),
  together(
    mission(
      "pvp-wins-5",
      "hard",
      "Win 5 matches against players",
      "pvp-wins",
      5,
    ),
  ),
  mission("hard-bots-3", "hard", "Beat 3 Hard bots", "hard-bot-win", 3),
  mission("raids-3", "hard", "Clear 3 raids", "raid-clear", 3),
  mission(
    "raid-solo-p2",
    "hard",
    "Clear 2 raids with no downs",
    "raid-flawless",
    2,
  ),
  mission("minutes-30", "hard", "Play for 30 minutes", "minutes", 30),
  together(mission("ffa-win", "hard", "Win a free-for-all", "ffa-wins", 1)),
];
export const MISSION_BY_ID: Record<string, Mission> = Object.fromEntries(
  MISSIONS.map((m) => [m.id, m]),
);

/**
 * What the game server reports after a real match or raid (never the
 * browser). The database turns it into coins, mission progress, Mythic Trial
 * wins and Awakening progress, once per id.
 */
export interface ActivityPlayer {
  accountId: string;
  character: CharacterId;
  won: boolean;
  /** At least one other human, and no bots. */
  vsPeople: boolean;
  botLevel: string | null;
  /** Quick Match made the room: two searchers, or the fallback bot. */
  quick?: "human" | "bot" | null;
  /**
   * A new player's short match against a bot: the round wins it needed
   * (INTRO_ROUNDS). The first such win pays the First Win XP (migration
   * 20261126120000).
   */
  intro?: number | null;
  mode: string;
  /**
   * Rounds this player's side won. A free-for-all loss that took one pays
   * more than one that took none (migration 20261201120000).
   */
  rounds?: number;
  knockedOut: boolean;
  skillUses: number;
  ults: number;
  /** Health won back, whoever healed it (the achievements count it). */
  healed?: number;
  /** Dashes, and orbs picked up in the fight (the achievements count them). */
  dashes?: number;
  orbs?: number;
  activeSeconds: number;
  participated?: boolean;
  abandoned?: boolean;
  arcade?: string;
  /** Equipped champion skin (for Awakening). */
  skin?: string | null;
  raid?: {
    cleared: boolean;
    /** Always false: Raid of the Day is retired and the database refuses
     * true (migration 028). Still sent because its functions read it. */
    daily: false;
    peril: number;
    flawless: boolean;
    feat: boolean;
    revives: number;
    phaseReached?: number;
    /** The boss (a RaidBossId): its stars set a clear's Void Shards. */
    boss?: string;
  };
}
export interface ActivityReceipt {
  id: string;
  /** Boss Rush ("expedition") is retired: the database refuses it (028). */
  kind: "match" | "raid";
  /** Pacific calendar day (YYYY-MM-DD). */
  day: string;
  players: ActivityPlayer[];
}

/** A champion's look as the server sends it to everyone in the room. */
export interface ChampionLook {
  skin: string;
  /** Awakening stage shown (1–3; Mythicals only, otherwise 1). */
  stage: number;
}

/** The player's shop state (migration 010's arena_economy()). */
export interface Economy {
  journey?: import("./journey.js").Journey;
  balance: number;
  /** Database-verified administrator: purchases do not spend coins. */
  unlimitedCoins?: boolean;
  /** Database-verified admin access to Mythic Trials and all Awakening stages. */
  mythicTesting?: boolean;
  owned: string[];
  /** Today's Picks: item ids; `deal` is the one at a discount. */
  picks: { day: string; items: string[]; deal: string | null };
  /**
   * When version 2.0's prices start (ISO; shopPricesAt), added by the game
   * server from its setting: null, or missing from an older server, is "not
   * yet". Apps 1.x don't read it: they keep their own list.
   */
  newPricesFrom?: string | null;
  /** Wins per champion that counted for Mythic Trials (older apps). */
  trialWins: Partial<Record<CharacterId, number>>;
  /** Void Shards per champion (MYTHIC_SHARDS), from migration 20261202090000. */
  shards?: Partial<Record<CharacterId, number>>;
  /** Shards collected today under each cap (raids, matches, Golden Hour). */
  shardsToday?: { raid: number; pvp: number; golden?: number };
  /** Golden Hour is on (golden-hour.ts): matches against people pay twice. */
  goldenHour?: boolean;
  /**
   * Medals and gifts reached and not claimed yet (docs/achievements-server.md),
   * added by the game server: missing from an older one, or when it couldn't
   * count them just now.
   */
  achievementsWaiting?: number;
  /** Wins in a row against people, and your best (BOUNTY). */
  pvpStreak?: { now: number; best: number };
  /** Bounty coins collected today. */
  bountyToday?: number;
  /** Coins today for beating rivals (RIVAL). */
  rivalToday?: number;
  /** Your Weekend Cup points this weekend (weekend-cup.ts). */
  cup?: { week: string; points: number; matches: number };
  /** Your last Weekend Cup prize. */
  cupLast?: {
    week: string;
    place: number;
    coins: number;
    shards: number;
    champion: string | null;
  } | null;
  /** Awakening progress per owned Mythical. */
  awakening: Record<string, { wins: number; peril3: boolean; stage: number }>;
  /** Equipped champion skins. */
  looks: Partial<Record<CharacterId, ChampionLook>>;
  missions: {
    day: string;
    slot: number;
    id: string;
    text: string;
    tier: MissionTier;
    progress: number;
    target: number;
    coins: number;
    done: boolean;
  }[];
  /** Legacy flag retained for older clients. */
  rerolled: boolean;
  /** Daily change count and allowance, supplied by migration 023. */
  rerollsUsed?: number;
  rerollLimit?: number;
  streak: number;
  /** Coins earned today, by source (for the caps). */
  today: { raidClears: number; pvpMatches: number };
}

/** An item's price on a list, before any discount (null for an unknown id). */
export function itemListPrice(id: string, list: ShopPriceList) {
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin) return skinPrice(skin, list);
  const piece = LOOK_ITEM_BY_ID[id];
  return piece ? lookPrice(piece, list) : null;
}

/**
 * What an item costs this player on a price list (mirrors the database's
 * arena_list_price): null once owned; a set costs 80% of the pieces not yet
 * owned; today's deal is 20% off. Prices round to the nearest 10.
 */
export function shopPrice(
  id: string,
  owned: readonly string[],
  deal: string | null,
  list: ShopPriceList,
) {
  const round10 = (n: number) => Math.round(n / 10) * 10;
  const bundle = BUNDLE_BY_ID[id];
  if (bundle) {
    const left = bundle.items.filter((i) => !owned.includes(i));
    if (!left.length) return null;
    return round10(
      left.reduce((sum, i) => sum + (itemListPrice(i, list) ?? 0), 0) *
        (1 - bundle.discount),
    );
  }
  if (owned.includes(id)) return null;
  const base = itemListPrice(id, list);
  if (base === null) return null;
  return id === deal ? round10(base * (1 - COINS.pickDiscount)) : base;
}

/** POST /api/shop/buy: what to buy, and the price the player was shown. */
export const shopBuySchema = z
  .object({
    item: z
      .string()
      .min(1)
      .max(64)
      .regex(/^[a-z0-9-]+$/),
    /**
     * In the item's own currency (coins; Void Shards for a Mythical). The
     * database refuses the purchase when it isn't the price now. Apps 1.x
     * don't send it: they show, and pay, the 1.x list.
     */
    price: z.number().int().nonnegative().max(10_000_000).optional(),
  })
  .strict();
export type ShopBuy = z.infer<typeof shopBuySchema>;

/** A Mythical's Awakening stage from its progress. */
export function awakeningStage(wins: number, peril3: boolean) {
  if (wins >= AWAKENING.stage3Wins && peril3) return 3;
  return wins >= AWAKENING.stage2Wins ? 2 : 1;
}
