/** Episode 1's own film, asked who and what stands where at a second of it.
 *  Runs in the page. */
import { marksOf, type Marks } from "../../../continuity/marks-of";
import { cameraAt, type View } from "../../../engine/camera";
import { partAt } from "../../../engine/episode";
import { createFilm } from "../../../engine/film";
import type { FontUrls } from "../../../engine/fonts";
import type { Studio } from "../../../engine/studio";
import { FILM } from "../film";

export interface DrawnAt extends Marks {
  scene: string;
  /** The scene's own second. */
  local: number;
  camera: View;
}
/** The film, and the studio it draws in, which it hands to each scene. */
async function openedFilm(fonts: FontUrls) {
  let studio: Studio | undefined;
  const film = await createFilm(fonts, {
    ...FILM,
    scenes: FILM.scenes.map((scene) => ({
      ...scene,
      open: (its: Studio) => scene.open((studio = its)),
    })),
  });
  await film.draw(0);
  if (!studio) throw new Error("Episode 1's film opened no scene at 0 s");
  return { film, studio };
}
let opened: ReturnType<typeof openedFilm> | undefined;

export async function drawnAt(fonts: FontUrls, t: number): Promise<DrawnAt> {
  const { film, studio } = await (opened ??= openedFilm(fonts)),
    { part, local } = partAt(FILM.episode.parts, t),
    marks = await marksOf(studio, () => film.draw(t));
  return {
    ...marks,
    ...{ scene: part.scene.name, local },
    camera: part.scene.camera.length
      ? cameraAt(local, part.scene.camera)
      : { x: 0, y: 0, zoom: 1 },
  };
}
/** The same frame as it is in the film, `wide` pixels wide. */
export async function pictureAt(fonts: FontUrls, t: number, wide: number) {
  const { film } = await (opened ??= openedFilm(fonts));
  await film.draw(t);
  const small = document.createElement("canvas");
  small.width = wide;
  small.height = (wide * film.canvas.height) / film.canvas.width;
  const c = small.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  c.drawImage(film.canvas, 0, 0, small.width, small.height);
  return small.toDataURL("image/jpeg", 0.9);
}
