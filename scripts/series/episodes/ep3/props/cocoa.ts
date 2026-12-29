/**
 * A steaming mug of cocoa with marshmallows, held by its handle: the mitt
 * goes round that, so it lies over it.
 */
import { K } from "../../../../../apps/client/src/lobby-dens/kit";
import { bendArm, type ArmPose } from "../../../engine/arms";
import { layArm } from "../../../engine/lay-arm";
import { paintProp, put, type Picture } from "../../../engine/paint";
import { CM } from "../../ep2/kitchen/surfaces";
import type { DrawsOn } from "../cast/roof-actors";

/** In cm; its handle's middle at (0, 0), its bowl to the right. */
const MUG = `<path d="M5 -6C-5 -8 -7 6 5 5.6" fill="none" ${K} stroke-width="5"/><path d="M5 -6C-5 -8 -7 6 5 5.6" fill="none" stroke="#f4715f" stroke-width="2.7"/>
<path d="M3.4 -10V6Q3.6 11.6 9 11.6H20Q25.4 11.6 25.6 6V-10Z" fill="url(#mug)" ${K} stroke-width="1.9" stroke-linejoin="round"/>
<path d="M14.5 5.6C8.4 1.4 9.4 -4 12 -4Q14 -4 14.5 -1.8Q15 -4 17 -4C19.6 -4 20.6 1.4 14.5 5.6Z" fill="#fff3da"/>
<ellipse cx="14.5" cy="-10" rx="11.1" ry="3.6" fill="#5b2f1d" ${K} stroke-width="1.9"/><path d="M5.6 -9.2Q14.5 -5.4 23.4 -9.2" fill="none" stroke="#a8683f" stroke-width="1.1"/>
<rect x="7.4" y="-14.6" width="6.4" height="5.4" rx="1.9" transform="rotate(-12 10 -12)" fill="#fffaf0" ${K} stroke-width="1.3"/><rect x="14.6" y="-14.4" width="6" height="5" rx="1.8" transform="rotate(14 17 -12)" fill="#ffd9e4" ${K} stroke-width="1.3"/>
<path d="M6.4 -5V5.4" stroke="#ffc3b4" stroke-width="1.7" stroke-linecap="round"/>`;
const DEFS = `<linearGradient id="mug" x1="0" x2="1"><stop offset="0" stop-color="#ff8f78"/><stop offset=".45" stop-color="#ee5f50"/><stop offset="1" stop-color="#a83342"/></linearGradient>`;
export const paintMug = () => paintProp("cocoa", MUG, 14, DEFS);

const STEAM = [
  { x: 9, high: 19, lean: 3, from: 0 },
  { x: 15, high: 25, lean: -3, from: 1.8 },
  { x: 20, high: 17, lean: 3, from: 3.4 },
] as const;
/** Thin to nothing at both ends, it winds up out of the mug. */
function drawSteam(c: CanvasRenderingContext2D) {
  const PUFFS = 26;
  for (const { x, high, lean, from } of STEAM)
    for (let i = 0; i < PUFFS; i++) {
      const k = i / (PUFFS - 1),
        px = x + Math.sin(k * 5 + from) * lean,
        py = -15 - k * high,
        r = 1.6 + k * 2.6,
        puff = c.createRadialGradient(px, py, 0, px, py, r),
        alpha = 0.34 * Math.sin(Math.PI * Math.min(1, k + 0.08));
      puff.addColorStop(0, `rgba(255, 250, 244, ${alpha})`);
      puff.addColorStop(1, "rgba(255, 250, 244, 0)");
      c.fillStyle = puff;
      c.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
}
/** In the paw of an arm that has come out from under what covers the rest. */
export const mugInMitt =
  (mug: Picture, pose: ArmPose): DrawsOn =>
  ({ c, studio, arms, p }) => {
    const { paw } = bendArm(studio, p, pose);
    c.save();
    c.translate(paw.x, paw.y);
    c.scale(p.tall / CM, p.tall / CM);
    drawSteam(c);
    put(c, mug);
    c.restore();
    layArm(studio, arms, p, pose, { only: "forearm" });
  };
