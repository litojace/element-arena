import type { Piece, TailoredLayers, TailorView } from "./types";

/**
 * A garment, what lies on its shoulders (a mantle, pauldrons) and what closes
 * round the neck. The rigs have no layer for the shoulders (all but
 * Terradon's), so from the front they lie on the garment, under the chin; in
 * profile and from behind they go with the neckpiece, which lies over the
 * near arm and over what is on the back.
 */
export const dressedChest = (
  { dir }: TailorView,
  { garment, shoulders, neck }: Record<"garment" | "shoulders" | "neck", Piece>,
): TailoredLayers =>
  dir === "down"
    ? {
        body: { over: (k) => garment(k) + shoulders(k) },
        scarf: { over: neck },
      }
    : {
        body: { over: garment },
        scarf: { over: (k) => shoulders(k) + neck(k) },
      };
