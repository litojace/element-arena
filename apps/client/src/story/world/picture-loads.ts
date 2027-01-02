/**
 * The story map's pictures, fetched before the page that draws them shows:
 * a new player's first sight of the story was an empty sea with rings on it
 * (30 Dec 2026). What a page draws is read off its own markup, so no list
 * has to be kept.
 *
 * `loadPictures` is for a page the player waits for: first in the browser's
 * queue, and decoded. `downloadPicture` is for later: last in the queue, and
 * not decoded, since a chapter's painting takes tens of megabytes of memory.
 */
import { playerWaitsFor } from "../../art/ahead-line";
import { pictureReady } from "../../art/picture-ready";

/** A picture as an `<img>` asks for it. */
export interface PictureSource {
  src: string;
  srcset?: string;
  sizes?: string;
}
const keyOf = (p: PictureSource) => p.srcset ?? p.src;

function ask(p: PictureSource, priority: "high" | "low") {
  const img = new Image();
  img.fetchPriority = priority;
  if (p.sizes) img.sizes = p.sizes;
  if (p.srcset) img.srcset = p.srcset;
  img.src = p.src;
  return img;
}

/** Kept between looks; one that failed is dropped, and asked for again the
 *  next time it is wanted. */
const loads = new Map<string, Promise<boolean>>();
const loaded = new Set<string>();
const downloads = new Map<string, Promise<void>>();

function load(p: PictureSource) {
  const key = keyOf(p);
  let job = loads.get(key);
  if (!job) {
    job = playerWaitsFor(pictureReady(ask(p, "high"))).then(
      () => !!loaded.add(key),
      (cause) => {
        loads.delete(key);
        console.error(`story map: picture ${p.src} didn't load`, cause);
        return false;
      },
    );
    loads.set(key, job);
  }
  return job;
}

/** Fetched first and decoded. Resolves either way: whether all of them came. */
export const loadPictures = async (pictures: readonly PictureSource[]) =>
  (await Promise.all(pictures.map(load))).every(Boolean);

/** Whether each has been loaded before, so a page can show at once. */
export const picturesLoaded = (pictures: readonly PictureSource[]) =>
  pictures.every((p) => loaded.has(keyOf(p)));

/** Into the browser's cache, behind everything else it is fetching. Resolves
 *  either way: one that fails is asked for again when its page needs it. */
export function downloadPicture(p: PictureSource): Promise<void> {
  const key = keyOf(p);
  if (loads.has(key)) return Promise.resolve();
  let job = downloads.get(key);
  if (!job) {
    job = new Promise<void>((done) => {
      const img = ask(p, "low");
      img.onload = () => done();
      img.onerror = () => {
        downloads.delete(key);
        done();
      };
    });
    downloads.set(key, job);
  }
  return job;
}

/** Every picture `markup` draws, once each. Nothing is fetched yet: a
 *  template's own pictures never are. */
export function picturesIn(markup: string): PictureSource[] {
  const page = document.createElement("template");
  page.innerHTML = markup;
  const found = new Map<string, PictureSource>();
  for (const img of Array.from(page.content.querySelectorAll("img"))) {
    const src = img.getAttribute("src");
    if (!src) continue;
    const picture = {
      src,
      srcset: img.getAttribute("srcset") ?? undefined,
      sizes: img.getAttribute("sizes") ?? undefined,
    };
    found.set(keyOf(picture), picture);
  }
  return [...found.values()];
}

/** `markup` for a page that shows now: its `<img>`s ask before everything else.
 *  Loaded already, one still waits its turn in the browser's queue: behind the
 *  Lobby's own downloads that was 15 s of clouds (1.6 Mbps, 2 Jan 2027). */
export const askedFirst = (markup: string) =>
  markup.replaceAll("<img ", '<img fetchpriority="high" ');

/** Resolves once every picture on `page` can be drawn, or has failed: the
 *  browser may have dropped what was decoded ahead. */
export const picturesShow = (page: ParentNode) =>
  Promise.allSettled(Array.from(page.querySelectorAll("img"), pictureReady));
