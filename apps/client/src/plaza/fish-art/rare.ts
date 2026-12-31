/** The second batch's Rare fish (kit.ts). */
import { flame, oval, star, tone, tube, type FishDrawing } from "./kit";

/** A campfire that swims. */
const bonfireLionfish: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    hot = ["#ff5a2a", "#ff9a3a", "#ffe07a"],
    fire = (...a: Parameters<typeof flame>) =>
      p.form(flame(...a), color, { stops: hot, ink, line: 0.8 }),
    down = (...a: Parameters<typeof flame>) =>
      p.form(flame(...a), color, { stops: [...hot].reverse(), ink, line: 0.8 });
  return (
    p.glow(32, 20, 20, "#ffb84a", 0.35) +
    fire(14, 20, 1.5, 7, 6, 0.3) +
    fire(14, 21, 1.2, 19, 6, 0.1) +
    down(14, 22, 2, 33, 6, -0.3) +
    fire(19, 17, 12, 3.5, 6) +
    fire(25, 15, 20.5, 1.2, 6.5) +
    fire(31, 14, 29.5, 0.8, 6.5) +
    fire(37, 14.5, 38.5, 2, 6) +
    fire(42, 15.5, 47, 5, 5, -0.2) +
    down(22, 26, 14, 37.5, 5.5, -0.3) +
    p.form(
      "M11.5 21C16 12.5 34 10.5 47 15.5Q56.5 19.5 53.5 24C46 30.5 20 31.5 11.5 21Z",
      color,
      {
        inner:
          p.line(
            "M18 11Q14.5 21 19 31M25 10Q21.5 21 26 32M32 9Q28.5 21 33 32M39 9Q35.5 21 40 32",
            "#fff1dc",
            2.2,
          ) +
          p.line("M45.5 12Q43 16 43.5 19M43.5 24Q44 28 46 30", "#fff1dc", 1.5),
      },
    ) +
    down(31, 23, 17, 34, 5, -0.2) +
    down(33, 24, 24, 38.8, 5.5, -0.2) +
    down(35.5, 24, 33.5, 39, 5.5, 0) +
    down(37.5, 23, 42, 36.5, 5, 0.3) +
    p.flat("M50 24.5Q51.5 28.5 49.5 30.5M53 23.5Q55.5 27 54.5 29.5", "none", {
      ink,
      line: 0.9,
      shadow: false,
    }) +
    p.eye(47.4, 18.6, 3) +
    p.line("M44.2 14.8Q47 13.5 50 15.2", ink, 1.1) +
    p.line("M54 22.8Q51.8 24.6 49.8 23.4", ink, 1)
  );
};

