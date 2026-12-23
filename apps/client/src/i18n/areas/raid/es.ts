/** Spanish: every line of en.ts, in the same order (ui-es.ts, data-es.ts). */
import type { Lines } from "../../define";
import type { raid } from "./en";
import data from "./data-es";
import ui from "./ui-es";

const lines: Lines<typeof raid> = { ...ui, ...data };
export default lines;
