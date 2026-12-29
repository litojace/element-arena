import { expect, test, type Page } from "@playwright/test";
import { openLobby, hubMenu, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

// More bare controls (docs/ui-themes.md, "Bare icons"; owner, 29 Nov:
// "INVITE B, coin F, compare B, server C"):
// - the top bar's balance: no ink pill. The number is the coin's gold in a
//   2 px ink outline (owner, 4 Dec: "X2"), on the Lobby's light ground, the
//   Shop over it and the Plaza alike, beside the game's one coin. The
//   button stays a 44 px target and keeps one width whatever the balance.
// - the Shop stage's Hold to compare: a bare icon and word, no block.
// - the title's server line: cream words outlined in ink, with no chip.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
const label = (s: (typeof SIZES)[number]) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}`;

/** The resolved colour of a CSS colour (Poster's come back as oklch()). */
const style = (page: Page, sel: string) =>
  page.evaluate((sel) => {
    const rgb = (c: string) => {
      const cx = document.createElement("canvas").getContext("2d")!;
      cx.fillStyle = c;
      cx.fillRect(0, 0, 1, 1);
      return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3).join(",");
    };
    const el = document.querySelector(sel)!;
    const c = getComputedStyle(el);
    const root = getComputedStyle(document.documentElement);
    const r = el.getBoundingClientRect();
    return {
      background: c.backgroundColor,
      border: c.borderTopWidth,
      borderColor: c.borderTopColor,
      hit: parseFloat(getComputedStyle(el, "::after").height) || 0,
      shadow: c.boxShadow,
      color: rgb(c.color),
      cream: rgb(root.getPropertyValue("--paper").trim()),
      ink: rgb(root.getPropertyValue("--ink").trim()),
      coin: rgb(root.getPropertyValue("--tx-coin").trim()),
      edge: c.textShadow !== "none",
      // The ink outline drawn with drop-shadows (themes/poster/lobby.css).
      outline: (c.filter.match(/drop-shadow/g) ?? []).length,
      w: r.width,
      h: r.height,
    };
  }, sel);

for (const size of SIZES)
  test(`Poster bare HUD at ${label(size)}: the balance, Hold to compare`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);

      // The Lobby: the pill gone, the number gold in its ink outline (eight
      // 1 px drop-shadows and the hard one), the button a finger big.
      const pill = await style(page, "#account-coins > .coin-chip");
      expect(pill.background).toBe("rgba(0, 0, 0, 0)");
      expect(pill.shadow).toBe("none");
      const lobby = await style(page, "#account-coins .coin-chip b");
      expect(lobby.color).toBe(lobby.coin);
      expect(lobby.outline).toBe(9);
      // The coin draws its own gold (menu-icons.ts, COIN_ART), not the
      // button's colour.
      expect(
        await page
          .locator("#account-coins .coin-chip .button-icon circle")
          .nth(1)
          .getAttribute("fill"),
      ).toBe("#ffd65b");
      // One width for any balance: the LOBBY/PLAZA switch never moves, and
      // the longest balance ("99,999") fits inside it.
      const fits = await page.evaluate(() => {
        const chip = document.querySelector<HTMLElement>(
          "#account-coins > .coin-chip",
        )!;
        const b = chip.querySelector("b")!;
        const was = b.textContent;
        const widths: number[] = [];
        const over: string[] = [];
        for (const t of ["1,140", "99,999", "999K", "9.99M", "—"]) {
          b.textContent = t;
          widths.push(chip.getBoundingClientRect().width);
          const box = chip.getBoundingClientRect();
          const coin = chip
            .querySelector(".button-icon")!
            .getBoundingClientRect();
          const num = b.getBoundingClientRect();
          if (coin.left < box.left - 0.5 || num.right > box.right + 0.5)
            over.push(t);
        }
        b.textContent = was;
        return { widths, over };
      });
      expect(new Set(fits.widths).size, JSON.stringify(fits)).toBe(1);
      expect(fits.over).toEqual([]);
      // A finger's tap on a phone: the box is 34 px and phone-fit.css's
      // ::after reaches 44 (max(100%, 44px), centred), unchanged by the pill
      // going. A desktop's mouse has the 40 px box, as before.
      const tap = await page.evaluate(() => {
        const b = document.getElementById("account-coins")!;
        const chip = b.querySelector(".coin-chip")!;
        const r = b.getBoundingClientRect();
        const after = getComputedStyle(chip, "::after");
        const reach =
          after.content === "none" ? 0 : parseFloat(after.height) || 0;
        const c = chip.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const mid = c.top + c.height / 2;
        const on = (y: number) => b.contains(document.elementFromPoint(x, y));
        return {
          w: r.width,
          h: Math.max(r.height, reach),
          above: on(Math.max(mid - Math.max(r.height, reach) / 2 + 1, 1)),
          below: on(mid + Math.max(r.height, reach) / 2 - 1),
        };
      });
      expect(tap.w).toBeGreaterThanOrEqual(44);
      expect(tap.h, JSON.stringify(tap)).toBeGreaterThanOrEqual(
        size.phone ? 44 : 40,
      );
      expect(tap.above && tap.below, JSON.stringify(tap)).toBe(true);
      await snap(page, info, `bare-coin-lobby-${label(size)}`);

      // The Shop over the Lobby: the same gold; Hold to compare bare.
      await hubMenu(page, "shop");
      const compare = page.locator(".fit-stage [data-preview-compare]");
      await expect(compare).toBeVisible({ timeout: 15_000 });
      expect((await style(page, "#account-coins .coin-chip b")).color).toBe(
        lobby.coin,
      );
      const hold = await style(page, ".fit-stage [data-preview-compare]");
      expect(hold.background).toBe("rgba(0, 0, 0, 0)");
      expect(hold.borderColor).toBe("rgba(0, 0, 0, 0)");
      expect(hold.edge).toBe(true);
      // A phone's finger: the button's hit area (components.css, ::after).
      if (size.phone) expect(hold.hit).toBeGreaterThanOrEqual(44);
      await snap(page, info, `bare-compare-${label(size)}`);
      await page.keyboard.press("Escape");

      // The Plaza: the same gold in the same outline.
      await page.click('#hub-scenes [data-hub-scene="plaza"]');
      await expect(page.locator(".plaza-layer #pz-cv")).toBeVisible();
      await expect
        .poll(
          async () => (await style(page, "#account-coins .coin-chip b")).color,
        )
        .toBe(lobby.coin);
      expect((await style(page, "#account-coins .coin-chip b")).outline).toBe(
        9,
      );
      await snap(page, info, `bare-coin-plaza-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("Poster title: the server line is bare cream on the sky", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await page.addInitScript(() => {
      (window as any).__showTitle = true;
      try {
        localStorage.setItem("ea-hub-scene", "lobby");
      } catch {
        /* No storage. */
      }
    });
    await page.goto("/");
    await expect(page.locator("[data-title-card]")).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.locator("#server-startup")).toHaveCount(0, {
      timeout: 60_000,
    });
    const line = await style(page, ".welcome-gate .title-status");
    expect(line.background).toBe("rgba(0, 0, 0, 0)");
    expect(line.color).toBe(line.cream);
    expect(line.edge).toBe(true);
    await snap(page, info, "bare-server-line-844x390");
  } finally {
    await context.close();
  }
});
