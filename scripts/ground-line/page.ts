import { watchRigs } from "../walk-clip/feet";
import { openLab, type Walker } from "../walk-clip/lab";
import { standing, underside, type Standing } from "./outline";

/** What each of `walkers` has on the ground, frame by frame for `frames`. */
export async function onGround(walkers: Walker[], frames: number) {
  const seen = new Map<object, Standing[]>();
  watchRigs((rig, frame) => {
    const { baseY } = rig as any;
    if (!seen.has(rig)) seen.set(rig, []);
    seen.get(rig)!.push(standing(rig, frame.y * baseY));
  });
  const cell = { width: 20, height: 20 };
  const lab = await openLab(walkers, {
    cell,
    across: 9,
    scale: 1,
    fps: 60,
    numbers: true,
  });
  lab.numbers(frames);
  return [...seen.values()];
}

/** The underside of each of `walkers`' tails. */
export async function undersides(walkers: Walker[]) {
  const seen = new Map<object, [number, number][]>();
  watchRigs((rig) => seen.set(rig, underside(rig)));
  const lab = await openLab(walkers, {
    cell: { width: 20, height: 20 },
    across: 9,
    scale: 1,
    fps: 60,
    numbers: true,
  });
  lab.numbers(1);
  return [...seen.values()];
}
