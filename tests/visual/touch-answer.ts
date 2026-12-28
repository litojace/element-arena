import type { CDPSession, Page } from "@playwright/test";
import { answers } from "./in-time";
import { whereStuck } from "./stuck-page";

/** One finger's event, as the browser's own input takes it. */
export interface Touch {
  type: "touchStart" | "touchMove" | "touchEnd";
  touchPoints: { x: number; y: number }[];
}

/** How long a touch or the page may take to answer (ms). On CI's browser with
 * its machine slowed to a third, every touch of four sweeps stayed under it. */
const ANSWER_MS = 20_000;

/** A touch the browser never answered: nothing after it can be trusted. */
export class TouchUnanswered extends Error {}

/** What else the browser is busy with: pages of other tests, left open. */
function otherPages(page: Page) {
  const others = (page.context().browser()?.contexts() ?? [])
    .filter((context) => context !== page.context())
    .flatMap((context) => context.pages().map((other) => other.url()));
  return others.length
    ? ` (left open beside it by another test: ${others.join(", ")})`
    : "";
}

/**
 * Sends a touch and waits for the page to take it. The browser gives this no
 * time limit: one that is never answered held a whole test until its budget
 * ran out, fifteen minutes with no word of why (27 Dec 2026, six runs). So it
 * fails here, and says which of three it was:
 * - the page is frozen, and in which function (stuck-page.ts);
 * - its scripts run but the browser draws no more frames;
 * - the page runs and draws, and only the touch went unanswered. The page
 *   may stop drawing at its next change (seen on CI), so this ends a test too.
 * Those six runs had a battle still being drawn in another test's page.
 */
export async function sendTouch(
  page: Page,
  cdp: CDPSession,
  touch: Touch,
  ms = ANSWER_MS,
) {
  const sent = cdp.send("Input.dispatchTouchEvent", touch);
  if (await answers(sent, ms)) return;
  // Given up on: its late failure, when the page closes, is no news.
  sent.catch(() => undefined);
  const spot = touch.touchPoints[0];
  const at = spot ? ` at ${Math.round(spot.x)},${Math.round(spot.y)}` : "";
  throw new TouchUnanswered(
    `${touch.type}${at} got no answer in ${ms / 1000} s: ${await stateOf(page, ms)}${otherPages(page)}`,
  );
}

/** How a page that left a touch unanswered is doing. */
async function stateOf(page: Page, ms: number) {
  const runs = page.evaluate(() => 1);
  if (!(await answers(runs, ms))) {
    runs.catch(() => undefined);
    return `the page is frozen in ${await whereStuck(page)}`;
  }
  const draws = page.evaluate(
    () => new Promise((next) => requestAnimationFrame(next)),
  );
  if (!(await answers(draws, ms))) {
    draws.catch(() => undefined);
    return "the page's scripts run, but the browser draws no more frames";
  }
  return "the page runs and draws, only the touch was lost";
}
