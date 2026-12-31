import { describe, expect, it } from "vitest";
import { CHARACTERS } from "../../packages/shared/src/index";
import {
  escapeAim,
  followsStick,
  heldEscapeAim,
  movesCaster,
} from "../../apps/client/src/touch-escape-aim";

const skills = Object.values(CHARACTERS).flatMap((c) => c.skills);
const byName = (name: string) => {
  const a = skills.find((s) => s.name === name);
  if (!a) throw new Error(`no skill named ${name} in the roster`);
  return a;
};
const me = { x: 800, y: 450 };
const enemyRight = { x: 1100, y: 450 };
const stickLeft = { x: -1, y: 0 };
const stickRight = { x: 1, y: 0 };

describe("escapes on phones: which skills follow the stick", () => {
  it("every dash, rush, leap, blink and vault in the roster, and Lazy Swap", () => {
    const steered = skills
      .filter((a) => followsStick(a))
      .map((a) => a.name)
      .sort();
    expect(steered).toEqual(
      [
        "Burrow Rush",
        "Facet Guard",
        "Full Moon",
        "Landslide",
        "Lazy Swap",
        "Magma Leap",
        "Moon Hop",
        "River Dash",
        "Shell Ricochet",
      ].sort(),
    );
    expect(movesCaster(byName("Lazy Swap"))).toBe(false);
  });
  it("shots, zones and strikes keep the automatic aim", () => {
    for (const name of ["Static Lance", "Lightning Rod", "Mind Maze"])
      expect(
        escapeAim(byName(name), me, stickLeft, enemyRight),
        name,
      ).toBeUndefined();
  });
});

describe("escapes on phones: where they go", () => {
  for (const name of [
    "River Dash",
    "Moon Hop",
    "Magma Leap",
    "Facet Guard",
    "Burrow Rush",
  ])
    it(`${name}: the stick held away from the enemy escapes that way`, () => {
      const a = byName(name);
      const at = escapeAim(a, me, stickLeft, enemyRight)!;
      expect(at.x).toBeLessThan(me.x);
      expect(at.y).toBeCloseTo(me.y);
      const reach = a.kind === "counter" ? a.lunge! : a.range;
      expect(me.x - at.x).toBeCloseTo(reach);
    });
  it("the stick toward or across the enemy, or at rest: the automatic aim", () => {
    const hop = byName("Moon Hop");
    expect(escapeAim(hop, me, stickRight, enemyRight)).toBeUndefined();
    expect(escapeAim(hop, me, { x: 0, y: 1 }, enemyRight)).toBeUndefined();
    expect(escapeAim(hop, me, { x: 0, y: 0 }, enemyRight)).toBeUndefined();
    // A barely pushed stick is not a choice.
    expect(escapeAim(hop, me, { x: -0.1, y: 0 }, enemyRight)).toBeUndefined();
  });
  /** The stick this many degrees off the way to the enemy, to either side. */
  const off = (deg: number) =>
    [1, -1].map((side) => ({
      x: Math.cos((deg * Math.PI) / 180),
      y: side * Math.sin((deg * Math.PI) / 180),
    }));
  it("an attack stepping back at a slant still goes to the enemy", () => {
    for (const name of [
      "Moon Hop",
      "Magma Leap",
      "River Dash",
      "Shell Ricochet",
      "Burrow Rush",
    ]) {
      const a = byName(name);
      for (const deg of [95, 115, 135])
        for (const stick of off(deg))
          expect(
            escapeAim(a, me, stick, enemyRight),
            `${name} ${deg}`,
          ).toBeUndefined();
      for (const deg of [145, 180])
        for (const stick of off(deg))
          expect(
            escapeAim(a, me, stick, enemyRight)!.x,
            `${name} ${deg}`,
          ).toBeLessThan(me.x);
    }
  });
  it("what does no damage escapes on any push away", () => {
    for (const stick of off(100))
      expect(
        escapeAim(byName("Facet Guard"), me, stick, enemyRight),
      ).toBeDefined();
  });
  it("an ultimate goes to the enemy, whatever the stick says", () => {
    for (const name of ["Full Moon", "Landslide"]) {
      expect(
        escapeAim(byName(name), me, stickLeft, enemyRight, [], true),
        name,
      ).toBeUndefined();
      // Nobody in sight: it goes where the stick says.
      expect(
        escapeAim(byName(name), me, stickLeft, undefined, [], true)!.x,
        name,
      ).toBeLessThan(me.x);
    }
  });
  it("with no enemy to aim at, any push steers", () => {
    const at = escapeAim(byName("River Dash"), me, stickRight, undefined)!;
    expect(at.x).toBeGreaterThan(me.x);
  });
  it("Lazy Swap goes to the own seedling the stick points at, within reach", () => {
    const swap = byName("Lazy Swap");
    const behind = { x: me.x - 300, y: me.y + 40 };
    const aside = { x: me.x, y: me.y + 300 };
    const far = { x: me.x - swap.range - 50, y: me.y };
    expect(
      escapeAim(swap, me, stickLeft, enemyRight, [aside, far, behind]),
    ).toEqual(behind);
    // No seedling that way: the automatic aim (the enemy).
    expect(
      escapeAim(swap, me, stickLeft, enemyRight, [aside, far]),
    ).toBeUndefined();
    // Toward the enemy: the automatic aim even with a seedling there.
    expect(
      escapeAim(swap, me, stickRight, enemyRight, [{ x: me.x + 200, y: me.y }]),
    ).toBeUndefined();
  });
});

describe("escapes on phones: the aim while the cast can still read it", () => {
  const at = escapeAim(byName("Moon Hop"), me, stickLeft, enemyRight)!,
    hop = { from: me, at },
    /** The way it aims, standing at `x`, `y` (degrees). */
    way = (x: number, y = me.y) => {
      const aim = heldEscapeAim(hop, { x, y });
      return Math.abs(
        Math.round((Math.atan2(aim.y - y, aim.x - x) * 180) / Math.PI),
      );
    };
  it("its spot, all the way there", () => {
    for (const x of [me.x, me.x - 100, at.x + 30])
      expect(heldEscapeAim(hop, { x, y: me.y })).toBe(at);
  });
  it("back to the enemy's side once it stands there, never at its own feet", () => {
    // A little short of the spot, on it, beside it and past it.
    for (const x of [at.x + 6, at.x, at.x - 6, at.x - 40])
      expect(way(x), `${x}`).toBe(0);
    expect(way(at.x, at.y + 5)).toBe(0);
  });
  it("a cast the server does late still goes that way, a step short at most", () => {
    const late = heldEscapeAim(hop, at);
    expect(late.y).toBeCloseTo(me.y);
    expect(late.x).toBeLessThan(me.x);
    expect(late.x - at.x).toBeLessThanOrEqual(24);
  });
});
