/** The second batch's Uncommon fish (kit.ts). */
import {
  flame,
  oval,
  scallop,
  star,
  tone,
  tube,
  type FishDrawing,
} from "./kit";

/** Moved into the good china. */
const teapotHermit: FishDrawing = (p, color, fin) => {
  const blue = "#4a7fc0",
    ink = "#4a3a4a",
    bloom = (x: number, y: number) =>
      [0, 1, 2, 3, 4]
        .map((i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          return p.mark(
            oval(x + Math.cos(a) * 1.7, y + Math.sin(a) * 1.7, 1.25),
            blue,
          );
        })
        .join("") + p.mark(oval(x, y, 1), "#ffc94a");
  return (
    p.limb("M40 11C49 5 54 13 45 18.5", color, 2.6, ink) +
    p.form(
      "M12 20C5.5 19 6 11.5 1.8 9.5L6.2 6.2C10 8.5 9.5 13.5 14 14Z",
      color,
      { ink },
    ) +
    p.form(
      "M8 22C8 12 16 7.5 26.5 7.5C37 7.5 45 13 45 22C45 30 40 35 33 35H19C12.5 35 8 30 8 22Z",
      color,
      {
        ink,
        inner:
          p.line("M6 28.5Q26 34 47 28.5", blue, 1.5) +
          p.line("M6 30.8Q26 36.3 47 30.8", blue, 0.6) +
          p.line(
            "M13 21.5C17 17.5 20 25.5 25 21C28 18.5 31 18 34 20",
            "#6cae6a",
            0.9,
          ) +
          bloom(16, 20) +
          bloom(25.5, 22.5) +
          bloom(33, 17.8),
      },
    ) +
    p.form("M17 9.3C19 5.5 34 5.5 36 9.3Q26.5 12.3 17 9.3Z", color, {
      ink,
      inner: p.line("M16 9.2Q26.5 12 37 9.2", blue, 1.4),
    }) +
    p.form(oval(26.5, 4.4, 2.4, 2.1), "#ffc94a", { line: 0.8 }) +
    // The way in, and who lives there.
    p.flat(oval(41, 28, 7, 7.6), "#3a2430", { ink, shadow: false }) +
    p.limb("M42 32L38 34.5L36 38", fin, 2) +
    p.limb("M46 33L44.5 36L44.5 38.4", fin, 2) +
    p.limb("M50 33L52 35.5L52.5 38.4", fin, 2) +
    p.limb("M46 24L45.5 17.5", fin, 1.4) +
    p.limb("M51.5 24L53.5 17.8", fin, 1.4) +
    p.form(
      "M37.5 28C38 23 44 21.5 49 22.5C54 23.5 56 27 54.5 30.5C52.5 34.5 42 35 39 32.5Q37.2 31 37.5 28Z",
      fin,
    ) +
    p.form(
      "M54 31C55 26.5 59 23.5 62.5 24C61.5 25.5 61.5 26.8 62.8 28.5C62 33 57 35.5 54.5 33.5Q53.6 32.5 54 31Z",
      fin,
    ) +
    p.eye(45.4, 16.2, 2.6) +
    p.eye(53.9, 16.4, 2.6) +
    p.blush(43.6, 29.6, 1.5) +
    p.blush(52.4, 29.4, 1.3) +
    p.smile(48.2, 28.4, 1.6, tone(fin, -0.7))
  );
};

