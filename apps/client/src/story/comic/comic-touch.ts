/**
 * Two figures who touch in a panel (ComicPanel.touch): how far apart they
 * stand comes from their own painted outlines, so any champion in any skin
 * is met where it really is, whatever its shape. The figure to the left
 * looks right; the one to the right reaches it with the part of itself the
 * panel names (Fawnfare's brow). The point where they meet stands on the
 * actors' shared `spot.x`.
 */
import { inItsStone, type PaintedPose } from "./comic-actors";
import type { ComicActor, ComicPanel } from "./comic-types";

/**
 * A figure's body on one side, in shares of its height: its edge on each
 * row of it (figure-box.ts), from the top down, as how far right of the
 * figure's middle it is (under 0: left of it), or undefined on a row with
 * no body.
 */
export type Outline = readonly (number | undefined)[];

/** How opaque a pixel is to be part of the figure (0–255). */
const SOLID = 128;
/** The rows a figure is measured on: finer than an outline's own line. */
const ROWS = 200;
/** What of a figure is met. */
interface Met {
  /** It is solid this many rows to each side. */
  thick: number;
  /** Its pieces from this share of the largest one's size. */
  pieces: number;
}
/**
 * The body, all one piece: a spark, a ring of light with its gems and a
 * whisker are not, so nobody is met at one.
 */
const BODY: Met = { thick: 5, pieces: 1 };
/** And what it holds, down to a spear's tip; no spark. */
const WITH_HANDS: Met = { thick: 1, pieces: 0.04 };

/** An outline's row this far up the figure (0 its feet, 1 its top). */
const rowOf = (outline: Outline, up: number) =>
  Math.floor((1 - up) * outline.length);

interface Standing {
  outline: Outline;
  /** Its height and where its feet are, in shares of the panel's height. */
  height: number;
  bottom: number;
}

/**
 * How far right of its place `right` stands to touch `left` `deep` into it
 * with the rows of it between `reach` (0 its feet, 1 its top), and where
 * the two meet: `at` right of `left`'s middle, in shares of the panel's
 * height as `aside` is, and `about` this far up it (0 its feet, 1 its top).
 * Undefined if those rows pass `left` by.
 */
export function touching(
  left: Standing,
  right: Standing,
  { deep, reach: [low, high] }: { deep: number; reach: readonly number[] },
) {
  let closest: { gap: number; at: number; about: number } | undefined;
  right.outline.forEach((e, row) => {
    const own = 1 - (row + 0.5) / right.outline.length;
    if (e === undefined || own < low || own > high) return;
    const up = right.bottom + own * right.height;
    const about = (up - left.bottom) / left.height;
    const met = left.outline[rowOf(left.outline, about)];
    if (met === undefined) return;
    const at = met * left.height;
    const gap = e * right.height - at;
    if (!closest || gap < closest.gap) closest = { gap, at, about };
  });
  return (
    closest && {
      aside: -closest.gap - deep,
      at: closest.at,
      about: closest.about,
    }
  );
}

/** 1 for each pixel with only solid ones round it (`thick` to each side). */
function coreOf({ width, height, data }: Picture, thick: number) {
  // How many solid pixels lie above and left of each, itself included.
  const sum = new Int32Array((width + 1) * (height + 1));
  const at = (x: number, y: number) => y * (width + 1) + x;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      sum[at(x + 1, y + 1)] =
        (data[(y * width + x) * 4 + 3] >= SOLID ? 1 : 0) +
        sum[at(x, y + 1)] +
        sum[at(x + 1, y)] -
        sum[at(x, y)];
  const core = new Uint8Array(width * height);
  const across = thick * 2 + 1;
  for (let y = thick; y < height - thick; y++)
    for (let x = thick; x < width - thick; x++) {
      const [l, t, r, b] = [x - thick, y - thick, x + thick + 1, y + thick + 1];
      const solid =
        sum[at(r, b)] - sum[at(l, b)] - sum[at(r, t)] + sum[at(l, t)];
      if (solid === across * across) core[y * width + x] = 1;
    }
  return core;
}

/** The pixels of a core's pieces, from `share` of the largest one's size. */
function largePieces(core: Uint8Array, width: number, share: number) {
  const seen = new Uint8Array(core.length);
  const pieces: number[][] = [];
  for (let start = 0; start < core.length; start++) {
    if (!core[start] || seen[start]) continue;
    const piece = [start];
    seen[start] = 1;
    // A core never reaches the picture's edge: no step leaves its row.
    for (let i = 0; i < piece.length; i++)
      for (const step of [-1, 1, -width, width]) {
        const next = piece[i] + step;
        if (!core[next] || seen[next]) continue;
        seen[next] = 1;
        piece.push(next);
      }
    pieces.push(piece);
  }
  const least = Math.max(0, ...pieces.map((p) => p.length)) * share;
  return pieces.filter((p) => p.length >= least).flat();
}

