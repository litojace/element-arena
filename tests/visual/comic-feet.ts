/**
 * Where a comic's figures stand (owner, 22 Dec: a champion stood on the side
 * of a plant pot, and four friends in a row had their feet at three heights):
 *
 * - figures in one row share one line: their feet are level, or plainly a row
 *   apart;
 * - whoever's feet are lower is nearer, and is drawn on top;
 * - where the backdrop's floor is noted (backdrops/backdrop.ts Floor), feet
 *   are on it, and in front of what stands there, never on its side;
 * - feet are clear of the panel's edge, or cut off well above them: feet that
 *   only just touch it, or only just miss it, look like a slip.
 *
 * Measured on the page as it rests, at each figure's own lowest solid pixels,
 * in percent of the panel (its camera's zoom taken out). One that is up on
 * something, or in the air, says so (`on`, comic-types.ts) and is left out of
 * those: its soles are on that thing's painted top, where the backdrop notes
 * it (`surface`; owner, 1 Jan: feet at a rock's back edge seemed to hover).
 * Left out of all are a shadow on a wall, whoever lies down or is afloat, and
 * feet out of the frame.
 */
import type { Page } from "@playwright/test";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import {
  surfaceUnder,
  type Backdrop,
  type Floor,
} from "../../apps/client/src/story/comic/backdrops/backdrop";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

/** Feet closer than this are level; this far apart, they are two rows. */
const LEVEL = 0.6;
const TWO_ROWS = 4;
/** Soles may be this little past the edge of what they stand on: its line. */
const ON_EDGE = 0.3;
/** Percent of the panel, over its edge and under it, that feet stay out of. */
const EDGE = 3;

const FLOORS: Readonly<Record<string, Floor | undefined>> = Object.fromEntries(
  Object.entries(BACKDROPS as Readonly<Record<string, Backdrop>>).map(
    ([name, { floor }]) => [name, floor],
  ),
);

export interface Foot {
  who: string;
  /** Percent of the panel, from its left and its foot. */
  x: number;
  bottom: number;
  /** Its middle in the backdrop's frame, if that has a picture. */
  frameX?: number;
  /** Its place in the drawing order. */
  order: number;
  on?: string;
  /** Its own width, percent of the panel. */
  width: number;
}

/** How high over the panel's edge someone's feet are, percent (under it: < 0). */
export interface Hem {
  who: string;
  over: number;
}

/** Every standing figure's feet, by panel shown. */
export function standingFeet(page: Page) {
  return page.evaluate((frameWidth) => {
    /** The lowest row of solid pixels, as a share of the picture; one with
     *  something under its feet (your skin's cape, story-comic-skins.spec.ts
     *  holds how far; its own dark shadow) says where its body ends over it,
     *  and one that always floats, where its ground is under it. */
    const lowest = (figure: HTMLCanvasElement) => {
      if (figure.dataset.feet) return Number(figure.dataset.feet);
      const { width, height } = figure;
      const px = figure
        .getContext("2d")!
        .getImageData(0, 0, width, height).data;
      for (let y = height - 1; y > 0; y--) {
        let solid = 0;
        for (let x = 0; x < width; x++)
          if (px[(y * width + x) * 4 + 3] >= 200) solid++;
        // (A spark under its feet is a few pixels wide; a foot that ends in a
        // point, Glacelle's or Prismell's from behind, is not much wider.)
        if (solid >= Math.max(3, width * 0.02)) return (y + 1) / height;
      }
      return 1;
    };
    const panels = document.querySelectorAll<HTMLElement>(
      ".story-comic .sc-page.is-current .sc-panel.is-shown",
    );
    return [...panels].map((panel) => {
      const shot = panel.querySelector(".sc-shot")!.getBoundingClientRect();
      const frame = panel.getBoundingClientRect();
      const ground = panel
        // (One of the whole frame: a boxed picture, a gate, lies in part.)
        .querySelector(
          ".sc-layer.is-mid > img.sc-scene.is-centre:not(.is-boxed)",
        )
        ?.getBoundingClientRect();
      const figures = [
        ...panel.querySelectorAll<HTMLCanvasElement>(
          ".sc-actor:not(.is-silhouette)",
        ),
      ];
      const hems: Hem[] = [];
      // A photograph ends where its paper begins.
      const paper = panel.classList.contains("is-photo")
        ? parseFloat(getComputedStyle(panel).getPropertyValue("--photo-foot"))
        : 0;
      const edge = frame.bottom - paper;
      const feet: Foot[] = figures.flatMap((figure, order) => {
        const box = figure.getBoundingClientRect();
        const foot = box.top + box.height * lowest(figure);
        const seen = box.right > frame.left && box.left < frame.right;
        const { lies, on } = figure.dataset;
        // (Feet on something of their own may be cut by it: a swimmer's.)
        if (seen && lies === undefined && on === undefined)
          hems.push({
            who: figure.dataset.who!,
            over: (100 * (edge - foot)) / frame.height,
          });
        const standing =
          lies === undefined && !figure.classList.contains("is-afloat");
        if (foot > frame.bottom - 2 || !standing) return [];
        const middle = box.left + box.width / 2;
        return {
          who: figure.dataset.who!,
          x: (100 * (middle - shot.left)) / shot.width,
          bottom: (100 * (shot.bottom - foot)) / shot.height,
          frameX:
            ground && (frameWidth * (middle - ground.left)) / ground.width,
          order,
          on,
          width: (100 * box.width) / shot.width,
        };
      });
      return { backdrop: panel.dataset.backdrop!, feet, hems };
    });
  }, FRAME.w);
}

