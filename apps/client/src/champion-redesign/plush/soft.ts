import { CHAMPION_OUTLINE } from "../../art-outline";
import { mixHex } from "../../champion-markings";
import {
  dot,
  flat,
  line,
  mirroredPath,
  swelling,
  type definitions,
  type Pt,
} from "../kit";
import type { RedesignView } from "../registry";

/**
 * What the soft designs share, taken from Sunbara: one big smooth shape lit
 * from above, a small face with clear space round it, stubby limbs that melt
 * into the body, and no hard patch anywhere.
 */
export type Kit = ReturnType<typeof definitions>;
export interface Fur {
  /** Where the light lands. */
  lit: string;
  coat: string;
  mid: string;
  /** The turn away from the light: warm, never gray. */
  deep: string;
  ink: string;
}

/** The soft little body under a head, and how its paws rest on its belly. */
export interface Figure {
  body: { front: string; side: string };
  arm: { front: string; side: string };
  foot: { out: number; half: number };
}
/** Today's build, a little softer. */
export const TODAY_FIGURE: Figure = {
  body: {
    front:
      "M100 112Q120 112 127 128Q132 141 128 154Q122 168 100 168Q78 168 72 154Q68 141 73 128Q80 112 100 112Z",
    side: "M100 112Q117 112 125 127Q131 141 127 154Q121 168 101 168Q80 168 75 154Q72 141 76 128Q83 112 100 112Z",
  },
  arm: {
    front:
      "M118 120Q133 123 135 138Q134 150 120 153.5Q108 155 106 148.5Q105 142 113 140.5Q117 139 116 132",
    side: "M106 122Q98 121 94 129Q89 137 80 141Q73 145 77 151Q82 156 93 152Q106 147 110 135Q112 125 106 122",
  },
  foot: { out: 17, half: 15 },
};
/** Fur on a ball at (x, y): the light sits up and to the left on it. */
export const ball = (
  k: Kit,
  name: string,
  fur: Fur,
  [x, y, r]: readonly [number, number, number],
) =>
  k.radial(
    name,
    [x - r * 0.24, y - r * 0.5, r * 1.62],
    [
      [0, fur.lit],
      [0.3, fur.coat],
      [0.66, fur.mid],
      [1, fur.deep],
    ],
  );
/** The coat of the shared body, and of the arms that grow out of it. */
export const bodyCoat = (k: Kit, fur: Fur, dir: RedesignView) =>
  ball(k, "body", fur, [100, 152, dir === "left" ? 36 : 38]);

/**
 * A piece that comes softly out of what it lies on: nothing of it shows at
 * `from`, and all of it at `to`.
 */
export function comingOut(
  k: Pick<Kit, "linear" | "url">,
  name: string,
  art: string,
  [x1, y1]: Pt,
  [x2, y2]: Pt,
) {
  const n = (v: number) => +v.toFixed(1),
    shown = k.linear(
      `${name}s`,
      [n(x1), n(y1), n(x2), n(y2)],
      [
        [0, "#ffffff", 0],
        [1, "#ffffff", 1],
      ],
    ),
    mask = k.url(name);
  return `<mask id="${mask.slice(5, -1)}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="400" height="400">${flat("M-100 -100H300V300H-100Z", shown)}</mask><g mask="${mask}">${art}</g>`;
}

/**
 * The body's color where an arm leaves it from the front and from behind: the
 * turn of its coat there, under the head's shade (underHead).
 */
export const shoulderTone = (fur: Fur) =>
  mixHex(mixHex(fur.coat, fur.mid, 0.3), fur.deep, 0.24);
/** The same of the arm on the viewer's left, near where the light lands. */
export const litShoulderTone = (fur: Fur) =>
  mixHex(mixHex(fur.lit, fur.coat, 0.9), fur.deep, 0.2);

/**
 * The line down one side of the neck, and its end, which thins to nothing
 * behind the chin, before the shoulder: a raised arm bares it.
 */
const NECKLINE = "M116 88Q114.25 100.6 115.73 108.6";
const NECKLINE_END: readonly Pt[] = [
  [115.5, 107.4],
  [116.5, 111.8],
  [117.1, 113.4],
  [117.8, 114.8],
  [118.9, 115.7],
];
const otherSide = (points: readonly Pt[]) =>
  points.map(([x, y]): Pt => [200 - x, y]);
/**
 * What of the torso's outline shows from the front where the arms hang from
 * under it: round the belly from armpit to armpit, and there each end thins
 * to nothing, so no line parts the shoulder from the neck. A neck has its two
 * lines, down to the shoulders.
 */
