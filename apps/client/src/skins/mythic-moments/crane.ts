import {
  limb,
  solidShape,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import { PORCELAIN, type GoldTone } from "./porcelain";

/** A flying crane folded out of the jar's pieces: a long neck held out, legs
 *  trailing, dark tips on its wings and its crown in the champion's colour.
 *  `beat`: its wings, 0 down to 1 raised; it faces `way`. */
export function crane(
  g: G,
  s: Stage,
  c: Pt,
  k: number,
  way: number,
  beat: number,
  tone: GoldTone,
  plain: boolean,
) {
  const p = turned(s.at(c), -way * 0.16, s.u * k),
    at = (u: number, v: number) => p(way * u, v),
    line = 1.1 * s.u,
    thick = (wide: number) => () => wide * k * s.u,
    // The whole wing swings on its root.
    v = (h: number) => -2 - h * (0.42 + 0.58 * beat),
    wing = (d: number, tone: number) => {
      const lead = [at(6 + d, -2), at(5 + d, v(12)), at(-1 + d, v(23))],
        tips = [
          at(-12 + d, v(33)),
          at(-12 + d, v(27)),
          at(-18 + d, v(26)),
          at(-16 + d, v(20)),
          at(-20 + d, v(16)),
        ],
        root = [at(-13 + d, v(8)), at(-7 + d, -1)];
      solidShape(g, [...lead, ...tips, ...root], tone, PORCELAIN.ink, line);
      // Its dark flight feathers.
      g.fillStyle(PORCELAIN.ink).fillPoints(
        [...tips, at(-11 + d, v(15)), at(-8 + d, v(22)), at(-7 + d, v(28))],
        true,
      );
    };
  wing(8, PORCELAIN.shade);
  // Legs, held out behind.
  for (const d of [0, 2])
    g.lineStyle(1.5 * k * s.u, PORCELAIN.ink).strokePoints([
      at(-10, 2 + d * 0.5),
      at(-29, 5 + d),
    ]);
  // Neck, then the body over its root.
  const neck = [at(6, 0), at(13, -2), at(20, -7), at(27, -8)];
  solidShape(
    g,
    limb(neck, thick(1.9), plain ? 5 : 10),
    PORCELAIN.white,
    PORCELAIN.ink,
    line,
  );
  solidShape(
    g,
    limb(
      [at(-15, 3), at(-5, 1.5), at(8, -0.5)],
      (q) => (0.8 + 4.6 * Math.sin(Math.PI * q)) * k * s.u,
      plain ? 6 : 12,
    ),
    PORCELAIN.white,
    PORCELAIN.ink,
    line,
  );
  g.fillStyle(PORCELAIN.giltDark).fillPoints(
    [at(27, -10), at(36, -7.4), at(27, -6.2)],
    true,
  );
  const crown = at(26, -9.6);
  g.fillStyle(tone.light).fillEllipse(
    crown.x,
    crown.y,
    4.4 * k * s.u,
    2.8 * k * s.u,
    8,
  );
  wing(0, PORCELAIN.white);
  g.lineStyle(1.6 * k * s.u, PORCELAIN.gilt).strokePoints([
    at(4, -3),
    at(3, v(12)),
    at(-2, v(21)),
  ]);
}
