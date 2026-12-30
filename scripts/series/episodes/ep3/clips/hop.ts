/** A hop, a duck, a landing: over and done as fast as `bump`, but with an ease
 *  at both ends. (`bump` starts and stops dead, and a body jerks there.) */
import { bump } from "../../../engine/time";

export const hop = (t: number, from: number, until: number) =>
  bump(t, from, until) ** 2;
