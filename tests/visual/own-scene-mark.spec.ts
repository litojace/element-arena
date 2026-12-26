import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { layoutProblems } from "./ui-measure";

// The mark on the stage's Entrance and Victory buttons where the skin brings
// a scene of its own (screens/own-scene-mark.ts; owner, 26 Dec 2026). Which
// buttons have one is tests/unit/fitting-room.test.ts's.
test.setTimeout(180_000);

const MYTHICAL = "voltkit-stormcrown";

async function tryOn(page: Page, skin: string) {
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await page.click('[data-ui-section="skins"]');
  const tile = page.locator(`.fit-room [data-ui-item="${skin}"]`);
  await tile.scrollIntoViewIfNeeded();
  await tile.click();
  await settle(page);
}
const mark = (page: Page, slot: string) =>
  page.locator(`[data-fit-play="${slot}"] .fit-own-mark`);
/** Whether the mark's glow is moving. */
const glows = (page: Page, slot: string) =>
  mark(page, slot).evaluate((e) =>
    e
      .getAnimations({ subtree: true })
      .some((a) => a.playState === "running" && a instanceof CSSAnimation),
  );

for (const size of [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "1024x768", width: 1024, height: 768, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
])
  for (const lang of size.phone ? ["en"] : ["en", "es", "vi", "ja"])
    test(`the mark is whole and clear of the icon and the word at ${size.name} (${lang})`, async ({
      browser,
    }, info) => {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await page.addInitScript(
          (id) => localStorage.setItem("ea-locale", id),
          lang,
        );
        await shopServer(page, { cleared: ["voltkit"] });
        await openLobby(page);
        await tryOn(page, MYTHICAL);
        for (const slot of ["entrance", "victory"]) {
          const at = await page
            .locator(`[data-fit-play="${slot}"]`)
            .evaluate((button) => {
              const stage = button
                  .closest(".fit-stage")!
                  .getBoundingClientRect(),
                m = button
                  .querySelector(".fit-own-mark")!
                  .getBoundingClientRect(),
                word = button.querySelector("span")!,
                w = word.getBoundingClientRect(),
                r = m.width / 2,
                cx = m.left + r,
                cy = m.top + r;
              // How far the disc is from the ink of the icon's lines.
              const lines = [
                ...button.querySelectorAll<SVGGeometryElement>(
                  ":scope > svg path",
                ),
              ];
              let icon = Infinity;
              for (const line of lines) {
                const to = line.getScreenCTM()!,
                  half =
                    (parseFloat(getComputedStyle(line).strokeWidth) * to.a) / 2;
                for (let d = 0; d <= line.getTotalLength(); d += 0.25) {
                  const p = line.getPointAtLength(d).matrixTransform(to);
                  icon = Math.min(
                    icon,
                    Math.hypot(p.x - cx, p.y - cy) - r - half,
                  );
                }
              }
              return {
                round: Math.abs(m.width - m.height),
                size: m.width,
                icon,
                // A word kept for screen readers alone is 1 px wide.
                word: w.width > 2 ? m.left - w.right : Infinity,
                inside: Math.min(
                  m.left - stage.left,
                  stage.right - m.right,
                  m.top - stage.top,
                ),
              };
            });
          expect(at.round, slot).toBeLessThan(0.1);
          expect(at.size, slot).toBeGreaterThanOrEqual(15);
          // Its own ink ring is 1.5 px, the icon's outline 1 px.
          expect(at.icon, `${slot}: room to the icon`).toBeGreaterThan(2.5);
          expect(at.word, `${slot}: room to the word`).toBeGreaterThan(3);
          expect(at.inside, `${slot}: inside the stage`).toBeGreaterThan(3);
        }
        expect(await layoutProblems(page, { phone: size.phone })).toEqual([]);
        await snap(page, info, `own-scene-mark-${size.name}-${lang}`);
      } finally {
        await context.close();
      }
    });

test.describe("on a phone", () => {
  test.use({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });

  test("the mark glows until that scene is played, and remembers it", async ({
    page,
  }) => {
    await shopServer(page, { cleared: ["voltkit"] });
    await openLobby(page);
    await tryOn(page, MYTHICAL);
    expect(await glows(page, "entrance")).toBe(true);
    expect(await glows(page, "victory")).toBe(true);
    await page.locator('[data-fit-play="victory"]').tap();
    await expect(mark(page, "victory")).not.toHaveAttribute("data-fresh");
    expect(await glows(page, "victory")).toBe(false);
    expect(await glows(page, "entrance")).toBe(true);
    // The next visit.
    await page.reload();
    await openLobby(page);
    await tryOn(page, MYTHICAL);
    await expect(mark(page, "victory")).toBeVisible();
    expect(await glows(page, "victory")).toBe(false);
    expect(await glows(page, "entrance")).toBe(true);
  });

  test("with Reduce motion the glow is there and still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await shopServer(page, { cleared: ["voltkit"] });
    await openLobby(page);
    await tryOn(page, MYTHICAL);
    await expect(mark(page, "entrance")).toBeVisible();
    expect(await glows(page, "entrance")).toBe(false);
    expect(
      await mark(page, "entrance").evaluate((e) =>
        Number(getComputedStyle(e, "::before").opacity),
      ),
    ).toBeGreaterThan(0.3);
  });
});
