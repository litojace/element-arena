import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke } from "../../kit";
import { wholeCoat } from "../../quillpup-coat";
import { fan } from "../../quills";
import { put } from "../around";
import { HAT_AT } from "../../quillpup-place";
import type { LookDraw, SkinLook } from "../look";
import { cape } from "./cape";
import { DOME, HELM } from "./helm";
import { helmBack } from "./helm-back";
import { isBehind } from "./mane";

const GOLD = "#ffc93d";
const WHITE = "#fffdf6";
const SKY = "#5b9be8";
/** A sun of twelve rays, long and short, (0, 0) its middle. */
const sun = (p: BodyPaint, r: number, w = 1.5) => {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 15 - 90) * (Math.PI / 180),
      q = i % 2 ? r * 0.66 : i % 4 ? r * 0.88 : r * 1.08;
    return `${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)}`;
  });
  return (
    `<path d="M${pts.join("L")}Z" fill="${GOLD}" stroke="${p.line}" stroke-width="${w}" stroke-linejoin="round"/>` +
    `<circle r="${f(r * 0.5)}" fill="#fff0b0" stroke="${deep(GOLD)}" stroke-width="${f(w * 0.7)}"/>` +
    oval(-r * 0.14, -r * 0.18, r * 0.2, r * 0.14, "#fff", 0.95)
  );
};
/** A wing off the helm's side, its root at (0, 0), feathers back and up. */
function wing(p: BodyPaint) {
  const feather = (l: number, h: number, turn: number, tone: string) => {
    const d = `M0 ${h * 0.6}C${f(l * 0.3)} ${f(h * 1.1)} ${f(l * 0.84)} ${f(h * 0.9)} ${l} ${f(-h * 0.2)}C${f(l * 0.8)} ${f(-h)} ${f(l * 0.3)} ${f(-h)} 0 ${f(-h * 0.6)}Z`;
    return put(
      fill(d, tone) +
        fill(
          `M0 ${h * 0.6}C${f(l * 0.3)} ${f(h * 1.1)} ${f(l * 0.84)} ${f(h * 0.9)} ${l} ${f(-h * 0.2)}Q${f(l * 0.5)} ${f(h * 0.3)} 0 ${f(h * 0.1)}Z`,
          "#bcd2ee",
          0.8,
        ) +
        stroke(d, p.line, 1.6),
      0,
      0,
      { turn },
    );
  };
  return (
    feather(20, 4.6, -4, WHITE) +
    feather(26, 5, -24, WHITE) +
    feather(30, 5.2, -45, WHITE) +
    feather(29, 5, -66, WHITE) +
    feather(15, 4.4, -34, "#ffe9a6") +
    `<circle r="5" fill="${GOLD}" stroke="${p.line}" stroke-width="1.7"/><circle r="2.2" fill="${SKY}" stroke="${p.line}" stroke-width="1"/>` +
    oval(-1.6, -2.4, 1.2, 0.8, "#fff", 0.9)
  );
}
const WINGS: Record<
  BodyView,
  readonly (readonly [x: number, y: number, sx: number])[]
> = {
  front: [
    [27, 43, -0.86],
    [73, 43, 0.86],
  ],
  front3q: [
    [29, 43, -0.5],
    [66, 42, 1],
  ],
  side: [[58, 41, 1]],
  back3q: [
    [77, 41, 0.6],
    [33, 41, -1],
  ],
  back: [
    [26, 41, -0.86],
    [74, 41, 0.86],
  ],
};
const wings = (p: BodyPaint, view: BodyView) =>
  WINGS[view]
    .map(([x, y, sx]) => put(wing(p), x, y, { sx: sx * 0.8, sy: 0.7 }))
    .join("");