/** Eight arms, and one of them is always for the cup. */
const bobaOctopus: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    pearl = "#3a2028",
    arm = (points: Parameters<typeof tube>[0]) => p.form(tube(points), color),
    pearls = (at: number[][], r = 0.9) =>
      at.map(([x, y]) => p.mark(oval(x, y, r), pearl)).join("");
  return (
    arm([
      [17, 22, 6],
      [10, 25, 5],
      [5, 22.5, 3.6],
      [4.5, 18.5, 2],
    ]) +
    arm([
      [19, 24, 6],
      [13, 30, 5],
      [7, 31, 3.8],
      [3.5, 28.5, 2],
    ]) +
    arm([
      [31, 25, 6],
      [36, 32, 5.2],
      [35.5, 36.6, 3.6],
      [31.5, 36.5, 2],
    ]) +
    arm([
      [22, 26, 6],
      [18.5, 33, 5],
      [13, 36.5, 3.6],
      [9, 35.5, 2],
    ]) +
    arm([
      [27, 27, 6],
      [27.5, 33, 5],
      [24, 37, 3.6],
      [20.5, 36.8, 2],
    ]) +
    pearls(
      [
        [10.5, 26.3],
        [7, 25],
        [13, 31.5],
        [9, 32],
        [18.3, 35],
        [15, 37],
        [28.3, 35],
        [25.5, 37.5],
        [36.8, 35],
      ],
      0.8,
    ) +
    // One arm goes behind the cup; its tip curls round the front of it.
    arm([
      [31, 21, 6],
      [39, 25.5, 5.4],
      [49, 26, 4.8],
      [58, 23.5, 4.2],
      [61.5, 21.5, 3.6],
    ]) +
    // The cup: tea, pearls at the bottom, a lid and a fat straw.
    p.limb("M52 15L55.5 2.8", fin, 2.2) +
    p.form("M43.5 13.5H60.5L58 34.5Q52 37 46 34.5Z", "#d9a878", {
      ink: "#5a3a2c",
      stops: ["#fbead2", "#e4b98c", "#c98f60"],
      inner:
        p.mark("M43 12H47.5L49.5 37H45Z", "#fff", 0.35) +
        [
          [48.3, 33.5],
          [51.5, 34.3],
          [54.8, 33.6],
          [49.8, 30.8],
          [53.2, 31],
          [56.5, 30.6],
          [47.6, 28],
          [51.5, 27.6],
          [55.4, 27.4],
        ]
          .map(
            ([x, y]) =>
              p.mark(oval(x, y, 1.6), pearl) +
              p.mark(oval(x - 0.4, y - 0.5, 0.45), "#fff", 0.7),
          )
          .join(""),
    }) +
    p.form(
      "M42.5 13.8C44.5 7.5 59.5 7.5 61.5 13.8Q52 16 42.5 13.8Z",
      "#dff4fb",
      { ink: "#5a7a8a", low: 0.12, line: 0.8 },
    ) +
    arm([
      [60.5, 20, 3.4],
      [60.5, 24, 4],
      [56, 26.6, 3.9],
      [51, 26, 3.2],
      [48.5, 23.8, 1.8],
    ]) +
    pearls(
      [
        [41.5, 27.4],
        [59.2, 26],
        [55.6, 27.6],
        [52, 27],
      ],
      0.8,
    ) +
    // The head, over the roots of all its arms.
    p.form(
      "M12 20C7.5 9 16 2 26 2.5C37 3 41.5 11 38.5 19.5C36.5 26 31 28.5 25 28.5C19 28.5 14.2 26 12 20Z",
      color,
      {
        inner:
          p.mark(oval(18, 7, 2.4, 1.6), "#fff", 0.35) +
          p.mark(oval(30, 6.5, 1.7, 1.2), tone(color, -0.2), 0.5) +
          p.mark(oval(34, 10, 1.2, 0.9), tone(color, -0.2), 0.5) +
          p.mark(oval(25.5, 5, 1, 0.7), tone(color, -0.2), 0.5),
      },
    ) +
    p.eye(20.8, 17.2, 3.5) +
    p.eye(31.8, 17.2, 3.5) +
    p.blush(16.6, 21.4, 1.8) +
    p.blush(35.4, 21.2, 1.6) +
    p.smile(26.6, 20.8, 1.9, ink)
  );
};

