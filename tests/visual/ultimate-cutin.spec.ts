import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import type { TestInfo } from "@playwright/test";
import { createRoom, openHub, openPlayPanel, pushUntilBattle } from "./helpers";

/**
 * The ultimate's cut-in (ultimate-cutin.ts, themes/poster/ult-cutin.css):
 * a slanted band at the top edge with the champion's portrait and the
 * ultimate's name, about 0.8 s (owner, 4 Dec 2026: an edge band, never
 * over the middle of the court). Yours comes in from the left, the other
 * side's from the right, the newer replacing the older. Checked mid-hold at
 * small and large phones in landscape (with a notch's and the Dynamic
 * Island's insets) and at a desktop:
 *
 * - it sits under the score badge (and its note) and covers no control, no
 *   button of the top row and no safe area, and ends within the top third
 *   of the screen, so the middle of the court stays clear;
 * - the ultimate's name reads in full, the portrait is a picture made
 *   before the cast (an <img>, not SVG drawn then);
 * - it is gone again a second later; with Reduce motion it only fades.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, inset: 0, phone: true },
  { name: "844x390", width: 844, height: 390, inset: 47, phone: true },
  { name: "852x393-island", width: 852, height: 393, inset: 59, phone: true },
  { name: "1280x720", width: 1280, height: 720, inset: 0, phone: false },
];

/** An ultimate cast by `owner`, as the server sends it. */
async function ultimate(page: Page, owner: "me" | "rival", id: number) {
  await page.evaluate(
    async ([owner, id]) => {
      const w = window as any;
      const m = await import("/rooms.ts");
      const p = w.__snap.players.find((p: any) =>
        owner === "me" ? p.id === "me" : p.id !== "me",
      );
      w.__snap.events = [
        {
          id,
          kind: "cast",
          owner: p.id,
          abilityId: m.CHARACTERS[p.character].skills[m.ULT_SLOT].id,
          x: p.x,
          y: p.y,
          color: m.CHARACTERS[p.character].color,
        },
      ];
      w.__push();
      w.__snap.events = [];
    },
    [owner, id] as const,
  );
  await expect(page.locator("#ult-cutin")).toBeVisible();
}
/** Hold the sweep at `ms` (it holds from about 150 ms to 600 ms). */
const hold = (page: Page, ms: number) =>
  page.evaluate((ms) => {
    for (const a of document.getAnimations())
      if ((a.effect as KeyframeEffect)?.target?.closest?.("#ult-cutin")) {
        a.pause();
        a.currentTime = ms;
      }
  }, ms);

/** A picture of the held sweep (helpers' snap() would end it first). */
async function shot(page: Page, info: TestInfo, name: string) {
  const body = await page.screenshot({ animations: "allow" });
  await info.attach(name, { body, contentType: "image/png" });
  const dir = process.env.VISUAL_SHOTS;
  if (dir) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/${name}.png`, body);
  }
}

/** What the band covers that it must not. */
const clashes = (page: Page, inset: number) =>
  page.evaluate((inset) => {
    const W = innerWidth,
      H = innerHeight;
    const band = document
      .querySelector(".ult-cutin-band")!
      .getBoundingClientRect();
    const out: string[] = [];
    const meets = (r: DOMRect) =>
      r.width > 0 &&
      band.left < r.right &&
      r.left < band.right &&
      band.top < r.bottom &&
      r.top < band.bottom;
    for (const e of document.querySelectorAll<HTMLElement>(
      "#hud, #phase-label, #battle-chat, #battle-menu, .touch-buttons button, .joystick, #abilities .ability",
    )) {
      if (getComputedStyle(e).display === "none" || e.closest("[hidden]"))
        continue;
      if (meets(e.getBoundingClientRect()))
        out.push(e.id || e.className.toString());
    }
    // The top edge: a third of the screen at most, even with the badge's
    // note ("Ring closing") above it, so the middle of the court is clear.
    if (band.bottom > H / 3 + 1)
      out.push(
        `low (${Math.round(band.top)}–${Math.round(band.bottom)} of ${H})`,
      );
    if (band.left < inset - 0.5 || band.right > W - inset + 0.5)
      out.push("safe area");
    return out;
  }, inset);

for (const size of SIZES)
  test(`the ultimate cut-in stays at the top edge at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    const page = await context.newPage();
    if (size.inset)
      await page.addInitScript((inset) => {
        const set = () => {
          for (const [k, v] of Object.entries({
            left: inset,
            right: inset,
            bottom: 21,
            top: 0,
          }))
            document.documentElement.style.setProperty(`--safe-${k}`, `${v}px`);
        };
        if (document.documentElement) set();
        document.addEventListener("DOMContentLoaded", set);
      }, size.inset);
    try {
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);

      // Yours: from the left, with your champion's face and the name whole.
      await ultimate(page, "me", 97001);
      await hold(page, 380);
      await shot(page, info, `ult-cutin-${size.name}-mine`);
      const cutIn = page.locator("#ult-cutin");
      await expect(cutIn).toHaveAttribute("data-side", "left");
      await expect(cutIn.locator(".ult-cutin-portrait img")).toHaveCount(1);
      const name = cutIn.locator(".ult-cutin-name");
      await expect(name).not.toBeEmpty();
      expect(
        await name.evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
        "the ultimate's name reads in full",
      ).toBe(true);
      expect(await clashes(page, size.inset)).toEqual([]);
      // The band sits on its own edge (of the court on a desktop), on its
      // own side of the screen.
      const frame = (await cutIn.boundingBox())!;
      const band = (await cutIn.locator(".ult-cutin-band").boundingBox())!;
      expect(band.x).toBeLessThanOrEqual(frame.x + 12);
      expect(band.x + band.width).toBeLessThan(frame.x + frame.width * 0.66);

      // The other side's replaces it, from the right.
      await ultimate(page, "rival", 97002);
      await hold(page, 380);
      await shot(page, info, `ult-cutin-${size.name}-theirs`);
      await expect(cutIn).toHaveAttribute("data-side", "right");
      await expect(page.locator(".ult-cutin-band")).toHaveCount(1);
      expect(await clashes(page, size.inset)).toEqual([]);
      const right = (await cutIn.locator(".ult-cutin-band").boundingBox())!;
      expect(right.x + right.width).toBeGreaterThanOrEqual(
        frame.x + frame.width - 12,
      );
      expect(right.x).toBeGreaterThan(frame.x + frame.width * 0.34);

      // Gone again: nothing stays in the way.
      await page.evaluate(() => {
        for (const a of document.getAnimations()) a.play();
      });
      await expect(cutIn).toBeHidden({ timeout: 5000 });
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("with Reduce motion the cut-in only fades in and out", async ({
  browser,
}, info) => {
  test.setTimeout(180_000);
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript(() =>
    localStorage.setItem("ea-reduce-motion", "on"),
  );
  try {
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await ultimate(page, "me", 97101);
    const names = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) =>
          (a.effect as KeyframeEffect)?.target?.closest?.("#ult-cutin"),
        )
        .map((a) => (a as CSSAnimation).animationName),
    );
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n).toMatch(/^ult-cutin-fade-/);
    // Mid-way it stands still, where it would end its sweep.
    await hold(page, 380);
    const band = (await page.locator(".ult-cutin-band").boundingBox())!;
    expect(Math.abs(band.x)).toBeLessThanOrEqual(1);
    await shot(page, info, "ult-cutin-844x390-reduced");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
