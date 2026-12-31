import type { CharacterId } from "@arena/shared";
import { dot, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { sides } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { fluffBall, type Ball } from "./fluff";

/** Two pads of fleece over the ears' place, on a padded band over the crown. */
export interface Earmuffs {
  head: CharacterId;
  /** The height of the pads, and of the band where it crosses the crown. */
  at: number;
  top: number;
  r: number;
  band: { cloth: Fabric; wide: number };
  /** The pads: fleece standing out in tufts, or knitted round and round. */
  pad: { cloth: Fabric; made: "fleece" | "knitted" };
  ink: string;
  /** How far behind the middle of the head it sits in profile. */
  back?: number;
}
const n = (v: number) => +v.toFixed(1);
/** The band: a padded roll, stitched across so that its padding keeps in place. */
const padded = (
  d: string,
  { base, light, deep }: Fabric,
  ink: string,
  wide: number,
) =>
  line(d, ink, wide + 3.8) +
  line(d, base, wide) +
  `<path d="${d}" fill="none" stroke="${deep}" stroke-width="${wide}" stroke-linecap="butt" stroke-dasharray="1.2 7" opacity=".6"/>` +
  `<g transform="translate(-.5 ${n(-wide * 0.2)})">${line(d, light, wide * 0.26, 0.9)}</g>`;
/** A thick round pad, crocheted from its middle out. */
const knittedPad = (
  k: Kit,
  name: string,
  { at: [x, y], r, cloth, ink, narrow = 1 }: Ball,
) => {
  const round = (share: number) =>
    `M${n(x - r * narrow * share)} ${y}a${n(r * narrow * share)} ${n(r * share)} 0 1 0 ${n(2 * r * narrow * share)} 0a${n(r * narrow * share)} ${n(r * share)} 0 1 0 ${n(-2 * r * narrow * share)} 0Z`;
  return k.form(
    round(1),
    clothFill(k, name, cloth, [x - r, y - r, x + r, y + r]),
    [0.78, 0.5]
      .map(
        (share) =>
          line(round(share), cloth.deep, 1.3, 0.55) +
          `<path d="${round(share)}" fill="none" stroke="${cloth.light}" stroke-width="2" stroke-linecap="butt" stroke-dasharray="1.8 1.7" opacity=".85"/>`,
      )
      .join("") + dot(x, y, 1.8 * narrow, 1.8, cloth.deep, 0.7),
  );
};
const PADS = { fleece: fluffBall, knitted: knittedPad };
export const earmuffs = (
  k: Kit,
  dir: RedesignView,
  { head, at, top, r, band, pad, ink, back = 0 }: Earmuffs,
) => {
  const [a, b] = sides(head, dir, at).map((x) => x!) as [number, number];
  if (dir === "left") {
    // One pad faces the viewer; the band runs up from it and over.
    const x = (a + b) / 2 + back;
    return (
      padded(
        `M${n(x)} ${at}Q${n(x + 1)} ${n((at + top) / 2)} ${n(x - 4)} ${top}`,
        band.cloth,
        ink,
        band.wide,
      ) +
      PADS[pad.made](k, "muff", { at: [n(x), at], r, cloth: pad.cloth, ink })
    );
  }
  const tall = at - top;
  const over = `M${n(a + 1)} ${at}C${n(a + 2)} ${n(at - tall * 0.8)} ${n(a + (b - a) * 0.26)} ${top} ${n((a + b) / 2)} ${top}C${n(b - (b - a) * 0.26)} ${top} ${n(b - 2)} ${n(at - tall * 0.8)} ${n(b - 1)} ${at}`;
  const one = (name: string, x: number) =>
    PADS[pad.made](k, name, {
      at: [n(x), at],
      r,
      cloth: pad.cloth,
      ink,
      narrow: 0.76,
    });
  return (
    padded(over, band.cloth, ink, band.wide) +
    one("muffa", a - 1) +
    one("muffb", b + 1)
  );
};
