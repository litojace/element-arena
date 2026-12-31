import { group, line } from "../../../../champion-redesign/kit";
import type { Weapon } from "../../armor/gauntlet";
import { plate, rune } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { INK, STEEL } from "./steel";

/**
 * Thin Air: a rapier with a deep cup for its hand. Here and there its blade
 * is missing, and the light goes on where the steel has gone through a door.
 */
const BLADE = 78;
/** The gaps in it, from the cup up, one more at each stage. */
const GAPS = [
  [52, 44],
  [34, 27],
  [66, 60],
] as const;
const HALF = 4.6;
/** Half the blade's width that far up. */
const half = (y: number) => HALF - (y / BLADE) * 1.6;
const lengths = (stage: number) => {
  const gaps = GAPS.slice(0, stage)
    .map(([to, from]) => ({ from, to }))
    .sort((a, b) => a.from - b.from);
  return [...gaps, { from: BLADE, to: BLADE }].map(({ from }, i) => ({
    from: i ? gaps[i - 1]!.to : 0,
    to: from,
  }));
};
const blade = (k: Kit, stage: number) =>
  livingLight(
    line(`M0 0V${-BLADE + 6}`, STEEL.rune, 5) +
      line(`M0 0V${-BLADE + 6}`, STEEL.hot, 2.4),
    STEEL.rune,
  ) +
  lengths(stage)
    .map(({ from, to }, i) => {
      const a = half(from),
        b = half(to),
        last = to === BLADE,
        // Broken on the slant, as glass is.
        d = last
          ? `M${-a} ${-from - 2}L${a} ${-from + 2}L${b} ${-to + 10}L0 ${-to}L${-b} ${-to + 10}Z`
          : `M${-a} ${-from - (i ? 2 : 0)}L${a} ${-from + (i ? 2 : 0)}L${b} ${-to + 2}L${-b} ${-to - 2}Z`;
      return (
        plate(k, `bl${i}`, d, STEEL, {
          span: [-a, -from - 10, a, -from - 8],
          rim: 1,
        }) + line(`M0 ${-from - 3}V${-to + (last ? 11 : 5)}`, STEEL.deep, 1.4)
      );
    })
    .join("");
const CUP = "M-14.6 -8Q-15 -20 -5 -24H5Q15 -20 14.6 -8Q0 -3 -14.6 -8Z";
const hilt = (k: Kit) =>
  // The bow that goes round the knuckles, down to the pommel.
  line("M-12 -10Q-19 4 -3 17", INK, 6) +
  line("M-12 -10Q-19 4 -3 17", STEEL.light, 2.8) +
  line("M0 -9V15", INK, 7.4) +
  line("M0 -9V15", "#4b3568", 4.2) +
  line("M-3 -5L3 -8M-3 0L3 -3M-3 5L3 2M-3 10L3 7", STEEL.edge, 1.1, 0.7) +
  plate(k, "pommel", "M-4 13H4L6 18L0 24L-6 18Z", STEEL, {
    span: [-5, 14, 5, 22],
    rim: 1,
  });
const cup = (k: Kit) =>
  plate(k, "cup", CUP, STEEL, { span: [-13, -20, 13, -8], rim: 1.5 }) +
  rune(
    STEEL,
    "M-7.6 -19Q-10 -15 -9.6 -10.6M0 -20V-9.6M7.6 -19Q10 -15 9.6 -10.6",
    1.1,
  );
/** From behind it is drawn as from the front (TailorView.armsDir). Up at its side from the front; before the belly in profile, on guard. */
const HELD = {
  down: { at: [134.6, 155], lean: 36, size: 1 },
  left: { at: [97, 150], lean: -98, size: 0.92 },
} as const;
const LONG = [1, 1.1, 1.2] as const;
export const rapier = ({ armsDir, stage }: TailorView): Weapon => {
  const side = armsDir === "left",
    { at, lean, size } = HELD[side ? "left" : "down"],
    grip = `translate(${at.join(" ")}) rotate(${lean})`,
    long = +(LONG[stage - 1]! * size).toFixed(2);
  return {
    grip,
    held: (k) =>
      group(
        hilt(k) +
          group(blade(k, stage), `translate(0 -21) scale(1 ${long})`) +
          // The hand's bow is on the knuckles' side, away from the body.
          cup(k),
        side ? grip : `${grip} scale(-1 1)`,
      ),
  };
};
