/**
 * The box on Voltkit's head: on its skull, BETWEEN its ears (HANDOVER.md,
 * "Something on a head"). From the side, from the back: its far ear, the box,
 * the crown of its head, its near ear, its goggles. From the front an ear at
 * each side of it. (Where it stands: on-crown.ts.)
 */
import type { CharacterId } from "@arena/shared";
import { placeOf } from "../engine/arms";
import { lay, layDrawn } from "../engine/lay-parts";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import { markFace, markNearEar } from "../engine/subjects";
import { drawWithin } from "../engine/within";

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
/** One pushed all the way aside stands so much farther out, in rig units. */
const PUSHED_OUT = 1.6;
/** Down to here, from its neck, the head is drawn again before the box. */
const CROWN = { side: -24, front: -17 } as const;
/** And behind the near ear, from so far back, down to here. */
const NAPE = { back: 8, y: -12 } as const;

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
  c.translate(root.x, root.y);
  c.rotate(by * back);
  // (Up from the skull is out, for one that is pushed aside.)
  const up = ear.up + PUSHED_OUT * Math.sin(by);
  c.translate(middle.x - root.x, middle.y - root.y - up * size);
  draw({ rx: ear.rx * size, ry: ear.ry * size, size }, () =>
    c.translate(-middle.x, -middle.y),
  );
  c.restore();
}
/** One of them alone; without its line, `inside` it. */
const layEar = (
  studio: Studio,
  p: Placed,
  ear: SideEar,
  by: number,
  inside = 0,
) =>
  atEar(studio, p, ear, by, ({ rx, ry, size }, home) => {
    const { c } = studio,
      less = inside * size;
    c.beginPath();
    c.ellipse(0, 0, rx - less, ry - less, 0, 0, 7);
    c.clip();
    home();
    lay(studio, p, ["earFar"], "earFar");
  });
/** The skull from the side, round enough: its middle from the ears' joint and
 *  its half width and height, in rig units. */
const SKULL = { back: -1.3, y: 15.8, rx: 26.5, ry: 22.2 } as const;
/** The near ear's line, and how deep under the skull's line its fur is still
 *  its own, and all the head's, in rig units. */
const LINE = 1.4,
  FUR = { own: 1.5, heads: 4 } as const;
/** An ear grows out of its head: no line at its foot, the fur runs on. */
function growFur(studio: Studio, p: Placed, by: number) {
  const size = studio.sizeOf(p),
    joint = studio.figures.joint(p.id, "earFar"),
    at = placeOf(studio, p, joint),
    back = backOf(studio, p.id);
  drawWithin(
    studio.c,
    (on) => layEar({ ...studio, c: on }, p, NEAR, by, LINE),
    (on) => {
      on.translate(at.x, at.y);
      on.rotate(joint.turn + (p.turn ?? 0));
      on.translate(SKULL.back * back * size, SKULL.y * size);
      on.scale(SKULL.rx * size, SKULL.ry * size);
      const g = on.createRadialGradient(
        ...([0, 0, 1 - FUR.heads / SKULL.ry] as const),
        ...([0, 0, 1 - FUR.own / SKULL.ry] as const),
      );
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "#000");
      on.fillStyle = g;
      on.fillRect(-3, -3, 6, 6);
    },
  );
}
/** Before all else of it: the ear on the other side of the skull. */
export function drawEarsBehind(studio: Studio, p: Placed) {
  // (In the game's picture the other ear lies over its back half: that half is
  // its front one, mirrored.)
  atEar(studio, p, FAR, 0, ({ rx, ry }, home) => {
    const { c } = studio,
      ahead = -backOf(studio, p.id);
    studio.figures.drawOnly(["earFar"]);
    for (const half of [1, -1]) {
      c.save();
      c.scale(half, 1);
      c.beginPath();
      // (They overlap by a hair, for no seam.)
      c.rect(ahead > 0 ? -0.3 : 0.3, -2 * ry, ahead * 2 * rx, 4 * ry);
      c.clip();
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, 7);
      c.clip();
      home();
      layDrawn(studio, p, "earFar");
      c.restore();
    }
  });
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
  if (!fromUs) layEar(studio, p, NEAR, near);
  // It stands on the skull's middle: the crown's near side is before it, and
  // before the near ear's foot.
  const neck = figures.joint(p.id, "head"),
    at = placeOf(studio, p, neck),
    size = studio.sizeOf(p);
  const crown = new Path2D();
  c.save();
  c.translate(at.x, at.y);
  c.rotate(neck.turn + (p.turn ?? 0));
  const under = (fromUs ? CROWN.front : CROWN.side) * size;
  crown.rect(-60 * size, under - 80 * size, 120 * size, 80 * size);
  if (!fromUs)
    crown.rect(
      NAPE.back * backOf(studio, p.id) * size,
      under,
      60 * backOf(studio, p.id) * size,
      NAPE.y * size - under,
    );
  c.save();
  c.clip(crown);
  lay(studio, p, ["head"], "head");
  c.restore();
  c.restore();
  if (!fromUs) {
    growFur(studio, p, near);
    atEar(studio, p, NEAR, near, ({ rx, ry }) => markNearEar(studio, rx, ry));
  }
  figures.drawOnly(["flame"], { asPosed: true });
  studio.drawCell(p);
  // (What was marked on its brow is under all this now.)
  if (studio.subjects)
    markFace(studio, p, { ...at, turn: neck.turn + (p.turn ?? 0) });
  figures.drawAgain();
}
