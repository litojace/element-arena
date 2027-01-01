/**
 * Lights near the eye in a close shot of Inkwell Gardens (chapter 3, panels 2
 * and 3), over the modeled lantern and hedge (scripts/comic-blender/gardens_props):
 *
 * - `gardens-flame`: the last flame in the gardens;
 * - `gardens-held-lantern`: Duskveil's lantern, held up under its chin.
 */
import { css, hex, type RGB } from "./brush";
import { duskveilLantern, OWN, OWN_FLAME } from "./duskveil-lantern";
import { rod } from "./gardens-build";
import { GARDEN } from "./gardens-palette";
import type { ScenePicture } from "./scene-picture";

/** A flame in its window, on its own wick, to bend and go out. */
const FLAME: ScenePicture = {
  w: 60,
  h: 90,
  paint(c) {
    const tongue = (w: number, tip: number, col: RGB, a: number) => {
      c.beginPath();
      c.moveTo(30, tip);
      c.bezierCurveTo(30 + w * 0.5, tip + 24, 30 + w, 58, 30, 82);
      c.bezierCurveTo(30 - w, 58, 30 - w * 0.3, tip + 26, 30, tip);
      c.fillStyle = css(col, a);
      c.fill();
    };
    tongue(24, 10, GARDEN.amber, 0.9);
    tongue(16, 26, GARDEN.flame, 1);
    tongue(8, 46, [255, 255, 246], 1);
  },
};

/**
 * Duskveil's lantern held up by its ring, its flame the champion's own and
 * what it throws warm, as in the Lantern Yard (gardens-yard.ts).
 */
const HELD: ScenePicture = {
  w: 200,
  h: 200,
  paint(c) {
    const s = 5;
    c.lineCap = "round";
    c.beginPath();
    c.arc(100, 38, 4 * s, Math.PI, 0);
    rod(c, 2 * s, css(hex(OWN.dark)));
    duskveilLantern(
      c,
      { x: 100, y: 46, s },
      { ...OWN_FLAME, throws: GARDEN.amber, air: 1 },
    );
  },
};

export const CLOSE: Record<string, ScenePicture> = {
  "gardens-held-lantern": HELD,
  "gardens-flame": FLAME,
};
