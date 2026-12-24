/**
 * What wins a Keeper's stage, in its briefing's "Your goal": a story phase
 * ends the fight another way than the raid it is played in (chapter 1's:
 * step into the circle), so the raid's own goal would send the player wrong.
 * A chapter's line is `story.win.<stage id>`, in its c<n>-<language>.ts; a
 * stage without one keeps the raid's.
 */
import { translated } from "../i18n";

export const stageWin = (stageId: string | undefined) =>
  stageId ? translated(`story.win.${stageId}`, "") : "";
