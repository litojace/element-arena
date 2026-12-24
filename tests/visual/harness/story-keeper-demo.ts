/**
 * Local capture fixture: a Keeper stage as the server builds it (story/
 * story-room.ts: the raid room, its allies and the Keeper's story phase),
 * run in the page with no accounts or rewards: chapter 1's (c1-t8, "Hold
 * the Mountain") unless a spec names another. The client sees its snapshots
 * as it would a real story raid's.
 */
import { storyStage } from "../../../packages/shared/src/story/catalog";
import { storyRoomPlan } from "../../../packages/shared/src/story/room-plan";
import { packSnapshot } from "../../../packages/shared/src/index";
import {
  createStoryRoom,
  seatStory,
} from "../../../apps/server/src/story/story-room";
import type { RaidArena } from "../../../apps/server/src/raid";

export function createStoryKeeperDemo(
  serial = 0,
  stageId = "c1-t8",
  encore = false,
) {
  const { chapter, stage } = storyStage(stageId)!;
  const plan = storyRoomPlan(stage, encore, 4242);
  const arena = createStoryRoom("STORY42", plan) as unknown as RaidArena;
  // The client skips events whose id it has passed (CLAUDE.md).
  arena.serial = serial;
  const me = arena.add("me", "Tester", "voltkit");
  seatStory(
    arena as never,
    { accountId: "demo", playerId: me.id, chapter, stage, plan },
    4242,
  );
  arena.start();
  for (let i = 0; i < 600 && arena.phase !== "playing"; i++) {
    for (const p of arena.players) p.ready = true;
    arena.tick(1 / 30);
  }
  arena.phase = "playing";
  arena.raid.gilded = false;
  const w = window as any;
  const emit = () => {
    // A dream's runes go to the Dreamer alone, beside the room's state (server.ts).
    w.__snap = packSnapshot({
      ...arena.snapshot(),
      raidDream: arena.dreamFor(me.id),
    });
    w.__push?.();
  };
  /** Run the room `seconds` on, the player kept at `at` (or where they are). */
  const step = (seconds: number, at?: { x: number; y: number }) => {
    for (let t = 0; t < seconds; t += 1 / 30) {
      if (at) Object.assign(me, at, { vx: 0, vy: 0 });
      arena.tick(1 / 30);
    }
    emit();
  };
  return {
    arena,
    me,
    snapshot: emit,
    step,
    /** Down to the phase's line in the last chapter: the boss holds. */
    hold() {
      if (arena.raid.story?.holding) return emit();
      // The Storm Twins are two, each with half the raid's health.
      const bosses = arena.players.filter((p) => p.raidBoss);
      arena.raid.phase = 3;
      for (const boss of bosses) {
        boss.hp = (arena.raid.maxHp * 0.06) / bosses.length;
        arena.damage(boss, 99999, me.id);
      }
      arena.tick(1 / 30);
      emit();
    },
  };
}
