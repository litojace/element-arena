/**
 * The wet sheet off the washing line, over all of Voltkit: its ears stand up
 * under the cloth, and where its eyes press, the cloth is dark. In cm about
 * the feet of whoever is under it.
 */
import { bendArm, type ArmPose } from "../../../engine/arms";
import { newCanvas } from "../../../engine/paint";
import { layArm } from "../../../engine/lay-arm";
import type { Place } from "../../ep2/kitchen/lens";
import { CM } from "../../ep2/kitchen/surfaces";
import { upright, type Thing } from "../roof/placed-art";
import type { DrawsOn } from "../cast/roof-actors";
import { penAt, type OnFeet } from "./on-sheet";

const INK = "#3b2f57";
/** Over the ears and the head, and down to its hem, which hangs in waves. */
const SHEET = `M-32 -9C-40 -30 -43 -52 -40 -70C-42 -86 -37 -103 -24 -104C-14 -105 -9 -97 -6 -92Q0 -95 6 -92C9 -97 14 -105 24 -104C37 -103 42 -86 40 -70C43 -52 40 -30 32 -9
Q27 -4 22 -9Q17 -13 12 -8Q6 -3 0 -8Q-6 -13 -12 -8Q-17 -3 -22 -8Q-27 -12 -32 -9Z`;
const FOLDS = [
  "M-29 -42C-31 -30 -29 -20 -26 -12",
  "M-13 -36C-15 -26 -13 -16 -12 -10",
  "M8 -34C10 -24 9 -16 8 -8",
  "M25 -44C27 -32 26 -20 24 -11",
];
const EYES = [
  { x: -13.5, y: -60 },
  { x: 13.5, y: -60 },
] as const;

export const ghostSheet = ({
  c,
  p,
}: {
  c: CanvasRenderingContext2D;
  p: OnFeet;
}) => {
  const shape = new Path2D(SHEET);
  c.save();
  penAt(c, p, { x: 0, up: 0 });
  c.lineCap = c.lineJoin = "round";
  const cloth = c.createLinearGradient(-36, -100, 34, -4);
  cloth.addColorStop(0, "#fdfaff");
  cloth.addColorStop(0.5, "#e2daf6");
  cloth.addColorStop(1, "#a99bd0");
  c.fillStyle = cloth;
  c.fill(shape);
  c.save();
  c.clip(shape);
  const shade = (path: string, wide: number, alpha: number) => {
    c.strokeStyle = `rgba(96, 78, 152, ${alpha})`;
    c.lineWidth = wide;
    c.stroke(new Path2D(path));
  };
  for (const fold of FOLDS) {
    shade(fold, 7, 0.16);
    shade(fold, 2.2, 0.4);
  }
  // Under the head the cloth falls in, and its right side is in shade.
  shade("M-34 -40C-20 -30 18 -30 35 -41", 9, 0.16);
  shade("M37 -100C42 -60 40 -30 34 0", 13, 0.24);
  c.strokeStyle = "rgba(255, 255, 255, .85)";
  c.lineWidth = 3;
  c.stroke(new Path2D("M-31 -64C-33 -82 -30 -96 -23 -98"));
  c.stroke(new Path2D("M13 -96Q18 -100 23 -98"));
  // What it was in the wash: a stripe near its hem.
  c.strokeStyle = "rgba(150, 118, 214, .55)";
  c.lineWidth = 2.6;
  c.stroke(new Path2D("M-40 -19C-20 -13 20 -13 40 -19"));
  c.restore();
  // Where its eyes and its nose press against it.
  for (const { x, y } of EYES) {
    const hollow = c.createRadialGradient(x, y - 1, 1, x, y, 10.5);
    hollow.addColorStop(0, "#1f1736");
    hollow.addColorStop(0.72, "#2b2148");
    hollow.addColorStop(0.86, "rgba(70, 56, 112, .7)");
    hollow.addColorStop(1, "rgba(120, 104, 168, 0)");
    c.fillStyle = hollow;
    c.beginPath();
    c.ellipse(x, y, 7.6, 10.4, 0, 0, 7);
    c.fill();
    c.fillStyle = "rgba(255, 255, 255, .9)";
    c.beginPath();
    c.ellipse(x - 2.2, y - 4, 1.8, 2.4, 0, 0, 7);
    c.fill();
  }
  c.fillStyle = "#2b2148";
  c.beginPath();
  c.ellipse(0, -44.6, 3.6, 4.6, 0, 0, 7);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 1.7;
  c.stroke(shape);
  c.restore();
};

/** What an arm that sticks out of the sheet holds, and all of the arm past the
 *  slit it comes through, near its elbow. */
const SLIT = { past: -2, wide: 2.2, high: 8 } as const;
export const throughSlit =
  (pose: ArmPose, draws: DrawsOn): DrawsOn =>
  (on) => {
    const { c, studio, p } = on,
      { elbow, paw } = bendArm(studio, p, pose);
    c.save();
    c.translate(elbow.x, elbow.y);
    c.rotate(Math.atan2(paw.y - elbow.y, paw.x - elbow.x));
    c.scale(p.tall / CM, p.tall / CM);
    c.beginPath();
    c.ellipse(SLIT.past, 0, SLIT.wide, SLIT.high, 0, 0, 7);
    c.fillStyle = "#44356e";
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.7;
    c.stroke();
    // Past the slit's middle: what is behind that is under the sheet.
    const past = new Path2D(),
      toSheet = c.getTransform();
    past.rect(SLIT.past, -FAR, FAR, 2 * FAR);
    c.restore();
    const window = new Path2D();
    window.addPath(past, c.getTransform().inverse().multiply(toSheet));
    c.save();
    c.clip(window);
    draws(on);
    c.restore();
  };
/** The paw that comes out, with nothing in it yet. */
export const barePaw =
  (pose: ArmPose): DrawsOn =>
  ({ studio, arms, p }) => {
    layArm(studio, arms, p, pose, { only: "forearm" });
  };
/** Beyond all of it, in cm. */
const FAR = 200;

/** Its picture alone, in cm, with nobody under it: pixels a cm. */
const ALONE = { wide: 100, high: 116, foot: 6, dense: 8 } as const;
/** Flown off whoever was under it: `at` is its hem's middle, turned about that
 *  by `turn` degrees. */
export function sheetInAir({ turn, ...at }: Place & { turn: number }): Thing {
  const { wide, high, foot, dense } = ALONE,
    { canvas, c } = newCanvas(wide * dense, high * dense);
  ghostSheet({
    c,
    p: {
      ...{ x: (wide / 2) * dense, y: (high - foot) * dense },
      tall: CM * dense,
    },
  });
  const picture = { canvas, x: -wide / 2, y: foot - high, w: wide, h: high };
  return (lens) => [upright(lens, picture, { at, turn, moves: true })];
}
