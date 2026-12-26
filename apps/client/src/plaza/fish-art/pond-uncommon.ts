/** The first pond's Uncommon fish (kit.ts). */
import {
  flame,
  oval,
  scallop,
  star,
  tone,
  tube,
  type FishDrawing,
} from "./kit";

/** Please don't pet it. */
const zapEel: FishDrawing = (p, color, fin) => {
  const ink = "#6a4c0c",
    bolt = (d: string) =>
      p.line(d, "#fff6b0", 2.4, 0.45) + p.line(d, "#ffffff", 1);
  return (
    p.glow(28, 20, 19, "#ffe25a", 0.3) +
    // A crest of sparks down its back.
    (
      [
        [6, 12, 1.6, 5],
        [11.5, 10, 9.6, 2],
        [17.5, 12, 18.6, 4],
        [23.5, 18, 26, 9.5],
        [30, 22, 33, 13],
        [36.5, 19.5, 36.6, 10.4],
        [42, 14, 40, 5],
      ] as const
    )
      .map(([x, y, tx, ty]) =>
        p.form(flame(x, y, tx, ty, 5, 0), fin, { ink, line: 0.8 }),
      )
      .join("") +
    p.form(
      tube([
        [5.4, 34.6, 0.3],
        [2.8, 26, 4],
        [4.6, 17, 7],
        [12, 12.5, 8.8],
        [19, 17, 10],
        [25, 26, 11],
        [34, 28.4, 11.6],
        [41, 22, 12],
        [48, 17.6, 12],
      ]),
      color,
      {
        ink,
        inner:
          p.line(
            "M5 30C3 20 9 15 14.6 17.4C19 20 20 31 30 33C39 34 43 27 50 23",
            "#fffbe0",
            3.6,
            0.8,
          ) +
          p.line(
            "M5 24 6 18.6 9 18.4 10.4 13 14.6 14.4 16.4 16.6 19.6 16 20.8 21.4 24 21.4 25.6 26 30 25 32.4 27.6 35.6 24 39 24.4 40.6 19.8 44 19.6",
            "#ff9a2e",
            1.7,
          ),
      },
    ) +
    p.form(
      "M44 12.4C49.6 8.6 58.4 10.4 61.6 16C63 20.8 58.6 24.8 52 25.2C48 25.4 45 24.4 43.2 22.6Q41 17.4 44 12.4Z",
      color,
      { ink, inner: p.mark("M43 22.4Q54 23.8 63 19V29H43Z", "#fffbe0", 0.85) },
    ) +
    p.form(
      "M42 24.5C41.6 29.4 38.6 32.6 34.6 33.2C34 29.4 36.8 25.2 42 24.5Z",
      fin,
      { ink, line: 0.8 },
    ) +
    p.eye(52.8, 16.2, 3.4) +
    p.line("M49 12.6 55.6 12.2", ink, 1.1) +
    p.blush(49, 21.2, 1.6) +
    p.line("M61 19.6Q58.4 22.6 54.8 21.4", ink, 1) +
    p.mark("M58.4 21 58.8 23 60 20.2Z", "#ffffff") +
    bolt("M52 5.6 54.4 3.6 54.6 6.2 57.4 3.8") +
    bolt("M13 26 11 28.6 13.8 29.2 11.8 32.4") +
    bolt("M47 31 49.6 32.4 49 34.8 52 36")
  );
};

