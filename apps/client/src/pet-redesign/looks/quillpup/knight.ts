import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke, url } from "../../kit";
import { quillRows, type Row } from "../../quills";
import { put } from "../around";
import { HAT_AT } from "../../quillpup-place";
import type { LookDraw, SkinLook } from "../look";
import { DOME, HELM } from "./helm";

const BLUE = "#3f7fe0";
const BRASS = "#e8b04a";
/** A lock of the plume: real quills, dyed. */
const dyed = (p: BodyPaint): BodyPaint => ({
  ...p,
  c: { ...p.c, accent: BLUE, belly: "#dcebff" },
});
/** The plume standing on the helm: quills swept back over its comb. */
function plume(p: BodyPaint, view: "front" | "front3q" | "side") {
  const c = BLUE;
  const one = (d: string, tone: number) =>
    fill(d, tone > 0 ? lit(c, tone) : mix(c, deep(c), -tone)) +
    stroke(d, p.line, 1.6);
  if (view === "front")
    return put(
      one("M46 30C36 27 33 18 37 11C40 14 43 17 46 23Z", -0.5) +
        one("M54 30C64 27 67 18 63 11C60 14 57 17 54 23Z", -0.5) +
        one("M43.6 30C38 21 41 10 50 5C59 10 62 21 56.4 30Z", 0.14) +
        stroke(
          "M50 11V24M46.4 15Q45 20 46.6 25M53.6 15Q55 20 53.4 25",
          "#dcebff",
          1.5,
          0.9,
        ),
      50 - 50 * 0.8,
      28 - 28 * 0.8,
      { sx: 0.8 },
    );
  const dx = view === "side" ? 4 : 1;
  return put(
    one("M46 30C56 32 70 30 78 38C80 28 72 21 62 19Z", -0.5) +
      one("M43 29C52 28 66 23 76 27C75 16 64 11 54 12Z", 0) +
      one("M41 29C40 18 48 7 62 7C61 11 62 13 65 15C56 16 52 23 51 30Z", 0.18) +
      stroke(
        "M46 24C47 17 52 12 57 11M56 22Q62 19.6 69 21.6M60 27Q67 26 74 30.6",
        "#dcebff",
        1.5,
        0.9,
      ),
    dx + 46 - 46 * 0.78,
    29 - 29 * 0.78,
    { sx: 0.78 },
  );
}
function helm(p: BodyPaint, view: "front" | "front3q" | "side") {
  const steel = p.c.trim;
  const { x, k } = HELM[view];
  const lean = view === "front" ? 0 : view === "front3q" ? -4 : -9;
  const comb = `M${46 + lean * 0.3} 25.6Q${50 + lean} 20 ${54 + lean * 0.3} 25.6L${53 + lean} 45H${47 + lean}Z`;
  // The visor, thrown up over the brow: its slots, its breaths.
  const m = 50 + lean;
  const visor = `M${f(27 + lean * 0.5)} 47.6C${f(26.4 + lean * 0.5)} 41 ${f(29 + lean * 0.7)} 36.4 ${f(m - 14)} 34Q${m} 28.4 ${f(m + 14)} 34C${f(71 + lean * 0.4)} 36.4 73.6 41 73 47.6Q${f(62 + lean * 0.6)} 42.6 ${m} 47.4Q${f(38 + lean * 0.6)} 42.6 ${f(27 + lean * 0.5)} 47.6Z`;
  return put(
    form(
      p,
      `helm-${view}`,
      DOME,
      url(p, "n-trim"),
      shade([42, 38, 30, 20], deep(steel), 0.5) +
        fill(comb, lit(steel, 0.4)) +
        oval(37, 31.6, 5, 2.2, "#fff", 0.75, -28),
    ) +
      form(
        p,
        `visor-${view}`,
        visor,
        lit(steel, 0.34),
        shade([m - 6, 34, 26, 12], deep(steel), 0.42) +
          [-13, -8.4, -3.8, 3.8, 8.4, 13]
            .map((dx) =>
              stroke(
                `M${f(m + dx)} ${f(36.4 + Math.abs(dx) * 0.13)}v4.6`,
                p.line,
                1.9,
              ),
            )
            .join("") +
          stroke(
            `M${f(m - 17)} 36.4Q${m} 29 ${f(m + 17)} 36.4`,
            "#fff",
            1.2,
            0.8,
          ),
        { w: 1.8 },
      ) +
      [27.6, 72.4]
        .map(
          (rx) =>
            `<circle cx="${rx}" cy="46.4" r="3" fill="${BRASS}" stroke="${p.line}" stroke-width="1.4"/>` +
            oval(rx - 0.8, 45.4, 1, 0.8, "#fff", 0.8),
        )
        .slice(view === "side" ? 1 : 0)
        .join(""),
    x - 50 * k,
    0,
    { sx: k, sy: 1 },
  );
}
/** The helm from behind: its steel round the back of the head, its comb, its rivets. */
function helmBack(p: BodyPaint) {
  const steel = p.c.trim;
  const rim = "M24.4 46.4Q50 55.4 75.6 46.4";
  return (
    form(
      p,
      "helm-back",
      "M24.4 46.4C23 33 34 24 50 24C66 24 77 33 75.6 46.4Q50 55.4 24.4 46.4Z",
      url(p, "n-trim"),
      shade([42, 36, 30, 22], deep(steel), 0.5) +
        fill("M46 24H54V56H46Z", lit(steel, 0.4)) +
        oval(35, 31.4, 5, 2.2, "#fff", 0.75, -30) +
        stroke(rim, deep(steel), 5.4, 0.7),
    ) +
    [27.6, 72.4]
      .map(
        (x) =>
          `<circle cx="${x}" cy="45.6" r="3" fill="${BRASS}" stroke="${p.line}" stroke-width="1.4"/>` +
          oval(x - 0.8, 44.6, 1, 0.8, "#fff", 0.8),
      )
      .join("")
  );
}
/** A little shield for a brooch, (0, 0) its middle. */
const shield = (p: BodyPaint) =>
  form(
    p,
    "shield",
    "M-6 -5.6Q0 -7.6 6 -5.6C6.6 1 4 6 0 8.4C-4 6 -6.6 1 -6 -5.6Z",
    BLUE,
    fill("M0 -9H8V10H0Z", deep(BLUE), 0.4) +
      stroke("M0 -8V9M-7 -1H7", BRASS, 2.2),
    { w: 1.6 },
  );
