import {
  alongSpine,
  dot,
  group,
  line,
  mirrored,
  oval,
  path,
  ribbon,
  type Pt,
} from "../../../champion-redesign/kit";
import { clothFill, fabric } from "../fabric";
import { fading } from "../folds";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * The pieces of a hát bội general's war helmet: a crimson cloth cap, a gilded
 * arch set with crystals that frames the face and ends in a volute at each
 * cheek, a lotus with green leaves over the brow, and red pompoms that stand
 * on springs. A costume says where each one goes on its own head.
 */
export const CAP = fabric("silk", "#b3202f", {
  light: "#f0645c",
  deep: "#4d0c1c",
});
export const GILT = {
  lit: "#fff0b0",
  base: "#e8b23c",
  deep: "#8a5a16",
} as const;
type Spine = readonly (readonly [number, number, number])[];

/** The gilded arch along its spine, a crystal every step, lit in `glow`. */
export function jeweledArch(
  k: Kit,
  spine: Spine,
  glow: string,
  { count, reach }: { count: number; reach: [number, number] },
) {
  const xs = spine.map(([x]) => x),
    ys = spine.map(([, y]) => y);
  const stones = alongSpine(spine, count, reach);
  return k.form(
    ribbon(spine),
    k.linear(
      "arch",
      [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
      [
        [0, GILT.lit],
        [0.35, GILT.base],
        [0.75, GILT.base],
        [1, GILT.deep],
      ],
    ),
    line(
      `M${alongSpine(spine, 24)
        .map(
          ({ x, y, half, dx, dy }) =>
            `${(x + dy * half * 0.86).toFixed(1)} ${(y - dx * half * 0.86).toFixed(1)}`,
        )
        .join("L")}`,
      GILT.lit,
      1.1,
      0.9,
    ) +
      stones
        .map(({ x, y, half }, i) => {
          const r = half * (i % 2 ? 0.42 : 0.6);
          return i % 2
            ? dot(x, y, r + 0.7, r + 0.7, GILT.deep) +
                dot(x, y, r, r, "#5fd6a0") +
                dot(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, "#ffffff")
            : dot(x, y, r + 0.8, r + 0.8, GILT.deep) +
                lit(dot(x, y, r, r, glow), glow, "twinkle") +
                dot(x - r * 0.3, y - r * 0.35, r * 0.42, r * 0.42, "#ffffff");
        })
        .join(""),
  );
}

/** The cloth cap: its shape, and seams from the crown down. */
export const cap = (
  k: Kit,
  d: string,
  seams: string,
  foot: readonly Pt[],
  sewnOn = "",
) =>
  k.form(
    d,
    clothFill(k, "cap", CAP, [58, 44, 144, 78]),
    line(seams, CAP.deep, 1.4, 0.7) +
      line(seams, GILT.base, 0.9, 0.8).replace(
        "<path ",
        '<path stroke-dasharray="1.6 2.4" ',
      ) +
      fading(k, "capfoot", foot, -9, CAP.deep, 0.7, true) +
      sewnOn,
  );

/** A red pompom on its spring, `root` where the wire leaves the helmet. */
export function pompom(k: Kit, name: string, root: Pt, [x, y]: Pt, r = 5.6) {
  const tufts = Array.from({ length: 14 }, (_, i) => {
    const a = (i * Math.PI) / 7;
    return `M${(x + Math.cos(a) * r * 0.52).toFixed(1)} ${(y + Math.sin(a) * r * 0.52).toFixed(1)}L${(x + Math.cos(a + 0.12) * r * 0.9).toFixed(1)} ${(y + Math.sin(a + 0.12) * r * 0.9).toFixed(1)}`;
  }).join("");
  const wire = `M${root[0]} ${root[1]}Q${(root[0] * 0.7 + x * 0.3 + 1.6).toFixed(1)} ${((root[1] + y) / 2).toFixed(1)} ${x} ${y}`;
  return (
    line(wire, GILT.deep, 2.8) +
    line(wire, GILT.lit, 1.2) +
    oval(
      x,
      y,
      r,
      r,
      k.radial(
        name,
        [x - r * 0.35, y - r * 0.4, r * 1.6],
        [
          [0, "#ff8a72"],
          [0.4, "#ea2f2f"],
          [1, "#8f1220"],
        ],
      ),
      ' stroke-width="1.6"',
    ) +
    line(tufts, "#ffb09a", 0.8, 0.55)
  );
}

/** A leaf cut from gilded green foil, its base at (0, 0), pointing up. */
const foilLeaf = (turn: number, long: number) =>
  group(
    path(
      `M0 0Q${-long * 0.42} ${-long * 0.4} ${-long * 0.12} ${-long * 0.72}Q${-long * 0.06} ${-long * 0.9} 0 ${-long}Q${long * 0.1} ${-long * 0.86} ${long * 0.14} ${-long * 0.7}Q${long * 0.4} ${-long * 0.36} 0 0Z`,
      "#2fa565",
      ` stroke="#7a4f12" stroke-width="1.5"`,
    ) + line(`M0 -1V${-long * 0.8}`, "#c8f08a", 1, 0.85),
    `rotate(${turn})`,
  );
/** A gilded cloud laid on the cap round a stone, curling out from (0, 0). */
export const giltCloud = (glow: string, [x, y]: Pt, turn: number, size = 1) => {
  const curl =
    "M0 0Q8 1.6 12.6 -3Q15.6 -8 11.4 -10.4Q7 -11.4 6.6 -7.6Q7.2 -5 9.8 -6.2M3 0.4Q-2.6 -4.6 1 -9.4Q4.4 -11.4 5 -7.8M8 -0.8Q14 3.4 19.4 -0.6";
  return group(
    line(curl, GILT.deep, 3.8) +
      line(curl, GILT.base, 2.2) +
      line(curl, GILT.lit, 0.7, 0.9) +
      dot(0.4, 0, 2.5, 2.5, GILT.deep) +
      dot(0.4, 0, 1.7, 1.7, glow) +
      dot(-0.1, -0.6, 0.7, 0.7, "#ffffff"),
    `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  );
};
/** The drop that hangs from the arch over the brow. */
export const browJewel = (k: Kit, glow: string, [x, y]: Pt) =>
  path(
    `M${x - 7} ${y - 5}Q${x} ${y - 8} ${x + 7} ${y - 5}Q${x + 7} ${y + 1} ${x} ${y + 7.4}Q${x - 7} ${y + 1} ${x - 7} ${y - 5}Z`,
    k.linear(
      "browjewel",
      [x - 7, y - 6, x + 7, y + 6],
      [
        [0, GILT.lit],
        [0.5, GILT.base],
        [1, GILT.deep],
      ],
    ),
    ' stroke-width="1.6"',
  ) +
  dot(x, y - 0.8, 3.5, 3.5, GILT.deep) +
  lit(dot(x, y - 0.8, 2.7, 2.7, glow), glow, "twinkle") +
  dot(x - 0.8, y - 1.7, 1, 1, "#ffffff");

/** The lotus over the brow, on its leaves. */
export const helmetLotus = (k: Kit, [x, y]: Pt, size: number, narrow = 1) => {
  const petal = (turn: number, long: number, tone: string) =>
    group(
      path(
        `M0 0Q${-long * 0.44} ${-long * 0.42} 0 ${-long}Q${long * 0.44} ${-long * 0.42} 0 0Z`,
        tone,
        ' stroke-width="1.5"',
      ) + line(`M0 ${-long * 0.2}V${-long * 0.72}`, "#ffffff", 0.9, 0.7),
      `rotate(${turn})`,
    );
  return group(
    foilLeaf(-82, 15) +
      foilLeaf(82, 15) +
      foilLeaf(-48, 14.6) +
      foilLeaf(48, 14.6) +
      petal(-54, 11, "#e8629a") +
      petal(54, 11, "#e8629a") +
      petal(-28, 12.6, "#ff9cc4") +
      petal(28, 12.6, "#ff9cc4") +
      petal(0, 13.4, "#ffd0e2") +
      `<circle cy="-1.6" r="3.3" fill="${k.radial(
        "heart",
        [-1, -2.8, 4.6],
        [
          [0, GILT.lit],
          [0.5, GILT.base],
          [1, GILT.deep],
        ],
      )}" stroke-width="1.3"/>`,
    `translate(${x} ${y}) scale(${(size * narrow).toFixed(2)} ${size})`,
  );
};
/** Both sides of what is drawn on the viewer's right. */
export const bothSides = (draw: (side: "l" | "r") => string) =>
  mirrored(draw("l")) + draw("r");
/** A gold line along an edge of the cap. */
export const gilded = (d: string, width = 3) =>
  line(d, GILT.deep, width + 1.8) +
  line(d, GILT.base, width) +
  line(d, GILT.lit, width * 0.3, 0.9);
