/**
 * What a story stage's rules change in its battle, as the room names them
 * in every snapshot (`story`: packages/shared/src/story/room-plan.ts,
 * storySnapshot). The server enforces each rule; this only shows it.
 */
import type { Snapshot } from "../../../../packages/shared/src/index";

/**
 * The room on screen is a story stage played without ultimates (chapter 1's
 * T2): the server keeps the meter at 0, and the ultimate button shows a
 * hush mark (themes/poster/story-battle.css).
 */
export const storyNoUltimate = (
  state: Pick<Snapshot, "story"> | undefined,
): boolean => !!state?.story?.noUltimate;
