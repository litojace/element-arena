import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { onPalm } from "../../stars-stripes/props/on-palm";
import type { Kit, TailorView } from "../../types";
import { BRASS, CYAN, INK, PAW, SIGNAL, STEEL } from "./cloth";

/** The screen it smiles on, and from behind the vents of its head. */
const FACE_SCREEN =
  flat(
    "M-7.6 -27.4H7.6Q9.4 -27.4 9.4 -25.6V-19Q9.4 -17.2 7.6 -17.2H-7.6Q-9.4 -17.2 -9.4 -19V-25.6Q-9.4 -27.4 -7.6 -27.4Z",
    "#1c2740",
  ) +
  dot(-4.4, -23.4, 2, 2.4, CYAN) +
  dot(4.4, -23.4, 2, 2.4, CYAN) +
  line("M-2 -20.4Q0 -18.8 2 -20.4", CYAN, 1.4);
/** On its chest, and the hatch of its battery behind. */
const BUTTON =
  dot(0, -8.4, 2.9, 2.9, INK) +
  dot(0, -8.4, 1.9, 1.9, SIGNAL) +
  dot(-0.6, -9, 0.6, 0.6, "#ffffff");
const HATCH = line("M-4 -11.4H4V-5.4H-4Z", STEEL.deep, 1.4);
const VENTS = line("M-6 -25H6M-6 -22H6M-6 -19H6", STEEL.deep, 1.6);
/** The robot it built: a square head with a smile, standing on (0, 0). */
const robot = (behind: boolean) => (k: Kit) => {
  const steel = (name: string, y0: number, y1: number) =>
    k.linear(
      name,
      [-9, y0, 9, y1],
      [
        [0, STEEL.lit],
        [0.5, STEEL.mid],
        [1, STEEL.deep],
      ],
    );
  const arm = "M-8 -11Q-13 -11 -14 -17M8 -11Q13 -10 13 -5";
  return (
    line(arm, INK, 5) +
    line(arm, STEEL.deep, 2.6) +
    dot(-14, -18.4, 3, 3, INK) +
    dot(-14, -18.4, 1.8, 1.8, BRASS) +
    dot(13, -4, 3, 3, INK) +
    dot(13, -4, 1.8, 1.8, BRASS) +
    path(
      "M-7 -3.6H-1.4V0H-7.6ZM1.4 -3.6H7L7.6 0H1.4Z",
      STEEL.deep,
      ' stroke-width="1.8"',
    ) +
    k.form(
      "M-7 -14H7Q8.4 -14 8.4 -12.4V-4Q8.4 -2.8 7 -2.8H-7Q-8.4 -2.8 -8.4 -4V-12.4Q-8.4 -14 -7 -14Z",
      steel("trunk", -14, -3),
      behind ? HATCH : BUTTON,
    ) +
    line("M0 -30V-35", INK, 3.6) +
    line("M0 -30V-35", STEEL.deep, 1.6) +
    dot(0, -36.4, 2.9, 2.9, INK) +
    dot(0, -36.4, 1.8, 1.8, BRASS) +
    k.form(
      "M-9.4 -30H9.4Q12 -30 12 -27.4V-17.4Q12 -14.6 9.4 -14.6H-9.4Q-12 -14.6 -12 -17.4V-27.4Q-12 -30 -9.4 -30Z",
      steel("head", -30, -15),
      behind ? VENTS : FACE_SCREEN,
    )
  );
};
const PALM: Parameters<typeof onPalm>[3] = {
  down: { palm: [54.8, 147.8], wrist: [72.5, 129.9] },
  left: { palm: [60.5, 145.4], wrist: [75.8, 130] },
};
const paw = { fur: PAW.fur };
const faced = onPalm("robot", paw, robot(false), PALM),
  turned = onPalm("robot", paw, robot(true), PALM);
export const heldRobot = (view: TailorView) =>
  (view.armsDir === "up" ? turned : faced)(view);
