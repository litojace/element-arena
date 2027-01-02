// Where an ink line stops short at its full width, in a picture read pixel by
// pixel: one that runs out thins to nothing, and one that meets another line
// goes on in it. For the raised arms (raised-arms.ts).

export interface InkPicture {
  width: number;
  height: number;
  ink: (x: number, y: number) => boolean;
  /** Where an end is looked for: the rest is only what a line may meet. */
  near: (x: number, y: number) => boolean;
  /** How wide its lines are (px). */
  line: number;
}
/** How much of its width a line has to have to be one at its full weight. */
const FULL = 0.72;
/** How far round a place its line is looked for, in line widths, and how much
 *  of that round one line takes at most: more is a dark fill, not a line. */
const ROUND = 1.15,
  ONE_LINE = 0.3;
const STEPS = 48;
const ROUND_STEPS = Array.from({ length: STEPS }, (_, i) => {
  const a = (i / STEPS) * 2 * Math.PI;
  return [Math.cos(a), Math.sin(a)] as const;
});

/** The middle of each blunt end, one for each place. */
export function bluntEnds({ width, height, ink, near, line }: InkPicture) {
  const out = Math.ceil(line * ROUND) + 1,
    ends: { x: number; y: number }[] = [];
  const at = (x: number, y: number, r: number) =>
    ROUND_STEPS.map(([dx, dy]) =>
      ink(Math.round(x + dx * r), Math.round(y + dy * r)),
    );
  /** Ink as wide as a line, all round a place. */
  const full = (x: number, y: number) =>
    ink(x, y) && at(x, y, (line / 2) * FULL).every(Boolean);
  for (let y = out; y < height - out; y++)
    for (let x = out; x < width - out; x++) {
      if (!near(x, y) || !full(x, y)) continue;
      const round = at(x, y, line * ROUND),
        inked = round.filter(Boolean).length,
        starts = round.filter((on, i) => on && !round.at(i - 1)).length;
      if (starts !== 1 || inked > STEPS * ONE_LINE) continue;
      if (ends.every((e) => Math.hypot(e.x - x, e.y - y) > line * 2))
        ends.push({ x, y });
    }
  return ends;
}
