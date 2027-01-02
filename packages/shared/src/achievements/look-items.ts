import type { JourneyItem } from "../journey.js";
import { ACHIEVEMENT_ITEMS, type AchievementItem } from "./items.js";

/**
 * What the worn pieces of ACHIEVEMENT_ITEMS say and the two colors they are
 * known by. Each description names what is drawn, then what gives it
 * (catalogue.ts): `tests/unit/achievements-look-items.test.ts` holds the two
 * together. Stickers and pet looks keep their words with their own kind.
 */
const LOOKS: Readonly<
  Record<string, Pick<JourneyItem, "description" | "color" | "accent">>
> = {
  "trophy-shelf-frame": {
    description:
      "A round oak window over a plank shelf, with a cup, a star and a medal already on it. Room for more. Earn 30 medals and it's yours",
    color: "#c98845",
    accent: "#ffd65b",
  },
  "winners-podium-entrance": {
    description:
      "Three steps roll up out of the floor and you're already standing on the top one. The match hasn't even started. Earn 85 medals and it's yours",
    color: "#ffcf4a",
    accent: "#e2503f",
  },
  "champions-belt-aura": {
    description:
      "A champion's belt lies round your feet, gold plates and all. Too big to wear, too good to put away. Earn 150 medals and it's yours",
    color: "#ffbf3c",
    accent: "#8f2f3a",
  },
  "museum-piece-frame": {
    description:
      "A carved gold frame, a velvet mat and a little lamp on, just for you. Please don't touch the art. Earn 180 medals and it's yours",
    color: "#ffcf4a",
    accent: "#7a2340",
  },
  "hall-of-fame-victory": {
    description:
      "Curtains part on a gold statue of the champion you just won with. Yes, it's bigger than you. Yes, it's you. Earn 205 medals, reach the Spire's summit, beat all 7 bosses solo, and it's yours",
    color: "#ffcf4a",
    accent: "#fff3c4",
  },
  "packed-bag-frame": {
    description:
      "Blanket rolled, water in, map in the side pocket. Your picture goes in the big one. Finish every First steps achievement and it's yours",
    color: "#7fa257",
    accent: "#e2664a",
  },
  "undisputed-frame": {
    description:
      "Three ropes, four padded corners and the gloves hung up, because who's left to fight? Ding ding. Finish every Battle achievement and it's yours",
    color: "#e2503f",
    accent: "#ffd65b",
  },
  "eight-courts-frame": {
    description:
      "A tiny planet with all eight courts on it, bamboo to neon. You've made a mess on every one. Finish every Courts achievement and it's yours",
    color: "#6fd0c8",
    accent: "#a9d65c",
  },
  "whole-crew-frame": {
    description:
      "All eighteen champions squeezed round your picture. Nobody wanted to miss the photo. Finish every Champions achievement and it's yours",
    color: "#ffcf4a",
    accent: "#ff86ae",
  },
  "seven-bosses-frame": {
    description:
      "Seven gold shields, one for every boss you've bonked, and two swords to hang them on. Finish every Raids achievement and it's yours",
    color: "#8f7fc0",
    accent: "#ffd65b",
  },
  "above-the-clouds-frame": {
    description:
      "The sun comes up behind nine fluffy clouds, and the Spire just barely pokes through. Great view, no stairs left. Finish every Spire achievement and it's yours",
    color: "#ffc24d",
    accent: "#ffffff",
  },
  "storybook-frame": {
    description:
      "An open book with every chapter flying out of it, one panel each. You know how it ends. Finish every Story achievement and it's yours",
    color: "#d23b47",
    accent: "#fff3d6",
  },
  "plaza-mayor-frame": {
    description:
      "A gold chain of office, the key to the Plaza and a top hat. Your first law: more ducks. Finish every Plaza achievement and it's yours",
    color: "#4fae6f",
    accent: "#ffd65b",
  },
  "heart-of-the-party-frame": {
    description:
      "Balloons up, poppers popped, crepe paper everywhere. It's not a party till you show up. Finish every Friends achievement and it's yours",
    color: "#ff86b7",
    accent: "#4fb0ff",
  },
};
type WornItem = AchievementItem & { slot: JourneyItem["slot"] };
const isWorn = (item: AchievementItem): item is WornItem =>
  item.slot !== "stickers" && item.slot !== "pet-look";

/** Every piece worn on a fighter, drawn or not. */
export const achievementWords = (items = ACHIEVEMENT_ITEMS) =>
  items.filter(isWorn).map(({ id, name, slot, drawn }) => {
    const look = LOOKS[id];
    if (!look) throw new Error(`The achievement item ${id} has no words`);
    return { id, name, slot, drawn, ...look };
  });
/** The drawn ones: all a player may see, get or wear (journey.ts, REWARD_ITEMS). */
export const ACHIEVEMENT_LOOK_ITEMS: readonly JourneyItem[] =
  achievementWords().filter((i) => i.drawn);
