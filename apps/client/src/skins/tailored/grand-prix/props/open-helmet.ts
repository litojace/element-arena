import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";

/**
 * An open-face racing helmet: one glossy shell over the skull and down past the
 * cheeks to the nape, a padded rim round its opening, so that the eyes and the
 * mouth stay clear. What is painted on the shell is the costume's own.
 */
export interface Shell {
  lit: string;
  base: string;
  deep: string;
}
export interface OpenHelmet {
  shell: Shell;
  ink: string;
  rim: string;
  /** Painted on the shell, inside its outline, before the rim. */
  painted?: (k: Kit, dir: RedesignView) => string;
  /** How low its opening lies over the brow. */
  brow?: number;
  /** How low it comes down beside the cheeks. */
  foot?: number;
}
const n = (v: number) => +v.toFixed(1);
/** The top of the shell. */
export const TOP = 38.6;

const outline = (dir: RedesignView, brow: number, foot: number) => {
  const low = n(foot + 3.6);
  if (dir === "up")
    return `M54.6 90C51 60 68 ${TOP} 100 ${TOP}C132 ${TOP} 149 60 145.4 90Q144 96 138 98Q100 106 62 98Q56 96 54.6 90Z`;
  if (dir === "left")
    return `M62.4 ${brow}C62 48 80 ${TOP} 103 ${TOP}C133 ${TOP} 149 62 145.4 92Q144.4 98 138 99.6Q124 103 115 ${n(foot + 6)}Q109 ${foot} 108.6 ${n(foot - 8)}Q106 ${n(brow + 6)} 90 ${n(brow + 2)}Q76 ${n(brow - 1)} 62.4 ${brow}Z`;
  return `M54.6 ${foot}C51 60 68 ${TOP} 100 ${TOP}C132 ${TOP} 149 60 145.4 ${foot}Q144 ${low} 139 ${n(foot + 1)}Q136.4 ${n(foot - 1)} 136.8 ${n(foot - 8)}C136.8 ${n(brow + 4)} 124 ${n(brow - 3.6)} 100 ${n(brow - 3.6)}C76 ${n(brow - 3.6)} 63.2 ${n(brow + 4)} 63.2 ${n(foot - 8)}Q63.6 ${n(foot - 1)} 61 ${n(foot + 1)}Q56 ${low} 54.6 ${foot}Z`;
};
const rimOf = (dir: RedesignView, brow: number, foot: number) =>
  dir === "up"
    ? "M138 98Q100 106 62 98"
    : dir === "left"
      ? `M62.4 ${brow}Q76 ${n(brow - 1)} 90 ${n(brow + 2)}Q106 ${n(brow + 6)} 108.6 ${n(foot - 8)}Q109 ${foot} 115 ${n(foot + 6)}Q124 103 138 99.6`
      : `M139 ${n(foot + 1)}Q136.4 ${n(foot - 1)} 136.8 ${n(foot - 8)}C136.8 ${n(brow + 4)} 124 ${n(brow - 3.6)} 100 ${n(brow - 3.6)}C76 ${n(brow - 3.6)} 63.2 ${n(brow + 4)} 63.2 ${n(foot - 8)}Q63.6 ${n(foot - 1)} 61 ${n(foot + 1)}`;

export const openHelmet = (
  k: Kit,
  dir: RedesignView,
  { shell, ink, rim, painted, brow = 68.4, foot = 92 }: OpenHelmet,
) => {
  const edge = rimOf(dir, brow, foot);
  return `<g data-hat="worn">${k.form(
    outline(dir, brow, foot),
    k.radial(
      "shell",
      [84, 52, 76],
      [
        [0, shell.lit],
        [0.4, shell.base],
        [1, shell.deep],
      ],
    ),
    (painted?.(k, dir) ?? "") +
      line(edge, ink, 6.6) +
      line(edge, rim, 4.4) +
      // The light on its lacquer.
      line(
        dir === "left" ? "M74 57Q80 50 90 46.6" : "M65 63Q69 53 79 47.6",
        "#ffffff",
        3,
        0.9,
      ),
  )}</g>`;
};

/** Down the middle of the shell, along its top in profile. */
export const CROWN_LINE: Record<RedesignView, string> = {
  down: `M100 ${TOP - 3}V68`,
  left: "M62 67C63 49 82 41.6 103 41.6C130 41.6 145 62 142.6 95",
  up: `M100 ${TOP - 3}V104`,
};

/**
 * Its visor, swung up on its two screws until it lies over the front of the
 * crown: a curved pane, standing a little off the shell.
 */
export const raisedVisor = (
  k: Kit,
  dir: RedesignView,
  { pane, screw, ink }: { pane: Shell; screw: string; ink: string },
) => {
  const bolt = (x: number, y: number, wide: number) =>
    group(
      path("M-4.6 0a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z", screw) +
        line("M-2 1.6L2 -1.6", ink, 1.4),
      `translate(${x} ${y}) scale(${wide} 1)`,
    );
  const glass = (span: readonly [number, number, number, number]) =>
    k.linear("visor", span, [
      [0, pane.lit],
      [0.45, pane.base],
      [1, pane.deep],
    ]);
  if (dir === "up") return bolt(56.4, 74, 0.5) + bolt(143.6, 74, 0.5);
  if (dir === "left") {
    const shape =
      "M115 77Q113 66 100 54Q84 45 66.6 57.4Q60 61 57.6 56Q60 40 80 34.6Q104 31 118 48Q124 62 121 74Z";
    return (
      k.form(
        shape,
        glass([64, 40, 112, 66]),
        flat("M66 50Q80 36 98 39Q84 40 72 53Z", "#ffffff", 0.75) +
          line("M61 57Q84 41 102 52.6Q113 62 116 74", ink, 1.4, 0.45),
        { extra: ' opacity=".94"' },
      ) + bolt(118, 76, 1)
    );
  }
  const shape =
    "M55 72Q55 60 64 53Q100 38 136 53Q145 60 145 72Q142 74.6 139.6 70Q137 62 130 60.6Q100 51 70 60.6Q63 62 60.4 70Q58 74.6 55 72Z";
  return (
    k.form(
      shape,
      glass([64, 48, 136, 66]),
      flat("M66 57Q76 50.6 90 48.4L84 55Q74 56.6 67 60Z", "#ffffff", 0.75) +
        flat("M96 47.6L102 47.4L95 53.6L90 54.2Z", "#ffffff", 0.6) +
        line("M69 59.4Q100 50 131 59.4", ink, 1.3, 0.4),
      { extra: ' opacity=".94"' },
    ) +
    bolt(57, 74, 0.6) +
    bolt(143, 74, 0.6)
  );
};
