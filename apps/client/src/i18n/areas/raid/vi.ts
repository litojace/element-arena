/** Vietnamese: every line of en.ts, in the same order (ui-vi.ts, data-vi.ts). */
import type { Lines } from "../../define";
import type { raid } from "./en";
import data from "./data-vi";
import ui from "./ui-vi";

const lines: Lines<typeof raid> = { ...ui, ...data };
export default lines;
