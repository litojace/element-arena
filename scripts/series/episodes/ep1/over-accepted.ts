/** Where a shade lies on somebody, or two change places, in episode 1 and was
 *  let stand. check-over.mts tells them apart. */
import { whyIn, type LetStand } from "./let-stand";

const AT_THE_FOOT = "whoever sits or stands there shades the table's own foot",
  STANDS_ON_IT = "he stands on them",
  EAR_ON_IT = "his ear lies on the lid",
  OVER_THE_ROOT = "he goes over it: it lies on the road under him";
const on = (thing: string) => `somebody's shade on ${thing}`;
const LET_STAND: readonly LetStand[] = [
  { name: on("the letters"), from: 0, to: 2.77, why: STANDS_ON_IT },
  { name: on("the letters"), from: 81.6, to: 91.17, why: STANDS_ON_IT },
  { name: on("the box"), from: 0, to: 2.77, why: EAR_ON_IT },
  { name: on("the box"), from: 81.6, to: 91.17, why: EAR_ON_IT },
  { name: on("the table"), from: 6.9, to: 86.17, why: AT_THE_FOOT },
  { name: on("pyranda"), from: 23.27, to: 23.27, why: "it meets his bag's" },
  { name: on("the root"), from: 105.7, to: 110.17, why: OVER_THE_ROOT },
  {
    ...{ name: "the flying box's shade on the root", from: 106.17, to: 106.6 },
    why: "it flies over it",
  },
  {
    ...{ name: "voltkit was behind the root, and is before it" },
    ...{ from: 106.13, to: 106.13, why: "he comes out of its hoop" },
  },
];
export const whyOver = whyIn(LET_STAND);
