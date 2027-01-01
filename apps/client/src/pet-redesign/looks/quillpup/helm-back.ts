import type { BodyPaint } from "../../../pets/pet-bodies";
import { deep, form, lit, oval, shade, stroke } from "../../kit";

/** A half helm from behind, over the top of its coat, about x 50: its dome, a ridge, its rim. */
export const helmBack = (p: BodyPaint, color: string, rim: string, on = "") => {
  const edge = "M24 46Q50 56 76 46";
  return (
    form(
      p,
      "helm-back",
      "M24 46C23 31 34 21.6 50 21.6C66 21.6 77 31 76 46Q50 56 24 46Z",
      color,
      shade([42, 36, 32, 26], deep(color), 0.5) +
        oval(36, 29.6, 6, 2.6, "#fff", 0.75, -28) +
        on,
    ) +
    stroke(edge, p.line, 6.4) +
    stroke(edge, rim, 3.8) +
    stroke("M28 46.4Q50 54.4 72 46.4", lit(rim, 0.8), 1.1, 0.8)
  );
};
