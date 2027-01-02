/**
 * Getting started's boss (getting-started.ts): the nearest way to Cragmuff
 * for this player. Its raid once that is open, else the story's stage, else
 * the level its raid waits for.
 */
import {
  RAID_BOSS_ORDER,
  type RaidBossId,
} from "../../../../packages/shared/src/raid-roster";
import { RAIDS_OPEN_LEVEL } from "../../../../packages/shared/src/raid-doors";
import { accountsUI } from "../app/app-state";
import { opensAt } from "../feature-unlocks";
import { levelNow } from "../lobby/hub";
import { openStoryFromLobby } from "../lobby/menu";
import { storyDoorOf } from "./story-door";

const FIRST: RaidBossId = RAID_BOSS_ORDER[0];

/** Open now, or not known yet: nothing is shown locked before it is known. */
const raidIsOpen = () => accountsUI.openBosses?.includes(FIRST) ?? true;
/** The story's stage that opens it, when that is the way to take. */
const storyStage = () => {
  const door = raidIsOpen() ? undefined : storyDoorOf(FIRST);
  return door?.open ? door.stage : undefined;
};

/** Beaten in its raid or in the story. */
export const firstBossBeaten = () =>
  !!accountsUI.raidClears[FIRST] || accountsUI.storyBosses.includes(FIRST);

/** The level to wait for, when there is no way to it yet: the story's or the
 *  raids', whichever opens first. */
export const firstBossLock = () => {
  if (raidIsOpen() || storyStage()) return undefined;
  const story = storyDoorOf(FIRST) && opensAt("story", levelNow());
  return Math.min(story ?? RAIDS_OPEN_LEVEL, RAIDS_OPEN_LEVEL);
};

export function goToFirstBoss() {
  const stage = storyStage();
  if (stage) openStoryFromLobby(stage);
  else void accountsUI.showRaids(FIRST, "party");
}
