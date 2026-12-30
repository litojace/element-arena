import { describe, expect, it } from "vitest";
import {
  brokenRules,
  type Rule,
} from "../../scripts/series/engine/build-rules";
import type {
  ArmSeen,
  BuildSeen,
} from "../../scripts/series/engine/measure-build";

/** An arm and a body as check-build.mts measures one that is right. */
const ARM: ArmSeen = {
  ...{ arm: "armL", offJoint: 0, elbowOut: 0.6, sideLine: 1 },
  ...{ overFace: 0, overBody: 0 },
};
const BODY: BuildSeen = {
  ...{ who: "voltkit", facing: "right", x: 40, arms: [ARM], scarfOverBag: 0 },
  legs: { hipsApart: 0, soles: [0, 0.02] },
  shadow: { offFloor: 0, wide: 0.85 },
  lean: { way: "runs", toRight: 0.2 },
};
/** A moment ago: it goes to the right. */
const BEFORE = { ...BODY, x: 0 };
const arm = (wrong: Partial<ArmSeen>): Partial<BuildSeen> => ({
  arms: [{ ...ARM, ...wrong }],
});

describe("how a figure of the film is built", () => {
  it("says nothing of one that is right", () => {
    expect(brokenRules(BODY, { before: BEFORE })).toEqual([]);
  });
  it("goes by the way it runs, not the way it faces", () => {
    expect(
      brokenRules({ ...BODY, facing: "left" }, { before: BEFORE }),
    ).toEqual([]);
  });
  it("does not judge the lean of one that hardly moves", () => {
    const upright = { ...BODY, lean: { way: "runs", toRight: 0 } } as const;
    expect(brokenRules(upright, { before: { ...BODY, x: 38 } })).toEqual([]);
  });
  it("does not judge the lean of one going over from a run into a skid", () => {
    const going = { ...BODY, lean: { way: "skids", toRight: 0.07 } } as const;
    expect(brokenRules(going, { before: BEFORE })).toEqual([]);
  });
  it("does not judge the lean of a runner who stands still a moment later", () => {
    const upright = { ...BODY, lean: { way: "runs", toRight: 0 } } as const,
      stands = { ...BODY, x: 41, lean: undefined };
    expect(brokenRules(upright, { before: BEFORE, after: stands })).toEqual([]);
    expect(
      brokenRules(upright, { before: BEFORE, after: upright }),
    ).toHaveLength(1);
  });
  it("lets an arm that reaches onto a lid cover its body's side, not go inside", () => {
    const reaching = (elbowOut: number) =>
      brokenRules({
        ...BODY,
        ...arm({ reaches: true, elbowOut, sideLine: undefined }),
      }).map((it) => it.rule);
    expect(reaching(0.14)).toEqual([]);
    expect(reaching(0.11)).toEqual(["elbow outside"]);
  });
  it.each<[Rule, Partial<BuildSeen>]>([
    ["root on the joint", arm({ offJoint: 2 })],
    ["elbow outside", arm({ elbowOut: 0 })],
    ["upper arm under the torso", arm({ sideLine: 0 })],
    ["no arm over a face", arm({ overFace: 12 })],
    ["far arm behind its body", arm({ overBody: 12 })],
    ["bag over the scarf", { scarfOverBag: 40 }],
    ["hips level", { legs: { hipsApart: 2, soles: [] } }],
    ["soles flat", { legs: { soles: [0.3] } }],
    ["shadow on the floor", { shadow: { offFloor: 3, wide: 0.8 } }],
    ["shadow on the floor", { shadow: { offFloor: 0, wide: 1 } }],
    ["leans", { lean: { way: "runs", toRight: 0 } }],
    ["leans", { lean: { way: "skids", toRight: 0.2 } }],
  ])("%s: names that rule, and only that one", (rule, wrong) => {
    const lean = wrong.lean ?? BEFORE.lean,
      broken = brokenRules(
        { ...BODY, ...wrong },
        { before: { ...BEFORE, lean } },
      );
    expect(broken.map((it) => it.rule)).toEqual([rule]);
    expect(broken[0].what).toContain("voltkit");
  });
});
