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

/** A box in the panel, px. */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** The panel as it stands at rest: its bubbles' words and its faces. */
interface AtRest {
  w: number;
  h: number;
  words: Box[];
  faces: { actor: number; who: string; box: Box }[];
}

/** A face this much covered for this long, ms, is hidden. */
const HIDDEN = { share: 0.25, ms: 300 };
/** The paper round a bubble's words, px. */
const PAPER = 7;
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
      /** The painted part of a figure, in shares of its canvas. */
      const paintedOf = (c: HTMLCanvasElement) => {
        const px = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
        let [left, right, top, bottom] = [c.width, 0, c.height, 0];
        for (let y = 0; y < c.height; y++)
          for (let x = 0; x < c.width; x++)
            if (px.data[(y * c.width + x) * 4 + 3] > 90) {
              left = Math.min(left, x);
              right = Math.max(right, x);
              top = Math.min(top, y);
              bottom = Math.max(bottom, y);
            }
        return {
          x: left / c.width,
          y: top / c.height,
          w: Math.max(0, right - left) / c.width,
          h: Math.max(0, bottom - top) / c.height,
        };
      };
      const faceOf = (c: HTMLCanvasElement) => {
        const [canvas, painted] = [boxOf(c), paintedOf(c)];
        const face = c.dataset.face
          ? JSON.parse(c.dataset.face)
          : { left: 0.15, right: 0.85, top: 0.1, bottom: 0.65 };
        const [w, h] = [canvas.w * painted.w, canvas.h * painted.h];
        return {
          x: canvas.x + canvas.w * painted.x + w * face.left,
          y: canvas.y + canvas.h * painted.y + h * face.top,
          w: w * (face.right - face.left),
          h: h * (face.bottom - face.top),
        };
      };
      const figures = [
        ...panel.querySelectorAll<HTMLCanvasElement>("canvas.sc-actor"),
      ].filter(({ dataset: d }) => d.who && d.faceless === undefined);
      return {
        w: frame.width,
        h: frame.height,
        words: [...panel.querySelectorAll(".sc-bubble")].map(boxOf),
        faces: figures.map((c) => ({
          actor: Number(c.dataset.actor),
          who: c.dataset.who!,
          box: faceOf(c),
        })),
      };
    });

/** The camera `ms` in (story.css eases it; near enough to this). */
function shotAt(panel: ComicPanel, ms: number) {
  const { from, to, ms: takes } = cameraOf(panel);
  const share = takes ? Math.min(1, ms / takes) : 1;
  const eased = share * share * (3 - 2 * share);
  const between = (a: number, b: number) => a + (b - a) * eased;
  return {
    x: between(from.x, to.x),
    y: between(from.y, to.y),
    zoom: between(from.zoom, to.zoom),
  };
}

/** Where a face is at `ms`, from where it is at rest; none if unseen. */
function faceAt(
  panel: ComicPanel,
  actor: ComicActor,
  rest: Box,
  size: { w: number; h: number },
  ms: number,
): Box | undefined {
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
  return {
    x: moved(rest.x, size.w, last.x, way.dx * size.w, shot.x),
    y: moved(
      rest.y,
      size.h,
      last.y,
      (way.dy * actor.spot.height * size.h) / 100,
      shot.y,
    ),
    w: (rest.w * shot.zoom) / last.zoom,
    h: (rest.h * shot.zoom) / last.zoom,
  };
}

/** How much of a face is under a bubble's paper, 0–1. */
function covered(face: Box, words: Box) {
  const across =
    Math.min(face.x + face.w, words.x + words.w + PAPER) -
    Math.max(face.x, words.x - PAPER);
  const down =
    Math.min(face.y + face.h, words.y + words.h + PAPER) -
    Math.max(face.y, words.y - PAPER);
  return (Math.max(0, across) * Math.max(0, down)) / (face.w * face.h);
}

function hiddenIn(panel: ComicPanel, rest: AtRest): string[] {
  const out: string[] = [];
  const end = motionEnds(panel);
  for (const { actor: index, who, box } of rest.faces) {
    const actor = panel.actors[index];
    if (!actor || actor.silhouette || !box.w || !box.h) continue;
    (panel.bubbles ?? []).forEach((bubble, i) => {
      if (!rest.words[i]) return;
      let hidden = 0;
      let worst = { share: 0, ms: 0 };
      const until = Math.min(end, bubble.until ?? end);
      for (let ms = (bubble.at ?? 0) + COMING_IN; ms <= until; ms += STEP) {
        const face = faceAt(panel, actor, box, rest, ms);
        const share = face ? covered(face, rest.words[i]) : 0;
        if (share > HIDDEN.share) hidden += STEP;
        if (share > worst.share) worst = { share, ms };
      }
      if (hidden >= HIDDEN.ms)
        out.push(
          `${who}'s face is under "${bubble.line}" for ${hidden} ms, ${Math.round(worst.share * 100)}% of it at ${worst.ms} ms`,
        );
    });
  }
  return out;
}
