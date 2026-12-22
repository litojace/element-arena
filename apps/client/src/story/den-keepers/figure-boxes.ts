/**
 * Where a fighter on the Lobby's stage is drawn (docs/den-keepers.md,
 * "Between the fighters"): a box for each of its parts, ears, wings and
 * tail too, from the rig's own measured art (animation/rig-bounds.ts), so
 * every champion and skin takes the room it really takes.
 */
import type { CharacterId } from "@arena/shared";
import { partLayout, partsFor } from "../../animation/assets";
import type { SkinLook } from "../../creature-design";

export interface PageBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** What a part that draws nothing measures (partLayout). */
const NOTHING = 2;

/** The parts of the fighter in `art` (a rig stage's box), in page px. */
export function figureBoxes(art: HTMLElement): PageBox[] {
  const { previewChampion, previewItem, previewStage } = art.dataset,
    svg = art.querySelector<SVGSVGElement>(":scope > svg");
  if (!previewChampion || !svg) return [];
  const r = svg.getBoundingClientRect();
  // Nobody there: the seat of a stage that isn't shown.
  if (r.width < 2) return [];
  const { x, y, width, height } = svg.viewBox.baseVal,
    k = Math.min(r.width / width, r.height / height),
    // Drawn in the middle of its box, as an SVG is.
    left = (r.left + r.right - width * k) / 2 - x * k,
    top = (r.top + r.bottom - height * k) / 2 - y * k,
    look: SkinLook | null = previewItem
      ? { skin: previewItem, stage: Number(previewStage ?? 1) }
      : null;
  const id = previewChampion as CharacterId;
  return partsFor(id)
    .map((part) => partLayout(id, part, "down", look).box)
    .filter(([, , w, h]) => w > NOTHING && h > NOTHING)
    .map(([bx, by, w, h]) => ({
      left: left + bx * k,
      top: top + by * k,
      right: left + (bx + w) * k,
      bottom: top + (by + h) * k,
    }));
}
