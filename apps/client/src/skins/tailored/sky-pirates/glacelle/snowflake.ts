import { line } from "../../../../champion-redesign/kit";

const ARM = (r: number) =>
  `M0 0V${-r}M0 ${-r * 0.55}L${r * 0.26} ${-r * 0.82}M0 ${-r * 0.55}L${-r * 0.26} ${-r * 0.82}`;
/** A snowflake of six arms, about (0, 0), over its own dark edge. */
export const snowflake = (
  r: number,
  color: string,
  ink: string,
  wide = 1.6,
) => {
  const arms = (stroke: string, w: number) =>
    [0, 60, 120, 180, 240, 300]
      .map((a) => `<g transform="rotate(${a})">${line(ARM(r), stroke, w)}</g>`)
      .join("");
  return arms(ink, wide + 2.2) + arms(color, wide);
};
