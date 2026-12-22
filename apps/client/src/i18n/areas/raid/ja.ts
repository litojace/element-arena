/** Japanese: every line of en.ts, in the same order (ui-ja.ts, data-ja.ts). */
import type { Lines } from "../../define";
import type { raid } from "./en";
import data from "./data-ja";
import ui from "./ui-ja";

const lines: Lines<typeof raid> = { ...ui, ...data };
export default lines;
