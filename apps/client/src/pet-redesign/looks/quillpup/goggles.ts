import type { BodyPaint } from "../../../pets/pet-bodies";
import { f, fill, form, lit, oval, stroke } from "../../kit";
import { put } from "../around";

/** A lens in its frame, (0, 0) its middle. */
export const lens = (p: BodyPaint, r: number, glass: string, frame: string) =>
  `<circle r="${f(r + 1.5)}" fill="${frame}" stroke="${p.line}" stroke-width="1.6"/>` +
  form(
    p,
    `lens-${Math.round(r * 10)}`,
    `M${-r} 0A${r} ${r} 0 1 0 ${r} 0A${r} ${r} 0 1 0 ${-r} 0Z`,
    glass,
    fill(
      `M${-r} ${f(r * 0.3)}Q0 ${f(-r * 0.1)} ${r} ${f(r * 0.4)}V${r}H${-r}Z`,
      lit(glass, 0.7),
      0.8,
    ) +
      stroke(
        `M${f(-r * 0.5)} ${f(r * 0.1)}L${f(r * 0.1)} ${f(-r * 0.6)}`,
        "#fff",
        r * 0.28,
        0.9,
      ),
    { w: 1.2 },
  ) +
  oval(-r * 0.4, -r * 0.5, r * 0.2, r * 0.14, "#fff", 0.9);
/** A pair pushed up on its brow, their bridge between them. */
export const pair = (
  p: BodyPaint,
  r: number,
  gap: number,
  glass: string,
  frame: string,
) =>
  stroke(`M${-gap * 0.5} -0.6Q0 -3 ${gap * 0.5} -0.6`, p.line, 4.6) +
  stroke(`M${-gap * 0.5} -0.6Q0 -3 ${gap * 0.5} -0.6`, frame, 2.4) +
  put(lens(p, r, glass, frame), -gap, 0) +
  put(lens(p, r, glass, frame), gap, 0);
