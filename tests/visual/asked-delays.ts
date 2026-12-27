import type { Page } from "@playwright/test";

/**
 * Remembers, from before the page opens, the delay (ms) each element's last
 * script animation was asked for: `window.__askedDelays`, a WeakMap by
 * element. A test then judges a reveal's beats on the elements in sight,
 * however late it looks: `getAnimations()` read once the reveal was over
 * came back empty on a CI runner (27 Dec 2026).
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
