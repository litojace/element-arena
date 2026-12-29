/**
 * What a story reward pays, as players see it before they play for it
 * (docs/story-rewards.md; owner, 21 Dec: "make players want to tap in and
 * conquer it"): on a stage's card, a star chest's card and the Notebook.
 * One reward is drawn the same everywhere: coins as a gold price, Void
 * Shards as the shard price, XP in its colour (--tx-time), and each title
 * or item it gives as a prize button with its own picture (the title in
 * its tier's lettering, an item's real picture), which opens the large
 * preview with the item playing (item-preview.ts).
 *
 * Where each prize comes from is read from the chapter's data, never
 * named here (`prizeSource`). Styles: themes/poster/story-map.css.
 */
import type { CharacterId } from "../../../../../packages/shared/src/index";
import type {
  StoryChapter,
  StoryReward,
} from "../../../../../packages/shared/src/story/types";
import { titleName } from "../../cosmetic-names";
import { t } from "../../i18n";
import { itemFacts, type ItemPreview } from "../../item-preview";
import { titleColorOf } from "../../title-colors";
import { itemPicture } from "../../shop-ui";
import { titleTag } from "../../title-tag";
import { esc, price, shardPrice } from "../../ui/components";
import { stageLabel } from "../stage-label";

/** So many prizes fill their row on a stage's card (story-map.css). */
const FULL_ROW = 4;

/**
 * The amounts, then a button for each title and item; `more`: markup for
 * what it brings besides (a Keeper's note), beside them, or beside the
 * amounts where they fill their row: never a row of its own, which would
 * push the last of them under PLAY on a phone.
 */
export function rewardBits(reward: StoryReward, more = "") {
  const titles = (reward.titles ?? []).map(
    ({ id }) =>
      `<button type="button" class="wm-prize is-title" data-wm-title="${esc(id)}" aria-label="${esc(t("storymap.prize.see", { name: titleName(id) }))}">${titleTag(id, titleColorOf(id), { still: true, wrap: true })}</button>`,
  );
  const items = (reward.items ?? []).flatMap(({ id }) => {
    const picture = itemPicture(id, "story-prize");
    return picture
      ? `<button type="button" class="wm-prize is-item" data-wm-item="${esc(id)}" aria-label="${esc(t("storymap.prize.see", { name: itemFacts(id).name }))}">${picture}</button>`
      : [];
  });
  const buttons = [...titles, ...items],
    full = buttons.length >= FULL_ROW;
  const amounts = [
    reward.coins ? price(reward.coins) : "",
    reward.shards ? shardPrice(reward.shards) : "",
    reward.xp
      ? `<span class="wm-xp">${esc(t("story.result.xp", { n: reward.xp }))}</span>`
      : "",
    full ? more : "",
  ].join("");
  const prizes = buttons.length
    ? `<span class="wm-prizes">${buttons.join("")}</span>`
    : "";
  return `<span class="wm-reward-bits">${amounts}</span>${more && !full ? `<span class="wm-prizes-more">${prizes}${more}</span>` : prizes}`;
}

/** A reward under its label ("First clear"), dimmed once it is paid. */
export function rewardBlock(
  label: string,
  reward: StoryReward,
  paid: boolean,
  more = "",
) {
  return `<div class="wm-reward${paid ? " is-paid" : ""}"><span>${esc(label)}</span>${rewardBits(reward, more)}</div>`;
}

/** Where a title or an item is won: a stage's first clear or a star chest. */
export type PrizeSource =
  | { kind: "stage"; stageId: string; claimed: boolean }
  | { kind: "chest"; stars: number; claimed: boolean };

const gives = (reward: StoryReward, id: string) =>
  [...(reward.titles ?? []), ...(reward.items ?? [])].some((x) => x.id === id);

/**
 * The first place in a chapter that gives this title or item, and whether
 * this player has been paid it (claims are the server's: StoryChapterState).
 */
export function prizeSource(
  chapter: StoryChapter,
  id: string,
  claimed: { stages: ReadonlySet<string>; chests: ReadonlySet<number> },
): PrizeSource | null {
  const stage = chapter.stages.find((s) => gives(s.firstClear, id));
  if (stage)
    return {
      kind: "stage",
      stageId: stage.id,
      claimed: claimed.stages.has(stage.id),
    };
  const chest = chapter.chests.find((c) => gives(c.reward, id));
  if (chest)
    return {
      kind: "chest",
      stars: chest.stars,
      claimed: claimed.chests.has(chest.stars),
    };
  return null;
}

const howToWin = (source: PrizeSource) =>
  source.kind === "stage"
    ? t("storymap.prize.howStage", { stage: stageLabel(source.stageId, false) })
    : t("storymap.prize.howChest", { n: source.stars });

/**
 * The large preview of a story prize: the item playing round your fighter
 * (a frame round your portrait, an entrance played), or the title under
 * your name, with how to win it and whether it is yours.
 */
export function prizePreview(
  prize: { item: string } | { title: string },
  source: PrizeSource,
  chapterLabel: string,
  champion: CharacterId,
): ItemPreview {
  const state = source.claimed
    ? { key: "owned" as const, text: t("storymap.prize.yours") }
    : { key: "locked" as const, text: t("storymap.prize.notYet") };
  const how = { label: t("storymap.prize.how"), text: howToWin(source) };
  if ("title" in prize)
    return {
      art: { title: prize.title, champion },
      kicker: chapterLabel,
      name: titleName(prize.title),
      kind: t("shop.preview.kind.title"),
      facts: [
        how,
        { label: t("storymap.prize.only"), text: t("storymap.prize.onlyLine") },
      ],
      state,
    };
  const facts = itemFacts(prize.item);
  return {
    art: { cosmetic: prize.item, champion },
    kicker: chapterLabel,
    name: facts.name,
    kind: facts.kind,
    rarity: facts.rarity,
    facts: [
      ...(facts.description
        ? [{ label: t("storymap.prize.what"), text: facts.description }]
        : []),
      how,
      { label: t("storymap.prize.only"), text: t("storymap.prize.onlyLine") },
    ],
    state,
  };
}
