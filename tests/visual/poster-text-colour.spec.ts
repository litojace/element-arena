import { expect, test, type Page } from "@playwright/test";
import { hubMenu, openHub, skipTour, snap } from "./helpers";
import { onPlayersLook } from "./players-look";

// In the look players have (players-look.ts).
onPlayersLook();

// Text colour (owner, 28-29 Nov 2026: "more colour in text than plain
// cream, above all what needs the player's attention"; they chose the
// light version). Five meanings, as tokens (themes/poster/tokens.css,
// --tx-*): coins gold, urgent red, done/online green, new violet, time and
// XP blue, each with a darker twin for cream cards. docs/ui-themes.md,
// "Text colour". tests/visual/poster-contrast.spec.ts measures every word
// on the Lobby and the hub's screens against the pixels under it; this
// spec holds the palette to AA and checks each meaning lands where it
// belongs.

const MEANINGS = ["coin", "hot", "ok", "new", "time"] as const;

/** Every colour in the page resolved to RGB through a canvas: Poster's
 * computed colours can come back as oklch(). */
const resolver = () => {
  const ctx = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  })!;
  return (css: string) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
  };
};

const tokens = (page: Page) =>
  page.evaluate(
    ([meanings, resolve]) => {
      const rgb = new Function(`return (${resolve})`)()();
      const root = getComputedStyle(document.documentElement);
      const v = (name: string) => rgb(root.getPropertyValue(name).trim());
      const out: Record<string, number[]> = {
        ink: v("--ink"),
        ink3: v("--ink-3"),
        paper: v("--paper"),
      };
      for (const m of meanings as string[]) {
        out[m] = v(`--tx-${m}`);
        out[`${m}-paper`] = v(`--tx-${m}-paper`);
      }
      return out;
    },
    [MEANINGS as unknown as string[], resolver.toString()] as const,
  );

const lum = (c: number[]) => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
const ratio = (a: number[], b: number[]) => {
  const [l1, l2] = [lum(a), lum(b)];
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

test("Poster's text colours: AA on ink and, as their twins, on cream; each where it means something", async ({
  browser,
}, info) => {
  test.setTimeout(150_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await skipTour(page);
    await openHub(page);
    expect(await page.evaluate(() => document.documentElement.dataset.ui)).toBe(
      "poster",
    );

    // The palette: every meaning reads at 4.5:1 or more on the lightest
    // panel ink, and its twin at 4.5:1 or more on the cream paper.
    const t = await tokens(page);
    for (const m of MEANINGS) {
      expect(
        ratio(t[m], t.ink3),
        `--tx-${m} on --ink-3`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        ratio(t[`${m}-paper`], t.paper),
        `--tx-${m}-paper on --paper`,
      ).toBeGreaterThanOrEqual(4.5);
    }
    // Five distinct meanings, not one colour twice.
    expect(new Set(MEANINGS.map((m) => t[m].join())).size).toBe(5);

    const colourOf = (sel: string) =>
      page.evaluate(
        ([sel, resolve]) => {
          const rgb = new Function(`return (${resolve})`)()();
          const el = document.querySelector(sel);
          return el ? rgb(getComputedStyle(el).color) : null;
        },
        [sel, resolver.toString()] as const,
      );

    // The Lobby: the balance stands bare on the always-light element colour,
    // so its number is ink beside the gold coin (owner, 29 Nov: option F;
    // on the Plaza it is gold: poster-bare-hud.spec.ts). The Journey card's next reward in
    // the gold's twin for its cream card.
    expect(await colourOf("body.hub-active .coin-chip b")).toEqual(t.ink);
    expect(
      await colourOf("#lobby-journey-card > small:not(.lobby-spark)"),
    ).toEqual(t["coin-paper"]);

    // The Shop: prices in gold (the struck-out one stays grey), the deal of
    // the day's clock in the urgent red.
    await hubMenu(page, "shop");
    await expect(page.locator(".fit-deal")).toBeVisible();
    expect(await colourOf(".fit-deal-price .ui-price > span")).toEqual(t.coin);
    expect(await colourOf(".fit-deal-price .ui-price s")).not.toEqual(t.coin);
    expect(await colourOf(".ui-tile .ui-price > span")).toEqual(t.coin);
    expect(await colourOf(".fit-deal-timer .ui-timer")).toEqual(t.hot);
    await snap(page, info, "text-colour-shop-844x390");
    // The Journey from a fresh Lobby (a closed Shop stays parked).
    await page.reload();
    await openHub(page);

    // The Journey: the season's clock in the time blue, or red in its last
    // hour (journey-view.ts marks it is-soon); the next tier's coins gold.
    await hubMenu(page, "journey");
    const clock = page.locator(".journey-banner .ui-timer");
    await expect(clock).toBeVisible();
    const soon = await clock.evaluate((el) => el.classList.contains("is-soon"));
    expect(await colourOf(".journey-banner .ui-timer")).toEqual(
      soon ? t.hot : t.time,
    );
    expect(await colourOf(".journey-tier.is-next em")).toEqual(t.coin);
    await snap(page, info, "text-colour-journey-844x390");
  } finally {
    await context.close();
  }
});
