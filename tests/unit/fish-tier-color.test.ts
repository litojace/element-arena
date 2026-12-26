import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { FISH_TIER_COLOR } from "../../apps/client/src/plaza/fish-tier-color";
import { TIER_COLORS } from "../../packages/shared/src/cosmetic-tier";
import { PLAZA_FISH_RARITY } from "../../packages/shared/src/plaza";

const css = (path: string) =>
  readFileSync(
    new URL(`../../apps/client/src/${path}`, import.meta.url),
    "utf8",
  );
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

it("the canvas's fish tiers are the Shop's colours, and Uncommon is the Fish book's", () => {
  expect(Object.keys(FISH_TIER_COLOR).sort()).toEqual(
    Object.keys(PLAZA_FISH_RARITY).sort(),
  );
  for (const t of ["common", "rare", "legendary"] as const) {
    expect(FISH_TIER_COLOR[t]).toBe(TIER_COLORS[t]);
    // ... which are ui/tokens.css's --r-*.
    expect(css("ui/tokens.css")).toContain(`--r-${t}: ${TIER_COLORS[t]};`);
  }
  // The Fish book's Uncommon (Poster) is the same green.
  expect(css("themes/poster/rarity.css")).toMatch(
    new RegExp(
      `\\[data-rarity="uncommon"\\] \\{\\s*--rar: ${FISH_TIER_COLOR.uncommon} !important;`,
    ),
  );
  // Between Common and Rare in lightness; ink on it at AA.
  const u = lum(FISH_TIER_COLOR.uncommon);
  expect(u).toBeLessThan(lum(FISH_TIER_COLOR.common));
  expect(u).toBeGreaterThan(lum(FISH_TIER_COLOR.rare));
  expect((u + 0.05) / (lum("#0d0d0f") + 0.05)).toBeGreaterThanOrEqual(4.5);
});
