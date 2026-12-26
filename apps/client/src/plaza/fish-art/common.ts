/** The second batch's Common fish (kit.ts). */
import {
  flame,
  mirror,
  oval,
  scallop,
  tone,
  tube,
  type FishDrawing,
} from "./kit";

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

/** Half frog already, and very pleased about it. */
const puddlePolliwog: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65);
  return (
    p.form(
      "M34 14C26 13 22 17 17 13C12 9 7 10 2 5C3 11 6 14 7 18.5C6 23 2.5 26 2 32C8 28 12 31 17 27C22 23.5 27 28 34 28Z",
      fin,
      { line: 0.8, opacity: 0.95 },
    ) +
    p.line(
      "M27 16.5C22 18.5 19 15 14 14.5M25 25C21 23.5 18 26 13 26.5",
      tone(color, 0.1),
      0.7,
      0.7,
    ) +
    p.form(
      tube([
        [34, 21, 11],
        [26, 21, 7],
        [18, 19.8, 4.5],
        [11, 20.5, 3],
        [4.5, 18.8, 1],
      ]),
      color,
      { line: 0.8 },
    ) +
    p.form(
      "M33 32C30 33.5 28 36 28.5 38.5L31 37.5 32.5 39 34 37.3 36 38.3C37 36 37.5 34 37 32Z",
      color,
      { line: 0.8 },
    ) +
    p.form(
      "M48 32C49.5 34 50 36 49 38.6L51.3 37.5 53 38.7 54 36.8 56.3 37C56 34.5 54.5 32 52 30.5Z",
      color,
      { line: 0.8 },
    ) +
    p.form(
      "M27 21C27 10.5 35 5.5 44 5.5C54.5 5.5 61.5 12 61.5 21C61.5 30 54.5 35.5 44 35.5C34 35.5 27 30.5 27 21Z",
      color,
      {
        inner:
          p.mark(oval(48, 32, 13, 8), tone(fin, 0.35), 0.95) +
          p.mark(oval(33.5, 14, 2, 2.6), tone(color, -0.25), 0.5) +
          p.mark(oval(38, 9.5, 1.6, 1.1), tone(color, -0.25), 0.5) +
          p.mark(oval(31.5, 20.5, 1.2, 1.6), tone(color, -0.25), 0.5) +
          p.mark(oval(46, 8.6, 5, 1.3), "#fff", 0.45),
      },
    ) +
    // A puddle's leaf for a hat.
    p.form(
      "M36.5 7C37 2.5 43 0.8 48.5 2.3C50.5 3 51.5 4.5 50.5 6.2Q43 9.5 36.5 7Z",
      "#6cbf52",
      {
        line: 0.8,
        inner: p.line(
          "M37 6.5Q43 3 50 4.8M43 4.3 42 2.2M46 4 46.5 6.5",
          "#d4f59a",
          0.6,
        ),
      },
    ) +
    p.eye(43.5, 18, 4) +
    p.eye(55.5, 18, 3.7) +
    p.blush(39.3, 24.5, 2) +
    p.blush(58.6, 24, 1.5) +
    p.form("M45.5 24Q50 25.5 54.3 23.8C54 28.5 46.5 29 45.5 24Z", "#7a2a44", {
      line: 0.8,
      ink,
      shadow: false,
      inner: p.mark(oval(50, 28.2, 3, 1.8), "#ff8a9a"),
    })
  );
};

