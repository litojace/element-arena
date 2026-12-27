/** The film in a page: opened once, then asked for one frame at a time. */
import type { Page } from "playwright";
import type { createFilm, FontUrls } from "./engine/film";
import type { Stage } from "./engine/stage";
import type { VoiceStyle } from "./engine/voice-style";
import { moduleUrl } from "./page";

type Film = Awaited<ReturnType<typeof createFilm>>;
const SCENE = "scripts/series/episodes/ep1/first-knock-stage.ts";
const FONTS = "apps/client/public/assets/fonts";
/** The rigs ease from pose to pose: run up to a frame before taking it. */
const RUN_UP = { frames: 45, fps: 30 } as const;

export async function openFilm(page: Page, style: VoiceStyle) {
  await page.evaluate(
    async ([film, fonts, scene, style]) => {
      const { createFilm } = (await import(/* @vite-ignore */ film)) as {
        createFilm: (fonts: FontUrls, stage: Stage) => Promise<Film>;
      };
      const { stageFor } = (await import(/* @vite-ignore */ scene)) as {
        stageFor: (style: VoiceStyle) => Stage;
      };
      (window as unknown as { film: Film }).film = await createFilm(
        fonts,
        stageFor(style),
      );
    },
    [
      moduleUrl("scripts/series/engine/film.ts"),
      {
        Anton: moduleUrl(`${FONTS}/anton-latin-400-normal.woff2`),
        Archivo: moduleUrl(`${FONTS}/archivo-latin-wght-normal.woff2`),
      },
      moduleUrl(SCENE),
      style,
    ] as const,
  );
  return {
    /** The frame at `t`, encoded; `fresh` when the last one was not just before. */
    async frame(
      t: number,
      type: "image/png" | "image/jpeg",
      fresh = true,
    ): Promise<Buffer> {
      const url = await page.evaluate(
        ([t, type, back, step]) => {
          const { film } = window as unknown as { film: Film };
          for (let i = back; i >= 0; i--) film.draw(Math.max(0, t - i * step));
          return film.canvas.toDataURL(type, 0.95);
        },
        [t, type, fresh ? RUN_UP.frames : 0, 1 / RUN_UP.fps] as const,
      );
      return Buffer.from(url.split(",")[1], "base64");
    },
  };
}
