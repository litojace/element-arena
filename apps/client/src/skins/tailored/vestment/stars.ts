import { flat, line } from "../../../champion-redesign/kit";

export const STARLIGHT = "#fff0b0";
/** A four-pointed star. */
export const spark = (x: number, y: number, r: number, color = STARLIGHT) => {
  const q = r * 0.2;
  return flat(
    `M${x} ${y - r}Q${x + q} ${y - q} ${x + r} ${y}Q${x + q} ${y + q} ${x} ${y + r}Q${x - q} ${y + q} ${x - r} ${y}Q${x - q} ${y - q} ${x} ${y - r}Z`,
    color,
  );
};
/** Stars joined by a thread of gold, in the order they are given. */
export const constellation = (
  stars: readonly (readonly [number, number, number])[],
) =>
  line(`M${stars.map(([x, y]) => `${x} ${y}`).join("L")}`, "#f2c452", 1.2) +
  stars.map(([x, y, r]) => spark(x, y, r)).join("");
