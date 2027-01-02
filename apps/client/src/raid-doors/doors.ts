/**
 * The raid doors as the app shows them. The rule is shared
 * (packages/shared/src/raid-doors.ts) and read over the facts the server
 * sent with the raid records, so a card says what the server will answer.
 * Pure: no DOM, no account.
 */
import type { RaidProgress } from "../../../../packages/shared/src/raid";
import {
  openRaids,
  raidOpen,
  raidsDoorOf,
} from "../../../../packages/shared/src/raid-doors";
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import type { StoryStageId } from "../../../../packages/shared/src/story/types";
import { t } from "../i18n";
import { bossName } from "../raid-words";

/** The way to a boss through the story, where the player has the story. */
export interface StoryDoor {
  /** The stage where it is beaten as a Keeper. */
  stage: StoryStageId;
  /** The story is open to them now (not waiting for its level). */
  open: boolean;
}

/**
 * Is this boss open to the player? Nothing is shown locked until the server
 * has said what is (signed out, loading, a server older than the doors).
 */
export const bossOpen = (
  progress: Pick<RaidProgress, "doors"> | null | undefined,
  boss: RaidBossId,
) => !progress?.doors || raidOpen(boss, progress.doors);

/** Every boss open to them, or undefined while that isn't known. */
export const openBosses = (
  progress: Pick<RaidProgress, "doors"> | null | undefined,
) => progress?.doors && openRaids(progress.doors);

/**
 * What opens a locked boss, in one line: by the story or by the raids, or
 * the raids alone for a player who has no story.
 */
export function doorLine(boss: RaidBossId, story: StoryDoor | undefined) {
  const door = raidsDoorOf(boss);
  const name = { boss: bossName(boss) };
  if (door.kind === "level")
    return story
      ? t("raid.door.story.level", { ...name, level: door.level })
      : t("raid.door.level", { level: door.level });
  const before = bossName(door.boss);
  return story
    ? t("raid.door.story.raid", { ...name, before })
    : t("raid.door.raid", { before });
}
