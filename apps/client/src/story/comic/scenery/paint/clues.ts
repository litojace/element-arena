/**
 * The four clues of the hunt (chapter 4, "The Wrong Note"): a dream bubble
 * for each of the first four chapters, with that chapter's own place in it,
 * by its own painters or as its finished picture, so whoever played it knows it again. The
 * mountain, the drained sea, a hundred cats, the Nest.
 */
import { FRAME, HORIZON } from "../vale-frame";
import type { CopyPlace } from "../gardens-copies";
import type { Ctx } from "./brush";
import { paintCrowd } from "./gardens-copies";
import { nightSky } from "./heights-bridge";
import { DREAM_BOX, dreamGlass, inBubble } from "./heights-dream";
import { NIGHT } from "./heights-light";
import { nest } from "./heights-nest";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";
import { flats, strandline } from "./shallows-flats";
import { shipAnchor, wreck } from "./shallows-hull";
import { SHALLOWS } from "./shallows-palette";
import { shipped } from "./shipped";
import { reefRock, shallowsSea, shallowsSky } from "./shallows-sea";
import { hillRow, hillsOf, plain, road, tufts, RT } from "./vale-ground";
import { farRange, mesa } from "./vale-land";
import { bush, sheep, stoneWall } from "./vale-props";
import { horizonBank, skyDome, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

interface Clue {
  /** The place, in the frame's units. */
  scene: (c: Ctx) => void;
  /** The square of it that fills the bubble: its top left corner, its side. */
  from: { x: number; y: number; side: number };
}

/** The Vale's fields before its mountain: hills, a wall, the flock, the road. */
function valeFields(c: Ctx) {
  hillRow(c, HY + 34, hillsOf(7, 4, 70), H, 4, 0.4, 6);
  const near = hillRow(c, HY + 84, hillsOf(6, 6, 72), H, 6, 0.24, 8);
  const wall: [number, number][] = [];
  for (let x = W * 0.33; x <= W * 0.5; x += 24) wall.push([x, near(x) + 20]);
  stoneWall(c, wall, () => 5, 1, 0.3);
  for (const [k, dy, size, seed, facing] of [
    [0.385, 30, 26, 1, -1],
    [0.42, 40, 28, 2, 1],
    [0.46, 32, 25, 3, -1],
  ] as const)
    sheep(c, W * k, near(W * k) + dy, size, seed, facing, seed === 1, 0.24);
  for (let i = 0; i < 7; i++) {
    const x = W * (0.345 + i * 0.03);
    bush(c, x, near(x) + 28 + (i % 3) * 6, 12 + (i % 3) * 3, 300 + i, 0.22);
  }
  hillRow(c, HY + 128, hillsOf(5, 9, 46), H, 9, 0.1, 10);
  plain(c, HY + 136);
  tufts(c, HY + 136, RT, 900, 3, 12, 0.1);
  road(c);
}

/** The Shallows' bay behind its Wreck, a reef out in it. */
function drainedBay(c: Ctx) {
  shallowsSky(c);
  shallowsSea(c, HY + 130);
  c.fillStyle = `rgb(${SHALLOWS.sand.join(",")})`;
  c.fillRect(0, HY + 128, W, H - HY - 128);
  reefRock(c, W * 0.2, HY + 24, 110, 22, 12, 0.4);
  flats(c);
  strandline(c, 201);
}

/** Three of the hundred, near, on the Yard's wall. */
const CATS: readonly CopyPlace[] = [
  { x: 1672, y: 448, size: 0.92, facing: 1, paws: "rest", at: 0 },
  { x: 1930, y: 448, size: 0.92, facing: 7, paws: "up", at: 0 },
  { x: 1800, y: 452, size: 1.06, facing: 0, paws: "rest", at: 0 },
];

/** The Yard by night, its lanterns out: the comic's own sky and studio. */
const YARD = [shipped("gardens-yard-far"), shipped("gardens-yard")];

const CLUES = {
  mountain: {
    scene: (c) => {
      skyDome(c);
      wisps(c);
      horizonBank(c);
      farRange(c);
      mesa(c, 1290, 1790, HY - 300, 8, 0.06);
      valeFields(c);
    },
    from: { x: 1212, y: 90, side: 650 },
  },
  sea: {
    scene: (c) => {
      drainedBay(c);
      wreck(c, W * 0.262, HY + 104, 470);
      shipAnchor(c, W * 0.352, HY + 128, 92);
    },
    from: { x: 640, y: 170, side: 660 },
  },
  cats: {
    scene: (c) => {
      for (const layer of YARD) c.drawImage(layer(), 0, 0, W, H);
      paintCrowd(CATS)(c);
    },
    from: { x: 1540, y: 66, side: 520 },
  },
  nest: {
    scene: (c) => {
      nightSky(c, NIGHT);
      nest(c, NIGHT, 0.1);
    },
    from: { x: 1430, y: 40, side: 740 },
  },
} satisfies Record<string, Clue>;
export type ClueName = keyof typeof CLUES;

/** The place painted whole, as its own pictures are, then set in the glass. */
function clueBubble(c: Ctx, { scene, from }: Clue) {
  const whole = c.canvas.ownerDocument.createElement("canvas");
  whole.width = Math.round(W * DEN_SCALE);
  whole.height = Math.round(H * DEN_SCALE);
  const g = whole.getContext("2d");
  if (!g) throw new Error("clues: no 2D context");
  g.setTransform(DEN_SCALE, 0, 0, DEN_SCALE, 0, 0);
  scene(g);
  inBubble(c, () => {
    c.imageSmoothingQuality = "high";
    const [x, y, side] = [from.x, from.y, from.side].map((v) => v * DEN_SCALE);
    c.drawImage(whole, x, y, side, side, 0, 0, DREAM_BOX.w, DREAM_BOX.h);
  });
  dreamGlass(c, NIGHT);
}

const picture = (clue: Clue): ScenePicture => ({
  ...DREAM_BOX,
  scale: 1,
  paint: (c) => clueBubble(c, clue),
});

export const CLUES_SET = {
  id: "clues",
  pictures: {
    "clue-mountain": picture(CLUES.mountain),
    "clue-sea": picture(CLUES.sea),
    "clue-cats": picture(CLUES.cats),
    "clue-nest": picture(CLUES.nest),
  },
} satisfies ScenerySet;
