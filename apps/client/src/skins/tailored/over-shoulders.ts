import type { CharacterId } from "@arena/shared";

/**
 * Costumes that lie over the shoulders: a cape, a wide collar, a wreath, a
 * vest, a bib's straps, armor. From the front and from behind a raised arm
 * comes out from under them, as the resting one does. In every other garment
 * the arm lies over the torso (raisedOverTorso), and its sleeve runs on into
 * the bodice. tests/visual/raised-shoulders.spec.ts tells of a costume that
 * belongs here and is missing; scripts/champion-redesign/raised-arms-sheet.ts
 * shows one both ways (OVER).
 */
export const COVERED: Partial<Record<CharacterId, readonly string[]>> = {
  astrabun: [
    "abyssal-expedition",
    "astral-court",
    "clover",
    "full-moon",
    "goldmend",
    "mochi-maker",
    "nova-vanguard",
    "sky-pirates",
    "starlight-idol",
    "warp-unit",
    "wayfarer",
  ],
  auralynx: [
    "abyssal-expedition",
    "astral-court",
    "celestial-sage",
    "cherry-blossom",
    "goldmend",
    "grand-prix",
    "jade-temple",
    "neon-campus",
    "prism-mech",
    "rainy-day",
    "sky-pirates",
    "stained-glass",
    "stars-stripes",
    "sun-dynasty",
    "wa-no-kokoro",
    "wayfarer",
  ],
  cindrake: [
    "abyssal-expedition",
    "alma-mexicana",
    "chili-pepper",
    "goldmend",
    "grand-prix",
    "hon-viet",
    "neon-campus",
    "reactor",
    "sky-pirates",
    "starlight-idol",
    "stars-stripes",
    "sun-dynasty",
    "sunforged",
    "volcano-forge",
    "wayfarer",
  ],
  coilemur: [
    "cometcaller",
    "firecracker",
    "goldmend",
    "hon-viet",
    "rainy-day",
    "stars-stripes",
    "tesla-coil",
    "tesla-frame",
    "wayfarer",
  ],
  lumoth: [
    "alma-mexicana",
    "goldmend",
    "grand-prix",
    "nova-vanguard",
    "photon",
    "sky-pirates",
    "starlight-idol",
    "starweaver",
    "wayfarer",
  ],
  mossloth: [
    "abyssal-expedition",
    "goldmend",
    "moonbloom",
    "nova-vanguard",
    "rainy-day",
    "stars-stripes",
    "treehugger",
    "wayfarer",
  ],
  pangrove: [
    "abyssal-expedition",
    "astral-court",
    "blossom",
    "evergrove",
    "goldmend",
    "neon-campus",
    "nova-vanguard",
    "scaleroller",
    "sky-pirates",
    "starlight-idol",
    "stars-stripes",
    "wayfarer",
  ],
  pyranda: [
    "abyssal-expedition",
    "afterburner",
    "alma-mexicana",
    "arirang",
    "chestnut-grove",
    "grand-prix",
    "hero-squad",
    "hua-yun",
    "neon-campus",
    "nova-vanguard",
    "rainy-day",
    "sky-pirates",
    "starlight-idol",
    "stars-stripes",
    "street-vendor",
    "wa-no-kokoro",
  ],
  sunbara: [
    "alma-mexicana",
    "arirang",
    "hua-yun",
    "nova-vanguard",
    "solar-mech",
    "starlight-idol",
    "sunflower",
  ],
  terradon: [
    "abyssal-expedition",
    "alma-mexicana",
    "arirang",
    "astral-court",
    "geode",
    "goldmend",
    "grand-prix",
    "hero-squad",
    "hua-yun",
    "neon-campus",
    "nova-vanguard",
    "snowball",
    "stars-stripes",
    "sun-dynasty",
    "tank-mk2",
    "wa-no-kokoro",
    "wayfarer",
    "world-shell",
  ],
  tidefin: [
    "corsair",
    "glacier",
    "grand-prix",
    "hydro-frame",
    "neon-campus",
    "nova-vanguard",
    "stars-stripes",
    "wayfarer",
  ],
  voltkit: [
    "abyssal-expedition",
    "arc-unit",
    "goldmend",
    "grand-prix",
    "kite-runner",
    "neon-campus",
    "rainy-day",
    "snowcap",
    "stars-stripes",
    "stormcrown",
    "wayfarer",
  ],
  wombolder: [
    "abyssal-expedition",
    "alma-mexicana",
    "arirang",
    "bulldozer",
    "gold-rush",
    "goldmend",
    "grand-prix",
    "hero-squad",
    "mushroom-hollow",
    "neon-campus",
    "nova-vanguard",
    "saturnine",
    "starlight-idol",
    "stars-stripes",
    "sun-dynasty",
    "wa-no-kokoro",
    "wayfarer",
  ],
};
/**
 * From behind only: a collar, a sash or a pack that lies over the shoulders
 * there, while in front the sleeve runs on into the bodice.
 */
export const COVERED_BEHIND: typeof COVERED = {
  astrabun: ["hero-squad", "hon-viet", "sun-dynasty"],
  auralynx: ["nova-vanguard"],
  cindrake: ["blue-flame"],
  coilemur: ["grand-prix", "starlight-idol"],
  pyranda: ["fireside-knit", "hon-viet", "sun-dynasty", "wayfarer"],
  sunbara: ["hero-squad", "wayfarer"],
  tidefin: ["sky-pirates"],
  voltkit: ["starlight-idol"],
};
const costumesOf = (table: typeof COVERED) =>
  Object.entries(table).flatMap(([id, skins]) =>
    skins.map((skin) => `${id}-${skin}`),
  );
const both = costumesOf(COVERED),
  covered = {
    down: new Set(both),
    up: new Set([...both, ...costumesOf(COVERED_BEHIND)]),
  };
/** For a review: every costume at once as if it did, or did not. */
let asIf: boolean | undefined;
export const previewOverShoulders = (all: boolean | undefined) => {
  asIf = all;
};
/** Whether it does, from the front (`down`) or from behind (`up`). */
export const liesOverShoulders = (
  skin: string | null | undefined,
  dir: "down" | "up",
) => !!skin && (asIf ?? covered[dir].has(skin));
