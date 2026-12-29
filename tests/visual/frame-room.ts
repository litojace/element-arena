import type { Locator } from "@playwright/test";

/**
 * How many pixels a portrait frame keeps clear of the prize button it sits
 * in, at its closest side: its crest's tips and its ring are pseudo-elements
 * past the picture's own box (CLAUDE.md rule 11).
 */
export const frameRoom = (prize: Locator) =>
  prize.evaluate((b) => {
    const pic = b.querySelector<HTMLElement>(".raid-cosmetic-preview")!;
    const r = pic.getBoundingClientRect();
    const box = b.getBoundingClientRect();
    const edge = parseFloat(getComputedStyle(b).borderTopWidth);
    const ring = getComputedStyle(pic, "::before");
    const crest = getComputedStyle(pic, "::after");
    const crestTop = r.top + parseFloat(crest.top);
    const ringTop = r.top + parseFloat(ring.top);
    const ringBottom = r.bottom - parseFloat(ring.bottom);
    const ringLeft = r.left + parseFloat(ring.left);
    const ringRight = r.right - parseFloat(ring.right);
    return Math.min(
      Math.min(crestTop, ringTop) - (box.top + edge),
      box.bottom - edge - ringBottom,
      ringLeft - (box.left + edge),
      box.right - edge - ringRight,
    );
  });
