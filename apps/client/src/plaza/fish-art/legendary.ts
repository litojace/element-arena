/** The second batch's Legendary fish (kit.ts). */
import {
  flame,
  oval,
  scallop,
  star,
  tone,
  tube,
  type FishDrawing,
} from "./kit";

/** So old that a whole island grew on its back. */
const islandTurtle: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.68),
    shell = "#8a6a44",
    palm = (tx: number, ty: number, sway: number) =>
      p.flat(flame(44, 5.8, tx, ty, 2.5, sway), "#4fae4a", { line: 0.6 }),
    scales = (at: number[][]) =>
      at
        .map(([x, y, r]) =>
          p.mark(oval(x, y, r, r * 0.75), tone(color, -0.25), 0.55),
        )
        .join("");
  return (
    // Far flippers and tail.
    p.form(
      "M43 27C47 28 52 32 51.5 36.5C47 37 42 34 39.5 30Z",
      tone(color, -0.18),
    ) +
    p.form("M10 26C6 26.5 3 28.5 1.5 31Q6 32 12 29.5Z", color) +
    p.form("M15 28C10 30 7 34 8 38C13 38.5 18 35.5 21 31Z", color, {
      inner: scales([
        [13, 34, 1.6],
        [16, 32, 1.3],
      ]),
    }) +
    // Head and neck.
    p.form(
      "M47 27C49 22.5 51 18 55.5 17C60 16.2 63 19 62.5 23C62 27 58 28.5 54.5 29C52 30.5 49 31 47 30Z",
      color,
      {
        inner: scales([
          [53, 19, 1.5],
          [56, 17.8, 1.2],
          [51.5, 22.5, 1.4],
          [50, 26.5, 1.4],
        ]),
      },
    ) +
    // The shell and its rim.
    p.form(
      "M6.5 25.5C8 17 19 13.5 30 13.5C42 13.5 51.5 17.5 52.5 25.5C47 31.5 13 32.5 6.5 25.5Z",
      shell,
      {
        inner:
          p.line("M4 23.5Q30 31 55 23.5", tone(shell, 0.45), 1.1, 0.8) +
          p.line(
            "M14 24 12 32M21.5 25.5 20.5 33M30 26.2V33M38.5 25.5 39.5 33M46 24 48 32",
            ink,
            0.8,
            0.6,
          ),
      },
    ) +
    p.form(
      "M11 19.5C13 15.5 22 14.5 30 14.5C39 14.5 47.5 16 49 19.7C44 24.5 16 24.5 11 19.5Z",
      "#f4dc9a",
      { line: 0.8 },
    ) +
    p.mark("M22 21C24 19 38 18.8 41 20.5C38 23.5 25 23.7 22 21Z", "#5fc8f0") +
    // The hill, its fall and its pool.
    p.form(
      "M14 18.5C14.5 14.5 18 13.5 20 10.5C22 6 26 3.5 29 4.5C32.5 5.5 33 9 35.5 11.5C39 13 45 14 46 18C41 20.5 37 19.3 35 18.5L34.5 20H25.5L25 19C21 20.5 17 20.5 14 18.5Z",
      "#6cbf52",
      {
        inner:
          p.mark("M24 10C26 8.5 33 8 36 13L37 21H23Z", "#8f8a86") +
          p.line(
            "M25 12 27 14.5 26 18M34.5 13 33.5 16.5",
            "#5a5660",
            0.7,
            0.7,
          ) +
          p.mark(oval(18.5, 15.5, 2.6, 1.6), "#4f9f42", 0.7) +
          p.mark(oval(41, 16.5, 2.6, 1.3), "#4f9f42", 0.7),
      },
    ) +
    p.form(
      "M27.8 7.5Q30 6.8 32 7.8C33 11 32.8 16 33.5 20.5H26.8C27.5 16 27 11 27.8 7.5Z",
      "#9fe4ff",
      {
        ink: "#3a8ab8",
        line: 0.6,
        low: 0.05,
        inner: p.line("M29 9V20M30.8 9.5V20", "#fff", 0.7),
      },
    ) +
    p.mark(scallop(30.2, 20.6, 4, 1.2, 8, 0.6), "#ffffff", 0.95) +
    // A hut and a palm.
    p.flat("M17 12.5H22.5V16.5H17Z", "#e8c48a") +
    p.flat("M15.5 13 19.8 8.8 24 13Z", "#d8643a") +
    p.mark("M19 14.3H20.8V16.5H19Z", "#5a3a2c") +
    p.form(
      tube([
        [40.5, 17.5, 2],
        [41.5, 12, 1.7],
        [44, 6, 1.4],
      ]),
      "#b07a48",
      { line: 0.7 },
    ) +
    palm(50.5, 8.5, 0.7) +
    palm(37.5, 7.5, -0.7) +
    palm(49.5, 3, 0.5) +
    palm(38.8, 2.5, -0.5) +
    palm(44.5, 0.8, 0.1) +
    p.mark(oval(43.2, 6.8, 0.9), "#7a4a2a") +
    p.mark(oval(45, 6.9, 0.9), "#7a4a2a") +
    // The near flipper.
    p.form("M38 28C43 30 44 35 40 39C33 39.5 27.5 36 27 30.5Z", color, {
      inner: scales([
        [33, 32.5, 1.8],
        [36.5, 34.5, 1.5],
        [35, 37, 1.2],
      ]),
    }) +
    p.eye(57.6, 21.3, 2.4) +
    p.line("M55.5 18.4Q57.8 17.3 60 18.7", ink, 0.9) +
    p.blush(55.3, 25, 1.4) +
    p.line("M62 24.2Q60 26 57.8 25.2", ink, 0.9) +
    p.mark(star(6, 9, 2), fin) +
    p.mark(star(58, 8, 1.5), fin)
  );
};

