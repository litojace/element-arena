import { describe, expect, it } from "vitest";
import { acceptedAs } from "../../scripts/series/engine/build-accepted";
import type { Broken } from "../../scripts/series/engine/build-rules";
import { BUILD_ACCEPTED } from "../../scripts/series/episodes/ep1/build-accepted";

const found = (wrong: Partial<NonNullable<Broken["by"]>> = {}): Broken => ({
  ...{ rule: "elbow outside", what: "" },
  by: { who: "voltkit", arm: "armL", much: 0.1, ...wrong },
});
const stands = (broken: Broken, t?: number) =>
  !!acceptedAs(broken, t, BUILD_ACCEPTED);

describe("what the build check lets stand in episode 1", () => {
  it("is Voltkit's left elbow while his other paw is held out", () => {
    expect(stands(found(), 41.46667)).toBe(true);
  });
  it("is nothing less, nobody else's, no other arm, rule or time", () => {
    expect(stands(found({ much: 0.09 }), 41.46667)).toBe(false);
    expect(stands(found({ who: "pyranda" }), 41.46667)).toBe(false);
    expect(stands(found({ arm: "armR" }), 41.46667)).toBe(false);
    expect(
      stands({ ...found(), rule: "upper arm under the torso" }, 41.46667),
    ).toBe(false);
    expect(stands(found(), 40.7)).toBe(false);
    expect(stands(found(), 45)).toBe(false);
    expect(stands(found())).toBe(false);
  });
});
