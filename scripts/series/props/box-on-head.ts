/**
 * The box on Voltkit's head: on its skull, BETWEEN its ears (HANDOVER.md,
 * "Something on a head"). From the side, from the back: its far ear, the box,
 * the crown of its head, its near ear, its goggles. From the front an ear at
 * each side of it.
 */
import type { CharacterId } from "@arena/shared";
import { placeOf } from "../engine/arms";
import { lay } from "../engine/lay-parts";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import { markFace, markNearEar } from "../engine/subjects";
import { clamp } from "../engine/time";

/** How high on it the box stands, against how tall it is. */
const ON_CROWN = 0.735;
/** From the side its crown goes ahead as far as it leans, this much of its
 *  height for each radian. */
const LEANS_AHEAD = 0.4;
/** One that goes to the left has it so much further ahead, against its own
 *  height: its number is on the ear's side. */
const TO_THE_LEFT = 0.085;
/** How far both ears are pressed outward, from the front, in radians. */
export const EARS_OUT = 0.95;

/** The near ear beside it, which gives a little with each step: its `swing`. To
 *  the left the number is by that ear: it is pushed clear of it. */
export const nearEar = (swing: number, left = false) => ({
  near: (left ? 0.95 : 0.16) + 0.05 * swing,
});
/** The box's foot on one that stands at `x`, `y` and is so `tall`, and leans
 *  so far to the picture's right, in radians. */
export const onCrown = (
  { x, y, tall }: { x: number; y: number; tall: number },
  leans = 0,
) => ({
  x: x + (LEANS_AHEAD * leans - TO_THE_LEFT * clamp(-leans * 8)) * tall,
  y: y - ON_CROWN * tall,
});

/** One ear of it from the side, as the game draws both in one picture: its
 *  middle from that picture's joint, toward its back, and its half width and
 *  height, with its line; in rig units. And where it is rooted. */
interface SideEar {
  back: number;
  y: number;
  rx: number;
  ry: number;
  /** Drawn so much higher than in that picture, where the head hides the lower
   *  half of both: the near one is on our side of the skull. */
  up: number;
}
const NEAR: SideEar = { back: 12, y: -8.2, rx: 12.6, ry: 12.2, up: 3.4 },
  FAR: SideEar = { back: -7, y: -8.2, rx: 10.7, ry: 10.4, up: 0 },
  ROOT = { back: 9, y: 1.5 } as const;
/** Down to here, from its neck, the head is drawn again before the box. */
const CROWN = { side: -24, front: -17 } as const;

const backOf = (studio: Studio, id: CharacterId) =>
  studio.figures.facing(id) === "left" ? 1 : -1;
/** Puts the pen at one ear's middle and calls `draw`; its root is bent back
 *  `by` radians. `home` takes the pen on to the joint of the game's picture. */
function atEar(
  studio: Studio,
  p: Placed,
  ear: SideEar,
  by: number,
  draw: (
    ear: { rx: number; ry: number; size: number },
    home: () => void,
  ) => void,
) {
  const { c, figures } = studio,
    size = studio.sizeOf(p),
    back = backOf(studio, p.id),
    joint = figures.joint(p.id, "earFar"),
    at = placeOf(studio, p, joint),
    root = { x: ROOT.back * back * size, y: ROOT.y * size },
    middle = { x: ear.back * back * size, y: ear.y * size };
  c.save();
  c.translate(at.x, at.y);
  c.rotate(joint.turn + (p.turn ?? 0));
  c.translate(root.x, root.y - ear.up * size);
  c.rotate(by * back);
  c.translate(middle.x - root.x, middle.y - root.y);
  draw({ rx: ear.rx * size, ry: ear.ry * size, size }, () =>
    c.translate(-middle.x, -middle.y),
  );
  c.restore();
}
/** One of them alone. */
const layEar = (studio: Studio, p: Placed, ear: SideEar, by: number) =>
  atEar(studio, p, ear, by, ({ rx, ry }, home) => {
    const { c } = studio;
    c.save();
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, 7);
    c.clip();
    home();
    lay(studio, p, ["earFar"], "earFar");
    c.restore();
    if (ear === NEAR) markNearEar(studio, rx, ry);
  });
/** Before all else of it: the ear on the other side of the skull. */
export function drawEarsBehind(studio: Studio, p: Placed) {
  layEar(studio, p, FAR, 0);
  studio.figures.drawAgain();
}
const isFromUs = (studio: Studio, p: Placed) =>
  studio.figures.facing(p.id) === "down";
/** The shade of the near ear, on what it stands before. */
const shadeOfEar = (studio: Studio, p: Placed, by: number) =>
  atEar(studio, p, NEAR, by, ({ rx, size }) => {
    const { c } = studio;
    c.translate(-1.8 * backOf(studio, p.id) * size, 1.6 * size);
    const g = c.createRadialGradient(0, 0, rx * 0.8, 0, 0, rx * 1.22);
    g.addColorStop(0, "rgba(38,18,8,0.42)");
    g.addColorStop(1, "rgba(38,18,8,0)");
    c.fillStyle = g;
    c.fillRect(-1.6 * rx, -1.6 * rx, 3.2 * rx, 3.2 * rx);
  });
/** The box, on one that is drawn already: `draw` puts it where `onCrown` says,
 *  with whatever lies on it. */
export function drawBoxOnHead(
  studio: Studio,
  p: Placed,
  draw: (on?: (c: CanvasRenderingContext2D) => void) => void,
) {
  const { c, figures } = studio,
    fromUs = isFromUs(studio, p),
    near = p.crowned?.near ?? 0;
  draw(fromUs ? undefined : () => shadeOfEar(studio, p, near));
  // It stands on the skull's middle: the crown's near side is before it.
  const neck = figures.joint(p.id, "head"),
    at = placeOf(studio, p, neck),
    size = studio.sizeOf(p);
  c.save();
  c.translate(at.x, at.y);
  c.rotate(neck.turn + (p.turn ?? 0));
  c.beginPath();
  const under = (fromUs ? CROWN.front : CROWN.side) * size;
  c.rect(-60 * size, under - 80 * size, 120 * size, 80 * size);
  c.clip();
  lay(studio, p, ["head"], "head");
  c.restore();
  if (!fromUs) layEar(studio, p, NEAR, near);
  figures.drawOnly(["flame"], { asPosed: true });
  studio.drawCell(p);
  // (What was marked on its brow is under all this now.)
  if (studio.subjects)
    markFace(studio, p, { ...at, turn: neck.turn + (p.turn ?? 0) });
  figures.drawAgain();
}
