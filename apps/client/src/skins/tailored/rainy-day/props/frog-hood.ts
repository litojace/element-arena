import type { CharacterId } from "@arena/shared";
import { dot, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";
import { rainHood } from "./rain-hood";

/** A rain hood that is a frog: two round eyes on top, a wide smile, a blush. */
export interface FrogHood {
  head: CharacterId;
  cloth: Fabric;
  ink: string;
}
type Hood = Parameters<NonNullable<Parameters<typeof rainHood>[3]>>[0];
const BLUSH = "#ff9fb0";

export const frogHood = (
  k: Kit,
  dir: RedesignView,
  { head, cloth, ink }: FrogHood,
) => {
  /** One eye, round as a marble, set in the cloth. */
  const eye = (hood: Hood, name: string, u: number, wide = 1) => {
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
  const eyes = (hood: Hood) =>
    dir === "left"
      ? eye(hood, "eyefar", -0.62, 0.72) + eye(hood, "eyenear", -0.02)
      : eye(hood, "eyel", -0.68) + eye(hood, "eyer", 0.68);
  const face = (hood: Hood) => {
    const at = (u: number, up: number) =>
      hood
        .spot(u, up)
        .map((v) => v.toFixed(1))
        .join(" ");
    return {
      down:
        line(`M${at(-0.42, 0.4)}Q${at(0, 0.16)} ${at(0.42, 0.4)}`, ink, 2) +
        dot(...hood.spot(-0.56, 0.36), 3.6, 2.4, BLUSH, 0.9) +
        dot(...hood.spot(0.56, 0.36), 3.6, 2.4, BLUSH, 0.9),
      left:
        line(
          `M${at(-0.86, 0.34)}Q${at(-0.6, 0.18)} ${at(-0.26, 0.42)}`,
          ink,
          2,
        ) + dot(...hood.spot(-0.12, 0.36), 3.6, 2.4, BLUSH, 0.9),
      up: "",
    }[dir];
  };
  return rainHood(
    k,
    dir,
    { head, cloth, brow: 68, nape: 100, top: 38 },
    face,
    eyes,
  );
};
