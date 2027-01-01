import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import { deep, f, fill, lit, oval, stroke, url } from "../kit";
import type { Refits } from "../registry";
import { onShell } from "../shellkin-place";
import { added } from "./refit";

/**
 * What Shellkin's Legendaries carry on their shells beside their own piece
 * (pets/legend/): seen from every side, from behind too.
 */
type Spot = readonly [number, number];

/* -------------------------------------------------------- golden fortress */

/** A round tower on the shell's shoulder: battlements and a cone roof. */
const tower = (p: BodyPaint, [x, y]: Spot, k: number) => {
  const gold = p.c.body;
  const wall = "M-5 1V-11H5V1Q0 3 -5 1Z";
  const roof =
    "M-7 -11Q0 -8.6 7 -11C4.4 -14 2 -18 0 -24C-2 -18 -4.4 -14 -7 -11Z";
  return (
    `<g transform="translate(${x} ${y}) scale(${k} 1)">` +
    fill(wall, lit(gold, 0.3)) +
    fill("M1.6 2V-11H5V1Q3 2 1.6 2Z", deep(gold), 0.6) +
    stroke("M-4 -7H-1.6M0 -3H2.4M-3.6 -2H-1.6", deep(gold), 0.9, 0.8) +
    `<path d="M-1.5 -4.6V-7Q0 -8.8 1.5 -7V-4.6Z" fill="${p.line}"/>` +
    stroke(wall, p.line, 1.6) +
    fill(roof, p.c.trim) +
    fill("M1 -10.2Q4 -10 7 -11C4.4 -14 2 -18 0 -24Z", deep(p.c.trim), 0.6) +
    stroke("M-3.4 -12.6Q-1.4 -16 -0.6 -19", "#fff", 1, 0.6) +
    stroke(roof, p.line, 1.6) +
    `<circle cy="-24.4" r="1.7" fill="${lit(gold, 0.4)}" stroke="${p.line}" stroke-width="1"/></g>`
  );
};
/** The wall between its towers, along the shell's shoulder. */
const wall = (p: BodyPaint, view: BodyView) => {
  const pts = [28, 35, 42, 50, 58, 65, 72].map((x) =>
    onShell(view, x, 31.6 + ((x - 50) / 22) ** 2 * 8.4),
  );
  const d = `M${pts.map((q) => q.join(" ")).join("L")}`;
  return (
    stroke(d, p.line, 9) +
    stroke(d, lit(p.c.body, 0.24), 6.4) +
    pts
      .slice(0, -1)
      .map(([x, y], i) => {
        const [nx, ny] = pts[i + 1]!;
        const mx = f((x + nx) / 2),
          my = f((y + ny) / 2 - 4.4);
        return `<rect x="${f(mx - 1.9)}" y="${f(my - 2)}" width="3.8" height="4.4" rx=".8" fill="${lit(p.c.body, 0.36)}" stroke="${p.line}" stroke-width="1.2"/>`;
      })
      .join("") +
    stroke(d, deep(p.c.accent), 1, 0.7)
  );
};
const ruby = (p: BodyPaint, [x, y]: Spot, r: number, tone: string) =>
  `<circle cx="${x}" cy="${y}" r="${f(r * 1.4)}" fill="#fff1a8" stroke="${p.line}" stroke-width="1.2"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${tone}"/>` +
  oval(x + r * 0.3, y + r * 0.4, r * 0.5, r * 0.36, deep(tone), 0.7) +
  oval(x - r * 0.3, y - r * 0.36, r * 0.34, r * 0.24, "#fff", 0.95);

/* ------------------------------------------------------- abyssal emperor */

