/** The second batch's Rare fish (kit.ts). */
import { flame, oval, tone, tube, type FishDrawing } from "./kit";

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
    p.form(
      tube([
        [33, 22, 6],
        [40, 26, 5.4],
        [48, 24.5, 4.6],
        [56, 21.5, 4],
        [61.5, 22, 2.2],
      ]),
      color,
    ) +
    pearls(
      [
        [43, 26.8],
        [47.5, 25.8],
        [52, 24.2],
        [56, 22.7],
      ],
      0.8,
    ) +
    p.eye(20.8, 17.2, 3.5) +
    p.eye(31.8, 17.2, 3.5) +
    p.blush(16.6, 21.4, 1.8) +
    p.blush(35.4, 21.2, 1.6) +
    p.smile(26.6, 20.8, 1.9, ink)
  );
};

export const RARE: Record<string, FishDrawing> = {
  "bonfire-lionfish": bonfireLionfish,
  "boba-octopus": bobaOctopus,
};
