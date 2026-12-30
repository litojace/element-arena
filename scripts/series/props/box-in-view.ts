/**
 * The box as it is seen from anywhere: each side that faces the camera, its
 * picture laid in that side's own perspective, the ropes over them, the light
 * for how it is turned. (Where things land: box-view.ts.)
 */
import type { Picture } from "../engine/paint";
import { drawFiner } from "../engine/finer";
import { squeezed } from "../engine/squeezed";
import { layOnPanel, trace, type Point } from "../engine/perspective";
import type { Box } from "./box";
import { litBy, PAINTED, shadeFor } from "./box-light";
import {
  BODY,
  corners,
  isSeen,
  lidOf,
  outOf,
  spotOn,
  type Block,
  type Panel,
  type SideName,
} from "./box-panels";
import { drawBows, drawRopes, type RopeRun } from "./box-rope";
import { knockedPlank, type KnockedPlank } from "./box-knocked-plank";
import { sprungBoard, type BoardSide } from "./box-side-board";
import { BOX } from "./box-size";
import type { SeenBox, Spot3 } from "./box-view";
import { SEAMS } from "./box-wood";

/** How it is held together just now. */
export interface BoxState {
  /** Its lid is lifted so far off the rim. */
  lid: number;
  /** The board of its right-hand side is sprung out so far: 1 is a good knock. */
  side?: number;
  /** One plank a knock drives out, of its left or its right side. */
  plank?: KnockedPlank;
  /** How far the whole picture of it is turned, in radians, for the light. */
  roll?: number;
}
/** The box's own line, as its painting comes out (paintProp). */
const LINE = { color: "#5e3f28", wide: 1.3 } as const;
/** Between two boards of what lies flat. */
const SEAM = { color: "rgba(84,53,31,.75)", wide: 0.8 } as const;
const SEAMS_OF: Partial<Record<SideName, readonly number[]>> = {
  ...{ top: SEAMS.top, under: SEAMS.top, foot: SEAMS.foot },
};
/** Seen with less than this share of its area. */
const ASLANT = 0.6;
const DARK_INSIDE = "#2a1710";

