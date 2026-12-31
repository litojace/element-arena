import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, shade, stroke } from "../../kit";
import { QUIFF } from "../../quillpup-coat";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";

const GOLD = "#ffcb2e";
const BLUE = "#2f6fd6";
/** A five-pointed star with soft points, (0, 0) its middle. */
const star = (p: BodyPaint, r: number, w = 1.6) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36) * (Math.PI / 180),
      q = i % 2 ? r * 0.5 : r;
    return `${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`;
  });
  const d = `M${pts.join("L")}Z`;
  return (
    `<path d="${d}" fill="${GOLD}" stroke="${p.line}" stroke-width="${w}" stroke-linejoin="round"/>` +
    fill(`M0 ${f(-r)}L${pts[9]}L0 0L${pts[1]}Z`, lit(GOLD, 0.8), 0.7)
  );
};
/** The mask: a band across its eyes, a pale window round each. */
const MASK: Partial<
  Record<BodyView, { band: string; eyes: readonly (readonly number[])[] }>
> = {
  front: {
    band: "M23 52C31 48 42 48.6 50 53.4C58 48.6 69 48 77 52C76.6 62 69 67.6 60 67C55 66.6 52 64 50 61C48 64 45 66.6 40 67C31 67.6 23.4 62 23 52Z",
    eyes: [
      [40, 58.4, 6.6, 7.2],
      [60, 58.4, 6.6, 7.2],
    ],
  },
  front3q: {
    band: "M22 52C28 48.6 34 49 39 53.4C48 48 62 47.6 77 51C75 62 58 68 48 67C43 66.6 40.4 64 38.6 61C37 64 34 66.6 31 66.4C25 65.6 22.4 60 22 52Z",
    eyes: [
      [47.4, 58.4, 6.4, 7.1],
      [31.6, 58.4, 4.8, 6.9],
    ],
  },
  side: {
    band: "M27 54C33 49 46 48 70 50C68 60 52 67.6 38 66.6C32 66 28 60.6 27 54Z",
    eyes: [[36.4, 58.4, 6, 7]],
  },
};
/** Where it is, across; from behind it curls the other way. */
const SWEPT = {
  ...QUIFF,
  back3q: { dx: 2, k: -0.95 },
  back: { dx: 0, k: -1 },
} as const;
/** The quiff, swept up into a bolt that curls over at its end. */
function bolt(p: BodyPaint, view: BodyView) {
  const { dx, k } = SWEPT[view];
  const c = lit(p.c.accent, 0.2);
  const lock =
    "M30 46.8C27 39 33 32.6 41.6 32.4L38.6 27.6L49.4 27.4L46.8 20.8C50.6 11.6 63.6 10.4 67 18C69.4 24.4 62.4 28.4 58.6 24.6C61.6 24.4 62.2 20.6 59 20C55.4 19.6 54.2 23.4 56.2 26.8L64.6 27.4L60 33C68 34.6 73 40 70 46.8C64 42.6 58 43 55 45.4Q51 50 47.6 45.2Q43 50 39.4 45C36 43 33 44 30 46.8Z";
  return put(
    form(
      p,
      `bolt-${view}`,
      lock,
      c,
      shade([42, 32, 22, 22], deep(p.c.accent), 0.5) +
        stroke(
          "M37 41.6Q38 37 43.6 36.4M44.4 30H53.6L51.6 22.6Q54.4 16 60 15.8M55 40Q57 36.4 61.4 36.6",
          lit(p.c.belly, 0.2),
          1.7,
          0.95,
        ),
      { w: 1.8 },
    ),
    50 + dx - 50 * k,
    0,
    { sx: k, sy: 1 },
  );
}
/** The cape, blown to one side: its cloth, its lining, its hem of gold. */
function cape(p: BodyPaint, view: BodyView) {
  const red = p.c.trim;
  const dark = mix(red, deep(red), 0.9);
  const cloth = (d: string, hem: string, folds: string, on = "") =>
    form(
      p,
      `cape-${view}`,
      d,
      red,
      shade([44, 58, 36, 30], dark, 0.45) +
        stroke(folds, dark, 2, 0.75) +
        stroke(hem, GOLD, 4.6) +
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
        "M50 68C62 64 76 60 88 62C98 64 105 72 112 70C108 78 110 82 113 87C104 86 98 90 91 94C82 90 70 88 58 86C54 80 52 74 50 68Z",
        "M112 70C108 78 110 82 113 87C104 86 98 90 91 94C82 90 70 88 58 86",
        "M66 69Q84 68 104 80M62 75Q78 76 94 87",
      );
    // From behind it is tied at the nape, under the quills of its crown, and
    // spreads to the floor.
    case "back3q":
      return cloth(
        "M35 59Q53 54.6 69 58C76 64 84 72 95 78C94 83 96 87 98 90.6C90 87.6 84 89 78 92.4C71 88 64 88 58 91.8C51 88 45 88 39 91.4C34 88 29 88 25 89.4C28 80 31 69 35 59Z",
        "M98 90.6C90 87.6 84 89 78 92.4C71 88 64 88 58 91.8C51 88 45 88 39 91.4C34 88 29 88 25 89.4",
        "M40 66Q36 78 35 88M71 66Q77 78 82 88",
        put(star(p, 10.4), 57, 74, { sx: 0.94, sy: 1 }),
      );
    default:
      return cloth(
        "M32 59Q50 54.6 68 59C73 68 81 77 93 84C92 87 93 89 95 91.6C86 88 79 88.6 73 92.4C65 88 57.6 88 50 91.8C42.4 88 35 88 27 92.4C21 88.6 14 88 5 91.6C7 89 8 87 7 84C19 77 27 68 32 59Z",
        "M95 91.6C86 88 79 88.6 73 92.4C65 88 57.6 88 50 91.8C42.4 88 35 88 27 92.4C21 88.6 14 88 5 91.6",
        "M35 66Q30 78 24 87M65 66Q70 78 76 87",
        put(star(p, 11), 50, 74.4),
      );
  }
}
/** The collar standing up on each side of its chin, its clasp a star. */
function collar(p: BodyPaint, view: BodyView) {
  const red = lit(p.c.trim, 0.12);
  const wing = (d: string) => fill(d, red) + stroke(d, p.line, 1.7);
  switch (view) {
    case "front":
      return (
        wing("M50 81.4C40 82.6 27 80 20.6 70C28 73.4 37 77 50 77.8Z") +
        wing("M50 81.4C60 82.6 73 80 79.4 70C72 73.4 63 77 50 77.8Z") +
        put(star(p, 6.2, 1.4), 50, 81)
      );
    case "front3q":
      return (
        wing("M40 81.4C35 81.4 31.4 79.8 29.4 75.4C33 76.8 36 77.6 40 77.8Z") +
        wing("M40 81.4C54 83.6 70 78 78 66C68 72 58 76.6 40 77.8Z") +
        put(star(p, 6, 1.4), 40.4, 81, { sx: 0.92, sy: 1 })
      );
    case "side":
      return (
        wing("M33 80.6C46 84.6 63 78 71 65C61 70.6 50 77 33 77.2Z") +
        put(star(p, 5.8, 1.4), 34.4, 80, { sx: 0.7, sy: 1 })
      );
    default: {
      const x = view === "back" ? 50 : 53;
      return wing(
        `M${x - 20} 62C${x - 23} 58 ${x - 24} 54 ${x - 22} 50C${x - 12} 55 ${x + 12} 55 ${x + 22} 50C${x + 24} 54 ${x + 23} 58 ${x + 20} 62Q${x} 57 ${x - 20} 62Z`,
      );
    }
  }
}
const belt = (p: BodyPaint, view: BodyView) => {
  const from = view === "front3q" ? 38 : 32.6;
  const x = view === "side" ? 40 : view === "front3q" ? 43 : 50;
  return (
    `<clipPath id="${p.id("s-belt")}"><path d="M${from} 76H67.4V90.6H${from}Z"/></clipPath><g clip-path="url(#${p.id("s-belt")})">` +
    stroke("M30 85Q50 90 70 85", p.line, 5.6) +
    stroke("M30 85Q50 90 70 85", BLUE, 3.4) +
    `</g><circle cx="${x}" cy="87.2" r="2.8" fill="${GOLD}" stroke="${p.line}" stroke-width="1.2"/>`
  );
};

/** Superpup: mask, high collar and a cape in a wind of its own. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const mask = MASK[view];
  return {
    back: cape(p, view) + (behind ? collar(p, view) : ""),
    backOver: behind ? "tail" : undefined,
    body: {
      quiff: behind ? undefined : bolt(p, view),
      marks:
        mask &&
        fill(mask.band, BLUE) +
          stroke(mask.band, p.line, 1.4) +
          mask.eyes
            .map(
              ([x, y, rx, ry]) =>
                `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${lit(p.c.belly, 0.6)}" stroke="${p.line}" stroke-width="1.1"/>`,
            )
            .join(""),
    },
    // Its curl stands higher than its coat: it shows past it.
    behind: behind ? { quills: bolt(p, view) } : {},
    on: behind ? {} : { body: belt(p, view), head: collar(p, view) },
  };
};
export const superpup: SkinLook = { draw };
