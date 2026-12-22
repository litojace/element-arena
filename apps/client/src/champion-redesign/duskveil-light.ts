import { mixHex } from "../champion-markings";
import type { Palette } from "../creature-palette";
import { dot, flat, line, path, type definitions } from "./kit";
import type { RedesignContext } from "./registry";

/** Duskveil's two lights: its lantern, and its eyes in the dark. */
type Kit = ReturnType<typeof definitions>;
export const lampTones = (p: Palette) => ({
  metal: mixHex(p.dark, p.light, 0.16),
  metalLit: mixHex(p.dark, p.light, 0.55),
});

/** The lamp, hung by its ring from (x, y): iron, glass and a cold flame. */
export function lantern(k: Kit, p: Palette, x: number, y: number) {
  const { metal, metalLit } = lampTones(p);
  const at = (dx: number, dy: number) =>
    `${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
  const glow = k.radial(
    "lamp",
    [x, y + 21, 26],
    [
      [0, p.glow, 0.85],
      [0.5, p.glow, 0.3],
      [1, p.glow, 0],
    ],
  );
  return (
    // The glow and the cord stay when a skin hangs a light of its own; this
    // lamp's roof covers the cord.
    dot(x, y + 21, 26, 26, glow) +
    line(`M${at(0, 5)}L${at(0, 14)}`, p.dark, 2.2) +
    `<g data-held="1">${
      path(
        `M${at(-3, 5)}Q${at(-5, -1)} ${at(0, -1)}Q${at(5, -1)} ${at(3, 5)}`,
        "none",
      ) +
      path(
        `M${at(-7.6, 11)}H${(x + 7.6).toFixed(1)}L${at(9.4, 31)}H${(x - 9.4).toFixed(1)}Z`,
        k.radial(
          "glass",
          [x, y + 23, 13],
          [
            [0, "#ffffff"],
            [0.45, mixHex(p.glow, "#ffffff", 0.4)],
            [1, p.glow],
          ],
        ),
      ) +
      flat(
        `M${at(0, 14)}Q${at(5.4, 21)} ${at(3.4, 27)}Q${at(0, 31)} ${at(-3.4, 27)}Q${at(-5, 22)} ${at(-1.4, 20)}Q${at(-1, 17)} ${at(0, 14)}Z`,
        "#ffffff",
      ) +
      line(
        `M${at(-4.2, 11)}L${at(-5, 31)}M${at(4.2, 11)}L${at(5, 31)}`,
        metal,
        1.6,
      ) +
      path(
        `M${at(-10, 12)}L${at(-4, 4.6)}H${(x + 4).toFixed(1)}L${at(10, 12)}Z`,
        metal,
      ) +
      path(
        `M${at(-11, 30.6)}H${(x + 11).toFixed(1)}L${at(8.6, 35.6)}H${(x - 8.6).toFixed(1)}Z`,
        metal,
      ) +
      line(`M${at(-6, 10)}L${at(-2.6, 6.4)}`, metalLit, 1.6)
    }</g>`
  );
}

/** The light of an open eye, narrowed when it fights, its glint inside it. */
const pupil = (x: number, narrow: boolean, glow: string) => {
  const core = mixHex(glow, "#ffffff", 0.55);
  return narrow
    ? dot(x, 95, 8.4, 7, glow) +
        dot(x, 97, 5, 4, core) +
        dot(x - 3, 92.6, 2.6, 2.4, "#ffffff")
    : dot(x, 93, 8.4, 11, glow) +
        dot(x, 96, 5, 6, core) +
        dot(x - 2.8, 88.6, 2.8, 3.4, "#ffffff");
};

/** A lit eye in the dark; a mood is drawn in ink across its light. */
export const litEye = (
  k: Kit,
  { eye, brow, mood, palette: p }: RedesignContext,
  x: number,
) => {
  const open = mood === "normal" || mood === "focus";
  return (
    dot(
      x,
      93,
      17,
      18,
      k.radial(
        `eye${x}`,
        [x, 93, 18],
        [
          [0, p.glow, 0.7],
          [1, p.glow, 0],
        ],
      ),
    ) +
    (open
      ? pupil(x, mood === "focus", p.glow) +
        (mood === "focus" ? brow(x, 7.5, 9.5, p.glow) : "")
      : dot(x, 94, 12, 11, p.glow) + eye(x, p.glow, 7, 8))
  );
};
