import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  cameraOf,
  easeInOut,
  throughCamera,
} from "../../apps/client/src/story/comic/comic-timing";
import type {
  ComicPanel,
  ComicBubble,
} from "../../apps/client/src/story/comic/comic-types";

/**
 * A bubble's tail points at its speaker where the camera comes to rest, and
 * does not follow it there. A bubble that pops in at the start of a big move
 * points at the sky, or lies over the speaker's own face, until the camera
 * has arrived.
 */
const AT_REST = 1e9;
/** The bubble is in, ms after it starts to. */
const POPPED = 200;
/** How far off a tail may point when its bubble comes, in its speaker's
 *  heights. */
const FARTHEST = 0.5;
/** Pages from before this check, a little over it (0.52 to 0.85). This list
 *  may only shrink. */
const KNOWN = [
  "ch1.knock/they-want-in",
  "ch1.rump/champion",
  "ch2.roof-clear/clear",
  "ch2.slide/again",
];

/** The camera's shot at `ms`. */
const shotAt = (panel: ComicPanel, ms: number) => {
  const { from, to, ms: takes, at = 0 } = cameraOf(panel);
  const k = easeInOut((ms - at) / takes);
  const mid = (a: number, b: number) => a + (b - a) * k;
  return {
    x: mid(from.x, to.x),
    y: mid(from.y, to.y),
    zoom: mid(from.zoom, to.zoom),
  };
};

/** How far a bubble's tail is from its speaker's head as it pops in, in the
 *  speaker's heights; none for a speaker who isn't in the picture. */
const tailOff = (panel: ComicPanel, bubble: ComicBubble) => {
  const speaker = panel.actors.find(({ who }) => who === bubble.who);
  if (!speaker) return undefined;
  // In hundredths of the panel's height, on an 844 by 390 phone.
  const box = { width: 306 * panel.width, height: 100 };
  const { x, bottom, height } = speaker.spot;
  const head = { x: (x / 100) * box.width, y: 100 - bottom - height };
  const seen = (ms: number) => throughCamera(head, box, shotAt(panel, ms));
  const now = seen((bubble.at ?? 0) + POPPED);
  const then = seen(AT_REST);
  const { zoom } = shotAt(panel, AT_REST);
  return Math.hypot(now.x - then.x, now.y - then.y) / (height * zoom);
};

const tails = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.flatMap((panel) =>
      (panel.bubbles ?? []).flatMap((bubble) => {
        const off = tailOff(panel, bubble);
        const where = `${comic.id}/${page.id}`;
        return off === undefined ? [] : [{ where, line: bubble.line, off }];
      }),
    ),
  ),
);

describe("a bubble comes once the camera has its speaker in place", () => {
  it("is checked on the comics' speakers", () => {
    expect(tails.length).toBeGreaterThan(200);
  });

  it("points at its speaker from the start", () => {
    const far = tails.filter(
      ({ where, off }) => off > FARTHEST && !KNOWN.includes(where),
    );
    expect(far).toEqual([]);
  });

  it("lists only pages that still need it", () => {
    const over = tails.filter(({ off }) => off > FARTHEST);
    expect(KNOWN.filter((page) => !over.some((t) => t.where === page))).toEqual(
      [],
    );
  });
});
