import { describe, expect, it } from "vitest";
import { withoutLang } from "../../apps/client/src/language/change";

describe("changing language", () => {
  it("takes only ?lang= off the address, so the pick wins", () => {
    expect(withoutLang("https://game.test/?lang=vi")).toBe(
      "https://game.test/",
    );
    expect(withoutLang("https://game.test/?a=1&lang=vi&party=X#top")).toBe(
      "https://game.test/?a=1&party=X#top",
    );
    expect(withoutLang("https://game.test/")).toBe("https://game.test/");
  });
});
