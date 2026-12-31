/**
 * Voltkit from any way between the game's own front and side
 * (engine/turn-round.ts): its shapes as the game draws them there
 * (champion-redesign/plush/voltkit.ts; series-turn-round.test.ts holds the two
 * together), and what each is painted with. The pen is mirrored for its right
 * side, but not the light: that stays on the viewer's left from the front.
 */
import {
  lineBetween,
  ovalBetween,
  type TurnedLine,
  type TurnedOval,
} from "../engine/turn-round";
import { INSIDE, TONGUE } from "../engine/talking-heads";
import type { Look, RoundArt } from "./round-art";
import {
  along,
  ball,
  drawInk,
  inItsHead,
  leaning,
  ovalOf,
  pathOf,
  type Pen,
  type Stops,
} from "./round-pen";
import {
  drawBlush,
  drawPlushBody,
  drawPlushHead,
  FACE,
  PLUSH_SHAPES,
  SKULL,
  type PlushFur,
} from "./round-plush";

const INK = "#64431b",
  DARK = "#1b1636",
  PALE = "#fff9e4",
  DEEP = "#d7a83c",
  SPARK = "#7ff3ff",
  CLOTH = "#27a5c9";
const COAT: Stops = [
    [0, "#ffefbd"],
    [0.3, "#ffd871"],
    [0.66, "#ffcb47"],
    [1, DEEP],
  ],
  BLUE: Stops = [
    [0, "#7dc5d3"],
    [0.45, CLOTH],
    [1, "#42797b"],
  ],
  BRASS: Stops = [
    [0, "#eeca87"],
    [0.22, "#f7e2b9"],
    [0.42, "#e0a63c"],
    [0.82, "#a2752c"],
    [1, "#e6b65d"],
  ],
  GLASS: Stops = [
    [0, "#e9fdff"],
    [0.45, SPARK],
    [1, CLOTH],
  ],
  GOLD: Stops = [
    [0, "#ffe28e"],
    [0.22, "#ffedbc"],
    [0.42, "#ffd24a"],
    [0.82, "#b28b33"],
    [1, "#ffd968"],
  ];

const FUR: PlushFur = { coat: COAT, deep: DEEP, belly: PALE, ink: INK };

/** How round its muzzle is. */
const MUZZLE = 62;
export const VOLTKITS_SHAPES = {
  ...PLUSH_SHAPES,
  stripe: { front: "M96 50L104 50L102.6 84Q100 89 97.4 84Z", round: SKULL },
  /** (From the side its other half is out of sight.) */
  muzzle: {
    front:
      "M56 104Q78 108 88 104Q100 98 112 104Q122 108 144 104Q144 128 130 128L56 128Z",
    side: "M40 101Q42 101 44 101Q62 100 72 110Q92 116 112 108Q106 126 80 126L40 126Z",
    round: MUZZLE,
  },
  mouth: {
    front:
      "M93.6 107.6Q100 109.2 106.4 107.6Q105.76 117 100 117.2Q94.24 117 93.6 107.6Z",
    side: "M61 109Q66 110.6 71 109Q70.5 118.4 66 118.6Q61.5 118.4 61 109Z",
    round: FACE,
  },
  nearEye: {
    front: "M109.885 96Q121 78.909 132.115 96",
    side: "M66.885 96Q78 78.909 89.115 96",
    round: SKULL,
  },
  farEye: { front: "M67.885 96Q79 78.909 90.115 96", round: SKULL },
  strap: {
    front: "M62 72Q100 56 138 72L141 81Q100 65 59 81Z",
    side: "M61 74Q98 62 138 79L139.5 89Q98 72 58 84Z",
  },
  scarf: {
    front:
      "M73 116Q100 128 127 116L127 125Q116 130 110 130.6L100 145L90 130.6Q84 130 73 125Z",
    side: "M74 116Q98 127 124 117L124 125Q106 132 95 131L84 144L78 129Q75 126 73 124Z",
    round: 40,
  },
} as const satisfies Record<string, TurnedLine>;
export const VOLTKITS_OVALS = {
  nose: {
    front: [100, 102.4, 3.6, 2.6],
    side: [54, 101.6, 3.4, 2.8],
    round: FACE,
  },
  tongue: {
    front: [100, 114.4, 3.84, 2.4],
    side: [66, 115.8, 3, 2.4],
    round: FACE,
  },
  nearCheek: {
    front: [133, 108, 10, 6.4],
    side: [101, 107, 10, 6.4],
    round: SKULL,
  },
  farCheek: { front: [67, 108, 10, 6.4], round: SKULL },
  nearLens: {
    front: [116, 67, 11.4, 9.4],
    side: [88, 69, 8.4, 9.4],
    round: SKULL,
  },
  farLens: {
    front: [84, 67, 11.4, 9.4],
    side: [69, 71, 9.4, 9.4],
    round: SKULL,
  },
} as const satisfies Record<string, TurnedOval>;

