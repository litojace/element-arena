import type { Page } from "@playwright/test";

/**
 * From now on the clicks of a finger or the mouse count 0 (`detail`), as a
 * key's do and as Chromium 141 counts a finger's that lifts after a long
 * hold: nothing may take them for a key's (input/click-origin.ts).
 */
export const uncountClicks = (page: Page) =>
  page.evaluate(() => {
    const counted = Object.getOwnPropertyDescriptor(
      UIEvent.prototype,
      "detail",
    )!;
    Object.defineProperty(UIEvent.prototype, "detail", {
      ...counted,
      get(this: PointerEvent) {
        const pointers = this.type === "click" && !!this.pointerType;
        return pointers ? 0 : counted.get!.call(this);
      },
    });
  });
