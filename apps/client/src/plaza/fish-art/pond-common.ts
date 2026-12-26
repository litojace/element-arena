/** The first pond's Common fish (kit.ts). */
import {
  flame,
  oval,
  scallop,
  star,
  tone,
  tube,
  type FishDrawing,
} from "./kit";

/** Small, quick, and a little bit on fire. */
const emberMinnow: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    hot = ["#fff0a0", fin, "#ff9a3a"],
    lick = (...a: Parameters<typeof flame>) =>
      p.form(flame(...a), fin, { stops: hot, ink, line: 0.8 });
  return (
    lick(14, 20, 2, 7.5, 7, 0.3) +
    lick(14, 23, 3, 34, 7, -0.3) +
    lick(15, 21.5, 1, 21, 6, 0.1) +
    lick(24, 15, 19.5, 5.5, 6) +
    lick(30, 14, 28, 2.5, 7) +
    lick(36, 14.5, 36.5, 6, 6) +
    lick(29, 28, 24.5, 36, 5.5, -0.3) +
    p.form(
      "M11 21.5C18 12.5 36 9.5 49 14.5C55.5 17 58.5 20 58 22.5C56.5 26.5 49 29.5 39 30.3C27 31 16.5 28 11 21.5Z",
      color,
      {
        inner:
          p.mark("M12 26C28 25 44 27 60 22V34H12Z", "#ffe2b8", 0.9) +
          p.line("M15 21.8C24 17.8 34 17.6 42 19.2", fin, 2.8, 0.95) +
          p.line("M18 20.6C25 17.8 33 17.4 40 18.4", "#fff6d0", 0.9, 0.9),
      },
    ) +
    p.line("M42.5 15.5Q40 21 42.3 27.5", ink, 0.9, 0.7) +
    p.form(
      "M38.5 23.5C36 28 31.5 30.4 27.5 29.6C28.5 26 33 22.8 38.5 23.5Z",
      fin,
      {
        stops: hot,
        ink,
        line: 0.8,
      },
    ) +
    p.eye(49, 19.4, 3.2) +
    p.blush(46.5, 24.4, 1.6) +
    p.line("M57.3 23.4Q55.2 25.6 52.8 24.6", ink, 1) +
    p.mark(oval(8.5, 13, 0.9), "#ffb53f") +
    p.mark(oval(13.5, 7, 0.7), "#ffd65b") +
    p.mark(oval(9.5, 29.5, 0.7), "#ffd65b")
  );
};

/** Brings its own wave wherever it goes. */
const tideGuppy: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65);
  return (
    // The tail: a wave about to break, foam along its edge.
    p.form(
      "M29 20C24 10 14 2.5 5 4.5C1.5 6 1.2 10.5 4 12.2C2 15 2 18 3.8 20C1.8 22.5 2 26 4.2 28C1.5 30.5 2.5 35.5 7 36C16 36.5 25 29.5 29 21.5Z",
      color,
      {
        stops: ["#8fd4ff", color, "#2f86d8"],
        inner:
          p.line(
            "M27 19C21 12 14 8 7 7.5M27 20C20 16.5 12 15 5 16M27 21C20 22.5 12 23.5 5.5 24M27 22C21 27 14 31.5 8 32.5",
            fin,
            1.3,
            0.85,
          ) +
          p.line(
            "M6 4C2 6 2 11 5.5 12.2C2.6 15 2.6 18 5.2 20C2.4 22.5 3 26 5.8 28C2.6 31 4 35.5 8 36",
            "#ffffff",
            2.4,
            0.9,
          ),
      },
    ) +
    p.form("M37 13C37 7.5 42 4 47 5C46 8 46.5 11 48.5 13.5Z", fin, {
      line: 0.8,
      ink,
    }) +
    p.form("M38 27.5C37 32 40 35.5 44.5 36C45 33 46.5 30 48 27.5Z", fin, {
      line: 0.8,
      ink,
    }) +
    p.form(
      "M26.5 20.5C31 12.5 42 9.5 51 12.5C58 14.8 61.8 18.5 61.3 21.8C60 27.5 51.5 30.6 43 30.2C35 29.8 29.5 26 26.5 20.5Z",
      color,
      {
        inner:
          p.mark("M28 25.5C40 24 52 27 62 22.5V34H28Z", "#e2f5ff", 0.9) +
          p.mark(oval(34.5, 18, 2.1, 1.7), fin) +
          p.mark(oval(39.5, 15, 1.5, 1.2), fin) +
          p.mark(oval(39.6, 21, 1.6, 1.3), fin) +
          p.mark(oval(31.6, 21.8, 1.1, 0.9), fin),
      },
    ) +
    p.form(
      "M44.5 23C42.5 27 38.6 29 35.4 28.2C36.2 25 39.6 22.2 44.5 23Z",
      fin,
      {
        line: 0.8,
        ink,
      },
    ) +
    p.eye(52.4, 18.6, 3.4) +
    p.blush(49, 23.8, 1.6) +
    p.line("M60.6 23Q58.4 25.4 55.8 24.4", ink, 1) +
    p.flat(oval(60.5, 9.5, 1.5), "#d8f1ff", { shadow: false, line: 0.5 }) +
    p.flat(oval(56.8, 5.8, 1), "#d8f1ff", { shadow: false, line: 0.5 })
  );
};