/** Upright, with a ribbon for a back fin. */
const ribbonSeahorse: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    ribbon = "#ff9fb8";
  return (
    p.form(
      tube([
        [27, 18, 3],
        [21, 13, 6],
        [14, 15, 5],
        [9, 10, 5],
        [3, 12, 1],
      ]),
      fin,
      { line: 0.8 },
    ) +
    p.form(
      tube([
        [27, 21, 3],
        [20, 21, 6],
        [14, 25, 5.5],
        [8, 21.5, 5],
        [2.5, 25, 1],
      ]),
      ribbon,
      { line: 0.8 },
    ) +
    p.form(
      tube([
        [27, 24, 2],
        [21, 28, 5],
        [15, 32, 4],
        [9.5, 31, 3.5],
        [5, 34, 0.8],
      ]),
      fin,
      { line: 0.8 },
    ) +
    p.form(
      tube([
        [35, 8, 7],
        [31, 12.5, 7],
        [32, 19, 11.5],
        [32.5, 25, 9.5],
        [30, 30, 5.5],
        [31.5, 35, 4],
        [36.5, 36.8, 3.2],
        [40, 33.5, 2.6],
        [37.5, 30.8, 2],
        [35.8, 32.8, 1],
      ]),
      color,
      {
        inner:
          p.mark(oval(36.5, 21, 4, 8.5), tone(fin, 0.2), 0.85) +
          p.line(
            "M26 14.5Q31 17 37 14M25.5 18Q31.5 20.5 38.5 17.5M25.5 21.7Q32 24.2 38.5 21.3M26 25.3Q32 27.6 38 25M27 28.5Q31 30.3 34.5 28.6M28 31.8Q31 32.6 33.5 31.5",
            ink,
            0.7,
            0.55,
          ),
      },
    ) +
    p.form("M31 5.5 29.5 1.5 33 3.3 34.8 0.9 36.6 3.3 40 1.7 38.8 5.7Z", fin, {
      line: 0.8,
    }) +
    p.form(
      "M30.5 9C30.5 5 35 3.7 38.5 5C41 6 42 7.8 43.5 8.8L49 9.8Q50.8 9.3 50.6 11.5Q50.5 13.6 48.7 13L43 12.6C41 14.3 38 14.8 35 14C32 13 30.5 11.5 30.5 9Z",
      color,
    ) +
    p.form(
      "M31.5 15.5C27.5 12.8 25.8 14.5 26.5 17C27.5 19 30 18 31.5 16.3C33.2 18.5 36 19.3 37 17.2C37.6 15 35 13.8 32.8 15.3Z",
      ribbon,
      { line: 0.8 },
    ) +
    p.flat(oval(32, 16, 1.3), tone(ribbon, 0.3)) +
    p.form(
      "M29.5 21.5C25.5 20 23.5 22.5 25.5 25.5C28 26.5 30 24.5 29.5 21.5Z",
      fin,
      { line: 0.7 },
    ) +
    p.eye(38, 8.6, 2.5) +
    p.blush(40.5, 11.8, 1.3)
  );
};

/** A box with a lid that came off an oak. */
const acornBoxfish: FishDrawing = (p, color, fin) => {
  const ink = tone(fin, -0.6),
    hex = (x: number, y: number, r: number) =>
      p.line(
        `M${[0, 1, 2, 3, 4, 5].map((i) => `${(x + Math.cos((i * Math.PI) / 3) * r).toFixed(1)} ${(y + Math.sin((i * Math.PI) / 3) * r).toFixed(1)}`).join("L")}Z`,
        tone(color, -0.4),
        0.8,
        0.75,
      ) + p.mark(oval(x, y, r * 0.35), tone(color, -0.35), 0.6);
  return (
    p.form(
      "M13 25C8 19 3.5 17.5 2.5 20.5Q6 25.5 2.5 31C4 34 9 32 13.5 27.5Z",
      tone(color, 0.3),
      { line: 0.8 },
    ) +
    p.line("M4.5 21 12 25.5M5 25.8H12M4.5 30.5 12 26.5", ink, 0.5, 0.5) +
    p.form(
      "M20 35C19.5 38 22 39.3 25 38.8Q28 37.5 28 34.5Z",
      tone(color, 0.3),
      { line: 0.8 },
    ) +
    p.form(
      "M12 19C11.5 17.5 13 16.5 16 16.5H48C54 16.5 57 19 57.5 22.5L59.5 25.5 57.5 28.5C57 33 54 36.3 48 36.5L19 36.8C15 36.8 13 35 12.5 32Z",
      color,
      {
        ink,
        inner:
          p.mark("M10 31.5H62V40H10Z", tone(color, 0.5), 0.75) +
          hex(20, 23.5, 3.5) +
          hex(27.5, 28, 3.5) +
          hex(20, 32.5, 3.5) +
          hex(35, 23.5, 3.5) +
          hex(35, 32.5, 3.5),
      },
    ) +
    p.form(
      "M34 27.5C30 26.5 26.5 29 26.5 32.5C30 34.5 34.5 33 36 30Z",
      tone(color, 0.35),
      { line: 0.8, ink },
    ) +
    // The cap: rows of scales and a stalk with one leaf.
    p.limb("M33 5.5Q33.5 2.5 36.5 1.8", fin, 1.9) +
    p.form(flame(34.5, 4.5, 24.5, 2, 4.5, -0.2), "#7fbf4a", { line: 0.8 }) +
    p.form(
      "M8.5 17.5C10 9 20 4.5 34 4.5C48 4.5 57.5 9 59 17.5C59.3 19.8 57.5 20.5 55 20H12.5C10 20.5 8.3 19.8 8.5 17.5Z",
      fin,
      {
        ink,
        inner: [0, 1, 2, 3]
          .map((r) =>
            p.line(
              `M${[...Array(12)].map((_, i) => `${7 + i * 5 + (r % 2) * 2.5} ${6 + r * 4}`).slice(0, 1)}` +
                [...Array(11)].map(() => "q2.5 4 5 0").join(""),
              tone(fin, r % 2 ? 0.35 : 0.2),
              1,
              0.85,
            ),
          )
          .join(""),
      },
    ) +
    p.eye(47.5, 25, 3.7) +
    p.blush(44, 30.8, 1.8) +
    p.form(oval(58.3, 27.8, 1.7, 2.1), "#ff9a7a", { line: 0.8, ink }) +
    p.mark(oval(58.7, 27.9, 0.6, 0.9), ink)
  );
};