const inked = (c: Pen, path: Path2D, wide?: number, ink = INK) =>
  drawInk(c, path, ink, wide);

/** An eye this much narrower than it is lies along the edge: only a hair of it
 *  would be left. */
const EDGE_ON = 0.2;
function drawEyes(c: Pen, k: number) {
  for (const eye of [VOLTKITS_SHAPES.farEye, VOLTKITS_SHAPES.nearEye]) {
    // (Laughing: shut. One that goes behind the edge is thinner there.)
    const width = (at: number) => {
      const [, left, right] =
        /M(-?[\d.]+) .* (-?[\d.]+) -?[\d.]+$/.exec(lineBetween(eye, at)) ?? [];
      return Number(right) - Number(left);
    };
    const left = Math.min(1, width(k) / width(0));
    if (left > EDGE_ON) inked(c, pathOf(eye, k), 4.2 * Math.sqrt(left), DARK);
  }
}
const drawHead = (c: Pen, look: Look) =>
  drawPlushHead(c, look, FUR, {
    drawMarks: () => drawMarks(c, look),
    drawFace: () => drawFace(c, look),
  });
function drawMarks(c: Pen, { k }: Look) {
  c.globalAlpha = 0.62;
  c.fillStyle = "#936c28";
  c.fill(pathOf(VOLTKITS_SHAPES.stripe, k));
  c.globalAlpha = 1;
  c.fillStyle = PALE;
  c.fill(pathOf(VOLTKITS_SHAPES.muzzle, k));
  // (Not its tail's light on its cheek: that tail is on its way round.)
  drawBlush(
    c,
    k,
    [VOLTKITS_OVALS.farCheek, VOLTKITS_OVALS.nearCheek],
    "#ff8f86",
  );
}
function drawFace(c: Pen, { k }: Look) {
  const nose = ovalOf(VOLTKITS_OVALS.nose, k).path,
    mouth = pathOf(VOLTKITS_SHAPES.mouth, k);
  c.fillStyle = INSIDE;
  c.fill(mouth);
  inked(c, mouth, 1.28);
  c.fillStyle = TONGUE;
  c.fill(ovalOf(VOLTKITS_OVALS.tongue, k).path);
  c.save();
  c.clip(pathOf(VOLTKITS_SHAPES.head, k));
  drawEyes(c, k);
  c.restore();
  // (Nearer than either eye.)
  c.fillStyle = INK;
  c.fill(nose);
  inked(c, nose);
}
function drawLens(c: Pen, look: Look, lens: TurnedOval) {
  const { x, y, rx, ry, path } = ovalOf(lens, look.k),
    out = leaning(look, 1, 1);
  c.fillStyle = along(c, [x - rx * out, y - ry, x + rx * out, y + ry], BRASS);
  c.fill(path);
  inked(c, path);
  const glass = new Path2D();
  glass.ellipse(x, y, rx * 0.68, ry * 0.68, 0, 0, 7);
  c.fillStyle = along(c, [x - 4 * out, y - 7, x + 4 * out, y + 7], GLASS);
  c.fill(glass);
  inked(c, glass, 1.2);
  c.globalAlpha = 0.9;
  inked(
    c,
    new Path2D(
      `M${x - 0.36 * rx * out} ${y + 1}L${x + 0.06 * rx * out} ${y - 4}`,
    ),
    1.76,
    "#fff",
  );
  c.globalAlpha = 1;
}
function drawGoggles(c: Pen, look: Look) {
  const { k } = look;
  inItsHead(c, look, () => {
    const strap = pathOf(VOLTKITS_SHAPES.strap, k),
      near = ovalOf(VOLTKITS_OVALS.nearLens, k),
      far = ovalOf(VOLTKITS_OVALS.farLens, k);
    c.fillStyle = along(c, [0, 60, 0, 84], BLUE);
    c.fill(strap);
    inked(c, strap);
    inked(
      c,
      new Path2D(
        `M${far.x + far.rx} ${far.y - 2}L${near.x - near.rx} ${near.y - 2}`,
      ),
      4,
      "#ae7e2f",
    );
    drawLens(c, look, VOLTKITS_OVALS.nearLens);
    drawLens(c, look, VOLTKITS_OVALS.farLens);
  });
}
/** About its own middle, in the head's shapes' units. */
function drawEar(c: Pen, look: Look) {
  const oval = (y: number, rx: number, ry: number) => {
    const path = new Path2D();
    path.ellipse(0, y, rx, ry, 0, 0, 7);
    return path;
  };
  const rim = oval(0, 19, 19.95);
  c.fillStyle = ball(c, leaning(look, -4.56, -4.56), -9.5, 30.78, COAT);
  c.fill(rim);
  inked(c, rim);
  c.fillStyle = PALE;
  c.fill(oval(1.6, 12.54, 13.3));
  c.fillStyle = ball(c, 0, 3, 10.26, [
    [0, "#7ff3fff2"],
    [1, "#7ff3ff1a"],
  ]);
  c.fill(oval(3, 9.5, 10.26));
}
const drawBody = (c: Pen, look: Look) => drawPlushBody(c, look, FUR);
/** The bolt on its scarf, from the middle of that: from the side the game has
 *  it the same way round, seen from the left or from the right. */
