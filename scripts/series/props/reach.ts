/**
 * An arm that reaches further than the rig's can: a sleeve of the champion's
 * own fur from wherever it starts, and a round mitt at its end, with or
 * without a chestnut.
 */
import type { CharacterId } from "@arena/shared";
import { mixHex } from "../../../apps/client/src/champion-markings";
import { mosslothPolished } from "../../../apps/client/src/champion-redesign/plush/mossloth";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { voltkitPolished } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import { put, rasterize } from "../engine/paint";
import { drawLimb, type LimbPath } from "./limb";

interface Fur {
  sleeve: string;
  lit: string;
  pen: string;
}
const pyranda = pyrandaPolished.palette!,
  voltkit = voltkitPolished.palette!,
  mossloth = mosslothPolished.palette!;
/** What their arms are covered with, and their own dark line. */
const FURS = {
  pyranda: {
    sleeve: mixHex(pyranda.dark, pyranda.mid, 0.36),
    lit: mixHex(pyranda.dark, pyranda.mid, 0.6),
    pen: pyranda.dark,
  },
  voltkit: {
    sleeve: mixHex(voltkit.mid, voltkit.light, 0.15),
    lit: mixHex(voltkit.mid, voltkit.light, 0.55),
    pen: voltkit.dark,
  },
  mossloth: {
    sleeve: mixHex(mossloth.mid, mossloth.light, 0.1),
    lit: mixHex(mossloth.mid, mossloth.light, 0.45),
    pen: mossloth.dark,
  },
} satisfies Partial<Record<CharacterId, Fur>>;
export type Reacher = keyof typeof FURS;

/** The nut alone, its foot's middle at (0, 0). */
const nutArt = `<defs><linearGradient id="one-nut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9672f"/><stop offset="1" stop-color="#6b3114"/></linearGradient></defs><path d="M0 -13.6C4.4 -11.6 8.6 -7.6 8 -3.2C7 1 -7 1 -8 -3.2C-8.6 -7.6 -4.4 -11.6 0 -13.6Z" fill="url(#one-nut)" stroke="${pyranda.dark}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-7.2 -2.4C-4 .4 4 .4 7.2 -2.4C4 -4.2 -4 -4.2 -7.2 -2.4Z" fill="#ecc899"/><path d="M-4 -7.6C-3.2 -9.2 -2 -10.2 -.8 -10.6" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.8" stroke-linecap="round"/>`;
/** A round mitt, seen from its back, its end up; the wrist at (0, 0). */
const mittArt = ({ sleeve, lit, pen }: Fur) => {
  const ink = `stroke="${pen}" stroke-linejoin="round" stroke-linecap="round"`;
  return `<defs><linearGradient id="mitt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lit}"/><stop offset="1" stop-color="${sleeve}"/></linearGradient></defs><path d="M-8 1C-10.6 -8 -7 -14 0 -14S10.6 -8 8 1Q0 5 -8 1Z" fill="url(#mitt)" ${ink} stroke-width="1.4"/>`;
};

export interface Reach {
  who: Reacher;
  arm: LimbPath;
  /** How the mitt is turned, radians: its end up at 0. */
  turn: number;
  /** The chestnut it holds: where its foot is. */
  nut?: { x: number; y: number };
  /** Its thickness, 1 as in the Treehouse. */
  size?: number;
  /** In front of the box, or behind it with whoever reaches. */
  before?: boolean;
}
export async function paintReaches() {
  const mitts = await Promise.all(
    Object.values(FURS).map((fur) =>
      rasterize("mitt", mittArt(fur), { x: -13, y: -17, w: 26, h: 24 }, 14),
    ),
  );
  const nut = await rasterize(
    "one nut",
    nutArt,
    { x: -10, y: -16, w: 20, h: 18 },
    14,
  );
  const mittOf = (who: Reacher) => mitts[Object.keys(FURS).indexOf(who)];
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
    draw(
      c: CanvasRenderingContext2D,
      { who, arm, nut: held, turn, size = 1 }: Reach,
    ) {
      const { sleeve, pen } = FURS[who];
      drawLimb(c, arm, {
        wide: 11 * size,
        fill: sleeve,
        pen,
        edge: 1.2 * size,
      });
      if (held) drawNut(c, held);
      c.save();
      c.translate(arm.to.x, arm.to.y);
      c.rotate(turn);
      c.scale(size, size);
      put(c, mittOf(who));
      c.restore();
    },
  };
}
