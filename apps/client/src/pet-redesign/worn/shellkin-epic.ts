import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke, url } from "../kit";
import { onShell, SHELL, SHELL_SEEN, type Seen } from "../shellkin-place";
import { FACE, onBrow, SEEN } from "./shellkin-brow";
import type { WornDraw, WornPieces } from "./worn";

/**
 * What Shellkin's Epics wear (the Rares': shellkin.ts). Each has something
 * on its shell, so it is known from behind too; what is on the shell goes
 * under its head and moves with the shell.
 */
const GOLD = "#ffcc4d";
/** The top of the shell in a view. */
const crownOf = (view: BodyView) => {
  const { x, top } = SHELL[SHELL_SEEN[view]];
  return { x, y: top };
};

/* -------------------------------------------------------------- lantern */

const lantern: WornDraw = (p, view) => {
  const { x, y } = crownOf(view);
  const iron = mix(p.c.accent, "#1c2230", 0.35),
    glass = p.c.trim;
  const strapEnds = [-1, 1].map((s) => {
    const [ex, ey] = onShell(view, 50 + s * 24.6, 70);
    const [mx, my] = onShell(view, 50 + s * 17, 34);
    return `M${f(x + s * 6)} ${f(y + 1)}Q${mx} ${my} ${ex} ${ey}`;
  });
  const straps = strapEnds.join("");
  const at = (d: string, color: string, w = 0) =>
    fill(d, color) + (w ? stroke(d, p.line, w) : "");
  return {
    on: {
      body:
        stroke(straps, p.line, 5) +
        stroke(straps, "#9a6436", 3) +
        stroke(straps, "#d79a5c", 0.8, 0.8) +
        `<g transform="translate(${x} ${f(y + 2)})">` +
        oval(0, -13, 23, 21, url(p, "glow")) +
        // Its foot, its glass and its flame.
        at("M-11 0Q0 3.4 11 0L9 -5.4H-9Z", iron, 1.7) +
        form(
          p,
          "glass",
          "M-8 -5C-11.6 -10 -10.4 -18 -6.6 -22.4H6.6C10.4 -18 11.6 -10 8 -5Q0 -3 -8 -5Z",
          mix(glass, "#ff9d2e", 0.25),
          oval(0, -11, 8, 9, lit(glass, 0.6)) +
            fill(
              "M0 -21C4.6 -15.6 5 -12 4 -8.6C3 -5.8 -3 -5.8 -4 -8.6C-5 -12 -3 -14.6 0 -21Z",
              "#ff8f2b",
            ) +
            fill(
              "M0 -16C2.4 -12.6 2.8 -10.8 2 -8.4C1.4 -6.8 -1.4 -6.8 -2 -8.4C-2.8 -10.8 -1.4 -12.4 0 -16Z",
              "#fff8d0",
            ) +
            stroke("M-7 -9Q-8.4 -14.6 -5.4 -20", "#fff", 1.6, 0.9),
          { w: 1.7 },
        ) +
        // Its cage: two bars and a hoop.
        stroke(
          "M-4.6 -22.4C-7 -16 -6.8 -10 -4.6 -4.6M4.6 -22.4C7 -16 6.8 -10 4.6 -4.6",
          p.line,
          2.6,
        ) +
        stroke(
          "M-4.6 -22.4C-7 -16 -6.8 -10 -4.6 -4.6M4.6 -22.4C7 -16 6.8 -10 4.6 -4.6",
          lit(iron, 0.4),
          1.1,
        ) +
        // Its roof, and the ring it is carried by.
        stroke("M-4 -30.4C-4 -36.4 4 -36.4 4 -30.4", p.line, 3.8) +
        stroke("M-4 -30.4C-4 -36.4 4 -36.4 4 -30.4", GOLD, 1.8) +
        at(
          "M-11 -21.4Q0 -18.6 11 -21.4C9 -25 5 -26 3.6 -30.6H-3.6C-5 -26 -9 -25 -11 -21.4Z",
          iron,
          1.7,
        ) +
        stroke("M-7.4 -23.4Q-3.6 -25.4 -2.6 -28.6", lit(iron, 0.9), 1.2, 0.9) +
        `</g>` +
        strapEnds
          .map((_, i) => {
            const [ex, ey] = onShell(view, 50 + (i ? 1 : -1) * 24.6, 70);
            return `<circle cx="${ex}" cy="${ey}" r="2.7" fill="${GOLD}" stroke="${p.line}" stroke-width="1.2"/>`;
          })
          .join(""),
    },
  };
};

