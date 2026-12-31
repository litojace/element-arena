/**
 * What a story Keeper's phase shows in its raid room (docs/story/
 * 04-systems.md on claude/story-design, section 3a; the server's
 * `raid.story`): the boss holds until the player does the phase's move.
 * Read live from the snapshot, never stored. What each Keeper shows is its
 * own file's (story/keepers/, KEEPER_VIEWS); here is what the raid's HUD
 * asks, whichever Keeper it is:
 *
 * - the boss bar's title, and the phase's count in place of the boss's
 *   health (raid-hud.ts);
 * - a circle's lit pips (raid-ui.ts);
 * - where the green answer arrow points (battle/answer-bearing.ts);
 * - what a phone's camera keeps in view (raid-camera.ts).
 *
 * The callout is the phase's line (story-lines.ts); what the phase paints,
 * keepers/keeper-drawings.ts.
 */
import type {
  RaidState,
  RaidWarning,
} from "../../../../packages/shared/src/raid";
import type { Snapshot } from "@arena/shared";
import { t } from "../i18n";
import type { AnswerFrom, PlateSpot } from "./keepers/keeper-view";
import { KEEPER_VIEWS } from "./keepers/keeper-views";
import { recentStoryLine, storyLine } from "./story-lines";

/** The boss holds: its phase is on. */
export const keeperHolding = (raid: RaidState | undefined) =>
  !!raid?.story?.holding;

/** The Keeper's own view, while it holds. */
const viewOf = (raid: RaidState) =>
  keeperHolding(raid) ? KEEPER_VIEWS[raid.boss] : undefined;

/** The boss bar's title: `title`, marked as the Keeper's phase words it while it holds. */
export function keeperTitle(raid: RaidState, title: string) {
  const view = viewOf(raid);
  if (!view) return title;
  const { holding, settled } = view;
  return t(settled?.when(raid) ? settled.title : holding, { title });
}

/**
 * How far this go of the phase has come ("4/9"), for a phase that counts:
 * the boss bar shows it, since the boss's health stands still.
 */
export function keeperCount(raid: RaidState) {
  const { done = 0, of } = raid.story ?? {};
  if (!keeperHolding(raid) || !of) return undefined;
  return { label: `${Math.floor(done)}/${of}`, percent: (done / of) * 100 };
}

/**
 * The lit pips on a Shared Meteor: the raiders standing in it, and what the
 * Keeper's phase lights besides.
 */
export const sharePipsLit = (raid: RaidState, w: RaidWarning) =>
  (w.sharers ?? 0) + (viewOf(raid)?.extraPips?.(raid, w) ?? 0);

/**
 * The callout while the boss holds: the phase's line; for a Keeper with
 * cues of its own, those once the line has been read. None while it doesn't
 * hold.
 */
export function keeperCue(state: Snapshot, myId: string): string | undefined {
  const { raid } = state;
  if (!raid?.message || !keeperHolding(raid)) return undefined;
  const { cue, urgent } = viewOf(raid) ?? {};
  if (!cue) return storyLine(raid.message);
  // (Read first, so a line is as old as it is under an urgent cue too.)
  const line = recentStoryLine(raid.message, state.time);
  // Between its lines and its cues it says nothing: never the raid's own.
  return urgent?.(raid) ?? line ?? cue(state, myId) ?? "";
}

/** What the phase draws over the Keeper for players to read (px over its feet). */
export const keeperHeadroom = (raid: RaidState) =>
  viewOf(raid)?.headroom?.(raid) ?? 0;

/** How much of a raider's name plate the phase lets show, 0 to 1. */
export const keeperPlate = (state: Snapshot, id: string, on: PlateSpot) =>
  (state.raid && viewOf(state.raid)?.plate?.(state, id, on)) ?? 1;

/** Whether the phase wants a raider's name plate under their feet. */
export const keeperPlateBelow = (state: Snapshot, id: string, on: PlateSpot) =>
  (state.raid && viewOf(state.raid)?.plateBelow?.(state, id, on)) ?? false;

/** How long the court stays in view once the phase is won (ms). */
export const keeperEnding = (raid: RaidState | undefined) =>
  (raid?.result === "victory" && viewOf(raid)?.ending) || 0;

/** Where the answer arrow points during the phase, or none. */
export const keeperAnswer = (
  raid: RaidState,
  from: AnswerFrom,
): { x: number; y: number } | undefined => viewOf(raid)?.answer?.(raid, from);

/** What a phone's camera keeps in view during the phase, or nothing of its own. */
export const keeperStage = (raid: RaidState) => viewOf(raid)?.stage;
