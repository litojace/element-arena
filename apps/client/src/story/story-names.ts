/**
 * A story room's seats in the player's language, where a snapshot arrives
 * (net/snapshot-intake.ts), so every screen that names a fighter (its
 * plate, the party list, the results) shows the same: an Echo's name
 * ("Pangrove Echo"), an ally's title ("Ally") and the mortar's name, which
 * the server sends in English (packages/shared/src/story/names.ts). Nothing
 * else changes. An Echo keeps its own name when it fights as another champion
 * (random fighters: "Duskveil Echo" playing Mystowl), so its name is looked
 * up, never read off who it plays.
 */
import {
  CHARACTERS,
  type Snapshot,
} from "../../../../packages/shared/src/index";
import {
  STORY_ALLY_TITLE,
  STORY_ESCORT_NAMES,
  storyEchoName,
} from "../../../../packages/shared/src/story/names";
import { t } from "../i18n";

/** Each champion's name, by what the server calls its Echo. */
const ECHO_OF = new Map(
  Object.values(CHARACTERS).map(({ name }) => [storyEchoName(name), name]),
);

export function localizeStoryNames(state: Snapshot) {
  for (const p of state.players) {
    if (p.title === STORY_ALLY_TITLE) p.title = t("story.title.ally");
    if (p.body === "mortar" && p.name === STORY_ESCORT_NAMES.mortar)
      p.name = t("story.escort.mortar");
    const champion = p.echo && ECHO_OF.get(p.name);
    if (champion) p.name = t("story.echo.name", { name: champion });
  }
}
