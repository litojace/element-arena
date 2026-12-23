import { expect, it } from "vitest";
import { entranceFlourish } from "../../apps/client/src/skins/tier-fx";

it("entrances gain shockwaves, a light pillar and prismatic sparks by tier", () => {
  const burst = (id: string) => {
    const shapes: string[] = [];
    entranceFlourish((p) => shapes.push(p.shape), id, 0, 0, 1);
    return shapes;
  };
  expect(burst("candy-entrance")).toEqual([]); // rare: its own burst only
  expect(burst("winter-entrance")).toContain("shock"); // epic
  expect(burst("winter-entrance")).not.toContain("beam");
  expect(burst("galaxy-entrance")).toContain("beam"); // mythic
  expect(burst("galaxy-entrance").filter((s) => s === "shock")).toHaveLength(3);
});