type Picture = Pick<ImageData, "width" | "height" | "data">;
/** The outline of a figure's picture on its right or left side. */
export function outlineOf(
  picture: Picture,
  side: "left" | "right",
  { thick, pieces } = BODY,
): Outline {
  const { width, height } = picture;
  const foremost = new Map<number, number>();
  for (const pixel of largePieces(coreOf(picture, thick), width, pieces)) {
    const y = Math.floor(pixel / width),
      x = pixel % width,
      out = side === "left" ? x - thick : x + thick + 1,
      so = foremost.get(y) ?? out;
    foremost.set(y, side === "left" ? Math.min(so, out) : Math.max(so, out));
  }
  return Array.from({ length: height }, (_, y) => {
    const x = foremost.get(y);
    return x === undefined ? undefined : (x - width / 2) / height;
  });
}

/**
 * The pixels of a painted pose's figure alone, at the size it is measured;
 * `wider`: all that is drawn beside it too (the stone it sleeps in, a
 * paddle swung).
 */
function pixelsOf(
  { canvas, picture, figure }: PaintedPose,
  wider: boolean,
): Picture {
  const small = document.createElement("canvas");
  const middle = (figure.left + figure.right) / 2;
  const half = wider
    ? Math.max(middle - picture.left, picture.right - middle)
    : figure.right - middle;
  const wide = half * 2,
    tall = figure.bottom - figure.top;
  small.height = ROWS;
  small.width = Math.round((wide / tall) * ROWS);
  const g = small.getContext("2d", { willReadFrequently: true });
  if (!g) throw new Error("comic-touch: no 2D context to measure a figure");
  const zoom = canvas.width / (picture.right - picture.left);
  g.drawImage(
    canvas,
    (middle - half - picture.left) * zoom,
    (figure.top - picture.top) * zoom,
    wide * zoom,
    tall * zoom,
    0,
    0,
    small.width,
    small.height,
  );
  return g.getImageData(0, 0, small.width, small.height);
}

/** Who strikes in `panel` (ComicPanel.touch), as it strikes. */
export function striking({
  touch,
  actors,
}: ComicPanel): ComicActor | undefined {
  const actor = touch?.strikes && actors.find((a) => a.who === touch.on);
  if (!actor) return undefined;
  const { pose, at } = touch.strikes!;
  return { ...actor, pose, at, beats: undefined, holds: undefined };
}

/** It leans, if it does, round where it is touched. */
const givesWay = (a: ComicActor, about: number): ComicActor =>
  a.leans ? { ...a, leans: { ...a.leans, about } } : a;

/**
 * The panel's actors, the two who touch moved together so that they meet
 * on their `spot.x`; `still` gives an actor's painted pose.
 */
export function settleTouch(
  panel: ComicPanel,
  still: (a: ComicActor) => PaintedPose | undefined,
): ComicActor[] {
  const { touch, actors } = panel;
  if (!touch) return actors;
  const seen = (who: ComicActor["who"], side: "left" | "right", met: Met) => {
    const actor = actors.find((a) => a.who === who);
    const stands = actor && still(actor);
    // (Who still wakes is met at its stone, which comes off later.)
    const as =
      actor &&
      (inItsStone(actor) ?? (who === touch.on ? striking(panel) : undefined));
    const painted = as ? still(as) : stands;
    return (
      actor &&
      stands &&
      painted && {
        actor,
        // (From where it stands, whatever it is met as.)
        outline: outlineOf(
          pixelsOf({ ...painted, figure: stands.figure }, !!as),
          side,
          met,
        ),
        height: actor.spot.height / 100,
        bottom: actor.spot.bottom / 100,
      }
    );
  };
  const on = seen(touch.on, "right", touch.strikes ? WITH_HANDS : BODY),
    from = seen(touch.from, "left", BODY);
  // Its cast didn't paint: the stage has said so, and nothing is shown.
  if (!on || !from) return actors;
  const met = touching(on, from, { ...touch, deep: touch.deep / 100 });
  if (!met)
    throw new Error(
      `comic-touch: ${touch.from} passes ${touch.on} by (heights ${from.height}, ${on.height})`,
    );
  const stands = (of: typeof on, right: number, back = 0): ComicActor => ({
    ...of.actor,
    spot: {
      ...of.actor.spot,
      x: of.actor.spot.x - back,
      aside: right / of.height,
    },
  });
  const moved = new Map<string, ComicActor>([
    [touch.on, givesWay(stands(on, -met.at, touch.strikes?.steps), met.about)],
    [touch.from, stands(from, met.aside - met.at)],
  ]);
  return actors.map((a) => moved.get(a.who) ?? a);
}