/** Look into the shell. No, do not. */
const swirlmindNautilus: FishDrawing = (p, color, fin) => {
  const ink = tone(fin, -0.6),
    skin = "#ffc9a8",
    cx = 25,
    cy = 19,
    // The hypnotic swirl: a widening arm of colour from its heart outward.
    swirl = (turn: number) => {
      const q: [number, number, number][] = [];
      for (let i = 0; i <= 15; i++) {
        const a = turn + i * 0.56,
          r = 0.8 + i * 1.26;
        q.push([
          cx + Math.cos(a) * r * 1.08,
          cy + Math.sin(a) * r,
          0.6 + i * 0.31,
        ]);
      }
      return tube(q);
    },
    arm = (...q: [number, number, number][]) =>
      p.form(tube(q), skin, { line: 0.8, ink });
  return (
    arm([41, 25, 4], [49, 23, 3.2], [55, 25, 2.6], [60, 22.5, 1.7]) +
    arm([41, 28, 4], [50, 28, 3.2], [56, 30.5, 2.6], [61.5, 28.5, 1.7]) +
    arm([40, 31, 4], [47, 33, 3.2], [52, 36, 2.6], [57.5, 35.5, 1.7]) +
    arm([37, 33, 4], [41, 36.5, 3], [46, 38, 2]) +
    p.form(
      "M34 17C40 14 47.5 16.5 48.5 22C49.5 28 45 34.5 38 35C33 35 30 31 30 26Z",
      skin,
      { ink },
    ) +
    p.form(
      "M25 1.5C37 1.5 45 8.5 45.5 17C45.6 19.5 43 20 41 20.5C37 21.5 37.5 27.5 36.5 32C34.5 36.5 30 37.5 24.5 37.2C12 36.8 3 29 3 19C3 9 13 1.5 25 1.5Z",
      color,
      {
        ink,
        inner:
          p.mark(swirl(0.3), fin, 0.95) +
          p.mark(swirl(0.3 + Math.PI), tone(fin, 0.45), 0.8) +
          p.mark(oval(cx, cy, 1.5), ink),
      },
    ) +
    p.glow(25, 19, 9, "#ffffff", 0.35) +
    p.form("M37 13C42 9.5 49.5 12 51 18Q44 16.5 37.5 21Z", tone(fin, 0.15), {
      ink,
      line: 0.8,
    }) +
    p.eye(43, 23.5, 3.6) +
    p.line("M43 23.7m-1.3 0a1.3 1.3 0 1 1 1.3 1.3", "#fff", 0.5, 0.5) +
    p.blush(39.5, 29, 1.6) +
    p.line("M47 28.5Q44.8 30.8 42.5 29.8", ink, 0.9)
  );
};

/** Brings its own tools to every job. */
const buzzsawSawfish: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    teeth = [40.5, 44.5, 48.5, 52.5, 56.5]
      .map((x, i) => {
        const y = 20 - i * 0.05,
          h = 6.4 - i * 0.55;
        return (
          p.flat(
            `M${x} ${y - 1.5}L${x + 2.6} ${(y - 1.5 - h).toFixed(1)} ${x + 3.4} ${y - 1.5}Z`,
            "#f4f8ff",
            { ink, line: 0.7 },
          ) +
          p.flat(
            `M${x} ${y + 2}L${x + 2.6} ${(y + 2 + h).toFixed(1)} ${x + 3.4} ${y + 2}Z`,
            "#f4f8ff",
            { ink, line: 0.7 },
          )
        );
      })
      .join(""),
    bolt = (d: string) => p.line(d, fin, 1.7, 0.5) + p.line(d, "#fffbe0", 0.7);
  return (
    p.form(
      "M9 21C6 15 4 9 1.5 5.5C0.5 12 1.5 17 3.5 21C2 25 1.5 29 2.5 33C6 30.5 8.5 27 10.5 24Z",
      color,
    ) +
    p.form("M18 14C18 8.5 21 4 25.5 2.5C25 6.5 26 10 28.5 13Z", color) +
    p.form(
      "M10 17.5C10.5 13.5 12.5 11 15.5 10C15 12.5 15.8 15 17.5 17Z",
      color,
      { line: 0.8 },
    ) +
    p.form("M20 25C14 28 10.5 32.5 9.5 37.5C17.5 37.5 26 34 31 27.5Z", color) +
    teeth +
    p.form(
      "M33 17.8 59.5 17.6Q62.8 18.3 62.8 20.2Q62.8 22 59.5 22.5L33 24Z",
      "#e8d6a8",
      {
        ink,
        inner:
          p.line("M36 20.3H60", "#a8884a", 0.8, 0.8) +
          p.line("M36 18.9H60", "#fff", 0.7, 0.7),
      },
    ) +
    p.form(
      "M7 22C12 14.5 22 11.5 31 12.5C37 13.3 41 16.5 41.5 20.5C41 25 36 28.5 29 29C20 29.5 11 27.5 7 22Z",
      color,
      {
        inner:
          p.mark("M5 24C16 26 30 26.5 43 21V34H5Z", "#e8f2fb", 0.95) +
          p.line("M11 20.5 16 18.5 18 20.5 23 18 25 20", fin, 1.5) +
          p.line(
            "M28 16.5Q26.5 19.5 28 22.5M30.5 16.5Q29 19.5 30.5 22.5",
            ink,
            0.8,
            0.7,
          ),
      },
    ) +
    p.form("M27 26.5C25.5 31 27 35.5 31.5 38.5C35.5 36 37 31.5 36 27Z", color, {
      line: 0.9,
    }) +
    bolt("M47 10 50 11.5 48.5 13.5 52 14.5") +
    bolt("M59 8.5 57.5 11.5 60 12 58.5 14.5") +
    bolt("M50 31 53 29.5 53.5 32 57 30.5") +
    p.eye(35.5, 17.8, 3) +
    p.line("M32.5 14.2Q35.5 13.2 38.3 15", ink, 1) +
    p.blush(33.5, 23, 1.5) +
    p.line("M39.5 24.8Q37.5 26.3 35.3 25.5", ink, 0.9)
  );
};

