// The Mythical skins redrawn for 2.0, in the groups a game picture is asked
// for by (`GROUP=<name>`, champions.ts). A test holds every redrawn skin to
// being in one of them.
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
} as const satisfies Record<string, readonly string[]>;
export type Group = keyof typeof GROUPS;

export const championOf = (skin: string) =>
  skin.slice(0, skin.indexOf("-")) as CharacterId;
