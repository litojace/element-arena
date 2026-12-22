// Made by scripts/keeper-paint (docs/den-keepers.md, "Painted once").
// Don't edit: change the Keeper's look or its perch and run it again.
import type { KeeperSheet } from "../parts";
export const SHEETS = {
  grumblecrag: {
    w: 260,
    h: 145,
    parts: [
      { name: "body", x: -54, y: -87, w: 95, h: 91, u: 1, v: 1 },
      { name: "head", x: -9, y: -91, w: 63, h: 51, u: 97, v: 1 },
      { name: "blink", x: -9, y: -91, w: 63, h: 51, u: 161, v: 1 },
      { name: "tap", x: -9, y: -91, w: 63, h: 51, u: 1, v: 93 },
    ],
  },
  tidewyrm: {
    w: 260,
    h: 159,
    parts: [
      { name: "back", x: -50, y: -39, w: 100, h: 19, u: 1, v: 139 },
      { name: "gills", x: 23, y: -95, w: 31, h: 59, u: 94, v: 70 },
      { name: "body", x: -47, y: -86, w: 92, h: 68, u: 1, v: 1 },
      { name: "blink", x: -47, y: -86, w: 92, h: 68, u: 94, v: 1 },
      { name: "tap", x: -47, y: -86, w: 92, h: 68, u: 1, v: 70 },
      { name: "front", x: -50, y: -37, w: 100, h: 46, u: 126, v: 70 },
      { name: "paw", x: 8, y: -36, w: 19, h: 18, u: 102, v: 139 },
    ],
  },
  gloomshade: {
    w: 260,
    h: 97,
    parts: [
      { name: "puddle", x: -26, y: -7, w: 50, h: 18, u: 14, v: 77 },
      { name: "body", x: -35, y: -66, w: 75, h: 68, u: 31, v: 1 },
      { name: "blink", x: -35, y: -66, w: 75, h: 68, u: 107, v: 1 },
      { name: "tap", x: -35, y: -66, w: 70, h: 68, u: 183, v: 1 },
      { name: "tail", x: -51, y: -83, w: 29, h: 75, u: 1, v: 1 },
      { name: "paw", x: -26, y: -16, w: 12, h: 19, u: 1, v: 77 },
    ],
  },
  somnara: {
    w: 260,
    h: 125,
    parts: [
      { name: "back", x: -50, y: -32, w: 102, h: 38, u: 1, v: 86 },
      { name: "body", x: -43, y: -51, w: 78, h: 47, u: 155, v: 1 },
      { name: "front", x: -56, y: -18, w: 110, h: 36, u: 104, v: 86 },
      { name: "head", x: -28, y: -104, w: 76, h: 84, u: 1, v: 1 },
      { name: "tap", x: -28, y: -104, w: 76, h: 84, u: 78, v: 1 },
      { name: "zz", x: 36, y: -93, w: 17, h: 17, u: 215, v: 86 },
    ],
  },
  prismatail: {
    w: 260,
    h: 127,
    parts: [
      { name: "body", x: -49, y: -95, w: 87, h: 98, u: 1, v: 1 },
      { name: "glints", x: -24, y: -77, w: 27, h: 26, u: 1, v: 100 },
      { name: "head", x: -6, y: -73, w: 52, h: 75, u: 89, v: 1 },
      { name: "blink", x: -6, y: -73, w: 52, h: 75, u: 142, v: 1 },
      { name: "tap", x: -6, y: -73, w: 52, h: 75, u: 195, v: 1 },
    ],
  },
  emberwing: {
    w: 260,
    h: 159,
    parts: [
      { name: "halo", x: -40, y: -87, w: 80, h: 81, u: 1, v: 1 },
      { name: "wick", x: -5, y: -21, w: 11, h: 19, u: 146, v: 83 },
      { name: "arms", x: -63, y: -58, w: 83, h: 38, u: 62, v: 83 },
      { name: "body", x: -30, y: -87, w: 60, h: 75, u: 82, v: 1 },
      { name: "blink", x: -30, y: -87, w: 60, h: 75, u: 143, v: 1 },
      { name: "tap", x: -30, y: -87, w: 60, h: 75, u: 1, v: 83 },
    ],
  },
  "storm-twins": {
    w: 260,
    h: 154,
    parts: [
      { name: "crackle-body", x: -4, y: -94, w: 59, h: 76, u: 1, v: 1 },
      { name: "crackle-blink", x: -4, y: -94, w: 59, h: 76, u: 61, v: 1 },
      { name: "crackle-tap", x: -4, y: -94, w: 59, h: 76, u: 121, v: 1 },
      { name: "fizz-body", x: -56, y: -81, w: 61, h: 75, u: 181, v: 1 },
      { name: "fizz-blink", x: -56, y: -81, w: 61, h: 75, u: 1, v: 78 },
      { name: "fizz-tap", x: -56, y: -81, w: 61, h: 75, u: 63, v: 78 },
    ],
  },
  perches: {
    w: 260,
    h: 285,
    parts: [
      { name: "oak", x: -54, y: -10, w: 108, h: 40, u: 1, v: 162 },
      { name: "walnut", x: -54, y: -10, w: 108, h: 40, u: 110, v: 162 },
      { name: "bamboo", x: -54, y: -10, w: 108, h: 40, u: 1, v: 203 },
      { name: "steel", x: -54, y: -10, w: 108, h: 40, u: 110, v: 203 },
      { name: "hull", x: -54, y: -10, w: 108, h: 40, u: 1, v: 244 },
      { name: "swing", x: -54, y: -117, w: 108, h: 131, u: 110, v: 1 },
      { name: "longSwing", x: -54, y: -146, w: 108, h: 160, u: 1, v: 1 },
    ],
  },
} satisfies Record<string, KeeperSheet>;
