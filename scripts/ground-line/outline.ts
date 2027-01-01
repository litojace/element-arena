/**
 * Where the tail and the soles of a rig are against the floor, from the
 * painted outline of each drawing as the game turns it. Runs in the page.
 */
import type { FighterRig } from "../../apps/client/src/animation/rig";
import type Phaser from "phaser";

type Point = readonly [x: number, y: number];
/** What is at least this opaque counts as drawn. */
const DRAWN = 128;
const outlines = new Map<string, Point[]>();

/** The turn from a to b to c: over 0 to the left. */
const turn = (a: Point, b: Point, c: Point) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** The convex hull: whatever way a drawing is turned, its lowest point is on
 *  it. */
function hull(points: Point[]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Point[]) => {
    const out: Point[] = [];
    for (const p of list) {
      while (out.length > 1 && turn(out.at(-2)!, out.at(-1)!, p) <= 0)
        out.pop();
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}
/** The outline of what a picture draws, in its own px; empty for nothing. */
export function outlineOfPicture(
  picture: CanvasImageSource,
  width: number,
  height: number,
): Point[] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(picture, 0, 0);
  const { data } = g.getImageData(0, 0, width, height);
  const ends: Point[] = [];
  for (let x = 0; x < width; x++) {
    let top = -1,
      low = -1;
    for (let y = 0; y < height; y++)
      if (data[(y * width + x) * 4 + 3] >= DRAWN) {
        if (top < 0) top = y;
        low = y;
      }
    if (low >= 0)
      ends.push([x, top], [x, low + 1], [x + 1, top], [x + 1, low + 1]);
  }
  return ends.length ? hull(ends) : [];
}
/** The outline of a texture, painted once. */
function outlineOf(image: Phaser.GameObjects.Image) {
  const { key } = image.texture;
  const known = outlines.get(key);
  if (known) return known;
  const { width, height, source } = image.frame,
    outline = outlineOfPicture(
      source.image as CanvasImageSource,
      width,
      height,
    );
  outlines.set(key, outline);
  return outline;
}
/** How low a part's outline reaches, world px; undefined: nothing drawn. */
function lowest(image: Phaser.GameObjects.Image | undefined) {
  if (!image?.visible) return undefined;
  const at = image.getWorldTransformMatrix(),
    { width } = image.frame,
    heights = outlineOf(image).map(([x, y]) => {
      const across = (image.flipX ? width - x : x) - image.displayOriginX;
      return at.getY(across, y - image.displayOriginY);
    });
  return heights.length ? Math.max(...heights) : undefined;
}

/** One frame: heights grow downward, rig units over where it stands. */
export interface Standing {
  dir: string;
  tail?: number;
  /** The leg nearer to us, and the further one, by the order they are drawn. */
  near?: number;
  far?: number;
  /** From the furthest to the nearest of them: "far tail near". */
  order: string;
}
export function standing(rig: FighterRig, y: number): Standing {
  const { images, root, baseY, dir } = rig as any;
  const at = (part: string) => root.list.indexOf(images.get(part)),
    legs = ["legL", "legR"].sort((a, b) => at(a) - at(b)),
    unit = (part: string) => {
      const low = lowest(images.get(part));
      return low === undefined ? undefined : (low - y) / baseY;
    };
  const names = { [legs[0]]: "far", [legs[1]]: "near", tail: "tail" };
  return {
    dir,
    tail: unit("tail"),
    far: unit(legs[0]),
    near: unit(legs[1]),
    order: Object.keys(names)
      .sort((a, b) => at(a) - at(b))
      .map((part) => names[part])
      .join(" "),
  };
}

/** How far a tail is turned by what moves it, at most (radians). */
const TURNS = 0.7;
/** The points of a tail's outline that can be its lowest, from its joint, rig
 *  units, as seen. */
export function underside(rig: FighterRig): [number, number][] {
  const image = (rig as any).images.get("tail") as Phaser.GameObjects.Image,
    unit = image.scaleX,
    points = outlineOf(image).map(([x, y]): [number, number] => {
      const across =
        (image.flipX ? image.frame.width - x : x) - image.displayOriginX;
      return [
        +(across * unit).toFixed(1),
        +((y - image.displayOriginY) * unit).toFixed(1),
      ];
    });
  const low: [number, number][] = [];
  for (let a = -TURNS; a <= TURNS; a += 0.02) {
    const height = ([x, y]: Point) => x * Math.sin(a) + y * Math.cos(a),
      most = Math.max(...points.map(height));
    // What is there already is near enough.
    if (low.some((p) => height(p) > most - 0.1)) continue;
    low.push(points.find((p) => height(p) === most)!);
  }
  return low;
}
