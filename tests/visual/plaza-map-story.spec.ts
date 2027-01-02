import { expect, test } from "@playwright/test";
import {
  PLAZA_STORY_PLACE as STORY,
  plazaPlaces,
} from "../../packages/shared/src/plaza";
import { openPlaza, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets, type Insets } from "./ui-measure";

/*
 * The story's pin on the Plaza map, at the south gate (PLAZA_STORY_PLACE;
 * the harness is a development build, so its gate is open): whole on the
 * picture, clear of the other pins, a finger wide to tap, and it walks you
 * to where the gate's Story button shows. A shut gate has no pin:
 * tests/unit/plaza-places.test.ts, story-entry.test.ts.
 */
const TOUCH = 44;
const WORD = { en: "Story", vi: "Cốt truyện", es: "Historia" } as const;
type Lang = keyof typeof WORD;
type Size = { width: number; height: number; phone: boolean; inset?: Insets };
const SMALL: Size = { width: 667, height: 375, phone: true };
const CASES: [Size, Lang][] = [
  [SMALL, "vi"],
  [SMALL, "es"],
  [{ width: 844, height: 390, phone: true }, "en"],
  [{ width: 852, height: 393, phone: true, inset: ISLAND }, "vi"],
  [{ width: 1440, height: 900, phone: false }, "es"],
  [{ width: 1440, height: 900, phone: false }, "vi"],
];

for (const [size, lang] of CASES)
  test.describe(`the story's pin at ${size.width}x${size.height} in ${lang}`, () => {
    test.use({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    test("is whole, clear of the others, and walks you to the gate", async ({
      page,
    }, info) => {
      test.setTimeout(150_000);
      await page.addInitScript(
        (lang) => localStorage.setItem("ea-locale", lang),
        lang,
      );
      const errors = await openPlaza(page);
      if (size.inset) await setInsets(page, size.inset);
      await page.click("#pz-map-btn");
      const map = page.locator("#pz-map");
      await expect(map).toBeVisible();
      await settle(page);
      const pin = map.locator(`.pz-pin[data-place="${STORY.id}"]`);
      await expect(pin).toHaveText(WORD[lang]);
      await expect(
        map.locator(`.pz-map-list [data-place="${STORY.id}"] b`),
      ).toHaveText(WORD[lang]);
      const seen = await map.evaluate(
        (el, { id, half }) => {
          const boxOf = (e: Element) => {
            const r = e.getBoundingClientRect();
            return { x: r.left, y: r.top, r: r.right, b: r.bottom };
          };
          const pins = [...el.querySelectorAll<HTMLElement>(".pz-pin")];
          const own = pins.find((p) => p.dataset.place === id)!,
            at = boxOf(own),
            cx = (at.x + at.r) / 2,
            cy = (at.y + at.b) / 2;
          const placeAt = (x: number, y: number) =>
            document
              .elementFromPoint(x, y)
              ?.closest<HTMLElement>("[data-place]")?.dataset.place;
          return {
            view: boxOf(el.querySelector(".pz-map-view")!),
            at,
            others: pins
              .filter((p) => p !== own)
              .map((p) => ({ id: p.dataset.place, ...boxOf(p) })),
            // A finger's width round its middle is the pin's own.
            taps: [
              [0, 0],
              [-half, 0],
              [half, 0],
              [0, -half],
              [0, half],
              [-half, -half],
              [half, half],
            ].map(([dx, dy]) => placeAt(cx + dx!, cy + dy!)),
          };
        },
        { id: STORY.id, half: TOUCH / 2 - 1 },
      );
      expect(seen.others).toHaveLength(plazaPlaces({ story: true }).length - 1);
      const { at, view } = seen;
      // Whole on the picture, with room to its bottom edge.
      expect(at.x).toBeGreaterThan(view.x);
      expect(at.r).toBeLessThan(view.r);
      expect(at.b).toBeLessThan(view.b - 4);
      // Clear of every other pin and its name, the pond's the nearest.
      expect(
        seen.others
          .filter(
            (o) =>
              at.x - 6 < o.r &&
              o.x < at.r + 6 &&
              at.y - 6 < o.b &&
              o.y < at.b + 6,
          )
          .map((o) => o.id),
      ).toEqual([]);
      expect(seen.taps).toEqual(seen.taps.map(() => STORY.id));
      await snap(page, info, `plaza-map-story-${size.width}-${lang}`);
      await expectMarksWhole(page, `plaza-map-story-${size.width}-${lang}`);
      // Go: you walk to the gate, where its Story button waits.
      if (size.phone) await pin.tap();
      else await pin.click();
      await expect(map).toBeHidden();
      await expect(page.locator("#pz-interact")).toHaveAttribute(
        "data-id",
        STORY.id,
        { timeout: 60_000 },
      );
      expect(errors).toEqual([]);
    });
  });
