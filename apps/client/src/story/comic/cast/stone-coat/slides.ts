/**
 * Terradon's stone folds back like a pangolin uncurling (ComicActor.stone):
 * the crack is a seam, and plate after plate slides under the one behind it,
 * up over its head and down its back, until the last closes on its shell.
 */
import {
  GROUND,
  eased,
  through,
  type Point,
  type OnLayer,
  type StoneArt,
} from "./frame";

export const SLIDES = { cracks: 620, opens: 1120, folds: 1050, ends: 2700 };

/** What they turn about: the foot of its shell. */
const HINGE: Point = { x: 484, y: 508 };
/** Where each plate's front edge is, in degrees round the hinge from the
 *  ground on the left (0) over the top (90) to the ground behind (180); the
 *  first is the lowest, the last lies over all the others. */
const FRONTS = [-6, 14, 36, 60, 86, 113];
/** Where they all end: at the edge of its shell. */
const HOME = 96;
/** How much smaller they are there: the stone's back is bigger than its shell. */
const SHRUNK = 0.42;
const SEAM = "#3a2a20",
  RIM = "#fbe9c4";

const rad = (deg: number) => (deg * Math.PI) / 180;
/** The point `far` from the hinge at `deg` round it. */
const at = (deg: number, far: number): Point => ({
  x: HINGE.x - Math.cos(rad(deg)) * far,
  y: HINGE.y - Math.sin(rad(deg)) * far,
});

/** How far round plate `i` has folded at `t`: they go one after another. */
function turnOf(i: number, t: number) {
  const from = SLIDES.opens + i * 110;
  const k = eased(t, from, from + SLIDES.folds * 0.72);
  return (Math.max(HOME, FRONTS[i]) - FRONTS[i]) * k;
}

/** A plate's front edge, bowed forward like a scute. */
function front(
  g: CanvasRenderingContext2D | Path2D,
  deg: number,
  back: boolean,
) {
  const foot = at(deg, 0),
    mid = at(deg - 9, 300),
    top = at(deg, 640);
  if (back) {
    g.lineTo(top.x, top.y);
    g.quadraticCurveTo(mid.x, mid.y, foot.x, foot.y);
  } else {
    g.moveTo(foot.x, foot.y);
    g.quadraticCurveTo(mid.x, mid.y, top.x, top.y);
  }
}

export function drawSliding(
  g: CanvasRenderingContext2D,
  art: StoneArt,
  t: number,
  onLayer: OnLayer,
) {
  if (t >= SLIDES.ends) return;
  /** The last plates close down on its shell, and are it. */
  const closes = eased(
    t,
    SLIDES.opens + 420,
    SLIDES.opens + SLIDES.folds + 420,
  );
  const size = 1 + (SHRUNK - 1) * closes;
  const gone = through(t, SLIDES.ends - 260, SLIDES.ends);
  onLayer((l) => {
    l.globalAlpha = 1 - gone;
    l.translate(HINGE.x, HINGE.y);
    l.scale(size, size);
    l.translate(-HINGE.x, -HINGE.y);
    FRONTS.forEach((edge, i) => {
      const turned = turnOf(i, t),
        now = edge + turned;
      onLayer((p) => {
        p.save();
        // What shows of it: from its front edge to the next one's.
        p.beginPath();
        front(p, now, false);
        if (i === FRONTS.length - 1) {
          p.lineTo(HINGE.x + 700, HINGE.y - 640);
          p.lineTo(HINGE.x + 700, GROUND + 60);
          p.lineTo(HINGE.x, GROUND + 60);
        } else front(p, FRONTS[i + 1] + turnOf(i + 1, t) + 0.6, true);
        p.closePath();
        p.clip();
        p.translate(HINGE.x, HINGE.y);
        p.rotate(rad(turned));
        p.translate(-HINGE.x, -HINGE.y);
        p.drawImage(art.stone, 0, 0);
        p.restore();
        const seen = eased(
          t,
          SLIDES.cracks + i * 60,
          SLIDES.cracks + 200 + i * 60,
        );
        if (!i || !seen) return;
        p.save();
        p.globalCompositeOperation = "source-atop";
        p.globalAlpha = seen;
        const line = new Path2D();
        front(line, now, false);
        for (const [colour, width, off] of [
          [RIM, 5, 5],
          [SEAM, 6, 0],
        ] as const) {
          p.save();
          p.translate(off, off / 2);
          p.strokeStyle = colour;
          p.lineWidth = width;
          p.stroke(line);
          p.restore();
        }
        p.restore();
      }, l);
    });
  }, g);
}
