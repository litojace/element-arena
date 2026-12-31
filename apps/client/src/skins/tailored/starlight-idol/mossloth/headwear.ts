import {
  dot,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric, type Fabric } from "../../fabric";
import type { Kit } from "../../types";
import { dome, type Dome } from "../props/dome";
import { INK } from "./cloth";
import { softGlow } from "../props/soft-glow";

const KNIT = fabric("cotton", "#5a7ab8", { light: "#b4ccf4", deep: "#2a3f70" }),
  TURNED = fabric("cotton", "#6f90cd", { light: "#cfe0ff", deep: "#344c86" });
const SHELL = "#fff3d6",
  SHELL_DEEP = "#cbb48c",
  CUSHION = "#ff9ab8";

const BEANIE: Dome = {
  head: "mossloth",
  brow: 64,
  nape: 72,
  top: 31,
  past: 3,
  slouch: 9,
};
/** The turned-up edge stands off it all round. */
const CUFF: Dome = { ...BEANIE, past: 5 };
const CUFF_TALL = 0.27;
const RIBS = [-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8];
/** Ribs from the edge of a dome up to `to`, dark and lit side by side. */
const ribs = (
  spot: ReturnType<typeof dome>["spot"],
  us: readonly number[],
  to: number,
  { light, deep }: Fabric,
) => {
  const d = us
    .map(
      (u) =>
        `M${[0, 1 / 3, 2 / 3, 1]
          .map((t) =>
            spot(u, t * to)
              .map((v) => v.toFixed(1))
              .join(" "),
          )
          .join("L")}`,
    )
    .join("");
  return (
    line(d, deep, 1.7, 0.7) +
    group(line(d, light, 0.9, 0.6), "translate(1.3 0)")
  );
};
/** Knitted in ribs from the edge to the top, and turned up once. */
export const beanie = (k: Kit, dir: RedesignView) => {
  const { spot, shape } = dome(BEANIE, dir),
    cuff = dome(CUFF, dir).spot;
  const round = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
  const edge = (up: number, us: readonly number[]) =>
    smooth(
      us.map((u) => cuff(u, up)),
      false,
    );
  return (
    k.form(
      shape,
      clothFill(k, "beanie", KNIT, [62, 40, 140, 66]),
      ribs(spot, RIBS, 0.9, KNIT),
    ) +
    k.form(
      `${edge(0, round)}${edge(CUFF_TALL, [...round].reverse()).replace("M", "L")}Z`,
      clothFill(k, "cuff", TURNED, [60, 60, 142, 72]),
      ribs(
        cuff,
        RIBS.flatMap((u) => [u - 0.1, u]).concat(0.9),
        CUFF_TALL,
        TURNED,
      ),
    )
  );
};
/** A soft round cushion on its shell, face on or from its edge. */
const cup = (k: Kit, x: number, y: number, seen: "face" | "edge") => {
  const face = seen === "face",
    w = face ? 14.6 : 9,
    h = 16;
  // From in front the cushion is on the head's side of its shell.
  const inward = face ? 0 : x < 100 ? 4 : -4;
  return softGlow(
    k,
    { name: `cup${x}`, at: [x - inward / 2, y], r: h + 5, color: "#ffc2d8" },
    (face
      ? ""
      : dot(x + inward, y, w, h - 0.6, INK) +
        dot(x + inward, y, w - 1.8, h - 2.4, CUSHION)) +
      dot(x, y, w, h, INK) +
      dot(x, y, w - 1.8, h - 1.8, face ? CUSHION : SHELL) +
      (face
        ? dot(x, y, 9.4, 10.6, "#e46f94") +
          dot(x, y, 8.2, 9.4, SHELL) +
          path(
            `M${x} ${y + 5}Q${x - 6.4} ${y + 0.6} ${x - 5.2} ${y - 2.6}Q${x - 3.2} ${y - 5.4} ${x} ${y - 2.4}Q${x + 3.2} ${y - 5.4} ${x + 5.2} ${y - 2.6}Q${x + 6.4} ${y + 0.6} ${x} ${y + 5}Z`,
            CUSHION,
            ' stroke-width="1.4"',
          )
        : line(`M${x} ${y - 8}V${y + 8}`, SHELL_DEEP, 2, 0.7)) +
      line(
        `M${x - w * 0.62} ${y - 5}Q${x - w * 0.5} ${y - 10.4} ${x - w * 0.06} ${y - 12.4}`,
        "#ffffff",
        1.8,
        0.9,
      ),
  );
};
const arch = (d: string) =>
  line(d, INK, 9.4) + line(d, SHELL, 6.2) + line(d, SHELL_DEEP, 1.4, 0.6);
/** Over the beanie, a cup on each ear. */
export const headphones = (k: Kit, dir: RedesignView) =>
  dir === "left"
    ? arch("M118 80Q116 46 106 29.6") + cup(k, 118, 87, "face")
    : arch("M56 80C54 50 71 29.6 100 29.6C129 29.6 146 50 144 80") +
      cup(k, 56, 87, "edge") +
      cup(k, 144, 87, "edge");
