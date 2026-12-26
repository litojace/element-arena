import { flat, type Pt } from "../../../../champion-redesign/kit";

/** Where a place on a cloth is, `s` along it and `t` across it (0 to 1). */
export type OnCloth = (s: number, t: number) => Pt;
/** Every other square of a checkered cloth, each bent as the cloth is there. */
export const checks = (
  at: OnCloth,
  along: number,
  across: number,
  color: string,
) => {
  const p = (i: number, j: number) =>
    at(i / along, j / across)
      .map((v) => v.toFixed(1))
      .join(" ");
  let d = "";
  for (let i = 0; i < along; i++)
    for (let j = i % 2; j < across; j += 2)
      d += `M${p(i, j)}L${p(i + 1, j)}L${p(i + 1, j + 1)}L${p(i, j + 1)}Z`;
  return flat(d, color);
};
