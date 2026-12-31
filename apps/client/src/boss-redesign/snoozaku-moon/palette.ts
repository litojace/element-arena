// What the moon and its things are made of.
import { rgb, type Ramp, type Rgb } from "../kit/color";
import type { EyeColors } from "../kit/eye";
import { plain, type Finish } from "../sculpt/materials";
import type { Weather } from "./cloud";

/** What pieces are seen through: the cloud once it darkens, and gold leaf on the moon. */
export const DARKENED = 0xa29ad2;
export const GOLD_LEAF = 0xffcf62;
/** Its light on the lids, so they are not paler than the gold round them. */
export const GOLD_LIGHT = 0xffe0a0;
export interface Stuff {
  moon: Finish & { ramp: Ramp };
  moonPen: Rgb;
  cloud: Record<Weather, Finish>;
  night: Finish;
  nightPen: Rgb;
  wool: Finish;
  gold: Finish;
  goldPen: Rgb;
  rope: Finish;
  ropePen: Rgb;
  eyes: EyeColors;
  /** Its eyes once it is awake and furious. */
  blaze: Ramp;
  line: string;
  brow: string;
  blush: string;
}
export const RAID: Stuff = {
  moon: {
    ramp: ["#7c5c94", "#d0a08c", "#fbe0a0", "#fff6d2", "#ffffff"],
    sheen: 0.3,
    wet: 0.3,
    rim: 0.35,
    sky: "#fffbe0",
    grain: 0.03,
    fine: 0.2,
  },
  moonPen: [104, 58, 34],
  cloud: {
    calm: { ramp: ["#8478c8", "#bcb4ee", "#ece8ff", "#ffffff"], rim: 0.2 },
    storm: {
      ramp: ["#1c1448", "#382c80", "#5c4eb4", "#9c90e8"],
      rim: 0.35,
      sky: "#c8c0ff",
    },
  },
  night: {
    ramp: ["#140e48", "#2a2190", "#4a3fd0", "#8c84ff", "#d4d0ff"],
    sheen: 0.55,
    wet: 0.7,
    rim: 0.3,
    sky: "#cfd0ff",
  },
  nightPen: [34, 24, 82],
  wool: {
    ramp: ["#a87f86", "#d2b0a2", "#f0dcc2", "#fff3dd", "#fffdf4"],
    rim: 0.2,
  },
  gold: {
    ramp: ["#8a4a14", "#c98322", "#f3b93e", "#ffe08a", "#fff8d6"],
    sheen: 0.7,
    wet: 0.9,
    rim: 0.3,
    sky: "#fff6d0",
  },
  goldPen: [96, 48, 20],
  rope: { ramp: ["#a0785c", "#dcb890", "#fff0cc", "#fffaf0"] },
  ropePen: rgb("#3a2468"),
  eyes: {
    skin: ["#7c5c94", "#d0a08c", "#fbe0a0", "#fff6d2", "#ffffff"],
    iris: ["#2a1c78", "#5c48d0", "#9c8cff", "#e4deff"],
    gleam: "#ffffff",
    dark: "#3a1c28",
    sky: "#dfe9ff",
  },
  blaze: ["#a80c50", "#ff2c5c", "#ffb03c", "#fff6b0"],
  line: "#4a2232",
  brow: "#6a3420",
  blush: "#ff7a6a",
};
/** Each finish, ready to take the light. */
export const finishes = (m: Stuff) => ({
  moon: plain(m.moon),
  cloud: { calm: plain(m.cloud.calm), storm: plain(m.cloud.storm) },
  night: plain(m.night),
  wool: plain(m.wool),
  gold: plain(m.gold),
  rope: plain(m.rope),
});