/** The whole pond bows when it goes by. It hasn't noticed. */
const sunscaleKoi: FishDrawing = (p, color, fin) => {
  const ink = "#8a4a1c",
    veil = ["#fff6dc", "#ffcf8a", fin],
    patch = (d: string) =>
      p.mark(d, fin) + p.line(d, tone(fin, 0.35), 0.5, 0.6);
  return (
    p.glow(34, 20, 19, "#ffe58f", 0.3) +
    // Long fins, like sleeves.
    p.form(
      "M16 21C12.5 13.5 9 7 2.6 4.4C1 9 2.4 13.6 5.4 16.6C2.2 18.4 1 22 2 25.4C1.6 30 3 34.4 6.6 36.8C11.6 34 14.6 28 16.4 23Z",
      fin,
      {
        ink,
        stops: veil,
        inner: p.line(
          "M4.8 8.4 14 20.2M4 21.6 13.4 21.8M7 33 14 23.8",
          ink,
          0.6,
          0.5,
        ),
      },
    ) +
    p.form(
      "M22 13.4C21.4 7.6 26 2.4 33.4 1C40 0.8 44.6 3 46.8 6.4C43.4 7.4 42 9.6 42.4 12.6Z",
      fin,
      {
        ink,
        stops: veil,
        inner: p.line(
          "M28 11.6 30 4.6M33.5 11 36 3.4M38.6 11.4 41.4 5",
          ink,
          0.6,
          0.5,
        ),
      },
    ) +
    p.form("M22 30C19.4 33.4 19.6 37 21.6 39C26 38.4 29.6 35.4 31 31.6Z", fin, {
      ink,
      stops: veil,
      line: 0.8,
    }) +
    p.form(
      "M13 21.8C17 11.6 31 7.6 44 10C53.6 12 60.4 17 60 22C58.6 28.4 49.4 32.8 37.6 33.2C25.6 33.4 16.6 29.6 13 21.8Z",
      color,
      {
        ink,
        stops: ["#fffdf0", color, "#f2cf92"],
        inner:
          patch(
            "M15 14C21 9 30 8.6 33 13C34 17 29.6 21 24.4 20.4C20.4 20 17.4 22 13 20Z",
          ) +
          patch(
            "M29 26C32.6 22.6 38.6 23 40 26.4C40.6 30 36 32.4 31.6 31.4C28.6 30.6 27.4 28 29 26Z",
          ) +
          [17, 21.6, 26.2, 30.8, 35.4, 40]
            .map((x) =>
              p.line(
                `M${x} 13.4q2.8 2.4 0 4.8M${x + 2.3} 18.2q2.8 2.4 0 4.8M${x} 23q2.8 2.4 0 4.8`,
                "#d8943a",
                0.6,
                0.6,
              ),
            )
            .join(""),
      },
    ) +
    p.line("M43.6 13Q40.6 20.6 43.4 29", ink, 0.9, 0.65) +
    // A sun on its brow.
    p.mark(scallop(46.4, 12.8, 2.5, 2.1, 9, 0.6), "#ffd23f") +
    p.mark(oval(46.4, 12.8, 1.9, 1.6), "#ff6a2e") +
    p.form(
      "M41 25.4C39.6 31.4 34.4 36 27.4 37C27.8 31.8 33.4 25.4 41 25.4Z",
      fin,
      {
        ink,
        stops: veil,
        line: 0.9,
        inner: p.line("M30.6 34.4 38.4 27M34.4 33.4 39.6 28", ink, 0.6, 0.5),
      },
    ) +
    p.eye(51.4, 18.6, 3.2) +
    p.blush(48.4, 24.2, 1.7) +
    p.line("M59.4 23.4Q57 25.8 54.2 24.6", ink, 1) +
    p.line("M57.4 25.8Q58.6 28.8 61.6 29", ink, 1.7) +
    p.line("M57.4 25.8Q58.6 28.8 61.6 29", fin, 0.8) +
    p.mark(star(56, 7.4, 1.9), "#ffe58f") +
    p.mark(star(9.4, 4.6, 1.2), "#ffe58f")
  );
};

