import { group, line, path, type Pt } from "../../../../champion-redesign/kit";
import { plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailorView } from "../../types";
import { IRON, MOLTEN } from "./iron";

/**
 * The cog-sun of Stage III: a mill wheel of iron on its back, with a molten
 * seam round it and fire between its teeth. Face on from the front and from
 * behind; in profile it is turned a little, so it reads as a wheel and shows
 * how thick it is.
 */
const TEETH = 16,
  STEP = (Math.PI * 2) / TEETH;
const RADII = { inner: 69.2, seam: 73.5, rim: 78.4, rivet: 81.5, tooth: 86.6 };
/** Where its hub is, and how much of its width shows. */
interface Turned {
  x: number;
  y: number;
  width: number;
}
const FACE_ON: Turned = { x: 100, y: 82, width: 1 },
  ASIDE: Turned = { x: 152, y: 82, width: 0.36 };
/** How far its near edge stands out from its face, seen aside. */
const THICK = 6;
/** Half a tooth, in steps: at its root and at its tip. */
const TOOTH = { root: 0.27, tip: 0.2 };
const at = ({ x, y, width }: Turned, r: number, a: number): Pt => [
  +(x + Math.sin(a) * r * width).toFixed(1),
  +(y - Math.cos(a) * r).toFixed(1),
];
const each = <T>(draw: (a: number, i: number) => T) =>
  Array.from({ length: TEETH }, (_, i) => draw(i * STEP, i));
const ring = ({ x, y, width }: Turned, r: number, way: 0 | 1 = 0) => {
  const arc = `A${+(r * width).toFixed(1)} ${r} 0 1 ${way} ${x}`;
  return `M${x} ${y - r}${arc} ${y + r}${arc} ${y - r}Z`;
};
const cog = (turned: Turned) =>
  `M${each((a) =>
    (
      [
        [RADII.rim, -TOOTH.root],
        [RADII.tooth, -TOOTH.tip],
        [RADII.tooth, TOOTH.tip],
        [RADII.rim, TOOTH.root],
      ] as const
    ).map(([r, half]) => at(turned, r, a + half * STEP).join(" ")),
  )
    .flat()
    .join("L")}Z${ring(turned, RADII.inner)}`;
const tongues = (turned: Turned) =>
  each((a) => {
    const p = (r: number, off: number) =>
      at(turned, r, a + STEP / 2 + off).join(" ");
    return `M${p(RADII.rim - 3, -0.09)}Q${p(RADII.tooth - 2, -0.13)} ${p(RADII.tooth + 1.6, 0.03)}Q${p(RADII.tooth - 3, 0.03)} ${p(RADII.rim - 3, 0.09)}Z`;
  }).join("");
const sun = (k: Kit, turned: Turned) => {
  const { x, y, width } = turned,
    reach = 72 * width,
    seam = ring(turned, RADII.seam);
  return (
    path(
      tongues(turned),
      k.radial(
        "sun",
        [x, y, RADII.tooth + 1.6],
        [
          [0.86, "#fff0b8"],
          [0.92, MOLTEN],
          [1, IRON.rune],
        ],
      ),
      ' stroke-width="1.8"',
    ) +
    plate(k, "cog", cog(turned), IRON, {
      span: [x - reach, y - 72, x + reach, y + 72],
      rim: width === 1 ? 1.6 : 1,
    }) +
    line(seam, "#1a0708", 4.4 * Math.sqrt(width)) +
    line(seam, IRON.rune, 2.6 * Math.sqrt(width)) +
    line(seam, IRON.hot, 1.1) +
    (width === 1
      ? rivets(
          IRON,
          each((a) => at(turned, RADII.rivet, a)),
          1.7,
        )
      : "")
  );
};
/** Its near edge, seen aside: the wheel once more, nearer the back it is on. */
const thickness = (k: Kit) => {
  const edge = { ...ASIDE, x: ASIDE.x - THICK };
  return (
    plate(k, "edge", cog(edge), IRON, {
      span: [edge.x - 26, 0, edge.x + 26, 164],
      rim: 0,
    }) + line(ring(edge, RADII.rim), IRON.rune, 1.6, 0.9)
  );
};
export const wheel = (k: Kit, dir: TailorView["dir"]) =>
  dir === "left" ? thickness(k) + sun(k, ASIDE) : sun(k, FACE_ON);
/** From behind, what holds the wheel to its back: a hub and three spokes. */
const { x: X, y: Y } = FACE_ON;
export const hub = (k: Kit) =>
  [0, 120, 240]
    .map((turn, i) =>
      group(
        plate(
          k,
          `spoke${i}`,
          `M${X - 4} ${Y - 70.6}H${X + 4}L${X + 5.6} ${Y}H${X - 5.6}Z`,
          IRON,
          { span: [X - 5, Y - 70, X + 5, Y], rim: 1.1 },
        ),
        `rotate(${turn} ${X} ${Y})`,
      ),
    )
    .join("") +
  plate(k, "hub", ring(FACE_ON, 12, 1), IRON, {
    span: [X - 10, Y - 10, X + 10, Y + 10],
  }) +
  rune(IRON, `M${X - 4} ${Y + 4}L${X} ${Y - 6}L${X + 4} ${Y + 4}Z`, 1.4);
