import type { Pt } from "../../../../champion-redesign/kit";

const n = (v: number) => +v.toFixed(1);
/** The point `t` (0 to 1) of the way along a run. */
const along = (run: readonly Pt[], t: number): Pt => {
  const at = t * (run.length - 1),
    i = Math.min(run.length - 2, Math.floor(at)),
    s = at - i;
  return [
    run[i][0] + (run[i + 1][0] - run[i][0]) * s,
    run[i][1] + (run[i + 1][1] - run[i][1]) * s,
  ];
};
/**
 * A frill hung from a run: its top follows the run `up` above it, its foot is
 * `count` round scallops that hang `deep` below it.
 */
export const scallops = (
  run: readonly Pt[],
  count: number,
  deep: number,
  up = 0,
) => {
  const ends = Array.from({ length: count + 1 }, (_, i) =>
    along(run, i / count),
  );
  const top = ends
    .map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y - up)}`)
    .join("");
  const back = [...ends].reverse();
  const foot = back
    .slice(1)
    .map(([x, y], i) => {
      const [px, py] = back[i];
      return `C${n(px)} ${n(py + deep * 1.3)} ${n(x)} ${n(y + deep * 1.3)} ${n(x)} ${n(y)}`;
    })
    .join("");
  const [ex, ey] = back[0];
  return `${top}L${n(ex)} ${n(ey)}${foot}Z`;
};
