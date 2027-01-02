/**
 * "Hold on, almost there…" on the story's clouds, under a turning mark: the
 * same words, in the same place, whether the story's screens are on their way
 * (map-cover.ts) or the page's pictures (world-flight.ts), so that one takes
 * over from the other unseen (themes/poster/story-flight.css).
 */
import { t } from "../../i18n";
import { esc } from "../../ui/components";

export const comingWords = () =>
  `<span class="gate-spinner" aria-hidden="true"></span>${esc(t("storymap.coming"))}`;
