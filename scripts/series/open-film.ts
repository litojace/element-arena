/** The film in a page: opened once, then asked for one frame at a time. */
import type { Page } from "playwright";
import type { createFilm, EpisodeFilm } from "./engine/film";
import type { FontUrls } from "./engine/fonts";
import type { LaidLimb } from "./engine/limb-layers";
import { moduleUrl } from "./page";

type Film = Awaited<ReturnType<typeof createFilm>>;
const EPISODE = "scripts/series/episodes/ep1/film.ts";
const FONTS = "apps/client/public/assets/fonts";
export const FONT_URLS: FontUrls = {
  Anton: moduleUrl(`${FONTS}/anton-latin-400-normal.woff2`),
  Archivo: moduleUrl(`${FONTS}/archivo-latin-wght-normal.woff2`),
};

export async function openFilm(page: Page) {
  await page.evaluate(
    async ([film, fonts, episode]) => {
      const { createFilm } = (await import(/* @vite-ignore */ film)) as {
        createFilm: (fonts: FontUrls, film: EpisodeFilm) => Promise<Film>;
      };
      const { FILM } = (await import(/* @vite-ignore */ episode)) as {
        FILM: EpisodeFilm;
      };
      (window as unknown as { film: Film }).film = await createFilm(
        fonts,
        FILM,
      );
    },
    [
      moduleUrl("scripts/series/engine/film.ts"),
      FONT_URLS,
      moduleUrl(EPISODE),
    ] as const,
  );
  return {
    /** Where the faces' parts sit on their heads, at each of `times`. */
    faces: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; faces: Awaited<ReturnType<Film["faces"]>> }[] =
          [];
        for (const t of times) seen.push({ t, faces: await film.faces(t) });
        return seen;
      }, times),
    /** Where each part of everybody turns, at each of `times`. */
    joints: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: {
          t: number;
          joints: Awaited<ReturnType<Film["joints"]>>;
        }[] = [];
        for (const t of times) seen.push({ t, joints: await film.joints(t) });
        return seen;
      }, times),
    /** Where the bands end of goggles laid by a scene, at each of `times`. */
    bands: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; bands: Awaited<ReturnType<Film["bands"]>> }[] =
          [];
        for (const t of times) seen.push({ t, bands: await film.bands(t) });
        return seen;
      }, times),
    /** How far the lid of each box in the picture is up, at each of `times`. */
    lids: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; lids: number[] }[] = [];
        for (const t of times) seen.push({ t, lids: await film.lids(t) });
        return seen;
      }, times),
    /** Every arm in the picture, at each of `times`. */
    arms: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; arms: Awaited<ReturnType<Film["arms"]>> }[] =
          [];
        for (const t of times) seen.push({ t, arms: await film.arms(t) });
        return seen;
      }, times),
    /** Whether its limbs are drawn in order, and solid, at each of `times`. */
    order: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; order: Awaited<ReturnType<Film["order"]>> }[] =
          [];
        for (const t of times) seen.push({ t, order: await film.order(t) });
        return seen;
      }, times),
    /** How each limb lies, at each of `times`. */
    layers: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["layers"]>>[] = [];
        for (const t of times) seen.push(await film.layers(t));
        return seen;
      }, times),
    /** The line round each soft leg, at each of `times`. */
    legLines: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["legLines"]>>[] = [];
        for (const t of times) seen.push(await film.legLines(t));
        return seen;
      }, times),
    /** How many points of the picture change at `t` if a limb is laid so. */
    changesIfLaid: (t: number, asked: LaidLimb) =>
      page.evaluate(
        ([t, asked]) =>
          (window as unknown as { film: Film }).film.changesIfLaid(t, asked),
        [t, asked] as const,
      ),
    /** Whether each arm comes from a body, at each of `times`. */
    roots: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; roots: Awaited<ReturnType<Film["roots"]>> }[] =
          [];
        for (const t of times) seen.push({ t, roots: await film.roots(t) });
        return seen;
      }, times),
    /** Which ends that must be hidden show, at each of `times`. */
    ends: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; ends: Awaited<ReturnType<Film["ends"]>> }[] =
          [];
        for (const t of times) seen.push({ t, ends: await film.ends(t) });
        return seen;
      }, times),
    /** What each frame may be about, and how much is seen, at `times`. */
    subjects: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: {
          t: number;
          subjects: Awaited<ReturnType<Film["subjects"]>>;
        }[] = [];
        for (const t of times)
          seen.push({ t, subjects: await film.subjects(t) });
        return seen;
      }, times),
    /** Where everybody's feet are on the ground, at each of `times`. */
    steps: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; who: Awaited<ReturnType<Film["steps"]>> }[] =
          [];
        for (const t of times) seen.push({ t, who: await film.steps(t) });
        return seen;
      }, times),
    /** How far what lies on a head reaches into it, at each of `times`. */
    rests: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["rests"]>>[] = [];
        for (const t of times) seen.push(await film.rests(t));
        return seen;
      }, times),
    /** How the ears of whoever is seen from the side stand, at each of `times`. */
    ears: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["ears"]>>[] = [];
        for (const t of times) seen.push(await film.ears(t));
        return seen;
      }, times),
    /** What each tail that bends does wrong, at each of `times`. */
    tails: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; tails: Awaited<ReturnType<Film["tails"]>> }[] =
          [];
        for (const t of times) seen.push({ t, tails: await film.tails(t) });
        return seen;
      }, times),
    /** How bright what burns at each tail's tip is, at each of `times`. */
    lights: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["lights"]>>[] = [];
        for (const t of times) seen.push(await film.lights(t));
        return seen;
      }, times),
    /** Every soft shade on the ground, at each of `times`. */
    shades: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["shades"]>>[] = [];
        for (const t of times) seen.push(await film.shades(t));
        return seen;
      }, times),
    /** What lies over what, at each of `times`. */
    over: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["over"]>>[] = [];
        for (const t of times) seen.push(await film.over(t));
        return seen;
      }, times),
    /** Where each thing is in the picture, at each of `times`. */
    things: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["things"]>>[] = [];
        for (const t of times) seen.push(await film.things(t));
        return seen;
      }, times),
    /** Where the lines of everybody in the picture are, at each of `times`. */
    lines: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["lines"]>>[] = [];
        for (const t of times) seen.push(await film.lines(t));
        return seen;
      }, times),
    /** How everybody in the picture holds themselves, at each of `times`. */
    stands: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: Awaited<ReturnType<Film["stands"]>>[] = [];
        for (const t of times) seen.push(await film.stands(t));
        return seen;
      }, times),
    /** How everybody is built, at each of `times`. */
    build: (times: number[]) =>
      page.evaluate(async (times) => {
        const { film } = window as unknown as { film: Film };
        const seen: { t: number; build: Awaited<ReturnType<Film["build"]>> }[] =
          [];
        for (const t of times) seen.push({ t, build: await film.build(t) });
        return seen;
      }, times),
    /** From now on, nobody wears anything round the neck. */
    bareNecks: () =>
      page.evaluate(() =>
        (window as unknown as { film: Film }).film.bareNecks(),
      ),
    /** From now on, how each figure is built is drawn over it. */
    showConstruction: () =>
      page.evaluate(() =>
        (window as unknown as { film: Film }).film.showConstruction(),
      ),
    /** From now on, the ends that must be hidden are marked where they are. */
    showEnds: () =>
      page.evaluate(() =>
        (window as unknown as { film: Film }).film.showEnds(),
      ),
    /** The frame at `t`, encoded. */
    async frame(t: number, type: "image/png" | "image/jpeg"): Promise<Buffer> {
      const url = await page.evaluate(
        async ([t, type]) => {
          const { film } = window as unknown as { film: Film };
          await film.draw(t);
          return film.canvas.toDataURL(type, 0.95);
        },
        [t, type] as const,
      );
      return Buffer.from(url.split(",")[1], "base64");
    },
  };
}
