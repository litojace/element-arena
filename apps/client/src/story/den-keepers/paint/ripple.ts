/**
 * The small ripple along Prismell's foot as it glides (docs/den-keepers.md,
 * "How they get about"): bands of light and shade that run from its tail to
 * its head, only along the sole. A strip the game steps with the way gone.
 *
 * Never loaded by the game (tests/unit/den-keepers.test.ts).
 */
import type { Ctx } from "../../../lobby-dens/paint-kit";
import { sheetLike, wholeSheet } from "./scratch";

/** Pictures in a round, and how far apart two bands are. */
export const RIPPLE = { frames: 6, apart: 15 } as const;
/** The sole: this far up from the lowest it reaches. */
const SOLE = { top: -13, bottom: 4 } as const;

export const rippleOn =
  (foot: (c: Ctx) => void) =>
  (c: Ctx, frame = 0) => {
    const flesh = sheetLike(c),
      bands = sheetLike(c);
    foot(flesh);
    const { frames, apart } = RIPPLE;
    bands.lineCap = "round";
    for (let x = -90; x < 90; x += apart) {
      const at = x + (frame / frames) * apart;
      for (const [dx, colour, w] of [
        [0, "rgba(255,255,255,.85)", 4.6],
        [6, "rgba(96,70,164,.5)", 4.2],
      ] as const) {
        bands.strokeStyle = colour;
        bands.lineWidth = w;
        bands.beginPath();
        bands.moveTo(at + dx - 3, SOLE.bottom);
        bands.quadraticCurveTo(at + dx + 3, -4, at + dx - 1, SOLE.top);
        bands.stroke();
      }
    }
    // Only on the flesh, and melting into it upwards.
    bands.globalCompositeOperation = "destination-in";
    wholeSheet(bands, () => bands.drawImage(flesh.canvas, 0, 0));
    const melt = bands.createLinearGradient(0, SOLE.top, 0, SOLE.top + 9);
    melt.addColorStop(0, "transparent");
    melt.addColorStop(1, "#000");
    bands.fillStyle = melt;
    bands.fillRect(-120, -60, 240, 120);
    wholeSheet(c, () => c.drawImage(bands.canvas, 0, 0));
  };
