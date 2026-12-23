/** Korean: every line of en.ts, in the same order (ui-ko.ts, data-ko.ts). */
import type { Lines } from "../../define";
import type { raid } from "./en";
import data from "./data-ko";
import ui from "./ui-ko";

const lines: Lines<typeof raid> = { ...ui, ...data };
export default lines;
