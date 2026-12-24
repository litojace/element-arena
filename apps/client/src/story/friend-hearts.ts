/**
 * A friendship as it is drawn everywhere (docs/story-server.md,
 * "Friendship"): the champion's face and its three hearts, filled from the
 * left by how many are won, in the champion's own element colour. The
 * World Notebook (world/friends-view.ts) and a stage's results
 * (friend-ups.ts) both read it. Styles: themes/poster/story-friends.css.
 */
import {
  CHARACTERS,
  type CharacterId,
} from "../../../../packages/shared/src/index";
import { FRIEND_LEVELS } from "../../../../packages/shared/src/story/friendship";
import { fighterAvatar } from "../fighter-art";
import { t } from "../i18n";
import { esc } from "../ui/components";

/** A champion the server named, if this app knows it. */
export const knownChampion = (id: string): CharacterId | undefined =>
  Object.hasOwn(CHARACTERS, id) ? (id as CharacterId) : undefined;

/** The champion's colour, for an element holding its face or hearts. */
export const friendColor = (id: CharacterId) =>
  `--friend:var(--el-${CHARACTERS[id].element.toLowerCase()})`;

/** The champion's face; `scope` keeps its art's ids apart on the page. */
export const friendFace = (id: CharacterId, scope: string) =>
  `<span class="friend-face">${fighterAvatar(id, `${scope}-${id}`)}</span>`;

export function friendHeartsMarkup(id: CharacterId, won: number) {
  const label = t("storymap.friend.hearts", {
    name: CHARACTERS[id].name,
    n: won,
  });
  return `<span class="friend-hearts" role="img" aria-label="${esc(label)}">${FRIEND_LEVELS.map((level) => `<i class="friend-heart${level <= won ? " is-won" : ""}"></i>`).join("")}</span>`;
}
