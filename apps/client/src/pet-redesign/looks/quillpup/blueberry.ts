import type { BodyPaint } from "../../../pets/pet-bodies";
import { deep, f, fill, lit, oval } from "../../kit";
import { leaf } from "../../leaf";
import { QUIFF, wholeCoat } from "../../quillpup-coat";
import type { LookDraw, SkinLook } from "../look";
import { among, isBehind } from "./mane";

/** A ripe berry, its little crown on top. */
const berry = (p: BodyPaint, r: number, turn: number) => {
  const c = "#4a63d8";
  const crown = Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36) * (Math.PI / 180),
      q = r * (i % 2 ? 0.2 : 0.5);
    return `${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`;
  });
  return (
    `<circle r="${r}" fill="${c}" stroke="${p.line}" stroke-width="1.6"/>` +
    oval(-r * 0.1, -r * 0.16, r * 0.8, r * 0.74, lit(c, 0.5), 0.7) +
    `<g transform="rotate(${turn}) translate(0 ${f(-r * 0.12)})">${fill(`M${crown.join("L")}Z`, deep(deep(c)))}</g>` +
    oval(-r * 0.5, -r * 0.54, r * 0.26, r * 0.17, "#fff", 0.9, -36)
  );
};
/** Where the berries are caught in its coat. */
const AT = [
  [80, 40],
  [-84, 12],
  [100, -4],
  [-100, 52],
  [150, 38],
  [196, 8],
  [146, -14],
  [222, 40],
  [-126, -16],
] as const;
/** Blueberry: berries sit among its quills, a leaf at its quiff. */
const draw: LookDraw = (p, view) => {
  const green = { ...p, c: { ...p.c, accent: "#5fae4e" } };
  const at = isBehind(view) ? undefined : QUIFF[view as keyof typeof QUIFF];
  return {
    body: {
      quills:
        wholeCoat(p, view) +
        among(view, AT, (i) => berry(p, i % 3 === 0 ? 5.8 : 5, i * 47)),
    },
    on: at
      ? {
          head:
            leaf(green, 50 + at.dx + 10 * at.k, 34, {
              long: 13,
              half: 4.4,
              up: 34,
              dir: 1,
              arch: 2,
            }) +
            `<g transform="translate(${f(50 + at.dx + 7 * at.k)} 33.6)">${berry(p, 4.8, 12)}</g>`,
        }
      : {},
  };
};
export const blueberry: SkinLook = { draw };
