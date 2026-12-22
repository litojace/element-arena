/**
 * Nobody starts a story stage inside a stone. Every stage of the catalog is
 * opened in its real room, and everyone in it is looked at when they first
 * stand on the court: the player and the allies at the briefing, each Echo
 * as its wave comes, a captain's helpers when it calls them, a body to keep
 * alive when its opening brings it. A new chapter's stages are looked at
 * with no change here.
 */
import { afterEach, describe, expect, it } from "vitest";
import {
  blocked,
  currentObstacles,
  useObstacles,
} from "../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import type { StoryRoom } from "../../apps/server/src/story/story-room";
import { openStage } from "../helpers/story-room";

const before = currentObstacles();
afterEach(() => void useObstacles(before));

/** Seconds a wave may take to stand on the court. */
const WAVE_COMES = 12;

/** Who stood in a stone when first seen, over all the stage's waves. */
function inStones(stage: StoryStage, encore: boolean) {
  const seen = new Set<string>();
  const found: string[] = [];
  const look = (room: StoryRoom) => {
    // (Asking for a room's walls makes them the ones `blocked` reads.)
    room.walls();
    for (const p of room.players.values()) {
      if (seen.has(p.id) || p.hp <= 0) continue;
      seen.add(p.id);
      if (blocked(p.x, p.y))
        found.push(`${p.name} at ${Math.round(p.x)}, ${Math.round(p.y)}`);
    }
  };
  const { arena, stand } = openStage(stage, { encore, atBriefing: look });
  stand();
  look(arena);
  // A captain calls its helpers at half health: a wave more to come.
  const captain = stage.foes.some((f) => f.borrows);
  const waves = Math.max(0, ...stage.foes.map((f) => f.wave ?? 0)) + 1;
  for (let wave = 0; wave < waves + (captain ? 1 : 0); wave++) {
    for (let i = 0; i < WAVE_COMES * 30; i++) {
      arena.tick();
      // They stand where they came: a wave's bots don't walk.
      stand();
      look(arena);
    }
    for (const p of arena.players.values()) {
      if (!p.echo || p.hp <= 0) continue;
      if (captain) p.hp *= 0.4;
      else arena.damage(p, 99_999, "me");
    }
  }
  return { found, seen: seen.size };
}

describe.each(
  STORY_CHAPTERS.flatMap((c) => c.stages.map((s) => [s.id, s] as const)),
)("%s", (_id, stage) => {
  it.each(stage.encore === null ? [false] : [false, true])(
    "starts nobody inside a stone (Encore: %s)",
    (encore) => {
      const { found, seen } = inStones(stage, encore);
      expect(found).toEqual([]);
      // The player, the allies and every foe were looked at.
      expect(seen).toBeGreaterThanOrEqual(
        1 + (stage.allies?.length ?? 0) + stage.foes.length,
      );
    },
  );
});

describe("the check itself", () => {
  it("sees a fighter put inside a stone", () => {
    const { arena, me } = openStage(STORY_CHAPTERS[0]!.stages[0]!);
    const [stone] = arena.walls();
    expect(blocked(me.x, me.y)).toBe(false);
    expect(blocked(stone!.x + stone!.w / 2, stone!.y + stone!.h / 2)).toBe(
      true,
    );
  });
});
