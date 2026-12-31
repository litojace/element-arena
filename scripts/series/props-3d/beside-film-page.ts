/** In the page: a film's picture, a model through the same lens, and the one
 *  over the other. For draw-beside-film.mts. */
import { throughLens, type FilmLens, type Place } from "./film-lens";
import type { ThingName } from "./library";
import { thingArt } from "./thing-art";

export interface InPlace {
  thing: ThingName;
  at: Place;
  front: number;
  /** Its picture, under the episode's folder. */
  film: string;
  lens: FilmLens;
}
const LINE = 30,
  WIDE = 1080,
  TALL = 1920;
export async function besideFilm(
  rows: { label: string; place: InPlace; url: string }[],
  scale: number,
) {
  const [w, h] = [WIDE * scale, TALL * scale],
    canvas = document.createElement("canvas"),
    c = canvas.getContext("2d")!;
  canvas.width = 3 * w * Math.min(2, rows.length);
  canvas.height = Math.ceil(rows.length / 2) * (h + LINE);
  for (const [i, { label, place, url }] of rows.entries()) {
    const [x, y] = [(i % 2) * 3 * w, Math.floor(i / 2) * (h + LINE)],
      image = new Image();
    image.src = url;
    await image.decode();
    const it = throughLens(place.lens, place.at, place.front),
      art = thingArt(place.thing, it.view, it.dense);
    ["the film now", place.thing, "one over the other"].forEach((words, k) => {
      c.save();
      c.translate(x + k * w, y);
      c.fillStyle = "#fff";
      c.font = "18px sans-serif";
      c.fillText(`${label}: ${words}`, 6, 21, w - 12);
      c.beginPath();
      c.rect(0, LINE, w - 4, h);
      c.clip();
      c.translate(0, LINE);
      c.scale(scale, scale);
      c.fillStyle = "#6d6890";
      c.fillRect(0, 0, WIDE, TALL);
      if (k !== 1) c.drawImage(image, 0, 0, WIDE, TALL);
      if (k === 2) c.globalAlpha = 0.55;
      if (k) {
        c.translate(it.x, it.y);
        c.scale(it.dense, it.dense);
        c.drawImage(art.canvas, art.x, art.y, art.w, art.h);
      }
      c.restore();
    });
  }
  return canvas.toDataURL("image/png");
}
