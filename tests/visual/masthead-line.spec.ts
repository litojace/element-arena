import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  box,
  openHub,
  openPlayModes,
  openRaidHall,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { openStoryMap } from "./story-trail-open";

/**
 * A masthead reads as one line (owner, 30 Dec 2026: the kicker's plate hung
 * under its title on PLAY and on the story's map, and the map's padlocks
 * stood off the middle of their rings): the red Back, the kicker's plate,
 * its word and the title share one middle, measured on their capitals.
 */

const SIZES = [
  { width: 844, height: 390 },
  { width: 1650, height: 1050 },
];
/** Two fonts: Anton, and Oswald for Vietnamese headings. */
const LANGS = ["en", "vi"];
/** Half a pixel is a renderer's rounding; a whole one can be seen. */
const OFF = 1;

const LOCKED_MAP = buildStoryState(
  { stages: [], claims: [] },
  STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: c.order === 1 })),
  STORY_CONTENT,
  STORY_CHAPTERS,
);

/** The middles (px from the top) of what stands in `screen`'s masthead. */
const middles = (page: Page, screen: string) =>
  page.evaluate((screen) => {
    const boxMiddle = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2;
    };
    /** The middle of an element's capitals: its baseline, less half an H. */
    const capsMiddle = (el: Element) => {
      const mark = document.createElement("i");
      mark.style.cssText = "display:inline-block;width:0;height:0";
      el.prepend(mark);
      const baseline = mark.getBoundingClientRect().bottom;
      mark.remove();
      const style = getComputedStyle(el);
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      return baseline - ctx.measureText("H").actualBoundingBoxAscent / 2;
    };
    const root = document.querySelector(screen)!;
    const kicker = root.querySelector(".pm-kicker")!;
    return {
      button: boxMiddle(root.querySelector(".rs-back, .pm-close")!),
      plate: boxMiddle(kicker),
      kicker: capsMiddle(kicker),
      title: capsMiddle(root.querySelector(".pm-title")!),
    };
  }, screen);

async function expectOneLine(page: Page, screen: string) {
  await settle(page);
  const { title, ...others } = await middles(page, screen);
  for (const [what, middle] of Object.entries(others))
    expect(
      Math.abs(middle - title),
      `${screen}: the ${what}'s middle against the title's, px`,
    ).toBeLessThan(OFF);
}

for (const viewport of SIZES)
  for (const lang of LANGS) {
    const at = `${lang} at ${viewport.width}x${viewport.height}`;

    test(`PLAY, the rooms and the raids: a masthead on one line (${at})`, async ({
      page,
    }, info) => {
      await page.setViewportSize(viewport);
      await skipTour(page);
      await page.addInitScript(
        (id) => localStorage.setItem("ea-locale", id),
        lang,
      );
      await openHub(page);
      await openPlayModes(page);
      await expectOneLine(page, ".play-modes");
      await snap(page, info, "play");
      await page.click('.play-modes [data-play-tab="party"]');
      await page.click('.play-modes [data-play="room"]');
      await expect(page.locator(".rooms-screen")).toBeVisible();
      await expectOneLine(page, ".rooms-screen");
      const [close, sheet] = [
        await box(page, "[data-rooms-close]"),
        await box(page, ".rooms-sheet"),
      ];
      expect(
        Math.abs(sheet.x + sheet.width - close.x - close.width),
        "the rooms' close off the sheet's right edge, px",
      ).toBeLessThan(OFF);
      await snap(page, info, "rooms");
      await page.click("[data-rooms-close]");
      await expect(page.locator(".rooms-screen")).toHaveCount(0);
      if (await page.locator(".play-modes:not(.is-leaving)").count())
        await page.click(".play-modes [data-play-close]");
      await expect(page.locator(".play-modes")).toHaveCount(0);
      await openRaidHall(page);
      await expectOneLine(page, ".raid-screen");
      await snap(page, info, "raids");
    });

    test(`the story's map: one line, each padlock in the middle of its ring (${at})`, async ({
      page,
    }, info) => {
      await page.setViewportSize(viewport);
      await openStoryMap(page, lang, LOCKED_MAP);
      await expectOneLine(page, ".wm-screen");
      const locks = await page.evaluate(() =>
        [...document.querySelectorAll(".wm-region .wm-lock svg")].map((svg) => {
          const ring = svg.closest(".wm-disc")!;
          const note = ring.querySelector(".wm-note")!.getBoundingClientRect();
          const r = ring.getBoundingClientRect();
          // What is drawn of the padlock, not its square.
          const parts = [...svg.children].map((p) => p.getBoundingClientRect());
          const left = Math.min(...parts.map((p) => p.left));
          const right = Math.max(...parts.map((p) => p.right));
          const top = Math.min(...parts.map((p) => p.top));
          const bottom = Math.max(...parts.map((p) => p.bottom));
          return {
            across: (left + right) / 2 - (r.left + r.width / 2),
            down: (top + bottom) / 2 - (r.top + r.height / 2),
            underNote: right > note.left && bottom > note.top,
          };
        }),
      );
      expect(locks.length, "locked lands on the map").toBeGreaterThan(0);
      for (const lock of locks) {
        expect(Math.abs(lock.across), "a lock off to a side").toBeLessThan(OFF);
        expect(Math.abs(lock.down), "a lock too high or low").toBeLessThan(OFF);
        expect(lock.underNote, "a lock under its note's tag").toBe(false);
      }
      await snap(page, info, "map");
    });
  }
