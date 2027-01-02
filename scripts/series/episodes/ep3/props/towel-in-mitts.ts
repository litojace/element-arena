/** The towel on its way to a wet head: over both mitts of whoever brings it, its
 *  ends down. It hangs from where the two paws are. */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { bendArm, type ArmPart } from "../../../engine/arms";
import type { DrawsOn } from "../cast/roof-actors";
import { drawFold, line, type At } from "./cloth-folds";
import { TOWEL } from "./towel";

/** In rig units about the middle between the paws, y down. */
const OUTLINE: readonly At[] = [
  [-15, 15],
  [-15.6, 4],
  [-12, -4.4],
  [-4, -6.4],
  [5, -6],
  [12.6, -4],
  [15.4, 5],
  [14.4, 16.4],
  [8, 14.6],
  [1, 16.6],
  [-7, 14.4],
];
const STRIPES: readonly (readonly At[])[] = [
  [
    [-17, 10],
    [-7, 9.6],
    [1, 11.8],
    [8, 9.8],
    [17, 11.6],
  ],
  [
    [-17, 6.6],
    [-7, 6.2],
    [1, 8.4],
    [8, 6.4],
    [17, 8.2],
  ],
];
const FOLDS: readonly (readonly At[])[] = [
  [
    [-7, -4],
    [-8.4, 4],
    [-7, 13],
  ],
  [
    [6, -4],
    [8.2, 4],
    [7.6, 13.4],
  ],
];
const WIDE = { line: 0.84, stripe: 1.9 } as const,
  FOLD_SIZE = 0.46;
/** The towel by itself, in rig units about its upper fold. */
export function drawLooseTowel(c: CanvasRenderingContext2D) {
  const { cloth, stripe, ink } = TOWEL;
  c.lineCap = c.lineJoin = "round";
  const all = new Path2D(`${line(OUTLINE)}Z`),
    stroke = (d: Path2D, color: string, wide: number) => {
      c.strokeStyle = color;
      c.lineWidth = wide;
      c.stroke(d);
    };
  stroke(all, ink, WIDE.line * 2);
  const fill = c.createLinearGradient(-4, -8, 8, 16);
  fill.addColorStop(0, cloth.light);
  fill.addColorStop(0.4, cloth.base);
  fill.addColorStop(1, mixHex(cloth.base, cloth.deep, 0.42));
  c.fillStyle = fill;
  c.fill(all);
  c.clip(all);
  for (const it of STRIPES) stroke(new Path2D(line(it)), stripe, WIDE.stripe);
  for (const it of FOLDS) drawFold(c, it, cloth, FOLD_SIZE);
}
/** The corner that stays in the mitts when they throw it. */
const KEPT: At = [14, 15];
const PAWS: readonly ArmPart[] = ["armL", "armR"];

/** `swings`: how far its ends are behind, in degrees, clockwise. `thrown`: how
 *  far the rest of it is flung ahead of the corner the mitts keep, 0 to 1, and
 *  past 1 once they have let go of that too;
 *  `spread`: so much larger, spread out. */
export const towelInMitts =
  (swings = 0, { thrown = 0, spread = 1 } = {}): DrawsOn =>
  ({ c, studio, p }) => {
    const paws = (p.arms ?? [])
        .filter(({ arm }) => PAWS.includes(arm))
        .map((pose) => bendArm(studio, p, pose).paw),
      unit = studio.sizeOf(p);
    if (!paws.length) throw new Error(`${p.id} has no mitts to hold a towel`);
    const middle = (of: "x" | "y") =>
      paws.reduce((sum, paw) => sum + paw[of], 0) / paws.length;
    c.save();
    c.translate(middle("x"), middle("y"));
    c.rotate((swings * Math.PI) / 180);
    c.scale(unit * spread, unit * spread);
    c.translate(-KEPT[0] * thrown, -KEPT[1] * thrown);
    drawLooseTowel(c);
    c.restore();
  };
