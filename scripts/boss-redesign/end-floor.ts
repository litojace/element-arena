// Where a boss stands in its end pictures, in their pixels.

export const END_FLOOR = {
  /** How deep the shadow under it is, front to back. */
  shade: 110,
  /** How far behind its nearest foot the shadow's middle lies. */
  under: 30,
  /** The same for one flat on its belly, its front legs stretched before it. */
  underBelly: 66,
};
/** What holds a boss up: its feet, or one point under a wide body. */
export type Footing = "feet" | "point";
/** Every other look stands on its feet. */
const FOOTINGS: Readonly<Record<string, Footing>> = {
  // On their crooks.
  "storm-twins-umbrella": "point",
};
export const footingOf = (boss: string, design: string): Footing =>
  FOOTINGS[`${boss}-${design}`] ?? "feet";