export function drawBoxSeen(
  c: CanvasRenderingContext2D,
  { sides, bow }: Box,
  seen: SeenBox,
  { lid: up, side = 0, plank, roll = 0 }: BoxState,
) {
  const outline = (points: readonly Point[]) => {
    trace(c, points);
    c.lineJoin = "round";
    c.lineWidth = LINE.wide;
    c.strokeStyle = LINE.color;
    c.stroke();
  };
  const flat = (spots: readonly Spot3[], color: string) => {
    trace(
      c,
      spots.map((spot) => seen.at(spot)),
    );
    c.fillStyle = color;
    c.fill();
  };
  function lay(panel: Panel) {
    const { wide, high } = panel,
      edge = corners(panel).map((spot) => seen.at(spot));
    const draw = (on: CanvasRenderingContext2D) =>
      layOnPanel(
        on,
        onPanel(asLarge(on, sides[panel.side], edge), panel),
        { wide, high },
        (left, low) => seen.at(spotOn(panel, left, low)),
      );
    if (isAslant(edge, panel)) drawFiner(c, edge, draw);
    else draw(c);
    seams(panel);
    trace(c, edge);
    c.fillStyle = shadeFor(
      litBy(seen.inRoom(outOf(panel)), roll),
      panel.side === "top" ? PAINTED.flat : PAINTED.upright,
    );
    c.fill();
    outline(edge);
  }
  /** The lines between the boards of a side that lies flat. */
  function seams(panel: Panel) {
    for (const low of SEAMS_OF[panel.side] ?? []) {
      const at = low + panel.high / 2;
      c.beginPath();
      c.moveTo(...seen.at(spotOn(panel, 0, at)));
      c.lineTo(...seen.at(spotOn(panel, panel.wide, at)));
      c.lineWidth = SEAM.wide;
      c.strokeStyle = SEAM.color;
      c.stroke();
    }
  }
  /** The sides of a block, and the ropes over them: first those round its far
   *  sides, of which only what stands out past the wood stays in sight. */
  function drawBlock(
    block: Partial<Block>,
    ropes: Partial<Record<keyof Block, RopeRun>>,
  ) {
    const all = (Object.keys(block) as (keyof Block)[]).map((name) => ({
      panel: block[name]!,
      ropes: ropes[name],
      isNear: isSeen(seen, block[name]!),
    }));
    const ropesOf = (near: boolean) =>
      all.flatMap(({ ropes, isNear }) =>
        ropes && isNear === near ? [ropes] : [],
      );
    // (It sits on those under its foot.)
    drawRopes(
      c,
      seen,
      ropesOf(false).filter((run) => run !== "foot"),
      up,
    );
    for (const { panel, isNear } of all) if (isNear) lay(panel);
    drawRopes(c, seen, ropesOf(true), up);
  }
  function body() {
    const { top, right, ...rest } = BODY;
    drawBlock(side ? rest : { ...rest, right }, {
      ...{ front: "front", back: "back", under: "foot" },
    });
    if (up > 0 && isSeen(seen, top)) mouth();
  }
  /** What the lid shuts on: the planks' own thickness round an inside that is
   *  dark, its far wall too: only that wall's upper edge catches the light. */
  function mouth() {
    const { half, tall, deep } = BOX,
      inside = (thick: number, down = 0): Spot3[] => [
        [-half + thick, tall - down, deep / 2 - thick],
        [half - thick, tall - down, deep / 2 - thick],
        [half - thick, tall - down, -deep / 2 + thick],
        [-half + thick, tall - down, -deep / 2 + thick],
      ];
    flat(corners(BODY.top), "#d7a266");
    outline(corners(BODY.top).map((spot) => seen.at(spot)));
    c.save();
    flat(inside(5), DARK_INSIDE);
    c.clip();
    const [a, b] = inside(5),
      [d, e] = inside(5, 2.2);
    flat([a, b, e, d], "#6d4427");
    c.restore();
    outline(inside(5).map((spot) => seen.at(spot)));
  }
  const isBowsSide = isSeen(seen, lidOf(up).front);
  function lid() {
    // Behind it, only what stands out past its edge stays in sight.
    if (!isBowsSide) drawBows(c, seen, bow, up);
    drawBlock(lidOf(up), { front: "lidFront", back: "lidBack", top: "lidTop" });
  }
  /** The board that makes its right-hand side, its foot where it was. */
  function board() {
    if (!side) return;
    // (Behind it the box is open, and dark.)
    if (isSeen(seen, BODY.right)) flat(corners(BODY.right), DARK_INSIDE);
    standing(sprungBoard(side));
  }
  function standing(pieces: readonly BoardSide[]) {
    for (const { spots, panel, color } of pieces) {
      if (!seen.faces(spots[0], outOf(panel))) continue;
      const edge = spots.map((spot) => seen.at(spot));
      if (color) flat(spots, color);
      else {
        c.save();
        trace(c, edge);
        c.clip();
        lay(panel);
        c.restore();
      }
      outline(edge);
    }
  }
  c.save();
  // Neither covers what is on the camera's side of the cut between them.
  const parts = [body],
    beside = (name: "left" | "right", draw: () => void) =>
      isSeen(seen, BODY[name]) ? parts.push(draw) : parts.unshift(draw);
  beside("right", board);
  if (plank?.out) beside(plank.side, () => standing(knockedPlank(plank)));
  const all = seen.faces([0, BOX.tall, 0], [0, 1, 0])
    ? [...parts, lid]
    : [lid, ...parts];
  for (const draw of all) draw();
  // (Their ends hang down over its front.)
  if (isBowsSide) drawBows(c, seen, bow, up);
  c.restore();
}
/** Every corner it has just now, so that a picture of it has room. */
export const outerSpots = ({ lid, side = 0 }: BoxState): Spot3[] => [
  ...[BODY, lidOf(lid)].flatMap((block) =>
    Object.values(block).flatMap(corners),
  ),
  ...(side ? sprungBoard(side).flatMap(({ spots }) => spots) : []),
];
/** Is a side seen so flat that its own thin lines would break? */
function isAslant([a, b, , e]: readonly Point[], { wide, high }: Panel) {
  const across = [(b[0] - a[0]) / wide, (b[1] - a[1]) / wide],
    down = [(e[0] - a[0]) / high, (e[1] - a[1]) / high],
    area = Math.abs(across[0] * down[1] - across[1] * down[0]);
  return area < ASLANT;
}
/** A side's picture, no finer than it is drawn here: on these four corners. */
function asLarge(
  c: CanvasRenderingContext2D,
  picture: Picture,
  [a, b, d, e]: readonly Point[],
) {
  const { a: right, b: down } = c.getTransform(),
    pixels = Math.hypot(right, down),
    long = (p: Point, q: Point) =>
      Math.hypot(q[0] - p[0], q[1] - p[1]) * pixels;
  return squeezed(
    picture,
    Math.max(long(a, b), long(e, d)),
    Math.max(long(a, e), long(b, d)),
  );
}
/** A side's picture is drawn about the middle of its foot, a lying one's about
 *  its middle: here from its corner. */
const onPanel = (picture: Picture, { side, wide, high }: Panel): Picture => ({
  ...picture,
  x: picture.x + wide / 2,
  y: picture.y + (LYING.has(side) ? high / 2 : high),
});
const LYING: ReadonlySet<Panel["side"]> = new Set(["top", "under", "foot"]);

/** The outline of all of it that is seen, as a path: for what lies on it. */
export function boxPath(seen: SeenBox) {
  const path = new Path2D();
  for (const block of [BODY, lidOf()])
    for (const panel of Object.values(block)) {
      if (!isSeen(seen, panel)) continue;
      corners(panel).forEach((spot, i) =>
        path[i ? "lineTo" : "moveTo"](...seen.at(spot)),
      );
      path.closePath();
    }
  return path;
}

/** Its foot's shape, a little wider and round at the corners: for its shadow. */
const SPREADS = 1.1,
  ROUND = 0.16;
export const footPath = (seen: SeenBox) =>
  shadePath(corners(BODY.under).map(seen.at), seen.at([0, 0, 0]));
/** The same of any such shape round (x, y), told by its corners. */
export function shadePath(shape: readonly Point[], [x, y]: Point) {
  const path = new Path2D(),
    foot = shape.map((at): Point => [
      x + (at[0] - x) * SPREADS,
      y + (at[1] - y) * SPREADS,
    ]),
    toward = (from: Point, to: Point): Point => [
      from[0] + (to[0] - from[0]) * ROUND,
      from[1] + (to[1] - from[1]) * ROUND,
    ];
  foot.forEach((corner, i) => {
    path[i ? "lineTo" : "moveTo"](...toward(corner, foot.at(i - 1)!));
    path.quadraticCurveTo(
      ...corner,
      ...toward(corner, foot[(i + 1) % foot.length]),
    );
  });
  path.closePath();
  return path;
}
