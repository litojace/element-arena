import { describe, expect, it } from "vitest";
import { latestKept } from "../../apps/client/src/pets/latest-kept";

/** A cache whose keys say what is still kept. */
function cache(most: number) {
  const kept = new Set<string>();
  const use = latestKept(most, (key) => kept.delete(key));
  return {
    kept,
    want(pet: string, view: string) {
      use(pet, `${pet}:${view}`);
      kept.add(`${pet}:${view}`);
    },
  };
}

describe("latestKept", () => {
  it("looking through every pet keeps the last few, whole", () => {
    const { kept, want } = cache(4);
    for (let pet = 0; pet < 67; pet++)
      for (const view of ["front", "side", "back"]) want(`p${pet}`, view);
    expect([...kept]).toEqual(
      [63, 64, 65, 66].flatMap((p) =>
        ["front", "side", "back"].map((v) => `p${p}:${v}`),
      ),
    );
  });
  it("a pet wanted again stays, the one unused for longest goes", () => {
    const { kept, want } = cache(2);
    want("a", "front");
    want("b", "front");
    want("a", "front");
    want("c", "front");
    expect([...kept].sort()).toEqual(["a:front", "c:front"]);
  });
});