/** Hold still at the bottom and nobody will ever know. */
const pebbleCarp: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    stone = (x: number, y: number, rx: number, ry: number, c: string) =>
      p.form(oval(x, y, rx, ry), c, { line: 0.6, shadow: false, ink }),
    greys = ["#c7a878", "#a58058", "#d9c39a", "#93745a", "#b8b0a4"];
  return (
    p.form(
      "M15 21C10.5 14.5 6 10.5 2 8.8C2.5 13.5 4.5 17.5 6.5 21C4.5 25 2.5 29 2 33.5C6.5 31.5 11 27.5 15 22.5Z",
      fin,
      {
        ink,
        inner: p.line(
          "M4 12.5 12.5 20.5M8 21.3H13M4 30 12.5 22.5",
          ink,
          0.6,
          0.6,
        ),
      },
    ) +
    p.form("M20 12C23 5.5 32.5 1.5 43 5C41.5 7.4 41 9.5 41.5 12Z", fin, {
      ink,
      inner: p.line("M27 11 29.5 4.5M32 10.5 34 4M37 11 38 5", ink, 0.6, 0.6),
    }) +
    p.form("M22 31C22.5 35 26 38 30.5 38C31.5 35.5 32 33.5 32 31.5Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.form(
      "M12 21.5C15.5 10.5 29 6.5 42 8.6C52.5 10.4 60 16 60 21.8C59.5 28.5 50 33.6 38 34C25 34.4 15 30 12 21.5Z",
      color,
      {
        inner: p.mark("M12 28C28 27 46 30 62 24V38H12Z", "#f1dfba", 0.9),
      },
    ) +
    // Scales? Pebbles, every one picked by itself.
    [
      [18.5, 19, 3, 2.4, 0],
      [24.5, 15, 3.2, 2.5, 1],
      [31.2, 13, 3.2, 2.3, 2],
      [37.4, 13.6, 2.6, 2.1, 3],
      [24.6, 20.8, 3, 2.5, 4],
      [31, 18.4, 3.1, 2.5, 0],
      [37.2, 18.8, 2.7, 2.3, 1],
      [19, 24.4, 2.6, 2, 3],
      [30.6, 24, 2.9, 2.3, 2],
      [25, 26.4, 2.4, 1.9, 1],
      [36.8, 24, 2.5, 2.1, 4],
    ]
      .map(([x, y, rx, ry, c]) => stone(x, y, rx, ry, greys[c]))
      .join("") +
    p.line("M43.5 12Q40.4 20.5 43.5 29.5", ink, 1, 0.75) +
    p.form("M41 27C38.5 31.6 33.6 33.4 29.8 32C31 28.6 35.4 25.8 41 27Z", fin, {
      line: 0.8,
      ink,
    }) +
    p.eye(50, 18, 3.4) +
    p.blush(47, 23.6, 1.7) +
    p.line("M59.4 23.4Q56.6 25.6 53.6 24.2", ink, 1) +
    p.line("M57 25.6Q58 29 61 29.6M54 26Q54.4 30 57 32", ink, 1.8) +
    p.line("M57 25.6Q58 29 61 29.6M54 26Q54.4 30 57 32", fin, 0.8)
  );
};

