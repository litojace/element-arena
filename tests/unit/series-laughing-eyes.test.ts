/** Eyes that are drawn shut (a laugh) and the blinks round them: their arcs are
 *  never turned over into a lid, neither by a blink nor by a change of face. */
import { describe, expect, it } from "vitest";
import type { MoveStage } from "../../apps/client/src/animation/champion-moves";
import type { FaceMark } from "../../scripts/series/engine/faces";
import { playedBy } from "../../scripts/series/engine/played-by";
import { FPS, type SceneScript } from "../../scripts/series/engine/scene";

/** So far shut, an eye is drawn as a lid (closed-lids.ts). */
const LID = 0.55;
/** What is seen of Voltkit's eyes in each picture of two seconds, once for each
 *  time it changes. */
function seen(marks: readonly FaceMark[], blink: (t: number) => number) {
  const script = {
    ...{ name: "laughs", seconds: 2, cast: ["voltkit"], camera: [] },
    ...{ lines: [], screams: [], faces: { voltkit: marks } },
  } as unknown as SceneScript;
  const pose = playedBy(script, {
    voltkit: (t) => ({
      ...{ facing: "right", mouth: "own" },
      act: (s) => s.shut(blink(t)),
    }),
  });
  const pictures = Array.from({ length: script.seconds * FPS }, (_, frame) => {
    let shut = 0;
    const { mood, act } = pose(frame / FPS, "voltkit");
    act({ shut: (k: number) => (shut = k) } as unknown as MoveStage);
    return shut > LID ? `${mood}, lid down` : mood;
  });
  return pictures.filter((it, i) => it !== pictures[i - 1]);
}
const never = () => 0;

describe("eyes that laugh", () => {
  it("don't blink", () => {
    const blinks = (t: number) => (Math.abs(t - 1) < 0.1 ? 1 : 0);
    expect(seen([{ from: 0, mood: "happy" }], blinks)).toEqual(["happy"]);
    expect(seen([{ from: 0, mood: "normal" }], blinks)).toContain(
      "normal, lid down",
    );
  });
  it("are what open eyes close into, and open from", () => {
    const laughs = [
      { from: 0, mood: "normal" },
      { from: 0.7, mood: "happy" },
      { from: 1.3, mood: "worried" },
    ] as const;
    expect(seen(laughs, never)).toEqual(["normal", "happy", "worried"]);
  });
  it("are no part of any other change, which has its lid", () => {
    const looks = [
      { from: 0, mood: "normal" },
      { from: 1, mood: "worried" },
    ] as const;
    expect(seen(looks, never)).toEqual([
      ...["normal", "normal, lid down"],
      ...["worried, lid down", "worried"],
    ]);
  });
});