/** Plain rock, until you crack a joke. */
const geodeLobster: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    gem = (
      x: number,
      y: number,
      tx: number,
      ty: number,
      w: number,
      c = fin,
    ) => {
      const l = Math.hypot(tx - x, ty - y),
        ux = (tx - x) / l,
        uy = (ty - y) / l,
        at = (k: number, o: number) =>
          `${(x + ux * l * k - uy * o).toFixed(1)} ${(y + uy * l * k + ux * o).toFixed(1)}`;
      return (
        p.form(
          `M${at(0, -w / 2)}L${at(0.7, -w / 2)}L${at(1, 0)}L${at(0.7, w / 2)}L${at(0, w / 2)}Z`,
          c,
          { line: 0.7, top: 0.55, low: 0.15 },
        ) +
        p.mark(
          `M${at(0, -w * 0.2)}L${at(0.68, -w * 0.2)}L${at(0.93, 0)}L${at(0.68, w * 0.05)}L${at(0, w * 0.05)}Z`,
          "#fff",
          0.5,
        )
      );
    },
    rock = (d: string, inner = "") => p.form(d, color, { ink, inner }),
    // Each claw a split geode: rock outside, crystal lining the bite.
    claw = (x: number, y: number) =>
      p.glow(x + 5, y, 7, fin, 0.5) +
      gem(x + 2, y - 1, x + 7.5, y - 2.8, 2.6) +
      gem(x + 2, y + 1.5, x + 7, y + 2.2, 2.4, "#5fd8f0") +
      rock(
        `M${x - 4} ${y + 1}C${x - 5} ${y - 5} ${x} ${y - 8.5} ${x + 5} ${y - 8}C${x + 9} ${y - 7.5} ${x + 11} ${y - 5} ${x + 11.5} ${y - 2}C${x + 8} ${y - 4.5} ${x + 5} ${y - 4} ${x + 2.5} ${y}C${x + 4} ${y + 3} ${x + 7} ${y + 4} ${x + 10} ${y + 2.5}C${x + 9} ${y + 6} ${x + 5} ${y + 7.5} ${x + 1} ${y + 6.5}C${x - 2} ${y + 5.5} ${x - 3.5} ${y + 4} ${x - 4} ${y + 1}Z`,
        p.mark(oval(x + 1, y - 4, 1.3, 0.9), tone(color, 0.4), 0.7) +
          p.mark(oval(x + 5, y - 6, 0.9, 0.6), tone(color, 0.4), 0.7),
      );
  return (
    p.line("M47 17C50 9 44 4 37 3M49 18C55 14 55 7 50 2.5", ink, 1.9) +
    p.line(
      "M47 17C50 9 44 4 37 3M49 18C55 14 55 7 50 2.5",
      tone(color, 0.4),
      0.9,
    ) +
    p.form(flame(9, 24, 1.5, 16.5, 6, 0.1), fin, { line: 0.8 }) +
    p.form(flame(9, 26, 0.8, 26.5, 6, 0), "#5fd8f0", { line: 0.8 }) +
    p.form(flame(9, 28, 2.5, 35.5, 6, -0.1), fin, { line: 0.8 }) +
    ["M30 31 27 37.5", "M35.5 32 34.5 38.3", "M41 31 42.5 37.5"]
      .map((d) => p.limb(d, color, 1.7))
      .join("") +
    p.limb("M45 22C49 20 50 18 51 15.5", color, 2.8) +
    p.limb("M45 27C49 28.5 50 29.5 51.5 31", color, 2.8) +
    claw(50.5, 11.5) +
    // Its back, cracked open: crystals from the seam.
    p.glow(28, 14, 12, fin, 0.55) +
    gem(22, 19, 17.5, 8.5, 4) +
    gem(26, 17, 24.5, 3.8, 4.8) +
    gem(31.5, 17, 32.5, 6, 4.4, "#5fd8f0") +
    gem(36.5, 18, 40.5, 10, 3.8) +
    rock(
      "M8 25C8.5 20.5 12 18.5 15.5 18L17.5 25 16 32C12 31.5 8.5 29.5 8 25Z",
    ) +
    rock(
      "M14 25C14 19.5 17.5 17 21.5 16.5L24 25 22 33.5C17.5 33 14 30.5 14 25Z",
    ) +
    rock(
      "M20.5 25C20.5 18.5 23.5 16 27 17L29.5 14.8 32 17.3 35.5 15.5 38 17.8C44.5 18 50 21 50 25.5C50 30 44 33.8 35 33.8C27 33.8 20.5 31.5 20.5 25Z",
      p.line(
        "M26.5 18 29 21.5 27 24.5 30 28M36 17.5 34 21 36.5 23.5",
        tone(fin, 0.25),
        1.2,
      ) +
        p.mark(oval(25, 29, 1.6, 1), tone(color, -0.35), 0.6) +
        p.mark(oval(33, 30.5, 1.3, 0.8), tone(color, 0.35), 0.6),
    ) +
    p.line(
      "M12 20Q14.5 25 12.3 30M18.5 18.5Q21 25 18.5 32",
      tone(color, 0.45),
      0.8,
      0.6,
    ) +
    // The near claw.
    claw(52.1, 31) +
    p.eye(44, 22.8, 3.1) +
    p.blush(40, 27.3, 1.6) +
    p.smile(44.6, 28, 1.5, ink)
  );
};

