/**
 * Duskveil's lantern as the redrawn champion carries it
 * (champion-redesign/duskveil-light.ts: the ring, the iron roof and base, the
 * glass and its cold flame), for a scene where it is out of its hand's usual
 * place: hung on a post, set down, or held up under its chin.
 */
import { OUTLINE_WEIGHT } from "../../../../art-outline";
import { lampTones } from "../../../../champion-redesign/duskveil-light";
import { duskveilPolished } from "../../../../champion-redesign/plush/duskveil";
import { bloom, css, hex, mix, trace, type Ctx, type RGB } from "./brush";
import type { Pt } from "./gardens-build";

export const OWN = duskveilPolished.palette;
const IRON = lampTones(OWN);
/** A champion's outline, in the lantern's units: its own thing keeps its pen
 *  (art-outline.ts), not the scenery's. */
const PEN = 2.1;

/** Its flame, the white of it, and how strongly the air round it glows. */
export interface LanternFlame {
  glow: RGB;
  heart: RGB;
  air: number;
  /** The colour of that air: the flame's own unless it says. */
  throws?: RGB;
}

export const OWN_FLAME: LanternFlame = {
  glow: hex(OWN.glow),
  heart: hex("#ffffff"),
  air: 0.7,
};

/** From the ring it hangs by down to its foot, in its own units. */
const LANTERN_FOOT = 35.6;

/** The lantern, hung by its ring from `x`, `y`, `s` times its own size. */
export function duskveilLantern(
  g: Ctx,
  { x, y, s }: { x: number; y: number; s: number },
  { glow, heart, air, throws = glow }: LanternFlame,
) {
  const at = (dx: number, dy: number): Pt => [x + dx * s, y + dy * s];
  const curve = (from: Pt, ...bends: [Pt, Pt][]) => {
    g.beginPath();
    g.moveTo(...at(...from));
    for (const [by, to] of bends)
      g.quadraticCurveTo(...at(...by), ...at(...to));
  };
  const pen = (width: number, colour: string) => {
    g.lineWidth = width * OUTLINE_WEIGHT * s;
    g.strokeStyle = colour;
    g.stroke();
  };
  const outlined = (corners: Pt[], fill: string | CanvasGradient) => {
    trace(
      g,
      corners.map((corner) => at(...corner)),
    );
    g.fillStyle = fill;
    g.fill();
    pen(PEN, OWN.dark);
  };
  g.save();
  g.lineCap = g.lineJoin = "round";
  bloom(g, ...at(0, 21), 19 * s, 19 * s, throws, air);
  // The ring.
  curve(
    [-3, 5],
    [
      [-5, -1],
      [0, -1],
    ],
    [
      [5, -1],
      [3, 5],
    ],
  );
  pen(PEN, OWN.dark);
  // The glass, brightest at the flame.
  const lit = g.createRadialGradient(...at(0, 23), 0, ...at(0, 23), 13 * s);
  lit.addColorStop(0, css(heart));
  lit.addColorStop(0.45, css(mix(glow, heart, 0.4)));
  lit.addColorStop(1, css(glow));
  outlined(
    [
      [-7.6, 11],
      [7.6, 11],
      [9.4, 31],
      [-9.4, 31],
    ],
    lit,
  );
  // The flame.
  curve(
    [0, 14],
    [
      [5.4, 21],
      [3.4, 27],
    ],
    [
      [0, 31],
      [-3.4, 27],
    ],
    [
      [-5, 22],
      [-1.4, 20],
    ],
    [
      [-1, 17],
      [0, 14],
    ],
  );
  g.fillStyle = css(heart);
  g.fill();
  for (const side of [-1, 1]) {
    curve(
      [side * 4.2, 11],
      [
        [side * 4.6, 21],
        [side * 5, 31],
      ],
    );
    pen(1.6, IRON.metal);
  }
  // Its roof and its base.
  outlined(
    [
      [-10, 12],
      [-4, 4.6],
      [4, 4.6],
      [10, 12],
    ],
    IRON.metal,
  );
  outlined(
    [
      [-11, 30.6],
      [11, 30.6],
      [8.6, LANTERN_FOOT],
      [-8.6, LANTERN_FOOT],
    ],
    IRON.metal,
  );
  curve(
    [-6, 10],
    [
      [-4.3, 8.2],
      [-2.6, 6.4],
    ],
  );
  pen(1.6, IRON.metalLit);
  g.restore();
}