const at = ({ who, x, bottom }: Foot) =>
  `${who} (x ${Math.round(x)}, feet ${bottom.toFixed(1)})`;

function rowProblems(feet: readonly Foot[]) {
  const out: string[] = [];
  for (const a of feet)
    for (const b of feet) {
      const apart = b.bottom - a.bottom;
      if (apart > LEVEL && apart < TWO_ROWS)
        out.push(`feet not on one line: ${at(a)} and ${at(b)}`);
      const touching = Math.abs(a.x - b.x) < (a.width + b.width) / 2;
      if (apart >= TWO_ROWS && touching && a.order < b.order)
        out.push(`${at(a)} is nearer, but drawn behind ${at(b)}`);
    }
  return out;
}

function floorProblems(feet: readonly Foot[], floor: Floor) {
  return feet.flatMap((foot) => {
    const { frameX, bottom } = foot;
    if (bottom > floor.wall + LEVEL)
      return [`${at(foot)} is off the floor, which ends at ${floor.wall}`];
    if (frameX === undefined) return [];
    return (floor.things ?? [])
      .filter(
        (t) =>
          frameX > t.from &&
          frameX < t.to &&
          bottom > t.foot &&
          bottom < (t.top ?? Infinity),
      )
      .map((t) => `${at(foot)} stands in ${t.what} (its foot: ${t.foot})`);
  });
}

/** Whoever is up on a thing: soles between its top's front and back edge. */
function topProblems(feet: readonly Foot[], floor: Floor | undefined) {
  return feet.flatMap((foot) => {
    const top = surfaceUnder(floor, foot.on);
    if (!top) return [];
    const { back, front } = top;
    return foot.bottom > back + ON_EDGE || foot.bottom < front - ON_EDGE
      ? [`${at(foot)} is not on ${foot.on}'s top (${front} to ${back})`]
      : [];
  });
}

const hemProblems = (hems: readonly Hem[]) =>
  hems
    .filter(({ over }) => Math.abs(over) < EDGE)
    .map(
      ({ who, over }) =>
        `${who}'s feet are on the panel's edge (${over.toFixed(1)}% over it): leave ${EDGE}% of floor under them, or cut higher`,
    );

/** What is wrong with where the page's figures stand. */
export async function feetProblems(page: Page) {
  const out: string[] = [];
  for (const { backdrop, feet, hems } of await standingFeet(page)) {
    const standing = feet.filter((f) => !f.on);
    const floor = FLOORS[backdrop];
    out.push(
      ...hemProblems(hems),
      ...rowProblems(standing),
      ...topProblems(feet, floor),
      ...(floor ? floorProblems(standing, floor) : []),
    );
  }
  return out;
}