/* ---------------------------------------------------------------- reef */

/** A coral from its foot at 0 0: round-ended branches, lit on their left. */
const CORAL =
  "M0 0C0 -5 -1 -8 -5 -12.4M-1 -7.4C1 -11 1.4 -14 1 -17.4M0 -4.6C4 -7 6.4 -9.4 6.8 -13.4M-3 -10C-3.4 -13 -3 -14.6 -2.6 -16.4M4.4 -8C7 -8.4 9 -9.6 10.4 -11.6";
const coral = (
  p: BodyPaint,
  x: number,
  y: number,
  k: number,
  turn: number,
  tone: string,
) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${turn}) scale(${k})">` +
  stroke(CORAL, p.line, 5.6) +
  stroke(CORAL, tone, 3.4) +
  `<g transform="translate(-.7 -.3)">${stroke(CORAL, lit(tone, 0.8), 0.9, 0.85)}</g></g>`;
const starfish = (
  p: BodyPaint,
  x: number,
  y: number,
  r: number,
  turn: number,
) => {
  const d =
    Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 * Math.PI) / 180;
      const pt = (deg: number, k: number) => {
        const b = a + (deg * Math.PI) / 180;
        return `${f(Math.sin(b) * r * k)} ${f(-Math.cos(b) * r * k)}`;
      };
      return `${i ? "L" : "M"}${pt(-11, 0.9)}Q${pt(0, 1.16)} ${pt(11, 0.9)}Q${pt(24, 0.5)} ${pt(36, 0.46)}Q${pt(48, 0.5)} ${pt(61, 0.9)}`;
    }).join("") + "Z";
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn})">` +
    fill(d, "#ffb347") +
    stroke(d, p.line, 1.4) +
    [0, 72, 144, 216, 288]
      .map(
        (a) =>
          `<circle cy="${f(-r * 0.5)}" r=".8" fill="#fff3d0" transform="rotate(${a})"/>`,
      )
      .join("") +
    `<circle r="1" fill="#fff3d0"/></g>`
  );
};
const coralCrown = (p: BodyPaint, seen: Seen) => {
  const pink = lit(p.c.trim, 0.7),
    red = lit(mix(p.c.accent, p.c.trim, 0.5), 0.3);
  const band = "M-13.6 -5Q0 0.4 13.6 -5L13 0.6Q0 6 -13 0.6Z";
  const mid = FACE[seen] * 11.6;
  return (
    coral(p, -9.6, -3.4, 0.86, -26, red) +
    coral(p, 9.6, -3.4, 0.86, 18, red) +
    coral(p, -0.6, -3, 1.12, -2, pink) +
    form(
      p,
      "crown",
      band,
      GOLD,
      stroke("M-13 -3.4Q0 1.8 13 -3.4", "#fff3c0", 1, 0.9) +
        fill("M6 -8H16V6H6Z", deep(GOLD), 0.45),
      { w: 1.6 },
    ) +
    [-9.4, -5, 5, 9.4]
      .map(
        (dx) =>
          `<circle cx="${dx}" cy="${f(0.5 - Math.abs(dx) * 0.17)}" r="1.5" fill="#fffaf2" stroke="${p.line}" stroke-width=".8"/>`,
      )
      .join("") +
    `<g transform="translate(${f(mid)} ${f(0.4 - Math.abs(mid) * 0.17)}) scale(${seen === "side" ? 0.7 : 1} 1)">` +
    fill(
      "M0 4.4C-3.6 4 -6 1 -5.4 -2Q-4.4 -4 -3 -3.2Q-1.6 -5.4 0 -4Q1.6 -5.4 3 -3.2Q4.4 -4 5.4 -2C6 1 3.6 4 0 4.4Z",
      lit(pink, 0.6),
    ) +
    stroke("M0 3.6L-3.2 -2.4M0 3.6V-3.2M0 3.6L3.2 -2.4", deep(pink), 0.8, 0.7) +
    stroke(
      "M0 4.4C-3.6 4 -6 1 -5.4 -2Q-4.4 -4 -3 -3.2Q-1.6 -5.4 0 -4Q1.6 -5.4 3 -3.2Q4.4 -4 5.4 -2C6 1 3.6 4 0 4.4Z",
      p.line,
      1.3,
    ) +
    `</g>`
  );
};
/** The reef on its shell: corals along its top, a starfish on a plate. */
const reefOnShell = (p: BodyPaint, view: BodyView) => {
  const turned = view === "front3q" || view === "side";
  const stand = (px: number, py: number) => onShell(view, px, py);
  const [ax, ay] = stand(68, 33.6),
    [bx, by] = stand(turned ? 57 : 33.6, turned ? 29.4 : 32.6),
    [cx, cy] = stand(75.4, 40.6),
    [sx, sy] = stand(turned ? 64 : 26.6, turned ? 47 : 48);
  return (
    coral(p, cx, cy, 0.78, 38, p.c.trim) +
    coral(p, ax, ay, 1.06, 18, mix(p.c.body, "#ffffff", 0.12)) +
    coral(p, bx, by, turned ? 0.9 : 1, turned ? -4 : -20, p.c.trim) +
    starfish(p, sx, sy, 6.4, turned ? 14 : -14)
  );
};
const reef: WornDraw = (p, view) => {
  const seen = SEEN[view];
  return {
    front: seen && onBrow(seen, coralCrown(p, seen)),
    back:
      view === "back3q" ? onBrow("turned", coralCrown(p, "front")) : undefined,
    on: { body: reefOnShell(p, view) },
  };
};

