import { dot, group, line, path } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { garment, sideOf } from "../alma-mexicana/garment";
import { fabric } from "../fabric";
import { cutTo } from "../nova-vanguard/kit/cuts";
import { star } from "../stars-stripes/props/star";
import type { Kit, TailoredCostume } from "../types";
import { petalRing } from "./kit/petal-ring";

const INK = "#3a1610";
const SAND = fabric("cotton", "#f2dcb0", { light: "#fffbe6", deep: "#ad8352" }),
  SHELL = fabric("cotton", "#8fd6cf", { light: "#e6fffa", deep: "#3f8a8c" });
const WRAP = cutTo({ hem: 131, wide: [36, 33], sag: 6 });
const wrap = (k: Kit, dir: RedesignView) => {
  const on = WRAP.on[sideOf(dir)];
  return (
    petalRing(k, on, {
      name: "hem",
      cut: "shell",
      cloth: SHELL,
      ink: INK,
      at: 129,
      count: 9,
      long: 10.6,
      wide: 6.6,
    }) +
    garment(k, dir, {
      cut: WRAP,
      cloth: SAND,
      ink: INK,
      shade: [110, 124],
      folds: [
        [-0.6, 116, 6],
        [-0.16, 120, 5],
        [0.4, 116, 6],
        [0.74, 116, 5],
      ],
      sewnOn: () =>
        line(on.level(127.6), SHELL.deep, 3.4, 0.7) +
        line(on.level(127.4), SHELL.base, 2),
    })
  );
};
/** A starfish, its arms round at the ends, a row of bumps down each. */
const ARM = "M-4.6 1Q-4.4 -8 -1.8 -12.4Q0 -14.6 1.8 -12.4Q4.4 -8 4.6 1Z";
const TURNS = [0, 72, 144, 216, 288];
const starfish = (size: number, turn: number) =>
  group(
    TURNS.map((a) =>
      group(
        path(ARM, "#ff8a4a", ` stroke="${INK}" stroke-width="3.4"`),
        `rotate(${a})`,
      ),
    ).join("") +
      path(star(7, 0.6), "#ff8a4a", ' stroke="none"') +
      TURNS.map((a) =>
        group(
          path(ARM, "#ff8a4a", ' stroke="none"') +
            dot(0, -9.6, 1, 1, "#ffe0b0") +
            dot(0, -6.2, 1.2, 1.2, "#ffe0b0") +
            line("M-2.6 -2.6Q-2.6 -8 -1 -11", "#ffc08a", 1.1, 0.8),
          `rotate(${a})`,
        ),
      ).join("") +
      dot(0, 0, 2, 2, "#ffe0b0"),
    `rotate(${turn}) scale(${size})`,
  );
const CLIP: Record<RedesignView, string> = {
  down: "translate(129 54)",
  left: "translate(116 52)",
  up: "translate(71 54)",
};

/**
 * Shadopus "Tide Pool": a sand-colored linen wrap hemmed in small shells, and a
 * starfish that clipped itself on and stayed.
 */
export const SHADOPUS: TailoredCostume = {
  onShoulders: true,
  dress: ({ dir }) => ({
    ...(dir === "up"
      ? { body: { over: (k: Kit) => wrap(k, dir) } }
      : { shoulder: { over: (k: Kit) => wrap(k, dir) } }),
    flame: {
      over: () => group(starfish(0.86, dir === "up" ? -14 : 14), CLIP[dir]),
    },
  }),
};
