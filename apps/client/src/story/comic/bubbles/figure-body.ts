/**
 * Which of the squares a figure's picture fills are the figure. A pose's
 * sparks and dust are painted with it, at whatever moment it was held: a
 * tail that ends on a spark points at nobody.
 */

/** Whether a square of the panel's grid is filled. */
export type Solid = (column: number, row: number) => boolean;

/** A loose part this share of the biggest one's size is the figure's too. */
const PART = 0.05;

/** The squares of `solid` that hang together, without its loose sparks. */
export function bodyOf(
  solid: Solid,
  { across, down }: { across: number; down: number },
): Solid {
  const partOf = new Int32Array(across * down);
  // (Part 0: not filled.)
  const sizes = [0];
  for (let start = 0; start < partOf.length; start++) {
    if (partOf[start] || !solid(start % across, Math.floor(start / across)))
      continue;
    const part = sizes.length;
    let size = 0;
    const waiting = [start];
    partOf[start] = part;
    for (let i = waiting.pop(); i !== undefined; i = waiting.pop()) {
      size++;
      const column = i % across;
      const row = Math.floor(i / across);
      for (let y = Math.max(0, row - 1); y <= Math.min(down - 1, row + 1); y++)
        for (
          let x = Math.max(0, column - 1);
          x <= Math.min(across - 1, column + 1);
          x++
        ) {
          const next = y * across + x;
          if (partOf[next] || !solid(x, y)) continue;
          partOf[next] = part;
          waiting.push(next);
        }
    }
    sizes.push(size);
  }
  const enough = sizes.reduce((most, size) => Math.max(most, size)) * PART;
  return (x, y) => {
    if (x < 0 || y < 0 || x >= across || y >= down) return false;
    const part = partOf[y * across + x];
    return part > 0 && sizes[part] >= enough;
  };
}
