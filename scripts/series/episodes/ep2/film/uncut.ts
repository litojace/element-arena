/** Shots with no cut between them: the picture goes on as if they were one. So
 *  whoever is in them breathes, sways and burns on over the border. */
import { theShot } from "../plan/timed";

const UNCUT = [{ from: 21, to: 24 }] as const;
/** So many seconds of the same view have gone before this shot. */
export function goneBefore(shot: number) {
  const run = UNCUT.find(({ from, to }) => shot >= from && shot <= to);
  return run ? theShot(shot).at - theShot(run.from).at : 0;
}
