/** The forearms of one who hangs on a floor's edge, chin between them, from the
 *  front: each comes up from behind the edge, bends over it at the elbow, and
 *  lies flat on the floor toward us, a little inward, as Blender has it
 *  (pose/over_the_sill.py, 4-hangs). We look down on the floor so little that a
 *  forearm is seen from its paw: before it its cuff, and the sleeve behind. */
import { CHAMPION_OUTLINE } from "../../../../../apps/client/src/art-outline";
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { LIMB_FURS } from "../../../props/furs";
import { drawCreases } from "../../../props/paw-marks";
import type { Cloth } from "../../../props/sleeve";
import { onSheet, SHEET } from "../cast/figure-sheet";
import type { DrawsOn } from "../cast/roof-actors";
import { atRaised, CUFF, ELBOW, MITT, SHOULDER, SLEEVE } from "./forearm-lay";

const PEN = CHAMPION_OUTLINE * BODY_ART_IN_RIG,
  FAR = 60;
/** On the floor right under it, never on what is behind the edge. */
const SHADE = {
  ...{ color: "rgba(9, 6, 26, .62)", soft: 3, under: 0.25, high: 1.5 },
} as const;

export interface OnEdge {
  side: 1 | -1;
  /** So high over where it lies, in rig units: 0 is on the floor. */
  raised: number;
}
const sheen = (
  c: CanvasRenderingContext2D,
  { base, light, deep }: Cloth,
  { up, high }: { up: number; high: number },
) => {
  const fill = c.createLinearGradient(-high * 0.5, -up - high, 0, -up + high);
  fill.addColorStop(0, mixHex(base, light, 0.75));
  fill.addColorStop(0.45, base);
  fill.addColorStop(1, mixHex(base, deep, 0.6));
  return fill;
};
const ellipse = (at: {
  x: number;
  up: number;
  wide: number;
  high: number;
}): Path2D => {
  const path = new Path2D();
  path.ellipse(at.x, -at.up, at.wide, at.high, 0, 0, Math.PI * 2);
  return path;
};
/** Nothing of what follows is seen under the edge. */
function onlyOver(c: CanvasRenderingContext2D) {
  c.beginPath();
  c.rect(-FAR, -2 * FAR, 2 * FAR, 2 * FAR);
  c.clip();
}

/** `edge`: where the edge's line is on the sheet, in heights from its holder's
 *  feet. */
export const forearmsOnEdge =
  (edge: number, forearms: readonly OnEdge[]): DrawsOn =>
  ({ c, studio, p }) => {
    if (p.id !== "pyranda")
      throw new Error(`${p.id}: its forearms on an edge are not drawn yet`);
    const sleeve = studio.figures.lookOf(p.id)?.sleeve;
    if (!sleeve) throw new Error(`${p.id}: no sleeve is sewn for its look`);
    const fur = LIMB_FURS[p.id].arm,
      [x, y] = onSheet({ x: 0, up: edge }),
      unit = SHEET.dense / RIG_TALL;
    for (const { side, raised } of forearms) {
      const lifted = <T extends { up: number }>(at: T): T => ({
          ...at,
          up: at.up + raised,
        }),
        cuff = lifted(CUFF),
        mitt = lifted(MITT),
        { elbowUp, inFront, shade } = atRaised(raised),
        elbow = { ...ELBOW, up: elbowUp };
      c.save();
      c.translate(x, y);
      c.scale(unit * side, unit);
      c.lineJoin = c.lineCap = "round";

      c.save();
      c.beginPath();
      c.rect(-FAR, 0, 2 * FAR, FAR);
      c.clip();
      c.filter = `blur(${SHADE.soft}px)`;
      c.globalAlpha = shade;
      c.fillStyle = SHADE.color;
      c.fill(
        ellipse({
          ...{ x: (MITT.x + ELBOW.x) / 2, up: -SHADE.under },
          ...{ wide: MITT.wide + 2.4, high: SHADE.high },
        }),
      );
      c.restore();

      c.save();
      onlyOver(c);
      const line = new Path2D();
      line.moveTo(SHOULDER.x, -SHOULDER.up);
      line.lineTo(elbow.x, -elbow.up);
      line.lineTo(cuff.x, -cuff.up);
      c.strokeStyle = fur.ink;
      c.lineWidth = 2 * SLEEVE + PEN;
      c.stroke(line);
      c.strokeStyle = sheen(c, sleeve.cloth, { up: elbow.up, high: SLEEVE });
      c.lineWidth = 2 * SLEEVE - PEN;
      c.stroke(line);
      // The crush of the cloth over the edge, at the elbow.
      c.strokeStyle = sleeve.cloth.deep;
      c.globalAlpha = 0.55;
      c.lineWidth = PEN * 0.8;
      for (const fold of [0, 1.5]) {
        c.beginPath();
        c.moveTo(elbow.x + 2.9 - fold, -elbow.up - 1.9 + fold * 0.2);
        c.quadraticCurveTo(
          ...([elbow.x + 1.7 - fold, -elbow.up + 0.4] as const),
          ...([elbow.x + 2.4 - fold, -elbow.up + 2.6] as const),
        );
        c.stroke();
      }
      c.restore();

      c.save();
      if (!inFront) onlyOver(c);
      const drawn = (
        shape: Path2D,
        fill: CanvasGradient | string,
        more?: () => void,
      ) => {
        c.fillStyle = fill;
        c.fill(shape);
        if (more) {
          c.save();
          c.clip(shape);
          more();
          c.restore();
        }
        c.strokeStyle = fur.ink;
        c.lineWidth = PEN;
        c.stroke(shape);
      };
      drawn(ellipse(cuff), sheen(c, sleeve.turned ?? sleeve.cloth, cuff));
      const round = c.createRadialGradient(
        ...([mitt.x - 1.2, -mitt.up - 1.6, 0.4] as const),
        ...([mitt.x, -mitt.up, MITT.wide * 1.25] as const),
      );
      round.addColorStop(0, fur.tip);
      round.addColorStop(1, fur.middle);
      drawn(ellipse(mitt), round, () => {
        c.translate(mitt.x, -mitt.up + 0.6);
        c.scale(BODY_ART_IN_RIG, BODY_ART_IN_RIG);
        drawCreases(c, fur, MITT.wide / BODY_ART_IN_RIG);
      });
      c.restore();
      c.restore();
    }
  };
