/**
 * Pyranda's paw with one chestnut, for when the rest of it hides: behind the
 * table, or in its own tail. The sleeve of fur is the rig's sock colors.
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { put, rasterize } from "../engine/paint";
import { drawLimb, type LimbPath } from "./limb";

const { mid, dark } = pyrandaPolished.palette!;
const SOCK = mixHex(dark, mid, 0.36),
  LIT = mixHex(dark, mid, 0.6);
const PEN = `stroke="${dark}" stroke-linejoin="round" stroke-linecap="round"`;
/** The nut alone, its foot's middle at (0, 0). */
const nutArt = `<defs><linearGradient id="one-nut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9672f"/><stop offset="1" stop-color="#6b3114"/></linearGradient></defs><path d="M0 -13.6C4.4 -11.6 8.6 -7.6 8 -3.2C7 1 -7 1 -8 -3.2C-8.6 -7.6 -4.4 -11.6 0 -13.6Z" fill="url(#one-nut)" ${PEN} stroke-width="1.5"/><path d="M-7.2 -2.4C-4 .4 4 .4 7.2 -2.4C4 -4.2 -4 -4.2 -7.2 -2.4Z" fill="#ecc899"/><path d="M-4 -7.6C-3.2 -9.2 -2 -10.2 -.8 -10.6" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.8" stroke-linecap="round"/>`;
/** A round mitt, seen from its back, its end up; the wrist at (0, 0). */
const mittArt = `<defs><linearGradient id="mitt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LIT}"/><stop offset="1" stop-color="${SOCK}"/></linearGradient></defs><path d="M-8 1C-10.6 -8 -7 -14 0 -14S10.6 -8 8 1Q0 5 -8 1Z" fill="url(#mitt)" ${PEN} stroke-width="1.4"/><path d="M-2.6 -13.4V-10.2M2.6 -13.4V-10.2" fill="none" ${PEN} stroke-width="1.2" stroke-opacity=".6"/>`;

export interface NutPaw {
  arm: LimbPath;
  /** Where the nut stands: on the paw's end, or on the wood. */
  nut?: { x: number; y: number };
  /** How the mitt is turned, radians: its end up at 0. */
  turn: number;
}
export async function paintNutPaw() {
  const [nut, mitt] = await Promise.all([
    rasterize("one nut", nutArt, { x: -10, y: -16, w: 20, h: 18 }, 14),
    rasterize("mitt", mittArt, { x: -13, y: -17, w: 26, h: 24 }, 14),
  ]);
  const drawNut = (
    c: CanvasRenderingContext2D,
    { x, y }: { x: number; y: number },
  ) => {
    c.save();
    c.translate(x, y);
    put(c, nut);
    c.restore();
  };
  return {
    /** A nut that lies about, on its own small shadow. */
    nut(c: CanvasRenderingContext2D, at: { x: number; y: number }) {
      c.save();
      c.fillStyle = "rgba(40,18,8,.4)";
      c.beginPath();
      c.ellipse(at.x + 1, at.y - 0.6, 8.4, 2, 0, 0, 7);
      c.fill();
      c.restore();
      drawNut(c, at);
    },
    /** The arm, the nut it holds, and the mitt round the nut's foot. */
    paw(c: CanvasRenderingContext2D, { arm, nut: held, turn }: NutPaw) {
      drawLimb(c, arm, { wide: 11, fill: SOCK, pen: dark, edge: 1.2 });
      if (held) drawNut(c, held);
      c.save();
      c.translate(arm.to.x, arm.to.y);
      c.rotate(turn);
      put(c, mitt);
      c.restore();
    },
  };
}
export type NutPaws = Awaited<ReturnType<typeof paintNutPaw>>;
