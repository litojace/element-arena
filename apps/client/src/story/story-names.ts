/**
 * A story room's seats in the player's language, where a snapshot arrives
 * (net/snapshot-intake.ts), so every screen that names a fighter (its
 * plate, the party list, the results) shows the same: an Echo's name
 * ("Pangrove Echo") and an ally's title ("Ally"), which the server sends
 * in English (packages/shared/src/story/names.ts). Nothing else changes.
 */
import {
  CHARACTERS,
  type Snapshot,
} from "../../../../packages/shared/src/index";
import {
  STORY_ALLY_TITLE,
  storyEchoName,
} from "../../../../packages/shared/src/story/names";
import { t } from "../i18n";

export function localizeStoryNames(state: Snapshot) {
  for (const p of state.players) {
    if (p.title === STORY_ALLY_TITLE) p.title = t("story.title.ally");
    const champion = CHARACTERS[p.character]?.name;
    if (p.echo && champion && p.name === storyEchoName(champion))
      p.name = t("story.echo.name", { name: champion });
  }
}
