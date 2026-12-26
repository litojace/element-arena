import type { Pt } from "../../../champion-redesign/kit";

/** A five-pointed star with straight arms, as painted on night ceilings. */
export const starPath = ([x, y]: Pt, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2,
      d = i % 2 ? r * 0.4 : r;
    return `${i ? "L" : "M"}${(x + Math.cos(a) * d).toFixed(1)} ${(y + Math.sin(a) * d).toFixed(1)}`;
  }).join("") + "Z";
