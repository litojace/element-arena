import { writeFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import type { FilmLook, FilmStep } from "../../tests/visual/harness/rig-film";
import { withRigPage } from "./harness";

export const FPS = 30;
type Side = "down" | "left" | "up";

/**
 * Films a champion's moves on the game's own rig, today's drawing (null) or
 * the new one, side by side from each of `sides`, into `<file>-0000.png` on.
 */
export const filmRig = (
  file: string,
  cast: "polished" | null,
  id: CharacterId,
  sides: Side[],
  steps: FilmStep[],
  look: FilmLook,
) =>
  withRigPage(cast, async (page) => {
    await page.evaluate(
      async ([id, sides, steps, look]) => {
        const m = await import("/rig-film.ts" as string);
        const film = m.rigFilm(id, sides, steps, look);
        (window as any).__film = film;
        await film.loaded;
      },
      [id, sides, steps, look] as const,
    );
    const frames = Math.round(
      steps.reduce((sum, { seconds }) => sum + seconds, 0) * FPS,
    );
    for (let f = 0; f < frames; f++) {
      const url = await page.evaluate(
        (fps) => (window as any).__film.next(fps) as string,
        FPS,
      );
      writeFileSync(
        `${file}-${String(f).padStart(4, "0")}.png`,
        Buffer.from(url.slice(url.indexOf(",") + 1), "base64"),
      );
    }
  });
