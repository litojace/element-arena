/**
 * Where a painted figure's joints are, read off the rig that painted it
 * (never guessed): the construction drawn over a pose in the pose sheets
 * (pose-sheet.ts). All in rig units from the rig's own point.
 */
import type { Page } from "playwright";

export interface Limb {
  part: string;
  /** Its joint on the body, and the middle of its paw or foot. */
  joint: [number, number];
  end: [number, number];
}
export interface Joints {
  /** The torso's and head's middles and half sizes. */
  body: { x: number; y: number; rx: number; ry: number };
  head: { x: number; y: number; rx: number; ry: number };
  limbs: Limb[];
}

const PAGE_SIDE = `/@fs${process.cwd()}/scripts/story-poses/keep-joints.ts`;

/** Keeps each rig's joints as it is put away, from now on. */
export const watchJoints = (page: Page) =>
  page.evaluate(
    async (side) => (await import(/* @vite-ignore */ side)).keepJoints(),
    PAGE_SIDE,
  );

/** The joints of the rig put away last, and forgets them all. */
export const lastJoints = (page: Page): Promise<Joints | undefined> =>
  page.evaluate(
    async (side) =>
      (await import(/* @vite-ignore */ side)).kept.splice(0).at(-1),
    PAGE_SIDE,
  );
