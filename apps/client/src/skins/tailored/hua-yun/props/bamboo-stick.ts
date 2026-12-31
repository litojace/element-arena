import { line, type Pt } from "../../../../champion-redesign/kit";

/** A stick between two points, round and lit from the left, jointed if bamboo. */
export const stick = (
  [ax, ay]: Pt,
  [bx, by]: Pt,
  {
    ink,
    wide = 3,
    tones = ["#dcb565", "#fff3c4"],
    joints = 0,
  }: {
    ink: string;
    wide?: number;
    tones?: readonly [base: string, lit: string];
    joints?: number;
  },
) => {
  const d = `M${ax} ${ay}L${bx} ${by}`,
    long = Math.hypot(bx - ax, by - ay),
    ox = (-(by - ay) / long) * (wide / 2 + 0.7),
    oy = ((bx - ax) / long) * (wide / 2 + 0.7);
  const rings = Array.from({ length: joints }, (_, i) => {
    const t = (i + 1) / (joints + 1),
      x = ax + (bx - ax) * t,
      y = ay + (by - ay) * t;
    return `M${(x - ox).toFixed(1)} ${(y - oy).toFixed(1)}L${(x + ox).toFixed(1)} ${(y + oy).toFixed(1)}`;
  }).join("");
  return (
    line(d, ink, wide + 2.4) +
    line(d, tones[0], wide) +
    `<g transform="translate(-.6 -.2)">${line(d, tones[1], wide * 0.32, 0.9)}</g>` +
    (rings && line(rings, ink, 1.1, 0.7))
  );
};
