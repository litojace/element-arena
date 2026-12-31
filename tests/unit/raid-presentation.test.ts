import { expect, it } from "vitest";
import { RaidArena } from "../../apps/server/src/raid";
import {
  cueWarning,
  raidCue,
  raidGoals,
  raidRewardProgress,
} from "../../apps/client/src/raid-presentation";
import type { RaidWarning } from "../../packages/shared/src/raid";
const setup = () => {
  const a = new RaidArena("UI");
  a.add("hero", "<Hero>");
  a.start();
  a.phase = "playing";
  return a;
};
it("shows personal charge guidance and changes to the dodge cue at lock time", () => {
  const a = setup();
  a.raid.warnings = [
    {
      id: 1,
      kind: "charge",
      x: 0,
      y: 0,
      tx: 100,
      ty: 100,
      radius: 80,
      at: 1.7,
      lockAt: 1,
      targetId: "hero",
      teach: true,
    },
  ];
  expect(raidCue(a.snapshot(), "hero")).toContain("You're targeted — lead");
  a.time = 1;
  expect(raidCue(a.snapshot(), "hero")).toContain("locked — clear");
});
it("with overlapping attacks, calls out the one aimed at me, else the soonest", () => {
  const a = setup();
  a.add("ally", "Ally");
  const w = (
    id: number,
    kind: RaidWarning["kind"],
    at: number,
    targetId?: string,
  ) =>
    ({
      id,
      kind,
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      radius: 90,
      at,
      targetId,
    }) as RaidWarning;
  a.raid.warnings = [
    w(1, "debris", 2),
    w(2, "volley", 3, "hero"),
    w(3, "eruption", 1.5, "ally"),
  ];
  expect(cueWarning(a.snapshot(), "hero")?.id).toBe(2);
  expect(cueWarning(a.snapshot(), "ally")?.id).toBe(3);
  expect(cueWarning(a.snapshot(), "nobody")?.id).toBe(3);
  a.raid.warnings = [];
  expect(cueWarning(a.snapshot(), "hero")).toBeUndefined();
});
it("announces the soft enrage for a few seconds", () => {
  const a = setup();
  a.raid.enrage = 1;
  a.raid.enrageAt = a.time;
  expect(raidCue(a.snapshot(), "hero")).toContain("grows furious");
  a.raid.enrageAt = a.time - 5;
  expect(raidCue(a.snapshot(), "hero")).not.toContain("furious");
});
it("uses saved reward counts and handles unavailable progress without inventing unlocks", () => {
  expect(raidRewardProgress(null)).toContain("check your progress");
  const p = {
    clears: 4,
    highestPeril: 2,
    bestSeconds: 250,
    titles: [],
    cosmetics: [],
  };
  expect(raidRewardProgress(p)).toContain("4/5 clears");
  expect(raidRewardProgress({ ...p, clears: 5 })).toContain(
    "Living Cragstone title",
  );
  expect(raidRewardProgress({ ...p, clears: 5 })).toContain("5/10 clears");
  // Three clears already earned Mountain Conqueror; next is a no-downs clear.
  expect(raidRewardProgress({ ...p, clears: 10 })).toContain("Mountain aura");
});

it("never prints NaN for a boss record that lacks a count (audit D15)", () => {
  // An older save: the boss's record has no clears or peril, and no total.
  const p = {
    clears: undefined,
    highestPeril: undefined,
    bestSeconds: 0,
    titles: [],
    cosmetics: [],
    bosses: { tidewyrm: {} },
  } as unknown as Parameters<typeof raidGoals>[0];
  for (const boss of ["grumblecrag", "tidewyrm", "gloomshade"] as const)
    for (const g of raidGoals(p, boss)) {
      expect(g.text, `${boss} ${g.id}`).not.toMatch(/NaN|undefined/);
      expect(Number.isFinite(g.value), `${boss} ${g.id}`).toBe(true);
    }
  expect(
    raidGoals(p, "tidewyrm")
      .map((g) => g.text)
      .join(" "),
  ).toMatch(/0\/\d+ clears/);
});