/** Purrs. Nobody has worked out how. */
const gloomCatfish: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.66),
    whisker = (d: string) => p.line(d, ink, 2.2) + p.line(d, fin, 1.1);
  return (
    // A tail with a curl to it, as a cat's.
    p.form(
      tube([
        [17, 23, 9],
        [10, 25, 6.6],
        [4.4, 21, 5.4],
        [3.6, 14, 4.8],
        [8, 9.6, 3.6],
        [11.4, 11.6, 1.6],
      ]),
      color,
      {
        inner: p.line(
          "M9 28 9.8 21M1 21.4 7 19.4M1 13.4 6.6 14.6",
          fin,
          1.5,
          0.75,
        ),
      },
    ) +
    p.form("M22 16C22.6 9.6 27 5.8 32.4 5.6C32 8.6 33 11 35 13.6Z", fin, {
      ink,
      line: 0.8,
      inner: p.line("M27 13.6 29.4 7.6", ink, 0.6, 0.5),
    }) +
    p.form(
      "M21 29.6C21.4 33.6 24.6 36.8 29.4 37C30.4 34.6 31 32.6 31.2 30.6Z",
      fin,
      { ink, line: 0.8 },
    ) +
    // Two fins that would be ears on anybody else.
    p.form("M52 11.4 57.6 4.4 59 14.6Z", color, {
      line: 0.9,
      inner: p.mark("M54.4 11.4 57 7.4 57.6 13Z", "#ff9ad0", 0.7),
    }) +
    p.form(
      "M12 22.6C17 13.4 31 10 45 11C55 11.8 62 16.4 61.6 22C60.4 28.4 50.6 32.6 38.6 32.8C26.6 32.8 17 29.6 12 22.6Z",
      color,
      {
        inner:
          p.mark("M12 27.6C28 27 46 30.4 62 24.4V37H12Z", "#b9a6dc", 0.7) +
          p.mark(oval(20, 20.4, 1.9, 1.5), fin) +
          p.mark(oval(26.4, 16.2, 2.4, 1.8), fin) +
          p.mark(oval(28, 23.4, 1.6, 1.3), fin) +
          p.mark(oval(34, 19, 1.8, 1.4), fin) +
          p.mark(oval(36.6, 14, 1.2, 0.9), fin),
      },
    ) +
    p.form("M42.4 13 44 3.4 51.4 10.6Q47 13 42.4 13Z", color, {
      line: 0.9,
      inner: p.mark("M45 11.4 45.8 6.6 49 10Z", "#ff9ad0", 0.7),
    }) +
    p.form(
      "M40.4 26C38.6 30.8 34 33.4 29.6 32.6C30.4 28.8 34.8 25.2 40.4 26Z",
      fin,
      { ink, line: 0.8 },
    ) +
    p.eye(48, 18.8, 3.2) +
    p.eye(56.6, 18, 2.8) +
    p.mark(oval(48.5, 18.9, 0.7, 2), "#c9a8ff") +
    p.mark(oval(57, 18.1, 0.6, 1.8), "#c9a8ff") +
    p.mark("M52.2 21.8H55.2L53.7 23.4Z", "#ff9ad0") +
    p.line("M50.8 24.4Q52.4 25.8 53.7 23.6Q55 25.6 56.8 24.2", ink, 0.9) +
    p.blush(45, 24, 1.6) +
    whisker("M47.6 25.4Q43 28.6 42.4 34") +
    whisker("M50.8 27.4Q49 31.4 50.8 36.2") +
    whisker("M58.8 25.6Q60.4 29 58.4 33") +
    whisker("M60.4 22.8Q63 24 62.6 27.4")
  );
};

/** Inhaled once, in surprise. Has not let go since. */
const bubblePuffer: FishDrawing = (p, color, fin) => {
  const ink = "#2f6a96",
    spine = (deg: number) => {
      const a = (deg * Math.PI) / 180,
        at = (k: number, by: number) =>
          `${(34 + Math.cos(a + by) * 18.4 * k).toFixed(1)} ${(20.6 - Math.sin(a + by) * 15.4 * k).toFixed(1)}`;
      return p.flat(
        `M${at(0.95, -0.09)}L${at(1.19, 0)}L${at(0.95, 0.09)}Z`,
        "#d8f1ff",
        { ink, line: 0.8 },
      );
    },
    bubble = (x: number, y: number, r: number) =>
      p.flat(oval(x, y, r), "#c4ebff", { ink, line: 0.6, shadow: false }) +
      p.mark(oval(x - r * 0.3, y - r * 0.35, r * 0.32), "#ffffff");
  return (
    p.form(
      "M18 20C12.6 14.6 7.4 12 3 12.8C2.4 16 3.6 18.6 5.8 20.6C3.6 22.8 2.6 25.6 3.4 28.8C8.4 29 13.6 26 18 22Z",
      fin,
      {
        ink,
        low: 0.18,
        inner: p.line(
          "M5.4 15.4 14 20M7 20.8H14M5.8 26.4 14 22",
          ink,
          0.6,
          0.5,
        ),
      },
    ) +
    [28, 52, 76, 100, 124, 148, 212, 236, 260, 284, 308, 332]
      .map(spine)
      .join("") +
    p.form(oval(34, 20.6, 18.4, 15.4), color, {
      ink,
      stops: ["#b4e6ff", color, "#58b4ec"],
      inner:
        p.mark("M14 25C24 23.6 40 27 54 21.4V38H14Z", "#ffffff", 0.88) +
        p.mark(oval(22.4, 15.4, 2.8, 2.3), "#ffffff", 0.9) +
        p.mark(oval(30, 9.8, 2.2, 1.7), "#ffffff", 0.9) +
        p.mark(oval(31.6, 17.6, 1.9, 1.6), "#ffffff", 0.9) +
        p.mark(oval(20.6, 21.6, 1.3, 1.1), "#ffffff", 0.9),
    }) +
    p.form("M34 25.6C31 29.2 26.4 30 23.6 28C25.4 24.6 29.8 23 34 25.6Z", fin, {
      ink,
      low: 0.18,
      line: 0.8,
      inner: p.line("M26 27.6 31.4 26", ink, 0.6, 0.5),
    }) +
    p.eye(40.4, 15.4, 3.8) +
    p.eye(49.6, 14.8, 3) +
    p.blush(37.8, 22, 2.2) +
    p.flat(oval(46.6, 22, 2.2, 2), "#3a78a8", {
      ink,
      line: 0.9,
      shadow: false,
    }) +
    p.mark(oval(46.6, 22.4, 1.1, 0.9), "#1c3a5a") +
    bubble(57, 17, 2.2) +
    bubble(60.4, 10.6, 1.6) +
    bubble(56.8, 5.8, 1.1)
  );
};

