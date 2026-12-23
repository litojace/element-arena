/**
 * Bubbles are placed by where everyone ends up, so one can cover the face of
 * somebody still on the way there: Coral's hid half of Tidefin's for five
 * seconds, till Tidefin ran past (chapter 2's pearls, 22 Dec).
 */
import type { Page } from "@playwright/test";
import {
  actorFrame,
  cameraOf,
  motionEnds,
} from "../../apps/client/src/story/comic/comic-timing";
import type {
  ComicActor,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { holds } from "../../apps/client/src/story/comic/bubbles/oval";

/** A box in the panel, px. */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Point {
  x: number;
  y: number;
}
/** The panel as it stands at rest: its bubbles and its heads. */
interface AtRest {
  w: number;
  h: number;
  bubbles: Box[];
  heads: { actor: number; who: string; head: Point[] }[];
}

/** A head this much covered for this long, ms, is hidden: less is a bubble
 *  brushing past somebody while the camera settles. */
const HIDDEN = { share: 0.1, ms: 1000 };
/** When a bubble that comes in is there to cover anything, ms. */
const COMING_IN = 300;
const STEP = 100;

/** Each face of the current page that a bubble hides on its way. A comic
 *  that isn't the game's yet (comics.ts) can give its panels. */
export async function hiddenOnTheWay(
  page: Page,
  panels?: readonly ComicPanel[],
) {
  const shown = await page
    .locator(".story-comic")
    .evaluate(({ dataset }: HTMLElement) => ({ ...dataset }));
  panels ??= COMICS.find((c) => c.id === shown.comic)?.pages.find(
    (p) => p.id === shown.page,
  )?.panels;
  const out: string[] = [];
  for (const [i, panel] of (panels ?? []).entries())
    out.push(...hiddenIn(panel, await atRest(page, i)));
  return out;
}

const atRest = (page: Page, index: number): Promise<AtRest> =>
  page
    .locator(".story-comic .sc-page.is-current .sc-panel")
    .nth(index)
    .evaluate((panel) => {
      const frame = panel.getBoundingClientRect();
      const boxOf = (e: Element) => {
        const at = e.getBoundingClientRect();
        return {
          x: at.left - frame.left,
          y: at.top - frame.top,
          w: at.width,
          h: at.height,
        };
      };
      /** Spots all over a figure's painted head, from its top to its chin. */
      const headOf = (c: HTMLCanvasElement) => {
        const { width, height } = c;
        const px = c.getContext("2d")!.getImageData(0, 0, width, height).data;
        const painted = (x: number, y: number) =>
          px[(y * width + x) * 4 + 3] > 90;
        const step = Math.max(1, Math.round(height / 60));
        const spots: { x: number; y: number }[] = [];
        for (let y = 0; y < height; y += step)
          for (let x = 0; x < width; x += step)
            if (painted(x, y)) spots.push({ x, y });
        if (!spots.length) return [];
        const top = spots[0].y;
        const tall = spots.at(-1)!.y - top;
        const chin = c.dataset.face ? JSON.parse(c.dataset.face).bottom : 0.6;
        const at = boxOf(c);
        return spots
          .filter(({ y }) => y <= top + tall * chin)
          .map(({ x, y }) => ({
            x: at.x + (at.w * x) / width,
            y: at.y + (at.h * y) / height,
          }));
      };
      const figures = [
        ...panel.querySelectorAll<HTMLCanvasElement>("canvas.sc-actor"),
      ].filter(({ dataset: d }) => d.who && d.faceless === undefined);
      return {
        w: frame.width,
        h: frame.height,
        bubbles: [...panel.querySelectorAll(".sc-bubble")].map(boxOf),
        heads: figures.map((c) => ({
          actor: Number(c.dataset.actor),
          who: c.dataset.who!,
          head: headOf(c),
        })),
      };
    });

/** How far along the camera is, `time` (0-1) through its move: story.css's
 *  cubic-bezier(0.3, 0, 0.3, 1). */
function eased(time: number) {
  const on = (s: number, p: number, q: number) =>
    3 * s * (1 - s) ** 2 * p + 3 * s ** 2 * (1 - s) * q + s ** 3;
  let [low, high] = [0, 1];
  for (let i = 0; i < 20; i++) {
    const s = (low + high) / 2;
    if (on(s, 0.3, 0.3) < time) low = s;
    else high = s;
  }
  return on(low, 0, 1);
}

/** Where the camera is `ms` into the panel. */
export function shotAt(panel: ComicPanel, ms: number) {
  const { from, to, ms: takes } = cameraOf(panel);
  const share = eased(takes ? Math.min(1, ms / takes) : 1);
  const between = (a: number, b: number) => a + (b - a) * share;
  return {
    x: between(from.x, to.x),
    y: between(from.y, to.y),
    zoom: between(from.zoom, to.zoom),
  };
}

/** Where a spot on somebody is at `ms`, from where it is at rest; none while
 *  they can't be seen. */
function wayOf(
  panel: ComicPanel,
  actor: ComicActor,
  size: { w: number; h: number },
  ms: number,
): ((rest: Point) => Point) | undefined {
  const way = actorFrame(actor, ms, ms - 1, () => true);
  if (way.alpha < 0.3) return undefined;
  const last = cameraOf(panel).to;
  const shot = shotAt(panel, ms);
  const moved = (
    at: number,
    side: number,
    was: number,
    by: number,
    now: number,
  ) =>
    side / 2 +
    ((at - side / 2 - (was / 100) * side) / last.zoom + by) * shot.zoom +
    (now / 100) * side;
  const up = (way.dy * actor.spot.height * size.h) / 100;
  return ({ x, y }) => ({
    x: moved(x, size.w, last.x, way.dx * size.w, shot.x),
    y: moved(y, size.h, last.y, up, shot.y),
  });
}

function hiddenIn(panel: ComicPanel, rest: AtRest): string[] {
  const out: string[] = [];
  const end = motionEnds(panel);
  for (const { actor: index, who, head } of rest.heads) {
    const actor = panel.actors[index];
    if (!actor || actor.silhouette || !head.length) continue;
    (panel.bubbles ?? []).forEach((bubble, i) => {
      const box = rest.bubbles[i];
      if (!box) return;
      const [a, b] = [box.w / 2, box.h / 2];
      const paper = { x: box.x + a, y: box.y + b, a, b };
      let hidden = 0;
      let worst = { share: 0, ms: 0 };
      const until = Math.min(end, bubble.until ?? end);
      for (let ms = (bubble.at ?? 0) + COMING_IN; ms <= until; ms += STEP) {
        const at = wayOf(panel, actor, rest, ms);
        const share = at
          ? head.filter((p) => holds(paper, at(p))).length / head.length
          : 0;
        if (share > HIDDEN.share) hidden += STEP;
        if (share > worst.share) worst = { share, ms };
      }
      if (hidden >= HIDDEN.ms)
        out.push(
          `${who}'s head is under "${bubble.line}" for ${hidden} ms, ${Math.round(worst.share * 100)}% of it at ${worst.ms} ms`,
        );
    });
  }
  return out;
}