const BOLT = [
  [3, 123],
  [-4.4, 132],
  [-0.6, 132],
  [-3, 140],
  [4.8, 130],
  [1, 130],
] as const;
/** On its way over to that it is never thinner than this. */
const BOLT_THIN = 0.4;
const BOLT_AT: TurnedOval = {
  front: [100, 130, 1, 1],
  side: [84, 130, 1, 1],
  round: 40,
};
function drawScarf(c: Pen, look: Look) {
  const scarf = pathOf(VOLTKITS_SHAPES.scarf, look.k),
    { x } = ovalBetween(BOLT_AT, look.k),
    turned = leaning(look, 1, 1),
    way = (turned < 0 ? -1 : 1) * Math.max(BOLT_THIN, Math.abs(turned));
  c.fillStyle = along(c, [0, 114, 0, 142], BLUE);
  c.fill(scarf);
  inked(c, scarf);
  const bolt = new Path2D(
    `M${BOLT.map(([out, y]) => `${x + out * way} ${y}`).join("L")}Z`,
  );
  c.fillStyle = along(c, [x - 4 * way, 123, x + 4 * way, 140], GOLD);
  c.fill(bolt);
  inked(c, bolt, 1.12);
}
/** One wing, spread to the right, its root at (0, 0). */
const WING_ROOT = { x: 126, y: 121 } as const;
const WING =
    "M126 121Q156 124 167 152Q168 157 163 155Q152 149 144 157Q141 160 138 157Q130 150 124 141Q120 131 126 121Z",
  VEINS = "M126 130L138 134L143 143H154M138 134L149 135";
function drawWing(c: Pen) {
  c.save();
  c.translate(-WING_ROOT.x, -WING_ROOT.y);
  const wing = new Path2D(WING),
    veins = new Path2D(VEINS);
  c.fillStyle = along(
    c,
    [124, 124, 160, 158],
    [
      [0, "#ffcb47"],
      [0.4, PALE],
      [1, "#ffe08d"],
    ],
  );
  c.fill(wing);
  c.save();
  c.clip(wing);
  c.globalAlpha = 0.75;
  inked(c, wing, 5.4, CLOTH);
  c.globalAlpha = 0.4;
  inked(c, veins, 5.5, SPARK);
  c.globalAlpha = 1;
  inked(c, veins, 1.52, CLOTH);
  for (const [x, y, r, color] of [
    [154, 143, 2.8, CLOTH],
    [149, 135, 2.4, CLOTH],
    [154, 143, 1.2, "#eaffff"],
  ] as const) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  c.restore();
  inked(c, wing);
  c.restore();
}

export const ROUND_VOLTKIT: RoundArt = {
  ...{ drawHead, drawBody },
  headsJoint: { x: 100, y: 96.94 },
  goggles: { draw: drawGoggles, joint: { x: 100, y: 55.99 } },
  scarf: { draw: drawScarf, joint: { x: 100, y: 125.56 } },
  wings: {
    ...{ draw: drawWing, joint: { x: 100, y: 122.98 } },
    root: { out: WING_ROOT.x - 100, y: WING_ROOT.y },
  },
  earByBox: { draw: drawEar, unit: 1.17, far: 16 / 19 },
};
