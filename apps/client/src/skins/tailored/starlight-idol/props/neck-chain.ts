import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";

/** A chain of flat links round the neck, a pendant drawn round (0, 0) on it. */
export const neckChain = (
  on: Drape,
  dir: RedesignView,
  {
    v,
    wide = 2.8,
    tones,
    ink,
    pendant,
  }: {
    /** How low the middle of the pendant hangs. */
    v: number;
    wide?: number;
    tones: { mid: string; deep: string };
    ink: string;
    pendant: string;
  },
) => {
  if (dir === "up") return "";
  const c = frontOf(dir),
    half = dir === "left" ? 0.72 : 1,
    { x, y } = on.spot(c, v);
  const d = `M${x - 17 * half} 110Q${x - 13 * half} ${y - 11} ${x} ${y - 7}Q${x + 13 * half} ${y - 11} ${x + 17 * half} 110`;
  return (
    line(d, ink, wide + 2) +
    line(d, tones.deep, wide) +
    `<path d="${d}" fill="none" stroke="${tones.mid}" stroke-width="${wide}" stroke-dasharray="2.4 1.2"/>` +
    sewn(pendant, on.spot(c, v), 1.04)
  );
};
