import type { CharacterId } from "@arena/shared";
import { dot, line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { dome } from "../../starlight-idol/props/dome";
import type { Kit } from "../../types";

/** A rain hood that is a frog: two round eyes on top, a wide smile, a blush. */
export interface FrogHood {
  head: CharacterId;
  cloth: Fabric;
  ink: string;
}
const BLUSH = "#ff9fb0";

export const frogHood = (
  k: Kit,
  dir: RedesignView,
  { head, cloth, ink }: FrogHood,
) => {
  const hood = dome({ head, brow: 68, nape: 100, top: 38, past: 2.6 }, dir),
    foot = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((u) =>
      hood.spot(u, 0),
    ),
    edge = smooth(foot, false);
  /** One eye, round as a marble, set in the cloth. */
  const eye = (name: string, u: number, wide = 1) => {
    const [x, y] = hood.spot(u, 0.8),
      r = 9.4 * wide,
      cy = y - 4.4;
    const ball = `M${x - r} ${cy}A${r} 9.4 0 1 1 ${x + r} ${cy}A${r} 9.4 0 1 1 ${x - r} ${cy}Z`;
    return (
      k.form(
        ball,
        clothFill(k, name, cloth, [x - r, cy - 9, x + r, cy + 9]),
        "",
      ) +
      (dir === "up"
        ? ""
        : dot(x, cy + 0.4, 6.2 * wide, 6.4, "#fffdf0") +
          dot(x, cy + 1, 4 * wide, 4.6, ink) +
          dot(x - 1.4 * wide, cy - 0.8, 1.4 * wide, 1.5, "#ffffff"))
    );
  };
  const eyes =
    dir === "left"
      ? eye("eyefar", -0.62, 0.72) + eye("eyenear", -0.02)
      : eye("eyel", -0.68) + eye("eyer", 0.68);
  const at = (u: number, up: number) =>
    hood
      .spot(u, up)
      .map((v) => v.toFixed(1))
      .join(" ");
  const face = {
    down:
      line(`M${at(-0.42, 0.4)}Q${at(0, 0.16)} ${at(0.42, 0.4)}`, ink, 2) +
      dot(...hood.spot(-0.56, 0.36), 3.6, 2.4, BLUSH, 0.9) +
      dot(...hood.spot(0.56, 0.36), 3.6, 2.4, BLUSH, 0.9),
    left:
      line(`M${at(-0.86, 0.34)}Q${at(-0.6, 0.18)} ${at(-0.26, 0.42)}`, ink, 2) +
      dot(...hood.spot(-0.12, 0.36), 3.6, 2.4, BLUSH, 0.9),
    up: line(
      smooth(
        [0, 0.3, 0.6, 1].map((t) => hood.spot(0, t)),
        false,
      ),
      cloth.deep,
      1.3,
      0.7,
    ),
  }[dir];
  return `<g data-hat="worn">${
    k.form(
      hood.shape,
      clothFill(k, "hood", cloth, [foot[0][0], 40, foot[8][0], 90]),
      line(edge, cloth.deep, 8, 0.45) +
        line(edge, cloth.base, 6) +
        line(edge, cloth.light, 1.4, 0.8) +
        face,
    ) + eyes
  }</g>`;
};