/** The fairest of the pond. It checked. */
const mirrorMola: FishDrawing = (p, color, fin) => {
  const ink = "#4a5672",
    gold = "#f2c14a";
  return (
    p.glow(34, 20, 20, fin, 0.35) +
    p.form("M27 11C22.5 7 21 3.5 22.5 0.8C28 1.2 34 4 36.5 9Z", color, {
      ink,
      inner: p.line("M25 2.5 30 10M29 3 33 9.5", tone(color, -0.3), 0.7, 0.7),
    }) +
    p.form("M27 29C22.5 33 21 36.5 22.5 39.2C28 38.8 34 36 36.5 31Z", color, {
      ink,
      inner: p.line(
        "M25 37.5 30 30M29 37 33 30.5",
        tone(color, -0.3),
        0.7,
        0.7,
      ),
    }) +
    // The frilled hem it has for a tail, gilded like a frame.
    p.form(
      "M22 7.5C18.5 7 17 9.5 17.8 11.7C14.8 11.8 13.5 14.5 15 16.7C12.5 17.8 12.5 22.2 15 23.3C13.5 25.5 14.8 28.2 17.8 28.3C17 30.5 18.5 33 22 32.5Q27 20 22 7.5Z",
      gold,
      { ink: "#7a5414" },
    ) +
    p.form(
      "M36 5C48.5 5 57 11.5 58 19Q58.7 20 58 21C57 28.5 48.5 35 36 35C25 35 18.5 28.5 18.5 20C18.5 11.5 25 5 36 5Z",
      color,
      {
        ink,
        stops: ["#ffffff", color, "#9fb2cc"],
        inner:
          // The sky, a sun and two clean glints in the mirror.
          p.mark("M16 24Q28 19 40 25T62 24V40H16Z", "#a8d4f0", 0.7) +
          p.mark(oval(30, 14.5, 3.2), "#ffe58f", 0.95) +
          p.mark(
            "M24 34 40 4H45.5L29.5 36ZM32.5 36 48.5 4H50.5L34.5 36Z",
            "#fff",
            0.6,
          ) +
          `<path d="M36 5C48.5 5 57 11.5 58 19Q58.7 20 58 21C57 28.5 48.5 35 36 35C25 35 18.5 28.5 18.5 20C18.5 11.5 25 5 36 5Z" stroke="${gold}" stroke-width="4.2"/>` +
          `<path d="M36 7.5C47 7.5 54.5 13 55.5 20C54.5 27 47 32.5 36 32.5C26.5 32.5 21 27 21 20C21 13 26.5 7.5 36 7.5Z" stroke="#7a5414" stroke-width=".7"/>`,
      },
    ) +
    p.form(
      "M36.5 19C32.5 17 29 18.5 28.5 22C30.5 25.5 35.5 25.5 37.8 22.5Z",
      tone(color, -0.05),
      { ink, line: 0.8 },
    ) +
    p.eye(47.5, 16.5, 3.4) +
    p.line("M44 12.8 43 11.6M46.3 11.9 46 10.4M48.8 11.9 49.3 10.5", ink, 0.9) +
    p.blush(45.5, 22.8, 1.9) +
    p.form(oval(57.8, 20.5, 1.7, 2), "#ff9fae", { line: 0.8, ink }) +
    p.mark(star(9, 10, 2.6), "#fff8d8") +
    p.mark(star(60, 6.5, 2.2), "#fff8d8") +
    p.mark(star(8, 30, 1.7), "#fff8d8")
  );
};

