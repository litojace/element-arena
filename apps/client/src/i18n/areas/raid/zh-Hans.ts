/** Simplified Chinese: every line of en.ts, in the same order (ui-zh-Hans.ts, data-zh-Hans.ts). */
import type { Lines } from "../../define";
import type { raid } from "./en";
import data from "./data-zh-Hans";
import ui from "./ui-zh-Hans";

const lines: Lines<typeof raid> = { ...ui, ...data };
export default lines;
