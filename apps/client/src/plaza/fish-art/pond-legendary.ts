/** The first pond's Legendary fish (kit.ts). */
import { flame, oval, star, tone, type FishDrawing } from "./kit";

/** Every wish made over the pond is written down its side. */
const starlightSturgeon: FishDrawing = (p, color, fin) => {
  const ink = "#0b1030",
    night = ["#4a5cb0", color, "#141c46"],
    veil = ["#fffbe4", fin, "#e0b860"],
    gold = "#8a6420",
    /** The star plates down its back: x, y, size. */
    plates = [
      [15.4, 16.6, 3],
      [21.4, 12.8, 3.6],
      [28.2, 10.4, 4.2],
      [35.6, 9.8, 3.8],
      [42.2, 11.4, 3],
    ],
    /** Its constellation. */
    wish = [
      [16.6, 23],
      [22, 19.4],
      [27.6, 22],
      [32, 17.4],
      [38, 20],
    ];
  return (
    p.glow(31, 20, 20, "#8fa8ff", 0.4) +
    // Its tail is a comet's.
    p.form(
      "M15 20.4C10.4 14.6 6.6 7.4 1.2 3.4C1.6 8 3 11.4 4.8 14.2C2.6 14.6 1.6 16 1.2 18C3.6 18.8 4.8 20 5.8 21.8C3.6 23 2.4 25.4 2.2 28.6C7.6 29 12 27 15.4 24Z",
      fin,
      {
        ink: gold,
        stops: veil,
        inner: p.line(
          "M5 9 13 20M4.4 17.4 12.4 21.6M5.4 26.6 12.8 23.2",
          "#c8963a",
          0.8,
          0.7,
        ),
      },
    ) +
    p.form("M20 28C19.4 32.4 21.6 36.4 26 38C28 35 29 31.8 29 29Z", fin, {
      ink: gold,
      stops: veil,
      line: 0.8,
    }) +
    plates
      .map(([x, y, r]) =>
        p.form(star(x, y, r * 1.35), fin, {
          ink: gold,
          stops: ["#ffffff", fin],
          line: 0.7,
        }),
      )
      .join("") +
    p.form(
      "M12 22C17 14.4 30 10.8 42 12.8C48 13.8 52.4 15.4 56 15.4C59.4 15.2 61.4 12.6 63 12.8C63.6 16.4 61.6 20.6 57.6 23C52 27.4 42 30 32 30C23 29.8 15.4 27 12 22Z",
      color,
      {
        ink,
        stops: night,
        inner:
          p.glow(24, 20, 10, "#6a7cff", 0.6) +
          p.glow(37, 18, 8, "#a88aff", 0.45) +
          p.mark("M12 25.6C28 27.6 44 26.6 60 19V34H12Z", "#cfd8ff", 0.8) +
          p.line(
            wish.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(""),
            "#cfe0ff",
            0.6,
            0.85,
          ) +
          wish
            .map(([x, y], i) =>
              p.mark(star(x, y, i % 2 ? 2.4 : 1.7), "#fff6c8"),
            )
            .join("") +
          (
            [
              [19, 17],
              [25.4, 16],
              [35.6, 14.8],
              [28.4, 26],
              [40.6, 16.4],
            ] as const
          )
            .map(([x, y]) => p.mark(oval(x, y, 0.55), "#ffffff"))
            .join(""),
      },
    ) +
    p.line("M43.4 15.2Q41 20.6 43.2 26.8", "#8fa0e8", 0.9, 0.8) +
    p.form(
      "M40.4 24.6C38.4 30 33.6 34.2 27.4 35.6C28 30.6 33 24.6 40.4 24.6Z",
      fin,
      {
        ink: gold,
        stops: veil,
        line: 0.9,
        inner: p.line("M30.4 33 38 26.2M34 31.8 39 27.2", "#c8963a", 0.8, 0.7),
      },
    ) +
    p.eye(48.6, 19, 3) +
    p.line("M45.4 15.4Q48.6 14 51.6 16", "#8fa0e8", 1) +
    p.blush(46, 24, 1.6) +
    p.line("M57.4 21.8Q55 24.4 52.4 23.4", ink, 1) +
    // Whiskers with a spark at the end of each.
    p.line(
      "M57 23.2Q57.4 27.4 60.4 29.4M53.6 25.4Q53.4 29.8 55.6 32.6",
      gold,
      1.7,
    ) +
    p.line(
      "M57 23.2Q57.4 27.4 60.4 29.4M53.6 25.4Q53.4 29.8 55.6 32.6",
      fin,
      0.8,
    ) +
    p.mark(star(60.8, 29.8, 1.7), "#fff6c8") +
    p.mark(star(55.8, 33.2, 1.7), "#fff6c8") +
    p.mark(star(53, 6.4, 2.2), "#fff6c8") +
    p.mark(star(11, 33.6, 1.5), "#cfe0ff") +
    p.mark(star(9.6, 5.6, 1.2), "#ffffff")
  );
};

