import type { CharacterId } from "@arena/shared";
import {
  dot,
  flat,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { ringEdges } from "../../props/tilted-ring";
import type { Kit } from "../../types";

/** A toadstool's cap worn for a hat: a high dome, its rim rolled past the brow. */
export interface Toadstool {
  head: CharacterId;
  cap: Fabric;
  brow: number;
  nape: number;
  top: number;
  /** How far its rim reaches past the head. */
  rim: number;
  /** Its warts: how far across (-1 to 1), how far up from the rim, how big. */
  warts: readonly (readonly [across: number, up: number, r: number])[];
}
const wart = (x: number, y: number, r: number, cap: Fabric) =>
  dot(x, y + 1.3, r + 0.7, r * 0.9 + 0.7, cap.deep, 0.65) +
  dot(x, y, r, r * 0.88, "#fff3d6") +
  flat(
    `M${x - r * 0.8} ${y + r * 0.2}Q${x} ${y + r * 1.4} ${x + r * 0.8} ${y + r * 0.2}Q${x} ${y + r * 0.7} ${x - r * 0.8} ${y + r * 0.2}Z`,
    "#dcc4a4",
  );
export const toadstool = (
  k: Kit,
  dir: RedesignView,
  { head, cap, brow, nape, top, rim, warts }: Toadstool,
) => {
  const foot = ringEdges({ head, brow, nape, tall: 0, thick: 1.4 }, dir)(1),
    last = foot.length - 1,
    [ax, ay] = foot[0],
    [bx, by] = foot[last],
    m = (ax + bx) / 2,
    half = (bx - ax) / 2,
    wide = half + rim;
  /** The rim's near edge, `down` below where the cap rests. */
  const edge = (down: number, reach = wide) =>
    foot.map(([x, y]): Pt => [m + ((x - m) * reach) / half, y + down]);
  const slope = (x: number) => ay + ((by - ay) * (x - ax)) / (bx - ax);
  const dome = Array.from({ length: 15 }, (_, i): Pt => {
    const t = (Math.PI * i) / 14,
      across = -Math.cos(t),
      x = m + wide * Math.sign(across) * Math.abs(across) ** 0.92,
      base = slope(x) - 2;
    return [x, base - (base - top) * Math.sin(t) ** 0.86];
  });
  // Its rim tucks under itself at both ends.
  const under = edge(1.6, half + 1)
    .slice(1, -1)
    .reverse();
  return `<g data-hat="worn">${k.form(
    smooth([...dome, ...under], true),
    clothFill(k, "cap", cap, [m - wide, top, m + wide, 72]),
    warts
      .map(([across, up, r]) => {
        const x = m + across * wide;
        return wart(x, slope(x) - up, r, cap);
      })
      .join("") + line(smooth(edge(0.4), false), cap.deep, 4.6, 0.55),
  )}</g>`;
};