const STRAP: Partial<Record<BodyView, [string, number, number]>> = {
  front: ["M37.4 77Q50 81.6 62.6 77", 50, 83],
  front3q: ["M35.6 78Q44 82.4 60 76", 43.4, 83.2],
  side: ["M35 77.4Q42 82.4 60 75", 37.4, 82],
};
/** From behind the plume falls down the middle of its coat. */
const FALL: Row[] = [
  { x: 50, y: 58.4, half: 5, n: 1, rise: 0 },
  { x: 50, y: 50, half: 8, n: 2, rise: 0 },
  { x: 50, y: 41.4, half: 10, n: 3, rise: 0.2 },
  { x: 50, y: 32.4, half: 11, n: 3, rise: 0.2 },
];

/** Little Knight: a half helm with its visor up, its plume its own quills. */
const draw: LookDraw = (p, view) => {
  if (view === "back" || view === "back3q")
    return {
      on: {
        quills: put(
          `<clipPath id="${p.id("k-fall")}"><path d="M39 90V33Q50 27 61 33V90Z"/></clipPath><g clip-path="url(#${p.id("k-fall")})">${quillRows(dyed(p), FALL, 13.6)}</g>` +
            helmBack(p) +
            fill(
              "M38.6 34Q38 15 50 10.4Q62 15 61.4 34Q56 41 50 36Q44 41 38.6 34Z",
              lit(BLUE, 0.2),
            ) +
            stroke(
              "M38.6 34Q38 15 50 10.4Q62 15 61.4 34Q56 41 50 36Q44 41 38.6 34Z",
              p.line,
              1.7,
            ) +
            stroke(
              "M50 15.6V31M44.6 21.6Q42.6 28 43.4 32.6M55.4 21.6Q57.4 28 56.6 32.6",
              "#dcebff",
              1.4,
              0.9,
            ),
          view === "back" ? 0 : 4,
          0,
        ),
      },
    };
  const [strap, x, y] = STRAP[view]!;
  return {
    body: { hat: true },
    // Turned to us, its ears are all under the helm.
    instead: view === "side" ? {} : { earL: "", earR: "" },
    hat: plume(p, view) + helm(p, view),
    on: {
      body:
        stroke(strap, p.line, 4.4) +
        stroke(strap, "#8a5a34", 2.6) +
        put(shield(p), x, y, { sx: 0.9 }),
    },
  };
};
export const knight: SkinLook = {
  draw,
  hatAt: HAT_AT,
};
