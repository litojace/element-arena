/**
 * A region's words: its name, its Keeper's note and its chapter's title.
 * The finale's region (8) keeps its name and note to itself until this
 * player has won it (`won`): a won secret needs no "???".
 */
import { t, translated, type MessageKey } from "../../i18n";

export const regionName = (order: number, won = false) =>
  order <= 7
    ? t(`storymap.region.${order}` as MessageKey)
    : won
      ? t("story.finale.title")
      : "???";
/** The eighth note is DO again, higher. */
export const noteOf = (order: number, won = false): string =>
  order <= 7
    ? t(`storymap.note.${order}` as MessageKey)
    : won
      ? noteOf(1)
      : "?";
/** A chapter that isn't in this build yet goes by its region's name. */
export const chapterTitle = (order: number) =>
  translated(`story.ch${order}.title`, regionName(order));