/** Swims through whoever is asleep. */
const galaxyDreamwhale: FishDrawing = (p, color, fin) => {
  const ink = "#140f3a",
    dots = [
      [20, 18],
      [24, 13.5],
      [29, 21],
      [33, 11.5],
      [37, 17],
      [42, 12],
      [27, 16.5],
      [46, 15],
      [16.5, 20],
      [34, 23],
      [21, 23],
    ];
  return (
    p.glow(33, 20, 20, fin, 0.3) +
    p.form(
      "M13 20.5C7 18 2 12.5 1.3 5.5C5 5.5 8.5 7 10.3 9.8C10.5 6 13 3.2 17.5 2C19 8.5 18 15 15 21Z",
      color,
      {
        stops: ["#8f6ae0", "#5a3fb0", color],
        ink,
        inner:
          p.mark(star(6, 9.5, 1.4), "#fff") +
          p.mark(oval(14.5, 7, 0.7), "#fff"),
      },
    ) +
    p.form(
      "M60.5 21C60.5 10.5 48 6 36 6.5C24 7 17 14.5 9.5 16C10.5 27 22 36 38.5 36C52.5 36 60.5 30 60.5 21Z",
      color,
      {
        ink,
        stops: ["#5a48c0", color, "#241a5e"],
        inner:
          p.glow(28, 16, 13, "#ff7fd0", 0.75) +
          p.glow(41, 11, 10, "#5fd8ff", 0.65) +
          p.glow(18, 21, 8, "#8f7bff", 0.8) +
          // The milky way, from its brow to its tail.
          p.line(
            "M52 9C42 13 34 15 27 19.5C21 23 16 21 10 19",
            "#ffe9ff",
            3,
            0.28,
          ) +
          p.line(
            "M52 9C42 13 34 15 27 19.5C21 23 16 21 10 19",
            "#ffffff",
            1,
            0.45,
          ) +
          // Its pale, grooved belly.
          p.mark(
            "M62 23.5C54 28.5 40 25 29 27.5C22 29 18 27.5 14 26L20 40H62Z",
            "#d8ccff",
          ) +
          p.line(
            "M59 27C50 31 38 28.5 25 31.5M58 30.5C49 33.5 39 31.5 29 34.2M55 25.8 55.5 26",
            "#8a74d0",
            0.8,
          ) +
          dots
            .map(([x, y], i) => p.mark(oval(x, y, i % 3 ? 0.55 : 0.85), "#fff"))
            .join("") +
          p.line("M33 11.5 37 17 42 12 46 15", "#cfe9ff", 0.4, 0.8) +
          p.mark(star(24, 13.5, 2.2), "#fff6c8") +
          p.mark(star(37, 17, 1.8), "#fff6c8") +
          p.mark(star(42, 12, 1.4), "#fff"),
      },
    ) +
    p.form("M38 27C40.5 32 38 37.5 31.5 39C28.5 36 29.5 30 32.5 26.5Z", color, {
      ink,
      stops: ["#6a55cc", color],
      inner: p.mark(star(35, 32, 1.3), "#fff"),
    }) +
    // What it breathes out: a moon and stars.
    p.glow(47, 5, 5, "#fff1a8", 0.6) +
    p.flat(
      "M46.5 0.8C43.5 1.3 43 5.3 46 6.3C48 6.8 49.5 5.5 49.7 4.3C47.3 5 45.3 3 46.5 0.8Z",
      "#ffe58f",
      { shadow: false, line: 0.5 },
    ) +
    p.mark(star(40, 2.8, 1.5), "#fff1a8") +
    p.mark(star(53.5, 4.2, 1.8), fin) +
    p.line("M47.5 21.5Q50.2 24.2 53 21.5", "#fff", 1.2) +
    p.line("M48 23.3 47 24.3M50.3 24V25.3M52.6 23.3 53.6 24.3", "#fff", 0.6) +
    p.blush(53.6, 25.3, 1.7) +
    p.line("M60.3 23.5Q58.5 26.2 55.8 26.5", ink, 0.9)
  );
};

export const LEGENDARY: Record<string, FishDrawing> = {
  "island-turtle": islandTurtle,
  "galaxy-dreamwhale": galaxyDreamwhale,
};