/** A spiny fin along the shell's crest, its web lit from within. */
const FIN = [
  [27, 41, 9],
  [33.4, 35.4, 13],
  [41, 31, 17],
  [50, 28.6, 20],
  [59, 31, 17],
  [66.6, 35.4, 13],
  [73, 41, 9],
] as const;
const fin = (p: BodyPaint, view: BodyView) => {
  const tips = FIN.map(([x, y, h]) => {
    const [bx, by] = onShell(view, x, y);
    const lean = ((x - 50) / 23) * 0.8;
    return {
      bx,
      by,
      tx: f(bx + Math.sin(lean) * h),
      ty: f(by - Math.cos(lean) * h),
    };
  });
  const web =
    `M${tips[0]!.bx} ${tips[0]!.by}L${tips[0]!.tx} ${tips[0]!.ty}` +
    tips
      .slice(1)
      .map(
        ({ bx, by, tx, ty }, i) =>
          `Q${f((tips[i]!.bx + bx) / 2 + (tips[i]!.tx + tx - tips[i]!.bx - bx) * 0.26)} ${f((tips[i]!.by + by) / 2 + (tips[i]!.ty + ty - tips[i]!.by - by) * 0.26)} ${tx} ${ty}`,
      )
      .join("") +
    `L${tips[6]!.bx} ${tips[6]!.by}Z`;
  const spines = tips
    .map(({ bx, by, tx, ty }) => `M${bx} ${by}L${tx} ${ty}`)
    .join("");
  return (
    fill(web, mix(p.c.trim, p.c.body, 0.35)) +
    fill(web, url(p, "glow"), 0.9) +
    stroke(web, p.line, 1.8) +
    stroke(spines, p.line, 2.6) +
    stroke(spines, lit(p.c.trim, 0.5), 1.1) +
    tips
      .map(
        ({ tx, ty }) =>
          oval(tx, ty, 3, 3, p.c.trim, 0.35) +
          oval(tx, ty, 1.5, 1.5, lit(p.c.trim, 0.8)),
      )
      .join("")
  );
};
/** Lights of the deep on its plates. */
const LIGHTS = [
  [50, 46, 2.6],
  [41, 48, 1.5],
  [59, 48, 1.5],
  [28, 52, 2.1],
  [72, 52, 2.1],
  [24, 61, 1.4],
  [76, 61, 1.4],
  [36, 64, 1.6],
  [64, 64, 1.6],
  [50, 65, 1.9],
] as const;
const deepLights = (p: BodyPaint, view: BodyView) =>
  LIGHTS.map(([x, y, r]) => {
    const [px, py] = onShell(view, x, y);
    return (
      oval(px, py, r * 2.1, r * 1.9, p.c.trim, 0.32) +
      oval(px, py, r, r * 0.9, p.c.trim) +
      oval(px, py, r * 0.5, r * 0.45, "#fff")
    );
  }).join("");

/* ------------------------------------------------------------- moon tide */

/** A wave curling up the shell from its rim, foam on its lip. */
const wave = (p: BodyPaint, [x, y]: Spot, k: number, dir: 1 | -1) => {
  const d =
    "M-16 6C-13 -4 -7 -13 2 -14.6C10 -16 16 -11 15 -5C14.4 -1 9.6 0 8 -3C9 -6 7 -8 4 -7C-1 -5 0 2 6 6Z";
  const water = mix(p.c.body, "#6fd3ff", 0.55);
  return (
    `<g transform="translate(${x} ${y}) scale(${f(dir * k)} ${k})">` +
    fill(d, water) +
    fill("M-6 6C-6 -3 -2 -10 5 -11C0 -7 -2 0 0 6Z", lit(water, 0.6), 0.8) +
    stroke("M-10 5C-8 -3 -4 -9 2 -11", deep(water), 1.3, 0.7) +
    stroke(
      "M-13.6 0C-10.4 -8 -5 -13 2 -14.4C9 -15.6 15 -11 14.8 -6",
      "#ffffff",
      2.6,
    ) +
    stroke(d, p.line, 1.7) +
    oval(11.6, -16.4, 1.7, 1.7, "#fff") +
    oval(17, -12, 1.2, 1.2, "#fff") +
    `</g>`
  );
};
const pearl = (p: BodyPaint, [x, y]: Spot, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4f0ff" stroke="${p.line}" stroke-width="1.2"/>` +
  oval(x + r * 0.3, y + r * 0.34, r * 0.5, r * 0.36, p.c.body, 0.35) +
  oval(x - r * 0.3, y - r * 0.34, r * 0.32, r * 0.26, "#fff");

export const SHELLKIN_REFITS: Refits = {
  "fortress-turret": (p, view, own) => {
    const k = view === "front" || view === "back" ? 1 : 0.92;
    const { body, ...rest } = own;
    const keep = body?.over ?? "";
    return added(rest, "body", {
      over:
        wall(p, view) +
        keep +
        tower(p, onShell(view, 26.4, 40), k) +
        tower(p, onShell(view, 73.6, 40), k) +
        ruby(p, onShell(view, 25.6, 60), 2.8, p.c.trim) +
        ruby(p, onShell(view, 74.4, 60), 2.8, p.c.trim) +
        (view === "front" || view === "front3q"
          ? ""
          : ruby(p, onShell(view, 50, 49), 3.4, p.c.trim)),
    });
  },
  "lure-crown": (p, view, own) =>
    added(own, "body", { under: fin(p, view), over: deepLights(p, view) }),
  "moon-staff": (p, view, own) => {
    const { body, ...rest } = own;
    return added(rest, "body", {
      over:
        (body?.over ?? "") +
        wave(p, onShell(view, 72, 44), 1, 1) +
        wave(p, onShell(view, 28, 44), 1, -1) +
        pearl(p, onShell(view, 41.6, 36.4), 2.6) +
        pearl(p, onShell(view, 58.4, 36.4), 2.6),
    });
  },
};
