/** The second batch's Uncommon fish (kit.ts). */
import { oval, tone, tube, type FishDrawing } from "./kit";

/** Moved into the good china. */
const teapotHermit: FishDrawing = (p, color, fin) => {
  const blue = "#4a7fc0",
    ink = "#4a3a4a",
    bloom = (x: number, y: number) =>
      [0, 1, 2, 3, 4]
        .map((i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          return p.mark(
            oval(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.25),
            blue,
          );
        })
        .join("") + p.mark(oval(x, y, 1), "#ffc94a");
  return (
    p.limb("M40 11C49 5 54 13 45 18.5", color, 2.6, ink) +
    p.form(
      "M12 20C5.5 19 6 11.5 1.8 9.5L6.2 6.2C10 8.5 9.5 13.5 14 14Z",
      color,
      { ink },
    ) +
    p.form(
      "M8 22C8 12 16 7.5 26.5 7.5C37 7.5 45 13 45 22C45 30 40 35 33 35H19C12.5 35 8 30 8 22Z",
      color,
      {
        ink,
        inner:
          p.line("M6 28.5Q26 34 47 28.5", blue, 1.5) +
          p.line("M6 30.8Q26 36.3 47 30.8", blue, 0.6) +
          p.line(
            "M13 21.5C17 17.5 20 25.5 25 21C28 18.5 31 18 34 20",
            "#6cae6a",
            0.9,
          ) +
          bloom(16, 20) +
          bloom(25.5, 22.5) +
          bloom(33, 17.8),
      },
    ) +
    p.form("M17 9.3C19 5.5 34 5.5 36 9.3Q26.5 12.3 17 9.3Z", color, {
      ink,
      inner: p.line("M16 9.2Q26.5 12 37 9.2", blue, 1.4),
    }) +
    p.form(oval(26.5, 4.4, 2.4, 2.1), "#ffc94a", { line: 0.8 }) +
    // The way in, and who lives there.
    p.flat(oval(41, 28, 7, 7.6), "#3a2430", { ink, shadow: false }) +
    p.limb("M42 32L38 34.5L36 38", fin, 2) +
    p.limb("M46 33L44.5 36L44.5 38.4", fin, 2) +
    p.limb("M50 33L52 35.5L52.5 38.4", fin, 2) +
    p.limb("M46 24L45.5 17.5", fin, 1.4) +
    p.limb("M51.5 24L53.5 17.8", fin, 1.4) +
    p.form(
      "M37.5 28C38 23 44 21.5 49 22.5C54 23.5 56 27 54.5 30.5C52.5 34.5 42 35 39 32.5Q37.2 31 37.5 28Z",
      fin,
    ) +
    p.form(
      "M54 31C55 26.5 59 23.5 62.5 24C61.5 25.5 61.5 26.8 62.8 28.5C62 33 57 35.5 54.5 33.5Q53.6 32.5 54 31Z",
      fin,
    ) +
    p.eye(45.4, 16.2, 2.6) +
    p.eye(53.9, 16.4, 2.6) +
    p.blush(43.6, 29.6, 1.5) +
    p.blush(52.4, 29.4, 1.3) +
    p.smile(48.2, 28.4, 1.6, tone(fin, -0.7))
  );
};

/** Upright, with a ribbon for a back fin. */
const ribbonSeahorse: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    ribbon = "#ff9fb8";
  return (
    p.form(
      tube([
        [27, 18, 3],
        [21, 13, 6],
        [14, 15, 5],
        [9, 10, 5],
        [3, 12, 1],
      ]),
      fin,
      { line: 0.8 },
    ) +
    p.form(
      tube([
        [27, 21, 3],
        [20, 21, 6],
        [14, 25, 5.5],
        [8, 21.5, 5],
        [2.5, 25, 1],
      ]),
      ribbon,
      { line: 0.8 },
    ) +
    p.form(
      tube([
        [27, 24, 2],
        [21, 28, 5],
        [15, 32, 4],
        [9.5, 31, 3.5],
        [5, 34, 0.8],
      ]),
      fin,
      { line: 0.8 },
    ) +
    p.form(
      tube([
        [35, 8, 7],
        [31, 12.5, 7],
        [32, 19, 11.5],
        [32.5, 25, 9.5],
        [30, 30, 5.5],
        [31.5, 35, 4],
        [36.5, 36.8, 3.2],
        [40, 33.5, 2.6],
        [37.5, 30.8, 2],
        [35.8, 32.8, 1],
      ]),
      color,
      {
        inner:
          p.mark(oval(36.5, 21, 4, 8.5), tone(fin, 0.2), 0.85) +
          p.line(
            "M26 14.5Q31 17 37 14M25.5 18Q31.5 20.5 38.5 17.5M25.5 21.7Q32 24.2 38.5 21.3M26 25.3Q32 27.6 38 25M27 28.5Q31 30.3 34.5 28.6M28 31.8Q31 32.6 33.5 31.5",
            ink,
            0.7,
            0.55,
          ),
      },
    ) +
    p.form("M31 5.5 29.5 1.5 33 3.3 34.8 0.9 36.6 3.3 40 1.7 38.8 5.7Z", fin, {
      line: 0.8,
    }) +
    p.form(
      "M30.5 9C30.5 5 35 3.7 38.5 5C41 6 42 7.8 43.5 8.8L49 9.8Q50.8 9.3 50.6 11.5Q50.5 13.6 48.7 13L43 12.6C41 14.3 38 14.8 35 14C32 13 30.5 11.5 30.5 9Z",
      color,
    ) +
    p.form(
      "M31.5 15.5C27.5 12.8 25.8 14.5 26.5 17C27.5 19 30 18 31.5 16.3C33.2 18.5 36 19.3 37 17.2C37.6 15 35 13.8 32.8 15.3Z",
      ribbon,
      { line: 0.8 },
    ) +
    p.flat(oval(32, 16, 1.3), tone(ribbon, 0.3)) +
    p.form(
      "M29.5 21.5C25.5 20 23.5 22.5 25.5 25.5C28 26.5 30 24.5 29.5 21.5Z",
      fin,
      { line: 0.7 },
    ) +
    p.eye(38, 8.6, 2.5) +
    p.blush(40.5, 11.8, 1.3)
  );
};

export const UNCOMMON: Record<string, FishDrawing> = {
  "teapot-hermit": teapotHermit,
  "ribbon-seahorse": ribbonSeahorse,
};
