/**
 * The two old Echoes at the end of the tunnel (c8.tunnel, c8.reveal), who
 * have sat there for longer than anybody remembers.
 */
import type { ThingInHand } from "../comic-types";

export type OldOne = "mossloth" | "terradon";

/** The moss the years have put on them: on the head and the shell. */
const grown = (which: string, x: number, up: number): ThingInHand => ({
  picture: `old-moss-${which}`,
  x,
  up,
  width: 59,
  clings: true,
});
export const MOSS = {
  terradon: {
    back: grown("terradon-back", 6.8, 14),
    side: grown("terradon-side", -3.1, 17.4),
  },
  mossloth: {
    back: grown("mossloth-back", 6.8, 18),
    side: grown("mossloth-side", -2.4, 17.9),
  },
};