/** Older than the dock. Squeaks when it turns. */
const rustTrout: FishDrawing = (p, color, fin) => {
  const ink = "#4a2414",
    rivet = (x: number, y: number) =>
      p.flat(oval(x, y, 0.85), "#ffe0b0", { ink, line: 0.5, shadow: false }),
    seam = (x: number) =>
      p.line(`M${x} 9Q${x - 3} 20 ${x} 33`, ink, 0.9, 0.7) +
      p.line(`M${x + 0.9} 9Q${x - 2.1} 20 ${x + 0.9} 33`, "#ffd9ac", 0.6, 0.6);
  return (
    p.form(
      "M15 20.6 9 14.6 2 7C1.6 12.4 3.4 17.4 5.6 21.6C3.6 25.6 2.2 29.8 2.4 35L9.4 28.4 15 23.4Z",
      fin,
      {
        ink,
        inner:
          p.line(
            "M4 11.6 12.6 20.4M7 21.8H13M4.4 30.8 12.6 23.4",
            ink,
            0.7,
            0.6,
          ) +
          p.mark(oval(5.4, 12, 1.8, 1.2), "#b8562a", 0.7) +
          p.mark(oval(5, 30.6, 1.6, 1.2), "#b8562a", 0.7),
      },
    ) +
    // Its dorsal fin is a cog somebody lost.
    p.form(
      "M22.6 13.6 22 9.6 24.8 8.8 24.6 5.6 28 5.4 28.6 2.4 32.2 2.6 33.2 5.4 36.6 6 36 9 38.8 10.4 37.8 13Z",
      fin,
      {
        ink,
        inner: p.mark(oval(30.4, 11.6, 3.4, 3), "#8a4a28", 0.85),
      },
    ) +
    p.form("M20.6 28.6 21 34.6 26.6 32 27 29.8Z", fin, { ink, line: 0.8 }) +
    p.form("M30.6 30.4 32.4 35.8 37.6 32.4 37.4 30.4Z", fin, {
      ink,
      line: 0.8,
    }) +
    p.form(
      "M12 21.8C17.6 12.6 33 9.4 46 12.2C54.2 14.2 59.8 18.2 59.4 22C57.8 27.6 49 31.2 38 31.6C26.6 31.8 17.2 28.8 12 21.8Z",
      color,
      {
        ink,
        stops: ["#eaa070", color, "#8a4a30"],
        inner:
          p.mark("M12 27C28 26.4 44 28.8 60 23V36H12Z", "#f0c49a", 0.85) +
          p.mark(
            "M15 18C18 14.6 22 15.4 22.4 18C23 20.6 18.6 22.6 16.4 21.6Z",
            "#ff9a4a",
            0.85,
          ) +
          p.mark(
            "M29 13C32.6 11.6 36.6 13.6 36 16.4C35 19 30.4 18.6 29 16.8Z",
            "#ff9a4a",
            0.85,
          ) +
          p.mark(oval(27.4, 23.4, 2.2, 1.6), "#ff9a4a", 0.85) +
          p.mark(oval(37.4, 22.8, 1.5, 1.2), "#ff9a4a", 0.85) +
          p.mark(oval(20.8, 25, 1, 0.8), "#7a3a20", 0.7) +
          p.mark(oval(33.2, 21.2, 0.9, 0.7), "#7a3a20", 0.7) +
          seam(26) +
          seam(40.6),
      },
    ) +
    rivet(23.4, 15.2) +
    rivet(22.4, 20.8) +
    rivet(23.4, 26.6) +
    rivet(42.8, 15.2) +
    rivet(41.8, 21) +
    rivet(42.8, 27) +
    p.form(
      "M38.4 24.4C36 28.8 31.4 30.8 27.8 29.6C28.8 26.2 33.2 23.2 38.4 24.4Z",
      fin,
      {
        ink,
        line: 0.8,
      },
    ) +
    p.eye(50.2, 18.8, 3.3) +
    p.line("M46.4 14.6 53.4 15.6", ink, 1.2) +
    p.blush(47.6, 24.2, 1.6) +
    p.line("M58.6 23.8Q56 24.2 53.2 24.8", ink, 1.1)
  );
};