/** Half garden, half dragon, all manners. */
const lotusSeadragon: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    leaf = (x: number, y: number, tx: number, ty: number, w = 5, sway = 0.15) =>
      p.form(flame(x, y, tx, ty, w, sway), fin, { line: 0.8 }) +
      p.line(
        `M${x} ${y}L${(x + (tx - x) * 0.78).toFixed(1)} ${(y + (ty - y) * 0.78).toFixed(1)}`,
        tone(fin, 0.5),
        0.6,
        0.8,
      ),
    petal = (tx: number, ty: number, w: number, c: string) =>
      p.form(flame(27, 14, tx, ty, w, 0), c, {
        line: 0.7,
        ink: "#8a3a5a",
        top: 0.55,
        low: 0.1,
      });
  return (
    leaf(13, 27, 5, 18, 5) +
    leaf(16, 30, 13, 38.8, 5, -0.15) +
    leaf(23, 27, 22, 38.5, 5, -0.1) +
    leaf(32, 25, 35, 37.5, 5.5, 0.1) +
    leaf(17, 23.5, 14.5, 12, 4.5) +
    leaf(42, 16, 47.5, 28, 5, 0.2) +
    leaf(43, 10, 36, 2, 4.5, 0.1) +
    leaf(47, 8, 47.5, 0.8, 4, 0) +
    p.form(
      tube([
        [7, 34, 0.9],
        [3.5, 31.5, 1.8],
        [5.5, 27.5, 2.6],
        [11, 27.5, 4],
        [18, 27, 6.5],
        [26, 23.5, 9],
        [34, 20.5, 8.5],
        [40, 15.5, 5.5],
        [45, 11.5, 6.5],
        [49, 11, 5.5],
        [54, 12.5, 3],
        [60.5, 14.5, 2.4],
        [61.8, 14.9, 3],
      ]),
      color,
      {
        inner:
          p.line(
            "M12 24 13.5 31M17 22.5 19.5 31M21.5 20.5 25 29.5M26.5 18 30.5 28M31.5 16.5 35.5 26.5M36 14 40.5 21.5",
            ink,
            0.8,
            0.55,
          ) +
          p.line(
            "M14 25.5 15.5 29M19 24 21.5 29M24 21.5 27.5 28M29 19.5 32.5 26M34 17.5 37 23",
            tone(color, 0.6),
            1.1,
            0.7,
          ),
      },
    ) +
    // The lotus it wears.
    petal(17.5, 11.5, 5.5, "#ff9fc4") +
    petal(37, 10.5, 5.5, "#ff9fc4") +
    petal(21, 5.5, 6, "#ffb8d4") +
    petal(33.5, 5, 6, "#ffb8d4") +
    petal(27.2, 2.8, 6.5, "#ffd6e6") +
    p.form(
      "M21.5 14.5C23 12.5 31.5 12.3 33 14.3C32 18 23 18.3 21.5 14.5Z",
      "#ffd6e6",
      { line: 0.7, ink: "#8a3a5a" },
    ) +
    p.mark(oval(27.2, 13.3, 2.4, 1.2), "#ffd65b") +
    p.eye(48, 10.5, 2.7) +
    p.blush(50.5, 13.9, 1.2) +
    p.mark(star(57, 27, 1.7), fin) +
    p.mark(star(8, 9, 1.5), "#ffd6e6")
  );
};

