import { describe, expect, it, vi } from "vitest";
import { acted } from "../../scripts/series/engine/acted";
import {
  bonesTo,
  boneEnd,
  foldedBack,
} from "../../scripts/series/engine/reach";
import { REACH } from "../../scripts/series/engine/legs";
import {
  FIGURE_MIDDLE,
  FLOOR_UNDER,
  FOOT,
  SHEET,
} from "../../scripts/series/episodes/ep3/cast/figure-sheet";
import {
  FOOT as SOLE,
  lowestOf,
  toesEnd,
} from "../../scripts/series/props/foot";
import { actSeated } from "../../scripts/series/episodes/ep3/cast/sits-down";
import {
  comeBy,
  crawling,
  limbsAt,
  type Pull,
} from "../../scripts/series/episodes/ep3/clips/crawl";

/** (The studio, and all that draws, need a browser: only its measures count.) */
vi.hoisted(() => vi.stubGlobal("Path2D", class {}));
vi.mock("phaser", () => ({ default: {} }));
vi.mock("../../scripts/series/engine/studio", () => ({
  ...{ BODY_ART_IN_RIG: 0.5, RIG_TALL: 85 },
}));
vi.mock("../../scripts/series/episodes/ep3/props/near-arm-over", () => ({
  nearArmOver: () => {},
}));
vi.mock("../../scripts/series/episodes/ep3/props/raised-head", () => ({
  ...{ HEAD_PARTS: [], raisedHead: () => () => {} },
}));

const PULLS: readonly Pull[] = [
  { at: 1, long: 0.4, brings: 0.08 },
  { at: 1.7, long: 0.4, brings: 0.08 },
  { at: 2.4, long: 0.4, brings: 0.05 },
];
const MOMENTS = Array.from({ length: 121 }, (_, i) => i / 40);

const RIG = 85,
  /** Half as thick as a mitt is. */
  MITT = 3.6;
/** How high over the floor a spot of a figure's own sheet is, in rig units. */
function overFloor(
  { tilt = 0, up }: { tilt?: number; up: number },
  { x, y }: { x: number; y: number },
) {
  const turn = (tilt * Math.PI) / 180,
    middle = FIGURE_MIDDLE * RIG;
  return up * RIG + middle - x * Math.sin(turn) - (y + middle) * Math.cos(turn);
}

describe("episode 3: whoever sits or crawls is on the floor", () => {
  it.each(["pyranda", "voltkit", "mossloth"] as const)(
    "%s sits: its place alone brings its body down",
    (id) => {
      const down = (sits: number) => acted(actSeated({ id, sits }), "right").y;
      expect(down(0)).toBe(0);
      expect(down(0.5)).toBeGreaterThan(1);
      expect(down(1)).toBeGreaterThan(3);
    },
  );
  it("a foot stretched out behind it has no notch at its instep", () => {
    for (const t of MOMENTS)
      for (const leg of crawling(t, PULLS).legs!) expect(leg.instep).toBe(true);
    // What fills it out ends in the foot's own toes.
    const { at, round } = toesEnd({ x: 0, y: 0, turn: 0, toes: 1 }, 0);
    expect(at.x + round).toBeCloseTo(SOLE.half + 3);
    expect(at.y + round).toBeLessThanOrEqual(SOLE.deep);
  });
  it("a mitt or knee that is down stays on its spot of the floor", () => {
    for (const turn of [0, 1] as const)
      MOMENTS.slice(1).forEach((t, i) => {
        const [was, is] = [MOMENTS[i], t].map((at) => ({
          ...limbsAt(at, PULLS, turn),
          come: comeBy(at, PULLS),
        }));
        if (was.lifted || is.lifted) return;
        expect(is.ahead + is.come).toBeCloseTo(was.ahead + was.come, 6);
      });
  });
  it("never lifts both pairs at once", () => {
    for (const t of MOMENTS)
      expect(
        limbsAt(t, PULLS, 0).lifted * limbsAt(t, PULLS, 1).lifted,
      ).toBeCloseTo(0, 2);
  });
  it("crawls with the near mitt and the far knee together", () => {
    const lifted = (t: number) => {
        const crawls = crawling(t, PULLS),
          onIt = (x: number, y: number) => overFloor(crawls, { x, y });
        return {
          mitts: crawls.arms!.map(({ rests }) =>
            onIt(
              ((rests!.on[0] - FOOT.x) * RIG) / SHEET.dense,
              ((rests!.on[1] - FOOT.y) * RIG) / SHEET.dense,
            ),
          ),
          feet: crawls.legs!.map(
            ({ foot, sole = 0 }) =>
              onIt(foot.x, foot.y) -
              lowestOf(sole + (crawls.tilt! * Math.PI) / 180) / 2,
          ),
        };
      },
      [down, goes] = [0, 0.8].map(lifted),
      moves = (key: "mitts" | "feet") =>
        goes[key].map((over, i) => over - down[key][i] > 1);
    expect(moves("mitts")).toEqual([false, true]);
    expect(moves("feet")).toEqual([true, false]);
    expect(goes.mitts[0]).toBeCloseTo(down.mitts[0], 6);
    expect(goes.feet[1]).toBeCloseTo(down.feet[1], 6);
    // Each mitt is on the floor that is seen with its own edge.
    for (const over of down.mitts)
      expect(Math.abs(over + FLOOR_UNDER - MITT)).toBeLessThan(1);
  });
  it("a leg never comes off its body: it reaches its foot from one hip", () => {
    const hips = new Set<string>();
    for (const t of MOMENTS)
      for (const { leg, hip, foot, gives = 0 } of crawling(t, PULLS).legs!) {
        hips.add(`${leg} ${hip.x} ${hip.y}`);
        expect(Math.hypot(foot.x - hip.x, foot.y - hip.y)).toBeLessThan(
          REACH * (1 + gives),
        );
      }
    expect(hips.size).toBe(2);
  });
  it("an elbow folded back still brings the paw to its spot", () => {
    const long = { upper: 16, fore: 16 },
      on = { lean: 0.3, out: 1 } as const,
      [from, spot] = [
        { x: 0, y: 0 },
        { x: 6, y: 25 },
      ],
      { bones } = foldedBack(from, spot, bonesTo(from, spot, long, on), on),
      elbow = boneEnd(from, bones.upper, long.upper, on),
      paw = boneEnd(elbow, bones.fore, long.fore, on);
    expect(paw.x).toBeCloseTo(spot.x);
    expect(paw.y).toBeCloseTo(spot.y);
  });
  it("shows a crawler's near leg alone, both still told", () => {
    const { farLegHidden, legs } = crawling(0.4, []);
    expect(farLegHidden).toBe(true);
    expect(legs).toHaveLength(2);
  });
});
