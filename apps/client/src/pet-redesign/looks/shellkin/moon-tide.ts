import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { f, fill, form, lit, oval, stroke } from "../../kit";
import { put, spotOn } from "../around";
import { all, circlet } from "../circlet";
import { star } from "../gems";
import type { LookDraw, SkinLook } from "../look";
import {
  CROWN,
  domeOf,
  HAT_AT,
  HEADBAND,
  isBehind,
  onDome,
  onRim,
  overDome,
  byView,
  crest,
} from "./dome";

const SILVER = "#dfe6ff";
const FOAM = "#fbfdff";
const MOON = "#fff6d2";
/** A crescent lying open to the right, about (0, 0), `r` big. */
const crescent = (r: number) =>
  `M${f(r * 0.5)} ${f(-r * 0.87)}A${r} ${r} 0 1 0 ${f(r * 0.5)} ${f(r * 0.87)}A${f(r * 0.86)} ${f(r * 0.86)} 0 1 1 ${f(r * 0.5)} ${f(-r * 0.87)}Z`;
/** The moon staff, its foot at (0, 0): it stands on the shell and sways. */
const staff = (p: BodyPaint) => {
  const moon = crescent(11.6);
  return (
    stroke("M0 3V-12", p.line, 5.6) +
    stroke("M0 3V-12", SILVER, 3) +
    `<circle cy="-11" r="3.2" fill="${p.c.body}" stroke="${p.line}" stroke-width="1.5"/>` +
    put(
      form(
        p,
        "staff-moon",
        moon,
        MOON,
        fill("M-14 2H12V14H-14Z", "#f3c96a", 0.55) +
          stroke("M-6.6 -6.6Q-9.6 -2 -8.6 3", "#fff", 1.8),
        { w: 1.9 },
      ),
      0,
      -25,
      { turn: -90 },
    ) +
    // A drop of the tide, held between its horns.
    `<path d="M0 -35.4C3 -31 4.4 -28.6 4.4 -26.4A4.4 4.4 0 0 1 -4.4 -26.4C-4.4 -28.6 -3 -31 0 -35.4Z" fill="#7fd6ff" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    oval(-1.4, -27.6, 1.1, 1.6, "#fff", 0.95)
  );
};
/** The wave coming up over its rim: crests that curl, drawn on the drawn shell. */
function wave(p: BodyPaint) {
  const sea = lit(p.c.body, 0.3);
  const curl = (x: number, y: number, s: number) =>
    put(
      fill(
        "M-16 12C-14 0 -7 -8 3 -8C10 -8 13 -3 11 1C9 4 5 3 5 0C1 4 2 9 14 12Z",
        sea,
      ) +
        stroke(
          "M-14 8C-12 0 -6 -7 3 -7.4C9.4 -7.4 12 -3 10.4 0.4C9 3 5.6 2.4 5.6 0",
          FOAM,
          3,
        ) +
        oval(12.6, 2.6, 1.7, 1.6, FOAM) +
        oval(15.6, -1.4, 1.1, 1.1, FOAM),
      x,
      y,
      { sx: s },
    );
  return (
    fill("M8 66Q50 72 92 66V84H8Z", sea) +
    curl(24, 60, 0.9) +
    curl(46, 63.6, 0.86) +
    curl(68, 60.6, 0.96) +
    curl(88, 63, 0.7) +
    stroke("M14 73Q26 69 38 74T62 74T88 72", FOAM, 1.8, 0.8)
  );
}
/** The full moon asleep, (0, 0) its middle. */
const fullMoon = (p: BodyPaint) =>
  oval(0, 0, 17.6, 17.6, MOON, 0.24) +
  form(
    p,
    "full-moon",
    "M-13.4 0A13.4 13.4 0 1 0 13.4 0A13.4 13.4 0 1 0 -13.4 0Z",
    MOON,
    oval(-7, -7.4, 2.6, 2, "#eccb7c", 0.7) +
      oval(8.4, -5, 1.9, 1.6, "#eccb7c", 0.7) +
      oval(5, 9, 2.4, 1.6, "#eccb7c", 0.7) +
      fill("M6 -14A17 17 0 0 1 0 14H16V-14Z", "#f1c868", 0.35),
    { w: 1.8 },
  ) +
  stroke(
    "M-7 0.4Q-4.6 3 -2.2 0.4M2.2 0.4Q4.6 3 7 0.4M-2 5Q0 6.8 2 5",
    p.line,
    1.5,
  );
/** It lies closer to the brow than a crown does. */
const DIADEM = { ...HEADBAND, rx: 10.4, y: 0, thick: 3.6 };
/** A silver diadem, a crescent on its brow with a star held in it. */
const diadem = (p: BodyPaint, view: BodyView) => {
  const night = `<circle r="1.7" fill="${p.c.body}" stroke="${p.line}" stroke-width=".9"/>`;
  const moon =
    form(
      p,
      `brow-${view}`,
      crescent(8.6),
      MOON,
      fill("M-9 2H9V10H-9Z", "#f3c96a", 0.5),
      { w: 1.7 },
    ) + put(star(4, p.line) + star(3, "#7fd6ff"), -1.8, 0);
  return (
    circlet(
      p,
      view,
      { ...DIADEM, color: SILVER },
      all([-52, 52, 84, 124], night, { flat: true }),
    ) +
    put(moon, ...browOf(view), { turn: -24, sx: view === "side" ? 0.62 : 0.8 })
  );
};
/** Where the crescent sits: its foot in the band, no higher than its shell. */
const browOf = (view: BodyView) => {
  const { x, y } = spotOn(view, { ...DIADEM, x: 0, ry: 0 })(0);
  return [x * 0.82, y - (view === "side" ? 2.8 : 5.6)] as const;
};

/** The moon's month along its rim: new, half, full and back. */
const phases = (p: BodyPaint, view: BodyView) =>
  [-0.92, -0.62, -0.31, 0, 0.31, 0.62, 0.92]
    .map((t, i) => {
      const o = onRim(view, t);
      const lit = 1 - Math.abs(i - 3) * 0.26;
      return (
        `<circle cx="${f(o.x)}" cy="${f(o.y)}" r="2.9" fill="${p.c.accent}" stroke="${p.line}" stroke-width="1"/>` +
        oval(o.x + (i < 3 ? 1 : -1) * (1 - lit) * 2, o.y, 2.2 * lit, 2.2, MOON)
      );
    })
    .join("");

/** Moon Tide: the night on its shell, the sea at its rim, its moon staff. */
const draw: LookDraw = (p, view) => {
  const { x, top } = domeOf(view);
  const at = CROWN[view];
  const night = p.c.accent;
  const stars = (
    [
      [27, 46, 1.8],
      [36, 35, 1.4],
      [70, 40, 2],
      [62, 32, 1.2],
      [77, 51, 1.4],
      [30, 56, 1.2],
    ] as const
  )
    .map(([a, b, r]) => put(star(r, MOON), a, b))
    .join("");
  return {
    body: {
      shell: {
        dome: night,
        smooth: true,
        on: overDome(
          view,
          oval(36, 42, 20, 12, lit(p.c.body, 0.2), 0.5, -24) +
            stars +
            (isBehind(view) ? "" : wave(p)),
        ),
        rim: p.c.body2 ?? SILVER,
        onRim: phases(p, view),
      },
    },
    hat: at && put(diadem(p, view), at.x, at.y, { sx: at.k }),
    on: {
      body: isBehind(view)
        ? `<clipPath id="${p.id("sea")}"><path d="M${f(x - 60)} 20H${f(x + 60)}V73Q${x} 79 ${f(x - 60)} 73Z"/></clipPath>` +
          onDome(view, fullMoon(p), 50, 55.4, { size: 0.9 })
        : "",
    },
    top: put(staff(p), x, top + 1.4, { sx: 0.82 }),
    // From behind the staff is nearer than the head and its moon.
    ...(!isBehind(view) && { topUnder: "body" }),
  };
};
export const moonTide: SkinLook = { draw, hatAt: HAT_AT, pivot: byView(crest) };
