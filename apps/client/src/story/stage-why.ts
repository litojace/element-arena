/**
 * Why a stage's fight happens, in one line, for a player who skipped the
 * comics: on its card on the map and in every kind of room's briefing (a
 * match's Reveal, a Spire room's card, a Keeper's). A chapter's lines are
 * `story.why.<stage id>` (i18n/areas/story/, with its chapter); a stage without
 * one shows nothing, and nothing moves.
 */
import { translated } from "../i18n";
import { esc } from "../ui/components";

/** The line as every place draws it (themes/poster/story-why.css), or nothing. */
export function stageWhy(stageId: string | undefined): string {
  const line = stageId ? translated(`story.why.${stageId}`, "") : "";
  return line && `<p class="story-why">${esc(line)}</p>`;
}
