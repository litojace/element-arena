// What the umbrellas are made of: silk, polished wood and gold.
import { plain } from "../sculpt/materials";
import type { Pre } from "../twins/shape";
import { COLORS, GOLD, type Mood } from "./palette";

const metal = plain({
  ramp: GOLD,
  sheen: 0.55,
  wet: 0.9,
  rim: 0.35,
  sky: "#fff0c0",
});
export const gold = metal;
export const silk = (pre: Pre, mood: Mood | "wet") =>
  plain({
    ramp: COLORS[pre].cloth[mood],
    sheen: 0.55,
    wet: 0.55,
    rim: 0.35,
    sky: COLORS[pre].sky,
  });
export const lining = (pre: Pre) =>
  plain({ ramp: COLORS[pre].cloth.storm, sheen: 0.2 });
export const wood = (pre: Pre) =>
  plain({ ramp: COLORS[pre].wood, sheen: 0.5, wet: 0.8 });
