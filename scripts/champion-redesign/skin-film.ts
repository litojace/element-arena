// One skin filmed on the game's own rig, today's champion or the new one, and
// the moments a sheet shows of it.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CharacterId } from "@arena/shared";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import type { FilmStep } from "../../tests/visual/harness/rig-film";
import { FPS, filmRig } from "./film-rig";

export const VERSIONS = [
  ["Today", null],
  ["New", "polished"],
] as const;
export const CELL = { width: 260, height: 350 };
const VIEWS = ["down", "left", "up"] as const;
export const FILM_WIDTH = CELL.width * VIEWS.length;

/** The second in each of `steps` when an arm is highest. */
export function armUpMoments(steps: FilmStep[], armHeights: number[]) {
  let from = 0;
  return steps.map(({ seconds }) => {
    const start = Math.round(from * FPS);
    from += seconds;
    const heights = armHeights.slice(start, Math.round(from * FPS));
    return (start + heights.indexOf(Math.max(...heights))) / FPS;
  });
}

/**
 * Pictures (data URLs) of `skin` in three views, at these seconds of the film
 * or, for "arm up", at each step's moment with an arm highest.
 */
export async function skinMoments(
  id: CharacterId,
  skin: string,
  cast: (typeof VERSIONS)[number][1],
  steps: FilmStep[],
  moments: readonly number[] | "arm up",
) {
  if (!SKIN_ART[`${id}-${skin}`])
    throw new Error(`No skin "${id}-${skin}": name it without its champion`);
  const dir = mkdtempSync(join(tmpdir(), "skin-film-"));
  try {
    const file = join(dir, "frame");
    const armHeights = await filmRig(file, cast, id, [...VIEWS], steps, {
      cell: CELL,
      scale: 2.4,
      background: "#a9bacb",
      ground: 0x7f90a1,
      skin: `${id}-${skin}`,
    });
    const shown =
      moments === "arm up" ? armUpMoments(steps, armHeights) : moments;
    return shown.map((at) => {
      const frame = String(Math.round(at * FPS)).padStart(4, "0");
      const png = readFileSync(`${file}-${frame}.png`).toString("base64");
      return `data:image/png;base64,${png}`;
    });
  } finally {
    rmSync(dir, { recursive: true });
  }
}
