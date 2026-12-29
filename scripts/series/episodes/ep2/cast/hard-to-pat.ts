/** Where flour stays when somebody has patted the rest off: its ears, its tail
 *  and one cheek, the same in every shot. */
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../../../../../apps/client/src/animation/controller";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";

export const KEEPS_ITS_FLOUR: readonly CharacterId[] = ["voltkit"];
/** A round place on its head as it is upright, in heights from the head's
 *  joint: along the picture, up, and half as wide and high. */
type Round = readonly [x: number, up: number, wide: number, high?: number];
/** Its ears are of one drawing with its head, so the head is cut out of them.
 *  The cheek is the one on its own left: not seen from behind. */
interface HeadSeen {
  ears: readonly Round[];
  head: Round;
  cheek?: Round;
}
const FROM_ITS_RIGHT: HeadSeen = {
  ears: [
    [-0.142, 0.475, 0.158],
    [0.105, 0.46, 0.137],
  ],
  head: [0.025, 0.18, 0.341, 0.263],
  cheek: [0.02, -0.04, 0.12],
};
const mirrored = ({ ears, head }: HeadSeen): HeadSeen => {
  const over = ([x, ...rest]: Round): Round => [-x, ...rest];
  return { ears: ears.map(over), head: over(head) };
};
const SEEN: Record<Facing, HeadSeen> = {
  down: {
    ears: [
      [-0.271, 0.305, 0.145],
      [0.271, 0.305, 0.145],
    ],
    head: [0, 0.09, 0.289, 0.239],
    cheek: [0.225, -0.025, 0.125],
  },
  up: {
    ears: [
      [-0.3, 0.41, 0.149],
      [0.3, 0.41, 0.149],
    ],
    head: [0, 0.16, 0.325, 0.262],
  },
  ...{ right: FROM_ITS_RIGHT, left: mirrored(FROM_ITS_RIGHT) },
};
/** From here on toward its edge the flour thins out. */
const FULL = { ears: 0.92, cheek: 0.45 } as const;

/** Those parts of `whole`, alone on the studio's canvas. */
export function drawHardToPat(
  studio: Studio,
  p: Placed,
  whole: HTMLCanvasElement,
  facing: Facing,
) {
  const { c, figures, tails } = studio,
    { ears, head, cheek } = SEEN[facing],
    joint = figures.joint(p.id, "head"),
    rigUnit = studio.sizeOf(p);
  const fill = ([x, up, wide, high = wide]: Round, full = 1) => {
    c.save();
    c.translate(x * p.tall, -up * p.tall);
    c.scale(wide * p.tall, high * p.tall);
    const soft = c.createRadialGradient(0, 0, full, 0, 0, 1);
    soft.addColorStop(0, "#000");
    soft.addColorStop(1, full < 1 ? "transparent" : "#000");
    c.fillStyle = soft;
    c.beginPath();
    c.arc(0, 0, 1, 0, 7);
    c.fill();
    c.restore();
  };
  c.save();
  c.translate(p.x + joint.x * rigUnit, p.y + joint.y * rigUnit);
  c.rotate(joint.turn);
  for (const ear of ears) fill(ear, FULL.ears);
  c.globalCompositeOperation = "destination-out";
  fill(head);
  c.globalCompositeOperation = "source-over";
  if (cheek) fill(cheek, FULL.cheek);
  c.restore();
  c.globalCompositeOperation = "source-in";
  c.drawImage(whole, 0, 0);
  c.globalCompositeOperation = "source-over";
  if (p.tail) tails!.draw(studio, p, p.tail);
}