/** It carries a volcano. Slowly. */
const cinderSnail: FishDrawing = (p, color, fin) => {
  const body = "#f2b183",
    ink = "#4a2230",
    lava = (d: string, w = 1.6) =>
      p.line(d, "#c8321e", w + 1.2) +
      p.line(d, fin, w) +
      p.line(d, "#ffe07a", w * 0.4);
  return (
    p.mark(
      "M22 6C18 6 17 2.5 20.5 2C21 -0.5 26 -0.5 26.5 1.5C30 0.5 32 4 29 5.8Z",
      "#8a8698",
      0.7,
    ) +
    p.glow(25, 9, 9, "#ff9a3a", 0.75) +
    p.limb("M51 22 49 12.5", body, 1.7, ink) +
    p.limb("M55 22 57.5 13.5", body, 1.7, ink) +
    p.form(
      "M2 36.5C8 31 16 31 26 31C38 31 43 29 45.5 24C47.5 20 52 18.5 56.5 20C61 21.5 62.5 25.5 61.5 29C60 34.5 56 37.8 48 38H8C4 38 1.5 38 2 36.5Z",
      body,
      {
        ink,
        inner: p.line(
          "M8 36Q28 36.5 46 35.5Q54 34.5 58 31",
          tone(body, -0.25),
          1,
          0.6,
        ),
      },
    ) +
    // The cone.
    p.form(
      "M5 32.5C9 28 13 17 18.5 8.5Q25 6 32 8.5C37 17 42 25.5 46.5 30.5C44 35.5 10 36.5 5 32.5Z",
      color,
      {
        ink: "#2a1a22",
        inner:
          p.line(
            "M14 16 18 19 15 24M36 14 33 19 37 23M10 29 15 27",
            tone(color, -0.4),
            0.9,
            0.7,
          ) +
          p.line(
            "M9 27Q13 25 15 20M40 22 36.5 17",
            tone(color, 0.35),
            0.9,
            0.6,
          ),
      },
    ) +
    lava("M21 9.5C20.5 14 23 16 21 20C19.5 23.5 22 26 20.5 31", 2) +
    lava("M29.5 9.5C30 13 28 16 30.5 19.5C33 23 31.5 25 34 29", 1.8) +
    lava("M25 9.5C25.5 13 24.8 15 26 18.5", 1.5) +
    p.form(oval(25.2, 8.8, 7.2, 2.5), "#ff8a3a", {
      stops: ["#ffe07a", fin],
      ink: "#2a1a22",
      line: 0.9,
    }) +
    [
      [17, 4],
      [33.5, 3.5],
      [36, 8],
    ]
      .map(([x, y]) => p.mark(oval(x, y, 0.9), fin))
      .join("") +
    p.eye(49, 11, 2.9) +
    p.eye(57.5, 12, 2.8) +
    p.blush(50.5, 28.5, 1.7) +
    p.blush(59.3, 27.8, 1.3) +
    p.smile(55.2, 26.5, 1.9, ink)
  );
};

