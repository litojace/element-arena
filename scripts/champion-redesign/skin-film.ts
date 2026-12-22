// One skin filmed on the game's own rig, today's champion or the new one, and
// the moments a sheet shows of it.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CharacterId } from "@arena/shared";
import type { FilmStep } from "../../tests/visual/harness/rig-film";
import { FPS, filmRig } from "./film-rig";

export const VERSIONS = [
  ["Today", null],
  ["New", "polished"],
] as const;
export const CELL = { width: 260, height: 290 };
const VIEWS = ["down", "left", "up"] as const;
export const FILM_WIDTH = CELL.width * VIEWS.length;

/** Pictures (data URLs) of `skin` at these seconds of the film, in three views. */
export async function skinMoments(
  id: CharacterId,
  skin: string,
  cast: (typeof VERSIONS)[number][1],
  steps: FilmStep[],
  moments: readonly number[],
) {
  const dir = mkdtempSync(join(tmpdir(), "skin-film-"));
  try {
    const file = join(dir, "frame");
    await filmRig(file, cast, id, [...VIEWS], steps, {
      cell: CELL,
      scale: 2.4,
      background: "#a9bacb",
      ground: 0x7f90a1,
      skin: `${id}-${skin}`,
    });
    return moments.map((at) => {
      const frame = String(Math.round(at * FPS)).padStart(4, "0");
      const png = readFileSync(`${file}-${frame}.png`).toString("base64");
      return `data:image/png;base64,${png}`;
    });
  } finally {
    rmSync(dir, { recursive: true });
  }
}