/** Wears the reeds it hides in. */
const reedPerch: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    blade = (x: number, y: number, tx: number, ty: number, w = 4.4, s = 0.2) =>
      p.form(flame(x, y, tx, ty, w, s), fin, {
        line: 0.8,
        ink,
        stops: ["#eaffb8", "#a9dc6a"],
      });
  return (
    p.form(
      "M14.5 21C10 15 6 11.5 2 10C2.3 14 4 18 6 21.4C4 25 2.5 28.5 2 32.5C6 31 10.5 27.5 14.5 23Z",
      fin,
      {
        ink,
        inner: p.line(
          "M4 13.5 12 20.5M7 21.6H12.5M4 29.5 12 23",
          ink,
          0.6,
          0.6,
        ),
      },
    ) +
    blade(20, 15, 13.5, 4.5) +
    blade(25.5, 13, 21.5, 1) +
    blade(36, 12.5, 40, 2.5, 4.4, -0.2) +
    blade(40.5, 13.5, 47, 6, 4, -0.2) +
    // One cattail among the blades.
    p.limb("M31 14 30.6 9", "#8fbf5a", 1.1) +
    p.form(
      "M28.6 3.2C28.6 0.6 32.8 0.6 32.8 3.2V8.4C32.8 10.4 28.6 10.4 28.6 8.4Z",
      "#8a5a34",
      { line: 0.8 },
    ) +
    p.form("M27 30C26.5 34 29.5 37.5 34 38C35 35 36 32.5 36.5 30Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.form(
      "M12 21.8C17 12.5 32 9 45 11.8C53.5 13.8 59.4 18 59 22.2C57.5 28 48.5 31.8 37.5 32C26 32.2 16.5 29 12 21.8Z",
      color,
      {
        inner:
          p.mark("M12 27C28 26 44 29 60 23V36H12Z", "#eaf7c4", 0.92) +
          [19.5, 26, 32.5, 38.6]
            .map((x) =>
              p.mark(
                `M${x - 1.7} 8Q${x - 3.4} 19 ${x - 0.4} 28.5Q${x + 2.6} 19 ${x + 2} 8Z`,
                tone(color, -0.42),
                0.8,
              ),
            )
            .join(""),
      },
    ) +
    p.line("M43.6 14.4Q41 21 43.3 28", ink, 0.9, 0.75) +
    p.form("M40 25C37.6 29.4 33 31.4 29.4 30.4C30.4 27 34.8 24 40 25Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.eye(50, 18.6, 3.4) +
    p.blush(47.2, 24, 1.6) +
    p.line("M58.2 23.6Q55.6 26 52.8 24.8", ink, 1)
  );
};

/** Always half a second ahead of itself. */
const voltShiner: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.62),
    blue = tone(fin, -0.6);
  return (
    // Fins cut like lightning.
    p.form(
      "M15 20 8.5 15.5 10.5 13.6 1.4 6 4.6 16 7 16.2 5 21.6 7.4 26.4 5 26.8 2 36 11 28.6 9 26.8 15 23.5Z",
      fin,
      { ink: blue },
    ) +
    p.form("M22 14 24.5 7.5 27.5 9 31.5 1.6 34 7.4 37.6 6 38.5 13Z", fin, {
      ink: blue,
    }) +
    p.form("M24 28 21 33.5 25 33 25.5 37.6 31.5 32.6 33 29Z", fin, {
      ink: blue,
      line: 0.8,
    }) +
    p.form(
      "M12 21.8C18.5 13 33.5 10 46 12.8C54 14.8 59.6 18.4 59.2 22C57.6 26.8 49 30 38 30.4C27 30.6 17.5 28 12 21.8Z",
      color,
      {
        inner:
          p.mark("M12 26.4C28 25.4 44 27.4 60 22.6V34H12Z", "#fffbe0", 0.92) +
          p.line("M15 21.6 23 19.4 25 21.4 33 18.6 35 20.6 42 18.8", fin, 2.3) +
          p.line(
            "M15 21.6 23 19.4 25 21.4 33 18.6 35 20.6 42 18.8",
            "#dff1ff",
            0.7,
          ),
      },
    ) +
    p.line("M43.8 14.8Q41.4 21 43.6 27.2", ink, 0.9, 0.75) +
    p.form("M40.5 24C38 28.2 33.6 30.2 30 29.2C31 26 35.2 23 40.5 24Z", fin, {
      ink: blue,
      line: 0.8,
    }) +
    p.eye(50, 18.8, 3.3) +
    p.line("M46.6 14.8Q50 13.6 53 15.6", ink, 1) +
    p.blush(47.3, 24, 1.6) +
    p.line("M58.4 23.2Q55.8 25.6 53.2 24.4", ink, 1) +
    p.line("M45.5 8 48 5.5M50.5 9.5 53.5 8", "#fff3a0", 1.2)
  );
};

