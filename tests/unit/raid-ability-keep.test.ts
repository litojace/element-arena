import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RAID_ABILITY_KEEP,
  blankInput,
  packSnapshot,
  unpackSnapshot,
  type Fighter,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { createSpireArena } from "../../apps/server/src/spire";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid";

// Chestnut Mortar lands faster in PvP (0.45 s, 9 Dec 2026); raids and the
// Spire were tuned around 0.6 s and keep it (RAID_ABILITY_KEEP).
const MORTAR = "chestnut-mortar";
const mortarOf = (a: Arena, p: Fighter) =>
  a.kit(p).skills.find((s) => s.id === MORTAR)!;

/** Pyranda (with these rites) and a dummy, fighting. */
const seat = (a: Arena, rites: string[] = []) => {
  a.add("p0", "Pyranda", "pyranda");
  a.add("p1", "Dummy", "voltkit");
  a.configure?.(1);
  a.start();
  a.phase = "playing";
  const p = a.players.find((q) => q.id === "p0")!;
  p.rites = rites;
  Object.assign(p, { x: 500, y: 450, angle: 0 });
  p.lastInput = { ...blankInput(), aimX: 800, aimY: 450 };
  return p;
};
/** Cast the mortar as a press of its button does (through the kit). */
const landsAfter = (a: Arena, p: Fighter) => {
  const ability = mortarOf(a, p);
  a.cast(p, ability);
  const z = a.zones.find((z) => z.ability.id === MORTAR)!;
  return { delay: z.nextTick - a.time, z };
};

const rooms: [string, () => Arena][] = [
  ...RAID_BOSS_ORDER.map(
    (boss) =>
      [`raid ${boss}`, () => createRaidArena(`KEEP${boss}`, boss)] as [
        string,
        () => Arena,
      ],
  ),
  ...[1, 2, 3, 4, 5, 6, 7].map(
    (zone) =>
      [`Spire zone ${zone}`, () => createSpireArena(`KEEPS${zone}`, zone)] as [
        string,
        () => Arena,
      ],
  ),
];

describe("Chestnut Mortar's timing by mode", () => {
  it("lands 0.45 s after its mark in PvP", () => {
    const a = new Arena("KEEPPVP");
    const p = seat(a);
    expect(mortarOf(a, p)).toMatchObject({ tickDelay: 0.45, duration: 0.5 });
    expect(landsAfter(a, p).delay).toBeCloseTo(0.45, 5);
  });

  for (const [name, make] of rooms)
    it(`keeps 0.6 s in the ${name}, rites included`, () => {
      const a = make();
      const p = seat(a, ["pyranda-big-chestnut", "pyranda-rapid-fire"]);
      const m = mortarOf(a, p);
      expect(m).toMatchObject({
        ...RAID_ABILITY_KEEP[MORTAR],
        cooldown: 5.5,
      });
      expect(m.radius).toBeCloseTo(
        CHARACTERS.pyranda.skills.find((s) => s.id === MORTAR)!.radius * 1.25,
      );
      expect(landsAfter(a, p).delay).toBeCloseTo(0.6, 5);
    });

  it("is drawn with the timing its room plays", () => {
    for (const [a, want] of [
      [new Arena("KEEPWPVP"), 0.45],
      [createRaidArena("KEEPWRAID", "emberwing"), 0.6],
      [createSpireArena("KEEPWSPIRE", 3), 0.6],
    ] as [Arena, number][]) {
      const p = seat(a);
      landsAfter(a, p);
      for (const wire of [
        packSnapshot(a.snapshot()),
        packSnapshot(a.snapshot(), { compact: true, metaRev: 1 }),
      ]) {
        const z = unpackSnapshot(wire).zones.find(
          (z) => z.ability.id === MORTAR,
        )!;
        expect(z.ability.tickDelay).toBe(want);
      }
    }
  });
});
