import {
  TITLE_LOOK_COLORS,
  titleLook,
  titleTier,
} from "../../../packages/shared/src/title-tier";
import { titleName } from "./cosmetic-names";
import { t } from "./i18n";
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
  /** Take the font, size, case and spacing of where it sits (the Lobby's
   *  corner, the Profile): only the tier's paint and stars are added. */
  fit?: boolean;
  /** Never moves (where it is always on screen, or one of many). */
  still?: boolean;
  /** Drawn straight on a scene (a fighter's nameplate over the court): the
   *  letters get the ink outline and the tier's ring that the Plaza's
   *  titles over heads have (plaza-title-art.ts), so they read on any
   *  ground. The paint, effect and stars are the same. */
  scene?: boolean;
  /** In a narrow box (a reward card, a preview's plate): a long title goes
   *  onto a second line, each line painted in full, never cut to "…". */
  wrap?: boolean;
}

/**
 * A player's title in its tier's look (title-tier.ts; the same steps as
 * over heads in the Plaza, plaza-title-art.ts), with no plate or frame:
 * Common is the title in its colour, Rare is shaded, Epic has a glint
 * across its letters, Legendary gold-lit letters and twinkling stars,
 * Mythical letters whose colours drift. Styled in themes/poster/plaza.css
 * (`.title-tag`); under the look underneath it is the title in its colour.
 * Every place a title shows draws it with this, the Plaza's canvas with the
 * same steps (tests/unit/title-look.test.ts).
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
    c =
      color && HEX.test(color)
        ? color
        : look
          ? TITLE_LOOK_COLORS[look]
          : "#ffd65b",
    // A supporter's title has a drawn heart at each end (no font has one:
    // CLAUDE.md, no font fallback), the others from Legendary a star.
    star = look
      ? '<i class="title-heart" aria-hidden="true"></i>'
      : tier === "legendary" || tier === "mythic"
        ? '<i aria-hidden="true">✦</i>'
        : "",
    cls = `title-tag${options.fit ? " is-fit" : ""}${options.still ? " is-still" : ""}${options.scene ? " is-scene" : ""}${options.wrap ? " is-wrap" : ""}`,
    words = esc(titleName(title));
  // On a scene the outline is a copy of the words drawn under them (an
  // outline on the painted letters would be painted too, to their box).
  const edge = options.scene
    ? `<b class="title-edge" aria-hidden="true" data-edge="${words}">${words}</b>`
    : "";
  return `<span class="${cls}" data-tier="${tier}"${look ? ` data-look="${look}"` : ""} style="--title:${c};color:${c}" title="${esc(t("shop.title.tier", { tier: rarityName(tier) }))}">${star}${edge}<span>${words}</span>${star}</span>`;
}
