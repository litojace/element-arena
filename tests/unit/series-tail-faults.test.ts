import { describe, expect, it } from "vitest";
import { posed, type Station } from "../../scripts/series/engine/tail-chain";
import { tailFaults } from "../../scripts/series/engine/tail-faults";

/** A straight tail, out to the side, as its drawing has it. */
const REST: readonly Station[] = Array.from({ length: 41 }, (_, i) => ({
  ...{ x: 2.2 * i, y: 0, half: 5, heading: 0 },
}));
/** Somebody flat on its belly: its picture laid over by so much. */
const FLAT = { under: 10, turn: 84 };

describe("the faults of a tail whose body is laid over", () => {
  it("finds none where it lies along the floor", () => {
    const lies = posed(REST, { bends: [-84, -84, -84] }, FLAT);
    expect(tailFaults(REST, lies, FLAT)).toEqual([]);
  });
  it("still finds one that goes through the floor", () => {
    const down = posed(
      REST,
      { bends: [-124, -124, -124] },
      { under: 90, turn: 84 },
    );
    expect(tailFaults(REST, down, FLAT).join()).toContain("through the ground");
  });
});

describe("the faults of a tail rolled up behind its back", () => {
  const faultsOf = (bends: number[], behindBack: boolean) =>
    tailFaults(
      REST,
      posed(REST, { bends }, { under: 200 }),
      { under: 200 },
      [],
      false,
      behindBack,
    ).join();
  it("finds its root and its feet's side hidden there", () => {
    const ROLLED = [70, 106, 136, 156, 168];
    expect(faultsOf(ROLLED, false)).toContain("its cut root shows");
    expect(faultsOf(ROLLED, true)).toBe("");
  });
  it("still finds one that comes out on the other side", () => {
    expect(faultsOf([170, 180, 180], true)).toContain("out on the other side");
  });
});
