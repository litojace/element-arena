/**
 * The Sun Atrium's hall in ground units (promenade-view.ts), where its modeled
 * window and columns stand (scripts/comic-blender/sun_atrium), for what is
 * painted over them; and Prismell's shine, which hides it all.
 */
import { FRAME } from "../vale-frame";
import { css, type Ctx } from "./brush";
import { PROM } from "./promenade-palette";
import { viewFrom } from "./promenade-view";

/** Air in the hall: its far corners go to warm dusk, not to haze. */
export const HALL = viewFrom(1800, {
  haze: [70, 50, 66],
  half: 2300,
  glare: false,
});
export const PLAN = {
  back: 2700,
  columns: 1240,
  tall: 860,
  wall: 2050,
  runway: 420,
  rows: [1060, 1560, 2060, 2560],
} as const;
/** The window, in ground units on the back wall. */
export const ATRIUM_SUN = { up: 235, r: 960 } as const;

/** Prismell's shine, all the way up: the hall lost in white. */
export function atriumGlare(c: Ctx) {
  c.fillStyle = css(PROM.white, 0.56);
  c.fillRect(0, 0, FRAME.w, FRAME.h);
  const g = c.createRadialGradient(1980, 460, 120, 1980, 460, 1900);
  g.addColorStop(0, css(PROM.white, 0.96));
  g.addColorStop(0.35, css(PROM.glareHaze, 0.66));
  g.addColorStop(1, css(PROM.glareHaze, 0.12));
  c.fillStyle = g;
  c.fillRect(0, 0, FRAME.w, FRAME.h);
}
