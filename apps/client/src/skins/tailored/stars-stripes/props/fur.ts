import { path } from "../../../../champion-redesign/kit";

/** A strip of fur along `d`: soft tufts side by side, under one ink edge. */
export const fur = (
  d: string,
  wide: number,
  { ink, base, shade }: { ink: string; base: string; shade: string },
) => {
  const tufts = (width: number, color: string) =>
    path(
      d,
      "none",
      ` stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 ${(wide * 0.62).toFixed(1)}"`,
    );
  const along = (width: number, color: string) =>
    path(
      d,
      "none",
      ` stroke="${color}" stroke-width="${width}" stroke-linecap="round"`,
    );
  return (
    tufts(wide + 3.8, ink) +
    // Round its own ends too: the last tuft may stop short of one.
    along(wide * 0.8 + 3.8, ink) +
    along(wide * 0.8, shade) +
    tufts(wide, base) +
    path(
      d,
      "none",
      ` stroke="${shade}" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="2.2 ${(wide * 0.62 * 2 - 2.2).toFixed(1)}" opacity=".8"`,
    )
  );
};
