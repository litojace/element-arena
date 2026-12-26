import type Phaser from "phaser";

/** A figure's box on the screen, in whole pixels. */
export interface Box {
  root: object;
  x: number;
  y: number;
  width: number;
  height: number;
}
/** ... and the corner of its place on the sheet. */
export type Placed = Omit<Box, "root"> & { atX: number; atY: number };
interface Size {
  width: number;
  height: number;
}
type Matrix = Phaser.GameObjects.Components.TransformMatrix;
/** Written over for each picture measured: a frame leaves no garbage. */
let rootAt: Matrix | undefined, childAt: Matrix | undefined;
const corner = { x: 0, y: 0 };

/** The pixels left bare between two figures, and round a figure's edge. */
const GAP = 1;

/**
 * Where a figure's pictures lie on the screen, cut to it: what has to be
 * drawn on the sheet, no more. Nothing of it on the screen has no size.
 */
export function screenBox(
  root: Phaser.GameObjects.Container,
  camera: Phaser.Cameras.Scene2D.Camera,
  screen: Size,
): Omit<Box, "root"> {
  const { matrix } = camera as unknown as { matrix: Matrix },
    own = (rootAt = root.getLocalTransformMatrix(rootAt)),
    dx = -camera.scrollX * root.scrollFactorX,
    dy = -camera.scrollY * root.scrollFactorY;
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const child of root.list as Phaser.GameObjects.Image[]) {
    if (!child.visible || !child.alpha) continue;
    const at = (childAt = child.getLocalTransformMatrix(childAt)),
      left = -child.displayOriginX,
      top = -child.displayOriginY;
    for (const cx of [left, left + child.width])
      for (const cy of [top, top + child.height]) {
        at.transformPoint(cx, cy, corner);
        own.transformPoint(corner.x, corner.y, corner);
        matrix.transformPoint(corner.x + dx, corner.y + dy, corner);
        x0 = Math.min(x0, corner.x);
        y0 = Math.min(y0, corner.y);
        x1 = Math.max(x1, corner.x);
        y1 = Math.max(y1, corner.y);
      }
  }
  const x = Math.max(0, Math.floor(x0) - GAP),
    y = Math.max(0, Math.floor(y0) - GAP);
  return {
    x,
    y,
    width: Math.max(0, Math.min(screen.width, Math.ceil(x1) + GAP) - x),
    height: Math.max(0, Math.min(screen.height, Math.ceil(y1) + GAP) - y),
  };
}

/**
 * A place on the sheet for each box: rows from its top, the tallest first.
 * A box there is no room for has none (its figure fades part by part).
 */
export function packed(boxes: Box[], sheet: Size): Map<object, Placed> {
  const places = new Map<object, Placed>();
  let atX = 0,
    atY = 0,
    row = 0;
  for (const { root, ...box } of [...boxes].sort(
    (a, b) => b.height - a.height,
  )) {
    if (atX + box.width > sheet.width) {
      atX = 0;
      atY += row;
      row = 0;
    }
    if (box.width > sheet.width || atY + box.height > sheet.height) continue;
    places.set(root, { ...box, atX, atY });
    atX += box.width;
    row = Math.max(row, box.height);
  }
  return places;
}
