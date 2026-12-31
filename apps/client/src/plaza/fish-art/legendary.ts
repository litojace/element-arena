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
    // The near flipper, from under the shell.
    p.form("M38 28C43 30 44 35 40 39C33 39.5 27.5 36 27 30.5Z", color, {
      inner: scales([
        [33, 32.5, 1.8],
        [36.5, 34.5, 1.5],
        [35, 37, 1.2],
      ]),
    }) +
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

/** When it yawns, it thunders. */
const thundercrownDragonfish: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.68),
    body: [number, number, number][] = [
      [3, 13, 1.2],
      [7, 18, 4],
      [10, 25, 6.5],
      [17, 30, 8.5],
      [25, 27.5, 9.5],
      [30, 20.5, 10],
      [37, 16, 10.5],
      [45, 16.5, 11],
      [51, 19, 9],
    ],
    mane = (
      x: number,
      y: number,
      tx: number,
      ty: number,
      w = 4.5,
      sway = 0.25,
    ) => p.form(flame(x, y, tx, ty, w, sway), fin, { line: 0.8 }),
    whisker = (d: string) => p.line(d, ink, 2) + p.line(d, fin, 0.9),
    puff = (x: number, y: number, k: number) =>
      p.form(
        `M${x - 7 * k} ${y + 2.5 * k}C${x - 9.5 * k} ${y + 2.5 * k} ${x - 9.5 * k} ${y - 1.5 * k} ${x - 6.5 * k} ${y - 1.5 * k}C${x - 6 * k} ${y - 5 * k} ${x - 1 * k} ${y - 5.5 * k} ${x} ${y - 2.8 * k}C${x + 3 * k} ${y - 5 * k} ${x + 7 * k} ${y - 3 * k} ${x + 6.5 * k} ${y}C${x + 9.5 * k} ${y} ${x + 9 * k} ${y + 2.5 * k} ${x + 7 * k} ${y + 2.5 * k}Z`,
        "#dfe8ff",
        { ink: "#5a6a9a", line: 0.8, low: 0.12, shadow: false },
      );
  return (
    p.glow(44, 14, 14, fin, 0.45) +
    // Tail flames, then the fins down its back.
    p.form(flame(5, 15.5, 1, 3.5, 4.5, 0.2), fin, { line: 0.8 }) +
    p.form(flame(5.5, 15.5, 9.5, 4.5, 4.5, -0.1), fin, { line: 0.8 }) +
    mane(7, 23, 1.2, 23.5) +
    mane(11, 29.5, 5, 33.5) +
    mane(18, 26, 14.5, 17.5, 4.5, 0.3) +
    mane(23.5, 23, 18.5, 14.5) +
    mane(27, 17, 21, 9.5) +
    mane(32, 12.5, 27.5, 4.5) +
    p.form(tube(body), color, {
      inner:
        p.line(
          "M9.5 22Q15 35.5 27 31.5Q34 28 36 21Q42 19.5 50 23",
          "#ffe9a8",
          4.5,
          0.95,
        ) +
        p.line(
          "M10 28 13.5 25.5M14.5 33 16.5 29.5M20.5 34 20.5 30M27 32.5 25.5 28.5M32 28.5 29.5 25.5M35 24 32.5 21.5",
          "#b8862e",
          0.8,
          0.8,
        ) +
        [
          [12, 21.5],
          [17, 26],
          [23, 23],
          [26.5, 18.5],
          [31, 15],
          [37, 13],
        ]
          .map(([x, y]) =>
            p.line(`M${x - 1.5} ${y}q1.5 2 3 0`, tone(color, 0.55), 0.9, 0.85),
          )
          .join(""),
    }) +
    p.form("M27 28.5C31 31 32 35 30 38.5C26 38 22.5 35 22.5 31Z", fin, {
      line: 0.8,
    }) +
    // The crown: two antlers of lightning, sparking at the tips.
    p.form(
      "M41 11.5 36.5 7.5 39.8 6.5 36 1.2 43 5.2 40.8 6.8 45.5 10.5Z",
      "#fff0a0",
      { ink: "#8a6410", line: 0.8 },
    ) +
    p.form(
      "M48.5 11 48.5 5.5 51 6.8 53.5 0.8 55.8 7.5 53.2 7.3 52.5 12.5Z",
      "#fff0a0",
      { ink: "#8a6410", line: 0.8 },
    ) +
    mane(41, 21, 33.5, 26.5, 5, -0.2) +
    mane(43, 24, 38.5, 31.5, 5, -0.2) +
    // Its head.
    p.form(
      "M38 16.5C38 11.5 43 9.5 48 10.5C52 11.3 53 14 55.5 14.8C59.5 15 62.5 16.8 62.5 19.5C62.5 23 59 24.5 55.5 24.3C52.5 27.5 46.5 28 42.5 25.5C39.5 23.5 38 20.5 38 16.5Z",
      color,
      {
        inner:
          p.mark("M44 25.5Q52 25.5 63 21.5V30H42Z", "#ffe9a8", 0.95) +
          p.mark(oval(43.5, 14.5, 1.5, 1), tone(color, 0.45), 0.7),
      },
    ) +
    whisker("M59 22C61.5 26 57.5 28.5 60.5 33") +
    whisker("M54 25C54.5 29.5 50 31 52 36.5") +
    p.line("M61.5 21.2Q57 23.5 52.5 22", ink, 1) +
    p.mark("M58.7 22.3 59.5 24.4 60.5 21.7Z", "#fff") +
    p.mark(oval(60.2, 17.9, 0.7, 0.5), ink) +
    p.eye(49.3, 16.5, 3) +
    p.line("M45.5 12.8Q49 11.8 52.3 14", ink, 1.2) +
    p.blush(46.5, 21.5, 1.5) +
    puff(11, 36.3, 0.95) +
    puff(42, 36.6, 0.8) +
    p.line("M27 3 29 1M60 9 62.5 8M14 9.5 15.5 7", "#fff6c0", 1.1)
  );
};

