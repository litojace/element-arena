/**
 * The light that opens where Fawnfare and you touch, and becomes panel 17's
 * page (docs/story/finale.md, "The cut"): it grows from the touch until it
 * covers the screen, the page is put up under it, and it thins out off the
 * page. HTML over everything, moved by the compositor alone, so nothing the
 * page does while it goes up can make it stutter. It takes the taps while
 * it is there: a second press on the button never turns the page.
 * With Reduce motion it grows nowhere: it fades in whole, and out.
 */
export const TOUCH_LIGHT = {
  /** From the touch to a covered screen, and off the page again (ms). */
  growMs: 240,
  thinMs: 620,
  /** Share of its radius that is solid; the rest is its soft edge. */
  solid: 0.72,
};

export interface ScreenPoint {
  x: number;
  y: number;
}

/** The light's radius: its solid part reaches the farthest corner. */
export const lightRadius = (
  at: ScreenPoint,
  { width, height }: { width: number; height: number },
) =>
  Math.hypot(Math.max(at.x, width - at.x), Math.max(at.y, height - at.y)) /
  TOUCH_LIGHT.solid;

/** Open the light at `at`; `covered` runs once it hides the screen. */
export function openTouchLight(
  at: ScreenPoint,
  reduced: boolean,
  covered: () => void,
) {
  const cover = document.createElement("div");
  cover.className = "touch-light";
  cover.setAttribute("aria-hidden", "true");
  const light = document.createElement("i");
  const r = lightRadius(at, {
    width: window.innerWidth,
    height: window.innerHeight,
  });
  light.style.cssText = `left:${at.x - r}px;top:${at.y - r}px;width:${2 * r}px;height:${2 * r}px`;
  light.style.setProperty("--solid", `${TOUCH_LIGHT.solid * 100}%`);
  cover.append(light);
  document.body.append(cover);
  light.animate(
    reduced
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { opacity: 0, transform: "scale(0.02)" },
          { opacity: 1, transform: "scale(0.12)", offset: 0.25 },
          { opacity: 1, transform: "none" },
        ],
    { duration: TOUCH_LIGHT.growMs, easing: "ease-in", fill: "both" },
  );
  setTimeout(() => {
    covered();
    cover.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: TOUCH_LIGHT.thinMs,
      easing: "ease-out",
      fill: "both",
    });
    setTimeout(() => cover.remove(), TOUCH_LIGHT.thinMs);
  }, TOUCH_LIGHT.growMs);
}
