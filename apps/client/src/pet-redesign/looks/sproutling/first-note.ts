import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, lit, oval, stroke } from "../../kit";
import { CROWN, leaf } from "../../leaf";
import { put, ring } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { onBody } from "./wrap";

const BARK = "#a4683c";
/** A tuning fork of twigs, (0, 0) its foot, buds just open at its ends. */
function twigFork(p: BodyPaint) {
  const u =
    "M0 3V-6M0 -6C-9 -6 -12 -11 -11.4 -18L-12 -31M0 -6C9 -6 12 -11 11.4 -18L12 -31";
  const spur = "M-11.6 -21L-17.4 -26M11.6 -17L17 -21";
  const bud = (x: number, y: number, turn: number, k = 1) =>
    put(
      fill("M0 1C-4 -2 -3.4 -7.6 0 -10.6C3.4 -7.6 4 -2 0 1Z", p.c.trim) +
        fill("M0 1C4 -2 3.4 -7.6 0 -10.6Z", deep(p.c.accent), 0.45) +
        stroke("M0 1C-4 -2 -3.4 -7.6 0 -10.6C3.4 -7.6 4 -2 0 1Z", p.line, 1.5),
      x,
      y,
      { turn, sx: k },
    );
  return (
    stroke(spur, p.line, 5) +
    stroke(u, p.line, 7.2) +
    stroke(spur, BARK, 2.6) +
    stroke(u, BARK, 4.6) +
    stroke(
      "M-12.4 -28L-12 -19C-12.6 -13 -10 -8.4 -3 -7.4M10.6 -28L10.4 -19",
      lit(BARK, 0.6),
      1.3,
      0.9,
    ) +
    `<circle cx="0" cy="-5.6" r="2" fill="${lit(BARK, 0.45)}" stroke="${deep(BARK)}" stroke-width="1"/>` +
    bud(-12, -31, -8) +
    bud(12, -31, 8) +
    bud(-17, -25.6, -48, 0.8) +
    bud(16.6, -20.6, 52, 0.8)
  );
}
/** The tune in its head, in bloom: it grows on a stalk from the fork's crotch. */
const note = (p: BodyPaint) => {
  const gold = "#ffcf4a";
  const d = "M3 0V-13C6 -11 9 -10 7.4 -5.4";
  const stalk = "M1 13C-1.6 10 1.6 7 -0.4 3";
  const sprig = "M0.4 8.6C3 5.4 6 5.4 7.6 6.6C6 9.6 3 10.4 0.4 8.6Z";
  return (
    stroke(stalk, p.line, 4) +
    stroke(stalk, p.c.trim, 2) +
    fill(sprig, p.c.trim) +
    stroke(sprig, p.line, 1.3) +
    stroke(d, p.line, 4.4) +
    `<ellipse cx="-0.4" cy="0.6" rx="5" ry="4" transform="rotate(-18)" fill="${gold}" stroke="${p.line}" stroke-width="1.6"/>` +
    stroke(d, gold, 2) +
    oval(-2, -0.8, 1.5, 1, "#ffffff", 0.9)
  );
};
/** Its coat's rows: how high round it, how many leaves, how long each. */
const ROWS = [
  { lat: 30, n: 11, long: 13 },
  { lat: 8, n: 13, long: 13 },
  { lat: -14, n: 14, long: 12.4 },
  { lat: -36, n: 13, long: 10.4 },
];
/** A coat of new leaves, open at its face: the lowest row laid first. */
function coat(p: BodyPaint, view: BodyView) {
  const at = onBody(view);
  const c = p.c.accent;
  return [...ROWS]
    .reverse()
    .map(({ lat, n, long }, row) =>
      ring((lon) => at(lon, lat), n, row % 2 ? 180 / n : 0)
        .filter((s) => {
          const lon = ((s.lon + 540) % 360) - 180;
          const open = [66, 68, 76, view === "side" ? 34 : -1][
            ROWS.length - 1 - row
          ]!;
          return s.z > -0.05 && Math.abs(lon) > open;
        })
        .map((s) => {
          const w = 1.6 + 4.4 * s.wide;
          const lean = (s.x - 50) * 0.03;
          const y = s.y + s.z * 2;
          const d = `M${s.x} ${f(y - 3)}C${f(s.x - w * 1.3)} ${f(y - 1)} ${f(s.x - w)} ${f(y + long * 0.6)} ${f(s.x + lean)} ${f(y + long - 1)}C${f(s.x + w)} ${f(y + long * 0.6)} ${f(s.x + w * 1.3)} ${f(y - 1)} ${s.x} ${f(y - 3)}Z`;
          const tone = [lit(c, 0.12), lit(p.c.trim, 0.1), lit(c, 0.34)][
            (s.i + row) % 3
          ]!;
          return (
            fill(d, tone) +
            stroke(
              `M${s.x} ${f(y)}L${f(s.x + lean * 0.8)} ${f(y + long * 0.68)}`,
              mix(tone, deep(c), 0.5),
              1,
              0.7,
            ) +
            stroke(d, p.line, 1.5)
          );
        })
        .join(""),
    )
    .join("");
}
/** A treble clef in gold on its back, on a stave: (0, 0) its middle. */
const clef = (p: BodyPaint) => {
  const gold = "#ffcf4a";
  const d =
    "M1 13.6C-1.4 15.4 -4 13.4 -2.6 11.6M1 13.6C3 12 1.6 6 0.6 0C-0.4 -6 -1.6 -10.4 1.6 -14C4.6 -10.6 3.4 -6.4 -0.6 -3C-5.6 1 -6.6 7.6 0 8.4C6 8.6 7 1.6 1.8 1.4C-1.8 1.4 -2.4 4.8 0 5.8";
  return (
    stroke(d, p.line, 5.4) +
    stroke(d, gold, 2.8) +
    stroke("M1.4 -12C3 -9.6 1.6 -6.6 -0.4 -4.6", "#fff3b8", 0.9)
  );
};
const stave = (p: BodyPaint, wide: number) =>
  [-6, 0, 6]
    .map((y) => {
      const d = `M${-wide} ${y - 1.6}Q0 ${y + 2.6} ${wide} ${y - 1.6}`;
      return stroke(d, p.line, 3) + stroke(d, "#fff6d8", 1.5);
    })
    .join("");
const CLEF: Partial<Record<BodyView, { x: number; sx: number }>> = {
  back: { x: 50, sx: 1 },
  back3q: { x: 58, sx: 0.84 },
};

/** First Note: a fork of twigs that hums, a coat of leaves with its tune on it. */
const draw: LookDraw = (p, view) => {
  const { x } = CROWN[view];
  const at = CLEF[view];
  const low = (dir: 1 | -1) =>
    leaf(p, x, 38, {
      long: 15,
      half: 5,
      up: 14,
      dir,
      arch: 3,
      veins: false,
      w: 1.5,
    });
  return {
    body: { marks: " " },
    on: {
      body:
        coat(p, view) +
        (at
          ? put(stave(p, 17) + put(clef(p), 0, 0, { sx: 1.06 }), at.x, 62, {
              sx: at.sx,
              sy: 1,
            })
          : ""),
    },
    instead: {
      top: `<g class="pet-sprout">${put(twigFork(p), x, 38, { sx: view === "side" ? 0.84 : 1, sy: 1 })}${low(-1)}${low(1)}${put(note(p), x - 1, 20)}</g>`,
    },
  };
};
export const firstNote: SkinLook = { draw };
