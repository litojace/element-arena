/**
 * The World Notebook's Friendship block: each champion a chapter makes
 * friends of, its hearts, and in one line what wins the next (friends.ts).
 * It promises only what is paid today: the third heart's Void Shards.
 * Styles: themes/poster/story-friends.css.
 */
import {
  CHARACTERS,
  type CharacterId,
} from "../../../../../packages/shared/src/index";
import {
  FRIENDSHIP_REWARDS,
  heartCount,
} from "../../../../../packages/shared/src/story/friendship";
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import type {
  StoryCatalog,
  StoryChapter,
} from "../../../../../packages/shared/src/story/types";
import { t } from "../../i18n";
import { esc } from "../../ui/components";
import { friendColor, friendFace, friendHeartsMarkup } from "../friend-hearts";
import { finaleLabel, stageLabel } from "../stage-label";
import { chapterFriends, heartsOf, nextHeart, type NextHeart } from "./friends";
import { rewardBits } from "./reward-view";

/** What wins the next heart, said on the page of chapter `page`. */
function nextLine(next: NextHeart, champion: CharacterId, page: StoryChapter) {
  if (next.kind === "done") return t("storymap.friend.done");
  if (next.kind === "later") return t("storymap.friend.later");
  if (next.kind === "as")
    return t("storymap.friend.as", { name: CHARACTERS[champion].name });
  const here = next.chapter.id === page.id;
  const n = next.chapter.order;
  if (next.stage.kind === "keeper")
    return here
      ? t("storymap.friend.keeper")
      : t("storymap.friend.keeperIn", { n });
  const stage = stageLabel(next.stage.id, false);
  if (here) return t("storymap.friend.stage", { stage });
  // The finale goes by its name, never by a number.
  return next.chapter.keeper
    ? t("storymap.friend.stageIn", { stage, n })
    : `${finaleLabel()} · ${t("storymap.friend.stage", { stage })}`;
}

export function friendsBlock(
  chapter: StoryChapter,
  state: StoryState,
  catalog: StoryCatalog,
) {
  const shown = catalog.filter((c) =>
    state.chapters.some((sent) => sent.id === c.id),
  );
  const rows = chapterFriends(chapter).map((id) => {
    const hearts = heartsOf(state, id);
    const next = nextHeart(id, hearts, shown);
    return `<li style="${friendColor(id)}">${friendFace(id, "wm-friend")}<span class="friend-words"><span class="friend-top"><span class="friend-name">${esc(CHARACTERS[id].name)}</span>${friendHeartsMarkup(id, heartCount(hearts))}</span><span class="friend-next">${esc(nextLine(next, id, chapter))}</span></span></li>`;
  });
  return `<section class="wm-page-block wm-friends"><span class="wm-sub">${esc(t("storymap.friend.title"))}</span><ul class="friend-list">${rows.join("")}</ul><p class="friend-pays"><span>${esc(t("storymap.friend.pays"))}</span>${rewardBits(FRIENDSHIP_REWARDS[3])}</p></section>`;
}
