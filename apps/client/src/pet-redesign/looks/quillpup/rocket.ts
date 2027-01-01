import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { wholeCoat } from "../../quillpup-coat";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { isBehind } from "./mane";

const FLAME = "#ffc24a";
/** One booster standing up, (0, 0) its middle, 50 tall: nose, tank, bell, fin. */
function booster(p: BodyPaint, n: string, fin: 1 | -1) {
  const hot = p.c.accent;
  const blade = `M${fin * 6} 4C${fin * 13} 8 ${fin * 15} 15 ${fin * 14} 22L${fin * 6} 16Z`;
  return (
    fill(blade, hot) +
    stroke(blade, p.line, 1.8) +
    form(
      p,
      `bell-${n}`,
      "M-4.4 15H4.4L7.6 25H-7.6Z",
      "#565a78",
      fill("M1 14H9V26H3Z", "#2b2d42", 0.7) +
        stroke("M-6 21.6H6.4", "#9da2c4", 1.4),
      { w: 1.8 },
    ) +
    oval(0, 25, 5.4, 1.7, FLAME) +
    form(
      p,
      `tank-${n}`,
      "M-8 -10H8V13Q8 17 4 17H-4Q-8 17 -8 13Z",
      "#f7f8fc",
      fill("M2.6 -11H9V18H4Z", "#c3c9de", 0.8) +
        fill("M-9 2H9V8H-9Z", hot) +
        fill("M-9 6.6H9V8H-9Z", deep(hot), 0.6) +
        stroke("M-5 -7V-1M-5 10.6V13", "#fff", 1.8, 0.95),
      { w: 1.8 },
    ) +
    form(
      p,
      `nose-${n}`,
      "M-8 -10C-8 -18 -4 -23 0 -25C4 -23 8 -18 8 -10Q0 -7.4 -8 -10Z",
      hot,
      fill("M2 -26H10V-6H4Z", deep(hot), 0.5) +
        stroke("M-4.6 -13Q-4 -18 -1.4 -20.4", lit(hot, 0.9), 1.6, 0.9),
      { w: 1.8 },
    )
  );
}
interface At {
  x: number;
  y: number;
  sx: number;
  turn: number;
}
/** Both boosters in each view, the far one first. */
const BOOSTERS: Record<BodyView, readonly At[]> = {
  front: [
    { x: 23, y: 62, sx: 0.9, turn: 8 },
    { x: 77, y: 62, sx: 0.9, turn: -8 },
  ],
  front3q: [{ x: 83, y: 60, sx: 0.9, turn: -8 }],
  side: [{ x: 82, y: 60, sx: 1, turn: -6 }],
  back3q: [
    { x: 72, y: 56, sx: 0.84, turn: -4 },
    { x: 45, y: 57, sx: 1.04, turn: 2 },
  ],
  back: [
    { x: 37, y: 57, sx: 1.06, turn: 3 },
    { x: 63, y: 57, sx: 1.06, turn: -3 },
  ],
};
/** The harness between them: a plate, a lamp on it. */
const plate = (p: BodyPaint, x: number) =>
  `<rect x="${x - 8}" y="47" width="16" height="17" rx="4" fill="#565a78" stroke="${p.line}" stroke-width="1.8"/>` +
  stroke(`M${x - 5} 50.6H${x + 5}`, "#9da2c4", 1.6) +
  `<circle cx="${x}" cy="57.6" r="3.2" fill="${FLAME}" stroke="${p.line}" stroke-width="1.4"/>` +
  oval(x - 1, 56.6, 1.1, 0.8, "#fff", 0.9);
/** The collar its helmet locks to: a ring round its neck, over its shoulders. */
const RING: Partial<
  Record<BodyView, readonly [x: number, y: number, rx: number]>
