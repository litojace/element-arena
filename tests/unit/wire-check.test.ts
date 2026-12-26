import { describe, expect, it } from "vitest";
import { packSnapshot, type Snapshot } from "@arena/shared";
import { runSkill } from "../../scripts/skill-sfx/skill-timing";
import { checkWire } from "../../scripts/skill-sfx/wire-check";

/** Thunderstorm, as the simulation has it: a zone, and its bolts. */
function storm() {
  const snaps: Snapshot[] = [];
  runSkill("voltkit", 3, "alone", undefined, (s) => snaps.push(s));
  return snaps;
}

describe("a sound render's snapshots", () => {
  it("are the wire's", () => {
    const wire = storm().map((s) => packSnapshot(s));
    expect(wire.some((s) => s.zones.length)).toBe(true);
    expect(() => checkWire(wire, "round.json")).not.toThrow();
  });
  it("are refused straight from the simulation, with file and place", () => {
    expect(() => checkWire(storm() as never, "round.json")).toThrow(
      /round\.json: snapshot \d+ has zones without an abilityId/,
    );
  });
});
