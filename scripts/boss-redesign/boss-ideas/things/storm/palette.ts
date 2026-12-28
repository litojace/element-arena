// The Storm Twins' two temperaments in color: Fizz a yellow that can't sit
// still, Crackle a blue that would rather be left alone.
import type { Ramp } from "../../../../../apps/client/src/boss-redesign/kit/color";
import type { EyeColors } from "../../../../../apps/client/src/boss-redesign/kit/eye";
import type { Rgb } from "../../materials";

export type TwinName = "fizz" | "crackle";
export interface TwinColors {
  ramp: Ramp;
  /** The same, in its last chapter. */
  stormy: Ramp;
  /** The same, soaked. */
  wet: Ramp;
  ink: Rgb;
  /** Its pen as a color: brows, lips. */
  pen: string;
  blush: string;
  eyes: EyeColors;
  cross: EyeColors;
}
const FIZZ_RAMP: Ramp = ["#a4561c", "#eda326", "#ffd540", "#ffee92", "#fffce4"],
  CRACKLE_RAMP: Ramp = ["#17205a", "#2c4793", "#4c78cc", "#8bb4ec", "#e0edff"];
export const TWINS: Record<TwinName, TwinColors> = {
  fizz: {
    ramp: FIZZ_RAMP,
    stormy: ["#5c200e", "#ac4c14", "#e4841a", "#ffbe38", "#fff0b0"],
    wet: ["#8c4e1c", "#cc8a2c", "#ecb842", "#f8de8c", "#fffbe6"],
    ink: [98, 46, 14],
    pen: "#5c2a10",
    blush: "#ff7a4a",
    eyes: {
      skin: FIZZ_RAMP,
      iris: ["#6a2408", "#d4601a", "#ffab30", "#ffe9a0"],
      gleam: "#ffffff",
      dark: "#40180c",
      sky: "#dfe9ff",
    },
    cross: {
      skin: FIZZ_RAMP,
      iris: ["#b01c10", "#ff5a1c", "#ffd23c", "#fffbd0"],
      gleam: "#ffffff",
      dark: "#40180c",
      sky: "#dfe9ff",
    },
  },
  crackle: {
    ramp: CRACKLE_RAMP,
    stormy: ["#0a0d30", "#182358", "#2c3f8c", "#5674c4", "#b0c8f8"],
    wet: ["#182250", "#2c4278", "#4c6ca4", "#8cacd4", "#e8f4ff"],
    ink: [18, 22, 62],
    pen: "#151a48",
    blush: "#7a6af0",
    eyes: {
      skin: CRACKLE_RAMP,
      iris: ["#0c2a5c", "#2c7cc8", "#6cd0f4", "#dcfaff"],
      gleam: "#ffffff",
      dark: "#10143c",
      sky: "#dfe9ff",
    },
    cross: {
      skin: CRACKLE_RAMP,
      iris: ["#0c6ca8", "#28c4f4", "#a4f4ff", "#ffffff"],
      gleam: "#ffffff",
      dark: "#10143c",
      sky: "#dfe9ff",
    },
  },
};
