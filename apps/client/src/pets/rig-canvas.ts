/**
 * A rigged pet's parts on a 2D canvas (the Lobby, the Shop's stage, the
 * Plaza), back to front, each on its bone, in the art's units. `after` is
 * told each part's layer once it is drawn (drawWithMythic: what goes just
 * after the body).
 */
import type { PetPart } from "./pet-paint";
import type { Joint, Mat, PetBone } from "./pet-rig";

export function drawRigParts(
  g: CanvasRenderingContext2D,
  parts: readonly PetPart[],
  bones: Partial<Record<PetBone, Mat>>,
  pose: Readonly<Record<PetBone, Pick<Joint, "shown">>>,
  after: (layer: string) => void,
) {
  for (const p of parts) {
    const m = bones[p.layer];
    const faint = pose[p.layer].shown < 1;
    if (faint) {
      g.save();
      g.globalAlpha *= pose[p.layer].shown;
    }
    if (m) {
      g.save();
      g.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
      g.drawImage(p.image, p.x, p.y, p.w, p.h);
      g.restore();
    } else g.drawImage(p.image, p.x, p.y, p.w, p.h);
    if (faint) g.restore();
    after(p.layer);
  }
}