/** Do not hug. It would like one, though. */
const staticUrchin: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.6),
    cx = 32,
    cy = 20.6,
    spine = (
      i: number,
      n: number,
      r0: number,
      r1: number,
      turn: number,
      w: number,
      tip: string,
    ) => {
      const a = ((i + turn) / n) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a),
        at = (r: number, off: number) =>
          `${(cx + c * r * 1.08 - s * off).toFixed(1)} ${(cy + s * r + c * off).toFixed(1)}`;
      return (
        p.flat(`M${at(r0, -w)}L${at(r1, 0)}L${at(r0, w)}Z`, tone(color, 0.1), {
          ink,
          line: 0.8,
        }) +
        p.mark(
          `M${at(r0 + (r1 - r0) * 0.55, -w * 0.42)}L${at(r1 - 0.5, 0)}L${at(r0 + (r1 - r0) * 0.55, w * 0.42)}Z`,
          tip,
        )
      );
    },
    bolt = (d: string) => p.line(d, fin, 1.6, 0.45) + p.line(d, "#fffbe0", 0.7);
  return (
    p.glow(32, 20, 20, fin, 0.35) +
    [...Array(15)]
      .map((_, i) => spine(i, 15, 7, i % 2 ? 18.8 : 17.2, 0.5, 2.1, fin))
      .join("") +
    [...Array(15)]
      .map((_, i) => spine(i, 15, 7, 15.2, 0, 2.2, tone(fin, 0.3)))
      .join("") +
    p.form(oval(cx, cy, 11, 10), color, {
      inner:
        p.mark(oval(32, 27.5, 7.5, 4), tone(color, 0.3), 0.6) +
        [
          [25.5, 15.5],
          [29.7, 13.3],
          [34.3, 13.3],
          [38.5, 15.5],
        ]
          .map(([x, y]) => p.mark(oval(x, y, 1.1), tone(color, 0.45), 0.8))
          .join(""),
    }) +
    bolt("M14 8 18 9.5 16.8 12 20.5 13") +
    bolt("M50.5 9 46.5 11 48 13.5 44.5 14.5") +
    bolt("M9.5 25 13 24 13.5 27 17 26") +
    bolt("M54.5 27.5 51 26 50.5 29 47 27.5") +
    p.eye(27.8, 20.5, 3.4, 0.05) +
    p.eye(36.4, 20.5, 3.4, 0.05) +
    p.blush(24.6, 25, 1.5) +
    p.blush(39.6, 25, 1.5) +
    p.line("M29.5 26 31 27.3 32.3 26 33.6 27.3 35 26", ink, 1)
  );
};

