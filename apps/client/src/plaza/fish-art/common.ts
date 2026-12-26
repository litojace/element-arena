/** The second batch's Common fish (kit.ts). */
import { mirror, oval, scallop, tone, type FishDrawing } from "./kit";

/** Flat as breakfast: both eyes on top, butter and syrup in the middle. */
const pancakeFlounder: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65);
  return (
    p.form("M14 24C8 17 3 13 2 17Q5.5 23 2 29.5C3 33 9 30 14 25Z", fin) +
    p.line("M4 17.5 12 23.5M5.5 23.5H12M4 29 12 25", ink, 0.5, 0.5) +
    p.form(scallop(35, 22.5, 23, 13.2, 24, 1.5), fin, { low: 0.2 }) +
    p.form(oval(35, 24, 21, 11.6), "#f7dfa6", { line: 0.8, ink }) +
    p.form(oval(35, 21, 21, 11), color, {
      inner:
        `<path d="${oval(35, 21, 21, 11)}" stroke="${tone(color, -0.3)}" stroke-width="5" opacity=".45"/>` +
        p.mark(oval(22, 17, 2.6, 1.3), tone(color, -0.35), 0.4) +
        p.mark(oval(38, 28, 3, 1.3), tone(color, -0.35), 0.4),
    }) +
    p.form(
      "M20 21C20 15.5 27 14 33 14.5C40 15 42 18 41 21C40.5 23.5 42 25 41 28C40.5 29.8 38.5 29.6 38.3 27.5C38 25.5 36 25.3 35 26.5C33.5 28.5 30.5 27.5 30 26C29 24.5 27.5 25 27.3 27C27 29.5 24.5 29.5 24.3 27C24 24.5 20 25 20 21Z",
      "#a8501c",
      { line: 0.6, top: 0.3, low: 0.1 },
    ) +
    p.flat("M25.5 18.5 32 16.3 37 18.6V21.2L30.5 23.6 25.5 21Z", "#f2c63c", {
      ink: "#9a6a12",
    }) +
    p.mark("M25.5 18.5 32 16.3 37 18.6 30.5 20.9Z", "#fff0a0") +
    p.form(oval(45.5, 14.6, 4, 3.9), color, { line: 0.8 }) +
    p.form(oval(51.5, 18.8, 3.9, 3.8), color, { line: 0.8 }) +
    p.eye(45.8, 14.2, 2.9) +
    p.eye(51.9, 18.4, 2.8) +
    p.blush(46.5, 22.4, 1.8) +
    p.line("M48.5 26.5Q51.5 27.6 53.5 24.8", ink, 1)
  );
};

/** Its shell is the pot: broth, noodles and all. */
const hotpotCrab: FishDrawing = (p, color, fin) => {
  const claw =
      "M10 17.5C3 17 0.8 10.5 3.5 4.5C4.5 7.8 6.3 9.3 8.5 9.5C8.8 6.5 10.5 4.5 14 3.8C16 9.5 15 16.5 10 17.5Z",
    legs = [
      "M17 28L9 28.5L5 34",
      "M19 31L12 32.5L9.5 37",
      "M22 33.5L17.5 35.5L16 38.2",
    ],
    ink = tone(color, -0.7);
  return (
    legs
      .map((d) => p.limb(d, color, 2) + p.limb(mirror(d), color, 2))
      .join("") +
    p.limb("M16 24C12 23.5 10 21 10 16.5", color, 3) +
    p.limb("M48 24C52 23.5 54 21 54 16.5", color, 3) +
    p.form(claw, color) +
    p.form(mirror(claw), color) +
    p.form("M14 17H50C50.5 28 46 35.5 38 36H26C18 35.5 13.5 28 14 17Z", color, {
      inner:
        p.line("M13 31.5Q32 36.5 51 31.5", fin, 1.6) +
        p.line("M13 21.8Q32 26 51 21.8", tone(color, -0.35), 1),
    }) +
    p.form(oval(32, 16.5, 19.2, 5.2), fin, { line: 0.9 }) +
    p.flat(oval(32, 16.3, 16.4, 3.8), "#c8361e", { ink: "#6a1a12" }) +
    p.mark(oval(30, 15.6, 12, 1.9), "#ff7a3a", 0.75) +
    // Greens, an egg, a fish cake, a mushroom, noodles.
    p.flat(
      "M18 16.5C17 12 19.5 9.5 22.5 9.8C24.5 11 24.5 14.5 23 17Z",
      "#6cc04f",
    ) +
    p.line("M20.8 16 21.8 11.5", "#d4f59a", 0.6) +
    p.flat(oval(28, 13.4, 4, 3.6), "#fff6e8") +
    p.mark(oval(28.2, 13.6, 2, 1.8), "#ffb02e") +
    p.flat(oval(36, 13, 4, 3.8), "#ffffff", { ink: "#b05a72" }) +
    p.line(
      "M36 13C36 11.8 38 12 37.8 13.6C37.5 15.3 34.3 15 34.2 12.8C34.2 11.2 35.3 10.4 36.5 10.3",
      "#ff6f9a",
      0.9,
    ) +
    p.flat("M41 14.5C40.5 10.5 47 10 46.8 14.3Q44 15.6 41 14.5Z", "#a8703a") +
    p.flat("M42.8 14.7H45.2V17.2H42.8Z", "#f7e6c4") +
    p.line("M20 17.6Q23 19.2 26 17.6T32 17.6T38 17.6T44 17.7", "#ffe9a8", 1.1) +
    p.line(
      "M27 8C25.5 6 28.5 4.5 27 2M33.5 7.5C32 5.5 35 4 33.5 1.5M40 8C38.5 6 41.5 4.5 40 2.5",
      "#ffffff",
      1.2,
      0.6,
    ) +
    p.eye(25.5, 26, 3.2, 0.1) +
    p.eye(38.5, 26, 3.2, 0.1) +
    p.blush(20.8, 29.2) +
    p.blush(43.2, 29.2) +
    p.smile(32, 28.4, 2, ink)
  );
};

export const COMMON: Record<string, FishDrawing> = {
  "pancake-flounder": pancakeFlounder,
  "hotpot-crab": hotpotCrab,
};
