/** A half helm on its brow: its dome drawn about x 50, and where each view puts it. */
export const DOME =
  "M25 48.6C24 34 34 25 50 25C66 25 76 34 75 48.6Q50 41.6 25 48.6Z";
export const HELM: Record<
  "front" | "front3q" | "side",
  { x: number; k: number }
> = {
  front: { x: 50, k: 1 },
  front3q: { x: 47.6, k: 0.98 },
  side: { x: 50, k: 0.88 },
};
