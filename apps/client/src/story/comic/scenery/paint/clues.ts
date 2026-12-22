/**
 * The four clues of the hunt (chapter 4, "The Wrong Note"): a dream bubble
 * for each of the first four chapters, with that chapter's own place in it,
 * painted by its own painters, so whoever played it knows it again. The
 * mountain, the drained sea, a hundred cats, the Nest.
 */
import { FRAME, HORIZON } from "../vale-frame";
import type { CopyPlace } from "../gardens-copies";
import type { Ctx } from "./brush";
import { paintCrowd } from "./gardens-copies";
import { yardFar, yardUnlit } from "./gardens-yard";
import { nightSky } from "./heights-bridge";
import { DREAM_BOX, dreamGlass, inBubble } from "./heights-dream";
import { NIGHT } from "./heights-light";
import { nest } from "./heights-nest";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";
import { SHALLOWS_SET } from "./shallows";
import { flats, strandline } from "./shallows-flats";
import { shipAnchor, wreck } from "./shallows-hull";
import { VALE_SET } from "./vale";
import { farRange, mesa } from "./vale-land";
import { horizonBank, skyDome, wisps } from "./vale-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

interface Clue {
  /** The place, in the frame's units. */
  scene: (c: Ctx) => void;
  /** The square of it that fills the bubble: its top left corner, its side. */
  from: { x: number; y: number; side: number };
}

/** Three of the hundred, near, on the Yard's wall. */
const CATS: readonly CopyPlace[] = [
  { x: 1672, y: 448, size: 0.92, facing: 1, paws: "rest", at: 0 },
  { x: 1930, y: 448, size: 0.92, facing: 7, paws: "up", at: 0 },
  { x: 1800, y: 452, size: 1.06, facing: 0, paws: "rest", at: 0 },
];

const CLUES = {
  mountain: {
    scene: (c) => {
      skyDome(c);
      wisps(c);
      horizonBank(c);
      farRange(c);
      mesa(c, 1290, 1790, HY - 300, 8, 0.06);
      VALE_SET.pictures["vale-mid"].paint(c);
    },
    from: { x: 1212, y: 90, side: 650 },
  },
  sea: {
    scene: (c) => {
      SHALLOWS_SET.pictures["shallows-far"].paint(c);
      flats(c);
      strandline(c, 201);
      wreck(c, W * 0.262, HY + 104, 470);
      shipAnchor(c, W * 0.352, HY + 128, 92);
    },
    from: { x: 640, y: 170, side: 660 },
  },
  cats: {
    scene: (c) => {
      yardFar(c);
      yardUnlit(c);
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
