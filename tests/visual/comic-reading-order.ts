/**
 * Bubbles are read in the order they are said: across, then down. The
 * strictest of what three chapters' checks held (22 Dec): an answer that is
 * read first spoils what it answers (chapter 5's white photo).
 */
import type { Page } from "@playwright/test";

/** A bubble's paper, or its name, in the panel, px. */
export interface Paper {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Said {
  text: string;
  who: string;
  paper: Paper;
  name?: Paper;
  /** When it comes and goes, ms. */
  at: number;
  until: number;
}

/** Two edges this near may touch, px. */
const EDGE = 4;

/**
 * What makes `later` read before `first`, or nothing. Two of one speaker's
 * may stand closer: joined, they lead the eye on by themselves.
 */
export function readBefore(
  first: Paper,
  later: Paper,
  oneSpeaker: boolean,
): string | undefined {
  const lower = later.y - first.y;
  const left = first.x + first.w / 2 - (later.x + later.w / 2);
  const middleLower = lower + (later.h - first.h) / 2;
  const below = lower >= first.h - EDGE;
  const says = (where: string) => `${where}, ${Math.round(lower)} px lower`;
  if (below) return undefined;
  // Above it, or as good as.
  if (middleLower < first.h * (left < 0 ? -0.5 : oneSpeaker ? 0.3 : 0.4))
    return says("too high");
  // Of two side by side, the one that starts higher.
  if (left > 0 && lower < 0) return says("starts higher");
  // To the left: clearly beside it, or hardly lower.
  if (left > 0.35 * (first.w + later.w)) return says("beside it to the left");
  if (left > 24 && lower < first.h * 0.7)
    return says("back to the left and hardly lower");
  if (oneSpeaker) return undefined;
  // An answer stands clear to the right, or begins half a bubble lower and
  // no further left, or waits under the whole of what it answers.
  if (later.x >= first.x + first.w)
    return lower > -first.h / 2 ? undefined : says("too high");
  if (later.x < first.x - EDGE) return says("further left and not under it");
  return lower >= first.h / 2 ? undefined : says("over it, hardly lower");
}

/** Whether a name stands on another bubble (its lower edge may be touched). */
export const nameOn = (name: Paper, other: Paper) =>
  name.x < other.x + other.w &&
  name.x + name.w > other.x &&
  name.y < other.y + other.h - EDGE &&
  name.y + name.h > other.y;

/** What is read out of turn on the current page. */
export async function readingOrderProblems(page: Page) {
  const panels = await page
    .locator(".story-comic .sc-page.is-current .sc-panel")
    .evaluateAll((panels) =>
      panels.map((panel) =>
        [...panel.querySelectorAll<HTMLElement>(".sc-bubble")].map(
          (b): Said => {
            const boxOf = (e: Element) => {
              const { x, y, width: w, height: h } = e.getBoundingClientRect();
              return { x, y, w, h };
            };
            const ms = (name: string, none: number) =>
              parseFloat(b.style.getPropertyValue(name)) || none;
            return {
              text: b.querySelector(".sc-words")!.textContent!.slice(0, 40),
              who: b.dataset.who!,
              paper: boxOf(b),
              name: b.classList.contains("is-named")
                ? boxOf(b.querySelector(".sc-who")!)
                : undefined,
              at: ms("--at", 0),
              until: ms("--until", Infinity),
            };
          },
        ),
      ),
    );
  const out: string[] = [];
  for (const bubbles of panels)
    bubbles.forEach((first, i) => {
      bubbles.forEach((other, j) => {
        if (first.until <= other.at || other.until <= first.at) return;
        if (i !== j && first.name && nameOn(first.name, other.paper))
          out.push(`the name of "${first.text}" is on "${other.text}"`);
        if (j <= i) return;
        const oneSpeaker = first.who === other.who;
        const why = readBefore(first.paper, other.paper, oneSpeaker);
        if (why)
          out.push(
            `"${other.text}" is read before "${first.text}", said first (${why})`,
          );
      });
    });
  return out;
}
