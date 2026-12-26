// Glare: the light in its shell runs from facet to facet, slower and slower,
// until one of them has found you; then a star of light, and for a moment the
// shapes one sees after looking at the sun.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { Landing } from "../kit/landings";
import { easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { flare, shellOf, star } from "./glass";
import { deep, GLASS, SPECTRUM } from "./palette";

export const GLARE_LIFE = 1.1;
/** How wide its shell is, to the facets that catch the light (px). */
const SHELL = { x: 58, y: 54 };
/** How far from the shell the first ghost is: past the face, which stays clear. */
const GHOSTS_FROM = 185;

export function glareWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w),
    { shell } = shellOf(stage),
    { solid } = stage.fx,
    count = stage.low ? 5 : 8,
    // Three turns in all, slowing to a stop just before the end.
    round = 3 * TAU * easeOut(u / 0.9);
  for (let i = 0; i < count; i++) {
    const back = i * 0.34 * (1 - u) + (i / count) * 0.5,
      a = -Math.PI / 2 + round - back,
      near = 1 - i / count;
    star(
      solid,
      shell.x + Math.cos(a) * SHELL.x,
      shell.y + Math.sin(a) * SHELL.y,
      (9 + 20 * u) * near,
      {
        color: i ? deep(SPECTRUM[i % 6], 0.15) : GLASS.white,
        alpha: smooth(u * 8) * (0.35 + 0.65 * near),
        turn: a,
      },
    );
  }
  flare(
    solid,
    shell.x,
    shell.y,
    14 + 34 * smooth(u),
    GLASS.sun[1],
    smooth(u * 2),
  );
}
export function drawGlare(stage: Stage, { age, cast }: Landing) {
  const { shell } = shellOf(stage),
    { solid } = stage.fx,
    grown = easeOut(age / 0.09),
    out = smooth((age - 0.1) / 0.36);
  if (out < 1) {
    stage.glow(shell.x, shell.y, 92, GLASS.sun[2], 0.4 * grown * (1 - out));
    star(solid, shell.x, shell.y, 330 * grown * (1 - 0.4 * out), {
      color: GLASS.sun[1],
      alpha: 0.75 * (1 - out),
      arms: 6,
      turn: 0.26,
    });
    star(solid, shell.x, shell.y, 280 * grown * (1 - 0.55 * out), {
      color: GLASS.white,
      alpha: 1 - out,
      arms: 6,
      turn: 0.26,
    });
  }
  // Six-sided ghosts of it, all in a line, as in a camera's glass.
  const count = stage.low ? 4 : 7,
    show = smooth((age - 0.06) / 0.12) * (1 - smooth((age - 0.4) / 0.65));
  if (show < 0.01) return;
  const way = Math.PI * 0.8 + (hash(cast.id) - 0.5) * 0.5;
  for (let i = 0; i < count; i++) {
    const far = GHOSTS_FROM + i * 62 + 18 * age,
      r = 11 + 26 * hash(cast.id + i * 3),
      x = shell.x + Math.cos(way) * far,
      y = shell.y + Math.sin(way) * far;
    solid.fillStyle(SPECTRUM[i % 6], 0.42 * show).fillPoints(
      Array.from({ length: 6 }, (_, k) => ({
        x: x + Math.cos((k / 6) * TAU) * r,
        y: y + Math.sin((k / 6) * TAU) * r,
      })),
      true,
    );
  }
}
