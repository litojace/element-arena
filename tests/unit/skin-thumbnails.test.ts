import { describe, expect, it } from "vitest";
import {
  originalThumbnail,
  skinThumbnail,
} from "../../apps/client/src/skin-thumbnails";
import {
  rosterLookPreview,
  rosterMarkup,
  rosterView,
} from "../../apps/client/src/screens/roster-view";

// A fighter's Original look sits beside its skins (Roster → Skins and its
// preview, the Wardrobe): drawn in the fighter's portrait frame it stood
// about 1.4× larger than they did, and its preview cut off its ears
// (owner, 3 Dec 2026). So it is the same picture as a skin's thumbnail.
const viewBox = (img: string) => {
  const src = decodeURIComponent(
    img.match(/src="data:image\/svg\+xml,([^"]+)"/)![1],
  );
  return src.match(/<svg [^>]*viewBox="([^"]+)"/)![1];
};

describe("the Original look beside the skins", () => {
  it("is drawn in the skins' frame, as the same kind of picture", () => {
    const original = originalThumbnail("tidefin");
    const skin = skinThumbnail(
      "tidefin-coastal-courier",
      "tidefin",
      1,
      "roster-look",
    );
    expect(viewBox(original)).toBe(viewBox(skin));
    const attrs = (img: string) =>
      img.replace(/ (src|data-thumb|data-thumb-slot)="[^"]*"/g, "");
    expect(attrs(original)).toBe(attrs(skin));
    expect(original).toContain('data-thumb="look:tidefin"');
    // Its SVG, never measured for a bitmap (originalThumbnail).
    expect(original).not.toContain("data-thumb-slot");
  });

  it("leads the Roster's looks and fills their preview as a skin does", () => {
    const html = rosterMarkup(
      rosterView("tidefin", { mode: "detail", tab: "skins" }),
      {
        playing: "tidefin",
        matches: () => 0,
        owned: [],
        looks: {},
      } as never,
    );
    const tiles = html.match(
      /<span class="roster-look-art">[\s\S]*?<\/span>/g,
    )!;
    expect(tiles[0]).toContain('data-thumb="look:tidefin"');
    for (const t of tiles)
      expect(t).toMatch(
        /^<span class="roster-look-art"><img class="skin-thumb"/,
      );
    const preview = rosterLookPreview("tidefin", "original", {
      owned: [],
      looks: {},
    });
    expect((preview!.art as { html: string }).html).toMatch(
      /^<img class="skin-thumb"[^>]*data-thumb="look:tidefin"/,
    );
  });
});
