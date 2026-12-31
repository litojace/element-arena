import { group } from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import { onOpenPalm, type OpenPalm } from "../../open-palm";
import type { Kit, TailorView } from "../../types";

/** A thing drawn standing on (0, 0), on the open palm of the free paw. */
export const onPalm =
  (
    name: string,
    paw: OpenPalm,
    drawn: (k: Kit) => string,
    places: Parameters<typeof onOpenPalm>[1],
    /** Leaned away from the face, in degrees, and drawn this large. */
    { lean = 0, size = 1 } = {},
  ) =>
  (view: TailorView) =>
    onOpenPalm(view, places, paw, (k, at) =>
      slungProp(
        name,
        group(
          drawn(k),
          `translate(${at.join(" ")}) rotate(${view.armsDir === "up" ? lean : -lean}) scale(${size})`,
        ),
      ),
    );