/* -------------------------------------------------------------- wizard */

const moon = "M1.6 -3.6A3.8 3.8 0 1 0 1.6 3.6A3 3 0 1 1 1.6 -3.6Z";
const spark = (x: number, y: number, r: number) =>
  fill(
    `M${f(x)} ${f(y - r)}Q${f(x + r * 0.2)} ${f(y - r * 0.2)} ${f(x + r)} ${f(y)}Q${f(x + r * 0.2)} ${f(y + r * 0.2)} ${f(x)} ${f(y + r)}Q${f(x - r * 0.2)} ${f(y + r * 0.2)} ${f(x - r)} ${f(y)}Q${f(x - r * 0.2)} ${f(y - r * 0.2)} ${f(x)} ${f(y - r)}Z`,
    "#ffe27a",
  );
const wizardHat = (p: BodyPaint, seen: Seen | "behind") => {
  const c = p.c.trim;
  const cone =
    "M-12.6 -2C-10 -11 -7.6 -20 -4.4 -28C-1.6 -34.6 5 -38 11.6 -36C15.6 -34.6 17.4 -31 16.4 -27.4C14 -30.4 10.6 -30.6 8.4 -28C8.6 -19 10.6 -10 12.6 -2Q0 3 -12.6 -2Z";
  const brim =
    "M-20.4 -2.6C-16.4 -2.2 -13.4 -5 -11 -4.6Q0 0 11 -4.6C13.4 -5 16.4 -2.2 20.4 -2.6C19.8 2 10 4.6 0 4.6C-10 4.6 -19.8 2 -20.4 -2.6Z";
  const badge = seen === "behind" ? null : FACE[seen] * 9.6;
  return (
    form(
      p,
      "cone",
      cone,
      url(p, "n-trim"),
      fill("M3 -40H22V6H5C7 -8 4 -22 3 -40Z", deep(c), 0.55) +
        stroke(
          "M-5.6 -21Q-1 -18.4 3 -20.4M-1.6 -29Q2 -26 6 -28.4",
          deep(c),
          1.5,
          0.8,
        ) +
        fill("M-15 -9.4Q0 -4.4 15 -9.4V-3Q0 2 -15 -3Z", deep(p.c.accent)) +
        stroke("M-14 -8.4Q0 -3.4 14 -8.4", GOLD, 1.1) +
        spark(-5, -14.6, 3) +
        spark(4.6, -13, 1.9) +
        spark(0.6, -24, 2.4),
      { w: 1.8 },
    ) +
    form(
      p,
      "brim",
      brim,
      lit(c, 0.14),
      stroke("M-18 -1Q0 6.4 18 -1", lit(c, 0.75), 1.1, 0.8),
      { w: 1.8 },
    ) +
    (badge === null
      ? ""
      : `<g transform="translate(${f(badge)} ${f(-3.4 - Math.abs(badge) * 0.12)}) scale(${seen === "side" ? 1.1 : 1.45} 1.45) rotate(-30)"><path d="${moon}" fill="${GOLD}" stroke="${p.line}" stroke-width="1.2" stroke-linejoin="round"/></g>`)
  );
};
/** A soap bubble: clear, a rim of light, and a window's shine. */
const bubble = (p: BodyPaint, x: number, y: number, r: number) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#dff4ff" fill-opacity=".62" stroke="${mix(p.c.accent, p.c.body, 0.4)}" stroke-width="1.4"/>` +
  stroke(
    `M${f(x - r * 0.72)} ${f(y - r * 0.1)}A${f(r * 0.74)} ${f(r * 0.74)} 0 0 1 ${f(x - r * 0.06)} ${f(y - r * 0.74)}`,
    "#fff",
    r * 0.26,
  ) +
  stroke(
    `M${f(x + r * 0.62)} ${f(y + r * 0.34)}A${f(r * 0.72)} ${f(r * 0.72)} 0 0 1 ${f(x + r * 0.16)} ${f(y + r * 0.68)}`,
    "#ff9fe0",
    r * 0.2,
    0.9,
  ) +
  oval(x + r * 0.3, y - r * 0.44, r * 0.13, r * 0.13, "#fff");
