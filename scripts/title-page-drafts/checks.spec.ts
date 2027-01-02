import { expect, test, type Page } from "@playwright/test";
import { clearanceProblems } from "../../tests/visual/clearance";
import { measure } from "../../tests/visual/word-contrast";
import { HERE, openTitles } from "./open-titles";

/** The suite's own contrast and clearance checks on both drafts, plus what a
 *  thumb and an eye need: 44 px targets, no word cut, no mark past its box. */
const VIEWS: ["A" | "B", object][] = [
  ["A", { kind: "mine", picked: "Lone Mountain" }],
  ["A", { kind: "near", picked: "Arena Legend" }],
  ["A", { kind: "badges", picked: "Stormbreaker of the Spire" }],
  ["A", { kind: "events", picked: "Legendary Grandmaster", scroll: 9999 }],
  ["A", { kind: "secret", picked: "secret-0" }],
  ["A", { kind: "mine", picked: "Lone Mountain", trying: true }],
  ["B", { kind: "mine", picked: "Lone Mountain" }],
  ["B", { kind: "near", picked: "Arena Legend" }],
];
/** Words on a picture stand in 2 px of ink (`--bare-word-halo`, the game's own
 *  nameplate), which `measure` can't see: it reads the floor behind the rim. */
const RIMMED =
  /span\.tl-scene-name|strong\.player-name|b\.tl-lobby-name|span\.tt-words|span\.tl-secret|span\.sr-only/;
const boxes = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    const main = document.querySelector(".pf-main")!;
    const say = (el: Element) =>
      `${el.className} "${el.textContent!.trim().slice(0, 30)}"`;
    for (const b of main.querySelectorAll("button")) {
      // The kit's buttons are drawn lower and take a 44 px tap (phone-fit.css).
      const r = b.getBoundingClientRect(),
        tap = getComputedStyle(b, "::after"),
        high = Math.max(r.height, parseFloat(tap.height) || 0),
        wide = Math.max(r.width, parseFloat(tap.width) || 0);
      if (high < 43.5 || wide < 43.5)
        out.push(`small: ${say(b)} ${wide.toFixed(0)}x${high.toFixed(0)}`);
    }
    // Words wider than their box, and a title past the edge of its place.
    for (const el of main.querySelectorAll(
      ".tl-rail-item > span, .tl-what, .tl-note, .tl-about p, .tl-acts button, .tl-tile b",
    ))
      if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth)
        out.push(`cut: ${say(el)} ${el.scrollWidth}>${el.clientWidth}`);
    for (const tag of main.querySelectorAll(".tl-scene .title-tag")) {
      const t = tag.getBoundingClientRect(),
        s = tag.closest(".tl-scene")!.getBoundingClientRect();
      if (t.left < s.left || t.right > s.right || t.top < s.top)
        out.push(
          `past its place: ${say(tag)} left ${(t.left - s.left).toFixed(1)} right ${(s.right - t.right).toFixed(1)} font ${getComputedStyle(tag).fontSize} fit ${(tag as HTMLElement).style.getPropertyValue("--fit")}`,
        );
    }
    return out;
  });
for (const lang of ["vi", "es", "en"])
  test(`drafts in ${lang}`, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
      hasTouch: true,
    });
    await openTitles(page, lang);
    const found: string[] = [];
    for (const [direction, view] of VIEWS) {
      await page.evaluate(
        async ({ here, direction, view }) => {
          const { mount } = await import(/* @vite-ignore */ `${here}/mount.ts`);
          mount(direction, view);
        },
        { here: HERE, direction, view: { lang, ...view } },
      );
      await page.waitForTimeout(300);
      const name = `${lang} ${direction} ${JSON.stringify(view)}`;
      found.push(
        ...(await clearanceProblems(page)).map((p) => `${name}: touch: ${p}`),
        ...(await boxes(page)).map((p) => `${name}: ${p}`),
        ...(await measure(page, name)).filter((p) => !RIMMED.test(p)),
      );
    }
    console.log(found.join("\n") || `CLEAN ${lang}`);
    expect(found).toEqual([]);
    await page.close();
  });