/** Thought to be extinct. Was merely being crowned. */
const crownedCoelacanth: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.7),
    gold = "#8a5a14",
    gem = (x: number, y: number, r: number, c: string) =>
      p.flat(`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, c, {
        line: 0.6,
        shadow: false,
      }) +
      p.mark(
        `M${x} ${y - r * 0.7}L${x + r * 0.1} ${y - r * 0.1}L${x - r * 0.7} ${y}Z`,
        "#fff",
        0.75,
      ),
    lobe = (d: string, rays: string) =>
      p.form(d, color, { inner: p.line(rays, fin, 0.9, 0.85) }),
    plate = (x: number) =>
      p.form(
        `M${x} 12.5C${x + 4} 12 ${x + 7} 13 ${x + 8} 14.5C${x + 6} 19 ${x + 6} 23 ${x + 8} 28C${x + 6} 29.8 ${x + 3} 30.5 ${x - 0.5} 30C${x - 2.8} 24.5 ${x - 2.8} 18 ${x} 12.5Z`,
        fin,
        { ink: gold, line: 0.8, shadow: false },
      );
  return (
    p.glow(33, 20, 20, fin, 0.3) +
    // A three-part tail and fins on stalks, as no fish has worn for ages.
    lobe(
      "M12 17C9 12 5 9 1.5 9.5C1.2 14 1.5 17 2.5 19.3C0.8 19.6 0.8 22.4 2.5 22.7C1.5 25 1.2 28 1.5 32.5C5 33 9 30 12 25Z",
      "M3 12 11 18.5M2.5 21H11M3 30 11 23.5",
    ) +
    lobe(
      "M22 11.5C20.5 7 22 3 26 1.5C30.5 3 33.5 6.5 33.5 11Z",
      "M25.5 3 25.5 11M29 4.5 28.5 11",
    ) +
    lobe(
      "M13.5 14.5C11.5 11 12.5 7.5 15.5 6C18.5 7.5 20 10 20 12.5Z",
      "M15.5 7.5 16.5 13",
    ) +
    lobe(
      "M15 27C12.5 31 13 35 16.5 37.5C20.5 36.5 23 33 23 29.5Z",
      "M16.5 36 18 29",
    ) +
    lobe(
      "M25 30C23.5 34 25 37.5 28.5 39C32.5 37.5 34.5 34 34 30.5Z",
      "M28.5 37.5 29 31",
    ) +
    p.form(
      "M10 21C13 14 25 10.5 38 11C49 11.5 58 15.5 60.5 21.5C61.5 24.5 59.5 26.5 57 27.5C52 31 44 32 36 31.8C24 31.5 13 28 10 21Z",
      color,
      {
        inner:
          [
            [13, 20],
            [15, 24],
            [17, 17.5],
            [54, 26.5],
          ]
            .map(([x, y]) => p.mark(oval(x, y, 1.1, 0.8), "#e8f2f0", 0.7))
            .join("") +
          p.mark("M36 34Q50 31 62 25V40H36Z", tone(color, 0.45), 0.6),
      },
    ) +
    plate(18) +
    plate(25.5) +
    plate(33) +
    gem(21.5, 21, 2.3, "#e0506a") +
    gem(29, 21, 2.7, "#5fc8f0") +
    gem(36.5, 21, 2.3, "#7fdc8a") +
    p.line(
      "M19.5 15.5Q18 21 19.5 27M27 15.5Q25.5 21 27 27.5M34.5 15.5Q33 21 34.5 27.5",
      "#fff6c8",
      0.9,
      0.8,
    ) +
    p.form("M42 26.5C38 28 35.5 31.5 36 36.5C41 37 45.5 33.5 47 29Z", color, {
      line: 0.9,
      inner: p.line("M38 35 42.5 28.5M41 35.5 45 29.5", fin, 0.9, 0.85),
    }) +
    // The crown.
    p.form(
      "M41.5 11.8 39.5 3.5 44.3 6.8 48 1.2 51.2 7 56.2 4.5 54 13Q47.5 10 41.5 11.8Z",
      fin,
      { ink: gold, line: 0.9 },
    ) +
    p.line("M42 9.8Q48 8.2 54.3 10.8", gold, 0.7, 0.8) +
    gem(48, 6.5, 1.5, "#e0506a") +
    p.mark(oval(39.7, 3.5, 1.1), "#fff6c8") +
    p.mark(oval(48, 1.7, 1.1), "#fff6c8") +
    p.mark(oval(56, 4.6, 1.1), "#fff6c8") +
    p.eye(50.5, 18, 3.4) +
    p.line("M46.8 14.2Q50 13 53.5 15", ink, 1.1) +
    p.blush(48, 24, 1.7) +
    p.line("M60.3 23.5Q57.5 26.5 53.5 25", ink, 1.1) +
    p.mark(star(6, 5, 2), "#fff1b0") +
    p.mark(star(60.5, 34, 2), "#fff1b0")
  );
};

export const LEGENDARY: Record<string, FishDrawing> = {
  "island-turtle": islandTurtle,
  "galaxy-dreamwhale": galaxyDreamwhale,
  "thundercrown-dragonfish": thundercrownDragonfish,
  "crowned-coelacanth": crownedCoelacanth,
};