/** Opened up once, went pink, never got over it. */
const blushingClam: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.62),
    ribs = (y0: number, y1: number) =>
      [10, 17.5, 25, 32, 39, 46.5, 54]
        .map(
          (x) =>
            `M32 ${y0}Q${(32 + x) / 2 + (x - 32) * 0.12} ${(y0 + y1) / 2} ${x} ${y1}`,
        )
        .join("");
  return (
    // The upper shell, open behind it all.
    p.form(
      "M8 21C5 17 7 12.5 10.5 11.5C10.5 7 15 4.5 18.5 5.5C20.5 2 26 1 29 3C31 1.2 35.5 1.2 37.5 3.2C41 1.5 46 3 47.5 6.5C51.5 6 55 9 54.5 12.5C58 14 59 18 56 21.5Q32 30 8 21Z",
      color,
      {
        inner:
          p.line(ribs(27, 3), tone(color, -0.25), 1, 0.7) +
          p.line("M9 15Q32 2.5 55.5 15.5", tone(color, 0.55), 1.2, 0.5),
      },
    ) +
    p.form("M10 21.5Q32 9.5 54 21.5Q46 30 32 30Q18 30 10 21.5Z", "#a8405a", {
      ink,
      line: 0.8,
      shadow: false,
    }) +
    p.form(scallop(32, 24, 19.5, 5.5, 16, 0.9), "#ff9fb0", {
      ink,
      line: 0.8,
      low: 0.12,
    }) +
    // The pearl.
    p.glow(32, 16.5, 11, "#fffbe8", 0.6) +
    p.form(oval(32, 18, 6), fin, {
      ink: "#8a7a86",
      line: 0.8,
      stops: ["#ffffff", fin, "#e4c8dc"],
      inner: p.mark(oval(34.5, 20.5, 2.8, 1.7), "#bfe8f0", 0.6),
    }) +
    p.mark(oval(29.8, 15.6, 1.5, 1.1), "#fff") +
    p.mark(star(38.5, 12.5, 1.9), "#fff") +
    // The lower shell, its face.
    p.form(
      "M7 23.5Q13 27.5 19 25.5Q25.5 29 32 26.5Q38.5 29 45 25.5Q51 27.5 57 23.5C59.5 30 50 38 32 38C14 38 4.5 30 7 23.5Z",
      color,
      {
        inner: p.line(ribs(41, 25), tone(color, -0.2), 0.9, 0.5),
      },
    ) +
    p.eye(24.5, 30.3, 3, 0.05) +
    p.eye(39.5, 30.3, 3, 0.05) +
    p.blush(18.8, 32.5, 2.6) +
    p.blush(45.2, 32.5, 2.6) +
    p.smile(32, 32.6, 1.8, ink)
  );
};

/** A baby hammerhead that bonks everything, gently. */
const malletPup: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    wood = "#c08a52";
  return (
    p.form(
      "M13 23C8 17 5 10 1.5 7.5C1 14 2.5 18 5.5 22C3.5 26 3 29.5 4 33C8 31.5 12 28.5 14.5 26Z",
      color,
    ) +
    p.form("M27 14C28 7 32.5 2.5 38 1.8C37 6 38.5 10 41.5 13.5Z", color) +
    p.form("M27 31C23 33 20 36 19.5 39C25 39 31 36.5 34 32.5Z", color) +
    p.form(
      "M11 23.5C16 15 28 11 40 12.5C47 13.5 51 17 51 22C51 28 45 32.5 36 33C26 33.5 17 30 11 23.5Z",
      color,
      {
        inner:
          p.mark("M9 26C20 27 34 29 54 24V40H9Z", fin, 0.95) +
          p.line(
            "M36.5 17Q34.5 20.5 36.5 24M39.8 17Q37.8 20.5 39.8 24M33.2 17.5Q31.5 20.5 33.2 23.5",
            ink,
            0.9,
            0.7,
          ),
      },
    ) +
    p.form("M37 28.5C33.5 31 31 35 31.5 38.5C37 38 42 34.5 43.5 30.5Z", color, {
      line: 0.9,
    }) +
    // The mallet: a head across the front, banded like the real tool.
    p.form(
      "M46 6.5C46.5 3.5 50 2 54 2.2C58.5 2.4 61.5 4 61.5 7V30C61.5 33 58.5 34.8 54 35C50 35.2 46.5 33.5 46 31C45.5 24 45.5 13 46 6.5Z",
      wood,
      {
        ink: "#4a2e1c",
        stops: [tone(wood, 0.35), wood, tone(wood, -0.2)],
        inner:
          p.line(
            "M50 0Q49 18 50 38M54.5 0Q55.5 18 54 38M58.5 0Q57.5 18 58.5 38",
            tone(wood, -0.3),
            0.7,
            0.5,
          ) +
          p.mark("M44 11.5H64V26H44Z", color) +
          p.line("M44 11.5H64M44 26H64", ink, 0.9),
      },
    ) +
    p.eye(54, 7, 3.1) +
    p.eye(54, 30.3, 3.1) +
    p.blush(50.3, 15, 1.7) +
    p.blush(50.3, 23, 1.7) +
    p.line("M57.5 14.5Q54.2 18.7 57.5 23", ink, 1.1) +
    p.mark("M57 15.8 58.8 16.8 56.6 17.6Z", "#fff")
  );
};

