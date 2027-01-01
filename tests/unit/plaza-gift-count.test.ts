import { describe, expect, it } from "vitest";
import { PLAZA_HTML } from "../../apps/client/src/plaza/plaza-markup.js";

describe("the Gift button before its count is known", () => {
  // The count comes with the day's progress, a moment after the Plaza opens
  // (or never, for a guest). Until then the red badge read "0".
  it("opens as an empty one, whose badge Poster hides", () => {
    const button = PLAZA_HTML.match(/<button[^>]*id="pz-treat"[^>]*>/)?.[0];
    expect(button).toMatch(/class="[^"]*\bempty\b[^"]*"/);
  });
});