/** Hold still and nobody can tell. It is always holding still. */
const twigPipefish: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.62),
    leaf = (
      x: number,
      y: number,
      tx: number,
      ty: number,
      w: number,
      sway = 0.1,
    ) =>
      p.form(flame(x, y, tx, ty, w, sway), fin, { line: 0.8 }) +
      p.line(
        `M${x} ${y}L${x + (tx - x) * 0.75} ${y + (ty - y) * 0.75}`,
        tone(fin, -0.45),
        0.6,
      );
  return (
    leaf(8, 25.5, 1, 16, 5.5) +
    leaf(8, 26.5, 2, 35, 5.5, -0.1) +
    leaf(23, 21, 16, 8.5, 6.5) +
    leaf(29, 20, 29.5, 6, 6.5) +
    leaf(34, 19.5, 41.5, 7.5, 6, -0.1) +
    leaf(26, 25, 21, 34.5, 5.5, -0.1) +
    leaf(33, 24, 36, 33, 5, 0.1) +
    p.form(
      tube([
        [7, 26, 2.4],
        [15, 25, 4.5],
        [24, 22.8, 6.5],
        [34, 21.3, 7],
        [42, 18.5, 6.5],
        [48, 17, 7.5],
        [53, 16.3, 4],
        [59, 15.3, 2.8],
        [61, 15, 3.4],
      ]),
      color,
      {
        inner:
          p.line(
            "M9 25Q18 23.5 26 21T42 17M12 27Q20 26.5 30 23.8T44 20.5",
            tone(color, 0.35),
            0.8,
            0.7,
          ) +
          p.line(
            "M14 21.5 15.5 28.5M20 19.5 22 28M27 18 29 27M34.5 17 36 25.5M41 14.5 42.5 23",
            ink,
            0.8,
            0.6,
          ),
      },
    ) +
    // A knot, a broken-off twig and a bud on its nose.
    p.mark(oval(31, 22.3, 1.8, 1.3), ink, 0.75) +
    p.line("M31 21.6Q32.3 22.2 31 22.9", tone(color, 0.4), 0.5) +
    p.limb("M44.5 14.5 46.5 10.5", color, 1.5) +
    p.form(flame(46.5, 10.8, 50, 6.5, 3.5), fin, { line: 0.7 }) +
    p.form(oval(61, 14.9, 1.7, 2.3), "#ff9fb8", { line: 0.7 }) +
    p.eye(47.5, 16, 2.6) +
    p.blush(49.5, 19.3, 1.3)
  );
};

/** Always looking for a socket. */
const plugShrimp: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    plug = "#3d4568",
    prong = (x: number, y: number) =>
      p.flat(`M${x} ${y}H${x + 3.8}V${y + 1.1}H${x}Z`, "#e8edf5", {
        line: 0.5,
        ink: "#3a4468",
      });
  return (
    p.line("M48.5 13.5C46 4 53 1 55.5 5.5", ink, 2.3) +
    p.line("M48.5 13.5C46 4 53 1 55.5 5.5", fin, 1.1) +
    prong(58.8, 4) +
    prong(58.8, 6.8) +
    p.form("M54 3.5Q53.8 2.5 55 2.5H58.8V9.4H55Q53.8 9.4 54 8.4Z", plug, {
      line: 0.7,
    }) +
    p.line("M46.5 11C43 3.5 36 2.5 31.5 4.5", ink, 2.3) +
    p.line("M46.5 11C43 3.5 36 2.5 31.5 4.5", fin, 1.1) +
    // Tail fan.
    p.form(flame(13, 30, 1.8, 27, 5.5), fin, { line: 0.8 }) +
    p.form(flame(13, 31.5, 3, 37.5, 5.5, -0.2), fin, { line: 0.8 }) +
    p.form(flame(14, 32, 10.5, 39, 4.5, -0.1), fin, { line: 0.8 }) +
    // Little legs, then the curled body, plate over plate.
    [
      "M25 18 23 29",
      "M30.5 19 29.5 31",
      "M36 19 36.5 31.5",
      "M41.5 20 43.5 31",
      "M46 21 49.5 29",
    ]
      .map((d) => p.limb(d, tone(color, 0.2), 1.3))
      .join("") +
    p.form(
      tube([
        [12, 31.5, 4],
        [13.5, 25, 7.5],
        [18, 18, 11],
        [26, 14, 14.5],
        [35, 14, 16.5],
        [44, 17, 15.5],
        [50, 19.5, 11.5],
        [54, 20.8, 5],
      ]),
      color,
      {
        inner:
          p.line(
            "M9 27.5Q14 28 18.5 30M11 20Q17 21.5 21.5 26.5M17.5 12Q22 16 24.5 25.5M27 6Q29.5 13 29 24.5M36.5 5Q38 14 35 26",
            ink,
            1,
            0.65,
          ) +
          p.line(
            "M11.5 28.8Q15 29.3 18 31.3M13.5 21.3Q18 23 21 27.5M19.5 13Q23 17 25.5 26M28.5 6.5Q31 14 30.5 25",
            tone(color, 0.55),
            0.9,
            0.7,
          ) +
          p.mark("M30 15 33.8 9.5 33.5 13H36.5L32.5 19 33 15Z", fin),
      },
    ) +
    p.flat(flame(50, 14.8, 58.5, 15.8, 2.6, -0.1), tone(color, -0.05), {
      ink,
    }) +
    p.eye(47.5, 17.8, 3.3) +
    p.blush(44.5, 22.5, 1.8) +
    p.line("M53.5 23Q51.5 25 49.5 24", ink, 0.9)
  );
};

