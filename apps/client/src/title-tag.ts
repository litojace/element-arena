import { botTitleLevel } from "../../../packages/shared/src/bot-title";
import {
  TITLE_LOOK_COLORS,
  titleLimited,
  titleLook,
  titleTier,
} from "../../../packages/shared/src/title-tier";
import { titleName } from "./cosmetic-names";
import { t } from "./i18n";
import { titleBadgeRatio, titleBadgeSrc } from "./titles/badge";
import { titleDesign } from "./titles/designs";
import { inTwoLines } from "./titles/lines";
import { rarityName } from "./ui/components";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ] as string,
  );
const HEX = /^#[0-9a-fA-F]{6}$/;

export interface TitleTagOptions {
  /** Take the font size of where it sits (the Profile, a tile's name). */
  fit?: boolean;
  /** Never moves (where it is always on screen, or one of many). */
  still?: boolean;
  /** Over a fighter in a battle: smaller icons, and nothing moves. */
  scene?: boolean;
  /** In a narrow box (a reward card, a tile): a long title goes onto two
   *  even lines. It is never cut to "…". */
  wrap?: boolean;
}

/**
 * A player's title in its tier's look (title-tier.ts): its letters, with
 * no plate behind them (owner, 1 and 2 Jan 2027), in a finer font and richer
 * paint with the tier, one hue each. Legendary, Mythical and Limited titles
 * stand between two icons (titles/badge-bodies.ts); one with a design of its
 * own (titles/designs.ts) brings its paint and icon. A bot's title is a
 * label, so it has none. Styled in themes/poster/titles.css.
 * Every place a title shows draws it with this (tests/unit/title-look.test.ts).
 * The tier comes from the English name; the words are the player's
 * language (titleName, i18n/areas/shop/).
 */
export function titleTag(
  title: string,
  color: string | null | undefined,
  options: TitleTagOptions = {},
) {
  const tier = titleTier(title),
    look = titleLook(title),
    design = titleDesign(title),
    c =
      color && HEX.test(color)
        ? color
        : look
          ? TITLE_LOOK_COLORS[look]
          : "#ffd65b",
    icon = botTitleLevel(title) ? undefined : titleBadgeSrc(title),
    cls = `title-tag${icon ? "" : " is-bare"}${options.fit ? " is-fit" : ""}${options.still ? " is-still" : ""}${options.scene ? " is-scene" : ""}${options.wrap ? " is-wrap" : ""}`,
    name = titleName(title),
    words = esc(options.wrap ? inTwoLines(name) : name),
    end = icon
      ? `<img class="title-badge" src="${esc(icon)}" style="aspect-ratio:${titleBadgeRatio(title).toFixed(3)}" alt="" draggable="false">`
      : "",
    paint = design
      ? `;--light:${design.paint[0]};--middle:${design.paint[1]};--deep:${design.paint[2]}`
      : "";
  // data-words: the same words again under the painted ones, as their dark
  // edge (an edge on painted letters would be painted too).
  return `<span class="${cls}" data-tier="${tier}"${look ? ` data-look="${look}"` : ""} ${titleLimited(title) ? "data-limited " : ""}data-words="${words}" style="--title:${c};color:${c}${paint}" title="${esc(t("shop.title.tier", { tier: rarityName(tier) }))}">${end}<span>${words}</span>${end}</span>`;
}
