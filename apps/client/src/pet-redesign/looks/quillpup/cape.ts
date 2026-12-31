import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, form, shade, stroke } from "../../kit";
import { put } from "../around";

export interface Cape {
  color: string;
  hem: string;
  /** What it bears on its back, about (0, 0), some 22 wide. */
  sign: string;
}
/** The cape, blown to one side: its cloth, its lining, its hem of gold. */
export function cape(
  p: BodyPaint,
  view: BodyView,
  { color, hem: gold, sign }: Cape,
) {
  const dark = mix(color, deep(color), 0.9);
  const cloth = (d: string, hem: string, folds: string, on = "") =>
    form(
      p,
      `cape-${view}`,
      d,
      color,
      shade([44, 58, 36, 30], dark, 0.45) +
        stroke(folds, dark, 2, 0.75) +
        stroke(hem, gold, 4.6) +
        on,
    );
  switch (view) {
    case "front":
      return cloth(
        "M30 66C20 70 9 76 4 88C12 86 15 88 19 92C27 87 34 88 42 90H60C68 87 74 88 80 92C84 87 90 85 97 86C92 75 81 70 70 66Z",
        "M4 88C12 86 15 88 19 92C27 87 34 88 42 90H60C68 87 74 88 80 92C84 87 90 85 97 86",
        "M26 72Q18 78 16 87M74 72Q83 78 84 88",
      );
    case "front3q":
      return cloth(
        "M36 66C32 74 31 82 32 88H64C74 86 80 88 85 92C90 87 97 86 104 88C102 76 86 68 70 62Z",
        "M32 88H64C74 86 80 88 85 92C90 87 97 86 104 88",
        "M68 70Q80 76 85 88M76 68Q90 74 95 85",
      );
    case "side":
      return cloth(
        "M50 68C62 64 76 60 88 62C98 64 105 72 112 70C108 78 110 82 113 87C104 86 98 90 91 93C82 89.4 70 88 58 86C54 80 52 74 50 68Z",
        "M112 70C108 78 110 82 113 87C104 86 98 90 91 93C82 89.4 70 88 58 86",
        "M66 69Q84 68 104 80M62 75Q78 76 94 87",
      );
    // From behind it is tied at the nape, under the quills of its crown, and
    // spreads to the floor.
    case "back3q":
      return cloth(
        "M35 59Q53 54.6 69 58C76 64 84 72 95 78C94 83 96 87 98 90.6C90 87.6 84 89 78 92.4C71 88 64 88 58 91.8C51 88 45 88 39 91.4C34 88 29 88 25 89.4C28 80 31 69 35 59Z",
        "M98 90.6C90 87.6 84 89 78 92.4C71 88 64 88 58 91.8C51 88 45 88 39 91.4C34 88 29 88 25 89.4",
        "M40 66Q36 78 35 88M71 66Q77 78 82 88",
        put(sign, 57, 74, { sx: 0.9, sy: 0.95 }),
      );
    default:
      return cloth(
        "M32 59Q50 54.6 68 59C73 68 81 77 93 84C92 87 93 89 95 91.6C86 88 79 88.6 73 92.4C65 88 57.6 88 50 91.8C42.4 88 35 88 27 92.4C21 88.6 14 88 5 91.6C7 89 8 87 7 84C19 77 27 68 32 59Z",
        "M95 91.6C86 88 79 88.6 73 92.4C65 88 57.6 88 50 91.8C42.4 88 35 88 27 92.4C21 88.6 14 88 5 91.6",
        "M35 66Q30 78 24 87M65 66Q70 78 76 87",
        put(sign, 50, 74.4),
      );
  }
}