function openTorso({ front }: Figure["body"]) {
  const armpit: readonly Pt[] = [
    [127.9, 130.6],
    [127.4, 129],
    [126, 126],
    [124.2, 123.2],
    [122.4, 121],
  ];
  const necked = front === NECKED.front;
  return {
    edge:
      "M127.4 129Q132 141 128 154Q122 168 100 168Q78 168 72 154Q68 141 72.6 129" +
      (necked ? NECKLINE + mirroredPath(NECKLINE) : ""),
    ends: [armpit, ...(necked ? [NECKLINE_END] : [])].flatMap((end) => [
      end,
      otherSide(end),
    ]),
  };
}
/** A torso from the front or from behind, its arms coming out from under it. */
export function torsoOver(
  k: Kit,
  dir: RedesignView,
  fur: Fur,
  body: Figure["body"],
  inner: string,
) {
  const { edge, ends } = openTorso(body);
  return (
    k.form(body.front, bodyCoat(k, fur, dir), inner, { outline: edge }) +
    ends.map((end) => flat(swelling(end, CHAMPION_OUTLINE), fur.ink)).join("")
  );
}
/**
 * The same body with a short, thick neck up behind the head: hardly seen at
 * rest, it fills what a move opens between the two. One outline, so no line
 * crosses where it meets the body.
 */
export const NECKED: Figure["body"] = {
  front:
    "M84 88H116Q113.5 106 117.6 114.6Q123.6 119.6 127 128Q132 141 128 154Q122 168 100 168Q78 168 72 154Q68 141 73 128Q76.4 119.6 82.4 114.6Q86.5 106 84 88Z",
  side: "M84 88H117Q114 106 116.4 114.8Q121.6 119 125 127Q131 141 127 154Q121 168 101 168Q80 168 75 154Q72 141 76 128Q79 119.6 84.4 114.8Q87 106 84 88Z",
};

/** A soft sheen on the crown: gloss with no hard edge. */
export const sheen = (
  k: Kit,
  name: string,
  [x, y, rx, ry]: readonly [number, number, number, number],
  strength = 0.75,
) => {
  const fill = k.radial(
    name,
    [0, 0, 1],
    [
      [0, "#ffffff", strength],
      [0.45, "#ffffff", strength * 0.55],
      [1, "#ffffff", 0],
    ],
  );
  return `<g transform="translate(${x} ${y}) rotate(-16) scale(${rx} ${ry})"><circle r="1" fill="${fill}" stroke="none"/></g>`;
};

/** A few short strokes of fur on the brow. */
export const crownTicks = (color: string) =>
  line("M92 59q.8 3.4 0 6M100 57.6v7M108 59q-.8 3.4 0 6", color, 1.8, 0.36);

/** The same between the shoulders, from behind: without the one where a tail
 *  grows out of a bare back, if it `hasTail`. */
export const backTicks = (color: string, hasTail = false) =>
  line(
    `M84 134q.8 3.6 0 6.4M100 131v7.4M116 134q-.8 3.6 0 6.4${hasTail ? "" : "M92 148q.6 3.4 0 6"}M108 148q-.6 3.4 0 6`,
    color,
    2,
    0.36,
  );

/** Two warm cheeks. */
export const blush = (
  k: Kit,
  places: readonly (readonly [number, number])[],
  color: string,
  [rx, ry]: readonly [number, number] = [11, 7],
) =>
  places
    .map(([x, y], i) =>
      dot(
        x,
        y,
        rx,
        ry,
        k.radial(
          `blush${i}`,
          [x, y, rx],
          [
            [0, color, 0.85],
            [0.5, color, 0.6],
            [1, color, 0],
          ],
        ),
      ),
    )
    .join("");

/** Moves a path sideways: a front ear, set where it stands in profile. */
export const shift = (dx: number) => (d: string) =>
  d.replace(
    /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
    (_, x, y) => `${+(Number(x) + dx).toFixed(2)} ${y}`,
  );

/** The light a lamp at (x, y) throws on whatever this is drawn inside. */
export const lampLight = (
  k: Kit,
  name: string,
  color: string,
  [x, y, r]: readonly [number, number, number],
  strength = 0.7,
) =>
  dot(
    x,
    y,
    r,
    r,
    k.radial(
      name,
      [x, y, r],
      [
        [0, color, strength],
        [0.5, color, strength * 0.45],
        [1, color, 0],
      ],
    ),
  );

/** An eye set lower on the face than the game's own line of sight. */
export const lowered = (eye: string, dy: number) =>
  `<g transform="translate(0 ${dy})">${eye}</g>`;

/** A stubby foot, a little loaf with two creases. */
export const stub = (k: Kit, fur: Fur, x: number, half = 16) =>
  k.form(
    `M${x - half * 0.7} 152Q${x - half} 160 ${x - half} 168Q${x - half} 176.5 ${x} 176.5Q${x + half} 176.5 ${x + half} 168Q${x + half} 160 ${x + half * 0.7} 152Z`,
    k.linear(
      `stub${x}`,
      [0, 152, 0, 178],
      [
        [0, fur.deep],
        [0.35, fur.mid],
        [0.75, fur.coat],
        [1, fur.mid],
      ],
    ),
    line(`M${x - 5} 171.5v4.5M${x + 5} 171.5v4.5`, fur.ink, 1.9, 0.6),
  );

/** The shade a head casts on the body under it, gone by the belly. */
export const underHead = (k: Kit, color: string) =>
  flat(
    "M50 98H150V136H50Z",
    k.linear(
      "underHead",
      [0, 112, 0, 136],
      [
        [0, color, 0.75],
        [0.5, color, 0.4],
        [1, color, 0],
      ],
    ),
  );
