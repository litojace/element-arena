// The Mythicals redrawn for 2.0, and the champions' own Epics, in the groups a
// game picture is asked for by (`GROUP=<name>`, champions.ts). A test holds
// every redrawn Mythical to being in one of them.
import type { CharacterId } from "@arena/shared";

export const GROUPS = {
  mythicals: [
    "voltkit-stormcrown",
    "cindrake-sunforged",
    "voltkit-goldmend",
    "mystowl-goldmend",
  ],
  // Two to four a group: with the player's own, a court's row holds them all.
  "void-knights-1": ["mystowl-oracle", "tidefin-moontide", "glacelle-polaris"],
  "goldmend-1": ["cindrake-goldmend", "tidefin-goldmend", "glacelle-goldmend"],
  "void-knights-2": [
    "auralynx-celestial-sage",
    "lumoth-starweaver",
    "terradon-world-shell",
    "duskveil-eclipse",
  ],
  "goldmend-2": [
    "auralynx-goldmend",
    "lumoth-goldmend",
    "terradon-goldmend",
    "duskveil-goldmend",
  ],
  "void-knights-3": [
    "coilemur-cometcaller",
    "pyranda-harvest-moon",
    "halcyra-starfletch",
    "sunbara-daybreak",
  ],
  "goldmend-3": [
    "coilemur-goldmend",
    "pyranda-goldmend",
    "halcyra-goldmend",
    "sunbara-goldmend",
  ],
  "void-knights-4": [
    "astrabun-full-moon",
    "wombolder-saturnine",
    "shadopus-nebula",
  ],
  "goldmend-4": [
    "astrabun-goldmend",
    "wombolder-goldmend",
    "shadopus-goldmend",
  ],
  "void-knights-5": ["pangrove-evergrove", "mossloth-moonbloom"],
  "goldmend-5": ["pangrove-goldmend", "mossloth-goldmend"],
  "singles-1": [
    "voltkit-neon-arcade",
    "auralynx-stained-glass",
    "mystowl-clockwork",
  ],
  "singles-2": ["terradon-geode", "coilemur-tesla-coil", "glacelle-deep-glow"],
  "singles-3": [
    "astrabun-space-cadet",
    "wombolder-gold-rush",
    "cindrake-volcano-forge",
  ],
  "singles-4": ["halcyra-paper-crane", "tidefin-glacier", "lumoth-aurora"],
  "singles-5": [
    "pyranda-fireside-knit",
    "duskveil-candlelight",
    "sunbara-sunflower",
  ],
  "singles-6": [
    "shadopus-anglerlight",
    "pangrove-golden-sap",
    "mossloth-bonsai-keeper",
  ],
} as const satisfies Record<string, readonly string[]>;
export type Group = keyof typeof GROUPS;

export const championOf = (skin: string) =>
  skin.slice(0, skin.indexOf("-")) as CharacterId;
