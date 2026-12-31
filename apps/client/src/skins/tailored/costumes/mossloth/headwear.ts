import { dot, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { khanDong } from "../../props/khan-dong";
import type { TailoredLayers, TailorView } from "../../types";

/** The scholar's black khăn đóng and his round spectacles. */
const BLACK = {
  lit: "#7d7896",
  base: "#2c2838",
  deep: "#100d18",
  ink: "#08060d",
};
const SHELL = { base: "#a8622a", lit: "#f0b765", ink: "#3a1c10" };
const lens = (x: number, y: number, rx: number) =>
  dot(x, y, rx, 13, "#ffffff", 0.12) +
  line(
    `M${x - rx} ${y}a${rx} 13 0 1 0 ${rx * 2} 0a${rx} 13 0 1 0 ${-rx * 2} 0Z`,
    SHELL.ink,
    4,
  ) +
  line(
    `M${x - rx} ${y}a${rx} 13 0 1 0 ${rx * 2} 0a${rx} 13 0 1 0 ${-rx * 2} 0Z`,
    SHELL.base,
    2.2,
  ) +
  line(
    `M${x - rx * 0.8} ${y - 8}Q${x - rx * 0.3} ${y - 13} ${x + rx * 0.3} ${y - 12.4}`,
    SHELL.lit,
    1.3,
  );
const bar = (d: string) => line(d, SHELL.ink, 3.6) + line(d, SHELL.base, 1.8);
const SPECTACLES: Record<Exclude<RedesignView, "up">, string> = {
  down:
    bar("M91 95Q100 90.6 109 95M65 93L58.4 91M135 93L141.6 91") +
    lens(78, 96, 13) +
    lens(122, 96, 13),
  left: bar("M93 94L124 91M70.6 95L64 97") + lens(82, 96, 11.4),
};
export const headwear = ({ dir }: TailorView): TailoredLayers => ({
  // Over the moss on its crown: the sprout comes up through the ring.
  flame: {
    over: (k) =>
      khanDong(k, dir, BLACK) + (dir === "up" ? "" : SPECTACLES[dir]),
  },
});
