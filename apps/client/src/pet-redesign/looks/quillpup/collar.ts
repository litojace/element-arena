import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { fill, stroke } from "../../kit";
import { put } from "../around";

/** The collar standing up on each side of its chin, its clasp between them. */
export function collar(
  p: BodyPaint,
  view: BodyView,
  { color, clasp }: { color: string; clasp: string },
) {
  const wing = (d: string) => fill(d, color) + stroke(d, p.line, 1.7);
  switch (view) {
    case "front":
      return (
        wing("M50 81.4C40 82.6 27 80 20.6 70C28 73.4 37 77 50 77.8Z") +
        wing("M50 81.4C60 82.6 73 80 79.4 70C72 73.4 63 77 50 77.8Z") +
        put(clasp, 50, 81)
      );
    case "front3q":
      return (
        wing("M40 81.4C35 81.4 31.4 79.8 29.4 75.4C33 76.8 36 77.6 40 77.8Z") +
        wing("M40 81.4C54 83.6 70 78 78 66C68 72 58 76.6 40 77.8Z") +
        put(clasp, 40.4, 81, { sx: 0.92, sy: 1 })
      );
    case "side":
      return (
        wing("M33 80.6C46 84.6 63 78 71 65C61 70.6 50 77 33 77.2Z") +
        put(clasp, 34.4, 80, { sx: 0.7, sy: 1 })
      );
    default: {
      const x = view === "back" ? 50 : 53;
      return wing(
        `M${x - 20} 62C${x - 23} 58 ${x - 24} 54 ${x - 22} 50C${x - 12} 55 ${x + 12} 55 ${x + 22} 50C${x + 24} 54 ${x + 23} 58 ${x + 20} 62Q${x} 57 ${x - 20} 62Z`,
      );
    }
  }
}
