import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import type { RedesignView } from "../champion-redesign/registry";

/**
 * A collar that goes round a redesigned champion's neck. From the front and in
 * profile it hangs under the chin, over the arms' roots, and its ends climb to
 * where the neck meets the head; from behind it lies on the body, so a shell,
 * wings or a pack are over it. Its two ends lie on the body's own outline, as
 * the edge of a band that carries on round the other side.
 */
export interface NeckRing {
  part: CreaturePart;
  /** The band's outline. */
  band: string;
  /** A line along the band, `down` it (0 its top edge, 1 its bottom one), short of its ends. */
  along(down: number): string;
  /** The point `t` of the way round (0 at the front, in profile) and `down` it. */
  at(t: number, down: number): readonly [number, number];
  /** How far round a clasp hangs at the throat. */
  clasp: number;
}

type Point = readonly [x: number, y: number];
/** One edge of the band: an end, what it is pulled toward, the other end. */
type Edge = readonly [Point, Point, Point];
interface Band {
  top: Edge;
  bottom: Edge;
}
type Bands = Record<RedesignView, Band>;

const mirrored = ([x, y]: Point): Point => [200 - x, y];
/** The same on both sides, from its left end down to `low` in the middle. */
const even = (end: Point, low: number): Edge => [
  end,
  [100, 2 * low - end[1]],
  mirrored(end),
];

/** On the plush body (finished picture's units), in profile facing left. */
const PLUSH: Bands = {
  down: { top: even([84, 124.6], 130.5), bottom: even([80, 128], 138.5) },
  left: {
    top: [
      [84.5, 128],
      [95, 138],
      [116, 125.5],
    ],
    bottom: [
      [79.5, 133.5],
      [93, 150],
      [121, 131],
    ],
  },
  up: { top: even([78.2, 128.6], 134.5), bottom: even([74.9, 135.2], 143) },
};
/** Where a champion's own shoulders are not the plush ones. */
const OWN: Partial<Record<CharacterId, Partial<Bands>>> = {
  sunbara: {
    down: { top: even([76, 125.4], 132.5), bottom: even([70.5, 128.4], 140.5) },
    left: {
      top: [
        [75.6, 129],
        [92, 140],
        [127.5, 125.5],
      ],
      bottom: [
        [71.6, 134.8],
        [90, 152],
        [133.5, 131],
      ],
    },
    up: { top: even([66, 128.6], 135.5), bottom: even([61.5, 134], 144) },
  },
  // Between the mossy stones on its shoulders.
  terradon: {
    down: { top: even([90, 125.8], 131), bottom: even([87.2, 131], 139) },
  },
  glacelle: {
    down: { top: even([80, 125], 131), bottom: even([77, 130], 139.5) },
    left: {
      top: [
        [80.2, 128],
        [90, 138],
        [109, 126],
      ],
      bottom: [
        [77.2, 134],
        [89, 150],
        [112, 131],
      ],
    },
  },
};

const n = (v: number) => +v.toFixed(1);
const curve = ([a, b, c]: Edge) =>
  `${n(a[0])} ${n(a[1])}Q${n(b[0])} ${n(b[1])} ${n(c[0])} ${n(c[1])}`;
const between = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** The same curve without its outermost bits: a lit line stops inside the ink. */
const END = 0.05;
const inside = ([a, b, c]: Edge): Edge => {
  const at = (t: number, u: number) =>
    between(between(a, b, t), between(b, c, t), u);
  return [at(END, END), at(END, 1 - END), at(1 - END, 1 - END)];
};

export function neckRing(id: CharacterId, dir: Facing): NeckRing {
  const view = dir === "right" ? "left" : dir,
    drawn = OWN[id]?.[view] ?? PLUSH[view];
  const turn = ([a, b, c]: Edge): Edge =>
    dir === "right" ? [mirrored(a), mirrored(b), mirrored(c)] : [a, b, c];
  const top = turn(drawn.top),
    bottom = turn(drawn.bottom);
  const edge = (down: number): Edge => [
    between(top[0], bottom[0], down),
    between(top[1], bottom[1], down),
    between(top[2], bottom[2], down),
  ];
  return {
    part: dir === "up" ? "body" : "scarf",
    band: `M${curve(top)}L${curve([bottom[2], bottom[1], bottom[0]])}Z`,
    along: (down) => `M${curve(inside(edge(down)))}`,
    at(t, down) {
      const [a, b, c] = edge(down);
      const [x, y] = between(between(a, b, t), between(b, c, t), t);
      return [n(x), n(y)];
    },
    clasp: view === "left" ? 0.24 : 0.5,
  };
}
