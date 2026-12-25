/**
 * The air round the Spire at a climb's end, zone by zone and higher up: what
 * the far towers (far-towers.ts) and the haze at their feet (haze.ts) share.
 */
import { paintKit } from "../../../arena-courts";
import { spireHeight, type SpireZoneTheme } from "../../../spire-court-art";

/** "rgb(…)" see-through. */
export const thin = (rgb: string, alpha: number) =>
  rgb.replace(/^rgb\((.*)\)$/, `rgba($1,${alpha})`);
/** How dark a sky is: 0 noon, 1 black. */
function darkness(rgb: string) {
  const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
  return 1 - (0.3 * r + 0.59 * g + 0.11 * b) / 255;
}
/** The zone's air at this floor: at the towers' tops, at the clouds, its dark. */
export function airOf(t: SpireZoneTheme, floor: number) {
  const height = spireHeight(floor),
    sky = paintKit.mix(t.skyLow[0], t.skyHigh[0], height);
  return {
    sky,
    clouds: paintKit.mix(t.cloud[0], t.cloud[1], height),
    dark: darkness(sky),
  };
}
