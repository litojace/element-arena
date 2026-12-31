import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import { lit } from "../../glow";
import type { Kit, Piece } from "../../types";
import { standCollar } from "../kit/collar";
import { hexagon } from "../kit/crystal";
import { cutTo, FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import type { FlapPlace } from "../kit/shoulder-flap";
import { CHANNEL, INDIGO, INK, IVORY, LILAC, PRISM, SILVER } from "./cloth";

const LONG = cutTo({ hem: 163, wide: [36, 35.4], sag: 6 });
/** The tabard over it: a long ivory panel that ends in a point. */
const tabard = (k: Kit, on: Drape, dir: RedesignView) => {
  const c = FRONT[dir],
    half = 0.36;
  const edge = (way: 1 | -1): Pt[] =>
    [106, 122, 138, 152, 161].map((v): Pt => {
      const { x, y } = on.spot(Math.max(-1, c + way * half), v);
      return [x, y];
    });
  const point = on.spot(c, 167),
    left = edge(-1),
    right = edge(1);
  const round = `${smooth(left, false)}L${point.x.toFixed(1)} ${point.y.toFixed(1)}${smooth([...right].reverse(), false).replace("M", "L")}`;
  return k.form(
    `${round}Z`,
    clothFill(k, "tabard", IVORY, [82, 122, 122, 156]),
    fold(k, "tfold", on.down(c + 0.12, 148, 170), 4, IVORY, { depth: 0.5 }) +
      flat("M40 90H160V118H40Z", IVORY.deep, 0.5) +
      line(round, LILAC.deep, 7) +
      line(round, LILAC.base, 5) +
      line(round, LILAC.light, 1, 0.9),
  );
};
/** Cut glass on the chest: one hexagon in six faces, each its own color. */
const prism = (r: number) => {
  const corner = (i: number) => {
    const a = (Math.PI * (i * 2 - 3)) / 6;
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  };
  const faces = [
    "#ffffff",
    "#c9b8ff",
    "#8a9cf5",
    "#7fd8f5",
    "#a8f7ea",
    "#ffd9f4",
  ];
  return (
    path(hexagon(r + 3), SILVER.mid, ' stroke-width="1.9"') +
    line(hexagon(r + 1.7), "#ffffff", 0.9, 0.8) +
    lit(
      faces
        .map((color, i) => flat(`M0 0L${corner(i)}L${corner(i + 1)}Z`, color))
        .join("") + dot(0, 0, r * 0.26, r * 0.26, "#ffffff"),
      PRISM,
    )
  );
};
const belt = (on: Drape, dir: RedesignView) => {
  const c = FRONT[dir],
    webbing = (v: number) =>
      smooth(
        [-0.95, -0.7, -0.4, 0, 0.4, 0.7, 0.95].map((u): Pt => {
          const { x, y } = on.spot(u, v);
          return [x, y];
        }),
        false,
      );
  // Cut square at its ends, which lie on the coat's own outline.
  const band = (color: string, wide: number, v = 147) =>
    `<path d="${webbing(v)}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="butt"/>`;
  return (
    band(INK, 8.6) +
    band(INDIGO.base, 5.6) +
    band(INDIGO.light, 0.9, 145.4) +
    (dir === "up"
      ? ""
      : sewn(
          dot(0, 0, 6.8, 6.8, INK) + corpsStar(5.6, "#ffe9a8", INDIGO.deep),
          on.spot(c, 147),
        ))
  );
};
export const coat = (k: Kit, dir: RedesignView) => {
  const on = LONG.on[dir === "left" ? "side" : "front"];
  return (
    garment(k, dir, {
      cut: LONG,
      cloth: INDIGO,
      ink: INK,
      folds: [
        [-0.74, 146, 7],
        [0.62, 144, 7],
        [0.84, 150, 5],
      ],
      sewnOn: (_, round) =>
        line(round.level(162), LILAC.deep, 6) +
        line(round.level(162), LILAC.base, 4) +
        (dir === "up"
          ? lightSeam(
              smooth(round.down(0, 120, 158), false),
              PRISM,
              CHANNEL,
              2.2,
            ) +
            line(round.level(147), INK, 8.6) +
            line(round.level(147), INDIGO.base, 5.6) +
            sewn(prism(6.6), round.spot(0, 131))
          : lightSeam(
              [-0.66, 0.62]
                .filter((u) => dir === "down" || u > 0)
                .map((u) => smooth(round.down(u, 122, 157), false))
                .join(""),
              PRISM,
              CHANNEL,
              1.8,
            )),
    }) +
    (dir === "up"
      ? ""
      : tabard(k, on, dir) +
        belt(on, dir) +
        sewn(prism(7), on.spot(FRONT[dir], 131.6))) +
    standCollar(k, dir, {
      cloth: IVORY,
      lining: INDIGO.deep,
      edge: LILAC.base,
      gap: 5,
    })
  );
};

/** The half cape on its left shoulder, lined in ivory, a clasp at its top. */
export const cape =
  ({ on, top, foot }: FlapPlace): Piece =>
  (k) => {
    const edge = on.level(foot - 1.8);
    return (
      k.form(
        on.band(top, foot),
        clothFill(k, "cape", LILAC, [
          on.spot(-1, 128).x,
          120,
          on.spot(1, 128).x,
          132,
        ]),
        [-0.45, 0.1, 0.6]
          .map((u, i) =>
            fold(k, `cf${i}`, on.down(u, top + 6, foot + 5), 4.6, LILAC, {
              depth: 0.75,
            }),
          )
          .join("") +
          flat(`M40 ${top - 12}H170V${top + 6}H40Z`, LILAC.deep, 0.5) +
          line(edge, INK, 5.4) +
          line(edge, IVORY.base, 3.8),
      ) +
      group(
        path(hexagon(4.6), SILVER.mid, ' stroke-width="1.7"') +
          flat(hexagon(2.6), PRISM),
        `translate(${on.spot(0, top + 7).x.toFixed(1)} ${on.spot(0, top + 7).y.toFixed(1)})`,
      )
    );
  };
