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

/** What they turn about: under the foot of its shell, in the ground. */
const HINGE: Point = { x: 484, y: 566 };
/** What they close down on: its shell, about this point, this much smaller
 *  than the stone's back. */
const SHELL = { x: 475, y: 486, w: 0.5, h: 0.44 } as const;
/** Where each plate's front edge is, in degrees round the hinge from the
 *  ground on the left (0) over the top (90) to the ground behind (180); the
 *  first is the lowest, the last lies over all the others. */
const FRONTS = [-20, 26, 48, 70, 93, 117];
/** Where they all end: at the edge of its shell. */
const HOME = 96;
const SEAM = "#3a2a20",
  RIM = "#fbe9c4",
  SHADE = "rgba(58,38,34,.3)";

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

/** How far along a plate's front its scales start, and end. */
const SCALES = [0, 180, 300, 415, 530, 680];

/** A plate's front edge: a row of scales, each bowed forward. */
function front(
  g: CanvasRenderingContext2D | Path2D,
  deg: number,
  back = false,
) {
  const ends = back ? [...SCALES].reverse() : SCALES;
  ends.forEach((far, i) => {
    const to = at(deg, far);
    if (!i) {
      if (back) g.lineTo(to.x, to.y);
      else g.moveTo(to.x, to.y);
      return;
    }
    const bow = at(deg - 11, (far + ends[i - 1]) / 2 + 12);
    g.quadraticCurveTo(bow.x, bow.y, to.x, to.y);
  });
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
  const size = (small: number) => 1 + (small - 1) * closes;
  const gone = through(t, SLIDES.ends - 420, SLIDES.ends);
  onLayer((l) => {
    l.globalAlpha = 1 - gone;
    l.translate(SHELL.x, SHELL.y);
    l.scale(size(SHELL.w), size(SHELL.h));
    l.translate(-SHELL.x, -SHELL.y);
    FRONTS.forEach((edge, i) => {
      const turned = turnOf(i, t),
        now = edge + turned,
        next = i + 1 < FRONTS.length ? FRONTS[i + 1] + turnOf(i + 1, t) : 180;
      // Slid all the way under the one behind it.
      if (next - now < 2) return;
      onLayer((p) => {
        p.save();
        // What shows of it: from its front edge to the next one's.
        p.beginPath();
        front(p, now);
        if (i === FRONTS.length - 1) {
          p.lineTo(HINGE.x + 700, HINGE.y - 640);
          p.lineTo(HINGE.x + 700, GROUND + 60);
          p.lineTo(HINGE.x, GROUND + 60);
        } else front(p, next + 0.6, true);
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
        front(line, now);
        for (const [colour, width, off] of [
          [SHADE, 34, -8],
          [RIM, 7, 6],
          [SEAM, 5, 0],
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
