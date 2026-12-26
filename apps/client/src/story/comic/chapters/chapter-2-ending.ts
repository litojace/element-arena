/** Chapter 2's last comic, after its Keeper (T8): panels 11 to 16. */
import { chapter2 } from "./chapter-2";
import { NIGHT } from "./chapter-2-night";
import { TIDE_BACK } from "./chapter-2-tide-back";

export const CHAPTER_2_ENDING = chapter2("ending", { after: "c2-t8" }, [
  ...TIDE_BACK,
  ...NIGHT,
]);
