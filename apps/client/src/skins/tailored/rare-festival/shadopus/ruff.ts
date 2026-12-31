import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape } from "../../drape";
import type { Kit } from "../../types";
import { LAWN } from "./cloth";

/** A pleated ruff round the neck: figure-of-eight folds, seen from their ends. */
const ROUND = {
  front: drape([
    [108, 76, 124, 5],
    [122, 66, 134, 7],
  ]),
  side: drape([
    [108, 79, 121, 5],
    [122, 70, 132, 7],
  ]),
};
const FOLDS = 11;
export const ruff = (k: Kit, dir: RedesignView) => {
  const on = ROUND[dir === "left" ? "side" : "front"];
  const places = (v: number) =>
    Array.from({ length: FOLDS + 1 }, (_, i): Pt => {
      const { x, y } = on.spot(-1 + (2 * i) / FOLDS, v);
      return [+x.toFixed(1), +y.toFixed(1)];
    });
  const top = places(108),
    foot = places(120);
  const lips = foot
    .slice(1)
    .map(([x, y], i) => {
      const [px, py] = foot[i];
      return `Q${((px + x) / 2).toFixed(1)} ${((py + y) / 2 + 6.4).toFixed(1)} ${x} ${y}`;
    })
    .join("");
  const edge = `M${foot[0].join(" ")}${lips}`;
  return k.form(
    `${edge}L${[...top]
      .reverse()
      .map((p) => p.join(" "))
      .join("L")}Z`,
    k.linear(
      "ruff",
      [0, 108, 0, 128],
      [
        [0, LAWN.deep],
        [0.5, LAWN.base],
        [1, LAWN.light],
      ],
    ),
    foot
      .slice(1, -1)
      .map(([x, y], i) => {
        const [tx, ty] = top[i + 1];
        return flat(
          `M${tx} ${ty}L${x - 2} ${y + 1}Q${x} ${y - 3} ${x + 2} ${y + 1}Z`,
          LAWN.deep,
          0.75,
        );
      })
      .join("") + line(edge, LAWN.light, 1.4),
    { outline: `${edge}` },
  );
};
