/**
 * What wins a stage whose room would say another goal. A Keeper's, in its
 * briefing's "Your goal": a story phase ends the fight another way than the
 * raid it is played in (chapter 1's: step into the circle). A floor game's
 * with no Echo in it (story-floor-card.ts): "Beat every Echo!" is the
 * Spire's. The line is `story.win.<stage id>`, in its chapter's
 * c<n>-<language>.ts; a stage without one keeps its room's.
 */
import { translated } from "../i18n";

export const stageWin = (stageId: string | undefined) =>
  stageId ? translated(`story.win.${stageId}`, "") : "";
