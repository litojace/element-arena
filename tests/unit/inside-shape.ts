type Point = readonly [x: number, y: number];
/** Whether a point lies in the shape these points go round. */
export function inside([x, y]: Point, shape: readonly Point[]) {
  let is = false;
  shape.forEach(([px, py], i) => {
    const [qx, qy] = shape[(i + 1) % shape.length];
    if (py > y !== qy > y && x < px + ((qx - px) * (y - py)) / (qy - py))
      is = !is;
  });
  return is;
}
