/** The first pond's Rare fish (kit.ts). */
import { oval, star, tone, tube, type FishDrawing } from "./kit";

/** Already knows what you are going to say. Swishes anyway. */
const mindfinBetta: FishDrawing = (p, color, fin) => {
  const ink = "#5a1c6a",
    veil = ["#e8b8ff", fin, "#7a3fd0"],
    /** An eye in its fins. It is only a pattern. Probably. */
    seer = (x: number, y: number, r: number) =>
      p.mark(oval(x, y, r * 1.5, r), "#ffe9ff", 0.95) +
      p.mark(oval(x, y, r * 0.75), "#ff6fae") +
      p.mark(oval(x, y, r * 0.35), "#3a1050");
  return (
    p.glow(22, 20, 19, "#c47dff", 0.35) +
    // The tail, wide as a curtain.
    p.form(
      "M31 20C26 10 19 1.6 8 1.8C9 4.4 8.4 6 6.4 7.2C2.6 8.4 1 11.4 1.6 14.6C4 15.8 4.4 17.8 3 20C4.6 22.4 4.2 24.6 1.8 26C1.4 30 3.4 32.4 7 33.2C9 34.6 9.4 36.4 8.8 38.4C19.4 38 26.4 30 31 22Z",
      fin,
      {
        ink,
        stops: veil,
        inner:
          p.line(
            "M28 18.6C22 11 16 6.6 10.6 4.4M28 19.6C20 14 12 11.4 5 11M28 20.6H6M28 21.6C20 26.6 12 29 5 29.4M28 22.6C22 29.6 16 33.8 11 36",
            "#f4d8ff",
            0.8,
            0.7,
          ) +
          seer(10.6, 14.8, 2) +
          seer(11, 26, 2),
      },
    ) +
    p.form(
      "M32 14C27.6 8 28 2.6 32 0.9C38.6 0.8 46 3.6 49.4 9.6C48.6 11.4 48.4 12.8 48.6 14.4Z",
      fin,
      {
        ink,
        stops: veil,
        inner:
          p.line(
            "M35 12.6 32.6 3.6M39.6 12 38 3.2M44 12.4 43.4 5.6",
            "#f4d8ff",
            0.8,
            0.7,
          ) + seer(36.4, 7, 1.5),
      },
    ) +
    p.form(
      "M31 26C25.6 31.4 25.4 36.4 28.4 39C35.6 38.8 42 35 45.4 27.6Z",
      fin,
      {
        ink,
        stops: veil,
        inner: p.line(
          "M33.6 28 30 36.6M37.6 28.6 35.4 36.4M41.6 28.4 40.6 33.4",
          "#f4d8ff",
          0.8,
          0.7,
        ),
      },
    ) +
    p.form(
      "M27.4 20.6C31.4 13.4 42.4 10.4 51 12.8C58 14.8 62 18.2 61.4 21.6C60 27 51.4 30 43 29.6C35.6 29.2 30.4 26 27.4 20.6Z",
      color,
      {
        ink,
        stops: ["#ffb0d4", color, "#c8408a"],
        inner: [32, 36, 40, 44]
          .map((x) =>
            p.line(
              `M${x} 13.8q2.6 2.2 0 4.4q2.6 2.2 0 4.4q2.6 2.2 0 4.4`,
              "#ffe0f0",
              0.8,
              0.7,
            ),
          )
          .join(""),
      },
    ) +
    // Long feelers, always in the way of its lunch.
    p.form(
      "M46.4 26C46.4 30.6 44.4 35 40.4 38.4C44.8 37.8 49 33.4 50 27Z",
      fin,
      { ink, stops: veil, line: 0.8 },
    ) +
    p.form(
      "M43.6 22.6C40.8 27 36.4 28.4 32.6 26.8C34.4 23.4 38.8 20.8 43.6 22.6Z",
      fin,
      {
        ink,
        stops: veil,
        line: 0.8,
      },
    ) +
    p.eye(52.6, 18.8, 3.2) +
    p.line("M49.4 15.4Q52.6 14.2 55.4 16", ink, 1) +
    p.flat("M56.2 13 58 15 56.6 17.2 54.8 14.8Z", "#c47dff", {
      ink,
      line: 0.6,
      shadow: false,
    }) +
    p.mark("M56.2 13.6 57 14.8 55.6 14.8Z", "#ffffff") +
    p.blush(50, 24, 1.6) +
    p.line("M60.6 23Q58.2 25.2 55.6 24", ink, 1) +
    p.mark(star(57.6, 6.4, 2), "#ffd0f4") +
    p.mark(star(56, 33.4, 1.5), "#ffd0f4")
  );
};