/** Hugs are by appointment. Bring gloves. */
const thornPuffer: FishDrawing = (p, color, fin) => {
  const ink = "#2c5a24",
    thorn = (deg: number) => {
      const a = (deg * Math.PI) / 180,
        at = (k: number, by: number) =>
          `${(34 + Math.cos(a + by) * 18 * k).toFixed(1)} ${(22 - Math.sin(a + by) * 14.8 * k).toFixed(1)}`;
      return p.flat(
        `M${at(0.95, -0.07)}L${at(1.17, 0)}L${at(0.95, 0.07)}Z`,
        "#fff6d0",
        { ink, line: 0.7 },
      );
    },
    prick = (x: number, y: number) =>
      p.line(
        `M${x - 1.2} ${y - 1}l1.2 1.4 1.2 -1.4M${x} ${y + 0.4}v1.5`,
        "#f6ffd0",
        0.7,
      ),
    petal = (x: number, y: number, tx: number, ty: number) =>
      p.form(flame(x, y, tx, ty, 3.6, 0), "#ff7fb4", {
        ink: "#8a2a5a",
        line: 0.7,
      });
  return (
    // Its tail is a prickly pear's leaf.
    p.form(
      "M18 22C14 17 8.6 13.6 4.4 15.4C1.4 17.4 1.4 26.4 4.6 28.6C9 30.4 14.4 27 18 23.4Z",
      fin,
      {
        ink,
        inner: p.line(
          "M6.4 18.4 13.4 21.6M5.4 22.2H13M6.8 26 13.4 23",
          ink,
          0.7,
          0.55,
        ),
      },
    ) +
    [12, 34, 56, 128, 150, 208, 230, 252, 274, 296, 318, 340]
      .map(thorn)
      .join("") +
    p.form(oval(34, 22, 18, 14.8), color, {
      ink,
      stops: ["#b4ec84", color, "#4f9a44"],
      inner:
        // Ribs, as a cactus has.
        [
          "M34 6C24 11 19.6 17 19.6 22.4C19.6 28 24 34 32 38",
          "M34 6C30 12 28 17 28 22.4C28 28 30 33 33 38",
          "M34 6C38 12 38.8 17 38 22C37.6 28 36.6 33 35 38",
        ]
          .map((d) => p.line(d, tone(color, -0.45), 1.5, 0.7))
          .join("") +
        prick(23.6, 18) +
        prick(23.8, 26.4) +
        prick(32.8, 14) +
        prick(32.6, 22) +
        prick(32.8, 31.4) +
        prick(16.8, 24),
    }) +
    // Always in flower.
    petal(33, 8.6, 25.4, 5.6) +
    petal(35, 8.6, 42.6, 5.6) +
    petal(33.6, 8.2, 29.6, 1.2) +
    petal(34.6, 8.2, 38.6, 1.2) +
    petal(34, 8.6, 34, 0.8) +
    p.flat(oval(34, 7.8, 2, 1.6), "#ffd65b", { ink: "#8a5a14", line: 0.6 }) +
    p.form(
      "M33 27.6C30.4 31.4 26 32.6 22.8 30.8C24.4 27.4 28.8 25.2 33 27.6Z",
      fin,
      { ink, line: 0.8 },
    ) +
    p.eye(41.6, 18.6, 3.5) +
    p.eye(49.6, 18, 2.8) +
    p.line("M38 14.6 44.4 15.8M52 14.4 47.4 15.2", ink, 1.1) +
    p.blush(39.2, 24.8, 1.9) +
    p.line("M43 25.2Q46 23.4 48.8 24.8", ink, 1.1)
  );
};

