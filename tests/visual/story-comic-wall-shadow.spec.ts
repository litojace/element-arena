import { expect, test } from "@playwright/test";
import { openComic, showWholePage, shownPanels } from "./comic-reading";

/*
 * A shadow on a wall has no face, but it is what the page is about: the
 * bubbles leave it in sight. In Japanese, "Is that your shadow?" was said
 * by a bubble that lay across the shadow (23 Dec 2026).
 */
for (const lang of ["ja", "ko", "vi"] as const)
  test(`the bubbles leave the shadow on the wall in sight (${lang})`, async ({
    browser,
  }) => {
    const { context, page, errors } = await openComic(
      browser,
      "ch3.workshop",
      lang,
      { width: 667, height: 375, phone: true },
    );
    await showWholePage(page);
    const hidden = await shownPanels(page)
      .first()
      .evaluate((panel) => {
        const shadow = panel
          .querySelector(".sc-actor.is-silhouette")!
          .getBoundingClientRect();
        const covers = [...panel.querySelectorAll(".sc-part.is-paper")].map(
          (paper) => {
            const r = paper.getBoundingClientRect();
            const wide =
              Math.min(r.right, shadow.right) - Math.max(r.left, shadow.left);
            const high =
              Math.min(r.bottom, shadow.bottom) - Math.max(r.top, shadow.top);
            return Math.max(0, wide) * Math.max(0, high);
          },
        );
        return Math.max(...covers) / (shadow.width * shadow.height);
      });
    expect(hidden).toBeLessThan(0.1);
    expect(errors).toEqual([]);
    await context.close();
  });
