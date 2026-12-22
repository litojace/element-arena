import { describe, expect, it } from "vitest";
import { STATUS_RULES, type Fighter } from "@arena/shared";
import {
  SPIRE_ROOMS,
  createSpireArena,
  type SpireRoom,
} from "../../apps/server/src/spire";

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
/** What `hit` costs each fighter, both at full health before it. */
function cost({ a, raider, foe }: ReturnType<typeof facing>, hit: () => void) {
  raider.hp = foe.hp = HEALTH;
  a.events = [];
  hit();
  return {
    raider: HEALTH - raider.hp,
    foe: HEALTH - foe.hp,
    hits: a.events.filter((e) => e.kind === "hit").length,
  };
}

describe("reflected damage is not reflected again", () => {
  it.each(Object.keys(SPIRE_ROOMS).map(Number))(
    "the Spire, zone %i",
    (zone) => {
      const room = facing(zone);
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
    },
  );
});
