import type { Page } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";

/*
 * Whether everybody and everything a comic's page tells of has its picture.
 * The live cast covers the stills while it plays, and a still let go of or
 * never painted only logs: seven Keepers' silhouettes went from the film
 * without a test failing (2 Jan 2027). And whether its painted scenery is
 * there as the page shows: the finale opened on bare paper (2 Jan).
 */

/** A picture drawn down to this many px a side still shows whether there is
 *  anything on it. */
const GLANCE = 32;

/** What the page being read should show in each panel, by the script. */
async function toldOf(page: Page) {
  const at = await page
    .locator(".story-comic")
    .evaluate((node: HTMLElement) => ({ ...node.dataset }));
  const script = COMICS.find((c) => c.id === at.comic)?.pages.find(
    (p) => p.id === at.page,
  );
  return script?.panels.map(({ actors, props = [] }) => ({
    actors: actors.map(({ who }) => who),
    props: props.flatMap((p) => ("picture" in p ? [p.picture] : [])),
  }));
}

/** Who and what has no picture, or an empty one, on the page being read. */
export async function pictureProblems(page: Page): Promise<string[]> {
  return page.evaluate(
    ({ told, glance }) => {
      const pen = new OffscreenCanvas(glance, glance).getContext("2d", {
        willReadFrequently: true,
      })!;
      pen.imageSmoothingQuality = "high";
      const shows = (canvas: HTMLCanvasElement) => {
        if (!canvas.width || !canvas.height) return false;
        pen.clearRect(0, 0, glance, glance);
        pen.drawImage(canvas, 0, 0, glance, glance);
        return pen
          .getImageData(0, 0, glance, glance)
          .data.some((v, i) => i % 4 === 3 && v > 0);
      };
      const panels = document.querySelectorAll(
        ".story-comic .sc-page.is-current .sc-panel",
      );
      return [...panels].flatMap((panel, i) => {
        const out: string[] = [];
        // (The live cast's own is another thing, and moving water is drawn
        // moment by moment: there is none before its wave comes.)
        for (const canvas of panel.querySelectorAll("canvas"))
          if (!canvas.matches(".sc-live, .sc-water-art") && !shows(canvas))
            out.push(
              `panel ${i}: nothing on ${canvas.dataset.who ?? canvas.dataset.picture ?? ""} .${canvas.className}`,
            );
        // (A browser may show the page before an "async" one is drawn.)
        for (const img of panel.querySelectorAll("img"))
          if (!img.naturalWidth || img.decoding !== "sync")
            out.push(
              `panel ${i}: may show before ${img.dataset.picture ?? img.className}`,
            );
        told?.[i]?.actors.forEach((who, n) => {
          // (Its shadow tells whose it is too.)
          if (!panel.querySelector(`.sc-actor[data-actor="${n}"]`))
            out.push(`panel ${i}: no picture of ${who}, its actor ${n}`);
        });
        for (const picture of told?.[i]?.props ?? [])
          if (!panel.querySelector(`[data-picture="${picture}"]`))
            out.push(`panel ${i}: no picture of the prop ${picture}`);
        return out;
      });
    },
    { told: await toldOf(page), glance: GLANCE },
  );
}
