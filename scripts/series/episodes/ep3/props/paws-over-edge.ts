/** The paws of one behind a box as high as its shoulders: the arms come up
 *  behind the box, unseen, and over the lid's far edge from under the chin.
 *  Seen are the paws alone, each on a spot of its own on the lid. (Shoulders
 *  higher than the lid: props/open-shoulder.ts.) */
import { bendArm } from "../../../engine/arms";
import { newCanvas } from "../../../engine/paint";
import type { DrawsOn } from "../cast/roof-actors";
import { heldTop, type HeldBox } from "../cast/the-box";
import { HEAD_PARTS } from "./raised-head";

type Bent = ReturnType<typeof bendArm>;
/** So much further out the arm comes from, against its length: a little open. */
const SPLAYS = 0.16;
/** An arm as long as ever that ends at `spot`, from above it. */
function comesDownTo(bent: Bent, [x, y]: readonly [number, number]) {
  const long = (a: Bent["paw"], b: Bent["paw"]) =>
      Math.hypot(a.x - b.x, a.y - b.y),
    out = bent.at === "left" ? -SPLAYS : SPLAYS,
    fore = long(bent.elbow, bent.paw),
    upper = long(bent.from, bent.elbow),
    paw = { x, y },
    elbow = { x: x + fore * out, y: y - fore };
  return {
    ...{ ...bent, paw, elbow, lean: 0 },
    from: { x: elbow.x + upper * out, y: elbow.y - upper },
  };
}
export const pawsOverEdge =
  (held: HeldBox): DrawsOn =>
  ({ c, studio, arms, p }) => {
    const { spot, edge } = heldTop(p, held),
      { canvas, c: on } = newCanvas(c.canvas.width, c.canvas.height);
    for (const pose of p.arms ?? []) {
      const at = held.paws?.[pose.arm];
      if (!at) continue;
      const bent = comesDownTo(bendArm(studio, p, pose), spot(at));
      arms.draw(on, bent, { at: bent.at, lean: 0, lies: "behind" });
    }
    // As far as that edge its head is over them.
    on.beginPath();
    on.rect(0, 0, canvas.width, edge);
    on.clip();
    on.globalCompositeOperation = "destination-out";
    studio.figures.drawOnly(HEAD_PARTS, { asPosed: true });
    studio.drawCell(p, 0, undefined, on);
    studio.figures.drawAgain();
    c.drawImage(canvas, 0, 0);
  };