/** Longer than the pond. Nobody asks how. */
const phantomOarfish: FishDrawing = (p, color, fin) => {
  const ink = "#3a3f6e",
    ribbon: [number, number, number][] = [
      [4, 35.5, 0.9],
      [9, 33.5, 3],
      [17, 34, 4.8],
      [25, 31.5, 6],
      [27, 25.5, 6.5],
      [20, 21, 6.5],
      [12.5, 17, 6.8],
      [13.5, 10.5, 7],
      [23, 8.5, 7.5],
      [34, 11, 8.5],
      [43, 15, 9.5],
      [51, 17.5, 9.5],
      [57.5, 19.3, 6.5],
      [61.5, 20.6, 2.6],
    ],
    plume = (
      x: number,
      y: number,
      tx: number,
      ty: number,
      w = 3.2,
      sway = 0.3,
    ) => p.form(flame(x, y, tx, ty, w, sway), fin, { line: 0.7 });
  return (
    p.glow(20, 20, 19, "#8f9bff", 0.35) +
    // The mane runs the whole length of it.
    plume(10, 32, 7.5, 28) +
    plume(15, 32, 13.5, 27.5) +
    plume(20, 31.5, 19, 27) +
    plume(29, 27, 34, 25.5, 3.2, -0.1) +
    plume(28, 23.5, 32, 20, 3.2, -0.1) +
    plume(10, 18, 4.5, 19.5) +
    plume(10.5, 13, 4.5, 11.5) +
    plume(14, 8, 10, 3.5) +
    plume(20, 5.5, 18, 1.5) +
    plume(26, 5.5, 25.5, 1.2) +
    plume(32, 7, 33, 2.5) +
    plume(38, 9.5, 40, 5) +
    // A feeler from under its chin.
    p.line("M50 19C52 28 49 31 52 37", ink, 1.9) +
    p.line("M50 19C52 28 49 31 52 37", fin, 0.9) +
    p.form(oval(52.2, 37, 1.7, 1.5), fin, { line: 0.7 }) +
    p.form(tube(ribbon), color, {
      ink,
      inner:
        p.line(
          "M9 33.5Q24 35 27 27Q26 22 17 19.5Q9 14 16 9Q28 6.5 46 16",
          "#fff",
          1.3,
          0.65,
        ) +
        p.line(
          "M15 32 14 37M21 30.5 22 36M24 26 31 28M22 23.5 25 18.5M15 20.5 18 15.5M9 14 17 14M17 6 19 12M25 5 25 13M31.5 6 30.5 15M38 8 35.5 18",
          ink,
          0.8,
          0.35,
        ) +
        [
          [17, 34.8],
          [27, 26],
          [13, 14],
          [27, 9.5],
          [35, 12.5],
        ]
          .map(([x, y]) => p.mark(oval(x, y, 0.9), "#5a64a8", 0.7))
          .join(""),
    }) +
    // Its crest, tall as a crown.
    p.form(flame(47, 13.5, 41.5, 1.5, 3.5, 0.2), fin, { line: 0.8 }) +
    p.form(flame(50, 13.5, 49, 0.8, 3.5, 0.1), fin, { line: 0.8 }) +
    p.form(flame(53, 14.5, 57.5, 3, 3.5, -0.1), fin, { line: 0.8 }) +
    p.eye(52, 17.3, 3) +
    p.blush(50, 21.3, 1.3) +
    p.line("M61 21.6Q58.5 23 56.5 21.6", ink, 0.9) +
    p.mark(oval(38, 30, 1.2), "#cfd6ff", 0.6) +
    p.mark(oval(42, 26.5, 0.8), "#cfd6ff", 0.6) +
    p.mark(oval(37, 35, 0.7), "#cfd6ff", 0.6)
  );
};