/** The helm: gold, a white crest along its comb, a sun on its brow. */
function helm(p: BodyPaint, view: "front" | "front3q" | "side") {
  const { x, k } = HELM[view];
  const lean = { front: 0, front3q: -5, side: -13 }[view];
  const m = 50 + lean;
  const feathers = { ...p, c: { ...p.c, accent: WHITE, belly: "#bcd2ee" } };
  // The crest: white quills in a row along its comb.
  const crest = {
    front: { x: 50, from: -104, to: -76, n: 1, tip: 36 },
    front3q: { x: 50, from: -112, to: -44, n: 3, tip: 34.6, sweep: 10 },
    side: { x: 51, from: -132, to: -34, n: 5, tip: 34.6, sweep: 12 },
  }[view];
  const brow = `M${25 + (view === "side" ? 1 : 0)} 48.6Q50 41.6 75 48.6L74.6 43.4Q50 36 25.4 43.4Z`;
  return put(
    fan(feathers, { y: 45, root: 26, taper: 0.3, ...crest }) +
      form(
        p,
        `p-helm-${view}`,
        DOME,
        GOLD,
        shade([42, 38, 30, 20], deep(GOLD), 0.5) +
          stroke(`M${m} 24V44`, lit(GOLD, 0.7), 3.4, 0.9) +
          oval(37, 31.6, 5, 2.2, "#fff", 0.85, -28),
      ) +
      fill(brow, "#fff0b0") +
      stroke(brow, p.line, 1.5) +
      put(sun(p, 6.4, 1.3), m, 41, { sx: view === "side" ? 0.66 : 1, sy: 1 }),
    x - 50 * k,
    0,
    { sx: k, sy: 1 },
  );
}
/** The breastplate with the sun on it, over its white tabard. */
const PLATE: Partial<Record<BodyView, readonly [x: number, sx: number]>> = {
  front: [50, 1],
  front3q: [44, 0.9],
  side: [40, 0.62],
};
const breastplate = (p: BodyPaint) =>
  form(
    p,
    "breast",
    "M-14 -9Q0 -4 14 -9C16 -2 14 5 8 8Q0 11 -8 8C-14 5 -16 -2 -14 -9Z",
    GOLD,
    shade([-4, -2, 16, 10], deep(GOLD), 0.45) +
      stroke("M-11 -5Q-12 0 -9 4", "#fff", 1.6, 0.85),
    { w: 1.8 },
  ) + put(sun(p, 6.4, 1.2), 0, 1.4);

/** A cape for wearing in flight, short of the ground, about its neck. */
const short = (view: BodyView, svg: string) => {
  const x = { front: 50, front3q: 52, side: 56, back3q: 52, back: 50 }[view];
  const y = isBehind(view) ? 57 : 66;
  const k = isBehind(view) ? 0.8 : 0.68;
  return `<g transform="translate(${f(x * (1 - k))} ${f(y * (1 - k))}) scale(${k})">${svg}</g>`;
};
/** Sky Paladin: a winged helm of gold, a sun at its breast and on its cape. */
const draw: LookDraw = (p, view) => {
  const cloak = short(
    view,
    cape(p, view, {
      color: "#f4f7ff",
      hem: GOLD,
      sign: sun(p, 11.4),
    }),
  );
  const snow = {
    ...p,
    c: { ...p.c, accent: mix(p.c.accent, WHITE, 0.62), belly: GOLD },
  };
  if (isBehind(view))
    return {
      body: { quills: wholeCoat(snow, view) },
      on: {
        quills: put(
          helmBack(
            p,
            GOLD,
            "#fff0b0",
            stroke("M50 21V52", lit(GOLD, 0.7), 3.4, 0.9),
          ) +
            form(
              p,
              "comb-back",
              "M45 44C42 30 44 17 50 13C56 17 58 30 55 44Q50 48 45 44Z",
              WHITE,
              fill("M51 6H60V50H52Z", "#bcd2ee", 0.6) +
                stroke("M50 18V40", "#bcd2ee", 1.5),
              { w: 1.8 },
            ),
          view === "back" ? 0 : 2,
          0,
        ),
      },
      back: cloak,
      backOver: "tail",
      top: wings(p, view),
    };
  const v = view as "front";
  const [x, sx] = PLATE[v]!;
  return {
    body: { hat: true, quills: wholeCoat(snow, view) },
    instead: v === ("side" as string) ? { earL: "" } : { earL: "", earR: "" },
    hat: helm(p, v),
    back: cloak,
    backOver: view === "front" ? undefined : "quills",
    on: { body: put(breastplate(p), x, 82, { sx, sy: 1 }) },
    top: wings(p, view),
  };
};
export const paladin: SkinLook = {
  draw,
  hatAt: HAT_AT,
  pivot: {
    front: [50, 43],
    front3q: [48, 43],
    side: [58, 42],
    back3q: [52, 42],
    back: [50, 42],
  },
};
