/**
 * What every plush champion that turns round has the same (round-art.ts): the
 * game draws them all on one head and one body (champion-redesign/plush/), so
 * from any way between its front and its side that is one drawing too, in each
 * one's own fur.
 */
import type { TurnedLine, TurnedOval } from "../engine/turn-round";
import { mix } from "../engine/time";
import {
  along,
  ball,
  drawInk,
  glow,
  inItsHead,
  ovalOf,
  pathOf,
  seen,
  leaning,
  type Pen,
  type Stops,
} from "./round-pen";
import type { Look } from "./round-art";

/** How round a skull, the face before it, and a body are. */
export const SKULL = 43,
  FACE = 53,
  BODY = 34;
export const PLUSH_SHAPES = {
  /** (The front's cheek is told in two pieces: from the side a muzzle comes
   *  out there.) */
  head: {
    front:
      "M100 54Q125 54 136 70Q143 80 143 92Q143 108 129 117Q117 124 100 124Q83 124 71 117Q64 112.5 60.5 106.25Q57 100 57 92Q57 80 64 70Q75 54 100 54Z",
    side: "M100 54Q122 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 96 123Q78 123 66 118Q54 115 52 107Q51 101 57 97Q56 82 65 70Q77 54 100 54Z",
  },
  body: {
    front:
      "M100 112Q120 112 127 128Q132 141 128 154Q122 168 100 168Q78 168 72 154Q68 141 73 128Q80 112 100 112Z",
    side: "M100 112Q117 112 125 127Q131 141 127 154Q121 168 101 168Q80 168 75 154Q72 141 76 128Q83 112 100 112Z",
  },
} as const satisfies Record<string, TurnedLine>;
const BELLY: TurnedOval = {
  ...{ front: [100, 151, 22, 21], side: [80, 149, 16, 22], round: BODY },
};
const CHIN = "M44 108Q100 142 156 108V134H44Z",
  NECK = "M50 98H150V136H50Z";

/** One champion's own fur. */
export interface PlushFur {
  coat: Stops;
  /** In its shade. */
  deep: string;
  belly: string;
  ink: string;
}
/** What it has on its fur, inside its outline. */
type Marks = () => void;
/** Its skull and what is on it; then `drawFace`, over its outline. */
export function drawPlushHead(
  c: Pen,
  look: Look,
  { coat, deep, ink }: PlushFur,
  {
    outline = PLUSH_SHAPES.head,
    drawMarks,
    drawFace,
  }: { outline?: TurnedLine; drawMarks: Marks; drawFace: Marks },
) {
  const skull = pathOf(outline, look.k);
  inItsHead(c, look, () => {
    c.fillStyle = ball(c, seen(look, 88.96, 84.96), 67, 74.52, coat);
    c.fill(skull);
    c.save();
    c.clip(skull);
    c.globalAlpha = 0.28;
    c.fillStyle = deep;
    c.fill(new Path2D(CHIN));
    c.globalAlpha = 1;
    drawMarks();
    drawSheen(c, look);
    c.restore();
    drawInk(c, skull, ink);
    drawFace();
  });
}
/** The light on its crown. */
function drawSheen(c: Pen, look: Look) {
  c.save();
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
}
/** Pink cheeks, each as wide as is left of it. */
export function drawBlush(
  c: Pen,
  k: number,
  cheeks: readonly TurnedOval[],
  color: string,
) {
  for (const cheek of cheeks) {
    const { x, y, rx, ry } = ovalOf(cheek, k),
      whole = cheek.front[2];
    if (rx < 0.2) continue;
    c.save();
    c.translate(x, y);
    c.scale(rx / whole, 1);
    const path = new Path2D();
    path.ellipse(0, 0, whole, ry, 0, 0, 7);
    c.fillStyle = ball(c, 0, 0, whole, glow(color, 0.85, 0.6));
    c.fill(path);
    c.restore();
  }
}
export function drawPlushBody(
  c: Pen,
  look: Look,
  { coat, deep, belly, ink }: PlushFur,
  drawMarks?: Marks,
) {
  const { k } = look,
    torso = pathOf(PLUSH_SHAPES.body, k);
  c.fillStyle = ball(
    c,
    seen(look, 90.88, 91.36),
    mix(133, 134, k),
    mix(61.56, 58.32, k),
    coat,
  );
  c.fill(torso);
  c.save();
  c.clip(torso);
  if (!look.bare) {
    c.globalAlpha = 0.95;
    c.fillStyle = belly;
    c.fill(ovalOf(BELLY, look.hips ?? k).path);
  }
  c.globalAlpha = 1;
  c.fillStyle = along(c, [0, 112, 0, 136], glow(deep, 0.75, 0.4));
  c.fill(new Path2D(NECK));
  drawMarks?.();
  c.restore();
  drawInk(c, torso, ink);
}