/** Make a wish, then mind the horn. */
const wishhornNarwhal: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.68);
  return (
    p.form(
      "M8.5 20C4.5 18 1.8 13.5 1.5 8.5C5 9 7.5 11 8.8 13.5C10 10.5 13 8.5 17 8.5C16.5 14 14 18.5 11.5 21.5Z",
      color,
    ) +
    p.glow(57.5, 6, 6, "#fff1a8", 0.9) +
    // The horn, wound like a candle.
    p.form("M40 14.5 58 4.5 47 19.5Z", fin, {
      ink: "#8a6a2e",
      line: 0.9,
      top: 0.6,
      inner: p.line(
        "M42 11 47.5 19M45 9.5 50 16.5M48 8 52 14M51 6.5 54.5 11.5",
        "#c89a3a",
        1.1,
      ),
    }) +
    p.form(
      "M57.5 0.8 59 4.2 62.7 4.6 60 7.1 60.7 10.8 57.5 8.9 54.3 10.8 55 7.1 52.3 4.6 56 4.2Z",
      "#ffe27a",
      { ink: "#8a6a2e", line: 0.8 },
    ) +
    // The far flipper.
    p.form(
      "M43 31.5C46 33.3 46.5 36.7 44 39C40.5 38 38.5 35.3 39 32Z",
      tone(color, -0.1),
      { line: 0.8 },
    ) +
    p.form(
      "M51.5 25C52.5 17 44.5 12.5 34.5 12.8C24.5 13 17 18.5 8 19C9 28.5 18.5 36.5 33 36.5C44.5 36.5 50.5 32 51.5 25Z",
      color,
      {
        inner:
          p.mark(
            "M55 27.5C46 31.5 36 28.5 27 29.8C20 30.5 15 28.5 11 27L18 42H60Z",
            "#f2fbff",
            0.95,
          ) +
          [
            [24, 18.5, 1.6],
            [30, 16.3, 1.7],
            [36, 15.5, 1.2],
            [28.5, 21, 1.2],
            [18.5, 21.5, 1.3],
            [34, 18.5, 1.5],
            [22.5, 24, 1],
          ]
            .map(([x, y, r]) =>
              p.mark(oval(x, y, r, r * 0.75), tone(color, -0.35), 0.6),
            )
            .join(""),
      },
    ) +
    p.form("M33 27.5C36 32 34.5 37 28.5 39C25 36.5 25 31 28 27Z", color, {
      line: 0.9,
    }) +
    // A shooting star going by.
    p.line("M22 8.5 31 4.5", "#fff1a8", 1.3, 0.55) +
    p.line("M25 9.5 31.5 5.5", "#fff", 0.7, 0.7) +
    p.mark(star(33, 4, 2.7), "#fff6c8") +
    p.mark(star(6, 31.5, 1.7), fin) +
    p.mark(star(58, 24, 1.6), fin) +
    p.eye(42.3, 22, 3.3) +
    p.blush(39.8, 27.2, 1.8) +
    p.line("M50.8 27.2Q48.6 29.4 46 28.5", ink, 0.9)
  );
};

export const RARE: Record<string, FishDrawing> = {
  "bonfire-lionfish": bonfireLionfish,
  "boba-octopus": bobaOctopus,
  "swirlmind-nautilus": swirlmindNautilus,
  "buzzsaw-sawfish": buzzsawSawfish,
  "geode-lobster": geodeLobster,
  "mirror-mola": mirrorMola,
  "lotus-seadragon": lotusSeadragon,
  "phantom-oarfish": phantomOarfish,
  "wishhorn-narwhal": wishhornNarwhal,
};
