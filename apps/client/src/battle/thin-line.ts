type Pt = { x: number; y: number };

/**
 * Marks in `keep` the points of `line` it can't do without between `from`
 * and `to`: the furthest from the straight way, if it is further than
 * `most`, and so on either side of it (Douglas-Peucker).
 */
export function markNeeded(
  line: Pt[],
  from: number,
  to: number,
  most: number,
  keep: Uint8Array,
) {
  // Its last point is its first again.
  const n = line.length,
    a = line[from],
    b = line[to % n],
    dx = b.x - a.x,
    dy = b.y - a.y,
    long = Math.sqrt(dx * dx + dy * dy);
  let far = 0,
    furthest = most;
  for (let i = from + 1; i < to; i++) {
    const px = line[i].x - a.x,
      py = line[i].y - a.y,
      off = long
        ? Math.abs(px * dy - py * dx) / long
        : Math.sqrt(px * px + py * py);
    if (off > furthest) [furthest, far] = [off, i];
  }
  if (!far) return;
  keep[far] = 1;
  markNeeded(line, from, far, most, keep);
  markNeeded(line, far, to, most, keep);
}

/**
 * An open line without the points it can do without: none left out is more than
 * `most` from the line that takes its place. It keeps both its ends.
 */
export function thinnedLine(line: Pt[], most: number): Pt[] {
  if (line.length < 3) return line;
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  markNeeded(line, 0, line.length - 1, most, keep);
  return line.filter((_, i) => keep[i]);
}
