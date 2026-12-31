import { line, type SpinePoint } from "../../../../champion-redesign/kit";

/** Stripes round a sleeve, on the garment's own (SleeveCut.worn). */
export const striped =
  (color: string, at: readonly number[], wide = 3) =>
  (spots: readonly SpinePoint[]) =>
    line(
      at
        .map((i) => {
          const { x, y, dx, dy, half } = spots[i],
            n = (v: number) => v.toFixed(1);
          return `M${n(x - dy * half)} ${n(y + dx * half)}Q${n(x + dx * 3)} ${n(y + dy * 3)} ${n(x + dy * half)} ${n(y - dx * half)}`;
        })
        .join(""),
      color,
      wide,
    );
