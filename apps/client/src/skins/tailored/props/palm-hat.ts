import {
  dot,
  flat,
  line,
  oval,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { drape } from "../drape";
import { fading } from "../folds";
import type { Kit } from "../types";

/**
 * The nón ba tầm of a Quan Họ singer: a flat round top like a tray, palm leaf
 * laid in fine rays from a small button, and an upright rim as deep as a hand.
 * A ring inside (khua) seats it on the head. Silk cords hang from inside the
 * rim at both sides, each through a knotted ball to a long tassel (quả thao).
 */
const LEAF = {
  lit: "#fff3cf",
  pale: "#f3dba4",
  leaf: "#ddb56c",
  deep: "#a8743a",
  ink: "#6e4420",
} as const;
const SILK = { base: "#2b2130", lit: "#8a7a98", ink: "#130c18" } as const;
const GOLD = { base: "#e8b23c", lit: "#fff0b0", deep: "#8a5a16" } as const;

export interface PalmHatFit {
  /** The middle of the flat top. */
  at: Pt;
  /** Half the top's width, and how much of its roundness is seen from here. */
  across: number;
  tilt: number;
  rim: number;
}
const RAYS = 40;
const at = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** The top: rays from the button, two sewn rounds, the light on its near left. */
const top = (k: Kit, { at: [cx, cy], across, tilt }: PalmHatFit) => {
  const spot = (turn: number, reach: number): Pt => [
    cx + Math.cos(turn) * across * reach,
    cy + Math.sin(turn) * tilt * reach,
  ];
  const rays = (odd: number, from: number) =>
    Array.from({ length: RAYS / 2 }, (_, i) => {
      const turn = ((i * 2 + odd) * 2 * Math.PI) / RAYS;
      return `M${at(spot(turn, from))}L${at(spot(turn, 0.98))}`;
    }).join("");
  const round = (reach: number, color: string, width: number, extra = "") =>
    oval(
      cx,
      cy,
      across * reach,
      tilt * reach,
      "none",
      ` stroke="${color}" stroke-width="${width}"${extra}`,
    );
  return k.within(
    line(rays(0, 0.16), LEAF.deep, 0.9, 0.45) +
      line(rays(1, 0.3), LEAF.lit, 0.9, 0.6) +
      round(0.52, LEAF.deep, 0.8, ' opacity=".4"') +
      round(0.86, LEAF.ink, 1, ' stroke-dasharray="1.6 2.2" opacity=".7"') +
      dot(cx, cy, across * 0.13, tilt * 0.2, LEAF.deep) +
      dot(cx - 0.6, cy - 0.3, across * 0.09, tilt * 0.13, LEAF.pale),
    `<ellipse cx="${cx}" cy="${cy}" rx="${across}" ry="${tilt}"/>`,
  );
};

export function palmHat(k: Kit, fit: PalmHatFit) {
  const {
    at: [cx, cy],
    across,
    tilt,
    rim,
  } = fit;
  // The rim stands almost straight, drawn in a little at its foot.
  const foot = across * 0.965;
  const side = drape([
    [cy, cx - across, cx + across, tilt],
    [cy + rim, cx - foot, cx + foot, tilt * 0.94],
  ]);
  const shape = `M${cx - across} ${cy}A${across} ${tilt} 0 0 1 ${cx + across} ${cy}L${cx + foot} ${cy + rim}${smooth([...side.along(cy + rim)].reverse(), false).replace("M", "L")}Z`;
  const slats = Array.from({ length: 23 }, (_, i) => {
    const u = -0.92 + (i * 1.84) / 22;
    return smooth(side.down(u, cy, cy + rim, 2), false);
  }).join("");
  return (
    k.form(
      shape,
      k.linear(
        "wall",
        [cx - across, 0, cx + across, 0],
        [
          [0, LEAF.deep],
          [0.22, LEAF.pale],
          [0.5, LEAF.leaf],
          [0.85, LEAF.deep],
          [1, LEAF.leaf],
        ],
      ),
      line(slats, LEAF.ink, 0.8, 0.4) +
        fading(k, "under", side.along(cy), -rim * 0.7, LEAF.ink, 0.5, true) +
        line(side.level(cy + rim - 1.3), LEAF.ink, 4.6, 0.7) +
        line(side.level(cy + rim - 1.6), LEAF.leaf, 2.8) +
        line(side.level(cy + rim - 2.2), LEAF.lit, 0.9, 0.9) +
        oval(
          cx,
          cy,
          across,
          tilt,
          k.linear(
            "top",
            [cx - across, cy - tilt, cx + across, cy + tilt],
            [
              [0, LEAF.pale],
              [0.3, LEAF.lit],
              [0.62, LEAF.pale],
              [1, LEAF.leaf],
            ],
          ),
          ' stroke="none"',
        ) +
        top(k, fit),
    ) +
    // The lip where top and rim meet, lit from above.
    line(side.level(cy), LEAF.ink, 2, 0.55) +
    line(side.level(cy - 0.7), LEAF.lit, 1.2, 0.9)
  );
}

/** The shade the tray throws on what is under it. */
export const palmHatShade = (
  k: Kit,
  { at: [cx, cy], across, tilt, rim }: PalmHatFit,
  color: string,
  head: string,
) => {
  const y = cy + rim + tilt * 0.4,
    half = across * 0.9;
  return k.cut(
    flat(
      `M${cx - half} ${y - 8}H${cx + half}V${y + 6}Q${cx} ${y + 22} ${cx - half} ${y + 6}Z`,
      k.linear(
        "hatshade",
        [0, y, 0, y + 14],
        [
          [0, color, 0.6],
          [1, color, 0],
        ],
      ),
    ),
    head,
  );
};

/** A few silk cords side by side along the points. */
const cords = (points: readonly Pt[], width = 3) => {
  const run = (by: number) =>
    smooth(
      points.map(([x, y]): Pt => [x + by, y]),
      false,
    );
  return (
    line(run(0), SILK.ink, width + 1.8) +
    line(run(0), SILK.base, width) +
    line(run(-width * 0.22), SILK.lit, width * 0.26, 0.85) +
    line(run(width * 0.24), SILK.lit, width * 0.18, 0.4)
  );
};

/** Two cords to a gold-bound knot, and the long tassel under it. */
export function silkTassel(k: Kit, name: string, from: Pt, to: Pt, long = 17) {
  const [x, y] = to;
  const skirt = `M${x - 3} ${y + 4}Q${x - 5.4} ${y + long * 0.6} ${x - 5} ${y + long}Q${x} ${y + long + 2.4} ${x + 5} ${y + long}Q${x + 5.4} ${y + long * 0.6} ${x + 3} ${y + 4}Z`;
  const strands = [-2.6, -0.9, 0.9, 2.6]
    .map(
      (by) =>
        `M${x + by * 0.6} ${y + 6}Q${x + by * 1.2} ${y + long * 0.6} ${x + by * 1.25} ${y + long}`,
    )
    .join("");
  return (
    cords([from, [(from[0] + x) / 2 - 1, (from[1] + y) / 2], [x, y]], 2.6) +
    k.form(
      skirt,
      k.linear(
        name,
        [x - 5, 0, x + 5, 0],
        [
          [0, SILK.base],
          [0.3, SILK.lit],
          [0.5, SILK.base],
          [1, SILK.ink],
        ],
      ),
      line(strands, SILK.ink, 0.9, 0.7),
    ) +
    path(
      `M${x - 3.2} ${y + 3}h6.4v3.4q-3.2 1.4 -6.4 0Z`,
      GOLD.base,
      ' stroke-width="1.2"',
    ) +
    oval(
      x,
      y,
      4.3,
      4.1,
      k.radial(
        `${name}ball`,
        [x - 1.4, y - 1.6, 6],
        [
          [0, GOLD.lit],
          [0.45, GOLD.base],
          [1, GOLD.deep],
        ],
      ),
      ' stroke-width="1.5"',
    ) +
    line(
      `M${x - 3.6} ${y - 0.6}Q${x} ${y + 2} ${x + 3.6} ${y - 0.6}M${x - 2.4} ${y - 2.8}Q${x} ${y - 1} ${x + 2.4} ${y - 2.8}`,
      GOLD.deep,
      0.8,
      0.8,
    )
  );
}
