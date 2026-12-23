/**
 * The capture's mouse pointer. The scenes click their way to a screen, and
 * the pointer stays where it clicked: the tile or button under it wears its
 * hover look (raised, brighter), which no phone or iPad shows.
 */
import type { Page } from "@playwright/test";

/** Takes the pointer off the page, and throws if a control still shows a hover. */
export async function parkPointer(page: Page, where: string) {
  await page.mouse.move(-10, -10);
  const hovered = await page.evaluate(async () => {
    // The hover look eases out: only CSS transitions, as animations may loop.
    const easing = document
      .getAnimations()
      .filter((a) => a instanceof CSSTransition);
    await Promise.allSettled(easing.map((a) => a.finished));
    const control = document.querySelector(
      ":is(button, a, select, [role=button], [role=tab]):hover",
    );
    return control?.outerHTML.slice(0, 120);
  });
  if (hovered) throw new Error(`${where}: the pointer still hovers ${hovered}`);
}
