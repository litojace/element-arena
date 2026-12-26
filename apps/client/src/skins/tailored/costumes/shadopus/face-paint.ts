import { line, mirroredPath, path } from "../../../../champion-redesign/kit";

/**
 * The paint of a loyal general, laid round Shadopus' own black mask, which is
 * the black of the paint already: a white band sweeps under each eye and up to
 * the temple, a red flame rises from the brow, and a red mark stands between
 * the eyes. Nothing touches the eyes, which are a layer of their own above.
 */
const WHITE = "#fffaf0",
  RED = "#d3242f",
  INK = "#241018";
const stroke = (d: string, color: string) =>
  path(d, color, ` stroke="${INK}" stroke-width="1.2"`);

/** On the viewer's right, round an eye at (119, 95). */
const UNDER =
    "M107.4 99Q110.6 107.6 120 108.4Q132 108 139 95.4Q133 102.6 121 104Q112 104.4 107.4 99Z",
  CHEEK =
    "M112 111Q122 114 133.4 106.4Q126.6 116.4 116 115.6Q112.6 114.6 112 111Z",
  BROW =
    "M106.4 88Q110 78.6 119.6 77.4Q117.4 73.6 120.6 69.6Q123 75 128.6 75Q127.6 71.4 130.4 69.4Q131.4 76.6 137.6 81.6Q126 80.4 118 82.4Q111 84 106.4 88Z",
  MARK =
    "M100 92Q95.8 86.4 98 82Q100 79 99.2 75.6Q104.4 79 103.6 84Q103 88.6 100 92Z";
const both = (d: string, color: string) =>
  stroke(d, color) + stroke(mirroredPath(d), color);

const front = () =>
  both(CHEEK, RED) +
  both(UNDER, WHITE) +
  both(BROW, WHITE) +
  both("M110.6 83.4Q117 78.6 126 78.6Q117.6 80.2 110.6 83.4Z", RED) +
  stroke(MARK, RED) +
  line("M99.8 88.4Q98.8 84.6 101 81.4", "#ff9a86", 1, 0.9);
const SIDE_UNDER =
    "M67 100Q70 108 80 108.6Q94 108 104 95.4Q95 103 82 104.2Q72 104.4 67 100Z",
  SIDE_CHEEK = "M72 112Q84 115 97.4 106.6Q89.4 117 77 116.4Q72.8 115.6 72 112Z",
  SIDE_BROW =
    "M65.6 88Q69 79 79 77.8Q77 74 80.4 70.4Q83 75.6 89 75.8Q88.4 72 91.4 70.4Q93 77.6 100.4 82.6Q87 80.8 78 82.8Q70.6 84.4 65.6 88Z";
const profile = () =>
  stroke(SIDE_CHEEK, RED) +
  stroke(SIDE_UNDER, WHITE) +
  stroke(SIDE_BROW, WHITE) +
  stroke("M70 83.8Q77 79 87 79.2Q78 80.6 70 83.8Z", RED) +
  stroke(
    "M58 91Q55.6 87 57.4 82Q59.6 79 59.4 76Q63.4 79.6 62.6 84.4Q61.6 88.6 58 91Z",
    RED,
  );

export const facePaint = (dir: "down" | "left") =>
  dir === "left" ? profile() : front();