/** Left itself switched on. */
const glowTetra: FishDrawing = (p, color, fin) => {
  const ink = "#14584e",
    veil = ["#fffbd0", fin, "#d8e86a"];
  return (
    p.glow(33, 20, 20, "#8ffff0", 0.4) +
    p.form(
      "M25 20.4C20 11 12 4.6 4.6 5.4C1.6 7 2 12 4.4 15C2.4 18.4 2.4 23 4.4 26.2C2 29.6 1.8 34 4.8 35.6C12.4 36 20 30.4 25 22.2Z",
      fin,
      {
        ink: "#7a7a24",
        stops: veil,
        inner:
          p.line(
            "M7 9.4 21.6 19.6M6.4 15.6 21 20.6M6 21H21M6.4 26 21 21.8M7 31.4 21.6 22.6",
            "#a8a83a",
            0.7,
            0.75,
          ) +
          p.mark(oval(8.4, 12.4, 1.2), "#5fe0c8", 0.8) +
          p.mark(oval(6.8, 20.8, 1.2), "#5fe0c8", 0.8) +
          p.mark(oval(8.4, 28.8, 1.2), "#5fe0c8", 0.8),
      },
    ) +
    p.form("M33 13C33 7 38 3.4 44 4C42.8 7 43 10 45 12.8Z", fin, {
      ink: "#7a7a24",
      stops: veil,
      line: 0.8,
    }) +
    p.form(
      "M32 28.6C32 33 35.6 36.4 41 36.6C41.6 33.6 42.6 31 43.6 28.8Z",
      fin,
      {
        ink: "#7a7a24",
        stops: veil,
        line: 0.8,
      },
    ) +
    p.form(
      "M22 20.8C27 12.4 39.6 9 50 12C57.6 14.4 62 18.2 61.4 21.8C59.8 27.8 51 31 42 30.8C33.4 30.4 25.6 27 22 20.8Z",
      color,
      {
        ink,
        stops: ["#2fae9c", color, "#c8fff0"],
        inner:
          // The light tube along its side.
          p.line("M25 21.4C32 17 40 16.6 47 18.6", "#e8fff8", 5.4, 0.35) +
          p.line("M25 21.4C32 17 40 16.6 47 18.6", "#fff5a0", 3, 0.95) +
          p.line("M27 20.4C33 17 40 16.8 45.6 18.2", "#ffffff", 1.1) +
          p.mark("M23 27C36 26 50 27.4 62 23V35H23Z", "#ff9a88", 0.85),
      },
    ) +
    p.line("M47.8 14Q45 20.6 47.6 27.8", ink, 0.9, 0.7) +
    p.form(
      "M44.6 24C42.6 28.2 38.6 30.2 35.2 29.2C36.2 26 39.8 23.2 44.6 24Z",
      fin,
      {
        ink: "#7a7a24",
        stops: veil,
        line: 0.8,
      },
    ) +
    p.eye(53, 18.6, 3.3) +
    p.blush(50.4, 23.8, 1.6) +
    p.line("M60.6 23Q58.2 25.4 55.6 24.2", ink, 1) +
    p.mark(star(54.6, 6.4, 2), "#fff5a0") +
    p.mark(star(28.4, 6.6, 1.4), "#c8fff0") +
    p.mark(star(52.6, 34.6, 1.5), "#c8fff0")
  );
};

export const POND_UNCOMMON: Record<string, FishDrawing> = {
  "zap-eel": zapEel,
  "sunscale-koi": sunscaleKoi,
  "gloom-catfish": gloomCatfish,
  "bubble-puffer": bubblePuffer,
  "rust-trout": rustTrout,
  "thorn-puffer": thornPuffer,
  "glow-tetra": glowTetra,
};
