import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { plate, rivets } from "../../armor/steel";
import type { Kit } from "../../types";
import { CHROME, INK, RUBBER } from "../props/paint";
import { LEAF, OLIVE, SAND, SOIL } from "./cloth";

/** Its own shell's outline, which the tank's is pressed to. */
const HULL: Record<RedesignView, string> = {
  up: "M55 146Q50 112 70 97Q84 86 100 86Q116 86 130 97Q150 112 145 146Q140 166 100 166Q60 166 55 146Z",
  down: "M57 148Q50 116 68 100Q84 88 100 88Q116 88 132 100Q150 116 143 148Q136 162 100 162Q64 162 57 148Z",
  left: "M84 142Q83 119 100 106.4Q120 94 142 106Q164 115 166 138Q166 154 152 160Q130 165 108 160Q94 160 87 154Q83.6 149 84 142Z",
};
/** A rubber track along `d`: raised links with a dark gap between them. */
const track = (d: string, wide: number) =>
  line(d, INK, wide + 4) +
  line(d, RUBBER.base, wide) +
  `<path d="${d}" fill="none" stroke="${RUBBER.light}" stroke-width="${wide - 3}" stroke-linecap="butt" stroke-dasharray="3 4"/>`;
const wheel = (x: number, y: number, r: number) =>
  dot(x, y, r, r, INK) +
  dot(x, y, r - 1.8, r - 1.8, SAND.base) +
  dot(x - r * 0.2, y - r * 0.26, r * 0.4, r * 0.32, SAND.edge, 0.8) +
  dot(x, y, r * 0.42, r * 0.42, INK) +
  dot(x, y, r * 0.24, r * 0.24, CHROME.base);
/** Seen from the front and behind, both tracks run down over it. */
const OVER = {
  up: ["M73 90Q63 122 71 168", "M127 90Q137 122 129 168"],
  down: ["M69 92Q58 122 67 166", "M131 92Q142 122 133 166"],
} as const;
const across = (k: Kit, dir: "up" | "down") =>
  plate(k, "hull", HULL[dir], OLIVE, {
    span: [58, 100, 142, 156],
    rim: 1.6,
    inner:
      flat("M89 84H111V170H89Z", SAND.base) +
      line("M89 84V170M111 84V170", OLIVE.deep, 1.8) +
      rivets(
        SAND,
        [118, 130, 142, 154].map((y) => [100, y] as const),
        1.7,
      ) +
      OVER[dir].map((d) => track(d, 14)).join(""),
  });
/** From the side the track runs right round, over its wheels. */
const beside = (k: Kit) =>
  plate(k, "hull", HULL.left, OLIVE, {
    span: [110, 104, 164, 156],
    rim: 0,
    inner:
      wheel(139, 121, 8.6) + wheel(147.6, 138.6, 8.6) + wheel(134, 146, 7.4),
  }) + track(HULL.left, 9);
/** What is left of its garden: a sprig out of a bolt hole, rooted on (0, 0). */
const SPRIG =
  dot(0, 0, 4.6, 3, INK) +
  dot(0, 0.2, 2.8, 1.5, SOIL) +
  line("M0 0Q-1 -5 .4 -9", INK, 4.4) +
  line("M0 0Q-1 -5 .4 -9", LEAF.deep, 2) +
  path(
    "M0 -7Q-10 -6.4 -12.4 -14.6Q-2 -16 0 -7Z",
    LEAF.base,
    ' stroke-width="1.8"',
  ) +
  path(
    "M.4 -8.4Q1 -18 11 -19.4Q11.6 -9.6 .4 -8.4Z",
    LEAF.light,
    ' stroke-width="1.8"',
  ) +
  line(
    "M-2 -8.6Q-6.4 -10.4 -9.6 -12.8M2 -10Q5.4 -13 8.6 -16.6",
    LEAF.deep,
    1.2,
    0.8,
  );
/** At the top of the shell; behind the body from the front. */
const ROOTED: Partial<Record<RedesignView, string>> = {
  up: "translate(100 109) scale(1.15)",
  left: "translate(156 115) rotate(36) scale(1.05)",
};
export const tracks = (k: Kit, dir: RedesignView) =>
  slungProp(
    "tracks",
    (dir === "left" ? beside(k) : across(k, dir)) +
      (ROOTED[dir] ? group(SPRIG, ROOTED[dir]) : ""),
  );
