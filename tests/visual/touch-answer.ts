import type { CDPSession, Page } from "@playwright/test";
import { whereStuck } from "./stuck-page";
import { dump } from "./tmp-dump";

/** One finger's event, as the browser's own input takes it. */
export interface Touch {
  type: "touchStart" | "touchMove" | "touchEnd";
  touchPoints: { x: number; y: number }[];
}

/** How long a touch or the page may take to answer (ms). On CI's browser with
 * its machine slowed to a third, every touch of four sweeps stayed under it. */
const ANSWER_MS = 20_000;

/** The page answers nothing, or draws nothing: a dead screen either way. */
export class PageFrozen extends Error {}

/** Whether `asked` answers in time (its own error passes through). */
async function answers(asked: Promise<unknown>, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<false>((done) => {
    timer = setTimeout(() => done(false), ms);
  });
  try {
    return await Promise.race([asked.then(() => true as const), late]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Sends a touch and waits for the page to take it. The browser gives this no
 * time limit: one that is never answered held a whole test until its budget
 * ran out, fifteen minutes with no word of why (27 Dec 2026, three runs). So it
 * fails here, and says which of three it was:
 * - the page is frozen, and in which function (stuck-page.ts);
 * - its scripts run but the browser draws no more frames. Finger moves wait
 *   for the next frame, so this is how a stopped renderer first shows, and
 *   the page hangs for good at its next change (CI, 28 Dec 2026, twice);
 * - only the touch went unanswered.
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
  if (ms === ANSWER_MS) await dump(page, "touch").catch((e) => console.log("DIAG dump failed", String(e)));
  const spot = touch.touchPoints[0];
  const which = `${touch.type}${spot ? ` at ${Math.round(spot.x)},${Math.round(spot.y)}` : ""} got no answer in ${ms / 1000} s`;
  const runs = await answers(
    page.evaluate(() => 1),
    ms,
  );
  if (!runs)
    throw new PageFrozen(
      `${which}: the page is frozen in ${await whereStuck(page)}`,
    );
  const draws = await answers(
    page.evaluate(() => new Promise((next) => requestAnimationFrame(next))),
    ms,
  );
  if (!draws)
    throw new PageFrozen(
      `${which}: the page's scripts run, but the browser draws no more frames`,
    );
  throw new Error(`${which}: the page runs and draws, only the touch was lost`);
}