/** Good at everything. Humble about most of it. */
const auraAngelfish: FishDrawing = (p, color, fin) => {
  const ink = "#2a6a8a",
    feather = (d: string, veins: string) =>
      p.form(d, fin, {
        ink,
        stops: ["#ffffff", fin, "#a8def0"],
        inner: p.line(veins, "#7fc4dc", 0.8, 0.8),
      });
  return (
    p.glow(34, 20, 20, "#c4f6ff", 0.45) +
    feather(
      "M20 20.4C15.6 14.6 11 10.6 5.4 9C6.4 11.8 6.2 13.6 4.6 15C7 16.4 8 18.4 8 20.6C8 22.8 7 24.8 4.6 26.2C6.2 27.6 6.4 29.4 5.4 32.2C11 30.6 15.6 26.6 20 22Z",
      "M8.6 12 17.4 20M10 20.8H17.6M8.6 29.2 17.4 22",
    ) +
    // Its tall fins: a pair of wings, one up and one down.
    feather(
      "M27 14.6C22 11.6 17.4 6 15.4 0.8C18.6 2.4 20.6 2.6 22.4 1.8C24 4 26 4.6 28.4 3.8C30 6 32.6 7 35.4 6.2C38.6 8 41.4 10 43 12.6Z",
      "M18.6 3.6C22 8.6 26.4 11.6 31 13M24 4.4C27.4 8.4 31.4 10.8 36 12M30.6 6.6C33.4 9 36.4 10.6 40 11.6",
    ) +
    feather(
      "M27 26.8C22 29.8 17.4 34.8 15.4 39.4C18.6 38 20.6 37.8 22.4 38.6C24 36.6 26 36 28.4 36.8C30 34.6 32.6 33.6 35.4 34.4C38.6 32.8 41.4 31 43 28.6Z",
      "M18.6 36.8C22 32.4 26.4 29.6 31 28.2M24 36.2C27.4 32.4 31.4 30.4 36 29.2M30.6 34C33.4 31.8 36.4 30.4 40 29.6",
    ) +
    p.form(
      "M17.6 21C19.6 11.4 29.6 7.6 40 9C50.4 10.6 58.8 15.6 59 21C58.8 26.4 50.4 31.4 40 32.6C29.6 33.6 19.6 30.4 17.6 21Z",
      color,
      {
        ink,
        stops: ["#d8faff", color, "#4fb8dc"],
        inner:
          [
            [25, 2],
            [32.4, 2.6],
            [39.4, 2.2],
          ]
            .map(([x, w]) =>
              p.line(
                `M${x + 1.4} 6Q${x - 2.4} 21 ${x + 1.4} 36`,
                "#2f86b0",
                w,
                0.6,
              ),
            )
            .join("") + p.mark("M40 34Q52 31 60 23V36H40Z", "#ffffff", 0.5),
      },
    ) +
    p.form(
      "M42.6 23.4C39.8 28 34.8 29.6 30.6 28C32.4 24.2 37.2 21.6 42.6 23.4Z",
      fin,
      {
        ink,
        line: 0.8,
        inner: p.line("M33.6 27 40 24.4", "#7fc4dc", 0.8, 0.8),
      },
    ) +
    // Its halo floats clear of everything.
    p.glow(51, 6, 7, "#fff3b0", 0.55) +
    `<ellipse cx="51" cy="6" rx="6" ry="2" fill="none" stroke="#a8862e" stroke-width="2.2"/><ellipse cx="51" cy="6" rx="6" ry="2" fill="none" stroke="#fff0a0" stroke-width="1.1"/>` +
    p.eye(49, 18.4, 3.4) +
    p.line("M45.6 14.6Q49 13 52.4 15", ink, 1) +
    p.blush(46.4, 24.2, 1.8) +
    p.line("M58 23Q55.8 25.4 53 24.2", ink, 1) +
    p.mark(star(61, 11.4, 1.5), "#ffffff") +
    p.mark(star(57, 34.4, 1.8), "#ffffff") +
    p.mark(star(9.4, 4.4, 1.5), "#ffffff")
  );
};

