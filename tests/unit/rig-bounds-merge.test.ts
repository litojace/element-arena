import { describe, expect, it } from "vitest";
import { joinMeasured } from "../../scripts/rig-bounds/join";

const boxes = (n: number) => ({ down: { head: [n, n, 9, 9], tail: null } });

describe("joining two branches' rig boxes", () => {
  const ours = {
    prints: { a: "a-new", b: "b-old", c: "c-ours" },
    looks: { a: boxes(1), b: boxes(2), c: boxes(3) },
  };
  const theirs = {
    prints: { a: "a-old", b: "b-new", c: "c-theirs", d: "d" },
    looks: { a: boxes(4), b: boxes(5), c: boxes(6), d: boxes(7) },
  };
  it("takes each look whole from the side that measured the art as it is", () => {
    expect(
      joinMeasured({ a: "a-new", b: "b-new", c: "c-theirs", d: "d" }, [
        ours,
        theirs,
      ]),
    ).toEqual({
      prints: { a: "a-new", b: "b-new", c: "c-theirs", d: "d" },
      looks: { a: boxes(1), b: boxes(5), c: boxes(6), d: boxes(7) },
      stale: [],
    });
  });
  it("names a look neither side measured, and keeps its old fingerprint", () => {
    const { prints, stale } = joinMeasured({ c: "c-both", e: "e" }, [
      ours,
      theirs,
    ]);
    expect(stale).toEqual(["c", "e"]);
    expect(prints).toEqual({ c: "c-ours" });
  });
});
