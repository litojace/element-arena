import { describe, expect, it } from "vitest";
import { STATUS_RULES, type Fighter } from "@arena/shared";
import type { Arena } from "../../apps/server/src/simulation";
import {
  SPIRE_ROOMS,
  createSpireArena,
  type SpireRoom,
} from "../../apps/server/src/spire";
import { storyStage } from "../../packages/shared/src/story/catalog";
import { openStage } from "../helpers/story-room";

/**
 * A guard sends part of a hit back once, and that is the end of it, in every
 * zone's room of the Spire (each has its own damage rules). PvP's reflection
 * (simulation.ts) takes the health directly, so it never comes round.
 */
const HIT = 40,
  HEALTH = 5000;
/** A zone's room in play: one raider and one foe, both at `HEALTH`. */
function facing(zone: number) {
  const a: SpireRoom = createSpireArena("REFLEC", zone);
  const raider = a.add("raider", "Raider", "auralynx");
  a.configureSpire({ startFloor: (zone - 1) * 10 + 1, ceiling: 70 });
  a.start();
  a.phase = "playing";
  const foe: Fighter = {
    ...structuredClone(raider),
    id: "foe",
    name: "Foe",
    team: 1,
    echo: true,
  };
  a.players.push(foe);
  return { a, raider, foe };
}
/** A story stage's room in play: the player and one of its foes. */
function facingInStory(id: string) {
  const { arena: a, stand } = openStage(storyStage(id)!.stage);
  // A wave walks in a moment after the bell.
  const foes = () => a.players.filter((p) => p.echo || p.raidBoss);
  for (let i = 0; i < 600 && !foes().length; i++) a.tick();
  stand();
  const raider = a.players.find((p) => !p.echo && !p.raidBoss)!;
  const foe = foes()[0]!;
  return { a, raider, foe };
}
/** What `hit` costs each fighter, both at full health before it. */
function cost(
  { a, raider, foe }: { a: Arena; raider: Fighter; foe: Fighter },
  hit: () => void,
) {
  raider.hp = foe.hp = HEALTH;
  a.events = [];
  hit();
  return {
    raider: HEALTH - raider.hp,
    foe: HEALTH - foe.hp,
    hits: a.events.filter((e) => e.kind === "hit").length,
  };
}

/** With both guards up, one hit is answered once, and the next one again. */
function expectOneAnswer(
  room: ReturnType<typeof facing | typeof facingInStory>,
) {
  const { a, raider, foe } = room;
  const hit = () => a.damage(raider, HIT, foe.id);
  a.status(raider, "counter", 2);
  const one = cost(room, hit);
  expect(one.foe).toBeGreaterThan(0);
  a.status(foe, "counter", 2);
  const both = cost(room, hit);
  // The hit and one answer, which the foe's own guard halves.
  expect(both.hits).toBe(2);
  expect(both.raider).toBeCloseTo(one.raider, 6);
  expect(both.foe).toBeCloseTo(one.foe * STATUS_RULES.counterReduction, 6);
  // The guard still answers the next hit.
  expect(cost(room, hit)).toEqual(both);
}

describe("reflected damage is not reflected again", () => {
  it.each(Object.keys(SPIRE_ROOMS).map(Number))("the Spire, zone %i", (zone) =>
    expectOneAnswer(facing(zone)),
  );
  // A story stage's room is a Spire room or a raid with the stage's rules
  // on top (story-spire.ts, raid-story.ts).
  it.each(["c1-t3", "c1-s2", "c1-t8"])("a story stage's room, %s", (id) =>
    expectOneAnswer(facingInStory(id)),
  );
});
