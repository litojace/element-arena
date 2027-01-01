import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { put } from "../around";
import type { LookDraw, SkinLook } from "../look";
import { roundDome } from "./around-dome";
import { domeOf, overDome, isBehind } from "./dome";
import { hood, hoodInside, hoodShade } from "./hood";

const GOLD = "#e9b04a";
/** A window with its paper lit from inside, (0, 0) its middle. */
const pane = (p: BodyPaint) => {
  const d = "M-7.4 9V-3C-7.4 -11 7.4 -11 7.4 -3V9Z";
  return (
    fill(d, p.c.trim) +
    oval(0, 1.6, 5.6, 6.6, "#fff6cf", 0.95) +
    stroke("M0 -8.6V9M-7 1.4H7", mix(p.c.accent, p.line, 0.4), 1.7) +
    stroke(d, p.line, 4.4) +
    stroke(d, GOLD, 2.2)
  );
};
/** The tiled roof, its eaves turned up, (0, 0) the top of the shell. */
function roof(p: BodyPaint, view: BodyView, half: number) {
  const tile = lit(p.c.accent, 0.28);
  const n = (k: number) => f(k * half);
  const d = `M${n(-1.1)} 7.6C${n(-0.8)} 11 ${n(-0.34)} 3 -6 -8.6H6C${n(0.34)} 3 ${n(0.8)} 11 ${n(1.1)} 7.6C${n(1.12)} 13 ${n(1.02)} 16 ${n(0.92)} 16.6Q0 23 ${n(-0.92)} 16.6C${n(-1.02)} 16 ${n(-1.12)} 13 ${n(-1.1)} 7.6Z`;
  let rolls = "",
    ends = "";
  for (let i = -4; i <= 4; i++) {
    const k = i * 0.205;
    rolls += `M${f(i * 1.1)} -8Q${n(k * 0.62)} 6 ${n(k)} 19`;
    ends += oval(k * half, 17.4 - 10 * k * k * 0.42, 2.3, 2.3, GOLD);
  }
  return (
    form(
      p,
      `roof-${view}`,
      d,
      tile,
      stroke(rolls, deep(p.c.accent), 2.4, 0.8) +
        fill(`M${n(0.3)} -9H${n(1.3)}V24H${n(0.44)}Z`, deep(p.c.accent), 0.4) +
        stroke(`M-7 -3Q${n(-0.4)} 8 ${n(-0.86)} 10.6`, lit(tile, 0.9), 2, 0.7),
    ) +
    ends +
    form(
      p,
      "finial",
      "M-7.4 -7.4Q0 -10.4 7.4 -7.4L6 -11.4Q2.6 -12 2.4 -13.6C5.6 -16 4 -20.4 0 -23.4C-4 -20.4 -5.6 -16 -2.4 -13.6Q-2.6 -12 -6 -11.4Z",
      GOLD,
      oval(-1.6, -17, 1.2, 2, "#fff3c4"),
      { w: 1.7 },
    )
  );
}

/** Lantern Keeper: its shell a stone lantern with every window lit. */
const draw: LookDraw = (p, view) => {
  const { x, half, top } = domeOf(view);
  const stone = mix(p.c.body, p.c.belly, 0.5);
  const windows = roundDome(
    view,
    [0, 60, 120, 180, 240, 300].map((lon) => ({
      lon,
      down: 27.6,
      out: 0.86,
      flat: true,
      size: 0.98,
      draw: () => pane(p),
    })),
  );
  const cloth = lit(p.c.accent, 0.12);
  const head = hood(
    p,
    view,
    cloth,
    hoodShade(view, deep(p.c.accent)),
    GOLD,
    2.4,
  );
  return {
    body: {
      shell: {
        dome: stone,
        smooth: true,
        on: overDome(
          view,
          stroke(
            "M12 54Q50 62 88 54M12 66Q50 74 88 66M27 57V68M42 60V71M58 60V71M73 57V68",
            deep(stone),
            1.6,
            0.6,
          ) + oval(50, 60, 40, 9, p.c.trim, 0.22),
        ),
        rim: mix(p.c.body, p.c.accent, 0.4),
        onRim: stroke(
          `M${f(x - half * 1.1)} 73.6Q${x} 81.6 ${f(x + half * 1.1)} 73.6`,
          GOLD,
          2,
        ),
      },
    },
    ...(!isBehind(view) && {
      behind: { head: hoodInside(view, deep(p.c.accent)) },
    }),
    on: {
      body: windows.near + put(roof(p, view, half), x, top + 2),
      ...(head && { head }),
    },
  };
};
export const lanternKeeper: SkinLook = { draw };
