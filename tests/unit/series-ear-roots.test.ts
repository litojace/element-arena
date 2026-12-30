import { describe, expect, it } from "vitest";
import { EAR_ROOTS } from "../../scripts/series/engine/ear-roots";

/** Everybody a film turns the ears of (`turned.ears`). Whoever is not known
 *  stops the shot: Coilemur, who listens in episode 3's shot 43, once did. */
describe("ears turned from the front", () => {
  it.each(["voltkit", "pyranda", "coilemur"] as const)(
    "knows where %s's bend",
    (who) => expect(EAR_ROOTS[who]).toBeDefined(),
  );
});
