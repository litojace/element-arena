import { describe, expect, it } from "vitest";
import type { Snapshot } from "@arena/shared";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { prismCourt } from "../../apps/client/src/prismatail-controls";

/** Turn mirror and Look away belong to Prismell's atrium alone. */
const court = (raid: unknown) => prismCourt({ raid } as unknown as Snapshot);

describe("Prismell's two buttons", () => {
  it("show in Prismell's fight and on its Spire boss floor", () => {
    expect(court({ boss: "prismatail" })).toBe(true);
    expect(court({ boss: "prismatail", spire: { kind: "boss" } })).toBe(true);
  });
  it("show in no other boss's fight, no other Spire floor and no PvP match", () => {
    for (const boss of RAID_BOSS_ORDER.filter((b) => b !== "prismatail"))
      expect(court({ boss }), boss).toBe(false);
    for (const kind of ["wave", "elite"])
      expect(court({ boss: "prismatail", spire: { kind } }), kind).toBe(false);
    expect(court(undefined)).toBe(false);
  });
});
