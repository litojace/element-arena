/**
 * The one line for everything downloaded before it is needed (the Plaza, the
 * dens, the skill tiles, the courts…): a few at a time, what a player can
 * reach first in front. What they have opened comes before all of it: nothing
 * new starts while a picture of the screen they look at is still on its way,
 * while the story is in front (its pages ask for their own as they turn), nor
 * in a match (docs/loading-screens.md, "What is open comes first").
 *
 * The browser can't do this alone. It raises a shown picture's priority, but
 * never takes back what it already asked for: with the Plaza's 158 pictures
 * sent at once, the raids' posters came after all of them.
 */
import { betweenMatches } from "../app/between-matches";
import { storyInFront } from "../story/story-in-front";

/** How many downloads are on their way at once: a screen opened now waits
 *  for these and no more. */
export const AHEAD_AT_ONCE = 12;
/** Between two looks at whether the screen has its pictures (ms). */
export const LOOK_AGAIN_MS = 100;
/** A picture that takes longer than this holds the line no more (ms). */
export const LONGEST_HOLD_MS = 30_000;

/** What is downloaded ahead, the soonest a player can need it first. */
const ORDER = [
  /** The ground of the raid whose room they are in. */
  "raid room",
  "dens",
  "raids",
  "skill tiles",
  /** The next start's painting. */
  "next start",
  "story",
  "plaza",
  /** The courts a match can be dealt. */
  "courts",
] as const;
export type AheadOf = (typeof ORDER)[number];

interface Waiting {
  of: AheadOf;
  start: () => void;
}
const waiting: Waiting[] = [];
let underWay = 0;
/** Whether the line is looking for a moment to start the next. */
let moving = false;

/** When each picture still on its way was first seen. */
const since = new WeakMap<HTMLImageElement, number>();
function onItsWay(img: HTMLImageElement) {
  if (img.complete || !(img.currentSrc || img.src)) return false;
  const now = performance.now();
  const from = since.get(img) ?? now;
  since.set(img, from);
  if (now - from > LONGEST_HOLD_MS) return false;
  // A lazy one further down isn't asked for yet: it may never be.
  const box = img.getBoundingClientRect();
  return (
    box.width > 0 &&
    box.bottom > 0 &&
    box.right > 0 &&
    box.top < innerHeight &&
    box.left < innerWidth
  );
}
/** Whether the screen shows a picture that hasn't come yet. */
const screenWaits = () =>
  typeof document !== "undefined" &&
  Array.from(document.images ?? []).some(onItsWay);

/** Loads a screen waits for before it shows, its pictures not on it yet. */
const neededNow = new Set<Promise<unknown>>();
/** The player waits for `job`: nothing new is downloaded ahead until it ends. */
export function playerWaitsFor<T>(job: Promise<T>): Promise<T> {
  neededNow.add(job);
  const end = () => void neededNow.delete(job);
  job.then(end, end);
  return job;
}

/** What may start now: behind the story, only what a room waits for. */
const mayStart = () =>
  neededNow.size || screenWaits()
    ? []
    : storyInFront()
      ? waiting.filter(({ of }) => of === "raid room")
      : waiting;

async function move() {
  if (moving) return;
  moving = true;
  while (waiting.length && underWay < AHEAD_AT_ONCE) {
    await betweenMatches();
    const open = mayStart();
    if (!open.length) {
      await new Promise((again) => setTimeout(again, LOOK_AGAIN_MS));
      continue;
    }
    const next = open.reduce((first, one) =>
      ORDER.indexOf(one.of) < ORDER.indexOf(first.of) ? one : first,
    );
    waiting.splice(waiting.indexOf(next), 1);
    underWay++;
    next.start();
  }
  moving = false;
}

/**
 * Runs `download` when its turn comes, and resolves as it does. One whose
 * `signal` is aborted by then is skipped (undefined).
 */
export async function ahead<T>(
  of: AheadOf,
  download: () => Promise<T>,
  signal?: AbortSignal,
): Promise<T | undefined> {
  await new Promise<void>((start) => {
    waiting.push({ of, start });
    void move();
  });
  try {
    return signal?.aborted ? undefined : await download();
  } finally {
    underWay--;
    void move();
  }
}

/** Addresses already downloaded ahead this visit. */
const came = new Set<string>();
/**
 * Downloads these files ahead, as bytes only: the browser's cache (or the
 * service worker's) keeps them, and nothing is decoded. Resolves when all
 * have come, failed (whoever shows one asks again) or been aborted.
 */
export async function downloadAhead(
  of: AheadOf,
  urls: readonly string[],
  signal?: AbortSignal,
): Promise<void> {
  const failed: string[] = [];
  const download = async (url: string) => {
    if (came.has(url)) return;
    try {
      const answer = await fetch(url, { priority: "low", signal });
      if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
      await answer.blob();
      came.add(url);
    } catch (error) {
      if (!signal?.aborted) failed.push(`${url} (${String(error)})`);
    }
  };
  await Promise.all(urls.map((url) => ahead(of, () => download(url), signal)));
  // (One line: offline, all of them fail.)
  if (failed.length)
    console.warn(
      `ahead (${of}): ${failed.length} of ${urls.length} files didn't come, first ${failed[0]}`,
    );
}