/** Carries a moon of its own, for the nights there isn't one. */
const moonLanternfish: FishDrawing = (p, color, fin) => {
  const ink = "#0c1230",
    skin = ["#5a6ab8", color, "#1c2450"];
  return (
    p.glow(57, 8, 8, "#fff3b0", 0.85) +
    p.form(
      "M16 24C11.6 18.4 7.6 15.4 2.4 14.4C2.6 18 3.8 21 5.6 23.8C3.6 26.6 2.4 30 2.4 33.6C7.6 32.6 12 29.6 16 26Z",
      fin,
      {
        ink: "#7a5c1c",
        inner: p.line(
          "M5 17.6 13.4 23.8M8 24.4H13.6M5 30.4 13.4 25.8",
          "#b8903a",
          0.8,
          0.7,
        ),
      },
    ) +
    p.form("M20 15.6C20.6 10 24 6.4 29 5.6C29.6 8.4 31 10.8 33.4 13Z", fin, {
      ink: "#7a5c1c",
      line: 0.8,
      inner: p.line(
        "M24.4 13.4 27.2 7.8M28.4 12.6 28.8 8.4",
        "#b8903a",
        0.8,
        0.7,
      ),
    }) +
    p.form("M23 33.4C23.4 36.4 26 38.8 30 39C31 37.4 31.4 36 31.6 34.6Z", fin, {
      ink: "#7a5c1c",
      line: 0.8,
    }) +
    // The rod its moon hangs from.
    p.limb("M41 12.6C42.4 5.4 48 1.8 53 3.6", color, 1.5, ink) +
    p.form(
      "M12.6 24.4C14 14.4 26 8.8 39 9.4C51 10 60 15.4 60.4 22.6C60 31 49.4 36.4 37 36.6C24.4 36.6 14.4 32.4 12.6 24.4Z",
      color,
      {
        ink,
        stops: skin,
        inner:
          p.glow(56, 12, 12, "#fff3b0", 0.5) +
          p.mark("M12 30C28 33 40 33 50 29.6V40H12Z", "#7a88cc", 0.5) +
          p.mark(star(20.6, 20.4, 2.4), fin) +
          p.mark(star(28.4, 15.4, 1.8), fin) +
          p.mark(star(28.6, 27.6, 1.8), fin) +
          [
            [25, 23.4],
            [33.4, 19.4],
            [18.4, 27.4],
            [22.6, 15.4],
            [34.8, 25.4],
            [32, 31.4],
          ]
            .map(([x, y]) => p.mark(oval(x, y, 0.7), "#ffffff", 0.9))
            .join(""),
      },
    ) +
    // A very large smile, with very small teeth.
    p.form(
      "M39.4 27.4C46 30.6 54.6 28.8 60 23.4C60.4 30.4 53.8 35 47 34.4C43 33.8 40.2 31.2 39.4 27.4Z",
      "#141a40",
      { ink, line: 1, shadow: false },
    ) +
    [
      [42.4, 28.6],
      [46.2, 29.4],
      [50.2, 29],
      [54, 27.4],
    ]
      .map(([x, y]) =>
        p.mark(
          `M${x - 1.2} ${y}L${x + 1.3} ${y - 0.1}L${x + 0.1} ${y + 2.3}Z`,
          "#ffffff",
        ),
      )
      .join("") +
    p.mark(
      "M45 34 46.4 31.6 47.6 34.2ZM50.4 33.8 51.6 31.2 53 33Z",
      "#ffffff",
    ) +
    p.form(
      "M36.4 26.6C33.4 30.6 29 31.6 25.4 29.8C27.4 26.4 31.8 24.6 36.4 26.6Z",
      fin,
      {
        ink: "#7a5c1c",
        line: 0.8,
      },
    ) +
    p.eye(46.6, 19.2, 4.4) +
    p.blush(39.6, 23.6, 1.9) +
    // The moon.
    p.form(
      "M56.4 3.6C52.8 4.4 51.6 8.8 54 11.6C56.6 14 60.8 13.2 62 10C58.8 11 55.6 8 56.4 3.6Z",
      fin,
      {
        ink: "#8a6a1c",
        stops: ["#fffbe0", "#ffe58f"],
        line: 0.9,
      },
    ) +
    p.mark(star(61, 5, 1.4), "#ffffff") +
    p.mark(star(9.6, 8, 1.6), fin)
  );
};