> = {
  front: [50, 75, 21],
  front3q: [47, 75.4, 20],
  side: [47, 77.6, 16.4],
};
function ring(p: BodyPaint, view: BodyView) {
  const at = RING[view];
  if (!at) return "";
  const [x, y, rx] = at;
  const arc = (dy: number, k = 1) =>
    `M${f(x - rx * k)} ${f(y + dy)}Q${x} ${f(y + 11 + dy)} ${f(x + rx * k)} ${f(y + dy)}`;
  return (
    stroke(arc(0), p.line, 9.4) +
    stroke(arc(0), "#f7f8fc", 6.2) +
    stroke(arc(1.6, 0.98), "#c3c9de", 2.4) +
    stroke(arc(-0.2, 0.96), p.c.accent, 1.8)
  );
}
/** Its suit: a stripe down each side, a panel of buttons on its belly. */
function suit(p: BodyPaint, view: BodyView) {
  const x = { front: 50, front3q: 43, side: 39 }[view as "front"];
  const sx = { front: 1, front3q: 0.9, side: 0.64 }[view as "front"];
  return put(
    `<rect x="-7" y="-4" width="14" height="8.6" rx="2.2" fill="#565a78" stroke="${p.line}" stroke-width="1.5"/>` +
      `<circle cx="-3.4" cy="0.4" r="1.7" fill="#ff5a4a"/><circle cx="1" cy="0.4" r="1.7" fill="${FLAME}"/>` +
      stroke("M4.4 -1.6V2.4", "#7be0a8", 1.6),
    x,
    86,
    { sx, sy: 1 },
  );
}
const cuff = (p: BodyPaint, d: string) =>
  stroke(d, p.line, 4.4) + stroke(d, p.c.accent, 2.4);
/** The stripe down the middle of its hood of quills, an aerial on it. */
const aerial = (p: BodyPaint, x: number, y: number) =>
  stroke(`M${x} ${y}Q${x + 1} ${y - 7} ${x + 4} ${y - 11}`, p.line, 3.6) +
  stroke(`M${x} ${y}Q${x + 1} ${y - 7} ${x + 4} ${y - 11}`, "#c3c9de", 1.6) +
  `<circle cx="${x + 4.4}" cy="${y - 12}" r="3.4" fill="${p.c.accent}" stroke="${p.line}" stroke-width="1.5"/>` +
  oval(x + 3.4, y - 13, 1, 0.8, "#fff", 0.9);

/** Rocket Pup: a flight suit, a space collar and two boosters on its back. */
const draw: LookDraw = (p, view) => {
  const behind = isBehind(view);
  const white = { ...p, c: { ...p.c, accent: "#dfe3f0", belly: p.c.accent } };
  const kit = BOOSTERS[view]
    .map(({ x, y, sx, turn }, i) =>
      put(booster(p, String(i), x < 50 ? -1 : 1), x, y, { sx, sy: 1, turn }),
    )
    .join("");
  return {
    body: {
      quills:
        wholeCoat(white, view) +
        (behind ? aerial(p, view === "back" ? 50 : 52, 27) : ""),
    },
    back: kit + (behind ? plate(p, view === "back" ? 50 : 59) : ""),
    backOver: behind ? "tail" : undefined,
    on: behind
      ? {}
      : {
          body: suit(p, view) + ring(p, view),
          footL: cuff(
            p,
            {
              front: "M37 86.6Q42 88.4 47 86.6",
              front3q: "M36.4 87Q41 88.6 45.4 87",
              side: "M39 86.6Q44 88.4 49.6 86.6",
            }[view as "front"],
          ),
          footR: cuff(
            p,
            {
              front: "M53 86.6Q58 88.4 63 86.6",
              front3q: "M51 86.6Q56 88.4 61 86.6",
              side: "M54 87Q58 88.6 62.6 87",
            }[view as "front"],
          ),
        },
    behind: behind
      ? {}
      : {
          head: aerial(
            p,
            { front: 50, front3q: 48, side: 52 }[view as "front"],
            29,
          ),
        },
  };
};
export const rocket: SkinLook = { draw };
