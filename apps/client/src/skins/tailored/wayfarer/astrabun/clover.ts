import { flat, group, line } from "../../../../champion-redesign/kit";

const LEAF = { base: "#8fd06a", deep: "#3c7a3a" };
const HEART = "M0 0Q-6 -3 -4.6 -7Q-2.4 -9.4 0 -6.8Q2.4 -9.4 4.6 -7Q6 -3 0 0Z";
const STALK = "M0 0Q1 6 -1 12",
  TURNS = [45, 135, 225, 315];
/** One thing on each of its leaves, which stand a little apart. */
const onLeaves = (art: string) =>
  TURNS.map((turn) => group(art, `rotate(${turn}) translate(0 -.9)`)).join("");
/** A four-leaf clover, picked on the way and tucked under the flap. */
export const clover = (ink: string, across: number) =>
  group(
    line(STALK, ink, 3.6) +
      line(STALK, LEAF.deep, 1.8) +
      onLeaves(line(HEART, ink, 3.2)) +
      onLeaves(flat(HEART, LEAF.base) + line("M0 -1.6V-5", LEAF.deep, 0.9)),
    `translate(${across} -7.6) rotate(${across * 1.7}) scale(1.08)`,
  );