/** Five arms, zero worries. */
const sunnyStarfish: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    cx = 32,
    cy = 21.4,
    arm = (k: number, r: number, wide = 1) => {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      return [
        cx + Math.cos(a) * r * 1.16 * wide,
        cy + Math.sin(a) * r * 0.97,
      ] as const;
    },
    f = (q: readonly [number, number]) =>
      `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  let body = "";
  for (let i = 0; i < 5; i++) {
    const tipL = arm(i * 2 - 0.3, 20),
      tipR = arm(i * 2 + 0.3, 20),
      tip = arm(i * 2, 21.5),
      inn = arm(i * 2 + 1, 10.5);
    body += `${i ? "L" : "M"}${f(tipL)}Q${f(tip)} ${f(tipR)}Q${f(arm(i * 2 + 0.7, 12))} ${f(inn)}Q${f(arm(i * 2 + 1.3, 12))} ${f(arm(i * 2 + 1.7, 20))}`;
  }
  body += "Z";
  const dot = (k: number, r: number, s: number) => {
    const [x, y] = arm(k * 2, r);
    return (
      p.mark(oval(x, y, s), fin) +
      p.mark(oval(x - s * 0.25, y - s * 0.3, s * 0.35), "#fff", 0.8)
    );
  };
  return (
    p.glow(32, 20, 20, fin, 0.45) +
    p.form(body, color, {
      line: 1.1,
      inner: `<path d="${body}" stroke="${tone(color, -0.2)}" stroke-width="4" opacity=".35"/>`,
    }) +
    [0, 1, 2, 3, 4].map((k) => dot(k, 17.5, 1.1) + dot(k, 14, 1.4)).join("") +
    p.blush(22.5, 25.3, 2) +
    p.blush(42.5, 25.3, 2) +
    // The shades.
    p.line("M19.5 17 24 18.3M45 17 41 18.3", "#1c2240", 1.4) +
    p.form(
      "M22 16.8H31.3C31.8 21.5 30 24 26.5 24C23 24 21.5 21 22 16.8Z",
      "#28305c",
      { ink: "#10142a", stops: ["#3f4f94", "#1c2240"], shadow: false },
    ) +
    p.form(
      "M33 16.8H42.3C42.8 21 41.3 24 37.8 24C34.3 24 32.5 21.5 33 16.8Z",
      "#28305c",
      { ink: "#10142a", stops: ["#3f4f94", "#1c2240"], shadow: false },
    ) +
    p.line("M31 18Q32.2 17 33.3 18", "#10142a", 1.3) +
    p.line(
      "M24 21.5 27 17.8M26 22.3 28.5 19M35.5 21.5 38.5 17.8",
      "#fff",
      0.9,
      0.75,
    ) +
    p.line("M28 26.8Q32.5 30.3 37 26.3", ink, 1.1) +
    p.line("M36.6 25.5 37.6 27", ink, 0.9)
  );
};

/** On a windy day, tie a string to it. (Do not.) */
const kiteFlyingfish: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    bow = (x: number, y: number, c: string) =>
      p.flat(
        `M${x} ${y}L${x - 2.8} ${y - 2}V${y + 2}ZM${x} ${y}L${x + 2.8} ${y - 2}V${y + 2}Z`,
        c,
        { line: 0.6 },
      ),
    kite = (d: string, cross: string, panels: [string, string][]) =>
      p.form(d, fin, {
        ink,
        inner:
          panels.map(([q, c]) => p.mark(q, c)).join("") +
          p.line(cross, "#8a5a32", 1),
      });
  return (
    // The far wing, the tail's string and its bows.
    kite(
      "M37 17 44 1.5 57.5 6.5 47 19Z",
      "M44 1.5 45.5 19M37.5 12.5 57.5 6.5",
      [["M44 1.5 57.5 6.5 45 10Z", "#ffd65b"]],
    ) +
    p.line("M10 24C6 27 9 30.5 5.5 32.5C2.5 34.5 4 37 1.8 38.3", ink, 0.9) +
    bow(7.5, 29.5, "#ff7a8f") +
    bow(4.5, 34.5, "#ffd65b") +
    p.form(
      "M14 21.5 3.5 11.5C5.5 17 6 20 5.5 23C6.5 25.5 7 27 6.5 30L15 24.5Z",
      color,
    ) +
    p.form(
      "M10 22C18 17 34 14.5 47 15.5C55 16 60.5 18.5 60.5 21.5C60 25.5 52 28 43 28C30 28 18 26 10 22Z",
      color,
      {
        inner:
          p.mark("M8 23.5C24 25.5 44 26 63 21V34H8Z", "#eaf8ff", 0.95) +
          p.line("M16 21.8Q32 19.5 44 20.5", tone(color, 0.55), 1.2, 0.8),
      },
    ) +
    // The near wing: a kite, sticks and all.
    kite(
      "M40 21.5 27.5 1.8 9.5 7.5 22 20.5Z",
      "M27.5 1.8 24.5 20.8M9.5 7.5 38 18.5",
      [
        ["M27.5 1.8 9.5 7.5 26 13.5Z", "#ff7a8f"],
        ["M26 13.8 40 21.5 24 21Z", "#ffd65b"],
      ],
    ) +
    p.form("M37 26.5 30 37.5 41.5 33 43.5 27Z", "#ffd65b", { ink, line: 0.9 }) +
    p.line("M37.5 27 38.5 33", "#8a5a32", 0.8) +
    p.line("M47.5 17.5Q45.5 21 47.5 25", ink, 0.9, 0.8) +
    p.eye(53, 19.8, 2.7) +
    p.blush(51, 24.2, 1.4) +
    p.line("M60 22.3Q58.3 23.8 56.6 23.3", ink, 0.9)
  );
};

/** Writes its own fan mail. */
const inkdropSquid: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.65),
    arm = (...q: [number, number, number][]) =>
      p.form(tube(q), tone(color, 0.12), { line: 0.8, ink }),
    drop = (x: number, y: number, r: number) =>
      p.flat(
        `M${x} ${y - r * 1.9}C${x + r * 0.5} ${y - r} ${x + r} ${y - r * 0.4} ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}C${x - r} ${y - r * 0.4} ${x - r * 0.5} ${y - r} ${x} ${y - r * 1.9}Z`,
        "#4a3a8e",
        { line: 0, shadow: false },
      ) + p.mark(oval(x - r * 0.3, y - r * 0.1, r * 0.25), "#fff", 0.7);
  return (
    p.form("M15 14C9 12 3.5 14.5 2 19.5C7 21.5 12.5 21 17 19Z", fin, {
      line: 0.9,
      ink,
    }) +
    p.form("M21 9.5C19.5 5 22.5 1.5 28 1C29.5 5.5 28 10.5 25 13Z", fin, {
      line: 0.9,
      ink,
    }) +
    arm([44, 22, 4.5], [51, 19, 3.6], [57, 20.5, 2.8], [60.5, 17, 2]) +
    arm([44, 27, 4.5], [50, 31, 3.8], [56, 30.5, 3], [60, 33.5, 2]) +
    arm([41, 29, 4.5], [45, 34.5, 3.8], [51, 35.8, 3], [54, 38.5, 1.8]) +
    arm([37, 30.5, 4.5], [38, 35.5, 3.6], [43, 38, 2.4]) +
    // The quill it holds.
    p.form(
      "M58.5 3C61.5 6.5 60.5 13 55.5 18L52.5 22 52 21.3 53.2 16.5C52.5 11 54.5 6 58.5 3Z",
      "#fff6e2",
      {
        ink: "#5a4a5a",
        line: 0.8,
        inner: p.line(
          "M58 4.5Q56.5 12 52.5 21M54.5 12 57 10.5M54 15.5 56.5 14.5",
          "#b8a48a",
          0.7,
        ),
      },
    ) +
    p.form(
      tube([
        [39, 24, 4.5],
        [48.5, 25.8, 3.8],
        [54, 23, 3],
        [54.5, 19, 2.4],
        [51.5, 18.5, 1.7],
      ]),
      tone(color, 0.12),
      { line: 0.8, ink },
    ) +
    // A drop of ink with a face, over the roots of all its arms.
    p.form(
      "M9 4.5C17 6 28 7.5 36.5 12.5C45 17.5 47.5 24 44 29C40 34.5 31 34 24.5 28C17 21.5 14 11 9 4.5Z",
      color,
      {
        inner:
          p.mark(oval(21, 14, 2.2, 1.5), fin, 0.55) +
          p.mark(oval(26, 11.5, 1.3, 0.9), fin, 0.55) +
          p.mark(oval(23.5, 20, 1.4, 1), fin, 0.55) +
          p.mark(oval(30, 14.5, 1, 0.7), fin, 0.55),
      },
    ) +
    drop(52, 27.5, 1) +
    drop(8.5, 29, 2.3) +
    drop(14.5, 34.5, 1.5) +
    drop(4.5, 36, 1.1) +
    p.eye(33, 21.5, 3.5) +
    p.eye(41.5, 20.5, 3) +
    p.blush(31.8, 27, 1.7) +
    p.blush(43.5, 25.3, 1.2) +
    p.smile(38, 26, 1.7, ink)
  );
};

/** Three naps deep. Do not disturb. */
const daydreamJelly: FishDrawing = (p, color, fin) => {
  const ink = tone(color, -0.6),
    frill = (...q: [number, number, number][]) =>
      p.form(tube(q), fin, { line: 0.7, opacity: 0.95 }),
    thread = (d: string) =>
      p.line(d, ink, 1.8) + p.line(d, tone(color, 0.35), 0.9);
  return (
    p.glow(32, 19, 19, color, 0.35) +
    thread("M17 20C14 26 18 30 14.5 37.5") +
    thread("M47 20C50 26 46 30 49.5 37.5") +
    thread("M23.5 22C22 28 24.5 32 21.5 38") +
    thread("M40.5 22C42 28 39.5 32 42.5 38") +
    frill([29, 20, 5], [26.5, 26, 4.5], [30, 31, 4], [27, 38, 1]) +
    frill([35, 20, 5], [38, 26, 4.5], [34, 31, 4], [37, 38, 1]) +
    // The bell and its hem.
    p.form(
      "M11 21C9.5 9 19 1.5 32 1.5C45 1.5 54.5 9 53 21Q50 25 46 22Q42.5 26 39 22.5Q35.5 26.5 32 22.5Q28.5 26.5 25 22.5Q21.5 26 18 22Q14 25 11 21Z",
      color,
      {
        stops: [tone(color, 0.55), color, fin],
        inner:
          // Clouds and a star, drifting about in its head.
          p.mark(
            "M15 12.5C15 10 18.5 9.5 19.5 11C20.5 8.5 25 9 25 12C27 12 27 14.5 25 14.5H16.5C14.5 14.5 14 13 15 12.5Z",
            "#fff",
            0.75,
          ) +
          p.mark(
            "M38.5 7.5C38.5 5.5 41.5 5 42.5 6.5C43.5 5 47 5.5 46.5 8C48 8.5 47.5 10 46 10H39.5C37.8 10 37.5 8 38.5 7.5Z",
            "#fff",
            0.7,
          ) +
          p.mark(star(31, 7, 2.6), "#fff6c0") +
          p.mark(star(48, 14, 1.5), "#fff6c0") +
          p.line("M9 19.5Q32 25 55 19.5", "#fff", 1, 0.5),
      },
    ) +
    p.shut(25.5, 15.8, 2.6, ink) +
    p.shut(38.5, 15.8, 2.6, ink) +
    p.blush(21.5, 19, 1.9) +
    p.blush(42.5, 19, 1.9) +
    p.mark(oval(32, 18.9, 1.2, 1), ink) +
    p.line(
      "M53.5 4.5H57.5L53.5 9H57.5M58.5 11H61.3L58.5 14.3H61.3",
      "#fff",
      1,
      0.85,
    )
  );
};

export const UNCOMMON: Record<string, FishDrawing> = {
  "teapot-hermit": teapotHermit,
  "ribbon-seahorse": ribbonSeahorse,
  "acorn-boxfish": acornBoxfish,
  "cinder-snail": cinderSnail,
  "static-urchin": staticUrchin,
  "blushing-clam": blushingClam,
  "mallet-pup": malletPup,
  "sunny-starfish": sunnyStarfish,
  "kite-flyingfish": kiteFlyingfish,
  "inkdrop-squid": inkdropSquid,
  "daydream-jelly": daydreamJelly,
};
