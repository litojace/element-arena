import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  COIN_PACKS,
  SANDBOX_PACKS_A_DAY,
} from "../../packages/shared/src/coin-packs";
import { decodePng } from "../visual/png";
import { US_PRICES } from "../visual/coin-fakes";

// What the owner pastes into App Store Connect for the coin packs
// (docs/coin-packs-owner-steps.md): the numbers the game pays, inside the
// limits Apple states (In-App Purchase information, read 26 Dec 2026).
const page = readFileSync("docs/coin-packs-owner-steps.md", "utf8");
const said = (n: number) => n.toLocaleString("en-US");
const sections = page
  .split(/^### /m)
  .slice(1)
  .map((s) => s.split(/^## /m)[0]);
const block = (section: string, kind: string) =>
  section.match(new RegExp("```" + kind + "\\n([\\s\\S]*?)\\n```"))?.[1] ?? "";

describe("the owner's steps for the five packs", () => {
  it("has one section a pack, in the game's order", () => {
    expect(sections.map((s) => block(s, "product"))).toEqual(
      COIN_PACKS.map((p) => p.productId),
    );
  });
  it.each(COIN_PACKS.map((pack, i) => ({ ...pack, i })))(
    "$productId: its coins, its price, Apple's limits",
    ({ i, coins, base, bonus }) => {
      const s = sections[i];
      expect(s).toContain(`Giá: **${US_PRICES[i]}** (United States)`);
      expect(block(s, "name")).toBe(`${said(coins)} Coins`);
      expect(block(s, "description")).toBe(
        `${said(coins)} coins to spend in the in-game Shop.`,
      );
      const notes = block(s, "notes");
      expect(notes).toContain(`${said(coins)} in-game coins`);
      if (bonus)
        expect(notes).toContain(
          `shows ${said(base)} coins and a +${said(bonus)} bonus: ${said(coins)} together`,
        );
      expect(notes).toContain(`up to ${SANDBOX_PACKS_A_DAY} packs a day`);

      for (const [kind, least, most] of [
        ["reference", 1, 64],
        ["product", 1, 100],
        ["name", 2, 30],
        ["description", 1, 45],
        ["notes", 1, 4000],
      ] as const) {
        const { length } = block(s, kind);
        expect(length, kind).toBeGreaterThanOrEqual(least);
        expect(length, kind).toBeLessThanOrEqual(most);
      }
    },
  );
  it("the countries left out add up to the number to look for", () => {
    const list = page.split("## Các nước bỏ chọn (33)")[1].split("\n## ")[0];
    const counts = [...list.matchAll(/\((\d+)\):\*\*/g)].map((m) => +m[1]);
    expect(counts.reduce((a, b) => a + b)).toBe(33);
    expect(page).toContain(`**${175 - 33} of 175**`);
  });
});

it.each(["2868x1320", "2688x1242"])(
  "the review picture is an RGB PNG of %s, a size Apple takes",
  (size) => {
    const png = readFileSync(
      `docs/coin-packs/iap-review/coins-iap-${size}.png`,
    );
    expect(png[25], "colour type: RGB, no alpha").toBe(2);
    const { width, height } = decodePng(png);
    expect(`${width}x${height}`).toBe(size);
  },
);
