/** In the page: how much of what a shot is about is seen in a frame of it. For
 *  check-subjects.mts. */
import type { FontUrls } from "../../../engine/fonts";
import type { Subject } from "../../../engine/subjects";
import { openScene } from "../clips/open-scene";
import { theShot } from "../plan/timed";
import { KITCHEN_SHOTS } from "../shots/all";
import { MOTIONS } from "./motions";
import { played } from "./played";

export interface SubjectSeen {
  name: Subject;
  /** How many of its spots show, and how many it has. */
  shows: number;
  of: number;
  /** How far down the frame the lowest that shows is. */
  low: number;
}
/** As big as a mark is on a figure's sheet: far away, a smaller one would go. */
const MARK_SIZE = 7;
/** So many of its own spots each covers itself, always: a brow under a flame. */
const COVERS_ITSELF: Partial<Record<Subject, number>> = { cindrake: 5 };
/** So much more of the marks' color than without them, whatever the light. */
const MARKED = 14;
/** Fewer points than this are no spot, but an edge that has moved. */
const SPECK = 3;

async function pixels(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = new OffscreenCanvas(image.width, image.height),
    c = canvas.getContext("2d")!;
  c.drawImage(image, 0, 0);
  return c.getImageData(0, 0, image.width, image.height);
}
/** The spots in it, each a heap of marked points: how low each one is. */
function spotsIn(plain: ImageData, marked: ImageData) {
  const { width, height } = plain,
    inked = ({ data }: ImageData, at: number) =>
      Math.min(data[at], data[at + 2]) - data[at + 1],
    left = new Set<number>();
  for (let i = 0; i < width * height; i++)
    if (inked(marked, i * 4) > Math.max(0, inked(plain, i * 4) + MARKED))
      left.add(i);
  const spots: number[] = [];
  for (const first of left) {
    const heap = [first];
    left.delete(first);
    for (let i = 0; i < heap.length; i++)
      for (const near of [-1, 1, -width, width, -width - 1, width + 1]) {
        const next = heap[i] + near;
        if (left.delete(next)) heap.push(next);
      }
    if (heap.length >= SPECK) spots.push(Math.floor(Math.max(...heap) / width));
  }
  return spots;
}
export async function openSubjects(fonts: FontUrls, number: number) {
  const shot = KITCHEN_SHOTS.find((it) => it.shot === number)!,
    clip = played(shot, theShot(number), MOTIONS[number]),
    // (One kitchen for all its looks: a dozen of them fill the page up.)
    { frame, studio } = await openScene(fonts, { ...clip, words: [] });
  return async (t: number, names: readonly Subject[]) => {
    // (The first picture of a moment moves ears and scarves on, the next one
    //  doesn't: only two of the same can be compared.)
    frame(t);
    const plain = await pixels(frame(t).url),
      seen: SubjectSeen[] = [];
    for (const name of names) {
      studio.subjects = [];
      studio.markSize = MARK_SIZE;
      studio.marksOnly = name;
      const marked = await pixels(frame(t).url),
        made = studio.subjects.map(({ spots }) => spots.length),
        of = Math.max(0, ...made) - (COVERS_ITSELF[name] ?? 0),
        spots = spotsIn(plain, marked);
      studio.subjects = studio.marksOnly = undefined;
      seen.push({ name, of, shows: spots.length, low: Math.max(0, ...spots) });
    }
    return seen;
  };
}