const wizard: WornDraw = (p, view) => {
  const seen = SEEN[view];
  const [ax, ay] = onShell(view, 69, 32),
    [bx, by] = onShell(view, 60, 25.4),
    [cx, cy] = onShell(view, 76.6, 41);
  return {
    front: seen && onBrow(seen, wizardHat(p, seen)),
    back:
      view === "back3q"
        ? onBrow("turned", wizardHat(p, "behind"))
        : view === "back"
          ? onBrow("front", wizardHat(p, "behind"))
          : undefined,
    on: {
      body: bubble(p, bx, by, 4) + bubble(p, cx, cy, 5) + bubble(p, ax, ay, 7),
    },
  };
};

/* ------------------------------------------------------------- treasure */

/** A crystal grown from its foot: three faces, the left one lit. */
const crystal = (
  p: BodyPaint,
  [x, y]: readonly [number, number],
  h: number,
  w: number,
  turn: number,
  tone: string,
) => {
  const s = h * 0.72;
  const d = `M${-w} 0L${f(-w * 1.08)} ${f(-s)}L0 ${-h}L${f(w * 1.08)} ${f(-s)}L${w} 0Z`;
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn})">` +
    fill(d, tone) +
    fill(
      `M${-w} 0L${f(-w * 1.08)} ${f(-s)}L0 ${-h}L${f(-w * 0.34)} ${f(-s * 0.86)}V0Z`,
      lit(tone, 0.85),
    ) +
    fill(
      `M${w} 0L${f(w * 1.08)} ${f(-s)}L0 ${-h}L${f(w * 0.44)} ${f(-s * 0.86)}V0Z`,
      deep(tone),
      0.75,
    ) +
    stroke(
      `M${f(-w * 0.68)} ${f(-s * 0.78)}V${f(-s * 0.3)}`,
      "#fff",
      1.1,
      0.95,
    ) +
    stroke(d, p.line, 1.6) +
    `</g>`
  );
};
/** A cut gem set in gold in the middle of a plate. */
const setGem = (
  p: BodyPaint,
  [x, y]: readonly [number, number],
  r: number,
  tone: string,
) => {
  const k = r * 0.72;
  const d = `M${-r} 0L${f(-r * 0.5)} ${-k}H${f(r * 0.5)}L${r} 0L0 ${r}Z`;
  return (
    `<g transform="translate(${x} ${y})">` +
    `<ellipse rx="${f(r * 1.36)}" ry="${f(r * 1.22)}" fill="${GOLD}" stroke="${p.line}" stroke-width="1.4"/>` +
    stroke(
      `M${f(-r * 1.05)} ${f(-r * 0.3)}Q${f(-r * 0.6)} ${f(-r * 0.98)} ${f(r * 0.2)} ${f(-r * 1.02)}`,
      "#fff3c0",
      1,
    ) +
    fill(d, tone) +
    fill(`M${-r} 0L${f(-r * 0.5)} ${-k}L${f(-r * 0.3)} 0Z`, lit(tone, 0.9)) +
    fill(
      `M${f(-r * 0.5)} ${-k}H${f(r * 0.5)}L${f(r * 0.3)} 0H${f(-r * 0.3)}Z`,
      lit(tone, 0.5),
    ) +
    fill(`M${r} 0L0 ${r}L${f(r * 0.3)} 0Z`, deep(tone), 0.75) +
    stroke(d, p.line, 1.2) +
    `</g>`
  );
};
const treasure: WornDraw = (p, view) => {
  const teal = p.c.trim,
    rose = "#ff6f91",
    violet = "#9b7bff";
  const at = (x: number, y: number) => onShell(view, x, y);
  // In profile and turned, its head is clear of the middle plates.
  const open = view !== "front" && view !== "front3q";
  return {
    on: {
      body:
        crystal(p, at(37.6, 32.6), 14, 3.6, -34, violet) +
        crystal(p, at(62.4, 32.6), 14, 3.6, 34, rose) +
        crystal(p, at(43, 31.4), 19, 4.2, -15, rose) +
        crystal(p, at(57, 31.4), 18, 4, 16, teal) +
        crystal(p, at(50, 32.4), 24, 5, 0, teal) +
        // Gold where they broke through.
        fill(
          `M${at(33.4, 34).join(" ")}Q${at(50, 28.6).join(" ")} ${at(66.6, 34).join(" ")}Q${at(62, 38.4).join(" ")} ${at(57, 35.4).join(" ")}Q${at(50, 40.4).join(" ")} ${at(43, 35.4).join(" ")}Q${at(38, 38.4).join(" ")} ${at(33.4, 34).join(" ")}Z`,
          GOLD,
        ) +
        stroke(
          `M${at(33.4, 34).join(" ")}Q${at(38, 38.4).join(" ")} ${at(43, 35.4).join(" ")}Q${at(50, 40.4).join(" ")} ${at(57, 35.4).join(" ")}Q${at(62, 38.4).join(" ")} ${at(66.6, 34).join(" ")}`,
          p.line,
          1.5,
        ) +
        setGem(p, at(29, 47), 4.4, rose) +
        setGem(p, at(71, 47), 4.4, violet) +
        (open ? setGem(p, at(50, 50), 5, teal) : ""),
    },
  };
};

export const SHELLKIN_EPIC: WornPieces = {
  "shell-lantern": lantern,
  "coral-crown": reef,
  "wizard-hat": wizard,
  "gem-shell": treasure,
};
