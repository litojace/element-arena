/**
 * Duskveil's lantern as the champion carries it (creature-design.ts,
 * "duskveil": the case, the flame, the caps), for a scene where it is out
 * of its hand's usual place: hung on a post, or held up under its chin.
 */
import { creaturePalette } from "../../../../creature-palette";
import { bloom, css, hex, trace, type Ctx, type RGB } from "./brush";
import { rod, type Pt } from "./gardens-build";

export const OWN = creaturePalette.duskveil;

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

/** The lantern, its cap's middle at `x`, `y`, `s` times the champion's. */
export function duskveilLantern(
  g: Ctx,
  { x, y, s }: { x: number; y: number; s: number },
  { glow, heart, air, throws = glow }: LanternFlame,
) {
  const at = (dx: number, dy: number): Pt => [x + dx * s, y + dy * s];
  bloom(g, ...at(0, 10), 19 * s, 19 * s, throws, air);
  trace(g, [at(-7, 0), at(7, 0), at(5, 20), at(-5, 20)]);
  g.fillStyle = css(hex(OWN.accent));
  g.fill();
  for (const [rx, ry, dy, col] of [
    [4.5, 7, 10, glow],
    [2, 3.5, 12, heart],
  ] as const) {
    g.beginPath();
    g.ellipse(...at(0, dy), rx * s, ry * s, 0, 0, Math.PI * 2);
    g.fillStyle = css(col);
    g.fill();
  }
  g.beginPath();
  g.moveTo(...at(-8, -1));
  g.lineTo(...at(8, -1));
  g.moveTo(...at(-6, 21));
  g.lineTo(...at(6, 21));
  rod(g, 3 * s, css(hex(OWN.dark)));
}
