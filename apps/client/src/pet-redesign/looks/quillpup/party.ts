import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, fill, form, lit, oval, shade, stroke } from "../../kit";
import { wholeCoat } from "../../quillpup-coat";
import { put } from "../around";
import { HAT_AT } from "../../quillpup-place";
import type { LookDraw, SkinLook } from "../look";
import { among, BACK_SIGN, isBehind, onCoat } from "./mane";

const COLORS = ["#ffd23f", "#4cc9f0", "#8b46d8"] as const;
/** A curl of paper streamer from its foot at (0, 0), out and springing. */
const streamer = (p: BodyPaint, i: number) => {
  const c = COLORS[i % 3]!;
  const d =
    "M0 2C1 -5 -5 -7 -3 -11C-1 -15 5 -13 4 -9C3 -6 -2 -8 0 -12C1.6 -16 7 -17 9 -14";
  return (
    stroke(d, p.line, 5.2) +
    stroke(d, c, 3) +
    stroke("M-3 -11C-1 -15 3 -14 4 -11", lit(c, 0.8), 1)
  );
};
const AT = [
  [70, 30],
  [-72, 34],
  [98, -6],
  [-100, 4],
  [120, 50],
  [-128, 46],
  [150, 18],
  [208, 16],
] as const;
/** A striped cone, its pompom, (0, 0) the middle of its foot. */
const cone = (p: BodyPaint) =>
  form(
    p,
    "cone",
    "M-12.6 0L-1.4 -27Q0 -29 1.4 -27L12.6 0Q0 4.6 -12.6 0Z",
    p.c.trim,
    fill(
      "M-14 -4L10 -12L8 -17L-11 -10ZM-9 -16L6 -21.6L4.6 -25L-6 -21.6ZM-14 6L14 -4V-9L-6 0Z",
      "#ffd23f",
    ) +
      fill("M3 -30L16 4H5Z", deep(p.c.trim), 0.35) +
      stroke("M-7 -8L-2 -21", "#fff", 1.6, 0.6),
    { w: 1.8 },
  ) +
  [0, 60, 120, 180, 240, 300]
    .map((turn) =>
      put(
        `<ellipse cy="-3" rx="2.4" ry="3.4" fill="#4cc9f0" stroke="${p.line}" stroke-width="1.2"/>`,
        0,
        -28,
        { turn },
      ),
    )
    .join("") +
  `<circle cy="-28" r="3.2" fill="${lit("#4cc9f0", 0.5)}"/>`;
/** A dotted ribbon tied in a bow, (0, 0) its knot, some 40 wide. */
const bow = (p: BodyPaint, tails: boolean) => {
  const c = p.c.trim;
  const loop =
    "M0 0C-5 -11 -18 -13 -20 -7C-21.6 -2 -21 4 -19 8C-15 12 -5 9 0 0Z";
  const dots = "M-15 -5h.1M-9 -5.4h.1M-16 1.4h.1M-10.4 2.6h.1M-14 7h.1M-6 0h.1";
  const end = "M-2 1C-6 7 -12 12 -15 20L-8.4 18.4L-5 23C-3 16 -0.6 9 2 3Z";
  const half = (n: string) =>
    (tails
      ? form(
          p,
          `tail-${n}`,
          end,
          c,
          stroke("M-8 12h.1M-5.4 17h.1", "#fff", 2.4),
          { w: 1.7 },
        )
      : "") +
    form(
      p,
      `loop-${n}`,
      loop,
      c,
      shade([-13, -3, 11, 10], deep(c), 0.5) + stroke(dots, "#fff", 2.4),
      { w: 1.8 },
    );
  return (
    half("l") +
    put(half("r"), 0, 0, { sx: -1, sy: 1 }) +
    `<rect x="-4.6" y="-5" width="9.2" height="10" rx="3.4" fill="${lit(c, 0.3)}" stroke="${p.line}" stroke-width="1.8"/>` +
    oval(-1.4, -2.4, 1.4, 1, "#fff", 0.7)
  );
};
const TIE: Partial<Record<BodyView, readonly [number, number, number]>> = {
  front: [50, 81, 0.62],
  front3q: [41.6, 81.4, 0.56],
  side: [34.6, 80, 0.44],
};
const CONE: Partial<Record<BodyView, readonly [number, number, number]>> = {
  front: [54, 34.6, 10],
  front3q: [50, 34.6, 9],
  side: [50, 34.4, 8],
};
/** Party Pup: streamers sprung from its coat, a striped cone, a dotted bow. */
const draw: LookDraw = (p, view) => {
  const spot = onCoat(view);
  const tie = TIE[view];
  const hat = CONE[view];
  return {
    body: {
      quills:
        wholeCoat(p, view, (row, i) => COLORS[(row + i) % 3]) +
        among(view, AT, (i, s) => {
          // They spring out from its middle.
          const o = spot(0, 90);
          const m = spot(0, -90);
          const [cx, cy] = [(o.x + m.x) / 2, (o.y + m.y) / 2];
          return put(streamer(p, i), 0, 0, {
            sx: 0.47,
            turn: (Math.atan2(s.y - cy, s.x - cx) * 180) / Math.PI + 90,
          });
        }),
    },
    on: isBehind(view)
      ? {
          quills: put(bow(p, true), BACK_SIGN[view].x, 52, {
            sx: BACK_SIGN[view].sx,
            sy: 1,
          }),
        }
      : {
          body: put(bow(p, false), tie![0], tie![1], { sx: tie![2], sy: 0.62 }),
        },
    behind: isBehind(view)
      ? {
          quills: put(cone(p), view === "back" ? 47 : 50, 28, {
            turn: -10,
            sx: 0.76,
            sy: 0.72,
          }),
        }
      : {},
    hat:
      hat && put(cone(p), hat[0], hat[1], { turn: hat[2], sx: 0.8, sy: 0.76 }),
  };
};
export const party: SkinLook = { draw, hatAt: HAT_AT };
