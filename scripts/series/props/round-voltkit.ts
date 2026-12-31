/**
 * Voltkit from any way between the game's own front and side
 * (engine/turn-round.ts): its shapes as the game draws them there
 * (champion-redesign/plush/voltkit.ts; series-turn-round.test.ts holds the two
 * together), and what each is painted with. The pen is mirrored for its right
 * side, but not the light: that stays on the viewer's left from the front.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mix } from "../engine/time";
import {
  lineBetween,
  ovalBetween,
  type TurnedLine,
  type TurnedOval,
} from "../engine/turn-round";
import type { Look, RoundArt } from "./round-art";

const INK = "#64431b",
  DARK = "#1b1636",
  PALE = "#fff9e4",
  DEEP = "#d7a83c",
  SPARK = "#7ff3ff",
  CLOTH = "#27a5c9";
type Stops = readonly (readonly [at: number, color: string])[];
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

/** How round its skull, its face before it, and its body are. */
const SKULL = 43,
  FACE = 53,
  MUZZLE = 62,
  BODY = 34;
export const VOLTKITS_SHAPES = {
  /** (The front's cheek is told in two pieces: from the side a muzzle comes
   *  out there.) */
  head: {
    front:
      "M100 54Q125 54 136 70Q143 80 143 92Q143 108 129 117Q117 124 100 124Q83 124 71 117Q64 112.5 60.5 106.25Q57 100 57 92Q57 80 64 70Q75 54 100 54Z",
    side: "M100 54Q122 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 96 123Q78 123 66 118Q54 115 52 107Q51 101 57 97Q56 82 65 70Q77 54 100 54Z",
  },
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
  body: {
    front:
      "M100 112Q120 112 127 128Q132 141 128 154Q122 168 100 168Q78 168 72 154Q68 141 73 128Q80 112 100 112Z",
    side: "M100 112Q117 112 125 127Q131 141 127 154Q121 168 101 168Q80 168 75 154Q72 141 76 128Q83 112 100 112Z",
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
  belly: { front: [100, 151, 22, 21], side: [80, 149, 16, 22], round: BODY },
} as const satisfies Record<string, TurnedOval>;

type Pen = CanvasRenderingContext2D;
const pathOf = (line: TurnedLine, k: number) =>
  new Path2D(lineBetween(line, k));
function ovalOf(shape: TurnedOval, k: number) {
  const it = ovalBetween(shape, k),
    path = new Path2D();
  path.ellipse(it.x, it.y, it.rx, it.ry, 0, 0, Math.PI * 2);
  return { ...it, path };
}
function filled(gradient: CanvasGradient, stops: Stops) {
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  return gradient;
}
const ball = (c: Pen, x: number, y: number, r: number, stops: Stops) =>
  filled(c.createRadialGradient(x, y, 0, x, y, r), stops);
const along = (
  c: Pen,
  [x1, y1, x2, y2]: readonly [number, number, number, number],
  stops: Stops,
) => filled(c.createLinearGradient(x1, y1, x2, y2), stops);
/** Fur or light that thins to nothing: `much` of it in the middle. */
const glow = (color: string, much: number, half: number): Stops => {
  const at = (alpha: number) =>
    color +
    Math.round(alpha * 255)
      .toString(16)
      .padStart(2, "0");
  return [
    [0, at(much)],
    [0.5, at(half)],
    [1, at(0)],
  ];
};
function inked(
  c: Pen,
  path: Path2D,
  wide: number = CHAMPION_OUTLINE,
  ink = INK,
) {
  c.strokeStyle = ink;
  c.lineWidth = wide;
  c.lineJoin = c.lineCap = "round";
  c.stroke(path);
}
/** `front` as the viewer sees it, with the pen mirrored or not; `side` goes
 *  with the pen. */
const seen = ({ k, mirrored }: Look, front: number, side: number) =>
  mix(mirrored ? 200 - front : front, side, k);
/** The same of something that is so far off the middle of its own shape. */
const leaning = ({ k, mirrored }: Look, front: number, side: number) =>
  mix(mirrored ? -front : front, side, k);
/** Its head is drawn a size larger than the shapes here, and from the side a
 *  little longer. */
function inItsHead(c: Pen, { k }: Look, draw: () => void) {
  c.save();
  c.translate(100, 0);
  c.scale(mix(1, 1.08, k), 1);
  c.translate(-100, 0);
  c.transform(1.17, 0, 0, 1.17, -17, -20.06);
  draw();
  c.restore();
}
const SHADE = new Map([
  ["chin", "M44 108Q100 142 156 108V134H44Z"],
  ["neck", "M50 98H150V136H50Z"],
]);
const shade = (which: string) => new Path2D(SHADE.get(which));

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
function drawHead(c: Pen, look: Look) {
  const { k } = look,
    skull = pathOf(VOLTKITS_SHAPES.head, k);
  inItsHead(c, look, () => {
    c.fillStyle = ball(c, seen(look, 88.96, 84.96), 67, 74.52, COAT);
    c.fill(skull);
    c.save();
    c.clip(skull);
    c.globalAlpha = 0.28;
    c.fillStyle = DEEP;
    c.fill(shade("chin"));
    c.globalAlpha = 0.62;
    c.fillStyle = "#936c28";
    c.fill(pathOf(VOLTKITS_SHAPES.stripe, k));
    c.globalAlpha = 1;
    c.fillStyle = PALE;
    c.fill(pathOf(VOLTKITS_SHAPES.muzzle, k));
    for (const cheek of [VOLTKITS_OVALS.farCheek, VOLTKITS_OVALS.nearCheek]) {
      const { x, y, rx, ry } = ovalOf(cheek, k);
      if (rx < 0.2) continue;
      c.save();
      c.translate(x, y);
      c.scale(rx / 10, 1);
      const path = new Path2D();
      path.ellipse(0, 0, 10, ry, 0, 0, 7);
      c.fillStyle = ball(c, 0, 0, 10, glow("#ff8f86", 0.85, 0.6));
      c.fill(path);
      c.restore();
    }
    // (Its tail's light, on the cheek beside that.)
    c.globalAlpha = 1 - k;
    c.fillStyle = ball(
      c,
      seen(look, 150, 150),
      122,
      24,
      glow(SPARK, 0.4, 0.18),
    );
    c.fill(skull);
    c.globalAlpha = 1;
    c.translate(seen(look, 81, 81), 65);
    c.rotate((leaning(look, -16, -16) * Math.PI) / 180);
    c.scale(18, 9);
    c.fillStyle = ball(c, 0, 0, 1, [
      [0, "#ffffffbf"],
      [0.45, "#ffffff69"],
      [1, "#ffffff00"],
    ]);
    c.beginPath();
    c.arc(0, 0, 1, 0, 7);
    c.fill();
    c.restore();
    inked(c, skull);
    const nose = ovalOf(VOLTKITS_OVALS.nose, k).path,
      mouth = pathOf(VOLTKITS_SHAPES.mouth, k);
    c.fillStyle = INK;
    c.fill(nose);
    inked(c, nose);
    c.fillStyle = "#4a1b1f";
    c.fill(mouth);
    inked(c, mouth, 1.28);
    c.fillStyle = "#ff7d9c";
    c.fill(ovalOf(VOLTKITS_OVALS.tongue, k).path);
    c.save();
    c.clip(skull);
    drawEyes(c, k);
    c.restore();
  });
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
function drawBody(c: Pen, look: Look) {
  const { k } = look,
    torso = pathOf(VOLTKITS_SHAPES.body, k);
  c.fillStyle = ball(
    c,
    seen(look, 90.88, 91.36),
    mix(133, 134, k),
    mix(61.56, 58.32, k),
    COAT,
  );
  c.fill(torso);
  c.save();
  c.clip(torso);
  c.globalAlpha = 0.95;
  c.fillStyle = PALE;
  c.fill(ovalOf(VOLTKITS_OVALS.belly, look.hips ?? k).path);
  c.globalAlpha = 1;
  c.fillStyle = along(c, [0, 112, 0, 136], glow(DEEP, 0.75, 0.4));
  c.fill(shade("neck"));
  c.restore();
  inked(c, torso);
}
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
  ...{ drawHead, drawGoggles, drawEar, drawBody, drawScarf, drawWing },
  headsJoint: { x: 100, y: 96.94 },
  gogglesJoint: { x: 100, y: 55.99 },
  scarfsJoint: { x: 100, y: 125.56 },
  wingsJoint: { x: 100, y: 122.98 },
  wingsRoot: { out: WING_ROOT.x - 100, y: WING_ROOT.y },
  earsUnit: 1.17,
  farEar: 16 / 19,
};