/** Flies, but only under water, and only when nobody is looking. */
const tidalRay: FishDrawing = (p, color, fin) => {
  const ink = "#143f6a",
    wave = ["#8fd0f4", color, "#22609c"];
  return (
    p.form(
      tube([
        [22, 23, 4.4],
        [14, 25.6, 2.8],
        [7.6, 23.4, 1.9],
        [1.6, 26.6, 0.4],
      ]),
      color,
      { ink, stops: wave, line: 0.8 },
    ) +
    // The far wing curls over like a wave.
    p.form(
      "M47 16.6C44 9 36 2.6 25.6 1.4C20.4 1 16.6 3 15.8 6.2C15.4 8.8 17.4 10.6 19.6 9.8C18.8 8.4 19.8 7 21.8 7.4C26.4 8.6 25.4 15 20.6 21.4Z",
      color,
      {
        ink,
        stops: wave,
        inner:
          p.line(
            "M46 14C40 7 33 3.4 25 3C20.4 2.8 17.4 4.6 17.2 7",
            "#ffffff",
            2.2,
            0.85,
          ) + p.line("M42 15.4C37 10.4 31 8 26 8", fin, 1, 0.7),
      },
    ) +
    // The near one is on its way down.
    p.form(
      "M46 28.6C42.6 34 35 38.4 26 38.8C21.6 38.8 18.6 37 18.4 34.4C18.4 32.4 20.2 31.4 21.8 32.2C25 31.4 24.6 27.8 20.6 23.4Z",
      color,
      {
        ink,
        stops: wave,
        inner:
          p.line(
            "M45 30.8C39.6 35.4 33 37.6 26 37.4C22.4 37.2 20 36 19.8 34",
            "#ffffff",
            2,
            0.85,
          ) + p.line("M41 30.6C37 33 32 34 27.6 33.6", fin, 1, 0.7),
      },
    ) +
    p.form(
      "M18.4 22.8C23 15.4 34 11.4 45.4 12.8C54.6 14 61 18.4 61 22.8C60.8 27.4 54.4 31.4 45.4 32.2C34 32.8 23 29.6 18.4 22.8Z",
      color,
      {
        ink,
        stops: ["#7cc4f0", color, "#e2f5ff"],
        inner:
          p.mark(oval(27, 20.6, 2.2, 1.5), fin) +
          p.mark(oval(33, 17, 2.6, 1.7), fin) +
          p.mark(oval(34.6, 23.4, 1.8, 1.3), fin) +
          p.mark(oval(40.2, 19.4, 1.5, 1.1), fin) +
          p.line(
            "M41 27.4Q42.6 29 41.6 31M44.4 27.6Q46 29.2 45 31.2",
            ink,
            0.8,
            0.6,
          ),
      },
    ) +
    // Two little scoops, for scooping.
    p.form(
      "M57 16.8C59.4 15 61.8 14.8 63 16.2C62.8 18.6 61.4 20.2 59.4 20.8Z",
      color,
      { ink, line: 0.9 },
    ) +
    p.form(
      "M58 27.6C60.2 28.6 62.4 28.2 63 26.4C62.6 24.4 61.2 23.4 59.4 23.6Z",
      color,
      { ink, line: 0.9 },
    ) +
    p.eye(51, 19.4, 3.3) +
    p.blush(47.6, 24.6, 1.8) +
    p.line("M59 24.8Q56 27.6 52.4 26", ink, 1) +
    p.flat(oval(11.6, 11.4, 1.6), "#d8f1ff", {
      ink,
      line: 0.5,
      shadow: false,
    }) +
    p.flat(oval(8, 16, 1), "#d8f1ff", { ink, line: 0.5, shadow: false })
  );
};

