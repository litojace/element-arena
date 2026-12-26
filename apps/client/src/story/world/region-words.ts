/** A region's words: its name, its Keeper's note and its chapter's title. */
import { t, translated, type MessageKey } from "../../i18n";

/** The finale's region (8) keeps both to itself. */
export const regionName = (order: number) =>
  order <= 7 ? t(`storymap.region.${order}` as MessageKey) : "???";
export const noteOf = (order: number) =>
  order <= 7 ? t(`storymap.note.${order}` as MessageKey) : "?";
/** A chapter that isn't in this build yet goes by its region's name. */
export const chapterTitle = (order: number) =>
  translated(`story.ch${order}.title`, regionName(order));
