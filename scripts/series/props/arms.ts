/**
 * Draws the arms a scene bends itself (engine/arms.ts) as the game draws its
 * own: one soft sleeve of the champion's fur, round at the paw's end, with or
 * without a chestnut held up in it.
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import { mosslothPolished } from "../../../apps/client/src/champion-redesign/plush/mossloth";
import { pyrandaPolished } from "../../../apps/client/src/champion-redesign/plush/pyranda";
import { voltkitPolished } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import type { Armed, BentArm, Point } from "../engine/arms";
import { put, rasterize } from "../engine/paint";
import { mix } from "../engine/time";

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
} satisfies Record<Armed, Fur>;

/** The nut alone, its foot's middle at (0, 0). */
const nutArt = `<defs><linearGradient id="one-nut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9672f"/><stop offset="1" stop-color="#6b3114"/></linearGradient></defs><path d="M0 -13.6C4.4 -11.6 8.6 -7.6 8 -3.2C7 1 -7 1 -8 -3.2C-8.6 -7.6 -4.4 -11.6 0 -13.6Z" fill="url(#one-nut)" stroke="${pyranda.dark}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-7.2 -2.4C-4 .4 4 .4 7.2 -2.4C4 -4.2 -4 -4.2 -7.2 -2.4Z" fill="#ecc899"/><path d="M-4 -7.6C-3.2 -9.2 -2 -10.2 -.8 -10.6" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.8" stroke-linecap="round"/>`;
/** As big as those in the bag. */
const NUT_SIZE = 1.2;
/** How much of each bone is straight before the elbow's round. */
const STIFF = 0.45;
/** The pen's width, as a share of the sleeve's. */
const PEN = 0.095;

/** What an arm or a leg is drawn from. */
export type Limb = Pick<BentArm, "who" | "from" | "elbow" | "paw" | "wide">;
/** The arm alone, from its shoulder to its paw. `grown` out of the body it
 *  lies on, it has no line across its shoulder. */
export function drawSleeve(
  c: CanvasRenderingContext2D,
  { who, from, elbow, paw, wide }: Limb,
  { grown = false } = {},
) {
  const { sleeve, lit, pen } = FURS[who];
  // Paler toward the paw, as the game's are.
  const fur = c.createLinearGradient(from.x, from.y, paw.x, paw.y);
  // (Only a paw shows of one this short: it is as pale as a paw.)
  const short = Math.hypot(paw.x - from.x, paw.y - from.y) < wide / 2;
  fur.addColorStop(0.25, short ? lit : sleeve);
  fur.addColorStop(1, lit);
  const back = Math.hypot(elbow.x - from.x, elbow.y - from.y) || 1,
    roots = grown ? (PEN * 2.4 * wide) / back : 0;
  const root = {
    x: from.x - (elbow.x - from.x) * roots,
    y: from.y - (elbow.y - from.y) * roots,
  };
  c.save();
  c.lineCap = "round";
  for (const [start, color, width] of [
    [from, pen, wide],
    [root, fur, wide * (1 - 2 * PEN)],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(start.x, start.y);
    c.lineTo(mix(from.x, elbow.x, STIFF), mix(from.y, elbow.y, STIFF));
    c.quadraticCurveTo(
      ...[elbow.x, elbow.y],
      ...([mix(paw.x, elbow.x, STIFF), mix(paw.y, elbow.y, STIFF)] as const),
    );
    c.lineTo(paw.x, paw.y);
    c.stroke();
  }
  c.restore();
}

export async function paintArms() {
  const oneNut = await rasterize(
    "one nut",
    nutArt,
    { x: -10, y: -16, w: 20, h: 18 },
    14,
  );
  const drawNut = (c: CanvasRenderingContext2D, { x, y }: Point) => {
    c.save();
    c.translate(x, y);
    c.scale(NUT_SIZE, NUT_SIZE);
    put(c, oneNut);
    c.restore();
  };
  return {
    /** A nut that lies about, on its own small shadow. */
    nut(c: CanvasRenderingContext2D, at: Point) {
      c.save();
      c.fillStyle = "rgba(40,18,8,.4)";
      c.beginPath();
      c.ellipse(at.x + 1, at.y - 0.6, 8.4, 2, 0, 0, 7);
      c.fill();
      c.restore();
      drawNut(c, at);
    },
    /** The arm; what it holds stands on its paw. */
    draw(c: CanvasRenderingContext2D, bent: BentArm, nut = false) {
      if (nut) drawNut(c, { x: bent.paw.x, y: bent.paw.y - bent.wide * 0.32 });
      drawSleeve(c, bent);
    },
  };
}
export type Arms = Awaited<ReturnType<typeof paintArms>>;
