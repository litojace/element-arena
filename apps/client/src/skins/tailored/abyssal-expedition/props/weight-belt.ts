import { line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import type { Fabric } from "../../fabric";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { inked } from "../../neon-campus/props/inked";

/** A diver's belt: webbing with lead blocks threaded on it, a metal buckle. */
export const weightBelt = (
  on: Drape,
  dir: RedesignView,
  {
    web,
    metal,
    ink,
    v = 149,
  }: { web: Fabric; metal: Fabric; ink: string; v?: number },
) => {
  const c = dir === "up" ? 0 : frontOf(dir);
  const block =
    inked(
      path(
        "M-4.6 -4.6H4.6Q5.6 -4.6 5.6 -3.6V3.8Q5.6 4.8 4.6 4.8H-4.6Q-5.6 4.8 -5.6 3.8V-3.6Q-5.6 -4.6 -4.6 -4.6Z",
        "#7d8a99",
      ),
      ink,
      1.8,
    ) + line("M-3.6 -2.6H3.4", "#d5dee8", 1.5);
  const buckle =
    inked(path("M-5 -4.4H5V4.4H-5Z", metal.base), ink, 1.8) +
    line("M-3.4 -2.4H3.2", metal.light, 1.3) +
    line("M0 -1V2.6", ink, 1.6);
  return (
    line(on.level(v), ink, 8.4) +
    line(on.level(v), web.base, 5.4) +
    line(on.level(v - 1.6), web.light, 1, 0.7) +
    (dir === "up"
      ? [-0.62, 0, 0.62]
      : dir === "left"
        ? [0.02, 0.5]
        : [-0.56, 0.56]
    )
      .map((u) => sewn(block, on.spot(u, v)))
      .join("") +
    (dir === "up" ? "" : sewn(buckle, on.spot(c, v)))
  );
};
