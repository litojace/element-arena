import { writeFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import type { RedesignCast } from "../../tests/visual/harness/redesign";
import type { FilmLook, FilmStep } from "../../tests/visual/harness/rig-film";
import { showWaiting } from "../costumes-2-0/show-waiting";
import { withRigPage } from "./harness";

export const FPS = 30;
type Side = "down" | "left" | "right" | "up";

/**
 * Films a champion's moves on the game's own rig, today's drawing (null) or
 * the new one, side by side from each of `sides`, into `<file>-0000.png` on.
 * Returns how high its higher arm is in each frame (0 down, 1 straight up).
 */
export const filmRig = (
  file: string,
  cast: RedesignCast | null,
  id: CharacterId,
  sides: Side[],
  steps: FilmStep[],
  look: FilmLook,
) =>
  withRigPage(
    cast,
    async (page) => {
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
      const armHeights: number[] = [];
      for (let f = 0; f < frames; f++) {
        const [url, height] = await page.evaluate((fps) => {
          const film = (window as any).__film;
          return [film.next(fps), film.armHeight()] as [string, number];
        }, FPS);
        armHeights.push(height);
        writeFileSync(
          `${file}-${String(f).padStart(4, "0")}.png`,
          Buffer.from(url.slice(url.indexOf(",") + 1), "base64"),
        );
      }
      return armHeights;
    },
    async (page) => {
      if (cast && look.skin) await showWaiting(page, look.skin);
    },
  );
