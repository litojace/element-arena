import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { f, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import { HAT_AT } from "../../quillpup-place";
import type { LookDraw, SkinLook } from "../look";
import { BACK_SIGN, isBehind, mane, type Quill } from "./mane";

/** An equalizer's lamps, from its foot up. */
const LAMPS = ["#00e5ff", "#3aa0ff", "#8f6bff", "#ff5fc8"] as const;
const lamp = (x: number, y: number, w: number, i: number, h = 2.7) => {
  const c = LAMPS[Math.min(i, 3)]!;
  return (
    `<rect x="${f(x - w / 2)}" y="${f(y)}" width="${w}" height="${h}" rx="1" fill="${c}"/>` +
    `<rect x="${f(x - w / 2 + 0.8)}" y="${f(y + 0.4)}" width="${f(w - 1.6)}" height=".8" rx=".4" fill="${lit(c, 0.9)}"/>`
  );
};
const LEVEL = [2, 3, 4, 3, 4, 2, 3, 4, 3, 2, 4, 3, 2] as const;
/** A quill cut square: a bar of lamps, some lit to its tip. */
const bar =
  (p: BodyPaint): Quill =>
  (row, i) => {
    const on = LEVEL[i % LEVEL.length]!;
    const tall = 3.4 + on * 2.4;
    return (
      `<rect x="-4" y="${f(-tall)}" width="8" height="${f(tall + 4)}" rx="2.2" fill="${row < 0 ? "#34344c" : p.c.accent}" stroke="${p.line}" stroke-width="1.5"/>` +
      Array.from({ length: on }, (_, k) =>
        lamp(0, -2.4 - k * 2.4 - 1.6, 5.2, k, 2),
      ).join("")
    );
  };
/** The whole equalizer on its back: five bars side by side. */
const board = (p: BodyPaint) =>
  `<rect x="-22" y="-19" width="44" height="37" rx="7" fill="#15151f" stroke="${p.line}" stroke-width="1.8"/>` +
  `<rect x="-20" y="-17" width="40" height="33" rx="5.4" fill="none" stroke="#4d4d63" stroke-width="1.2"/>` +
  [3, 6, 8, 5, 4]
    .map((on, i) =>
      Array.from({ length: 8 }, (_, k) => {
        const [x, y] = [-14.4 + i * 7.2, 10.4 - k * 3.5];
        return k < on
          ? lamp(x, y, 5.6, k >> 1)
          : `<rect x="${f(x - 2.8)}" y="${f(y)}" width="5.6" height="2.7" rx="1" fill="#2b2b3d"/>`;
      }).join(""),
    )
    .join("");
/** One cup of its headphones, facing us; `k` narrows it as it turns. */
const cup = (p: BodyPaint) =>
  `<ellipse rx="7.8" ry="8.8" fill="#2a2a3c" stroke="${p.line}" stroke-width="1.9"/>` +
  `<ellipse rx="5.6" ry="6.6" fill="none" stroke="${p.c.trim}" stroke-width="2"/>` +
  `<ellipse rx="3" ry="3.8" fill="#ff5fc8"/>` +
  oval(-3.4, -5.6, 2, 1.2, "#fff", 0.7, -36);
interface Phones {
  band: string;
  cups: readonly (readonly [x: number, y: number, k: number])[];
}
const PHONES: Record<BodyView, Phones> = {
  front: {
    band: "M25 47C25 32 35 25 50 25C65 25 75 32 75 47",
    cups: [
      [24.4, 53, 0.62],
      [75.6, 53, 0.62],
    ],
  },
  front3q: {
    band: "M26 47C26 31 36 25 49 25C62 25 69 33 69 46",
    cups: [
      [25, 52, 0.4],
      [69, 51.6, 0.86],
    ],
  },
  side: { band: "M56.6 44C57 34 54.6 27 50 23.8", cups: [[57, 51.4, 1]] },
  back3q: {
    band: "M27 48C26 31 37 22 52 22C67 22 78 31 77 48",
    cups: [
      [26.4, 53, 0.72],
      [77.4, 53, 0.44],
    ],
  },
  back: {
    band: "M24 48C23 31 35 22 50 22C65 22 77 31 76 48",
    cups: [
      [23.6, 53, 0.58],
      [76.4, 53, 0.58],
    ],
  },
};
const phones = (p: BodyPaint, view: BodyView) => {
  const { band, cups } = PHONES[view];
  return (
    stroke(band, p.line, 8) +
    stroke(band, "#3b3b54", 5.2) +
    stroke(band, p.c.trim, 1.5) +
    cups.map(([x, y, k]) => put(cup(p), x, y, { sx: k, sy: 1 })).join("")
  );
};
/** DJ Spike: its quills are an equalizer, its ears in big headphones. */
const draw: LookDraw = (p, view) => {
  if (isBehind(view))
    return {
      body: { quills: mane(p, view, bar(p), { n: 11, root: 20, rows: [] }) },
      on: {
        quills:
          put(board(p), BACK_SIGN[view].x - (view === "back" ? 0 : 3), 56, {
            sx: BACK_SIGN[view].sx,
            sy: 1,
          }) + phones(p, view),
      },
    };
  return {
    body: { quills: mane(p, view, bar(p), { n: 11, root: 20 }) },
    instead: view === "side" ? { earL: "" } : { earL: "", earR: "" },
    hat: phones(p, view),
  };
};
export const djSpike: SkinLook = { draw, hatAt: HAT_AT };