/** Up before the sun, and says so to everybody. */
const dawnDace: FishDrawing = (p, color, fin) => {
  const ink = "#8a4a3a",
    ray = (tx: number, ty: number, x: number, y: number) =>
      p.form(flame(x, y, tx, ty, 4.2, 0), fin, {
        ink,
        line: 0.8,
        stops: ["#fff8d0", "#ffd98a"],
      });
  return (
    p.form(
      "M15 21C10.5 14.5 6.5 10.5 2 9C2.3 14 4.5 18 6.5 21.4C4.5 25 2.6 28.6 2.2 33C6.8 31.4 11 28 15 23Z",
      fin,
      {
        ink,
        stops: ["#fff3b0", "#ffc08a", "#ff9a8a"],
        inner: p.line(
          "M4.4 12.6 12.5 20.4M7.4 21.6H13M4.4 30 12.5 23",
          ink,
          0.6,
          0.55,
        ),
      },
    ) +
    // The day coming up over its back.
    ray(17.5, 6.5, 24, 14) +
    ray(24, 2, 28, 13) +
    ray(32, 0.8, 32.5, 13) +
    ray(40, 2.4, 36.8, 13) +
    p.form(
      "M23.5 15C24 9 28 6.6 31.6 6.6C35.4 6.6 39.4 9 39.6 15Z",
      "#ffd65b",
      {
        ink,
        line: 0.9,
        stops: ["#fff0a0", "#ffc04a"],
      },
    ) +
    p.form("M27 29C27 33 30 36 34.4 36.4C35.2 33.6 35.8 31.4 36 29Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.form(
      "M12 21.8C18 13 33 10 46 12.8C54 14.8 59.4 18.4 59 22C57.4 26.8 49 30.2 38 30.6C27 30.8 17.5 28.2 12 21.8Z",
      color,
      {
        ink,
        stops: ["#ff9f8a", color, "#fff0c0"],
        inner: [18, 23, 28, 33, 38]
          .map((x, i) =>
            p.line(
              `M${x} 15q3 3 0 6M${x + 2.4} 20.4q3 3 0 6`,
              i % 2 ? "#fff6d8" : "#e88a6a",
              0.9,
              0.75,
            ),
          )
          .join(""),
      },
    ) +
    p.line("M43.8 14.8Q41.4 21 43.6 27.4", ink, 0.9, 0.7) +
    p.form("M40.5 24C38 28.2 33.6 30.2 30 29.2C31 26 35.2 23 40.5 24Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.eye(50, 18.8, 3.3) +
    p.blush(47.2, 24, 1.8) +
    p.flat(
      "M53.6 23.4Q56 25 58.2 22.8Q57.8 26.4 55.6 26.3Q53.8 26 53.6 23.4Z",
      "#c04a4a",
      { ink, line: 0.7, shadow: false },
    )
  );
};

/** Comes out when the lamps do, and stays under the bridge. */
const duskLoach: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.62),
    body: [number, number, number][] = [
      [3, 25, 2.5],
      [8, 19.5, 6],
      [15, 18.5, 8.4],
      [23, 23.5, 9.8],
      [32, 26, 10.6],
      [41, 22.5, 11.6],
      [48, 20, 11.6],
    ];
  return (
    // One long ribbon of a fin down its back.
    p.form(
      "M3 24C2.5 15.5 9 9.5 16 10.5C23 11.5 25 17 32 16.5C37 16 40 11 45.5 10.5L48 16C40 18 37 22.5 31 22.5C22 22.5 18 16 11 18C7 19 5 22 3 24Z",
      fin,
      {
        ink,
        line: 0.9,
        inner: p.line(
          "M9 18 8 12.5M15 17 15.5 11M21.5 19.5 23 13.5M28.5 21.5 29 16.5M35.5 20.5 34.5 16M41 17 39.5 12.5",
          ink,
          0.6,
          0.55,
        ),
      },
    ) +
    p.form("M6 24C3 25 1.4 28.4 1.8 32.4C5.4 31.4 8 28.6 8.6 25Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.form(tube(body), color, {
      inner:
        [
          [11.5, 15, 10.5, 24],
          [19, 16.5, 17, 27.5],
          [27, 19.5, 26, 32],
          [35, 19.5, 36, 32],
        ]
          .map(([x, y, tx, ty]) =>
            p.line(`M${x} ${y}L${tx} ${ty}`, tone(color, -0.42), 2.8, 0.75),
          )
          .join("") +
        p.line(
          "M5 26C12 21 18 26 24 28.6C32 32 42 29 58 26",
          "#d8c8f0",
          2.6,
          0.6,
        ),
    }) +
    p.form("M43 26.5C41.5 31 37.8 33.6 34 33.4C34 30 37.6 26.6 43 26.5Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.form(
      "M45 13.4C52 11.4 59.4 14 61.4 19C62 23.6 57.4 27 51 27.2C47.4 27.2 44.8 26.2 43.2 24.6Q41.6 18.4 45 13.4Z",
      color,
      {
        inner:
          p.mark("M43 24.6Q53 25.6 62 21.4V30H43Z", "#d8c8f0", 0.6) +
          // A crescent on its brow.
          p.mark(
            "M48.8 13.6C46.4 14.6 46 17.8 48.2 19.2C46.2 19.4 44.4 17.8 44.8 15.9C45.2 14.2 47 13.2 48.8 13.6Z",
            "#ffe9a8",
          ),
      },
    ) +
    p.eye(53.4, 19, 3.1) +
    // Not quite awake yet.
    p.mark(
      "M50 18.8C50 14.8 56.8 14.8 56.8 18.8Q53.4 17.6 50 18.8Z",
      tone(color, -0.12),
    ) +
    p.line("M49.9 18.9Q53.4 17.6 56.9 18.9", ink, 1) +
    p.blush(49.6, 23.4, 1.5) +
    p.line("M60.6 22.2Q58.4 24.8 55.4 23.8", ink, 1) +
    p.line("M58 25.4Q59 29 62 29.4M54.6 26.6Q55 30.4 57.6 32", ink, 1.7) +
    p.line("M58 25.4Q59 29 62 29.4M54.6 26.6Q55 30.4 57.6 32", fin, 0.8)
  );
};