/** The weather is not its fault. The weather is it. */
const stormRay: FishDrawing = (p, color, fin) => {
  const ink = "#0e1438",
    sky = ["#6a78cc", color, "#1c2456"],
    bolt = (d: string) =>
      p.line(d, "#7a5c10", 2.8) +
      p.line(d, fin, 1.7) +
      p.line(d, "#ffffff", 0.6);
  return (
    p.glow(32, 21, 19, fin, 0.28) +
    // Its tail is where the thunder comes from.
    p.form(
      "M22 20.4 14.4 18.4 15.6 21.6 8 18.6 9.6 22.4 1.4 21.4 9.4 26.6 8.4 23.8 16.4 26.6 15.2 23.8 22 25Z",
      fin,
      {
        ink: "#7a5c10",
        line: 0.8,
      },
    ) +
    // Wings with torn edges, like a cloud front.
    p.form(
      "M50 15.6C46.4 9.4 39 3.4 27.4 0.8L29.4 5 21.6 4 24.6 8.4 17.4 9.4 22 13 17.6 17 24 21Z",
      color,
      {
        ink,
        stops: sky,
        inner:
          p.line("M46 13.4C41 8 35 4.4 29 2.6", "#a8b4f0", 1.6, 0.8) +
          bolt("M41 13.4 36.4 9 34.8 11.4 29.4 6.8"),
      },
    ) +
    p.form(
      "M50 28.4C46.4 33.6 39 38 27.4 39.2L29.4 35.8 21.6 36.6 24.6 32.6 17.4 31.6 22 28.4 18 25.6 24 22.4Z",
      color,
      {
        ink,
        stops: sky,
        inner: bolt("M41 30.4 36.4 33.4 34.8 31.2 29.4 34.4"),
      },
    ) +
    p.form(
      "M19.6 22.2C24 14.6 35 10.8 46 12.4C55 13.8 61.4 17.8 61.6 22C61.4 26.4 55 30.6 46 31.6C35 32.6 24 29.6 19.6 22.2Z",
      color,
      {
        ink,
        stops: ["#7a88dc", color, "#aab4ee"],
        inner: bolt("M22 22.4 27 18.4 29.4 21.8 34.4 17.4 36.8 21 41.6 17.6"),
      },
    ) +
    p.form("M57.4 16.4 63 13.4 60.8 20.2Z", color, { ink, line: 0.9 }) +
    p.form("M58 27.8 63 30 61 23.8Z", color, { ink, line: 0.9 }) +
    p.eye(51, 19.4, 3.4) +
    p.line("M46.8 14.8 54.6 17", ink, 1.4) +
    p.blush(47.4, 25, 1.7) +
    p.line("M59.4 24.6Q56.6 26.4 53 25.6", ink, 1) +
    p.mark("M56.6 25.6 57.2 27.4 58.4 25Z", "#ffffff") +
    bolt("M53.4 3.6 51 6.6 54 7.4 51.8 10.4") +
    bolt("M9 9.6 6.8 12.2 9.4 12.8 7.6 15.4")
  );
};

export const POND_RARE: Record<string, FishDrawing> = {
  "mindfin-betta": mindfinBetta,
  "aura-angelfish": auraAngelfish,
  "moon-lanternfish": moonLanternfish,
  "tidal-ray": tidalRay,
  "storm-ray": stormRay,
};
