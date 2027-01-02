import type { CharacterId } from "../../index.js";
import { TWICE_MYTHIC_TITLE } from "../../shop.js";
import { small, step, title } from "../steps.js";
import type { AchievementCard } from "../types.js";

/**
 * Each champion's own two-skill combo (COMBOS) and the title it earns. Most
 * land less than one a match, so 5 and 25; the three whose combo lands far
 * more often (measured on 2 Jan 2027) ask for more.
 */
const SIGNATURES: readonly [CharacterId, string, number, number][] = [
  ["voltkit", "Walking Outlet", 5, 25],
  ["cindrake", "Extra Crispy", 5, 25],
  ["tidefin", "Splash Zone", 5, 25],
  ["auralynx", "Glass Act", 5, 25],
  ["lumoth", "Mood Lighting", 5, 25],
  ["mystowl", "Quiet, Please", 5, 25],
  ["terradon", "Shell Shocker", 5, 25],
  ["duskveil", "Spooky on Purpose", 5, 25],
  ["coilemur", "Clingy by Nature", 5, 25],
  ["pyranda", "Chestnut Chef", 5, 25],
  ["glacelle", "Ice to Meet You", 5, 25],
  ["halcyra", "Straight to the Point", 5, 25],
  ["sunbara", "Freshly Squeezed", 5, 25],
  ["astrabun", "Mochi Menace", 10, 50],
  ["wombolder", "Right Back at You", 5, 25],
  ["shadopus", "Sign Here", 5, 25],
  ["pangrove", "Tongue-Tied", 50, 250],
  ["mossloth", "Fashionably Late", 15, 75],
];

export const CHAMPIONS_CARDS: readonly AchievementCard[] = [
  {
    id: "win-with",
    section: "champions",
    metric: "championsWon",
    steps: [
      step(3, "common"),
      step(8, "epic", title("achievement", "Elemental Master")),
      step(18, "legendary"),
    ],
  },
  {
    id: "bronze-mastery",
    section: "champions",
    metric: "bronzeChampions",
    steps: [step(3, "common"), step(9, "rare"), step(18, "epic")],
  },
  {
    id: "crystal-mastery",
    section: "champions",
    metric: "crystalChampions",
    // One is paid by mastery itself: 250 coins and "<Champion> Master".
    steps: [
      step(1, "epic", { by: "mastery", coins: 250 }),
      step(3, "legendary"),
    ],
  },
  {
    id: "twice-mythic",
    section: "champions",
    metric: "twiceMythic",
    steps: [step(1, "legendary", title("mythic", TWICE_MYTHIC_TITLE))],
  },
  ...SIGNATURES.map(([champion, title, some, many]): AchievementCard => ({
    id: `signature-${champion}`,
    section: "champions",
    metric: `combos-as:${champion}`,
    steps: [small(some, "common"), small(many, "rare", title)],
  })),
  {
    id: "raid-crew",
    section: "champions",
    metric: "raidChampions",
    steps: [small(3, "rare"), small(9, "epic")],
  },
];
