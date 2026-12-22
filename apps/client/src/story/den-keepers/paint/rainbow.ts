/**
 * Prismell's shell with a light in it (docs/den-keepers.md, "What each one
 * does"): the same shell, its glass thrown into colours round its middle.
 * Laid over the plain one, so the game only fades it in.
 *
 * Never loaded by the game (tests/unit/den-keepers-painted.test.ts).
 */
import type { Ctx } from "../../../lobby-dens/paint-kit";
import { sheetLike, wholeSheet } from "./scratch";

const COLOURS = [
  "#ff6f91",
  "#ffb25e",
  "#ffec73",
  "#7eeaa0",
  "#6fd0ff",
  "#a98bff",
  "#ff6f91",
];

export const rainbowIn =
  (shell: (c: Ctx) => void, x: number, y: number) => (c: Ctx) => {
    const lit = sheetLike(c),
      glass = sheetLike(c);
    shell(lit);
    shell(glass);
    // Multiplied, so its panes, spiral and heart still show.
    lit.globalCompositeOperation = "multiply";
    const colours = lit.createConicGradient(-Math.PI / 2, x, y);
    COLOURS.forEach((colour, i) =>
      colours.addColorStop(i / (COLOURS.length - 1), colour),
    );
    lit.globalAlpha = 0.85;
    lit.fillStyle = colours;
    lit.fillRect(x - 100, y - 100, 200, 200);
    // The light itself, in the glass's middle.
    lit.globalCompositeOperation = "screen";
    const light = lit.createRadialGradient(x, y, 0, x, y, 34);
    light.addColorStop(0, "rgba(255,244,214,.6)");
    light.addColorStop(1, "rgba(255,244,214,0)");
    lit.globalAlpha = 1;
    lit.fillStyle = light;
    lit.fillRect(x - 100, y - 100, 200, 200);
    // The shell's own outline again.
    lit.globalCompositeOperation = "destination-in";
    wholeSheet(lit, () => lit.drawImage(glass.canvas, 0, 0));
    wholeSheet(c, () => c.drawImage(lit.canvas, 0, 0));
  };
