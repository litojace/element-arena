/**
 * Terradon's shell as it is seen from the front when it lies on its belly: a
 * dome of scutes rising behind its head, with the moss, crystals and mushroom
 * the game grows on it. No view of the game's shows it, so it is drawn here,
 * in the game's shell colors, on a real dome: a place on it is how far round
 * it lies (`turn`, -1 to 1) and how high (`up`, 0 to 1).
 */
import { mixHex } from "../../apps/client/src/champion-markings";
import { path } from "../../apps/client/src/champion-redesign/kit";
import { champion, group, type Point } from "./rig";

export interface Dome {
  x: number;
  /** Where it rests. */
  y: number;
  wide: number;
  high: number;
}
type Spot = readonly [turn: number, up: number];

export const onDome = (dome: Dome, [turn, up]: Spot): Point => {
  const height = Math.sin((up * Math.PI) / 2);
  // A little fuller than an ellipse, as a tortoise is.
  const reach = (1 - height ** 2.5) ** 0.44;
  // Seen from a little above: a ring round it dips toward us.
  const dip = 24 * Math.sqrt(1 - turn ** 2) * reach;
  return [
    dome.x + dome.wide * turn * reach,
    dome.y - (dome.high - 24) * height + dip - 24,
  ];
};
/** Rows of scutes, lowest first, each by its corners. */
const HALF: readonly (readonly Spot[])[] = [
  // Beside the middle, down to the rim.
  [
    [0.3, 0.155],
    [0.3, 0.44],
    [0.42, 0.54],
    [0.66, 0.5],
    [0.72, 0.4],
    [0.68, 0.155],
  ],
  [
    [0.7, 0.155],
    [0.74, 0.4],
    [0.85, 0.44],
    [0.97, 0.36],
    [0.985, 0.155],
  ],
  // The shoulder, up to the crown.
  [
    [0.44, 0.56],
    [0.36, 0.74],
    [0.6, 0.8],
    [0.9, 0.66],
    [0.93, 0.46],
    [0.85, 0.46],
    [0.73, 0.43],
    [0.67, 0.52],
  ],
];
const MIDDLE: readonly (readonly Spot[])[] = [
  [
    [-0.28, 0.155],
    [-0.28, 0.44],
    [-0.4, 0.55],
    [-0.33, 0.73],
    [0.33, 0.73],
    [0.4, 0.55],
    [0.28, 0.44],
    [0.28, 0.155],
  ],
  [
    [-0.35, 0.76],
    [-0.6, 0.83],
    [-0.4, 0.97],
    [0.4, 0.97],
    [0.6, 0.83],
    [0.35, 0.76],
  ],
];
const RIM = 9;

const outline = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
/** The corners drawn in toward the middle, and rounded. */
const inset = (points: readonly Point[], by: number) => {
  const [mx, my] = [0, 1].map(
    (axis) => points.reduce((sum, p) => sum + p[axis], 0) / points.length,
  );
  return points.map(([x, y]): Point => [
    mx + (x - mx) * by,
    my + (y - my) * by,
  ]);
};

export function shell(dome: Dome) {
  const turtle = champion("terradon", "up");
  const { light, mid, dark } = turtle.palette;
  const tones = {
    base: mixHex(mid, dark, 0.42),
    seam: mixHex(mid, dark, 0.88),
    lit: mixHex(mid, light, 0.1),
    rim: mixHex(mid, light, 0.42),
  };
  const mirrored = (scute: readonly Spot[]) =>
    scute.map(([turn, up]): Spot => [-turn, up]);
  const scutes = [...MIDDLE, ...HALF, ...HALF.map(mirrored)].map((scute) =>
    scute.map((spot) => onDome(dome, spot)),
  );
  const steps = Array.from({ length: 31 }, (_, i) => i / 30);
  const edge = [
    ...steps.map((up) => onDome(dome, [-1, up])),
    ...steps.map((down) => onDome(dome, [1, 1 - down])),
    // Along the ground, back to the left.
    ...steps.map((back) => onDome(dome, [Math.cos(back * Math.PI), 0])),
  ];
  return turtle.drawn((k) => {
    const scale = 2;
    const plates = scutes
      .map((corners, i) => {
        const tops = corners.map(([, y]) => y);
        const [top, low] = [Math.min(...tops), Math.max(...tops)];
        const fill = k.linear(
          `scute${i}`,
          [dome.x - 60, top, dome.x + 40, low],
          [
            [0, mixHex(tones.lit, light, 0.18)],
            [0.5, mixHex(tones.base, mid, 0.42)],
            [1, tones.base],
          ],
        );
        const ring = (
          by: number,
          color: string,
          width: number,
          opacity: number,
        ) =>
          path(
            outline(inset(corners, by)),
            "none",
            ` stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linejoin="round"`,
          );
        return (
          path(
            outline(inset(corners, 0.93)),
            fill,
            ` stroke="${fill}" stroke-width="9"`,
          ) +
          // The rings it grew by.
          ring(0.74, tones.seam, 2.4, 0.34) +
          ring(0.7, light, 1.6, 0.3) +
          ring(0.48, tones.seam, 2.2, 0.28)
        );
      })
      .join("");
    const band = Array.from({ length: RIM }, (_, i) => {
      const at = (j: number) => Math.sin(((j / RIM) * 2 - 1) * (Math.PI / 2));
      const [from, to] = [at(i) + 0.012, at(i + 1) - 0.012];
      const corners = (
        [
          [from, 0.0],
          [from, 0.125],
          [to, 0.125],
          [to, 0.0],
        ] as Spot[]
      ).map((s) => onDome(dome, s));
      const fill = k.linear(
        "rim",
        [0, dome.y - dome.high * 0.25, 0, dome.y],
        [
          [0, mixHex(tones.rim, light, 0.4)],
          [1, mixHex(tones.rim, tones.base, 0.4)],
        ],
      );
      return path(
        outline(inset(corners, 0.95)),
        fill,
        ` stroke="${fill}" stroke-width="5"`,
      );
    }).join("");
    return group(
      "",
      k
        .form(outline(edge), tones.seam, plates + band, {
          extra: ' stroke-linejoin="round"',
        })
        .replace(/stroke-width="1\.68"/g, `stroke-width="${1.68 * scale}"`),
    );
  });
}

/** What grows on it, from the game's own drawing: the moss with its flowers,
 *  the crystals and the mushroom, its lowest edge at `y`. */
export function garden(x: number, y: number, scale: number) {
  const turtle = champion("terradon", "up");
  const grown = turtle.part("wings", {}, (svg) =>
    // Its shell goes; what stands on it stays.
    svg.replace(
      /<path d="M55 146[^>]*fill="url[\s\S]*?<path data-mark="lobe"[^>]*\/>/,
      "",
    ),
  );
  return group(
    `translate(${x - 100 * scale} ${y - 118.5 * scale}) scale(${scale})`,
    grown,
  );
}
