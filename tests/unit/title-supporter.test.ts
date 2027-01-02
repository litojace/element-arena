import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import {
  TITLE_LOOK_COLORS,
  titleLook,
  titleTier,
} from "../../packages/shared/src/title-tier";
import { titleBadgeSrc } from "../../apps/client/src/titles/badge";
import { titleDesign } from "../../apps/client/src/titles/designs";
import { titleTag } from "../../apps/client/src/title-tag";

/**
 * A supporter's title (the Founder pack's; owner's pick, docs/founder/):
 * Legendary, but in its own colour with a wax seal and its heart at each
 * end, never the tier's gold and medal. The seal is drawn, so no font is asked
 * for a heart character (CLAUDE.md, no font fallback).
 */
const read = (f: string) =>
  readFileSync(new URL(`../../${f}`, import.meta.url), "utf8");

describe("a supporter's title", () => {
  it("the Founder title has the supporter look, other titles none", () => {
    expect(titleTier(FOUNDER_PACK.title)).toBe("legendary");
    expect(titleLook(FOUNDER_PACK.title)).toBe("supporter");
    expect(titleLook("Twice Mythic")).toBeUndefined();
    expect(titleLook(null)).toBeUndefined();
  });

  it("has its own wax seal at both ends, other Legendary titles the medal", () => {
    const tag = titleTag(FOUNDER_PACK.title, "#8c9bff");
    expect(tag).toContain('data-look="supporter"');
    const icon = `src="${titleBadgeSrc(FOUNDER_PACK.title)}"`;
    expect(tag.split(icon)).toHaveLength(3);
    expect(titleTier("Mythic Champion")).toBe("legendary");
    const other = titleTag("Mythic Champion", "#ffbf3c");
    expect(other).not.toContain("data-look");
    expect(other).not.toContain(icon);
  });

  it("falls back to the Founder colour, not the UI gold, with no colour", () => {
    expect(titleTag(FOUNDER_PACK.title, null)).toContain("--title:#8c9bff");
    expect(titleTag("Mythic Champion", null)).toContain("--title:#ffd65b");
  });

  it("paints in the Founder colour, never the tier's gold", () => {
    const { paint } = titleDesign(FOUNDER_PACK.title)!;
    expect(paint[2]).toBe(TITLE_LOOK_COLORS.supporter);
    expect(titleTag(FOUNDER_PACK.title, null)).toContain(`--deep:${paint[2]}`);
    expect(titleTag("Mythic Champion", null)).not.toContain("--deep:");
  });

  it("is stored in the Founder colour, the last migration to set it", () => {
    const dir = "supabase/migrations/";
    const last = readdirSync(new URL(`../../${dir}`, import.meta.url))
      .filter((f) => f.endsWith(".sql"))
      .sort()
      .map((f) => read(dir + f))
      .filter((sql) => /'Founder'/.test(sql) && /color/i.test(sql))
      .at(-1)!;
    expect(last).toMatch(/set color = '#8c9bff'/);
    const tokens = read("apps/client/src/themes/poster/tokens.css");
    expect(tokens).toContain("--founder: #8c9bff;");
  });
});
