import { ARENA_WAIT_TOTAL_MAX_MS } from "../../apps/client/src/arena-wait";
import { expect, test } from "@playwright/test";
import { BRIEFING, GUIDE, closeGuide, openGuide } from "./briefing-page";
import {
  box,
  inside,
  openHub,
  pushUntilBattle,
  snap,
  openPlayPanel,
  createRoom,
} from "./helpers";
for (const size of [
  { width: 1440, height: 900 },
  { width: 844, height: 390 },
  { width: 844, height: 280 },
])
  test(`raid guide keeps three steps readable and start reachable at ${size.width}x${size.height}`, async ({
    browser,
  }, info) => {
    // Seven bosses' briefings, each painting its guide pictures the first
    // time (the hand-painted bosses take a few seconds each in software
    // rendering, about 66 s for the sweep here), so 90 s is too tight.
    test.setTimeout(180_000);
    const mobile = size.width === 844,
      context = await browser.newContext({
        viewport: size,
        isMobile: mobile,
        hasTouch: mobile,
      });
    try {
      const page = await context.newPage(),
        errors = await openHub(page);
      // A court the loading screen gave up on (court-paint/ground-textures.ts,
      // stalled) passes here but goes in the log, for CI's renderer.
      page.on("console", (m) => {
        if (m.type() === "warning" && m.text().startsWith("court-paint:"))
          console.log(
            `[raid-briefing ${size.width}x${size.height}] ${m.text()}`,
          );
      });
      await page.evaluate(() =>
        (window as any).__room("raid", { boss: "prismatail" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      for (const boss of [
        "prismatail",
        "emberwing",
        "grumblecrag",
        "tidewyrm",
        "gloomshade",
        "somnara",
        "storm-twins",
      ]) {
        await page.evaluate((boss) => {
          const w = window as any;
          w.__room("raid", { boss });
          w.__snap.phase = "briefing";
          w.__push();
        }, boss);
        // Opened once: it stays open while the page changes under it.
        if (boss === "prismatail") await openGuide(page);
        await expect(page.locator(".rc-steps > li")).toHaveCount(3);
        // The card as first drawn, before its pictures are painted.
        await page
          .locator(BRIEFING)
          .evaluate((el) => ((el as any).__firstDrawn = true));
        await expect(
          page.locator(".rc-goal"),
          `${boss}: the guide is open`,
        ).toBeVisible();
        // Held for as long as the game itself may hold it: on a slow machine
        // the load was at 95% when the suite's 20 s ran out (30 Dec 2026).
        await expect(page.locator("#raid-instructions"))
          .toHaveAttribute("data-ready-state", "ready", {
            timeout: ARENA_WAIT_TOTAL_MAX_MS,
          })
          .catch(async (error: Error) => {
            // What still held Start (the ground on show, the load bar's
            // percent), for a failure seen only on CI's renderer.
            const held = await page.evaluate(() => ({
              ground: document.getElementById("game")?.dataset.ground,
              label: document
                .getElementById("raid-instructions")
                ?.textContent?.trim(),
            }));
            throw new Error(
              `${boss} at ${size.width}x${size.height}: Start still held, ${JSON.stringify(held)}, page errors: ${errors.join(" | ") || "none"}\n${error.message}`,
            );
          });
        const diagrams = page.locator(".rc-steps > li > .raid-guide-scene");
        await expect(diagrams).toHaveCount(3);
        for (const diagram of await diagrams.all()) {
          await expect(diagram).toBeVisible();
          const frame = await diagram.boundingBox();
          expect(frame!.height).toBeGreaterThanOrEqual(60);
          expect(frame!.width).toBeGreaterThan(100);
        }
        // The steps' words in Poster (themes/poster/raid-briefing.css): each
        // cue is cream after a mark in the element colour, not a sentence in
        // it; the pictures' labels are the game's type in cream.
        const words = await page.evaluate(() => {
          const cue = document.querySelector(".rc-steps .rc-step-cue")!;
          const label = document.querySelector(".raid-guide-scene text");
          const c = getComputedStyle(cue);
          return {
            cue: c.color,
            mark: getComputedStyle(cue, "::before").content,
            label: label && getComputedStyle(label).fill,
            font: label && getComputedStyle(label).fontFamily,
          };
        });
        expect(words.cue).toBe("rgb(244, 234, 213)");
        expect(words.mark).toBe('"▸ "');
        if (words.label) {
          expect(words.label).toBe("rgb(244, 234, 213)");
          expect(words.font).not.toMatch(/^Inter/);
        }
        const sprites = page.locator(
          ".raid-guide-scene image[data-guide-sprite]",
        );
        expect(await sprites.count()).toBeGreaterThan(0);
        // A classic boss's pictures are painted off the briefing's render and
        // filled in a moment later (raid-guide-sprites.ts); a redesigned one's
        // ship with the game.
        await expect
          .poll(() =>
            sprites.evaluateAll((images) =>
              images.every((el) =>
                /^data:image\/png|\.webp(\?|$)/.test(
                  el.getAttribute("href") ?? "",
                ),
              ),
            ),
          )
          .toBe(true);
        // With its pictures in, the next snapshots draw the same card: its
        // markup doesn't change when a picture arrives, so it isn't built
        // again (it faded in again, and a test measuring it then read a
        // detached card as 0×0: #1407).
        for (let i = 0; i < 2; i++) {
          await page.evaluate(() => (window as any).__push());
          await page.waitForTimeout(300);
        }
        expect(
          await page
            .locator(BRIEFING)
            .evaluate((el) => !!(el as any).__firstDrawn),
          `${boss}: the briefing card was built again after its pictures came`,
        ).toBe(true);
        // Decode the same atlases used by SVG <image>, including cold-cache phones.
        await sprites.evaluateAll(async (images) => {
          await Promise.all(
            [...new Set(images.map((el) => el.getAttribute("href")!))].map(
              async (url) => {
                const image = new Image();
                image.src = url;
                await image.decode();
              },
            ),
          );
        });
        const card = await box(page, BRIEFING),
          start = await box(page, "#raid-instructions");
        expect(inside(start, card)).toBe(true);
        expect(start.y + start.height).toBeLessThanOrEqual(size.height + 1);
        for (const title of await page
          .locator(".rc-step-head h3")
          .allTextContents())
          expect(title.length).toBeGreaterThan(5);
        if (size.height === 900 || ["prismatail", "emberwing"].includes(boss)) {
          await page.locator(GUIDE).evaluate(async (el) => {
            await Promise.all(
              el.getAnimations().map((a) => a.finished.catch(() => {})),
            );
          });
          await snap(
            page,
            info,
            `raid-guide-${boss}-${size.width}x${size.height}`,
          );
        }
      }
      await page.locator("#raid-briefing-extra summary").click();
      await page
        .locator(`${GUIDE} .rc-body`)
        .evaluate((e) => (e.scrollTop = e.scrollHeight));
      await page.evaluate(() => {
        const w = window as any;
        w.__snap.instructionsReady = ["me"];
        w.__push();
      });
      await expect(page.locator("#raid-briefing-extra")).toHaveAttribute(
        "open",
        "",
      );
      await closeGuide(page);
      await expect(page.locator("#raid-instructions")).toBeDisabled();
      expect(
        inside(
          await box(page, "#raid-instructions"),
          await box(page, BRIEFING),
        ),
      ).toBe(true);
      // What it says while it waits is longer than "I'm ready":
      // the button grows to fit it, never letting it spill past both edges.
      await expect(page.locator("#raid-instructions")).toContainText(
        "Waiting…",
      );
      const label = await box(page, "#raid-instructions > span");
      const button = await box(page, "#raid-instructions");
      expect(label.x - button.x, "room left of the label").toBeGreaterThan(6);
      expect(
        button.x + button.width - (label.x + label.width),
        "room right of the label",
      ).toBeGreaterThan(6);
      await snap(
        page,
        info,
        `raid-briefing-waiting-${size.width}x${size.height}`,
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
