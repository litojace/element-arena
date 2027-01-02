import { CHARACTERS, COMBOS, type CharacterId } from "../index.js";
import type { CosmeticTier } from "../cosmetic-tier.js";
import {
  ACHIEVEMENT_MILESTONES,
  ACHIEVEMENT_SECTION_GIFTS,
  ACHIEVEMENTS,
} from "./catalogue.js";

/** A title an achievement gives: its tier is its step's, never set by hand. */
export interface AchievementTitle {
  name: string;
  tier: CosmeticTier;
  goal: string;
}

/** What each new title asks for, in English, where no rule can say it. */
const GOALS: Readonly<Record<string, string>> = {
  "Part of the Furniture": "Play on 50 days",
  "Title Deed": "Hold 5 titles",
  "Four Seasons": "Finish four ranked seasons",
  "Team Medic": "Heal teammates for 5,000",
  "By a Whisker": "Win 10 matches with under 10% health left",
  "Saving It for Later": "Win 3 matches without your ultimate",
  "Can't Sit Still": "Dash 300 times in fights",
  "Court Hopper": "Win on all 8 courts",
  "Last One Standing": "Win 10 free-for-alls",
  "Random Is My Main": "Win 5 Roulette matches",
  "Golden Hour Glow": "Win 10 matches in Golden Hour",
  "Up You Get": "Help friends up 10 times in raids",
  "Blessed and Stressed": "Pick all 15 Spire blessings",
  "Glutton for Floors": "Finish 4 weekly Spire challenges on Hard",
  "Scenic Route": "Clear every side stage of the story",
  "One More Time": "Win 20 Encores",
  "Everybody's Bestie": "Fill every champion's friendship hearts",
  "Say Cheese": "Take a photo at the Plaza's photo spot",
  "Goal Machine": "Score at Orb Ball on 15 days",
  Zoomies: "Run three fast laps in a row on 3 days",
  "Shiny Thing Spotter": "Pick up 50 Plaza orbs",
  "Box Buddy": "Throw 60 gift boxes",
  "Early Bird": "Catch every daytime fish",
  "Thank-You Machine": "Honor other players 5 times",
  "Duet Partner": "Play the fountain's whole scale with somebody",
  Salt: "Win 25 times with the same friend",
  Pepper: "Win 25 times with the same friend",
  "Tour Guide": "Win with 5 different newcomers",
  "Ready for Anything": "Finish the First steps section",
  Undisputed: "Finish the Battle section",
  "Home Everywhere": "Finish the Courts section",
  "The Whole Crew": "Finish the Champions section",
  "The Bosses' Boss": "Finish the Raids section",
  "Above the Clouds": "Finish the Spire section",
  "Knows It by Heart": "Finish the Story section",
  "Mayor of the Plaza": "Finish the Plaza section",
  "Heart of the Party": "Finish the Friends section",
};
const SIGNATURE = "signature-";
function goalOf(name: string, cardId: string, at: number): string {
  if (cardId.startsWith(SIGNATURE)) {
    const id = cardId.slice(SIGNATURE.length) as CharacterId;
    return `Land ${CHARACTERS[id].name}'s ${COMBOS[id].name} combo ${at} times`;
  }
  const goal = GOALS[name];
  if (!goal) throw Error(`The achievement title "${name}" has no goal`);
  return goal;
}

/** Every title the catalogue gives, once each. */
export const ACHIEVEMENT_TITLES: readonly AchievementTitle[] = [
  ...ACHIEVEMENTS.flatMap((card) =>
    card.steps.flatMap((s) =>
      (s.gift?.titles ?? []).map((name) => ({
        name,
        tier: s.tier,
        goal: goalOf(name, card.id, s.at),
      })),
    ),
  ),
  ...ACHIEVEMENT_SECTION_GIFTS.flatMap((g) =>
    (g.titles ?? []).map((name) => ({
      name,
      tier: g.tier,
      goal: goalOf(name, g.section, 1),
    })),
  ),
  ...ACHIEVEMENT_MILESTONES.map((m) => ({
    name: m.title,
    tier: m.tier,
    goal: `Earn ${m.medals} achievement medals`,
  })),
];
