/** In the page: episode 1 from one of its cuts on, on that shot's own clock. */
import { createFilm } from "../../../engine/film";
import type { FontUrls } from "../../../engine/fonts";
import { FILM } from "../film";

export async function openShot(fonts: FontUrls, from: number) {
  const film = await createFilm(fonts, FILM);
  return {
    async frame(t: number) {
      await film.draw(from + t);
      return { url: film.canvas.toDataURL("image/jpeg", 0.92) };
    },
  };
}
