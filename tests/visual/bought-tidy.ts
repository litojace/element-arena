import { expect, type Page } from "@playwright/test";
import { box, inside, settle } from "./helpers";

// What any "It's yours!" popup (screens/bought/) is held to, whoever opens it.

/** Everything in the popup in place, and its two buttons one size. */
export async function expectTidy(page: Page, name: string) {
  await settle(page);
  const card = await box(page, ".bought-modal");
  const screen = page.viewportSize()!;
  expect(inside(card, { x: 0, y: 0, ...screen }), `${name}: card`).toBe(true);
  const said = await page.locator(".bought").evaluate((popup) => {
    const rect = (e: Element) => e.getBoundingClientRect();
    const modal = rect(popup.querySelector(".bought-modal")!),
      actions = rect(popup.querySelector(".bought-actions")!),
      out: string[] = [];
    const words = popup.querySelectorAll(
      ".bought-heading, .bought-name, .bought-note, .bought-piece, .bought-piece small",
    );
    for (const e of words) {
      if (!e.getClientRects().length) continue; // the note, while it failed
      const r = rect(e),
        what = `${e.className || e.tagName} "${e.textContent!.trim()}"`;
      if (r.top < modal.top + 4 || r.right > modal.right - 4)
        out.push(`${what} leaves the card`);
      if (r.bottom > actions.top - 3) out.push(`${what} runs into the buttons`);
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth)
        out.push(`${what} is cut`);
    }
    // Neighbors' captions never touch.
    const captions = [...popup.querySelectorAll(".bought-piece small")].map(
      (e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return range.getBoundingClientRect();
      },
    );
    captions.forEach((c, i) => {
      if (i && c.left < captions[i - 1].right + 2)
        out.push(`caption ${i} touches the one before`);
    });
    const buttons = [...popup.querySelectorAll(".bought-actions button")];
    for (const b of buttons) {
      const r = rect(b),
        first = rect(buttons[0]);
      if (r.height < 44) out.push(`"${b.textContent}" is ${r.height}px tall`);
      if (Math.abs(r.width - first.width) > 1)
        out.push("the buttons differ in width");
      // The gold block is slanted, 6 px in on each side; 12 px of it stay
      // beside the label.
      const label = rect(b.querySelector("span")!);
      if (label.width + 2 * 18 > r.width || label.height > 30)
        out.push(`"${b.textContent}" is tight in its button`);
    }
    const x = rect(popup.querySelector(".bought-close")!);
    if (x.width < 44 || x.height < 44) out.push("the × is under 44 px");
    return out;
  });
  expect.soft(said, name).toEqual([]);
}
/** The fighter's live drawing, or the still that stands in for it, is in. */
export const drawn = (page: Page) =>
  expect
    .poll(
      () =>
        page.locator(".bought-stage").evaluate((stage) => {
          const live = stage.querySelector(".shop-live-stage");
          return (
            !live ||
            live.matches(".is-ready, .is-frame, .is-still, .is-resting")
          );
        }),
      { timeout: 60_000 },
    )
    .toBe(true);
