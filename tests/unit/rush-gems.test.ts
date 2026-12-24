import { describe, expect, it } from "vitest";
import {
  drawCarriedGems,
  drawLyingGems,
} from "../../apps/client/src/battle/rush-gems";
import { stageGems } from "../../apps/client/src/story/stage-gems";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";

/** Sees every fighter: nobody here is in stealth. */
const ANYONE = { id: "me", allied: () => true };

/** The colors filled and the shapes drawn, for one gem on the court and two carried. */
function drawn(stageId?: string) {
  const calls: string[] = [];
  const g: any = new Proxy(
    {},
    {
      get: (_, name: string) => (first: unknown) => {
        if (name === "fillStyle")
          calls.push(`#${(first as number).toString(16)}`);
        else if (name !== "lineStyle") calls.push(name);
        return g;
      },
    },
  );
  const look = stageGems(stageId);
  drawLyingGems(g, [{ id: 1, x: 400, y: 300 }] as any, look, 0, true);
  const holder: any = { id: "a", character: "voltkit", statuses: [], gems: 2 };
  drawCarriedGems(g, ANYONE, holder, { x: 100, feetY: 100 }, look);
  return calls;
}

describe("Orb Rush's gems", () => {
  it("are the purple gems everywhere else", () => {
    const carried = ["#b06cff", "fillPoints", "strokePoints"];
    const match = drawn();
    expect(match).toEqual([
      ...["#c58cff", "fillCircle", "#b06cff", "fillPoints", "strokePoints"],
      ...carried,
      ...carried,
    ]);
    expect(drawn("c1-t1")).toEqual(match);
  });

  it("are Coral's pearls in the stage that gathers them, carried too", () => {
    const calls = drawn("c2-t2");
    expect(calls).not.toContain("#b06cff");
    expect(calls).not.toContain("fillPoints");
    // Its glow, one on the sand and two carried: five rounds each.
    expect(calls.filter((c) => c === "fillCircle")).toHaveLength(1 + 3 * 5);
  });

  it.each(["gem", "pearl"] as const)(
    "a carried %s stands clear of the next one",
    (look) => {
      const spans: { left: number; right: number }[] = [];
      const g: any = {
        fillStyle: () => g,
        lineStyle: () => g,
        strokePoints: () => g,
        fillCircle: (x: number, _y: number, r: number) => (
          spans.push({ left: x - r, right: x + r }),
          g
        ),
        fillPoints: (points: { x: number }[]) => {
          const xs = points.map((p) => p.x);
          spans.push({ left: Math.min(...xs), right: Math.max(...xs) });
          return g;
        },
      };
      const holder: any = { id: "a", character: "voltkit", statuses: [] };
      const at = { x: 100, feetY: 100 };
      drawCarriedGems(g, ANYONE, { ...holder, gems: 1 }, at, look);
      const shapes = spans.length;
      spans.length = 0;
      drawCarriedGems(g, ANYONE, { ...holder, gems: 6 }, at, look);
      const each = [0, 1, 2, 3, 4, 5].map((i) =>
        spans.slice(i * shapes, (i + 1) * shapes),
      );
      for (let i = 1; i < 6; i++)
        expect(
          Math.min(...each[i].map((s) => s.left)) -
            Math.max(...each[i - 1].map((s) => s.right)),
        ).toBeGreaterThan(0.4);
    },
  );

  it("look another way only in stages that have them", () => {
    for (const { stages } of STORY_CHAPTERS)
      for (const stage of stages)
        if (stageGems(stage.id) !== "gem")
          expect(stage.rules, stage.id).toContainEqual({
            kind: "mutator",
            id: "rush",
          });
  });
});