/** Woke up once. Did not care for it. */
const dozyBlobfish: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.62),
    nose = tone(color, -0.12);
  return (
    p.form("M14 25C8 20 3 19 2 22.5Q4.5 27 3 32C5 35 10 33 15 29Z", color, {
      low: 0.35,
    }) +
    p.form(
      "M10 28C10 17 19 9.5 33 9.5C47 9.5 56 16 58 25C59 30 62 32 60.5 35C58 38.5 50 36.8 45 37.5C38 38.8 30 37 23 38C16 38.8 10 35 10 28Z",
      color,
      {
        inner:
          p.mark(oval(33, 35.5, 20, 4), tone(color, 0.45), 0.7) +
          p.line("M16 34Q20 31.5 24 34M44 35Q49 32.5 54.5 34.5", ink, 0.8, 0.4),
      },
    ) +
    p.form(
      "M20 27C15 27 13 30 14.5 33.5C18 34.5 22.5 32.5 24 29.5Z",
      tone(color, -0.08),
      { line: 0.8 },
    ) +
    // The nightcap.
    p.form(
      "M20.5 13.5C21 6.5 28 2 36 2.2C27.5 3 16 1.5 9.5 9.5C7.5 12 8.5 14 9.5 15.5L12 13.8C13 11 16.5 10.5 20.5 13.5Z",
      tone(fin, -0.15),
      { line: 0.8 },
    ) +
    p.form(
      "M19 14.5C19 6 26 1.8 34.5 2C43 2.2 48 6 48.5 11.5Q34 6 19 14.5Z",
      fin,
      {
        inner: p.line(
          "M22 4 25 13M30 0 32 10M39 0 40.5 10",
          tone(fin, 0.5),
          1.7,
          0.8,
        ),
      },
    ) +
    p.form(
      "M17.5 13.2Q33 4.8 49.5 10.2Q51 12 49.5 13.8Q33 8.8 19 17Q16.5 15.5 17.5 13.2Z",
      "#fff6ea",
      { line: 0.8, ink: tone(fin, -0.6) },
    ) +
    p.form(oval(9.5, 16.8, 3.2), "#fff6ea", {
      line: 0.8,
      ink: tone(fin, -0.6),
    }) +
    p.shut(31, 20.5, 3.2, ink) +
    p.shut(52, 19.8, 2.8, ink) +
    p.blush(28.5, 26, 2.3) +
    p.blush(55, 25.3, 1.8) +
    // The famous nose, and a mouth that gave up.
    p.line("M31 31.5Q42 26.8 54 30.8", ink, 1.2) +
    p.line(
      "M30.5 30.5Q30 32.5 31.5 33.2M54.5 29.8Q55.3 31.8 54 32.6",
      ink,
      0.9,
    ) +
    p.form(
      "M42 15.5C46 15.5 47.5 20 48.5 23.5C49.3 27.5 46 29.5 42.5 29.3C38.8 29.3 36.5 27 37.5 23.5C38.5 20 38.5 15.5 42 15.5Z",
      nose,
      { line: 0.8, low: 0.12, ink },
    ) +
    p.form(oval(51.5, 26.8, 3.4), "#cfefff", {
      line: 0.6,
      ink: "#6a9ac0",
      low: 0,
      shadow: false,
      opacity: 0.85,
    })
  );
};

export const COMMON: Record<string, FishDrawing> = {
  "pancake-flounder": pancakeFlounder,
  "hotpot-crab": hotpotCrab,
  "puddle-polliwog": puddlePolliwog,
  "twig-pipefish": twigPipefish,
  "plug-shrimp": plugShrimp,
  "dozy-blobfish": dozyBlobfish,
};
