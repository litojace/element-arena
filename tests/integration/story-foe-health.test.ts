/**
 * A story foe with its own full health (`StoryFoe.health`): its room, its
 * bar on the player's screen and every rule that reads a share of health
 * take the changed whole; its Encore, and every other fighter, keep the
 * champion's.
 */
import { describe, expect, it } from "vitest";
import {
  maxHealth,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import { storyStage } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { fullHealth } from "../../apps/client/src/battle/full-health";
import type { StoryRoom } from "../../apps/server/src/story/story-room";
import { openStage } from "../helpers/story-room";

const stage = (id: string) => storyStage(id)!.stage;
const champions = (room: StoryRoom, p: Fighter) =>
  maxHealth(p.character, room.mode, room.players.length);
const foesOf = (room: StoryRoom) => room.players.filter((p) => p.id !== "me");

/** A duel's room with this foe, everyone still. */
function duel(health?: number, encore = false, encoreHealth?: number) {
  const row: Partial<StoryStage> = {
    kind: "duel",
    foes: [
      {
        champion: "halcyra" as CharacterId,
        level: "hard",
        ...(health === undefined ? {} : { health }),
        ...(encoreHealth === undefined ? {} : { encoreHealth }),
      },
    ],
  };
  const { arena, me, stand } = openStage(row, { encore });
  stand();
  const [foe] = foesOf(arena);
  return { arena, me, foe: foe! };
}

describe("a foe's own health in a duel", () => {
  it("is its whole: it starts there, and a heal stops there", () => {
    const { arena, me, foe } = duel(0.65);
    const whole = Math.round(champions(arena, foe) * 0.65);
    expect(foe.hp).toBe(whole);
    expect(me.hp).toBe(champions(arena, me));
    foe.hp = whole - 5;
    arena.heal(foe, 50);
    expect(foe.hp).toBe(whole);
  });
  it("holds in the next round", () => {
    const { arena, foe } = duel(0.65);
    const whole = Math.round(champions(arena, foe) * 0.65);
    arena.damage(foe, 99_999, "me");
    for (let i = 0; i < 900 && arena.round < 2; i++) arena.tick();
    expect(arena.round).toBe(2);
    expect(foe.hp).toBe(whole);
  });
  it("fills the bar the player sees, and half of it is half", () => {
    const { arena, foe } = duel(0.65);
    foe.hp /= 2;
    // A page opened mid-fight has seen no full bar: it asks the snapshot.
    const shot = { ...arena.snapshot(), code: "OPENED-MID-FIGHT" };
    const seen = shot.players.find((p) => p.id === foe.id)!;
    expect(fullHealth(shot, seen)).toBe(
      Math.round(champions(arena, foe) * 0.65),
    );
    expect(seen.hp / fullHealth(shot, seen)).toBe(0.5);
  });
  it("is the Encore's own there, when the row gives one", () => {
    const { arena, foe } = duel(0.65, true, 1.1);
    expect(foe.hp).toBe(Math.round(champions(arena, foe) * 1.1));
    expect(duel(0.65, false, 1.1).foe.hp).toBe(duel(0.65).foe.hp);
  });
  it("is the champion's in the Encore, and where the row says nothing", () => {
    for (const { arena, foe } of [duel(0.65, true), duel()]) {
      expect(foe.hp).toBe(champions(arena, foe));
      expect(foe).not.toHaveProperty("healthScale");
    }
  });
});

describe("a foe's own health in a Spire room", () => {
  it("is each Echo's own", () => {
    const { foes } = stage("c1-t3");
    const { arena, stand } = openStage({
      ...stage("c1-t3"),
      foes: foes.map((f) => ({ ...f, health: 1.5 })),
    });
    stand();
    for (let i = 0; i < 300; i++) arena.tick();
    const echoes = foesOf(arena);
    expect(echoes.length).toBeGreaterThan(0);
    for (const e of echoes)
      expect(e.hp).toBe(Math.round(champions(arena, e) * 1.5));
  });
  it("is what a captain's half is half of", () => {
    const row = stage("c1-s2");
    const { arena, stand } = openStage({
      ...row,
      foes: row.foes.map((f) => (f.borrows ? { ...f, health: 0.6 } : f)),
    });
    const run = (s: number) => {
      for (let i = 0; i < s * 30; i++) {
        stand();
        arena.tick();
      }
    };
    run(6);
    const captain = arena.players.find((p) => p.elite)!;
    const whole = Math.round(champions(arena, captain) * 0.6);
    expect(captain.hp).toBe(whole);
    expect(arena.snapshot().raid!.maxHp).toBe(whole);
    captain.hp = whole * 0.55;
    run(6);
    expect(foesOf(arena)).toHaveLength(1);
    captain.hp = whole * 0.45;
    run(6);
    expect(foesOf(arena).length).toBeGreaterThan(1);
  });
});