/** Quick as the dream you had just now. What was it? */
const dreamDarter: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.62),
    curl = (x: number, y: number, r: number) =>
      p.line(
        `M${x + r} ${y}A${r} ${r} 0 1 0 ${x} ${y + r}A${r * 0.6} ${r * 0.6} 0 1 0 ${x - r * 0.5} ${y - r * 0.1}`,
        fin,
        1.2,
      );
  return (
    p.form(
      "M15 21C11.5 13 7 8.5 3 9.5C1 12 2.6 15 5.4 16.4C2.4 17.4 1.4 20.4 3.4 22.4C1.4 24.8 2.6 27.8 5.6 28C3 30 3.4 33.4 6.4 33.8C10.4 33.4 13.4 28.6 15 23Z",
      fin,
      {
        ink,
        inner: p.line(
          "M6 12.5 12.6 20.4M6 22.2H12M7.5 30.5 12.6 23.6",
          ink,
          0.6,
          0.5,
        ),
      },
    ) +
    // Three spines, gone soft as cloud.
    p.form(scallop(22.5, 9.5, 3.4, 5, 9, 0.9), fin, { ink, line: 0.8 }) +
    p.form(scallop(30, 7.6, 3.8, 5.6, 9, 1), fin, { ink, line: 0.8 }) +
    p.form(scallop(37.6, 9.2, 3.2, 4.6, 9, 0.9), fin, { ink, line: 0.8 }) +
    p.form("M27 29.5C26.5 33.6 29.6 37 34 37.4C35 34.6 36 32 36.4 29.8Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.form(
      "M12 21.8C17 12.4 32 9 45 11.8C53.5 13.8 59.4 18 59 22.2C57.5 27.6 48.5 31.4 37.5 31.8C26 32 16.5 29 12 21.8Z",
      color,
      {
        stops: ["#ffb8f0", color, "#b06ad0"],
        inner:
          p.mark("M12 27.4C28 26.4 44 29 60 23.4V36H12Z", "#ffe9fb", 0.85) +
          curl(20.5, 20.5, 2.6) +
          curl(29, 17.4, 3) +
          curl(37, 21.4, 2.6),
      },
    ) +
    p.line("M43.6 14.4Q41 21 43.3 28", ink, 0.9, 0.65) +
    p.form("M40 25C37.6 29.4 33 31.4 29.4 30.4C30.4 27 34.8 24 40 25Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.eye(50, 18.8, 3.5) +
    p.mark(star(50.3, 19, 1.9), "#ffd0f4") +
    p.blush(47, 24.4, 1.7) +
    p.line("M58.2 23.6Q55.8 26 53 24.8", ink, 1) +
    p.mark(star(54.5, 7, 1.8), "#fff1b0") +
    p.mark(star(47.5, 4.6, 1.1), "#ffffff")
  );
};

export const POND_COMMON: Record<string, FishDrawing> = {
  "ember-minnow": emberMinnow,
  "tide-guppy": tideGuppy,
  "pebble-carp": pebbleCarp,
  "reed-perch": reedPerch,
  "volt-shiner": voltShiner,
  "dawn-dace": dawnDace,
  "dusk-loach": duskLoach,
  "dream-darter": dreamDarter,
};
