/**
 * What a story stage adds to its end: its three goals, each with its star,
 * what the first clear and the star chests gave, and the friendships
 * raised. Their show is story-show.ts's; its parts are here at rest.
 */
import { t } from "../../i18n";
import { itemPicture } from "../../shop-ui";
import { chestArt, type ChestState } from "../../story/chest/chest-art";
import { friendUpsMarkup } from "../../story/friend-ups";
import { noteChip, noteWon } from "../../story/notes/prize";
import { esc, price, shardPrice, tag } from "../../ui/components";
import type { StarGoal, StoryPart } from "../end/view";
import { num } from "../end/progress";

/** A star and its glint: an empty slot, and the gold one laid over it. */
const STAR =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="story-star-body" d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9Z"/><ellipse class="story-star-glint" cx="10" cy="9.4" rx="1.7" ry="0.95" transform="rotate(-32 10 9.4)"/></svg>';
const WON_STAR = STAR.replace("<svg ", '<svg class="story-star-won" ');

const goal = ({ text, lit, isNew }: StarGoal, i: number) =>
  `<li${lit ? ` class="is-met" data-goal="${i}"` : ""}>${lit ? '<b class="story-goal-glow" aria-hidden="true"></b>' : ""}<i class="story-goal-star" aria-hidden="true">${STAR}${lit ? `${WON_STAR}<b class="story-star-ring"></b>` : ""}</i><span class="story-goal-words">${esc(text)}</span>${isNew ? tag(t("story.result.new"), "new") : ""}</li>`;

/**
 * The goals, one under the other: their stars are the stage's. `starsOnly`:
 * side by side, their words for whoever can't see them.
 */
export function goalsMarkup({ goals }: StoryPart, starsOnly = false) {
  const held = goals.filter((g) => g.lit).length;
  return goals.length
    ? `<ul class="rx-goals${starsOnly ? " is-stars" : ""}" aria-label="${esc(t("story.result.stars", { n: held }))}">${held === goals.length ? '<li class="story-stars-glow" aria-hidden="true" role="presentation"></li>' : ""}${goals.map(goal).join("")}</ul>`
    : "";
}

const pictures = (items: readonly string[]) =>
  items.length
    ? `<span class="rx-items">${items.map((id) => itemPicture(id, "story-paid")).join("")}</span>`
    : "";
/** What happened and its stars, two lines in the string, on the row's one. */
const chestTitle = (stars: number) =>
  t("storymap.chest.opening", { n: stars }).replace("\n", " · ");
/** A chest drawn ready and open, one over the other (chest-reveal.ts). */
const chestPictures = (chapter: StoryPart["chapter"], stars: number) => {
  const art = (state: ChestState) =>
    chapter ? chestArt({ chapter, stars, state, place: "result" }) : "";
  return `<span class="rx-chest-art">${art("ready")}${art("open")}</span>`;
};
const chest = (
  chapter: StoryPart["chapter"],
  { stars, paid, titles }: StoryPart["chests"][number],
) =>
  `<li class="rx-chest">${chestPictures(chapter, stars)}<b>${esc(chestTitle(stars))}</b><p class="rx-chest-prizes">${[
    paid.coins ? price(paid.coins) : "",
    paid.shards ? shardPrice(paid.shards) : "",
    paid.xp
      ? `<span class="rx-chest-xp">${esc(t("story.result.xp", { n: num(paid.xp) }))}</span>`
      : "",
    ...titles.map((name) => `<span>${esc(name)}</span>`),
    pictures(paid.items),
  ].join("")}</p></li>`;

/** The Keeper's note a first clear gave: in full with where to play it, or
 *  its mark and name alone. */
export const keeperNoteMarkup = ({ firstClearOf }: StoryPart, small = false) =>
  firstClearOf ? (small ? noteChip : noteWon)(firstClearOf) : "";

/** The first clear's cosmetics and its Keeper's note (`noteAway`: that one is
 *  told elsewhere), the friendships this win raised, then each chest it
 *  opened. */
export const prizesMarkup = (story: StoryPart, noteAway = false) => {
  const { items, friends, chapter, chests } = story;
  return `${pictures(items)}${noteAway ? "" : keeperNoteMarkup(story)}${friendUpsMarkup(friends)}${chests.length ? `<ul class="rx-chests">${chests.map((c) => chest(chapter, c)).join("")}</ul>` : ""}`;
};
