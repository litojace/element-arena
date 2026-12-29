/** How large the box is, in its own (den) units: 50 by 45 by 35 of the puppets',
 *  its lid 1.5 more on every side. */
export const BOX = {
  half: 50,
  tall: 58,
  lid: 12,
  /** From its front to its back. */
  deep: 90,
  /** The lid stands so far out over each side. */
  over: 3,
} as const;
/** The two ropes round it: where, and what they are. */
export const ROPE = {
  at: [-43, 43],
  wide: 2.9,
  /** With its dark line on each side. */
  lined: 3.9,
  /** A twist, and how much of it is dark. */
  twist: 4.1,
  shade: 0.37,
  line: "#5a3a22",
  rope: "#dcbb7e",
  dark: "#9a6f3a",
} as const;
