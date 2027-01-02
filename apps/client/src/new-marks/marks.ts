/**
 * The NEW marks' markup and rules (docs/new-marks.md): "New" on an
 * item's own tile until it is tapped, and a quiet mark on the way to it (the
 * tab, the slot, the fighter's face, the pet's card). Pure; the screens put
 * them in place and themes/poster/new-marks.css draws them.
 *
 * A mark that goes stays in the markup, unseen, while the screen is open:
 * that is what lets it fade out instead of vanishing.
 */
import { t } from "../i18n";
import { tag } from "../ui/components";
import { itemPlace, type ItemPlace } from "./item-place";

/** What the screen marks. */
export interface NewMarks {
  /** Not looked at yet. */
  fresh?: ReadonlySet<string>;
  /** Everything that was new while this screen has been open: it leads its
   * list and keeps its place there after the tap. */
  led?: ReadonlySet<string>;
}

type Mark = "on" | "gone" | null;
const markFor = (d: NewMarks, under: (id: string) => boolean): Mark =>
  [...(d.fresh ?? [])].some(under)
    ? "on"
    : [...(d.led ?? [])].some(under)
      ? "gone"
      : null;

/** The quiet mark on the way to new items, `under` picking them by id. */
export function wayMark(d: NewMarks, under: (id: string) => boolean) {
  const mark = markFor(d, under);
  return mark
    ? `<i class="lobby-badge is-new way-new${mark === "gone" ? " is-gone" : ""}"><span class="sr-only">${t("fighters.new")}</span></i>`
    : "";
}
/** The same, on what holds a place that `under` picks. */
export const quietMark = (d: NewMarks, under: (place: ItemPlace) => boolean) =>
  wayMark(d, (id) => {
    const place = itemPlace(id);
    return !!place && under(place);
  });
/** Is something new there? For a control whose spoken name is written out. */
export const holdsNew = (d: NewMarks, under: (place: ItemPlace) => boolean) =>
  [...(d.fresh ?? [])].some((id) => {
    const place = itemPlace(id);
    return !!place && under(place);
  });
/** The "New" tag itself, in the news violet; `gone`: fading where it stands. */
export const newTag = (gone = false) =>
  tag(t("fighters.new"), "new").replace(
    "is-new",
    `is-new item-new${gone ? " is-gone" : ""}`,
  );
/** "New" on an item's own tile. */
export function itemMark(d: NewMarks, id: string) {
  const mark = markFor(d, (x) => x === id);
  return mark ? newTag(mark === "gone") : "";
}
/** New items first, each part in the order it came. */
export const newFirst = <T extends { id: string }>(
  items: T[],
  d: NewMarks,
): T[] => [
  ...items.filter((i) => d.led?.has(i.id)),
  ...items.filter((i) => !d.led?.has(i.id)),
];
