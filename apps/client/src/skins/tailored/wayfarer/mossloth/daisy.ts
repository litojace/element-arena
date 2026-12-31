import { dot, group } from "../../../../champion-redesign/kit";

const PETAL = { base: "#fffaf0", shade: "#e8d9b8" },
  HEART = "#ffd75e";
const TURNS = [0, 60, 120, 180, 240, 300];
/** A daisy from its own back, tucked in the band of its hat, at (0, 0). */
export const daisy = (ink: string) => {
  const petals = (r: number, fill: string) =>
    TURNS.map((turn) =>
      group(dot(0, -4.2, r, r * 1.15, fill), `rotate(${turn})`),
    ).join("");
  return (
    petals(3.9, ink) +
    petals(2.7, PETAL.base) +
    dot(0, 0, 3.3, 3.3, PETAL.shade) +
    dot(0, 0, 2.5, 2.5, HEART)
  );
};