/** Carries the sunrise on its back, and is never late. */
const solarMarlin: FishDrawing = (p, color, fin) => {
  const ink = "#7a3410",
    hot = ["#ff5f24", fin, "#ffc24a"],
    /** The sun in its sail, just over its back. */
    sun = [30, 14.5] as const,
    ray = (deg: number, from: number, to: number, w: number) => {
      const a = (deg * Math.PI) / 180,
        at = (r: number, off: number) =>
          `${(sun[0] + Math.cos(a) * r - Math.sin(a) * off).toFixed(1)} ${(sun[1] - Math.sin(a) * r - Math.cos(a) * off).toFixed(1)}`;
      return p.mark(`M${at(from, -w)}L${at(to, 0)}L${at(from, w)}Z`, "#ffe58f");
    },
    lick = (...a: Parameters<typeof flame>) =>
      p.form(flame(...a), fin, { stops: hot, ink, line: 0.8 });
  return (
    p.glow(30, 14, 14, "#ffd65b", 0.75) +
    // The tail: a crescent that burns at its tips.
    p.form(
      "M14.5 20C10.5 15 5.5 11 1.2 3.2C1.4 9.5 4 16 7 21.5C4.5 27 3.4 32 3.6 37.6C8 32.5 11.5 28 15 25Z",
      fin,
      {
        stops: hot,
        ink,
        inner: p.line(
          "M4 9 12.5 20.5M5.5 32.5 12.5 24M8 21.7H14",
          "#ffd98a",
          1,
          0.85,
        ),
      },
    ) +
    lick(20.5, 28, 23.5, 36.8, 5, 0.3) +
    lick(16.5, 17, 12, 10.5, 4, 0.3) +
    // The sail, with the sun coming up in it.
    p.form(
      "M17.5 18C16.5 11 18.5 4.5 23 1C24.5 2.6 25.8 4 26.6 5.6C28.4 2.8 31.3 1 34.6 0.8C35.4 2.8 35.8 4.6 36 6.4C38.4 4.4 40.8 3.6 43.4 4C41.6 7.8 41.6 12 43 16.5Z",
      fin,
      {
        ink,
        stops: ["#ff5a22", "#ff8a2e", "#ffb53f"],
        inner:
          [22, 46, 68, 90, 112, 134, 158]
            .map((deg, i) => ray(deg, 7.6, i % 2 ? 12.6 : 15, 1.15))
            .join("") +
          p.glow(sun[0], sun[1], 10, "#fff3b0", 0.8) +
          p.mark(oval(sun[0], sun[1], 6.6), "#ffd23f") +
          p.mark(oval(sun[0], sun[1], 5.2), "#fff0a0"),
      },
    ) +
    // The body: gold, its back in the sun, its belly pale.
    p.form(
      "M11.5 22C17 14 31 11.6 42 13.8C47 14.8 51.4 16.8 52.2 19.2C52.6 21.4 49.8 23.8 46.5 25.2C38 28.8 25 30.2 17 27.4C13.8 26.2 12.3 24.2 11.5 22Z",
      color,
      {
        ink,
        stops: ["#ffe27a", color, "#ffae2e"],
        inner:
          p.mark("M12 26.5C24 25 40 26 54 21V34H12Z", "#fff3c4", 0.95) +
          p.line("M15 22.4C25 19.4 32 19.2 38 20.2", "#ff8a2e", 1.5, 0.9) +
          p.line(
            "M23 14.5Q21.4 17 22 19.4M28.5 13.4Q27 16 27.5 18.7M34 13Q32.6 15.6 33 18.6",
            "#ff9a34",
            1.3,
            0.85,
          ) +
          p.mark(star(20.5, 24.4, 1.5), "#ffffff", 0.95) +
          p.mark(star(28.5, 23.4, 1.9), "#ffffff", 0.95) +
          p.mark(oval(24.4, 26.6, 0.6), "#ffb53f") +
          p.mark(oval(33, 26.4, 0.7), "#ffb53f"),
      },
    ) +
    p.line("M39 15.8Q37 20 38.8 25.2", ink, 0.9, 0.75) +
    // The near fin, long as an oar.
    p.form(
      "M37.5 23C35.5 28.4 30.5 33 24 34.6C25 29.8 28.6 25.4 33 23Q35.6 21.8 37.5 23Z",
      fin,
      {
        stops: ["#ffa23c", fin, "#ff5f24"],
        ink,
        line: 0.9,
        inner: p.line("M27 32.4 34.5 24.8M30.5 31 36 25", "#ffd98a", 0.8, 0.8),
      },
    ) +
    // The bill, and the short jaw under it.
    p.form("M49 21.4 54.6 20.9 50.4 23.2Z", fin, { ink, line: 0.8 }) +
    p.form(
      "M48.6 16.2C53 17 58.4 17.8 63.6 18.4C58.4 19.8 54 20.8 49.6 21.2Q51 18.6 48.6 16.2Z",
      fin,
      {
        ink,
        line: 0.9,
        stops: ["#ffb04a", fin],
      },
    ) +
    p.eye(44, 18.4, 3.1) +
    p.line("M40.8 14.8Q44 13.2 47.2 15.2", ink, 1.1) +
    p.blush(42.2, 23.2, 1.6) +
    p.line("M49.6 22.4Q47.8 24.6 45.6 23.6", ink, 1) +
    p.mark(star(52.5, 7, 2.2), "#fff3b0") +
    p.mark(star(11, 5, 1.5), tone(color, 0.5)) +
    p.mark(star(54.5, 32.5, 1.6), "#fff3b0")
  );
};

export const POND_LEGENDARY: Record<string, FishDrawing> = {
  "starlight-sturgeon": starlightSturgeon,
  "solar-marlin": solarMarlin,
};
