import { describe, expect, it } from "vitest";
import { escape } from "../../apps/client/src/app/dom";

// escape() moved out of main.ts unchanged (docs/code-health-plan.md, step
// D6): the five characters markup needs safe, everything else as it was.
describe("escape", () => {
  it("makes the five markup characters safe", () => {
    expect(escape(`<b class="x">Tom & Jerry's</b>`)).toBe(
      "&lt;b class=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/b&gt;",
    );
  });
  it("escapes an ampersand once, even one already in an entity", () => {
    expect(escape("&amp;")).toBe("&amp;amp;");
  });
  it("leaves other text alone, letters of every language included", () => {
    for (const s of ["", "Voltkit", "Đấu tay đôi", "対戦", "¡Hola! 😺 `$1`"])
      expect(escape(s)).toBe(s);
  });
});
