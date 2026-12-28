import type { Page } from "@playwright/test";

/**
 * Remembers, from before the page opens, the delay (ms) each element's last
 * script animation was asked for: `window.__askedDelays`, a WeakMap by
 * element. A test then judges a reveal's beats on the elements in sight,
 * however late it looks. `getAnimations()` can't tell once a reveal is over:
 * CI's Chromium 141 drops finished animations from it whenever it collects
 * garbage (27 Dec 2026, 24 times of 24), though what they show stays.
 */
export const rememberDelays = (page: Page) =>
  page.addInitScript(() => {
    const asked = new WeakMap<Element, number>();
    (window as any).__askedDelays = asked;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      const delay = typeof options === "object" ? (options.delay ?? 0) : 0;
      asked.set(this, delay);
      return animate.call(this, keyframes, options);
    };
  });
