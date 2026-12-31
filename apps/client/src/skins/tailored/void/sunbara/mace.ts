import { group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import type { Weapon } from "../../armor/gauntlet";
import { plate } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { eclipsedSun, flameBlade, INK, UMBRA } from "./eclipse";

/**
 * Totality, its mace: an eclipse caught in a cage of steel flames. What it
 * hits has a short, very quiet noon.
 */
const FLAMES = [-150, -100, -50, 0, 50, 100, 150];
const head = (k: Kit, stage: number) =>
  FLAMES.map((turn, i) =>
    flameBlade(k, `mf${i}`, {
      at: [
        +(Math.sin((turn * Math.PI) / 180) * 9).toFixed(1),
        +(-Math.cos((turn * Math.PI) / 180) * 9).toFixed(1),
      ],
      turn,
      long: (i % 2 ? 13 : 16) + stage * 1.6,
      half: 4.2,
    }),
  ).join("") +
  livingLight(
    eclipsedSun(k, "mace", 12, { flames: 12, long: 17.4, short: 15.4 }),
    UMBRA.rune,
  );
const haft = (k: Kit, top: number) =>
  line(`M0 20V${top}`, INK, 8.4) +
  line(`M0 19V${top}`, UMBRA.base, 5) +
  line(`M-1.2 18V${top}`, UMBRA.light, 1.3, 0.8) +
  line("M-3 -10L3 -13M-3 -4L3 -7M-3 2L3 -1M-3 8L3 5", UMBRA.rune, 1.6) +
  plate(k, "butt", "M-5 18H5L3.4 27H-3.4Z", UMBRA, {
    span: [-4, 18, 4, 27],
    rim: 0.9,
  });
const HELD = {
  down: { at: [85, 149], lean: -66, haft: 42, size: 1 },
  up: { at: [115, 149], lean: 66, haft: 42, size: 1 },
  left: { at: [66, 152], lean: -86, haft: 28, size: 0.93 },
} as const;
const SIZE = [0.86, 0.96, 1.06] as const;
export const mace = ({ dir, stage }: TailorView): Weapon => {
  const { at, lean, haft: long, size } = HELD[dir],
    grip = `translate(${at.join(" ")}) rotate(${lean})`;
  return {
    grip,
    held: (k) =>
      heldUp(
        group(
          haft(k, -long) +
            group(
              head(k, stage),
              `translate(0 ${-long - 8}) scale(${SIZE[stage - 1]! * size})`,
            ),
          grip,
        ),
      ),
  };
};
