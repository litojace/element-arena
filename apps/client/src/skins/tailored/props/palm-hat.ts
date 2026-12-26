import {
  dot,
  flat,
  group,
  line,
  oval,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { drape } from "../drape";
import { fading } from "../folds";
import type { Kit } from "../types";

/**
 * The nón ba tầm of a Quan Họ singer: a round top like a tray, palm leaf laid
 * in fine rays from a small button and sewn near its edge in red scallops,
 * and an upright rim as deep as a hand. A cap of woven bamboo inside (khua)
 * seats it on the head. It is worn tipped back: from in front the rim stands
 * over the brow and the underside shows round the head (`palmHatUnder` behind
 * the head, `palmHatRim` over it); from behind it is the top that shows
 * (`palmHat`).
 */
const LEAF = {
  lit: "#fff3cf",
  pale: "#f3dba4",
  leaf: "#ddb56c",
  deep: "#a8743a",
  ink: "#6e4420",
} as const;
const THREAD = "#c4343c";

export interface PalmHatFit {
  /** The middle of the round top; from below, the middle of the rim's foot. */
  at: Pt;
  /** Half its width, and how much of its roundness is seen from here. */
  across: number;
  tilt: number;
  rim: number;
  /** Leaned to one side about its middle, in degrees: its tip in profile. */
  lean?: number;
}
const leaned = (art: string, { at: [x, y], lean = 0 }: PalmHatFit) =>
  lean ? group(art, `rotate(${lean} ${x} ${y})`) : art;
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
  const scallops = Array.from({ length: 28 }, (_, i) => {
    const turn = (by: number) => ((i + by) * 2 * Math.PI) / 28;
    return `${i ? "" : `M${at(spot(turn(0), 0.92))}`}Q${at(spot(turn(0.5), 0.76))} ${at(spot(turn(1), 0.92))}`;
  }).join("");
  return k.within(
    line(rays(0, 0.16), LEAF.deep, 0.9, 0.45) +
      line(rays(1, 0.3), LEAF.lit, 0.9, 0.6) +
      round(0.52, LEAF.deep, 0.8, ' opacity=".4"') +
      line(scallops, THREAD, 1.1, 0.85) +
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

/** The hollow of the hat, round and behind the head: rays, shade, the cap. */
export function palmHatUnder(k: Kit, fit: PalmHatFit) {
  const {
    at: [cx, cy],
    across,
    tilt,
    rim,
  } = fit;
  const rays = Array.from({ length: 36 }, (_, i) => {
    const turn = (i * Math.PI) / 18;
    return `M${at([cx + Math.cos(turn) * across * 0.5, cy + Math.sin(turn) * tilt * 0.4 - 2])}L${at([cx + Math.cos(turn) * across, cy + Math.sin(turn) * tilt])}`;
  }).join("");
  const cap = across * 0.72;
  return leaned(
    k.form(
      `M${cx - across} ${cy}A${across} ${tilt} 0 0 1 ${cx + across} ${cy}A${across} ${tilt} 0 0 1 ${cx - across} ${cy}Z`,
      k.linear(
        "under",
        [cx - across, 0, cx + across, 0],
        [
          [0, LEAF.leaf],
          [0.2, LEAF.deep],
          [0.8, LEAF.ink],
          [1, LEAF.deep],
        ],
      ),
      line(rays, LEAF.pale, 0.9, 0.45) +
        // The cap: a woven ring, its slats upright.
        flat(
          `M${cx - cap} ${cy - tilt}V${cy + tilt * 0.36}Q${cx} ${cy + tilt * 1.3} ${cx + cap} ${cy + tilt * 0.36}V${cy - tilt}Z`,
          LEAF.leaf,
        ) +
        line(
          Array.from(
            { length: 24 },
            (_, i) =>
              `M${(cx - cap + (i * cap) / 11.5).toFixed(1)} ${cy - rim}v${rim + tilt}`,
          ).join(""),
          LEAF.ink,
          0.8,
          0.6,
        ) +
        line(
          `M${cx - cap} ${cy + tilt * 0.36}Q${cx} ${cy + tilt * 1.3} ${cx + cap} ${cy + tilt * 0.36}`,
          LEAF.ink,
          1.6,
        ) +
        flat(
          `M${cx - across} ${cy - tilt * 2}H${cx + across}V${cy + tilt * 2}H${cx - across}Z`,
          k.linear(
            "hollow",
            [0, cy - tilt, 0, cy + tilt],
            [
              [0, "#2c1708", 0.85],
              [0.6, "#2c1708", 0.5],
              [1, "#2c1708", 0.1],
            ],
          ),
        ),
    ),
    fit,
  );
}

/** The near half of the rim, over the brow: the head goes up behind it. */
export function palmHatRim(k: Kit, fit: PalmHatFit) {
  const {
    at: [cx, cy],
    across,
    tilt,
    rim,
  } = fit;
  const edge = across * 1.03;
  // Seen from below, so both its edges bow up.
  const side = drape([
    [cy - rim, cx - edge, cx + edge, -tilt],
    [cy, cx - across, cx + across, -tilt],
  ]);
  const slats = Array.from({ length: 31 }, (_, i) =>
    smooth(side.down(-0.96 + (i * 1.92) / 30, cy - rim, cy, 2), false),
  ).join("");
  const scallops = Array.from({ length: 18 }, (_, i) => {
    const on = (by: number, y: number) => {
      const spot = side.spot(-1 + ((i + by) * 2) / 18, y);
      return at([spot.x, spot.y]);
    };
    return `${i ? "" : `M${on(0, cy - rim * 0.86)}`}Q${on(0.5, cy - rim * 0.36)} ${on(1, cy - rim * 0.86)}`;
  }).join("");
  return leaned(
    k.form(
      `${side.level(cy - rim)}L${cx + across} ${cy}${smooth([...side.along(cy)].reverse(), false).replace("M", "L")}Z`,
      k.linear(
        "rim",
        [cx - edge, 0, cx + edge, 0],
        [
          [0, LEAF.leaf],
          [0.24, LEAF.lit],
          [0.5, LEAF.pale],
          [0.84, LEAF.leaf],
          [1, LEAF.deep],
        ],
      ),
      line(slats, LEAF.deep, 0.9, 0.5) +
        line(scallops, THREAD, 1.1, 0.9) +
        line(side.level(cy - 1.2), LEAF.ink, 4.4, 0.7) +
        line(side.level(cy - 1.4), LEAF.leaf, 2.8) +
        line(side.level(cy - 2), LEAF.lit, 0.9, 0.9) +
        line(side.level(cy - rim + 1.2), LEAF.lit, 1.4, 0.95),
    ),
    fit,
  );
}
