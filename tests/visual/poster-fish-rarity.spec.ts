import { expect, test, type Page } from "@playwright/test";
import { openPlaza, settle, snap } from "./helpers";
import { onPlayersLook } from "./players-look";
import { ISLAND, setInsets } from "./ui-measure";
import { PLAZA_FISH } from "../../packages/shared/src/plaza";

// The Plaza's fish in Poster (themes/poster/rarity.css): the Fish book and
// the card a catch pops up wear the Shop's and the titles' rarity colours
// (ui/tokens.css --r-*), plus the fish's own Uncommon, a green between
// Common and Rare. The colour is on the edge and a diamond mark; the
// rarity's word is cream (coordinator for the owner, 28 Nov 2026).
onPlayersLook();
const TIERS = ["common", "uncommon", "rare", "legendary"] as const;
const TOKEN: Record<string, string | null> = {
  common: "--r-common",
  uncommon: null,
  rare: "--r-rare",
  legendary: "--r-legendary",
};
const PAPER = "rgb(244, 234, 213)";
const INK = [13, 13, 15];

const rgb = (s: string) =>
  s
    .match(/[\d.]+/g)!
    .slice(0, 3)
    .map(Number);
const lum = ([r, g, b]: number[]) => {
  const f = (c: number) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/** The Shop's colours, as the page resolves them. */
const tokens = (page: Page) =>
  page.evaluate(() => {
    const out: Record<string, string> = {};
    const probe = document.createElement("i");
    document.querySelector(".plaza-layer")!.append(probe);
    for (const t of ["--r-common", "--r-rare", "--r-legendary"]) {
      probe.style.color = `var(${t})`;
      out[t] = getComputedStyle(probe).color;
    }
    probe.remove();
    return out;
  });

/** What a fish's tier paints: the edge, the mark, the word. */
const paints = (page: Page, sel: string) =>
  page.evaluate((sel) => {
    return [...document.querySelectorAll<HTMLElement>(sel)].map((el) => {
      const cs = getComputedStyle(el);
      const word = el.querySelector<HTMLElement>(".rar, .meta i")!;
      // The edge is the thick one: on top in the book and on the catch
      // card, on the left while fishing (plaza.css).
      const edge =
        parseFloat(cs.borderLeftWidth) >= 3
          ? cs.borderLeftColor
          : cs.borderTopColor;
      return {
        tier: el.dataset.rarity!,
        edge,
        edgeWidth: Math.max(
          parseFloat(cs.borderTopWidth),
          parseFloat(cs.borderLeftWidth),
        ),
        mark: getComputedStyle(word, "::before").backgroundColor,
        markSize: parseFloat(getComputedStyle(word, "::before").width),
        word: getComputedStyle(word).color,
      };
    });
  }, sel);

function check(
  rows: Awaited<ReturnType<typeof paints>>,
  shop: Record<string, string>,
) {
  const by = new Map(rows.map((r) => [r.tier, r]));
  for (const t of TIERS) {
    const r = by.get(t)!;
    expect(r, `a ${t} fish`).toBeTruthy();
    // One colour per tier, on the edge and the mark alike.
    expect(r.mark, `${t}: mark and edge`).toBe(r.edge);
    expect(r.edgeWidth, `${t}: edge`).toBeGreaterThanOrEqual(3);
    expect(r.markSize, `${t}: mark`).toBeGreaterThan(4);
    if (TOKEN[t])
      expect(r.edge, `${t}: the Shop's colour`).toBe(shop[TOKEN[t]!]);
    // The word is cream, never the tier's colour.
    expect(r.word, `${t}: word`).toBe(PAPER);
    // Ink set on the colour reads at AA.
    expect(
      contrast(rgb(r.edge), INK),
      `${t}: ink on its colour`,
    ).toBeGreaterThanOrEqual(4.5);
  }
  // Uncommon is its own colour, between Common and Rare in lightness.
  const u = by.get("uncommon")!.edge;
  for (const t of ["common", "rare", "legendary"])
    expect(u, `uncommon vs ${t}`).not.toBe(by.get(t)!.edge);
  const L = (t: string) => lum(rgb(by.get(t)!.edge));
  expect(L("uncommon")).toBeLessThan(L("common"));
  expect(L("uncommon")).toBeGreaterThan(L("rare"));
}

for (const size of [
  { width: 667, height: 375, inset: null, phone: true },
  { width: 852, height: 393, inset: ISLAND, phone: true },
  { width: 1440, height: 900, inset: null, phone: false },
]) {
  const name = `${size.width}x${size.height}${size.inset ? "-island" : ""}`;
  test(`fish wear the Shop's rarity colours in the Fish book and on the catch card at ${name}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(10_000);
      const errors = await openPlaza(page);
      if (size.inset) await setInsets(page, size.inset);
      const shop = await tokens(page);

      // The Fish book (B), every fish in it, caught or not.
      await page.locator(".plaza-layer").focus();
      await page.keyboard.press("b");
      await expect(page.locator("#pz-fishbook")).toBeVisible();
      await settle(page);
      const book = await paints(page, "#pz-fishbook-list .pz-fish");
      expect(book).toHaveLength(PLAZA_FISH.length);
      check(book, shop);
      await snap(page, info, `fish-rarity-book-${name}`);
      await page.click('[data-fb="close"]');
      await expect(page.locator("#pz-fishbook")).toBeHidden();

      // The catch card, one of each tier, from the client's own markup
      // (plaza-fishing.ts catchCard, the module the page loaded).
      const url = await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .map((e) => e.name)
          .find((n) => n.includes("/apps/client/src/plaza/plaza-fishing.ts"))!,
      );
      expect(url, "plaza-fishing.ts loaded").toBeTruthy();
      const picks = TIERS.map((t) => PLAZA_FISH.find((f) => f.rarity === t)!);
      for (const [i, f] of picks.entries()) {
        await page.evaluate(
          async ([url, f, first]) => {
            const { catchCard } = await import(url as string);
            const card = document.getElementById("pz-catch")!;
            card.innerHTML = catchCard(f, first);
            card.hidden = false;
          },
          [url, f, i === 0] as const,
        );
        await settle(page);
        check(
          [
            ...(await paints(page, "#pz-catch .pz-catch-card")),
            // Only this tier is on screen; the others come from the book.
            ...book.filter((r) => r.tier !== f.rarity),
          ],
          shop,
        );
        if (f.rarity === "uncommon")
          await snap(page, info, `fish-rarity-catch-${name}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
