/**
 * Cragmuff's foreleg round a friend, for the finale's hug: his standing leg
 * (boss-redesign/cragmuff-crowned/ram.ts) can't bend, so this one is drawn bent, in
 * the same brown, pen and dark cloven hoof. In sticker units.
 */
import {
  blob,
  inside,
  line,
  linear,
  ribbon,
  wash,
  type Ctx,
  type Node,
} from "../../../boss-redesign/kit/brush";
import { alpha, tone } from "../../../boss-redesign/kit/color";
import type { Pt } from "../../../boss-redesign/kit/view";
import { RAID as m } from "../../../boss-redesign/cragmuff-crowned/palette";

/** Out of the wool, down to the bend, and up to where the paw rests. */
export interface Bend {
  shoulder: Pt;
  elbow: Pt;
  paw: Pt;
  /** Which way the paw points (radians, 0 to the right). */
  toes: number;
}

/** Half the leg's width, and the paw's size: his standing foot's at the sticker's scale. */
const WIDE = 11.5,
  PAW = { long: 14.5, wide: 14.5 },
  PEN = 6.4;

function legAlong({ shoulder: a, elbow: b, paw: c }: Bend): Path2D {
  const nodes: Node[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20,
      u = 1 - t;
    nodes.push({
      x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
      y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
      w: WIDE * (1.08 - 0.12 * Math.sin(t * Math.PI)),
    });
  }
  return ribbon(nodes);
}

/** The paw's outline, its wrist at (0, 0) and its toes to the right. */
const pawShape = ({ long, wide }: typeof PAW) =>
  blob([
    { x: -long * 0.7, y: -wide * 0.95 },
    { x: long * 0.6, y: -wide * 1.1 },
    { x: long * 1.35, y: -wide * 0.75 },
    { x: long * 1.5, y: 0 },
    { x: long * 1.35, y: wide * 0.75 },
    { x: long * 0.6, y: wide * 1.1 },
    { x: -long * 0.7, y: wide * 0.95 },
  ]);

export function drawHuggingForeleg(c: Ctx, bend: Bend) {
  const leg = legAlong(bend),
    paw = pawShape(PAW);
  const atPaw = (draw: () => void) => {
    c.save();
    c.translate(bend.paw.x, bend.paw.y);
    c.rotate(bend.toes);
    draw();
    c.restore();
  };
  c.save();
  // One dark edge round leg and paw together.
  line(c, leg, m.line, PEN);
  atPaw(() => line(c, paw, m.line, PEN));
  // Lit from above, like his other legs from their near side.
  const { shoulder, elbow, paw: end } = bend;
  const top = Math.min(shoulder.y, end.y) - WIDE;
  c.fillStyle = linear(c, { x: 0, y: top }, { x: 0, y: elbow.y + WIDE }, [
    [0, tone(m.face, 0.74)],
    [0.5, tone(m.face, 0.56)],
    [1, tone(m.face, 0.26)],
  ]);
  c.fill(leg);
  // The wool's shade where it comes out.
  inside(c, leg, () =>
    wash(
      c,
      shoulder.x,
      shoulder.y,
      WIDE * 2.4,
      WIDE * 2.2,
      alpha(m.shade, 0.6),
      alpha(m.shade, 0),
    ),
  );
  atPaw(() => paintPaw(c, paw));
  c.restore();
}

/** One dark hoof, cloven into two rounded toes. */
function paintPaw(c: Ctx, paw: Path2D) {
  const { long, wide } = PAW;
  c.fillStyle = linear(c, { x: 0, y: -wide }, { x: long * 0.4, y: wide }, [
    [0, tone(m.hoof, 0.86)],
    [0.45, tone(m.hoof, 0.55)],
    [1, tone(m.hoof, 0.12)],
  ]);
  c.fill(paw);
  const cleft = new Path2D();
  cleft.moveTo(long * 1.45, 0);
  cleft.quadraticCurveTo(long * 0.9, wide * 0.1, long * 0.35, 0);
  line(c, cleft, m.line, 2.2);
  for (const y of [-wide * 0.62, wide * 0.3]) {
    const shine = new Path2D();
    shine.moveTo(long * 0.45, y - 1);
    shine.quadraticCurveTo(long * 0.9, y - 1.4, long * 1.1, y + 2);
    line(c, shine, alpha("#fff0dc", 0.42), 1.7);
  }
}
